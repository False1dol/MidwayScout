/* ---------- max damage: everything rated by damage dealt, winning plays no part ---------- */
// D.dmg comes from the replays that umidsodikov/midway-of-madness-plus reads (MIT licence, see README): 4,886 runs, December 2026, with the damage
// each player dealt to monsters, their items, souvenirs and augments. Every player was compared with the three others of the same run, and one model
// for all heroes split the difference over what each one held (it explains 59% of the differences in runs it had not seen). Two letters for
// each thing: all damage, then boss damage. N is no change, each letter up about 2.5% more. Few runs with a thing pull it towards N.
// i items, s souvenirs, a augments of a hero's skills (two copies), g augments of souvenirs (two copies), p pairs that did more together, r the best run.
const dmL=c=>c==null||c==='.'?null:(c<'a'?c.charCodeAt(0)-78:c.charCodeAt(0)-84)*.025;
// before a boss its share counts more
const dmW0=()=>/boss|final/.test(D.rounds[st.round]?.kind)?.65:.25,dmW=()=>cfg.aim?1:dmW0();
const dmMix=(s,i,c=0)=>{const a=dmL(s?.[i*2]),b=dmL(s?.[i*2+1]);return a==null?null:{a,b,c:b+c,v:a*(1-dmW())+(b+c)*dmW()}};
const noWin=t=>cfg.dmg?t.split(/(?<=\.) /).filter(x=>!/\b(wins?|won)\b/.test(x)).join(' '):t;
const dmMemo={},dmSd={};
// the effect of each thing in a list against the middle of that list: z is how far it stands out, p and q the extra damage in percent
function dmTable(kind,h){const aim=dmAim();return dmMemo[kind+h.id+dmW()+(aim?aim.k+(h===hero()?st.owned:''):'')]??=(()=>{const l=kind==='i'?[...new Set([...h.it,...h.an,...Object.keys(h.si)])].filter(k=>I[k]?.p):[...new Set([...h.so,...h.fx])],s=D.dmg?.[kind][h.id],o={},x=[];if(!s||s.length!==l.length*2)return o;
  l.forEach((k,i)=>{const m=dmMix(s,i,bsShift(kind,k,h,aim));if(m){o[k]=m;x.push(m)}});const avg=f=>x.reduce((t,m)=>t+m[f],0)/(x.length||1),A=avg('a'),B=avg('b'),C=avg('c'),V=avg('v'),sd=Math.sqrt(x.reduce((t,m)=>t+(m.v-V)**2,0)/(x.length||1))||1;if(kind==='i')dmSd[h.id]=sd;
  for(const k in o){const m=o[k];o[k]={z:clamp((m.v-V)/sd,-2.6,3.2),p:(Math.exp(m.a-A)-1)*100,q:(Math.exp(m.b-B)-1)*100,c:aim?(Math.exp(m.c-C)-1)*100:null}}return o})()}
