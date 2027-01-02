
/* ---------- the plan, the odds, the team and the next boss ---------- */
// Shop rules from the game files (dark_carnival_game_mode.vdata): three items a page; an item you hold a part of counts 12 times, an antique
// a tenth, one you cannot pay a twenty-fifth (a fifth after a reroll), one you saw and left half. How the game draws from these weights is
// not in the files, so the odds are an estimate.
const SHOP={n:3,part:12,antique:.1,partA:.75,dear:.04,dearRoll:.2,seen:.5,skip:.05,small:.02};
// One you could pay but left when you reroll nearly never comes back (a twentieth), and late a finished item under a fifth of your gold stays away.
// One socket for each basic part, so the parts of an item say how many augments it holds
const socks=id=>I[id]?.p?Math.min(...I[id].p.map(o=>o.filter(x=>!x.startsWith('recipe_')).reduce((s,x)=>s+socks(x),0))):1;
const freeS=x=>Math.max(0,socks(x)-augsOn(x).length);
const partsOf=id=>[...new Set((I[id]?.p||[]).flat())];
const catMemo={};
// everything a shop can show this hero: the items of the pool and what they are built from
function catalog(h){return catMemo[h.id]??=(()=>{const o=new Set(),go=x=>{if(!I[x]||o.has(x)||!I[x].p&&x!=='aghanims_shard')return;o.add(x);partsOf(x).forEach(go)};pool(h).forEach(go);return[...o]})()}
function shopWeight(id,h,bag,gold,round,roll){if(bag.includes(id)&&!BOOTS.includes(id)&&I[id].p&&id==='aghanims_shard')return 0;const n=need(id,bag),max=D.rounds[Math.min(round,14)]?.max;if(!n.cost||max&&n.cost>max)return 0;
  const an=h.an.includes(id);let w=an?SHOP.antique:1;if(n.used>0)w*=SHOP.part*(an?SHOP.partA:1);if(n.cost>gold)w*=roll?SHOP.dearRoll:SHOP.dear;if(live.seen?.[id]&&!n.used)w*=SHOP.seen;if(I[id].p&&cost(id)<=gold*.2)w*=SHOP.small;if(roll&&live.shop?.cols?.some(c=>c.id===id))w*=n.cost<=gold?SHOP.skip*(live.seen?.[id]?1:SHOP.seen):live.seen?.[id]?1:SHOP.seen;return w}
// the chance that a page holds at least one item for which ok(id) is true
function chance(ok,{bag=st.owned,gold=st.gold,round=st.round,roll=false}={}){const h=hero();let all=0,sq=0,hit=0;for(const id of catalog(h)){const w=shopWeight(id,h,bag,gold,round,roll);if(!w)continue;all+=w;if(ok(id))hit+=w;else sq+=w*w}
  if(!hit||!all)return 0;const rest=all-hit,avg=rest>0?sq/rest:0;let none=1;for(let i=0;i<SHOP.n;i++){const w=all-avg*i;if(w<=hit)return 1;none*=1-hit/w}return 1-none}
