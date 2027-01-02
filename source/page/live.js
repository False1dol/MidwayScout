// Demo sessions use their own memory even when opened from the live window.
const localStorage=self.demoStore||(()=>{try{return window.localStorage}catch{return null}})();
const fileMode=location.protocol==='file:';
/* ---------- following the run ---------- */
let live={on:false,who:'',watch:false,per:{},ab:[],level:0,slots:0,alive:true,shop:null,shopAt:0,choice:null,choiceAt:0,rawKey:'',rawN:0,stageSeen:0,lastShopEnd:0,items:{},paused:false,match:'',phase:'',liveKnown:false,boss:null},R0=null,net={ok:false,s:null},adv={lines:[],marks:[],mode:'wait'},seenN=0;
const now=()=>Date.now(),RUN='midway-live-run';
const count=(l,x)=>l.filter(y=>y===x).length;
function saveRun(){try{localStorage.setItem(RUN,JSON.stringify({match:live.match,st,stageSeen:live.stageSeen,diff:st.diff}))}catch(e){}}
// Dota's own box can cover a card for a while: cards of the same offer that were read before stay
function keepCards(c,o){if(!c||!o?.souv||c.who!==o.who)return c;const key=x=>x.id||x.t;if(!c.souv)return c.who==='Crumpy'&&c.cards.every(x=>/Souvenir Augment/.test(x.t)&&o.souv.some(y=>!y.id&&Math.abs(y.x-x.x)<.1))?o:c;
  if(!c.souv.some(x=>o.souv.some(y=>key(y)===key(x))))return c;const old=o.souv.filter(y=>!c.souv.some(x=>key(x)===key(y)||Math.abs(x.x-y.x)<.15)),all=c.souv.concat(old).sort((a,b)=>a.x-b.x);return all.length>3?c:{...c,souv:all}}
function newRun(id,heroId){const d=st.diff;
  // A recent boss, purchase, or voice cue belongs to the previous match.
  Object.assign(live,{boss:null,bossAt:0,offer:null,mp:null,last:null,page:'',rawKey:'',rawN:0,svLast:null,
    alive:true,hand:null,lifeGold:null,augGold:null,map:null,mapH:[],held:[],dead:[],newB:[],ownB:[]});
  pb.live=null;vcSaid.clear();vcPage=vcT='';vcAt=0;
  st={hero:st.hero,bd:{},round:0,won:false,gold:0,lives:2,full:null,owned:[],augs:[],souvs:[],team:[],plan:[],plan0:null,log:{},diff:d};live.seen={};if(H[heroId])st.hero=heroId;live.match=id;live.stageSeen=0;live.shop=null;live.shopAt=0;live.lastShopEnd=0;live.choice=null;st.sg=null;live.svMiss=0;live.items={};live.per={};live.who='';live.known=false;live.hudId=null;live.alV={};live.lvK={};live.lvOk=false;live.extra=[]}
// While you watch a game the feed lists every player (team2.player0 and so on). Take the one you are looking at and treat them as you.
function watched(g){const hs=[];for(const t in g?.hero||{})if(/^team\d+$/.test(t))for(const p in g.hero[t]||{}){const h=g.hero[t][p];if(/^player\d+$/.test(p)&&h?.name&&H[h.name.replace('npc_dota_hero_','')])hs.push({t,p,k:t+p,h})}
  if(!hs.length)return null;const pick=hs.find(x=>x.h.selected_unit)||hs.find(x=>x.k===live.who)||hs[0],at=n=>g[n]?.[pick.t]?.[pick.p]||{};
  return{all:hs,k:pick.k,g:{map:g.map,hero:pick.h,player:at('player'),items:g.items?.[pick.t]?.[pick.p],abilities:at('abilities')}}}
const itemsOf=it=>Object.keys(it||{}).filter(k=>/^slot[0-8]$/.test(k)).map(k=>(it[k]?.name||'').replace(/^item_/,'')).filter(x=>I[x]);
// st.sg is the one souvenir in st.souvs that was only assumed from the mouse: marked, never kept with a run, and gone when the screen shows something else
const fresh=()=>({lives:2,lk:false,augs:[],souvs:[],sg:null,alive:true});
// Some watched games send no player data at all. Then the hero and the gold come from the screen.
function followScreen(L,ar,o={}){const q=readHud(L,ar);
  // the map feed knows it
  if(mapOk()&&live.map.h.some(x=>x[1])){if(q.gold!=null)st.gold=q.gold;return}
  // no name: a souvenir that only one hero can have, seen the same twice
  if(q.id)live.soN=0;else if(o.sv){const c=o.sv.map(x=>S[x]?.h).find(h=>H[h]);if(c&&c!==st.hero){live.soN=live.soH===c?(live.soN||0)+1:1;live.soH=c;if(live.soN>1)q.id=live.hudId=c}else live.soN=0}
if(q.gold!=null)st.gold=q.gold;
  // a name that is there, but surely not this hero's: better none than the wrong one, unless you picked it yourself
  if(!q.id){live.odd=q.nm.length>4&&live.known&&live.hand!==st.hero&&likeName(q.nm,st.hero)<.5?(live.odd||0)+1:0;if(live.odd>2){live.known=false;live.who='';live.hudId=null;live.odd=0}return}live.odd=0;
  if(q.id===live.hudId||!live.known){if('s:'+q.id!==live.who)seeHero(q.id)}live.hudId=q.id}
