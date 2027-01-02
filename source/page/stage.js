/* ---------- the live page: one screen, one thing to do at a time ---------- */
// Three signs carry what sentences used to: the pennant (tier S to D), arrowheads (how much it moves the result) and the gold light (do this now).
const IC={cost:'M12 4a8 8 0 1 0 0 16 8 8 0 0 0 0-16ZM12 8v8',c:'M12 4a8 8 0 1 0 0 16 8 8 0 0 0 0-16ZM12 7.500V12l3 2',r:'M12 4a8 8 0 1 0 0 16 8 8 0 0 0 0-16ZM12 12h8M17 9.500l3 2.500-3 2.500',t:'M7 4h10M7 20h10M8 4c0 5 8 6 8 16M16 4c0 5-8 6-8 16',d:'M19 4L9 14M19 4v4L11 16M6 13l5 5M8.500 15.500L4.500 19.500',l:'M12 19V6M6.500 11L12 5.500 17.500 11',n:'M5 6l6 6-6 6M12 6l6 6-6 6',h:'M12 5v14M5 12h14',m:'M4 8h9M4 12h13M4 16h8M16 8l4 4-4 4',p:'M5 5h14v14H5ZM9 9v.1M15 15v.1M15 9v.1M9 15v.1',q:'M12 4l7 3v5c0 4-3 7-7 8-4-1-7-4-7-8V7l7-3Z',x:'M6 6l12 12M18 6L6 18',pin:'M9 4h6l-1 6 3 3H7l3-3-1-6ZM12 13v7',roll:'M19 12a7 7 0 1 1-2-5M19 4v4h-4',boss:'M5 8l3 3 4-6 4 6 3-3-1 10H6L5 8Z',team:'M8 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6ZM16 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6ZM2.500 19c0-3 2.500-5 5.500-5s5.500 2 5.500 5M16 14c3 0 5.500 2 5.500 5',mag:'M12 3l2 7 7 2-7 2-2 7-2-7-7-2 7-2 2-7Z'};
IC.a=IC.d;
const ico=(k,n)=>`<svg class="ic" viewBox="0 0 24 24" ${n?`role="img" aria-label="${esc(n)}"`:'aria-hidden="true"'}><path d="${IC[k]||IC.l}"/></svg>`;
// arrowheads: 2 and 1 up, -1 and -2 down, 0 none
const eye=p=>p?.length?`<span class="eye" title="${esc('Drawback: '+penS(p))}">${img('x_eldritch','Drawback')}</span>`:'';
const EFW={2:'helps a lot',1:'helps',0:'about even','-1':'costs you','-2':'costs you a lot'};
const arw=(n,t='')=>n?`<svg class="aw ${n>0?'up':'dn'}" viewBox="0 0 16 ${Math.abs(n)>1?17:11}" role="img" aria-label="${esc(t||EFW[n])}">${t?`<title>${esc(t)}</title>`:''}${(Math.abs(n)>1?[1,7]:[1]).map(y=>`<path d="${n>0?`M2 ${y+7}L8 ${y+1}l6 6`:`M2 ${y+1}l6 6 6-6`}"/>`).join('')}</svg>`:'';
const lvN=(x,a,b)=>x>=b?2:x>=a?1:x<=-b?-2:x<=-a?-1:0;
const legend=()=>`<div class="lg">
  <span>${['S','A','B','C','D'].map(tb).join('')}</span><p>Tier for your build, best to worst</p>
  <span>${arw(2)}${arw(1)}</span><p>Improves your odds or damage</p>
  <span>${arw(-1)}${arw(-2)}</span><p>Reduces your odds or damage</p>
  <span>${img('x_eldritch','Eldritch')}</span><p>Comes with a drawback</p>
  <span><i class="lit"></i></span><p>Recommended now or in the shop</p>
</div>`;
// how much an item or souvenir moves the result against the average one of this hero: measured damage, or win rate in points
function eff(kind,id){if(cfg.fun)return null;const h=hero();if(cfg.dmg){const m=dmTable(kind,h)[id];if(!m)return null;const x=Math.round(dmNow(m));return{n:lvN(x,2,7),t:`${x<0?'−':'+'}${Math.abs(x)}% damage`}}
  const s=(kind==='i'?h.si:h.ss)?.[id];if(!s)return null;const x=shrink(h,s);return{n:lvN(x,.7,2.2),t:`${x<0?'−':'+'}${Math.abs(x).toFixed(1)}% win rate`}}
