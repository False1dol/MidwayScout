/* ---------- damage forecast: what this build should deal by the end, and how close that came ---------- */
// D.fc comes from the replays that umidsodikov/midway-of-madness-plus reads (MIT licence, see README): 5,119 finished runs, 20,476 players, December 2026.
// One additive model for the logarithm of a player's damage: hero, difficulty, teammates, gold in items, items, souvenirs and augments, each also per hero.
// It was fitted four times, for builds that are 8%, 25%, 50% and 100% done (the runs only show the end, so earlier builds were made by taking things away again).
// In runs it had not seen, half of the forecasts were within 26% early on and within 22.4% with the finished build; the middle run of the hero alone: 31%.
// All those runs were won. After each run of yours the real number moves the later forecasts (fcBias).
const FCK='midway-live-forecast',FSH=[.03,.07,.13,.21,.21,.29,.375,.47,.58,.6,.71,.85,.93,1,1];
let fcRuns=null,fcEdit=false,fcSeen=['',0],fcDrawn='',fcNearK='',fcNear_=null,fcMsg='';
const fcAll=()=>{if(!fcRuns){try{fcRuns=JSON.parse(localStorage.getItem(FCK))}catch(e){}if(!Array.isArray(fcRuns))fcRuns=[]}return fcRuns};
const fcSave=()=>{fcRuns=fcAll().slice(-200);try{localStorage.setItem(FCK,JSON.stringify(fcRuns))}catch(e){}};
const fcNum=n=>{const s=n>=1e6?1e4:n>=1e5?5e3:1e3;return fmt(Math.round(n/s)*s)},fcPc=x=>Math.round(Math.abs(x)*100);
// the plain model. q: h hero, f share of the run, diff 1 to 6, ins number behind Insanity, mates, it, s, a [[kind,hero or souvenir,skill]], na augments, cost. Gives log damage, all and in boss rounds
let fcIx=null;
// styles come from build.js; they are worked out for the hero on the page, which is always the one asked for
const fcSty=(q,k,x)=>k==='i'?styItem(x):k==='s'?stySouv(x,H[q.h]):stySkill(H[q.h],x);
function fcModel(q){const F=D.fc;fcIx??={i:Object.fromEntries(F.i.split(' ').map((x,k)=>[x,k])),s:Object.fromEntries(F.s.split(' ').map((x,k)=>[x,k])),m:F.al.length>>1,c:Object.fromEntries([...F.al].map((c,k)=>[c,k]))};
  const f=clamp(q.f,F.f[0],1),K=F.f.length*2,v=Array(K).fill(0),P=(a,w=1)=>{if(a)for(let k=0;k<K;k++)v[k]+=a[k]*w},T=(t,n,w=1)=>{if(t&&n>=0)for(let k=0;k<K;k++)v[k]+=((fcIx.c[t[n*K+k]]??fcIx.m)-fcIx.m)/100*w};
  P(F.b0);P(F.H[q.h]);P(F.d[clamp(q.diff,1,6)-1]);if(q.diff>=6)P(F.dl,q.ins?Math.log(Math.min(5+q.ins,30)/6):.15);P(F.cost,q.cost/25000/f);P(F.na,q.na/18/f); // both against what is usual so far: against the end they made forecasts between two fits up to 28% too high
  if(q.mates.length===3&&q.mates.every(x=>F.M[x]))q.mates.forEach(x=>P(F.M[x]));else P(F.m0);
  for(const x of new Set(q.it)){const n=fcIx.i[x]??-1;T(F.iw,n);T(F.hi[q.h],n)}
  for(const x of new Set(q.s)){const n=fcIx.s[x]??-1;T(F.sw,n);T(F.hs[q.h],n)}
  const c={};for(const a of q.a){const k=a[0]==='a'&&a[1]===q.h?'a'+a[2]:a[0]==='s'&&q.s.includes(a[1])?'s'+a[1]:'';if(k)c[k]=(c[k]||0)+1}
  for(const k in c)k[0]==='a'?T(F.hk[q.h],+k.slice(1),Math.min(c[k],10)/4):T(F.ks,fcIx.s[k.slice(1)]??-1,Math.min(c[k],5)/4);
  // what fits together does more: augments on skills that a held souvenir names, and items of the same style (spells or hits) as the augments and souvenirs
  const hb=H[q.h],nm=hb.ab.map(a=>a.n),lk=new Set(q.s.flatMap(x=>S[x]?.ab||[]).map(n=>nm.indexOf(n)));let l=0,ay=0;for(const k in c)if(k[0]==='a'&&nm[+k.slice(1)]){const j=+k.slice(1);if(lk.has(j))l+=c[k];ay+=c[k]*fcSty(q,'a',nm[j])}
  const iy=[...new Set(q.it)].filter(x=>I[x]?.p).reduce((t,x)=>t+fcSty(q,'i',x),0),sy=[...new Set(q.s)].reduce((t,x)=>t+(S[x]?fcSty(q,'s',x):0),0);P(F.gx[0],l/10);P(F.gx[1],ay*iy/50);P(F.gx[2],sy*iy/8);
  let b=0;while(b<F.f.length-2&&f>=F.f[b+1])b++;const t=(f-F.f[b])/(F.f[b+1]-F.f[b]),mix=(x,y)=>x+(y-x)*t;
  return{v:[0,1].map(j=>mix(v[b*2+j],v[b*2+2+j])),q:[0,1].map(j=>mix(F.q[b][j],F.q[b+1][j]))}}