function seeHero(id){follow({k:'s:'+id,all:[{k:'s:'+id,h:{}}],g:{hero:{name:'npc_dota_hero_'+id}}});live.known=true}
// picked by hand in the side window: stays until another name is read
function pickHero(id){if(!live.screen||!H[id])return;live.hand=id;if('s:'+id!==live.who)seeHero(id);live.hudId=null;saveRun();drawn='';advise();render()}
document.addEventListener('click',e=>{const b=e.target.closest('[data-hero]');if(b)pickHero(b.dataset.hero)});
function follow(w){ // every player keeps their own lives, souvenirs and augments
  live.all=w.all.map(x=>({k:x.k,h:(x.h.name||'').replace('npc_dota_hero_','')}));const per=live.per;const cur=per[live.who];if(cur)Object.assign(cur,{lives:st.lives,lk:st.lk,augs:st.augs,souvs:st.souvs,sg:st.sg,alive:live.alive});
  for(const x of w.all){const q=per[x.k]??=fresh();if(x.k===w.k&&x.k===live.who)continue;if(!live.lvOk&&q.alive&&x.h.alive===false&&![4,9].includes(st.round)&&/IN_PROGRESS/.test(live.phase))q.lives=Math.max(0,q.lives-1);if(x.h.alive!=null)q.alive=x.h.alive}
  if(w.k!==live.who){const q=per[w.k];live.who=w.k;st.hero=w.g.hero.name.replace('npc_dota_hero_','');st.plan=[];live.seen={};st.lives=q.lives;st.lk=q.lk;live.swapAt=now();live.svKey='';st.augs=q.augs;st.souvs=q.souvs;live.alive=q.alive;st.sg=q.sg||null;live.svMiss=0;st.owned=[];live.extra=[];live.itOk=false;live.last=null;live.shop=null;live.choice=null;live.rawKey='';live.lifeGold=live.augGold=null}}
function onGsi(g){
  live.phase=g?.map?.game_state||'';const w=watched(g);if(w&&g.map?.matchid&&g.map.matchid!==live.match)newRun(g.map.matchid,'');live.watch=!!w;live.screen=!w&&(g?.player?.team_name==='spectator'||(!g?.hero?.name&&g?.hero?.id===0&&/IN_PROGRESS/.test(live.phase)));
  if(live.screen){live.watch=true;live.mode=g.map?.customgamename||'';live.on=/dark_carnival|midway/i.test(JSON.stringify(g.map||{}));if(g.map?.matchid&&g.map.matchid!==live.match)newRun(g.map.matchid,'');live.level=0;live.ab=[];live.slots=0;live.alive=true;return}
  if(w){follow(w);st.team=w.all.filter(x=>x.k!==w.k&&x.t===w.k.slice(0,x.t.length)).slice(0,3).map(x=>({h:x.h.name.replace('npc_dota_hero_',''),it:itemsOf(g.items?.[x.t]?.[x.p])}));g=w.g}else live.who='';
  const m=g?.map||{},h=g?.hero||{},p=g?.player||{};live.mode=m.customgamename||'';live.on=/dark_carnival|midway/i.test(JSON.stringify(m));live.phase=m.game_state||'';live.paused=!!m.paused;
  if(!live.on)return;
  const hid=(h.name||'').replace('npc_dota_hero_','');if(m.matchid&&m.matchid!==live.match)newRun(m.matchid,hid);
  if(H[hid]&&hid!==st.hero){st.hero=hid;st.augs=st.augs.filter(a=>a.k[0]!=='a')}
  if(p.gold!=null)st.gold=p.gold;live.level=h.level||0;
  if(m.win_team&&m.win_team!=='none'&&p.team_name)st.won=m.win_team===p.team_name;
  // lives are only counted down by hand until the hearts under the portraits were read once
  if(!live.lvOk&&live.alive&&h.alive===false&&![4,9].includes(st.round)&&/IN_PROGRESS/.test(live.phase))st.lives=Math.max(0,st.lives-1);
  if(h.alive!=null)live.alive=h.alive;
  const it=g.items||{},own=[];let slots=0;for(const k in it){const n=it[k]?.name;if(!n||n==='empty'||!/^(slot|stash|teleport|neutral)/.test(k))continue;if(/^slot[0-8]$/.test(k))slots++;const id=n.replace(/^item_/,'');if(I[id]&&/^(slot|stash)/.test(k))own.push(id)}
  if(h.aghanims_shard&&!own.includes('aghanims_shard'))own.push('aghanims_shard');if(h.aghanims_scepter&&!own.includes('ultimate_scepter'))own.push('ultimate_scepter');
  if(g.items){for(const id of new Set(own))if(count(own,id)>count(st.owned,id))bought(id);st.owned=own;live.slots=slots}
  live.ab=Object.keys(g.abilities||{}).sort().map(k=>g.abilities[k]).filter(a=>a?.name&&!/^(plus_|seasonal|special_bonus|ability_capture|abyssal_)/.test(a.name)&&a.level!=null&&!a.name.includes('empty'));
  const buffs=JSON.stringify(h.permanent_buffs||h.buffs||'');for(const x of buffs.matchAll(/dark_carnival_relic_([a-z_]+)/g))hasSouv(x[1]);
}
function hasSouv(id){if(!S[id])return;if(id===st.sg)st.sg=null;else if(!st.souvs.includes(id)){dropGuess();st.souvs.push(id)}}
function dropGuess(){if(st.sg){st.souvs=st.souvs.filter(x=>x!==st.sg);st.sg=null}live.svMiss=0}
// which card of a souvenir choice the mouse was on most
function pointed(o){const t={};let b=null;for(const[mx,my]of live.mp?.length?live.mp:o.mp||[]){const x=(mx-.5)*live.ar,q=live.choice?.souv?.find(z=>x>z.b[0]&&x<z.b[0]+z.b[2]&&my>z.b[1]&&my<z.b[1]+z.b[3]);if(q){const k=q.id||'aug';t[k]=(t[k]||0)+1;if(!b||t[k]>=t[b])b=k}}return b}
function bought(id){logBuy(id);learnNum(id); // the augments that sat on the card are now yours
  const R=live.last;if(!R||now()-live.shopAt>15000)return;
  for(const c of R.cols){if(c.id===id&&!c.done){c.done=1;for(const p of c.parts)if(!p.owned&&!p.done&&p.aug?.k)st.augs.push({k:p.aug.k,r:p.aug.r,on:p.id});return}
    const p=c.parts.find(p=>p.id===id&&!p.owned&&!p.done);if(p){p.done=1;if(p.aug?.k)st.augs.push({k:p.aug.k,r:p.aug.r,on:p.id});return}}}