function effC(c){const id=c.id||'';if(id.startsWith('v:'))return eff('s',id.slice(2));if(/^[as]:/.test(id)){const e=augGain(id,c.augs?.[0]?.r??0);return e?{n:lvN(e,10,35),t:`skill about ${Math.round(e)}% stronger`}:null}const g=c.gain?.[0];return g&&I[g]?eff('i',g)||eff('i',goalOf(g)):null}
// never a down arrow beside an S or A, nor beside what the guide recommends: the advice has already weighed it
const aw=(e,T)=>e&&!(e.n<0&&/[SA]/.test(T||''))?arw(e.n,e.t):'';
const coin='<i class="coin"></i>';
const toOf=c=>{if(c.so?.s?.h)return c.so.s.h.id;if(c.so?.s?.wait)return c.so.s.wait;const g=c.gain?.[0],t=g&&I[g]&&!whole(c)?goalOf(g):null;return t&&t!==g?t:null};
const augsOfC=(c,n)=>(c.augs||[]).filter(()=>!/^[ag]:|^s:/.test(c.id||'')&&c.id!=null).map(a=>({...a,v:a.xv??a.v})).filter(a=>a.k).sort((a,b)=>(b.v||0)-(a.v||0)).slice(0,n);
// ---- the header
function barHtml(){
  const n=st.round,label=stage(n);
  const path=D.rounds.slice(0,14).map((x,i)=>`<i class="${/boss|final/.test(x.kind)?'boss ':''}${i<n?'past':i===n?'cur':''}"></i>`).join('');
  return `<span class="me">${img('h_'+st.hero,hero().n)}</span>
    <div class="where"><div><strong>${esc(hero().n)}</strong><span>${live.watch?'Watching · ':''}${/^\d-\d/.test(label)?'Stage ':''}${esc(label)}</span></div>
    <div class="way" title="Your progress through the run. Large markers are bosses.">${path}</div></div>${whoHtml()}
    <div class="purse">${live.watch&&!st.lk?'':`<div class="life" role="img" aria-label="${st.lives} lives" title="Lives">${'<i></i>'.repeat(clamp(st.lives,0,6))||'<i class="none"></i>'}</div>`}
    <div class="gold" title="Gold" aria-label="${fmt(st.gold)} gold">${coin}${fmt(st.gold)}</div></div>`
}
// ---- the stage: what to do this moment
function bigCard(c,i){
  const to=toOf(c),a=augsOfC(c,3);
  const augments=a.map(y=>`<span class="gm">${augP(y.k,y.r)}${y.v!=null?tb(tierL(y.v)):''}</span>`).join('');
  const why=shortWhy(c).replace(/^Wins (\d+) points more often$/,'+$1 pts win rate');
  return `<article class="bc order" title="${tip(c.verb+' '+c.n,[...(c.subs||[]),...c.why])}">
    <div class="step"><em>${i+1}</em>${c.verb==='Finish'?'Finish':'Buy'}</div>
    <span class="p">${picOf(c)}${tb(tierL(c.v))}${a.length?`<span class="ag">${augments}</span>`:''}</span>
    <div class="info"><b>${esc(c.key==='life'?'Extra life':c.n)}</b>
    <div class="ln"><span class="pr">${coin}${c.sure?money(c.price):'?'}</span>${aw(effC(c),'S')}</div>
    ${c.pens?.length?`<p class="pen">${eye(c.pens)}${esc(penS(c.pens))}</p>`:''}
    <p class="rs">${to?`${ico('n','Builds into')}${esc(I[to].n)}`:esc(why)}</p></div></article>`
}
const penS=p=>p.join(', ').replace(/ ?spell amplification/,' spell').replace('attack speed','atk speed');
const stg=(k,verb,side,body)=>`<section class="stg ${k}"><header><h1>${verb}</h1>${side}</header>${body}</section>`;
function goalRow(x){
  const paid=clamp(1-x.cost/(cost(x.t)||1),0,1),can=clamp(st.gold/(cost(x.t)||1),0,1-paid);
  return `<div class="gb" role="img" aria-label="${fmt(x.cost)} gold still needed"><i style="width:${(paid*100).toFixed(1)}%"></i><u style="width:${(can*100).toFixed(1)}%"></u></div>`
}
function shopStage(){
  const p=adv.plan,B=p.buys,l=B.map(bigCard);
  if(p.pin){
    const x=p.pin;
    l.push(`<article class="bc keep" title="${tip('Pin '+x.n,x.why)}"><div class="step">${ico('pin')}Pin</div>
      <span class="p">${picOf(x)}${tb(tierL(x.v))}</span>
      <div class="info"><b>${esc(x.n)}</b><span class="pr">${coin}${money(x.price)}</span>
      <p class="rs">${x.back<.9?`${x.back<.05?'Under 5':'~'+pct(x.back)}% to return`:'Keep for next shop'}</p></div></article>`)
  }
  if(p.roll)l.push(`<article class="bc keep"><div class="step">${ico('roll')}Reroll</div>
    <span class="p"><span class="ph sym">${ico('roll')}</span></span>
    <div class="info"><b>${p.wantId?'Find '+esc(I[p.wantId].n):'Refresh shop'}</b>
    <span class="pr">${p.roll==='free'?'Free':coin+money(live.shop.rr)}</span>${p.odds?`<p class="rs">${pct(p.odds)}% to help your plan</p>`:''}</div></article>`);
  const left=st.gold-B.reduce((s,c)=>s+c.price,0);
  const note=adv.lines.filter(x=>/^Your bag|^Not read/.test(x[1])).map(x=>x[1]).concat(adv.prep?[adv.prep.t]:[]);
  const budget=B.length&&B.every(c=>c.sure)?`<span class="after">${coin}<b>${fmt(left)}</b> after buying</span>`:'';
  const body=l.length?`<div class="orders" style="--count:${l.length}">${l.join('')}</div>`:p.save&&I[p.save.id]?aimRow(p.save.id):'<p>Nothing in this shop is worth buying.</p>';
  return stg(B.length?'buy':'save',B.length?'Buy order':p.pin?'Pin for later':p.roll?'Reroll':'Save your gold',budget,body+note.map(x=>`<p class="note">${esc(x)}</p>`).join(''))
}
// what you are saving for: its picture, its parts, how far you are
function aimRow(id){const n=need(id,st.owned),x={t:id,cost:n.cost};return`<div class="aimr"><span class="p" title="${tip(I[id].n,itemScore(id).why)}">${iP(id)}${tb(tierL(finVal(id,hero())))}</span><div><b>${esc(I[id].n)}</b><div class="parts">${partsHtml(id)}</div>${goalRow(x)}<p class="rs">${coin}${n.cost<=st.gold?'You can pay for all of it':`${fmt(n.cost-st.gold)} more gold`}</p></div>${aw(eff('i',id),'S')}</div>`}
function souvStage(){const l=adv.why_||[],c=live.choice;
  return stg('take','Take this souvenir',`<span class="after">${esc(c.who||'')}</span>`,`<div class="hand sv3">${l.map((e,i)=>{const r=D.pb&&e.id?pbOf(e.id):null,E=e.id&&eff('s',e.id),best=e.set?.[0],w=best?[best.v,best.s,best.t]:null;
    return`<article class="bc vc${i?'':' one'}" title="${tip(e.n,e.why)}"><span class="p">${e.id?vP(e.id):st.souvs.length?vP(st.souvs[st.souvs.length-1]):`<span class="ph sym">${ico('l')}</span>`}${tb(souvT(e.v))}</span><div class="sb"><b>${esc(e.n)}</b>${r&&(cfg.fun||!i)?`<p class="rs">${esc(best?.t||(cfg.fun?funShort(e.id):r[4].match(/^.*?[.!?](?=\s|$)/)?.[0]||r[4]))}</p>`:''}${e.pen?`<p class="pen">${eye([e.pen])}${esc(e.pen)}</p>`:''}<div class="ln">${aw(E,i?souvT(e.v):'S')}${w?`<span class="to${w[0]<0?' no':''}" title="${tip((w[0]<0?'Works against ':'Works with ')+S[w[1]].n,[w[2]])}">${ico(w[0]<0?'x':'h',w[0]<0?'against':'with')}${vP(w[1])}</span>`:e.id?withP(e).replace('>+ ',`>${ico('h','with')}`):''}</div></div></article>`}).join('')}</div>`)}
