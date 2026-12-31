
/* ---------- your runs: the whole build of every run you played, kept on this PC, next to the recorded players ---------- */
// Only for looking back: nothing here changes a rating. One entry for each match, written while you play, so a run that ends early or a restart loses nothing.
// {m match, h hero, d difficulty, r stage, t time, won, it items, s souvenirs, a [[augment, rarity]], al [[ally, items]], dt deaths, lh last hits, li lives, md 1 for Max damage, ar when the build was last seen}
const RNK='midway-live-runs';let rnAll_=null,rnKey='',rnAt=0,rn={on:false,id:'',n:12};
const rnAll=()=>{if(!rnAll_){try{rnAll_=JSON.parse(localStorage.getItem(RNK))}catch(e){}if(!Array.isArray(rnAll_))rnAll_=[];
  // runs from before builds were kept: the newest is still in the page's own memory, others can come once with the data file (old: [{match, st}])
  try{const n=rnAll_.length;for(const q of[JSON.parse(localStorage.getItem(RUN)),...(D.old||[])]){const r=q&&fcAll().find(x=>x.m===q.match&&x.h===q.st.hero),t=q?.st;if(r&&t.owned?.length&&!rnAll_.some(x=>x.m===r.m))rnAll_.push({m:r.m,won:r.won?1:0,end:1,...rnPack(t),t:r.t,lh:r.lhF})}
    // fix: [{m match, x souvenir that was never held}]. The forecast then learns from the build without it; what it said at the time stays
    for(const f of D.fix||[]){const q=rnAll_.find(x=>x.m===f.m),R=fcAll().find(x=>x.m===f.m);if(!q?.s?.includes(f.x))continue;const s=q.s.filter(x=>x!==f.x);
      if(R?.p){const P=z=>fcModel({h:q.h,f:1,diff:(q.d||0)+1,ins:R.ins,mates:(q.al||[]).map(x=>x[0]),it:q.it,s:z,a:q.a.map(a=>{const p=a[0].split(':');return[p[0],p[1],+p[2]]}),na:q.a.length,cost:q.it.reduce((t,x)=>t+cost(x),0)}).v,u=P(q.s),v=P(s);R.p=R.p.map((x,i)=>+(x+v[i]-u[i]).toFixed(4));fcSave()}
      q.s=s;if(live.match===f.m)st.souvs=st.souvs.filter(x=>x!==f.x);rnSave()}
    if(rnAll_.length>n){rnAll_.sort((a,b)=>a.t-b.t);rnSave()}}catch(e){}}return rnAll_};
const rnPack=t=>({h:t.hero,d:t.diff,r:t.round,it:[...new Set(t.owned)].filter(x=>I[x]),s:(t.souvs||[]).filter(x=>S[x]&&x!==t.sg),a:(t.augs||[]).map(x=>[x.k,x.r]),al:(t.team||[]).filter(x=>H[x.h]).map(x=>[x.h,(x.it||[]).filter(y=>I[y])]),li:t.lives});
const rnSave=()=>{rnAll_=rnAll().slice(-200);try{localStorage.setItem(RNK,JSON.stringify(rnAll_))}catch(e){}};
function runSnap(){if(live.watch||live.screen||!live.on||!live.match||live.match==='0'||st.round<1||!H[st.hero])return;const p=net.s?.gsi?.player||{},post=/POST_GAME/.test(live.phase);let q=rnAll().find(x=>x.m===live.match);
  // the last page of the game can already be empty: the build is taken only while the run is on
  if(post){if(q&&!q.end){q.end=1;if(st.won)q.won=1;q.t=now();if(p.deaths>=(q.dt||0))q.dt=p.deaths;if(p.last_hits>(q.lh||0))q.lh=p.last_hits;rnSave()}return}
  if(!st.owned.some(x=>I[x]))return;
  const b={...rnPack(st),md:cfg.dmg},k=live.match+JSON.stringify(b);
  if(k===rnKey&&now()-rnAt<30000)return;const same=k===rnKey;rnKey=k;rnAt=now();if(!q)rnAll().push(q={m:live.match,won:0});
  const dt=typeof p.deaths==='number'?Math.max(p.deaths,q.dt||0):q.dt,lh=p.last_hits>0?p.last_hits:q.lh;if(same&&dt===q.dt&&lh===q.lh)return;Object.assign(q,b,{t:now(),dt,lh});rnSave()}