// the hearts under the portraits at the top left, seen the same twice. "me" is your own large portrait
function readLives(lv){const seen=live.lvK??={};for(const[id,n]of lv){const same=seen[id]===n;seen[id]=n;if(!same)continue;live.lvOk=true;
  if(id==='me'?!live.watch:live.watch&&id===st.hero){st.lives=n;st.lk=true}
  else if(live.watch&&!live.screen){const k=(live.all||[]).filter(x=>x.h===id);if(k.length===1&&live.per[k[0].k])Object.assign(live.per[k[0].k],{lives:n,lk:true})}}}
function onOcr(o){
  const L=toLines(o).filter(l=>!live.panel||!(l.x>o.w/o.h/2-.2&&l.y>.255&&l.y<.255+live.panel)),t=now();live.ar=o.w/o.h;
  const d=readDiff(L);if(d!=null)st.diff=d;fcOcr(L);
  // right after you turn to another player the picture may still show the one before: nothing is taken from it
  if(live.watch&&!live.screen){const id=readHud(L,live.ar).id;if(t-(live.swapAt||0)<2500||id&&id!==st.hero)return}
  if(live.screen&&live.on)followScreen(L,live.ar,o);
  if(o.lv&&live.on)readLives(o.lv);
  if(o.gold!=null&&live.screen)st.gold=o.gold;
  if(o.al&&live.on&&(!live.watch||live.screen)&&!(mapOk()&&live.mapH?.length>1)){const v=live.alV??={};for(const x of o.al)if(H[x])v[x]=(v[x]||0)+1;st.team=Object.keys(v).filter(x=>x!==st.hero&&v[x]>1).sort((a,b)=>v[b]-v[a]).slice(0,3).map(h=>({h,it:[]}))}
  // items of a watched hero, seen the same twice. An unsure slot keeps what was known before
  if(o.it&&live.screen&&live.known){const k=st.hero+o.it;if(k===live.itKey){const s=o.it.filter(x=>I[x]),q=o.it.filter(x=>x==='?').length,old=st.owned.filter(x=>!s.includes(x));st.owned=s.concat(q?old.slice(0,q):(live.extra||[]).filter(x=>!s.some(y=>contains(y,x))));live.itOk=true}live.itKey=k}
  // the souvenirs of the hero shown at the bottom, seen the same twice: the feed often leaves them out, above all while watching. "?" is one that was not recognised
  if(o.sv&&live.on&&(!live.screen||live.known)){const id=readHud(L,live.ar).id,k=st.hero+o.sv;if(id===st.hero||live.watch&&!id){if(k===live.svKey){const s=o.sv.filter(x=>S[x]);if(s.length){if(s.length===o.sv.length){st.souvs=s;st.sg=null;live.svMiss=0}else for(const x of s)hasSouv(x)}
    // one picture is not recognised: that could be the assumed one, but not for long
    if(st.sg){live.svMiss||=t;if(t-live.svMiss>45000)dropGuess()}}live.svKey=k}else live.svKey=''}
  // the chat says which souvenir was taken; teammates get such lines too, so only one of the offered cards counts
  if(live.offer&&t-live.offerAt<25000){const c=L.filter(l=>/received.*souvenir/.test(l.n)),q=live.offer.filter(x=>c.some(l=>l.n.includes(nk(S[x].n))));
    // an ally can be given the same one, so without the mouse on that card it stays assumed
    if(q.length===1&&!st.souvs.includes(q[0])){const b=live.choice?.souv?pointed(o):live.ptd;dropGuess();st.souvs.push(q[0]);if(b!==q[0])st.sg=q[0];live.told=q[0];live.offer=null}else if(q.length===1){if(st.sg===q[0]&&live.ptd===q[0])st.sg=null;live.told=q[0];live.offer=null}}
  const R=readShop(L);let s=readStage(L);
  // a card that was bought stays there, nearly black
  if(R&&o.edge)for(const f of R.offers){const q=o.edge.filter((_,i)=>{const y=(154+i*8)/1080;return y>f.y+.02&&y<f.y+f.h-.015}).sort((a,b)=>a-b);if(q.length>2&&q[Math.floor(q.length*.7)]<45)f.sold=true}
  if(s!=null){live.sv=live.sv===s?s:(live.svT=s,s);if(live.svLast===s){if(s!==st.round){st.round=s}live.stageSeen=t}live.svLast=s}
  if(R&&(R.cols.length||R.offers.length)){
    if(live.screen)for(const c of R.cols){const own=c.parts.filter(p=>p.owned).map(p=>p.id);for(const x of own)if(count(st.owned,x)<count(own,x)){st.owned.push(x);(live.extra??=[]).push(x)}}
    if(live.shopAt&&t-live.shopAt>75000&&t-live.stageSeen>45000&&st.round<14)st.round++; // a new shop without a readable stage name means one stage further
    if(R.life==='max'||o.hearts!=null)st.lk=true;if(live.lvOk);else if(R.life==='max')st.lives=Math.max(st.lives,3,o.hearts||0);else if(o.hearts!=null)st.lives=o.hearts; // the hearts are dimmed when they are all full
    if(!live.lvOk&&o.hearts==null&&typeof live.shop?.life==='number'&&live.lifeGold!=null&&live.shop.life===live.lifeGold-st.gold)st.lives++;
    live.lifeGold=st.gold;
    const old=live.shop?.offers.find(f=>f.aug&&f.k);if(old&&live.augGold!=null&&!old.sold&&(R.offers.some(f=>f.aug&&f.k===old.k&&f.sold)||!R.offers.some(f=>f.aug&&f.k===old.k)&&live.augGold-st.gold===old.price)&&!live.shop.took){const h=hostFor(old.k,old.r);st.augs.push(h?{k:old.k,r:old.r,on:h.id}:{k:old.k,r:old.r});live.shop.took=1}if(old&&live.shop.took)R.took=1;live.augGold=st.gold;
    // the shop only sells souvenir augments for souvenirs you own
    for(const f of[...R.offers,...R.cols.flatMap(c=>c.parts.map(p=>p.aug).filter(a=>a&&a.d<=1))])if(f.k?.startsWith('s:'))hasSouv(f.k.split(':')[1]);
    if(live.screen||!net.s?.gsi||net.s.gsiAge>30){if(R.gold!=null)st.gold=R.gold}
    // two equal looks in a row before anything is advised, so half-drawn pages say nothing
    const key=JSON.stringify([R.cols.map(c=>[c.id,c.total,c.parts.map(p=>[p.id,p.owned,p.price,p.aug?.k])]),R.offers.map(f=>[f.k,f.price,f.sold]),R.rr,R.free,st.gold]);
    live.rawN=key===live.rawKey?live.rawN+1:1;live.rawKey=key;
    if(live.rawN>=2||!live.shop||o.fresh){live.shop=still(R,live.shop);live.last=R}
    if(live.rawN===2){const k=R.cols.map(c=>c.id).join();if(k&&k!==live.page){for(const id of (live.page||'').split(','))if(id&&I[id]){(live.seen??={})[id]=1}live.page=k}}
    live.shopAt=t;live.choice=null;live.interest='shop';return}
  if(live.shop&&(o.gone||t-live.shopAt>1500)){live.shop=null}
  const c=seat(keepCards(readChoice(L),live.choice));
  if(c){const k=JSON.stringify([c.who,(c.souv||c.cards).map(x=>x.id||x.t)]);if(k===live.chKey||!live.choice)live.choice=c;live.mp=o.mp;live.chKey=k;live.choiceAt=t;if(c.souv){live.offer=c.souv.map(x=>x.id).filter(Boolean);live.offerAt=t;live.told=null}live.interest='choice';return}
  // the advice says nothing about what was taken: only the mouse on a card counts, and even that is only assumed until the screen shows it
  if(live.choice&&(o.gone||t-live.choiceAt>1500)){if(live.choice.souv){const g=live.ptd=pointed(o);if(!live.told&&!live.choice.souv.some(x=>st.souvs.includes(x.id))&&g&&g!=='aug'){dropGuess();st.sg=g;st.souvs.push(g)}}live.choice=null}
  live.interest='';
  const b=D.bosses.find(b=>L.some(l=>l.y<.2&&l.n.length>5&&same(l.n,nk(b.n))>=0));if(b){live.boss=b;live.bossAt=t}else if(live.bossAt&&t-live.bossAt>30000)live.boss=null;
}
/* ---------- what to say ---------- */
const money=n=>n==null?'?':fmt(n);
function advise(){
  const lines=[],marks=[],why_=[],badges=[],say=[],adv0={};let mode='wait';const A=(tone,t)=>lines.push([tone,t]);const h=hero();
  if((!live.on&&!live.shop&&!live.choice)||(live.screen&&!live.known&&(live.shop||live.choice))){adv={lines,marks,why_,mode};return}
  // sockets can only be called free when the run was followed from its first shop
  if(live.watch)st.full=false;else if(st.full==null&&(live.on||live.shop))st.full=st.round<=1&&!st.owned.some(x=>I[x]?.p&&cost(x)>1500);
  const sk=live.level&&live.alive?nextSkill():null;
  if(live.on||live.shop)planAll();
  if(live.shop){mode='shop';const p=decide(live.shop);
    A('pick',p.buys.length?'Buy now':'This shop');
    p.buys.forEach((b,i)=>{A('good',`${i+1}. ${b.verb} ${b.n} (${money(b.price)})`);marks.push({...b.at,tone:'good',label:p.buys.length>1?String(Math.min(i+1,3)):''});why_.push(b);if(b.pens?.length)A('warn',`Drawback: ${b.pens.join(', ')}`)});
    if(p.pin){A('pick',`Pin ${I[p.pin.id].n}, ${money(p.pin.price)} next time`);marks.push(mark(p.pin.cx-.0148,.1315,.0296,.0296,'pick',''));why_.push({...p.pin,verb:'Pin'})}
    if(p.roll){A(p.buys.length?'plain':'pick',`${p.buys.length?'Then reroll':'Reroll'} (${p.roll==='free'?'free':money(live.shop.rr)})${p.want?`. Look for ${p.want}`:''}`);if(!p.buys.length)marks.push({...rrMark(live.shop),tone:'pick',label:''})}
    if(!p.buys.length&&!p.roll)A('plain',p.pin?'Save your gold for it.':'Nothing here is worth your gold. Save it.');
    const bag=p.buys.length&&sellTip();if(bag)A('warn',bag);
    const bad=live.shop.cols.filter(c=>!c.sure).map(c=>I[c.id].n).concat(live.shop.offers.filter(f=>!f.sure&&!f.sold).map(f=>f.k?.startsWith('i:')?I[f.k.slice(2)].n:f.k?.startsWith('v:')?S[f.k.slice(2)].n:'the augment on the right'),live.shop.odd?[live.shop.odd===1?'one column':live.shop.odd+' columns']:[]);if(bad.length)A('dim',`Not read clearly, check yourself: ${bad.join(', ')}.`);
    const nx=D.rounds[st.round];if(nx.kind==='boss'||nx.kind==='final')A('dim',`Next is a boss fight.${st.lives<=1?' You are low on lives.':''}`);
    p.all.filter(c=>c.sure&&tierNo(c.v)<2).slice(0,6).forEach(c=>badges.push([c.at.x+(c.ci!=null&&!c.part&&!p.buys.some(b=>b.key===c.key)?.079:0),c.at.y,tierL(c.v)]));const gems=[];live.shop.cols.forEach((c,ci)=>c.parts.forEach((q,pi)=>{if(q.owned||q.unseen||!q.aug?.y||q.aug.xv==null)return;const T=tierL(q.aug.xv);if(q.aug.k&&T<'B'||T==='S')gems.unshift([c.c+AW,q.aug.y,T]);else if(p.buys.some(b=>b.key==='c'+ci||b.key==='p'+ci+'.'+pi))gems.push([c.c+AW,q.aug.y,T])}));if(!marks.length)say.push(p.pin?'':'Save');
    logAdvice(p);if(!st.plan0&&st.round>=5)st.plan0=st.plan?.slice()||null;adv={lines,marks,why_,mode,all:p.all,plan:p,badges,gems,say,prep:prepTip()};
  }else if(live.choice){mode='choice';const c=live.choice;live.pick=null;
    if(c.souv){const e=c.souv.map(x=>{if(!x.id){const v=souvAug(x.r);return{...x,v:v-(x.pen?curseCost(x.pen):0),why:[why(st.souvs.length?'It strengthens a souvenir you already have.':'You have no souvenir it could strengthen.','game')].concat(x.pen?why(`It costs you: ${x.pen}.`,'game'):[]),n:x.t,verb:'Take'}}const s=souvScore(x.id);return{...x,l:s.l,set:s.set,v:s.v-(x.pen?9:0),why:x.pen?svSay(s.why,s.v-9).concat(why(`It costs you: ${x.pen}.`,'game')):s.why,n:S[x.id].n,verb:'Take'}}).sort((a,b)=>b.v-a.v);
      live.pick=e[0].id;adv0.say2='Take '+e[0].n;A('pick',`${c.who}: choose a souvenir`);A('good',`Take ${e[0].n}`);const r=e[0].why.find(w=>w.s!=='stats');if(r&&r.t.length<130)A('dim',r.t);if(e[1]&&e[0].v-e[1].v<4)A('plain',`${e[1].n} is nearly as good.`);
      marks.push(mark(...e[0].b,'good',''));e.forEach(x=>badges.push([x.b[0],x.b[1],souvT(x.v)]));why_.push(...e)}
    else{const q=pickVisitor(c);adv0.say2=q.c?q.c.t.replace(/^(Receive|Take|Reach|Turn|Grow|Shrink)?/,m=>m==='Receive'||!m?'Take ':m)+(q.item?', on '+I[q.item].n:''):'';A('pick',c.who);if(q.c){A('good',q.c.t.replace(/^Receive/,'Take'));marks.push(mark(...q.c.b,'good',''))}else{const lv=['Shifty','Smitty','Recycleseus','Asmodeal'].includes(c.who);say.push(lv?'Leave':'Your choice');A('plain',c.who==='Asmodeal'?'Leave. A life is worth more.':lv?'Leave.':'Your choice. None of these stands out.')}
      if(q.item){adv0.give=q.item;if(q.c)adv0.pics=[[q.c.b[0]+q.c.b[2]/2,q.c.b[1]-.039,q.item]]}
      if(q.why)A('dim',q.why);why_.push({n:c.who,verb:'Visitor',why:[why(q.why,'judgement')],v:50})}
    adv={lines,marks,why_,mode,badges,say,...adv0};if(!adv.say2&&c.cards&&say[0]==='Leave')adv.say2='Leave';
  }else{mode='fight';const r=D.rounds[st.round];
    if(live.boss){A('pick',live.boss.n);live.boss.do.slice(0,2).forEach(t=>A('plain',t));live.boss.watch.slice(0,1).forEach(t=>A('warn',t))}
    if(live.screen&&!live.boss){if(live.known){A('pick',`If you were playing ${h.n}`);A('plain','Usual items: '+Object.keys(h.si).slice(0,3).map(x=>I[x].n).join(', '))}else A('pick','Select a hero to get advice')}
    else if(live.watch&&!live.boss){A('pick',`If you were playing ${h.n}`);const w=wantPart();if(w)A(w.can?'good':'plain',`${w.can?'Buy':'Save for'} ${w.txt}`)}
    adv={lines,marks,why_,mode}}
  adv.sk=mode!=='choice'?sk:null;if(adv.sk)A('good',`Level up ${sk}`);
}
function wantPart(){const h=hero(),b=pool(h).filter(t=>!st.owned.includes(t)&&h.si[t]).map(t=>{const n=need(t,st.owned);return{t,n,v:finVal(t,h)+45*n.used/((n.used+n.cost)||1)}}).sort((a,b)=>b.v-a.v)[0];if(!b)return null;
  if(b.n.cost<=st.gold)return{can:true,txt:`everything left for ${I[b.t].n} (about ${fmt(b.n.cost)})`};const m=[...new Set(b.n.miss)].sort((x,y)=>cost(y)-cost(x)),c=m.find(x=>cost(x)<=st.gold);return c&&c!==b.t?{can:true,txt:`${I[c].n} for ${I[b.t].n} (about ${fmt(cost(c))})`}:{can:false,txt:`${I[m[m.length-1]||b.t].n} for ${I[b.t].n}`}}