function visitStage(){const[a,b,c]=adv.lines;return stg('take',adv.lines.length>1&&/^Leave/.test(b?.[1]||'')?'Leave':/^Your choice/.test(b?.[1]||'')?'Your choice':'Take',`<span class="after">${esc(a?.[1]||'')}</span>`,`<p class="say">${adv.give?iP(adv.give):''}${esc(b?.[1]||'')}</p>${c?`<p class="note">${esc(c[1])}</p>`:''}`)}
const TY={magic:['mag','Mostly magic'],physical:['d','Mostly hits'],both:['boss','Magic and hits']};
function bossStage(){const b=live.boss,q=bossPrep(),t=q?.known&&q.l[0]===b?TY[q.t]:null;return stg('boss',esc(b.n),t?`<span class="after">${ico(t[0])}${t[1]}</span>`:'',`<ul class="do">${b.do.slice(0,2).map(x=>`<li>${esc(x)}</li>`).join('')}${b.watch.slice(0,1).map(x=>`<li class="w">${arw(-1,'Watch out')}${esc(x)}</li>`).join('')}</ul>`)}
function restStage(){const l=planAll()||[];if(!l.length)return'';const x=l[0],can=x.cost<=st.gold;return stg('next',can?'Finish next shop':'Next item',`<span class="after">${x.odds?`${pct(x.odds)}% chance in the next shop`:''}</span>`,aimRow(x.t))}
const skTile=()=>adv.sk&&abIdx(adv.sk)>=0?`<div class="lvl" title="${tip('Level up '+adv.sk,[comboReason('a:'+abIdx(adv.sk))])}">${img('a_'+st.hero+'_'+abIdx(adv.sk),adv.sk)}<div><small>${ico('l')}Level up</small><b>${esc(adv.sk)}</b></div></div>`:'';
function stageHtml(known){const s=adv.mode==='shop'&&adv.plan?shopStage():adv.mode==='choice'?live.choice?.souv?souvStage():visitStage():live.boss?bossStage():known?restStage():'';const k=skTile();return s||k?`<div class="top">${s}${k}</div>`:''}
// ---- the panels under it
const pan=(t,b,c='',side='')=>b?`<section class="pan ${c}"><h2>${panelIcon(c)}${t}${side?`<span>${side}</span>`:''}</h2>${b}</section>`:'';
// Extra shop offers stay reachable in Build even if the window is short.
function shopRest(){
  const p=adv.plan;
  if(adv.mode!=='shop'||!p)return null;
  const on=p.buys.concat(p.pin?[p.pin]:[]);
  const l=(adv.all||[]).filter((e,i,a)=>!on.some(b=>b.key===e.key||b.n===e.n&&b.price===e.price)&&a.findIndex(z=>z.n===e.n&&z.price===e.price)===i);
  return {l,n:8}
}
function restPanel(){
  const q=shopRest();
  if(!q?.l.length)return'';
  return pan('Also in this shop',`<div class="rail2">${q.l.slice(0,q.n).map(c=>{
    const a=augsOfC(c,1)[0];
    return `<div class="st1${c.sure&&c.price<=st.gold?'':' far'}" title="${tip(c.verb+' '+c.n,[...(c.subs||[]),...c.why])}">
      <span class="p">${picOf(c)}${tb(tierL(c.v))}${a?`<span class="ag">${augP(a.k,a.r)}</span>`:''}${eye(c.pens)}</span>
      <span class="ln"><span class="pr">${c.sure?money(c.price):'?'}</span>${aw(effC(c),tierL(c.v))}</span></div>`
  }).join('')}</div>`,'also')
}
const soldNow=()=>adv.mode==='shop'?adv.all||[]:[];
function planPanel(skip){const l=(planAll()||[]).filter(x=>x.t!==skip&&!(adv.plan?.buys||[]).some(c=>c.gain?.includes(x.t))),now_=soldNow();if(!l.length)return'';
  return pan('Item plan',l.map(x=>{const hot=now_.some(c=>c.gain?.some(g=>g===x.t||x.miss.includes(g)));return`<div class="pl2" title="${tip(I[x.t].n,[x.miss.length?'Still needed: '+listMiss(x.miss):'Only the recipe is missing',x.odds?`About ${pct(x.odds)}% chance that the next shop sells something for it. Estimated from the shop rules in the game files.`:'',...itemScore(x.t).why])}"><span class="p${hot?' lit':''}">${iP(x.t)}${tb(tierL(x.v))}</span><div class="mid"><b>${esc(I[x.t].n)}</b><div class="parts">${partsHtml(x.t)}</div>${goalRow(x)}</div><div class="num"><span class="pr">${coin}${fmt(x.cost)}</span><small>${x.by<=st.round?'now':'by '+esc(stage(x.by))}</small></div>${aw(eff('i',x.t),'S')||'<i></i>'}</div>`}).join(''),'plan','<button class="inline" data-page="aqb">All items '+glyph('E76C')+'</button>')}