// the damage of all four, from the result page
function runCols(m,c){const q=rnAll().find(x=>x.m===m);if(!q)return;if(q.c){let n=0;for(const x of c){const y=q.c.find(y=>y[0]===x.h&&y[1]===x.v);if(y&&!y[2]&&x.b){y[2]=x.b;n=1}}if(n)rnSave();return}if(c.length!==4||!c.every(x=>x.h))return;q.c=c.map(x=>[x.h,x.v,x.b]);rnSave()}
// the recorded runs of a hero that came with the forecast: difficulty, damage, items and souvenirs
const rnRec={};function rnOf(h){return rnRec[h]??=(()=>{const F=D.fc;if(!F?.r[h])return[];fcModelReady();const l=F.r[h].split(' ').map(x=>{const[i,s]=x.slice(3).split('|');return{d:+x[0],v:(F.c.indexOf(x[1])*F.cn+F.c.indexOf(x[2]))*1000,i,s}}),by={};
  for(const x of l)(by[x.d]??=[]).push(x.v);for(const k in by)by[k].sort((a,b)=>a-b);for(const x of l){const q=by[x.d];x.z=q.length>7?Math.log(x.v/q[q.length>>1]):null}return l})()}
const rnMid=l=>l.sort((a,b)=>a-b)[l.length>>1];
// how many of the players of this hero on this difficulty dealt less
function rnBeat(h,d,v){const l=rnOf(h).filter(x=>x.d===Math.min(6,d+1));return l.length>14&&v?{p:Math.round(100*l.filter(x=>x.v<v).length/l.length),n:l.length,mid:rnMid(l.map(x=>x.v))}:null}
// players who ended with it against those who did not, on the same hero, each against the middle of their own difficulty
function rnWith(h,kind,id){const c=D.fc?.c[(kind==='i'?fcIx?.i:fcIx?.s)?.[id]],l=rnOf(h).filter(x=>x.z!=null);if(!c)return null;const a=l.filter(x=>x[kind].includes(c)).map(x=>x.z),b=l.filter(x=>!x[kind].includes(c)).map(x=>x.z);return a.length>14&&b.length>14?{v:Math.round(100*(Math.exp(rnMid(a)-rnMid(b))-1)),n:a.length}:null}
const rnPc=q=>q?`<span class="xv ${q.v>=5?'x2':q.v<=-5?'x0':'x1'}">${q.v>0?'+':q.v<0?'−':''}${Math.abs(q.v)}%</span>`:'';
// both lists together: forecasts were kept before the builds were
function rnList(){const o={};for(const r of fcAll())if(r.m)o[r.m]={m:r.m,h:r.h,d:r.d,r:r.r,t:r.t,won:r.won,lh:r.lhF};for(const q of rnAll())o[q.m]={...o[q.m],...q,won:!!(q.won||o[q.m]?.won)};
  for(const r of fcAll())if(o[r.m])Object.assign(o[r.m],{res:r.res||0,fo:r.md,team:r.team||0});return Object.values(o).filter(q=>H[q.h]&&(!live.on||live.watch||q.m!==live.match||/POST_GAME/.test(live.phase))).sort((a,b)=>b.t-a.t)}