// does this shop item sell a part that is still missing for the target?
const helps=(id,t,bag=st.owned)=>id===t||partsOf(id).some(p=>!bag.includes(p)&&contains(t,p)&&need(t,[...bag,p]).cost<need(t,bag).cost);
const pct=p=>Math.max(5,Math.min(95,Math.round(p*20)*5));
let plKey='',pl_=null;
// up to four finished items to end with: what suits the hero, what is begun, and what the gold of this run still pays for
function planAll(){const key=[comboKey(),st.gold,live.boss?.n,st.team.map(a=>a.h+a.it),safeKey()].join('|');if(key===plKey)return pl_;plKey=key;
  const h=hero(),keep=st.owned,sk_=st.hero+'|'+comboHeld()+'|'+(funPlan()?.id||examples().active?.id||''),had=st.planS===sk_?st.plan||[]:[],out=[];let bag=keep.slice(),left=st.gold+futureGold()*.8,sum=0;const val=Object.fromEntries(pool(h).filter(t=>I[t].p&&!keep.includes(t)).map(t=>[t,finVal(t,h)]));
  const whole=keep.filter(x=>I[x].p&&cost(x)>=3500).length,boots=keep.some(x=>BOOTS.includes(x)&&I[x].p);let bt=boots;
  // Keep room for the core when a cheaper generic purchase would otherwise
  // consume its last slot, a required part, or the remaining gold.
  const path=examples().active,fun=funPlan();
  const gate=fun?.items.find(t=>!I[t].p)||path?.gate;
  if(gate&&!I[gate].p)left-=need(gate,keep).cost;
  const target=fun?.items.find(t=>val[t]!=null&&need(t,keep).cost<=left)
    ||(path&&!path.owned&&exampleBoost('i:'+path.item)?path.item:null);
  for(let i=0;i<Math.min(4,7-whole);i++){let b=null;for(const t in val){if(out.some(o=>o.t===t||contains(o.t,t)||contains(t,o.t))||bt&&BOOTS.includes(t)&&!keep.some(x=>BOOTS.includes(x)&&contains(t,x)))continue;const n=need(t,bag);if(!n.cost||n.cost>left)continue;
      if(cfg.dmg&&val[t]<80&&dmRare(t,h)&&comboState().score('i:'+t).v<8)continue;
      if(target&&t!==target&&!out.some(o=>o.t===target)&&val[target]>=48){
        if(i+1===Math.min(4,7-whole)||contains(target,t)||contains(t,target)
          ||BOOTS.includes(t)&&BOOTS.includes(target)||n.cost+need(target,n.bag).cost>left)continue
      }
      const v=val[t]+.65*exampleBoost('i:'+t)+18*n.used/(n.used+n.cost)+(had.includes(t)?9:0)-(n.cost/Math.max(left,1))*14;if(!b||v>b.v)b={t,v,n}}
    if(!b||val[b.t]<48)break;left-=b.n.cost;sum+=b.n.cost;bag=b.n.bag;if(BOOTS.includes(b.t))bt=true;
    let g=st.gold,r=st.round;while(g<sum&&r<13){g+=D.rounds[r].gold;r++}out.push({t:b.t,cost:b.n.cost,miss:b.n.miss,p:b.n.used/(b.n.used+b.n.cost),by:r,v:val[b.t]})}
  st.plan=out.map(x=>x.t);st.planS=sk_;/* a new souvenir is a new build: the old plan has no head start then */const g1=st.gold+roundGold(1);
  for(const x of out)x.odds=st.round<13?chance(id=>helps(id,x.t)&&(id===x.t||partsOf(id).some(p=>contains(x.t,p)&&!keep.includes(p)&&cost(p)<=g1)),{gold:g1,round:st.round+1}):0;
  return pl_=out}

// ---- the team ----
// st.team: the allies as far as they are known, {h: hero, it: items}
const HEAL={dazzle:1,oracle:1,largo:1,dawnbreaker:1,legion_commander:.6,keeper_of_the_light:.5,venomancer:.3},HEALI=['mekansm','guardian_greaves','wand_of_the_brine','dc_boots_of_bearing'];
const ONE=['vladmir','ristuls_devotion','mekansm','guardian_greaves','pipe','dc_vermillion_robe','crimson_guard','dc_arcanists_armor','assault','shivas_guard','ancient_janggo','dc_boots_of_bearing','radiance','veil_of_discord','ring_of_basilius','headdress','buckler'];
const teamHeal=()=>st.team.reduce((s,a)=>s+Math.max(HEAL[a.h]||0,(a.it||[]).some(x=>HEALI.includes(x))?.7:0),0);
// how much helping the team counts: more when nobody else heals, less when others already do
function teamNeed(){if(!st.team.length)return 1;const q=teamHeal();return q<.5?1.3:q>=1.5?.75:1}
// an aura that an ally already carries does not stack
const teamHas=id=>ONE.includes(id)&&st.team.some(a=>(a.it||[]).some(x=>x===id||contains(id,x)&&ONE.includes(x)&&cost(x)>=.4*cost(id)));

// ---- the next boss ----
// share of the damage that is magic, from the skills in the game files where they are there, otherwise from the hero the boss copies
const BM={"Maelrawn's Fabrication":.6,'Mechanical Messiah':1,'Teethy & Toothy':0,'Construct of Ethreain':.9,'Rogue Replica':.2,'Elemental Mimictron':.75,Cogliacci:.6,'Cogliacci, Encore':.6,Aghanim:.5};
// what protects: [against magic, against attacks]
const GUARD={black_king_bar:[3,0],pipe:[3,0],dc_arcanists_armor:[3,1],dc_princes_knife:[2,0],mage_slayer:[2,0],glimmer_cape:[2,0],dc_trickster_cloak:[2,2],crimson_guard:[0,3],dc_vermillion_robe:[0,3],shivas_guard:[0,3],assault:[0,2],solar_crest:[0,2],berserkers_sabatons:[0,2],dc_elven_tunic:[0,3],slippers_of_the_abyss:[0,2],watchers_gaze:[0,1],ristuls_devotion:[0,1],dc_penta_edged_sword:[0,1],vladmir:[0,.5]};
function nextBoss(){const r=st.round;let k=0;while(k<3&&r+k<14&&!/boss|final/.test(D.rounds[r+k].kind))k++;const q=D.rounds[r+k];if(k>2||!q||!/boss|final/.test(q.kind))return null;
  const act=q.kind==='final'?4:q.act,l=(live.boss&&live.boss.act===act?[live.boss]:D.bosses.filter(b=>b.act===act&&(act<4||b.n===(st.diff>=3?'Cogliacci, Encore':'Cogliacci')))).filter(b=>BM[b.n]!=null);if(!l.length)return null;return{k,l,known:l.length===1,m:l.reduce((s,b)=>s+BM[b.n],0)/l.length,final:act===4}}