const dmBase=h=>{const t=dmTable('i',h),o={};for(const k in t)o[k]=59+11*t[k].z;return o};
const dmPct=v=>{const n=Math.abs(v)<10?Math.round(v):Math.round(v/5)*5;return`${Math.abs(n)}% ${n<0?'less':'more'}`};
const dmSay=(m,what)=>(m.c!=null?`Worked out: about ${dmPct(m.c)} against ${aimName(dmAim())}. `:'')+(Math.round(m.p)||Math.round(m.q)?`Measured: runs with it dealt about ${dmPct(m.p)} damage and ${dmPct(m.q)} in boss rounds than with ${what}.`:`Measured: about as much damage as with ${what}.`);
// pairs that did more or less together than each on its own, in percent
let dmP=null;const dmPair0=(a,b)=>(dmP??=Object.fromEntries((D.dmg?.p||'').split(' ').filter(Boolean).map(x=>{const m=/^(\w+)\+(\w+?)([+-]\d+)$/.exec(x);return m?[[m[1],m[2]].sort().join('|'),+m[3]]:['',0]})))[[a,b].sort().join('|')]||0;
// an item with a souvenir (q, in 1/1000 of log damage, all and boss rounds), from the same fit as the items themselves
let dmQ=null;const dmIS=(s,i)=>{dmQ??=Object.fromEntries(Object.entries(D.dmg?.q||{}).map(([k,t])=>[k,Object.fromEntries(t.split(' ').map(x=>{const[i,a,b]=x.split('.');return[i,[+a,+b]]}))]));const m=dmQ[s]?.[i];return m?(m[0]*(1-dmW())+m[1]*dmW())/10:0};
const dmPair=(a,b)=>S[a]&&I[b]?dmIS(a,b):S[b]&&I[a]?dmIS(b,a):dmPair0(a,b);
const dmHeld=id=>st.souvs.concat([...new Set(st.owned)]).filter(x=>x!==id).map(x=>({x,v:dmPair(id,x)})).filter(q=>q.v).sort((a,b)=>b.v-a.v);
// how a build fits together, measured in the same runs (now 5,119, every augment counted on its own first): an item that suits the style of the skills
// augmented and the souvenirs held adds more, and this held on each of the 31 heroes. cx: per augment and per souvenir, in 1/10000 of log damage for one step of item style
// (+1 spells, -1 right-click), against what players of this hero usually have. What is still to come is taken as the usual.
function dmCtx(){const x=D.dmg?.cx,m=x?.m[st.hero];if(!m)return 0;const h=hero(),f=clamp(FSH[clamp(st.round,0,14)],0,1),a=st.augs.reduce((t,q)=>{const y=aug(q.k);return t+(y.ab&&(!y.hero||y.hero===h.id)?stySkill(h,y.ab):0)},0),s=st.souvs.reduce((t,q)=>t+(stySouv(q)||0),0);
  const w=dmW(),k=q=>q[0]*(1-w)+q[1]*w;return(k(x.a)*(a-f*m[0])+k(x.s)*(s-Math.min(1,f*1.6)*m[1]))/1e4}
// points of a rating for one unit of log damage
const dmPts=h=>11/Math.max(.03,dmSd[h.id]||.05);
const dmFit=id=>dmCtx()*(styItem(id)||0);
// points for it, on the scale of the measured item values. A build type picked by hand keeps its own, stronger pull
const dmFitV=(id,h)=>mine().s!=null?bdItem(id):clamp(dmPts(h)*dmFit(id),-20,20)+6.5*(bdItems()[id]||0);
// one augment on a skill that a held souvenir uses did more than the same augment without it, in percent for each (lk)
let lkK='',lk_={};function dmLink(ab){if(lkK!==st.hero){lkK=st.hero;lk_={};for(const q of(D.dmg?.lk?.[st.hero]||'').split(' ').filter(Boolean)){const[s,a,v]=q.split('.');(lk_[a]??=[]).push([s,v/10])}}
  const l=(lk_[hero().ab.findIndex(x=>x.n===ab)]||[]).filter(x=>st.souvs.includes(x[0]));return{v:l.reduce((t,x)=>t+x[1],0),s:l.sort((a,b)=>b[1]-a[1])[0]?.[0]}}
// how sure a good number is: an item that hardly anyone held together with your souvenir is pulled towards the average item (nt: how often each was held).
// Example: Battle Fury on Kunkka is strong, but in 4 of 392 runs with Captain's Wheel. Those numbers come from the Tidebringer builds
const dmNt={};function dmSeen(id,h){const o=dmNt[h.id]??=(()=>{const l=[...new Set([...h.it,...h.an,...Object.keys(h.si)])].filter(k=>I[k]?.p),n=c=>Math.round(2**((c<'a'?c.charCodeAt(0)-65:c.charCodeAt(0)-71)/5)-1),r={};
    for(const q of(D.dmg?.nt?.[h.id]||'').split(' ')){const[k,t]=q.split(':');if(t?.length===l.length){const[s,c]=k.split('*');r[s]={c:+c||0,n:Object.fromEntries(l.map((x,i)=>[x,n(t[i])]))}}}return r})();
  if(!o['']||o[''].n[id]==null)return{k:1};const n=o[''].n[id],l=h===hero()?st.souvs.filter(s=>S[s]?.ab&&o[s]).map(s=>({s,n:o[s].n[id],c:o[s].c})):[],e=l.length?l.reduce((t,x)=>t+x.n+.25*Math.max(0,n-x.n),0)/l.length:n;return{k:e/(e+(l.length?15:8)),n,l}}