const augPic=k=>{const a=aug(k),q=k.split(':');return a.souv?vP(a.souv):q[0]==='a'?img('a_'+q[1]+'_'+q[2],a.ab):augP(k,2)},augIc=k=>{const a=aug(k);return k[0]==='g'?'':`<i class="gl">${ico(lineK((a.l[0]?.[0]||'').toLowerCase()),a.l[0]?.[0]||'')}</i>`};
function feedPanel(){const l=st.souvs.filter(x=>S[x]);if(!l.length)return'';const qm=s=>s===st.sg?'<em class="qm" title="Assumed from your mouse, not seen on the screen yet">?</em>':'',m=D.pb?pbMain()||l[0]:l[0],P=D.pb?pwAll(m):[],now_=soldNow(),off=adv.mode==='choice'&&live.choice?.souv||[],
  hot=y=>!y.has&&(y.i?now_.some(c=>c.gain?.includes(y.i)||c.id===y.i):y.a?now_.some(c=>c.id===y.a||(c.augs||[]).some(a=>a.k===y.a)):now_.some(c=>c.id==='v:'+y.s)||off.some(c=>c.id===y.s)),
  pic=y=>`<span class="fd${y.has?' has':''}${hot(y)?' lit':''}" title="${tip(y.i?I[y.i].n:y.s?S[y.s].n:aug(y.a).n,hot(y)?['On offer right now']:[])}">${y.i?iP(y.i):y.s?vP(y.s):augPic(y.a)+augIc(y.a)}${y.has?okM:''}</span>`;
  const side=l.filter(x=>x!==m),e=eff('s',m),rows=P.filter(x=>!x.amp).slice(0,4),amp=P.find(x=>x.amp);
  const example=examples().active;
  const hint=example?`<p class="sm run-hint"><b>${esc(exampleRoles[example.x.r])}</b> · ${esc(example.skill.n)} + ${esc(I[example.item].n)}</p>`:'';
  return pan('Souvenir synergies',`<div class="eng"><div class="core"><button class="corep" data-bf="s:${m}" aria-pressed="${mine().f==='s:'+m}" title="${tip(S[m].n,[D.pb&&pbOf(m)?pbOf(m)[5]:S[m].d,mine().f==='s:'+m?'This souvenir has extra weight. Click to clear your focus.':'Click to give this souvenir extra weight in your build.'])}">${vP(m)}<i>${ico('pin')}</i></button><b>${esc(S[m].n)}${qm(m)}</b>${aw(e)}${side.length?`<div class="side">${side.map(s=>{const p=pair(m,s),c=p.v<0&&p.t,k=p.v>0&&p.t;return`<button data-pbl="${s}" title="${tip(S[s].n,[c||(typeof k==='string'?pbCap(k):''),'Click to see what feeds it'])}">${vP(s)}${qm(s)}${c?arw(-1,'Works against it'):k?arw(1,'Works with it'):''}</button>`}).join('')}</div>`:''}</div>
  <div class="feeds">${rows.length?'<h3>Works with</h3>':''}${rows.map(x=>`<div class="fr" title="${tip(x.ab||'Sets it off',[x.t])}">${x.ab?`<span class="fd k">${img('a_'+st.hero+'_'+x.i,x.ab)}</span>${ico('h')}`:''}${x.p.slice(0,4).map(pic).join('')}</div>`).join('')}${amp?`<h3>Makes it stronger</h3><div class="fr">${amp.p.slice(0,4).map(pic).join('')}</div>`:''}</div></div>${hint}`,'eng1','<button class="inline" data-page="blb">Build '+glyph('E76C')+'</button>')}