// what your own runs say: how far the plain model was off, newer runs count more, few runs count little. First over all heroes, then this one
const fcDone=()=>fcAll().filter(r=>r.won&&r.res>0&&r.p);
function fcBias(h,hits=0){let a=0,w=0,x=1;const l=fcDone().slice(-40).reverse().map(r=>{const o={r,e:clamp(Math.log(r.res)-r.p[0]-(hits&&r.hit||0),-1,1),w:x};a+=o.e*x;w+=x;x*=.93;return o}),all=a/(w+4);
  let b=0,u=0;for(const o of l)if(o.r.h===h){b+=(o.e-all)*o.w;u+=o.w}const v=clamp(all+b/(u+4),-.8,.8);
  // the range follows how much your runs really vary around it
  const sp=l.reduce((s,o)=>s+(o.e-all)**2,0);return{v,n:l.length,k:Math.sqrt((8+sp/D.fc.sd**2)/(8+l.length))}}
// last hits tell how the damage is shared (in the recorded runs they took the usual miss at the end from 23% to 18%). How many there are per stage is only known from
// your own runs, so this starts after three finished ones, runs along unseen first, and counts only once it was at least as close as without it
function fcHits(h,r,n){const l=fcAll().filter(x=>x.won&&x.lhF>200&&x.lh?.[r]>0).slice(-20);if(l.length<3||!(n>0)||!D.fc.lh[h])return null;const s=l.reduce((t,x)=>t+Math.min(1,x.lh[r]/x.lhF),0)/l.length;
  if(s<.15)return null;return clamp(D.fc.lb*s*Math.log(n/s/D.fc.lh[h]),-.5,.5)}
function fcHitsOn(){const l=fcDone().filter(x=>x.hit!=null).slice(-12);if(l.length<3)return false;const m=f=>l.reduce((t,x)=>t+Math.abs(Math.log(x.res)-x.p[0]-f(x)),0);return m(x=>x.hit)<=m(()=>0)}
const fcAugs=()=>st.augs.map(a=>{const p=a.k.split(':');return[p[0],p[1],+p[2]]});
function fcNow(){const h=st.hero,F=D.fc;if(!F?.H[h]||live.screen&&!live.itOk)return null;const r=clamp(st.round,0,14),it=[...new Set(st.owned)].filter(x=>I[x]),cost_=st.owned.reduce((s,x)=>s+(I[x]?cost(x):0),0),
  // how far the build is: half by the stage, half by the gold in items against a usual finished build
  f=r>12?1:clamp(Math.sqrt(FSH[r]*clamp(cost_/25000,FSH[r]*.5,1)),.03,1);
  // some augments are never seen being taken: far too few means not known, and then the usual number counts
  const na=st.augs.length<f*18*.4?f*18:st.augs.length,m=fcModel({h,f,diff:(st.diff||0)+1,ins:st.fcIns,mates:st.team.map(x=>x.h),it,s:st.souvs.filter(x=>x!==st.sg),a:fcAugs(),na,cost:cost_});
  return{...m,f,r,h}}