const rnDate=t=>new Date(t).toLocaleString('en-GB',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'});
const rnWhy=(q,w)=>q?[`Recorded players who ended with it dealt ${Math.abs(q.v)}% ${q.v<0?'less':'more'} than those without (${q.n} runs).`]:[w||'Too few recorded runs with it on this hero.'];
function rnAugs(q){const o={};for(const[k,r]of q.a||[]){const p=k.split(':');if(p[0]==='a'&&p[1]!==q.h)continue;try{aug(k)}catch(e){continue}(o[k]??={k,n:0,r:0}).n++;o[k].r=Math.max(o[k].r,r)}return Object.values(o).sort((a,b)=>b.n-a.n||b.r-a.r)}
function rnOne(q){const b=rnBeat(q.h,q.d,q.res),open=rn.id===q.m,usual=D.fc?.lh?.[q.h];
  const head=`<button class="rnh" data-run="${esc(q.m)}" aria-expanded="${open}">${img('h_'+q.h,H[q.h].n)}<span><b>${esc(H[q.h].n)}</b><small>${esc(D.diffs?.[q.d]?.[0]||'')} · ${rnDate(q.t)}</small></span><span><b>${q.res?fcNum(q.res):q.won?'Won':'Not won'}</b><small>${q.res?'damage':q.won?'damage not read':esc(stage(q.r))}</small></span><span>${b?`<b>${b.p}%</b><small>of players beaten</small>`:''}</span><span class="rnm">${(q.it||[]).filter(x=>I[x].p||x==='aghanims_shard').sort((x,y)=>cost(y)-cost(x)).slice(0,6).map(x=>iP(x)).join('')}</span></button>`;
  if(!open)return`<div class="rn1">${head}</div>`;
  const it=(q.it||[]).slice().sort((x,y)=>!!I[y].p-!!I[x].p||cost(y)-cost(x)),A=rnAugs(q),c=x=>q.c?.find(y=>y[0]===x);
  const facts=[q.res&&q.fo?`Forecast ${fcNum(q.fo)}`:'',b?`The middle ${esc(H[q.h].n)} on this difficulty deals ${fcNum(b.mid)}`:'',q.res&&q.team?`${fcPc(q.res/q.team)}% of your team's damage`:'',q.dt!=null?`${q.dt} ${q.dt===1?'death':'deaths'}${D.safe?.d[q.h]?`, usual on ${esc(H[q.h].n)}: ${Math.round(D.safe.d[q.h])}`:''}`:'',q.lh?`${fmt(q.lh)} last hits${usual?`, usual: ${fmt(Math.round(usual))}`:''}`:''].filter(Boolean);
  return`<div class="rn1 open">${head}<div class="rnb">${facts.length?`<ul class="do">${facts.map(x=>`<li>${x}</li>`).join('')}</ul>`:''}${!q.it?'<p class="sm">The build of this run was not kept.</p>':
    `<h3 class="rh">Items</h3><div class="row">${it.map(x=>{const w=I[x].p?rnWith(q.h,'i',x):null;return`<div class="it" title="${tip(I[x].n,rnWhy(w))}"><span class="p">${iP(x)}</span>${rnPc(w)}</div>`}).join('')}</div>${q.s.length?`<h3 class="rh">Souvenirs</h3><div class="row">${q.s.map(x=>{const w=rnWith(q.h,'s',x);return`<div class="rns"><span class="sv" title="${tip(S[x].n,rnWhy(w))}">${vP(x)}</span>${rnPc(w)}</div>`}).join('')}</div>`:''}${A.length?`<h3 class="rh">Augments</h3><div class="ro6">${A.map(y=>{const a=aug(y.k);return`<div title="${tip(a.n,[RN[y.r]])}"><span class="sk1">${augP(y.k,y.r)}${y.n>1?`<b>${y.n}</b>`:''}</span><span>${esc(a.gen?a.n:lab(a.l).split(', ')[0].replace(/ reduction$/,''))}</span></div>`}).join('')}</div>`:''}
    ${q.al?.length?`<h3 class="rh">Allies</h3>${q.al.map(([h,l])=>`<div class="rna">${img('h_'+h,H[h].n)}<span><b>${esc(H[h].n)}</b>${c(h)?`<small>${fcNum(c(h)[1])} damage</small>`:''}</span><span class="rnm">${l.map(x=>iP(x)).join('')}</span></div>`).join('')}`:''}`}</div></div>`}
function runsHtml(){const l=rnList(),d=l.filter(q=>rnBeat(q.h,q.d,q.res)),w=l.filter(q=>q.won).length;if(!l.length)return card('Your runs','<p class="sm">Nothing here yet. Every run you play is kept here, with its whole build.</p>');
  return`<div class="rns1">${card('Your runs',`<p class="sm">${l.length} ${l.length===1?'run':'runs'}, ${w} won.${d.length>2?` In the middle you dealt more than ${rnMid(d.map(q=>rnBeat(q.h,q.d,q.res).p))}% of recorded players on the same hero and difficulty.`:''} A percentage under a picture compares recorded players with and without it on that hero. Your runs never change a rating.</p>${l.slice(0,rn.n).map(rnOne).join('')}${l.length>rn.n?'<button class="bk mo" data-runs="more">Show more</button>':''}<p class="sm" style="margin-top:14px">Kept only on this PC, the last 200 runs. What the game does not tell, such as some items of allies, can be missing.</p>`)}</div>`}
function runsOpen(on){rn.on=on;$('#rnb').setAttribute('aria-pressed',on);if(on&&aq.on)shutShop();drawn='';render();scrollTo(0,0)}
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.id==='rnb')return runsOpen(!rn.on);if(b.id==='aqb'&&rn.on){rn.on=false;$('#rnb').setAttribute('aria-pressed',false);render();return}
  if(b.dataset.run){rn.id=rn.id===b.dataset.run?'':b.dataset.run;render()}else if(b.dataset.runs){rn.n+=20;render()}});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&rn.on)runsOpen(false)});