function adviceText(){const ar=live.ar||16/9,f=n=>n.toFixed(4),X=x=>f(.5+x/ar);const s=[cfgRow()],vr=voiceRow();if(vr)s.push(vr);if(live.on)s.push('N\t1'+'\t'+(live.screen&&live.known?1:0)+'\t1');if(live.interest)s.push('K\t'+live.interest);if(!cfg.over){live.panel=0;return s.join('\n')}
  // over the game: light, tier letters and one small picture. Words only when there is nothing to point at.
  const say=(adv.say||[]).filter(Boolean);say.forEach(x=>s.push('T\tplain\t'+x));if(adv.sk&&cfg.skill){const k=abIdx(adv.sk);if(k>=0)s.push('U\ta_'+st.hero+'_'+k)}
  adv.marks.filter(m=>isFinite(m.x+m.y)).forEach(m=>s.push(['M',X(m.x),f(m.y),f(m.w/ar),f(m.h),m.tone,m.label].join('\t')));if(cfg.letters)(adv.badges||[]).filter(b=>isFinite(b[0]+b[1])).forEach(([x,y,t])=>s.push(['B',X(x),f(y),t].join('\t')));if(cfg.letters)(adv.gems||[]).slice(0,5).filter(b=>isFinite(b[0]+b[1])).forEach(([x,y,t])=>s.push(['G',X(x),f(y),t].join('\t')));
  (adv.pics||[]).forEach(([x,y,id])=>s.push(['I',X(x),f(y),'i_'+id].join('\t')));
  live.panel=say.length||adv.sk&&cfg.skill?.02+.042*say.length+(adv.sk&&cfg.skill?.055:0):0;const hv=hoverRows();if(hv)s.push(hv);return s.join('\n')}