function lookPanel(){const s=allSouv().filter(x=>x.T<'B'||x.T==='S').slice(0,6),a=augBest().filter(x=>x.T<'C'||x.T==='S').slice(0,6),off=soldNow();
  return pan('Look for',(s.length||a.length)?`<div class="lkg">${a.length?`<div class="look">${a.map(x=>`<span class="fd${off.some(c=>c.id===x.k||(c.augs||[]).some(y=>y.k===x.k))?' lit':''}" title="${tip(aug(x.k).n,x.why)}">${augPic(x.k)}${augIc(x.k)}${tb(x.T)}</span>`).join('')}</div>`:''}${s.length?`<div class="look">${s.map(x=>`<span class="fd r" title="${tip(S[x.x].n,x.q.why)}">${vP(x.x)}${tb(x.T)}</span>`).join('')}</div>`:''}</div>`:'','lk')}
// your items and their sockets: a full light is an augment, an empty ring is room for one
function sockPanel(){const bag=hosts().map(x=>({x,n:sockN(x),v:Math.max(keepVal(x),grows(x)!==x?70:0)})).filter(q=>q.n>1||augsOn(q.x).length).sort((a,b)=>b.v-a.v).slice(0,5);
  return pan('Sockets',bag.length?`<div class="sok">${bag.map(q=>{const a=augsOn(q.x).slice(0,q.n);return`<div title="${tip(I[q.x].n,[`${a.length} of ${q.n} sockets filled, as far as seen.`,...a.map(y=>aug(y.k).n)])}">${iP(q.x)}<span>${Array.from({length:q.n},(_,i)=>`<i${i<a.length?' class="on"':''}></i>`).join('')}</span></div>`}).join('')}</div>`:'','opt')}