// held in fewer than 3 of 100 runs with a souvenir you hold
const dmRare=(id,h)=>dmSeen(id,h).l?.find(x=>x.n<x.c*.03);
function dmFin(id,h){const m=dmTable('i',h)[id],b=m?59+11*m.z*(m.z>0?dmSeen(id,h).k:1):42;if(h!==hero())return clamp(b,4,99);const k=st.hero+'|'+st.owned+'|'+st.souvs+'|'+st.round+'|'+st.augs.map(a=>a.k)+(dmAim()?.k||'');if(k!==fvKey){fvKey=k;fv={}}
  // measured first; how it goes with what you hold is worked out from the game's texts and counts less
  return fv[id]??=pwItem(id,clamp(b+svItem(id)+cmItem(id)+dmFitV(id,h)+clamp(synergy(id),-6,14)*.6+dmHeld(id).reduce((s,x)=>s+x.v*(S[x.x]?dmPts(h)/100:1.3),0)-twice(id)+sockAdj(id),4,99))}
function dmWhy(id,w){const h=hero(),t=dmTable('i',h),m=t[id],o=[],fx=100*dmFit(id);if(m&&mine().s==null&&Math.abs(fx)>=1)o.push(why(`Measured: about ${dmPct(fx)} with your ${styWord(dmCtx())} build than with a usual one.`,'stats'));if(m){o.push(why(dmSay(m,`the average item of ${h.n}`),'stats'));for(const q of dmHeld(id).filter(q=>q.v>=1.5).slice(0,2))o.push(why(`Measured: about ${Math.round(q.v)}% more on top together with ${S[q.x]?.n||I[q.x].n}.`,'stats'))}
  else{const b=targets(id,h).filter(x=>x.t!==id&&t[x.t]&&!st.owned.includes(x.t)).sort((a,b)=>b.v-a.v)[0];if(b)o.push(why(`${I[b.t].n}. ${dmSay(t[b.t],`the average item of ${h.n}`)}`,'stats'))}{const q=m&&dmRare(id,h);if(q)o.push(why(`Rarely seen with ${S[q.s].n}: about ${q.n} of ${q.c} runs. Its number comes from other builds.`,'stats'))}return[...o,...w.filter(x=>x.s!=='stats')]}
function dmSouv(id){const h=hero(),v=S[id];if(!h.so.includes(id)&&!h.fx.includes(id))return{v:3,why:[why(`Not in ${h.n}'s souvenir pool.`,'game')]};
  const m=dmTable('s',h)[id],l=links(sNeed(id),flow(sGive(id)),x=>x.s===id),n=native('s',id,h),w=[],pr=dmHeld(id);const sb=svDmg(id,h);let s=sb??(m?53+14*m.z:46+n*5);s+=clamp(sumV(l)*4,-8,14)*(sb==null?1:.6)+pr.reduce((t,x)=>t+x.v,0)*1.3;
  if(/permanently|each time you complete|gold bag|re-roll/.test((v.d||'').toLowerCase())&&st.round>=8){s-=10;w.push(why('It grows over time and little time is left.','tip'))}
  const g=l.filter(x=>x.v>.3&&!x.a).slice(0,3).map(x=>x.i?I[x.i].n:x.s?S[x.s].n:x.ab);if(g.length)w.push(why(`Goes with your ${g.join(', ')}.`,'tip'));
  w.push(...svWhy(id,s));w.push(m?why(dmSay(m,`the average souvenir of ${h.n}`),'stats'):why('Too few measured runs. Worked out from its text.','tip'));for(const q of pr.filter(q=>q.v>=1.5).slice(0,2))w.push(why(`Measured: about ${Math.round(q.v)}% more on top together with ${S[q.x]?.n||I[q.x].n}.`,'stats'));
  if(v.ab?.length)w.push(why(`Then look for augments on ${v.ab.join(' and ')}.`,'tip'));if(v.tip)w.push(why(v.tip,'tip'));return{v:clamp(s,4,99),why:w,l}}