const abIdx=(n,h=hero())=>h.ab.findIndex(a=>nk(a.n)===nk(n)||nk(a.n).startsWith(nk(n))||nk(n).startsWith(nk(a.n)));
const souvT=v=>tierL(v); // items, augments and souvenirs share one scale

/* ---------- the side window ---------- */
function status(){const s=net.s,y=s?.sys||{},o=[];if(fileMode&&!demoMode)return[['mid','Offline guide. Open START.bat for live advice in Dota 2.']];
  if(!net.ok)return[['bad','Helper disconnected. Open START.bat to reconnect to Dota 2.']];
  if(y.note)o.push(['bad',y.note]);
  if(y.option==='restart'&&s.gsiAge>30)o.push(['bad','Dota was already open without its game feed. Close Dota, then start START.bat again. It opens Dota the right way.']);
  if(y.cfg!=='ok')o.push(['mid','Dota was not found through Steam, so gold and items cannot be read. Shop prices are still read from the screen.']);
  if(y.ocr==='missing')o.push(['bad','Windows has no English text recognition. Open Windows Settings, Time & language, Language, add English (United States), then start again.']);
  if(y.black)o.push(['bad','The picture of the game is black. In Dota, open Settings, Video and set Display Mode to Borderless Window.']);
  if(!o.length){if(s.gsiAge>30)o.push(['mid','Waiting for Dota. Start a Midway of Madness run and this page fills itself.']);else if(!live.on&&!live.shop)o.push(['mid','Dota is connected. Waiting for a Midway of Madness run.']);else o.push(['good',live.screen?(live.known?'Watching a game. Hero, gold and items are read from your screen.':'Watching a game. Select a hero so that their name shows above the portrait.'):live.watch?'Watching a game. Advice is for the hero you have selected.':'Reading your game.'])}
  return o}