// one run is followed under its match number
const fcCur=()=>st.fc?.m===live.match&&st.fc.h===st.hero?st.fc:(st.fc={m:live.match,h:st.hero,cp:{},lh:{},last:null});
function fcTick(){const live_=live.on||live.shop,c=fcCur(),post=/POST_GAME/.test(live.phase);if(post){fcClose(c);const q=!live.watch&&st.won&&fcRec();if(q&&!q.won){q.won=true;fcSave()}return c}if(!live_)return c;
  const n=fcNow();if(!n)return c;const use=!live.watch&&fcHitsOn(),b=live.watch?{v:0,n:0,k:1}:fcBias(n.h,use),p=net.s?.gsi?.player,hits=live.watch?null:p?.last_hits;
  if(hits>0){c.lhF=hits;if(!(n.r in c.lh))c.lh[n.r]=hits}const hit=live.watch?null:fcHits(n.h,n.r,c.lh[n.r]),on=hit!=null&&use,x=b.v+(on?hit:0),k=D.fc.hq[n.h]*b.k;
  c.last={p:n.v,hit,b:b.v,n:b.n,md:Math.exp(n.v[0]+x),bd:Math.exp(n.v[1]+x),lo:Math.exp(n.v[0]+x+n.q[0]*k),hi:Math.exp(n.v[0]+x+n.q[1]*k),r:n.r};c.cp[n.r]=Math.round(c.last.md);return c}
function fcClose(c){if(live.watch||!c.last||!c.m||c.last.r<3||c.shut)return;c.shut=1;if(fcAll().some(r=>r.m===c.m))return;
  fcRuns.push({m:c.m,h:c.h,d:st.diff,ins:st.fcIns||0,t:now(),won:!!st.won,r:c.last.r,p:c.last.p.map(x=>+x.toFixed(4)),hit:c.last.hit,md:Math.round(c.last.md),lo:Math.round(c.last.lo),hi:Math.round(c.last.hi),cp:c.cp,lh:c.lh,lhF:c.lhF||0,res:0});fcSave()}
const fcRec=()=>fcAll().find(r=>r.m===st.fc?.m);
// the recorded runs that share most with what you hold now
function fcNear(){const F=D.fc,h=st.hero,own=[...new Set(st.owned)].filter(x=>I[x]?.p),k=h+'|'+own+'|'+st.souvs+'|'+st.diff;if(k===fcNearK)return fcNear_;fcNearK=k;fcNear_=null;const C=F.c,n=F.cn;fcModelReady();
  const a=own.filter(x=>x in fcIx.i).map(x=>C[fcIx.i[x]]),b=st.souvs.filter(x=>x in fcIx.s).map(x=>C[fcIx.s[x]]);if(!a.length&&!b.length||!F.r[h])return null;
  const l=F.r[h].split(' ').map(x=>{const[i,s]=x.slice(3).split('|');return{d:+x[0],v:C.indexOf(x[1])*n+C.indexOf(x[2]),a:a.map(c=>i.includes(c)),b:b.map(c=>s.includes(c))}}),w=(g,j)=>Math.log(1+l.length/(1+l.filter(x=>x[g][j]).length)),A=a.map((_,j)=>w('a',j)),B=b.map((_,j)=>w('b',j)),d=(st.diff||0)+1;
  for(const x of l){x.n=x.a.filter(Boolean).length+x.b.filter(Boolean).length;x.s=x.a.reduce((t,y,j)=>t+(y?A[j]:0),0)+x.b.reduce((t,y,j)=>t+(y?B[j]:0),0)-.4*Math.abs(x.d-d)}
  const t=l.sort((x,y)=>y.s-x.s).slice(0,25),v=t.map(x=>x.v*1000).sort((x,y)=>x-y);return fcNear_={lo:v[6],hi:v[18],of:a.length+b.length,n:t.reduce((s,x)=>s+x.n,0)/t.length}}