function bossPanel(){if(live.boss&&adv.mode!=='shop')return'';const b=bossPrep();if(!b)return'';const t=TY[b.t];return pan(b.known?esc(b.l[0].n):'Boss',`<div class="ft">${b.known||b.t!=='both'?`<span class="ty" title="${t[1]}">${ico(t[0],t[1])}</span>`:''}<b class="cnt">${b.k?`In ${b.k} ${b.k>1?'stages':'stage'}`:'Next'}</b>${b.items.map(x=>`<span class="fd" title="${tip(I[x.x].n,['Guards you against this boss'])}">${iP(x.x)}${x.has?okM:''}</span>`).join('')}${b.items.length?'':st.lives<2?`<span class="life" title="With no lives left, each death costs 30% of your max health."><i></i>Get a life first</span>`:''}</div>`,'bs')}
function teamPanel(){if(!st.team.length)return'';return pan('Your team',`<div class="ft">${st.team.map(a=>{const q=pairFit(st.hero,a.h);return`<span class="al" title="${tip(H[a.h]?.n||a.h,[Math.abs(q)>=.4?`You win about ${Math.abs(q).toFixed(1)} points ${q>0?'more':'less'} often together than your separate strength says.`:'You two neither help nor hurt each other much.',...(a.it||[]).map(x=>I[x].n)])}">${img('h_'+a.h,H[a.h]?.n||a.h)}${arw(lvN(q,.4,1.6),q>0?'Fits you':'Fits you badly')}</span>`}).join('')}</div>`,'tm')}
function castPanel(){if(!D.fc)return'';const c=fcCur(),l=c.last;if(!l||c.shut)return'';const m=D.fc.mid[st.hero][0]*1000,top=Math.max(l.hi,m)*1.08,X=v=>(clamp(v/top,0,1)*100).toFixed(1)+'%',big=n=>n>=1e6?(n/1e6).toFixed(2)+'m':Math.round(n/1000)+'k';
  return pan('Damage forecast',`<div class="ft fcx1"><b class="big">${big(l.md)}</b><div class="fcb" role="img" aria-label="Likely between ${fcNum(l.lo)} and ${fcNum(l.hi)}. The middle run deals ${fcNum(m)}." title="Likely ${fcNum(l.lo)} to ${fcNum(l.hi)}. The thin line is the middle run, ${fcNum(m)}."><i style="left:${X(l.lo)};width:calc(${X(l.hi)} - ${X(l.lo)})"></i><b style="left:${X(l.md)}"></b><u style="left:${X(m)}"></u></div></div>`,'fcp')}