// pictures first, words on hover
const tip=(n,w)=>esc([n,...(w||[]).map(x=>noWin(typeof x==='string'?x:x.t||''))].filter(Boolean).join('\n'));
const el=(n,a,b)=>`<${n} ${a}>${b==null?'':`${b}</${n}>`}`;
// items, souvenirs, heroes and the life have a sharper picture, b_ in front of the name. Where there is none the small one steps in, and the missing one is not asked for again
const noBig=new Set(),img=(f,n,c='')=>el('img',`src="img/${/^([hiv]_|x_life$)/.test(f)&&!noBig.has(f)?'b_':''}${f}.png" alt="${esc(n)}" class="${c}"${f.startsWith('i_')?` data-item="${esc(f.slice(2))}"`:''} decoding="sync"`);
const iP=(id,c)=>img('i_'+id,I[id]?.n||id,c),vP=(id,c)=>img('v_'+id,S[id]?.n||id,c);
function augP(k,r,c=''){const p=k.split(':');return p[0]==='a'?img('a_'+p[1]+'_'+p[2],aug(k).n.split(':')[0],c+' q'+r):p[0]==='s'?vP(p[1],c+' q'+r):img('x_'+['common','uncommon','rare','legendary'][r],aug(k).n,c+' q'+r)}
const RI_={w:['Clears waves','M2 9c2-5 5-5 7 0s5 5 7 0M2 15c2-5 5-5 7 0s5 5 7 0'],b:['Hurts bosses','M9 2a6 6 0 0 0-4 10v3h8v-3A6 6 0 0 0 9 2ZM7 9v.1M11 9v.1'],t:['Helps the team','M9 3v12M3 9h12']};
const role=r=>r.map(k=>el('svg',`class="ro ${k}" viewBox="0 0 18 18" role="img" aria-label="${RI_[k][0]}"`,el('title','',RI_[k][0])+el('path',`d="${RI_[k][1]}"`,''))).join('');
const rolesOf=c=>c.key==='life'?[]:c.id?.startsWith('v:')?roleOf(souvInfo(c.id.slice(2)).r):c.id&&/^[ags]:/.test(c.id)?[]:(()=>{const id=c.gain[0];if(!id)return[];const g=RI[id]?id:goalOf(id);return g&&RI[g]?roleOf(RI[g]):[]})();
const pen=p=>p?.length?`<span class="pen" title="${esc('Drawback: '+p.join(', '))}">${esc(p.join(', ').replace(/ ?spell amplification/,' spell').replace('attack speed','atk speed'))}</span>`:'';
const tb=(t)=>`<b class="t t${t}">${t}</b>`;
const picOf=(c,k)=>c.key==='life'?img('x_life','A life','xl '+(k||'')):/^[ag]:|^s:/.test(c.id||'')?augP(c.id,c.augs[0]?.r??0,k):c.id?.startsWith('v:')?vP(c.id.slice(2),k):iP(c.gain[0],k);
// what a souvenir goes with: your items, souvenirs and skills, or the skills it changes
const withP=e=>{const b=(e.set||[]).filter(x=>x.v>0),p=b.concat((e.l||[]).filter(x=>x.v>.3&&!x.a&&!b.some(y=>y.s===x.s&&y.s))).slice(0,3).map(x=>x.i?iP(x.i):x.s?vP(x.s):skP(x.ab)),n=sNeed(e.id),g=sGive(e.id),q=p.length?p:(S[e.id].ab||skills(hero()).map(x=>({n:x.n,v:(dot(n,x.g)+dot(x.w,g))*x.k})).filter(x=>x.v>.7).sort((a,b)=>b.v-a.v).slice(0,2).map(x=>x.n)).slice(0,3).map(skP);return q.length?`<span class="to">+ ${q.join('')}</span>`:''};
const skP=n=>{const k=abIdx(n);return k<0?'':img('a_'+st.hero+'_'+k,n)};
const whole=c=>c.ci!=null&&!c.part;
/*VIEW*/
// a picture that is missing becomes its name
document.addEventListener('error',e=>{const t=e.target;if(t.tagName==='IMG'){const m=t.src.match(/\/b_(\w+)\.png$/);if(m){noBig.add(m[1]);t.src=`img/${m[1]}.png`;return}const s=document.createElement('span');s.className='ph '+t.className;s.textContent=t.alt;t.replaceWith(s)}},true);
document.addEventListener('toggle',e=>{if(e.target.tagName==='DETAILS')moreOpen=e.target.open},true);