const dmGen={base:[55,10,'Measured: two of them gave about 10% more damage and 25% more in boss rounds.'],amp:[46,8,'Measured: a little more damage, mostly in boss rounds.'],active:[32,6,'Measured: no extra damage.'],charge:[40,4,'Measured: no extra damage overall, a little more in boss rounds.']};
function dmAug(k,r){const a=aug(k),h=hero(),w=[],p=k.split(':');if(a.l.every(x=>!nz(x[1][r])))return augScore0(k,r);w.push(why(`At ${RN[r].toLowerCase()}: ${vals(a.l,r)}.`,'game'));
  if(a.gen){const g=dmGen[a.gen];return{v:clamp(g[0]+r*g[1]+(a.gen==='amp'?Math.min(12,st.augs.length*3):0),2,99),why:[...w,why(g[2],'stats')]}}
  if(a.hero&&a.hero!==st.hero)return augScore0(k,r);if(a.souv&&!st.souvs.includes(a.souv))return augScore0(k,r);
  // measured over every rarity together, so the rarity itself counts by how much stronger it makes the skill
  const am=dmAim(),sh=am?(a.souv?bsMove(bsSouv(a.souv,h),h,am,.05):bsShift('a',tyV(abTy(h,a.ab)),h,am)):0,m=a.souv?dmMix(D.dmg?.g[a.souv],+p[2],sh):dmMix(D.dmg?.a[h.id]?.split('/')[p[2]],+p[3],sh);let s=39+r*4;if(m){const e=clamp(m.v/.1,-1.3,2.6);s+=12*e*(e>0?.4+.2*r:1);const x=(Math.exp(m.a)-1)*100,y=(Math.exp(m.b)-1)*100;w.push(why(Math.round(x)||Math.round(y)?`Measured: two of them went with about ${dmPct(x)} damage and ${dmPct(y)} in boss rounds.`:'Measured: no clear change in damage.','stats'))}
  if(a.souv)s+=10;else{if(!m&&sh)s+=120*sh;const e=augGain(k,r),im=skills(h).find(x=>x.n===a.ab)?.k||.6;if(e)w.unshift(why(gainTxt(a,e)+'.','game'));s+=6.5*Math.log2(1+(e??30*(r+1)/4)*im/25);
    const lk=dmLink(a.ab);if(lk.v){s+=lk.v*3*(.6+.2*r);w.unshift(why(`${S[lk.s].n} uses ${a.ab}. Measured: about ${lk.v.toFixed(1)}% more for each augment on it.`,'stats'))}
    const same=st.augs.filter(x=>aug(x.k).ab===a.ab).length;if(same)s+=Math.min(8,same*3);
    if(a.p){const id=a.p==='Shard'?'aghanims_shard':'ultimate_scepter';if(!st.owned.includes(id)){s=Math.min(s,16);w.unshift(why(`Needs Aghanim's ${a.p}, which you do not own.`,'game'))}}}
  return{v:clamp(s,2,99),why:w}}
// the short reason on a tile or a card
const dmNow=m=>m.c??(dmW()>.5?m.q:m.p);
function dmShort(g,t){const T=dmTable('i',hero()),m=T[g]||T[t],f=(I[g].p?fits(g):t?fits(t):[])[0];if(!m)return f?`Feeds ${S[f.s].n}`:'';const x=Math.round(dmNow(m)),to=T[g]?'':I[t].n;return x>=2?to?`${to}: about ${x}% more damage`:`About ${x}% more damage`:f?`Feeds ${S[f.s].n}`:x<=-3?to?`${to} adds little damage`:'Adds little damage':''}
const dmShortS=id=>{const m=cfg.dmg&&dmTable('s',hero())[id];if(!m)return'';const x=Math.round(dmNow(m));return x>=2?`About ${x}% more damage`:x<=-3?'Adds little damage':''};
// the run with the most damage found for this hero
const RECN={b:'base',u:'active',x:'charge',m:'amp'};
// one augment of a recorded run: its picture and its name. The records don't hold the rarity
function recAug(c){const p=c.split('.'),h=hero();if(RECN[p[0]])return{n:GEN[RECN[p[0]]].n,g:1};if(p[0]==='j')return{n:'Adjacent Amplifier',g:1};
  if(p[0]==='e')return{n:p[1]==='item_gold_cost'?'Eldritch: higher shop prices':`Eldritch: less ${p[1].replace(/_/g,' ')}`,e:1};
  if(p[0]==='n')return{n:'From a visitor: '+p[1].replace(/^(tiny|tonko|zappy|splashy|life_broker)_/,'').replace(/_/g,' '),g:1};
  if(p[0]==='v'){const s=S[p[1]];return s&&{n:p[2]!=null&&s.g?.[p[2]]?aug(`s:${p[1]}:${p[2]}`).n:s.n,s:p[1],l:s.g?.[p[2]]&&lab(s.g[p[2]].l||s.g[p[2]])}}
  const a=h.ab[p[1]];return a&&{n:p[2]!=null?aug(`a:${h.id}:${p[1]}:${p[2]}`).n:a.n,a:p[1],l:p[2]!=null&&lab(a.g[p[2]].l)}}