const guards=(id,m)=>GUARD[id]?GUARD[id][0]*m+GUARD[id][1]*(1-m):0;
// what a defence is worth now: nothing far from a boss, less when you already carry one
function bossVal(id){if(!GUARD[id])return 0;const b=nextBoss();if(!b)return 0;const g=guards(id,b.m);if(g<1)return 0;const has=st.owned.some(x=>x!==id&&guards(x,b.m)>=1.5);return g*(b.final?2.6:2)*(b.k===2?.7:1)*(has?.3:1)*(b.known||b.final?1:.6)}
function bossPrep(){const b=nextBoss();if(!b||b.k>2)return null;const h=hero(),reach=st.gold+roundGold(b.k);const l=pool(h).filter(x=>!cfg.dmg&&GUARD[x]&&guards(x,b.m)>=1.5).map(x=>({x,has:st.owned.includes(x),c:need(x,st.owned).cost,v:finVal(x,h)})).filter(x=>x.has||x.c<=reach&&x.v>=42).sort((a,b)=>b.has-a.has||b.v-a.v).slice(0,3);
  return{...b,items:l,t:b.m>=.7?'magic':b.m<=.3?'physical':'both'}}

// ---- one short reason ----
function shortWhy(c){const g=c.gain?.[0],h=hero();
  if(c.key==='life')return'Too few lives left';
  if(c.so){const s=c.so;if(s.h)return`Put it in ${I[s.h.id].n}`;if(s.wait)return`Hold it for ${I[s.wait].n}`;if(/^No free/.test(s.w[0]?.t))return'No free socket'}
  if(g&&I[g]){if(c.ci!=null&&!c.part&&/^Finish/.test(c.verb)&&I[g].p)return'Finishes it now';const t=goalOf(g),n=t&&need(t,[...st.owned,g]);if(n&&!n.miss.length)return`Last part for ${I[t].n}`;
    const target=I[g].p||!t?g:t,bw=bdWhyItem(target);if(bw&&(bdFocus()||pwWhy('i',target)))return bw;if(cfg.dmg){const d=dmShort(g,t);if(d)return d}const b=cfg.dmg?null:nextBoss();if(b&&guards(g,b.m)>=1.5)return b.m>=.7?'Guards against magic, boss soon':b.m<=.3?'Guards against hits, boss soon':'Guards you, boss soon';
    const f=(I[g].p?fits(g):t?fits(t):[])[0];if(f)return`Feeds ${S[f.s].n}`;
    const tw=st.team.length&&!cfg.dmg?teamWhy(itemTeam(I[g].p||!t?g:t)):null;if(tw)return tw;
    if(!cfg.dmg&&I[g].p&&RI[g]?.[2]>=2&&teamNeed()>1&&st.team.length>2)return'Your team has no healer';
    if(st.plan?.includes(g)||t&&st.plan?.includes(t))return t&&t!==g?`For ${I[t].n}, in your plan`:'In your plan';
    const s=!cfg.dmg&&h.si[g];if(s&&s[1]-h.b>=2)return`Wins ${(s[1]-h.b).toFixed(0)} points more often`;return t&&t!==g?`Toward ${I[t].n}`:bw||'Suits this hero'}
  if(c.id?.startsWith('v:')){
    const s=c.id.slice(2);
    return pwWhy('s',s)||dmShortS(s)||c.why?.[0]?.t||'Suits this hero'
  }
  const w0=(c.why||[]).map(x=>x.t).find(t=>/^Serves your/.test(t));if(w0)return w0.replace(/\.$/,'');const w=(c.why||[]).map(x=>x.t).find(t=>/^Goes with your/.test(t));if(w)return w.replace(/\.$/,'').replace(/^(Goes with your [^,]+),.*/,'$1');
  if(c.id?.startsWith('a:')){const e=augGain(c.id,c.augs[0]?.r??0);return e?gainTxt(aug(c.id),e).replace('gets about','about'):`Boosts ${aug(c.id).ab}`}if(c.id?.startsWith('s:'))return`Boosts ${S[c.id.split(':')[1]].n}`;return'Suits this hero'}