/* ---------- loop ---------- */
function step(s){net.s=s;const gj=s.gsiAge<60?s.gsi:null;if(gj)onGsi(gj);else live.on=false;onMap(s.map,s.mapAge);
  if(s.ocr&&s.ocrAge<3){if(s.ocrStamp!==live.oStamp||s.ocrStamp==null){live.oStamp=s.ocrStamp;onOcr(s.ocr)}}
  if(live.boss&&now()-live.bossAt>30000)live.boss=null;if(live.shop&&now()-live.shopAt>6000)live.shop=null;if(live.choice&&now()-live.choiceAt>9000)live.choice=null;if(!live.shop&&!live.choice)live.interest='';
  if(live.shop&&!shopSeen){shopSeen=1;try{localStorage.setItem('midway-live-shop','1')}catch(e){}}advise();
  // Forecasting and saving must keep running even while browsing the reference pages.
  if(D.fc&&(live.on||live.shop)&&(!live.screen||live.known))fcTick();
  runSnap();saveRun();render();tickSet();return adviceText()}
async function loop(){let sent='',at=0;for(;;){try{const r=await fetch('state?seen='+seenN);if(!r.ok)throw 0;const s=await r.json();net.ok=true;seenN=s.n;let a='';try{a=step(s)}catch(e){console.error(e.stack||e)}if(a!==sent||now()-at>4000){await fetch('advice',{method:'POST',body:a});sent=a;at=now()}}
  catch(e){
    net.ok=false;
    // Never recommend a purchase after losing the connection to the shop.
    live.on=false;live.shop=live.choice=live.boss=null;live.interest='';advise();
    render();tickSet();await new Promise(r=>setTimeout(r,1500))}}}
