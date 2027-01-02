// Exercise the generated live page and field guide with real catalog IDs, offline.
const assert=require('node:assert/strict');
const path=require('node:path');
const {pathToFileURL}=require('node:url');
const launch=require('./browser.cjs');
const url=file=>pathToFileURL(path.join(__dirname,'../../app',file)).href;

(async()=>{
  const browser=await launch(),errors=[];
  try{
    const page=await browser.newPage();
    page.on('pageerror',e=>errors.push(e.message));
    await page.goto(url('index.html')+'?demo=shop');
    await page.waitForFunction(()=>window.__live?.adv?.mode==='shop');
    const totals=await page.evaluate(()=>{
      const L=window.__live,H=L.H(),I=L.I(),st=L.st,types=new Set();
      const ok=(x,msg)=>{if(!x)throw Error(msg)};
      const reset=(hero,souvs=[],dmg=0)=>{
        Object.assign(st,{hero,souvs,augs:[],owned:[],plan:[],team:[],bd:{},sg:null,round:3,gold:3000});
        Object.assign(L.live,{on:true,boss:null,shop:null,choice:null,level:0,ab:[],alive:true});
        L.cfg.dmg=Number(dmg===1);
        L.cfg.fun=Number(dmg===2);
        L.cfg.aim='';
        L.pb.live=null
      };
      const reason=q=>q.why.map(w=>w.t).join(' ');
      const skull='frostbite_skull',beacon='deploy_turrets',mirror='pocket_mirror';
      const dark=H.dark_seer,damage=()=>L.finVal('bloodstone',dark);
      for(const mode of [0,1]){
        reset('dark_seer',[skull],mode);
        const single=damage();
        st.souvs.push(beacon);
        ok(damage()>single,'Shared Bloodstone did not rise');
        const text=L.pwWhy('i','bloodstone');
        ok(text.includes('Frostburn Skull')&&text.includes('Keen Beacon'),'Missing shared item explanation');
        const both=damage();
        L.pb.live=beacon;
        st.souvs.reverse();
        ok(Math.abs(damage()-both)<1e-6,'Tab or inventory order changed the score');
        ok(L.pwFloor('aghanims_shard')>0,'Lost a gate from the other souvenir');
        const gated='a:dark_seer:3:5';
        ok(L.augScore(gated,2).v<=16,'Locked upgrade got a combo bonus');
        st.owned=['aghanims_shard'];
        ok(L.augScore(gated,2).v>16&&L.pwFloor('aghanims_shard')===0,'Shard did not open the upgrade');
        ok(L.souvScore('drum_magazine').v<=3,'Wrong hero');
        ok(L.souvScore(skull).v<=3,'Duplicate souvenir');

        reset('sniper',['drum_magazine'],mode);
        ok(L.pair('gatling_core','drum_magazine').v<0,'Attack speed cap was ignored');
        ok(L.souvScore('gatling_core').v<55&&!L.bestSets().some(x=>x.l.includes('gatling_core')),'Incompatible partner recommended');
        reset('bex',['bloated_bilesac','fatal_bonds'],mode);
        const third=L.souvScore('caustic_finale');
        ok(third.set.length===2&&third.v>L.souvScore(skull).v,'Failed to complete the Bex trio');
        ok(reason(third).includes('at least two'),'Trio sample was mislabelled');
        ok(L.bestSets()[0].l.includes('caustic_finale'),'Trio absent from Best together');
        for(const {l} of L.bestSets()){
          const next=l.find(x=>!st.souvs.includes(x));
          ok(st.souvs.some(x=>L.pair(x,next).v>0),'Unrelated third souvenir')
        }
      }

      reset('dark_seer');
      st.owned=['octarine_core'];
      ok(reason(L.souvScore(skull)).includes('Frostburn Skull + Octarine Core'),'Ignored an owned item when comparing public builds');
      reset('dark_seer',[skull]);
      const pair=reason(L.souvScore(mirror));
      ok(pair.includes('Frostburn Skull + Pocket Mirror')&&pair.includes('public finales'),'Missing hero pair sample');
      st.augs=[{k:'a:dark_seer:2:1',r:1},{k:'a:dark_seer:2:2',r:2}];
      const item=()=>reason(L.itemScore('octarine_core'));
      ok(item().includes('Octarine Core + 2+ augments on Ion Shell'),'Missing item and spell evidence');
      st.augs[1]={k:'a:dark_seer:1:0',r:2};
      ok(!item().includes('2+ augments on Ion Shell'),'Stale evidence after a socket swap');
      L.cfg.dmg=1;
      ok(!reason(L.souvScore(mirror)).includes('public finales')&&!item().includes('public finales'),'Win results leaked into Max damage');

      reset('sniper');
      L.live.ab=H.sniper.sk.n.map((name,i)=>({name,level:0,ultimate:i===2}));
      L.live.level=1;
      L.advise();
      ok(L.adv.sk==='Shrapnel','No-souvenir skill order changed');
      st.souvs=['drum_magazine'];
      L.advise();
      ok(L.adv.sk==='Take Aim','Skill did not follow the souvenir');
      st.bd.sniper={f:'a:Headshot'};
      L.advise();
      ok(L.adv.sk==='Headshot','Manual focus lost');
      L.live.ab.forEach((a,i)=>a.level=[2,2,0,1][i]);
      L.live.level=6;
      L.advise();
      ok(L.adv.sk==='Assassinate','Skipped available ultimate');
      L.live.level=5;
      L.advise();
      ok(!L.adv.sk,'No available skill point');

      // Test level-one ultimates against the catalog. Some unlock a rank
      // early without giving a fourth. Kez also has a second set of names.
      const early=Object.values(L.S()).filter(s=>/can be learned at level 1/i.test(s.d));
      ok(early.length===35,'Check the level-one ultimate coverage');
      for(const souvenir of early){
        reset(souvenir.h,[souvenir.id]);
        const names=souvenir.id==='shadowhawks_charm'?['Falcon Rush','Shodo Sai',"Raven's Veil",'Talon Toss']:H[souvenir.h].sk.n;
        L.live.ab=names.map((name,i)=>({name,level:0,ultimate:i===2}));
        L.live.level=1;
        L.advise();
        ok(L.adv.sk===names[2],souvenir.id+' did not unlock the ultimate');
        L.live.ab.forEach((a,i)=>a.level=i===2?3:4);
        L.live.level=17;
        L.advise();
        ok(!L.adv.sk,souvenir.id+' suggested rank four too soon');
        L.live.level=18;
        L.advise();
        ok(/\+1 max level/i.test(souvenir.d)?L.adv.sk===names[2]:!L.adv.sk,souvenir.id+' wrong ultimate cap')
      }

      reset('dark_seer',[],1);
      st.owned=['bloodstone'];
      const before=JSON.stringify(st);
      const offer={price:200,sure:true,x:0,y:0,h:.04};
      const shop={cols:[],offers:[{...offer,k:'v:'+skull},{...offer,k:'s:'+skull+':1',aug:1,r:2}]};
      const picks=L.decide(shop);
      ok(picks.buys.length===2&&picks.buys[1].id==='s:'+skull+':1'&&picks.left===2600,'Purchase did not enable next offer');
      ok(before===JSON.stringify(st),'Simulation changed the real run');

      reset('dark_seer',[skull]);
      Object.assign(st,{owned:['bloodstone'],gold:1600,round:5,diff:4});
      const core='s:frostbite_skull:1',gear='i:dc_timeless_relic';
      const close={cols:[],offers:[{...offer,k:gear,price:1600},{...offer,k:core,price:1600,aug:1,r:2}]};
      st.bd.dark_seer={route:'off'};
      ok(!L.examples().active&&L.decide(close).buys[0].id===gear,'Standard ratings did not return');
      st.bd.dark_seer.route='auto';
      const auto=L.examples().active;
      ok(auto?.s===skull&&auto.item==='bloodstone'&&auto.x.k===core,'Missed a matching public build');
      ok(L.decide(close).buys[0].id===core,'An unrelated item crowded out the actual upgrade');
      st.augs=Array.from({length:auto.x.a[core]},()=>({k:core,r:2,on:'bloodstone'}));
      ok(!L.exampleBoost(core),'Continued forcing upgrades beyond the recorded stack');
      st.augs=[];
      st.bd.dark_seer.route=skull+'.1';
      ok(L.planAll().some(x=>x.t==='dc_arcanists_armor'),'Selected boss build did not change the plan');
      st.round=13;
      ok(!L.examples().active,'Unreachable late purchase');
      st.round=3;
      L.cfg.dmg=1;
      ok(!L.examples().active&&!L.exampleBoost(core),'Public win plan leaked into Max damage');
      reset('oracle',['tether']);
      st.owned=['guardian_greaves'];
      ok(L.examples().active?.x.r===2,'Healing build lost to a damage build');
      reset('sniper',['drum_magazine']);
      ok(L.examples().active?.x.r!==2,'Rare incidental healing selected automatically');

      // The same shop must be playable around a low personal-damage roll.
      const malt='oyo_malt_draught',regen='s:'+malt+':1';
      reset('legion_commander',[malt]);
      st.owned=['bracer'];
      st.gold=1600;
      const equal={cols:[],offers:['a:legion_commander:3:1',regen].map(k=>({...offer,price:1600,k,aug:1,r:2}))};
      const usual=L.decide(equal).buys[0].id;
      L.cfg.fun=1;
      const original=JSON.stringify(st);
      const fun=L.decide(equal);
      ok(usual!==regen&&fun.buys[0].id===regen&&fun.left===0,'Setup pick did not change the shop');
      ok(JSON.stringify(st)===original,'Fun simulation changed the real run');
      ok(L.planAll().some(p=>p.t==='dc_vermillion_robe'),'Missing health item for Oyo');
      ok(L.souvScore('purification').v>L.souvScore('counter_helix').v,'Missed the healing conversion');
      st.souvs.push('pyrebrand');
      ok(L.funPlan().id==='pyrebrand'&&L.souvScore('purification').v>=77,'Missed a compatible trio');
      L.pb.live=malt;
      st.souvs.reverse();
      ok(L.funPlan().id==='pyrebrand','Browsing or reordering changed the plan');
      st.bd[st.hero]={f:'s:'+malt};
      ok(L.funPlan().id===malt,'Manual focus ignored');
      st.bd[st.hero]={};
      st.sg='pyrebrand';
      ok(L.funPlan().id===malt,'A mouse guess displaced a confirmed pick');
      st.sg=null;
      st.augs=[{k:regen,r:2},{k:regen,r:2}];
      ok(L.funPlan().id===malt,'Ignored upgrades already bought');
      st.souvs=['pyrebrand'];
      ok(L.funPlan().id==='pyrebrand','Focus stayed on a removed souvenir');

      reset('oracle',['wheel_of_fortune'],2);
      L.live.ab=H.oracle.sk.n.map((name,i)=>({name,level:0,ultimate:i===2}));
      L.live.level=1;
      L.advise();
      ok(L.adv.sk==="Fortune's End"&&L.funPlan().upgrades[0]==='a:oracle:1:2','Wheel missed its cooldown');
      st.bd.oracle={f:'a:Purifying Flames'};
      L.advise();
      ok(!L.funPlan()&&L.adv.sk==='Purifying Flames','Manual skill priority ignored');

      reset('hoodwink',['seed_repeater'],2);
      const seed='s:seed_repeater:0',earlyScore=L.augScore(seed,2).v;
      ok(L.funPlan().stack&&L.funPlan().upgrades[0]===seed,'No early stacking plan');
      st.augs=Array.from({length:4},()=>({k:seed,r:2}));
      ok(!L.funPlan().stack&&L.augScore(seed,2).v<earlyScore&&L.funPlan().upgrades[0].startsWith('a:hoodwink:'),'Still forcing own stacks after four');
      st.augs=[];
      st.round=13;
      st.gold=100;
      ok(!L.funPlan().stack&&!L.funPlan().items.length&&!L.planAll().length,'Unreachable late plan');
      reset('dark_seer',[skull],2);
      const gated='a:dark_seer:3:5';
      ok(L.funPlan().items.includes('aghanims_shard')&&L.augScore(gated,2).v<=16,'Missing Shard gate');
      st.owned=['aghanims_shard'];
      ok(!L.funPlan().items.includes('aghanims_shard')&&L.augScore(gated,2).v>16,'Stale gate');
      reset('sniper',['drum_magazine'],2);
      ok(L.souvScore('gatling_core').v<32&&!L.bestSets().some(q=>q.l.includes('gatling_core')),'Fun build pursued a conflict');
      ok(L.souvScore('drum_magazine').v<=3&&L.souvScore('pyrebrand').v<=3,'Duplicate or unavailable pick');
      reset('axe',['shopkeepers_favor'],2);
      ok(!L.funPlan().items.length,'Rerolls forced unrelated items');
      L.planAll();
      ok(L.decide({cols:[],offers:[],free:true}).want.includes(I[st.plan[0]].n),'No reroll target');

      const observed=new Set(),roles=new Set();
      let routes=0,recommended=0;
      let pairs=0;
      const valid=v=>Number.isFinite(v)&&v>=2&&v<=99;
      for(const h of Object.values(H)){
        const ids=L.poolS(h),pool=L.pool(h).filter(x=>I[x].p);
        for(const id of ids){
          types.add(id);
          pairs++;
          for(const dmg of [0,1,2]){
            reset(h.id,[id],dmg);
            const label=h.id+'/'+id+'/'+dmg;
            ok(pool.every(x=>valid(L.finVal(x,h))),label+' item');
            ok(ids.every(x=>valid(L.souvScore(x).v)),label+' souvenir');
            const augs=L.augBest();
            ok(augs.every(x=>valid(x.v)),label+' augment');
            ok(id==='shopkeepers_favor'||pool.some(x=>L.pwWhy('i',x))||
               augs.some(x=>x.k.startsWith('a:')&&L.pwWhy('a',x.k)),label+' has no supporting piece');
            ok(L.planAll().every(x=>pool.includes(x.t)),label+' target outside pool')
            if(dmg===2){
              const p=L.funPlan();
              ok(p?.id===id&&p.upgrades.length,label+' has no playbook plan');
              ok(p.items.every(x=>L.pool(h).includes(x)),label+' unavailable item');
              ok(p.upgrades.every(k=>L.augScore(k,3).v>16),label+' unavailable upgrade');
              ok(id==='shopkeepers_favor'||L.planAll().some(x=>p.items.includes(x.t)),label+' missing shop support')
            }else ok(!L.funPlan(),label+' fun priorities leaked');
            const {options,active}=L.examples();
            if(dmg)ok(!active&&!options.length,label+' retained public win builds');
            if(active){
              recommended++;
              ok(active.repeated&&active.delta>-2&&!active.blocked,label+' unreliable automatic choice');
              ok(L.planAll().some(q=>q.t===active.item),label+' omitted the core item')
            }
            for(const path of options){
              routes++;
              observed.add(id);
              roles.add(path.x.r);
              ok(path.x.s.includes(id)&&pool.includes(path.item)&&path.x.a[path.x.k]>0,label+' incomplete example');
              ok(path.x.i.every(i=>I[i])&&Object.keys(path.x.a).every(k=>L.aug(k).n),label+' invalid loadout');
              if(path.blocked)continue;
              st.bd[h.id]={route:path.id};
              ok(L.examples().active?.id===path.id,label+' manual example ignored');
              if(path.gate)ok(L.augScore(path.x.k,2).v<=16,label+' recommended a locked upgrade');
              st.bd[h.id]={}
            }
          }
        }
      }
      return {heroes:Object.keys(H).length,types:types.size,pairs,routes,recommended,observed:observed.size,roles:roles.size}
    });
    assert.equal(totals.heroes,31);
    assert.equal(totals.types,184);
    assert.equal(totals.pairs,1028);
    assert.equal(totals.observed,184);
    assert.equal(totals.roles,4);
    assert.ok(totals.recommended>700);
    await page.reload();
    await page.waitForFunction(()=>window.__live?.adv?.mode==='shop');
    await page.click('#blb');
    await page.selectOption('#public-build','frostbite_skull.1');
    assert.match(await page.innerText('.run-build'),/Boss rounds/);
    await page.click('.run-build summary');
    assert.match(await page.innerText('.run-build'),/Recorded upgrades/);
    await page.selectOption('#public-build','off');
    assert.equal(await page.evaluate(()=>!!window.__live.examples().active),false);
    await page.click('[data-m="2"]');
    assert.match(await page.innerText('.fun-plan'),/Frostburn Skull/);
    assert.equal(await page.locator('#public-build').count(),0);
    assert.equal(await page.isVisible('#aim'),false);
    await page.click('#lvb');
    assert.match(await page.innerText('.fun-live'),/Keep damage over time/);
    await page.selectOption('#moment','souvenir');
    assert.equal(await page.locator('.sv3 .rs').count(),3);
    assert.match(await page.evaluate(()=>__live.adviceText()),/Run through the pack/);
    await page.setViewportSize({width:320,height:900});
    for(const scene of ['shop','second','souvenir']){
      await page.selectOption('#moment',scene);
      assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1))
    }
    await page.setViewportSize({width:1100,height:850});
    await page.selectOption('#moment','shop');
    await page.click('[data-m="0"]');
    assert.equal(await page.evaluate(()=>__live.funPlan()),null);
    await page.click('#pbb');
    await page.selectOption('#pbh','oracle');
    await page.click('[data-pb=tether]');
    await page.locator('.public-example summary').first().click();
    assert.match(await page.innerText('.public-example[open]'),/similar Oracle wins/);
    assert.match(await page.innerText('.public-example[open]'),/Recorded upgrades/);
    await page.addInitScript(()=>{
      localStorage.setItem('midway-guide-1',JSON.stringify({
        hero:'dark_seer',souvs:['frostbite_skull','pocket_mirror'],round:5,gold:5000,
        offers:[{u:1,k:'i:bloodstone'},{u:2,k:'v:deploy_turrets'}]
      }))
    });
    await page.goto(url('guide.html')+'#build');
    await page.waitForSelector('#tab-build[aria-current=page]');
    const text=await page.innerText('#main');
    assert.match(text,/Build around your souvenirs/);
    assert.match(text,/Public builds/);
    await page.selectOption('#guide-example','frostbite_skull.1');
    assert.match(await page.innerText('#main'),/during boss rounds/);
    assert.match(text,/Frostburn Skull \+ Pocket Mirror/);
    await page.click('#tab-run');
    assert.match(await page.innerText('#main'),/public finales/);
    await page.selectOption('#guide-goal','1');
    assert.match(await page.innerText('.fun-plan'),/Fun build/);
    await page.click('#tab-build');
    assert.equal(await page.locator('#guide-example').count(),0);
    assert.match(await page.innerText('.fun-plan'),/Upgrade first/);
    await page.selectOption('#guide-goal','0');
    assert.equal(await page.inputValue('#guide-example'),'frostbite_skull.1');
    assert.deepEqual(errors,[]);
    console.log('combos:',totals.pairs,'hero and souvenir combinations in all three modes,',totals.routes,'public builds,',totals.recommended,'automatic matches, shop, skills and field guide passed')
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