const recPic=x=>x.s?vP(x.s):x.a!=null?img('a_'+st.hero+'_'+x.a,x.n.split(':')[0]):x.e?'<span class="ph eld">−</span>':img('x_rare',x.n);
const recN=l=>(l||'').split(',').filter(Boolean).map(c=>{const[k,n]=c.split('*');return{k,c:+(n||1),x:recAug(k)}}).filter(y=>y.x);
const recRow=l=>`<div class="ra">${l.map(y=>`<span class="sk1" title="${tip(y.x.n,y.c>1?[y.c+' of them']:[])}">${recPic(y.x)}${y.c>1?`<b>${y.c}</b>`:''}</span>`).join('')}</div>`;
function dmHtml(){let r=D.dmg?.r[st.hero];if(!cfg.dmg||!r)return'';const rb=cfg.aim&&D.dmg.rb?.[st.hero];if(rb)r=[rb[0],rb[1],0,rb[2],rb[3],rb[4]];const big=n=>n>=1000?(n/1000).toFixed(1)+' million':n+',000',s=r[5].split(' ').filter(x=>S[x]);
  const i=r[4].split(' ').map(t=>{const[id,a]=t.split(':');return{id,a:recN(a)}}).filter(x=>I[x.id]||x.id==='?'&&x.a.length),all={};
  // what the sockets went to, over the whole build
  for(const x of i)for(const y of x.a)if(y.x.l)(all[y.k]??={...y,c:0}).c+=y.c;const top=Object.values(all).sort((a,b)=>b.c-a.c).slice(0,6);
  return card(`Most damage found on ${esc(hero().n)}${rb?' in boss rounds':''}`,`<p class="big1">${big(r[0])}</p><p class="sm">${rb?'':fmt(r[2])+' a second, '}${r[3]}% of the team's damage. The middle run deals ${big(r[1])}.</p><div class="row rec1">${i.filter(x=>x.id!=='?').map(x=>`<div class="ri">${small(x.id,{has:st.owned.includes(x.id)})}${x.a.length?recRow(x.a):''}</div>`).join('')}</div>${i.filter(x=>x.id==='?').map(x=>`<h3 class="rh">More augments, item not recorded</h3>${recRow(x.a)}`).join('')}${s.length?`<h3 class="rh">Souvenirs</h3><div class="row">${s.map(x=>svP(x,{has:st.souvs.includes(x)})).join('')}</div>`:''}${top.length?`<h3 class="rh">Most used augments</h3><div class="ro6">${top.map(y=>`<div title="${tip(y.x.n)}"><span class="sk1">${recPic(y.x)}${y.c>1?`<b>${y.c}</b>`:''}</span><span>${esc(y.x.l.split(', ')[0].replace(/ reduction$/,''))}</span></div>`).join('')}</div>`:''}`)}
// everything remembered was worked out for the other way of rating
function dmReset(){pwKey=fvKey=siKey=bsKey=foKey=plKey=abKey=bkKey=hvKey=ownKey=svKey=sbKey='';GENV=null;drawn='';st.plan=[];$('#main')&&modeBtn();if(D.rounds){advise();render()}}
function modeBtn(){document.querySelectorAll('#md button').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.m===cfg.dmg));aimUi()}