(async()=>{let a;
  try{a=await loadCatalog();if(!Array.isArray(a))throw Error('Missing catalog')}
  catch{$('#main').innerHTML='<p class="st bad">Could not load the hero and item data. Extract the entire folder, then reopen Midway Scout.</p>';return}
  for(const x of a){if(x.t==='hero')H[x.id]=x;else if(x.t==='item')I[x.id]=x;else if(x.t==='souv')S[x.id]=x;else D[x.t]=x.v}for(const h in D.more||{})H[h].it.push(...D.more[h]);
  NI=Object.keys(I).sort((a,b)=>I[a].c-I[b].c).map(k=>[nk(I[k].n),k]).filter(x=>!x[1].startsWith('recipe_'));NH=Object.keys(H).map(k=>[nk(H[k].n),k]);NS=Object.keys(S).map(k=>[nk(S[k].n),'v:'+k]);
  try{const o=JSON.parse(localStorage.getItem(RUN));if(o&&H[o.st.hero]&&D.rounds[o.st.round]&&['owned','souvs','augs','team'].every(k=>Array.isArray(o.st[k]))){st={...st,...o.st};live.match=o.match}}catch(e){}
  loadCfg();if(D.fc)rnAll();
  window.__live={funPlan,examples,exampleBoost,rrMark,decide,still,seat,readChoice,pwAll,pwHtml,pwFloor,pwItem,pwAug,pwSouv,pwWhy,candidates,cmAll,cmBest,cmHave,cmAug,cmItem,cmSouv,cmHtml,pbHtml,pbOffer,pbookHtml,pbOf,pbOpen,pbPool,pb,safeNeed,safeVal,safeOf,safeHtml,lsWho,onMap,step,bdSee,bdPull,bdFocus,bdAug,bdItems,bdItem,bdSet,bdSouv,bdPlan,styItem,stySkill,stySouv,SB:()=>SB,aug,augBest,abTy,fcModel,fcRead,fcParse,fcBias,fcNear,fcAll,svRoad,svDmg,svBest,svHtml,svItem,svAug,svLine,cfg,dmReset,dmTable,report,checks,onGsi,onOcr,advise,adviceText,render,get st(){return st},get live(){return live},get adv(){return adv},toLines,readShop,itemScore,finVal,souvScore,planAll,chance,bare,nextBoss,bossPrep,bossVal,teamNeed,teamHas,teamVal,itemTeam,souvTeam,augTeam,teamCtx,teamFit,bestPicks,pairFit,trait,shortWhy,decide,bestSets,pair,setVal,solo,poolS,SETS,S:()=>S,augScore,tierL,pool,H:()=>H,I:()=>I};
  if(demoMode){startDemo();return}
  render();
  if(!fileMode)loop()
})();