const fcModelReady=()=>{if(!fcIx)fcModel({h:st.hero,f:1,diff:1,mates:[],it:[],s:[],a:[],na:0,cost:0})};
function fcHtml(){if(!D.fc)return'';const c=fcTick(),l=c.last;if(!l||c.shut)return'';const m=D.fc.mid[st.hero][0]*1000,k=Object.keys(c.cp).map(Number).filter(r=>r<l.r).sort((a,b)=>b-a)[0],up=k!=null?c.last.md/c.cp[k]-1:0,q=fcNear();
  const top=Math.max(l.hi,m)*1.08,X=v=>(clamp(v/top,0,1)*100).toFixed(1)+'%';
  return card(live.watch?'Damage forecast for this player':'Damage forecast',`<p class="big1" title="${tip('What this build should deal by the end of the run',['Worked out from 5,119 finished runs: hero, difficulty, teammates, items, souvenirs and augments.','All of those runs were won, so it is meant for a run that you finish.'])}">${fcNum(l.md)}${st.round>=4&&up>=.01?`<span class="fcu">+${Math.max(1,fcPc(up))}% since ${esc(stage(k))}</span>`:''}</p>
  <div class="fcb" role="img" aria-label="Likely between ${fcNum(l.lo)} and ${fcNum(l.hi)}. The middle run on Puppet King deals ${fcNum(m)}."><i style="left:${X(l.lo)};width:calc(${X(l.hi)} - ${X(l.lo)})"></i><b style="left:${X(l.md)}"></b><u style="left:${X(m)}" title="The middle ${esc(hero().n)} run on Puppet King: ${fcNum(m)}"></u></div>
  <p class="sm">Likely ${fcNum(l.lo)} to ${fcNum(l.hi)} if you finish the run. Roughly ${fcNum(l.bd)} of it in boss rounds.</p>${q?`<p class="sm">The 25 most similar ${esc(hero().n)} runs mostly dealt ${fcNum(q.lo)} to ${fcNum(q.hi)}. ${q.n>q.of-.05||q.of<2?q.n>q.of-.05?'They have all of your items and souvenirs too.':'Few of them have your item or souvenir yet.':`They share about ${Math.round(q.n)||1} of your ${q.of} items and souvenirs.`}</p>`:''}${l.n&&Math.abs(l.b)>=.01?`<p class="sm">Moved ${l.b>0?'up':'down'} ${fcPc(Math.exp(l.b)-1)}% after your last ${l.n===1?'run':l.n+' runs'}.</p>`:''}`,'fc')}
// how close the forecasts were, and whether learning from your runs helps
function fcScore(){const l=fcDone(),e=(f)=>l.reduce((s,r)=>s+Math.abs(f(r)/r.res-1),0)/l.length;return l.length?{n:l.length,a:e(r=>r.md),b:e(r=>Math.exp(r.p[0]))}:null}
function fcAfter(){if(!D.fc)return'';fcTick();const r=fcRec();if(!r||live.watch)return'';if(!r.won)return card('Damage forecast',`<p class="sm">The run ended early, so the forecast of ${fcNum(r.md)} for a finished run is not compared.</p>`);
  if(!r.res)return card('Damage forecast',`<p class="big1">${fcNum(r.md)}</p><p class="sm">Likely ${fcNum(r.lo)} to ${fcNum(r.hi)}. The real number is read from the result page that opens after Continue.</p>`);
  const d=r.res/r.md-1,s=fcScore(),cp=Object.keys(r.cp).map(Number).filter(x=>[3,8].includes(x)&&x<r.r);
  return card('Forecast and result',`<div class="fcr"><span>Forecast<b>${fcNum(r.md)}</b></span><span>Dealt<b>${fmt(r.res)}</b></span><span>Difference<b>${d<0?'−':'+'}${fcPc(d)}%</b></span>${r.team?`<span>Of your team<b>${fcPc(r.res/r.team)}%</b></span>`:''}</div><p class="sm" style="margin-top:12px">${r.res<r.lo?'Below the likely range.':r.res>r.hi?'Above the likely range.':'Inside the likely range.'}${cp.map(x=>` At ${esc(stage(x))} it said ${fcNum(r.cp[x])}.`).join('')} Your next forecasts take this run into account.</p>
  ${s.n>1?`<p class="sm">Over ${s.n} runs the forecast was off by ${fcPc(s.a)}% on average. Without learning from your runs it would be ${fcPc(s.b)}%.</p>`:''}<button class="fcx" data-fc="edit">Correct the number</button>`)}
// ---- the real number: read from the result screen when it is clear, otherwise typed in
function fcParse(t){const m=/^\D{0,2}(\d[\d.,\s]*)\s*([kKmM]?)\D{0,2}$/.exec(String(t).trim());if(!m)return 0;let s=m[1].replace(/\s/g,''),u=m[2].toLowerCase(),v;
  if(u)v=parseFloat(/[.,]\d{3}$/.test(s)&&u==='k'?s.replace(/[.,]/g,''):s.replace(',','.'))*(u==='k'?1e3:1e6);else{if(!/^\d+$|^\d{1,3}([.,]\d{3})+$/.test(s))return 0;v=+s.replace(/[.,]/g,'')}return v>=1e4&&v<=3e7?Math.round(v):0}