// The main decision stays in view. Each supporting panel can move below
// the disclosure when space runs out, and remains available in the same order.
// Keep the play and next upgrade visible even when the diagrams are folded.
function funLive(){
  const p=funPlan();
  if(!p)return '';
  const upgrade=p.upgrades[0],hint=funProgress(p);
  const roll=p.id==='shopkeepers_favor'&&funWant();
  const next=roll?'Reroll for '+roll.name:upgrade?'Look for '+funUpgradeName(upgrade):
    p.items.length?'Build toward '+I[p.items[0]].n:'';
  const label=p.id===st.sg?' · Unconfirmed':'';
  return `<section class="fun-live">
    ${vP(p.id)}
    <div><h2>${esc(S[p.id].n+label)}</h2><p>${esc(funPlay(p.id))}</p></div>
    ${next||hint?`<div class="fun-next">${next?`<b>${esc(next)}</b>`:''}${hint?`<p>${esc(hint)}</p>`:''}</div>`:''}
    <button class="inline" data-page="blb">Build ${glyph('E76C')}</button>
  </section>`
}
function liveHtml(known){
  const rest=!adv.plan&&adv.mode!=='choice'&&!live.boss&&known;
  const plan=planPanel(rest?planAll()?.[0]?.t:'');
  const feed=feedPanel();
  const pair=(a,b)=>a&&b?`<div class="two">${a}${b}</div>`:a||b;
  const extra=pair(feed?lookPanel():'',sockPanel());
  const foot=bossPanel()+teamPanel()+castPanel();
  return `<div class="live">
    ${stageHtml(known)}${known?funLive():''}${restPanel()}
    ${known?pair(plan,feed||lookPanel()):''}
    ${foot?`<div class="foot">${foot}</div>`:''}
    ${extra?`<div class="extras">${extra}</div>`:''}
    <button id="moreRun" class="inline" hidden></button>
  </div>`
}
// ---- everything behind it, for when there is time to read
function buildHtml(h,r){const q=shopRest();restShop=q?q.l:[];return`<div class="grid"><div class="col">${publicBuildHtml()}${pbPlan()}${pbHtml()}${pbOffer()}${exHtml()}${aimHtml()}${fcHtml()}${dmHtml()}${augHtml()}</div><div class="col">${bdHtml()}${cfg.dmg||!st.souvs.length?cmHtml():''}${sockHtml()}${bossHtml()}${teamHtml()}${safeHtml()}${D.pb?'':svHtml()}${souvHtml()}</div></div>${moreHtml(h,r)}`}