// The result page in Dota's menu has one column for each player: hero name, 55 pixels below it "Damage" with the number at the right end of the column, then
// kills, "Boss Damage" and more (pixels at 1080 high). Gives every column that was read, never a guess
function fcCols(L){const o=[];for(const l of L){if(!/^damage\d*$/.test(l.n)||l.y<.4||l.y>.53)continue;const near=(m,y)=>Math.abs(m.y-y)<.011,row=(y,skip)=>L.filter(m=>m!==skip&&near(m,y)&&m.x>l.x+.04&&m.x+m.w<l.x+.245).map(m=>m.t),num=t=>/^\d{1,3}([.,]\d{3})+$|^\d{4,6}$/.test(t.trim())?+t.replace(/\D/g,''):0;
    const v=l.n==='damage'?row(l.y,l):[l.t.replace(/^\D+/,'')],nm=L.filter(m=>near(m,l.y-.051)&&m.x>l.x-.03&&m.x<l.x+.2).map(m=>best(m.t,NH)).filter(Boolean),bl=L.find(m=>/^bossdamage/.test(m.n)&&near(m,l.y+.035)&&Math.abs(m.x-l.x)<.02),b=bl?row(bl.y,bl).map(num):[];
    if(v.length===1&&num(v[0])>=1e4)o.push({h:nm.length===1?nm[0].id:null,v:num(v[0]),b:b.length===1&&b[0]&&b[0]<=num(v[0])?b[0]:null})}return o}
// yours is the only column with your hero. sure: every column was read and yours is within reach of the forecast, so one look is enough
function fcRead(L,r){const c=fcCols(L),me=c.filter(x=>x.h===r.h);if(c.length>4||me.length!==1)return null;const T=c.reduce((s,x)=>s+x.v,0);return{v:me[0].v,b:me[0].b,team:c.length===4?T:0,sure:c.length===4&&c.every(x=>x.h)&&Math.abs(Math.log(me[0].v/r.md))<1.2}}
function fcOcr(L){if(live.on)for(const l of L)if(l.y>.02&&l.y<.12&&l.x<-.6){const m=/insan[il1]ty(\d{1,2})$/.exec(l.n);if(m&&+m[1]>0)st.fcIns=+m[1];else if(/clown|joker|jester|harlequin|puppetking/.test(l.n))st.fcIns=0}
  const r=fcRec();if(!r||live.watch||live.on||now()-r.t>9e5)return;const q=fcRead(L,r);if(!q)return;runCols(r.m,fcCols(L));
  // a boss number that one look at the page missed comes from a later one
  if(r.res){if(q.v===r.res&&q.b&&!r.bd){r.bd=q.b;fcSave()}return}if(!r.won&&L.some(l=>l.n==='victory'))r.won=true;if(!r.won)return;
  if(q.sure||fcSeen[0]===r.m&&fcSeen[1]===q.v){r.team=q.team;r.bd=q.b;fcResult(r,q.v,'read')}else fcSeen=[r.m,q.v]}
function fcResult(r,v,how){r.res=v;r.how=how;fcEdit=false;fcMsg='';fcSave()}
// the question stands outside the part that is drawn again all the time, so that typing is not interrupted
function fcAsk(){let e=$('#fca');const r=live.watch?null:fcRec(),on=r&&r.won&&(fcEdit||!r.res&&!r.skip&&now()-r.t>9e4)&&(!live.on||/POST_GAME/.test(live.phase)),k=on?r.m+fcMsg+fcEdit:'';if(k===fcDrawn)return;fcDrawn=k;
  if(!e){e=document.createElement('section');e.id='fca';e.className='card';$('#main').before(e)}e.hidden=!on;if(!on)return;const old=$('#fci')?.value||'';
  e.innerHTML=`<label for="fci">How much damage did you deal in this run?</label><p class="sm">${fcEdit?'':'It was not read from the result page yet. That page opens after Continue. '}Type the number after Damage, for example 940,000 or 1.2m.</p><div class="row"><input id="fci" inputmode="decimal" autocomplete="off" aria-describedby="fcm"><button data-fc="ok">Save</button><button data-fc="no">${fcEdit?'Cancel':'Skip'}</button></div><p class="sm bad" id="fcm" role="status">${esc(fcMsg)}</p>`;$('#fci').value=old}
document.addEventListener('click',e=>{const b=e.target.closest('[data-fc]'),r=b&&fcRec();if(!r)return;const a=b.dataset.fc;
  if(a==='edit')fcEdit=true;else if(a==='no'){if(fcEdit)fcEdit=false;else{r.skip=1;fcSave()}fcMsg=''}else{const v=fcParse($('#fci').value);if(v)fcResult(r,v,'typed');else fcMsg='Please type a number between 10,000 and 30,000,000.'}fcAsk();render()});
document.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.id==='fci')$('[data-fc=ok]').click()});
