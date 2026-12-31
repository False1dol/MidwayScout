/* ---------- big damage combos: builds behind the runs that dealt far more than others ---------- */
// D.cmb per hero, strongest first: [souvenir s:id or skill a:number, augments the skill needs, why it works, damage against the average run of this hero in
// percent with it at all and with the build that suits it best, runs, best run, do its own augments pay (2 yes, 1 a little or unknown, 0 no), percent with 0-1,
// 2-4 and 5+ of its own augments, items, augments (a.skill.number or v.souvenir.number), souvenirs that go with it (each with percent), items that did worse].
// Source: 4,557 finished runs up to Puppet King (umidsodikov/midway-of-madness-plus, MIT). The percent of the best build come from runs it was not learnt from.
let cmU={};
function cmAll(h=hero()){return cmU[h.id]??=(D.cmb?.[h.id]||[]).map(r=>{const s=r[0][0]==='s',id=r[0].slice(2),ab=s?null:h.ab[id]?.n;if(s?!S[id]:!ab)return null;
  const key=k=>{const p=k.split('.');return p[0]==='a'?`a:${h.id}:${p[1]}:${p[2]}`:`s:${p[1]}:${p[2]}`};
  return{f:s?'s:'+id:'a:'+ab,id:s?id:null,ab,i:s?null:id,n:s?S[id].n:ab,thr:r[1],how:r[2],all:r[3],best:r[4],runs:r[5],top:r[6],pay:r[7],d:r[8],it:r[9].filter(x=>I[x[0]]),au:r[10].map(([k,v])=>[key(k),v]),sv:r[11].filter(x=>S[x[0]]),low:r[12].filter(x=>I[x])}}).filter(Boolean)}
const cmN=c=>st.augs.filter(a=>{const x=aug(a.k);return c.id?x.souv===c.id:x.ab===c.ab}).length,cmLeft=()=>Math.max(0,13-st.round);
// how much of it you have, 0 to 1: its own augments count most where they pay, then the augments and items that went with it
function cmHave(c){const own=cmN(c),part=(l,has,n)=>{const w=l.map(x=>x[1]).sort((a,b)=>b-a).slice(0,n).reduce((a,b)=>a+b,0);return w?Math.min(1,l.reduce((t,x)=>t+(has(x[0])?x[1]:0),0)/w):null};
  const p=[[part(c.it,x=>st.owned.includes(x),3),1],[part(c.au,k=>st.augs.some(a=>a.k===k),3),1],[c.id?c.pay?Math.min(1,own/5):null:Math.min(1,own/c.thr),c.id?c.pay:2]].filter(x=>x[0]!=null),w=p.reduce((t,x)=>t+x[1],0);return w?p.reduce((t,x)=>t+x[0]*x[1],0)/w:0}
// can it still become something: a skill needs its augments, about one a shop when you look for them
const cmCan=c=>c.id?st.souvs.includes(c.id):cmN(c)+cmLeft()*.8>=c.thr;
// the combo to go for now. Your own choice under Build around counts first; a choice that is no combo of this kind switches the pull off
let cmKey='',cm_=null;
function cmBest(){const k=[st.hero,st.souvs,st.round,st.owned,st.augs.map(a=>a.k),mine().f||''].join('|');if(k===cmKey)return cm_;cmKey=k;const f=bdFocus(),l=cmAll();if(f)return cm_=l.find(c=>c.f===f.k)||null;const late=1-cmLeft()/13;
  // a souvenir counts with what runs dealt that had as many of its augments as you can still expect, a skill only once its augments are in sight
  return cm_=l.filter(cmCan).map(c=>{const h=cmHave(c),hi=Math.log(1+c.best/100),lo=cmDose(c,cmN(c)+(c.id&&!c.pay?0:cmLeft()*.3));return{c,v:(lo+Math.max(0,hi-lo)*(h*(.3+.4*late)+(1-late)*.3))*Math.min(1,.55+c.runs/130)+h*.12-(c.id?0:.05)}}).filter(x=>x.v>.03).sort((a,b)=>b.v-a.v)[0]?.c||null}
function cmDose(c,n){const p=[[.5,c.d[0]],[3,c.d[1]],[6,c.d[2]]].filter(x=>x[1]!=null).map(([x,y])=>[x,Math.log(1+y/100)]);if(!p.length)return Math.log(1+c.all/100);
  for(let i=0;i<p.length;i++)if(n<=p[i][0]){if(!i)return p[0][1];const[a,u]=p[i-1],[b,v]=p[i];return u+(v-u)*(n-a)/(b-a)}return p.at(-1)[1]}
const cmQ=()=>cfg.dmg?1:.35;
// points. They come on top of what the souvenir and the choice already add, so they stay small
function cmAug(a,k){const c=cmBest();if(!c||a.gen)return 0;if(a.souv&&!st.souvs.includes(a.souv))return 0;const x=c.au.find(y=>y[0]===k);let v=x?clamp(1+x[1]*.7,1.5,7):0;
  if(c.id?a.souv===c.id&&c.pay===2:a.ab===c.ab)v=Math.max(v,3)+(c.id?0:1);if(c.id&&a.souv===c.id&&!c.pay)v-=3;return v*cmQ()}
// in Max damage the measured value with the souvenir (dmIS) already holds part of this, so it counts half
function cmItem(id){const c=cmBest();if(!c)return 0;const x=c.it.find(y=>y[0]===id);return(cfg.dmg?.5:.35)*(x?clamp(x[1]*.45,1.5,7):c.low.includes(id)?-3:0)}
// a souvenir on offer: the start of a combo when there is time for it, or the partner of the one you have
function cmSouv(id){if(st.souvs.includes(id))return 0;const c=cmBest(),s=cmAll().find(x=>x.id===id),p=c?.sv.find(y=>y[0]===id);let v=0;if(s){const t=Math.min(1,cmLeft()/9)*(c?.id?.5:1);v+=14*(Math.log(1+s.all/100)*(1-t)+Math.log(1+s.best/100)*t)*Math.min(1,.55+s.runs/130)}if(p)v+=clamp(p[1]*.4,1,5);return cmQ()*Math.min(v,10)}
const cmSay=(c,n)=>n>=100?`${(1+n/100).toFixed(1)} times the damage of the average ${hero().n} run`:n>0?`${n}% more damage than the average ${hero().n} run`:n<0?`${-n}% less damage than the average ${hero().n} run`:`as much damage as the average ${hero().n} run`;
function cmWhySouv(id){if(st.souvs.includes(id))return[];const c=cmBest(),s=cmAll().find(x=>x.id===id);if(s&&s.best>=15&&cmLeft()>=3)return[why(`Starts a big damage combo. Runs built for it dealt about ${cmSay(s,s.best)}.`,'stats')];return c?.sv.some(y=>y[0]===id)?[why(`Goes with your ${c.n} combo.`,'stats')]:[]}
function cmWhyAug(a,k){const c=cmBest();return c&&cmAug(a,k)>=1?`Part of your ${c.n} combo`:''}
// what to do with its own augments, from the runs that had few or many of them
function cmStack(c){const n=cmN(c),[a,b,d]=c.d;if(!c.id){const m=c.thr-n;return m>0?`${n} of ${c.thr} augments on it. It takes ${m} more before it pays.`:`${n} augments on it. That is enough for it to pay, and more still helps.`}
  if(!c.pay)return'Its own augments did not add damage. Use your sockets for the augments below.';const t=x=>x>0?`+${x}%`:x+'%',l=[a!=null&&`up to one ${t(a)}`,b!=null&&`two to four ${t(b)}`,d!=null&&`five or more ${t(d)}`].filter(Boolean);
  return`You have ${n} of its own augments. ${c.pay===2&&l.length>1?`Damage of runs by how many they had: ${l.join(', ')}.`:'A few of them are enough.'}`}
const cmPic=c=>c.id?vP(c.id):img('a_'+st.hero+'_'+c.i,c.n);
function cmHtml(){if(!live.on&&!live.shop&&!live.choice)return'';const l=cmAll();if(!l.length)return'';const c=cmBest(),P=pool(),big=n=>(n/1e6).toFixed(1)+' million';
  const chip=(x,t)=>`<span class="cmo" title="${tip(x.n,[x.how,`Runs built for it dealt about ${cmSay(x,x.best)}. ${x.runs} runs had it, the best dealt ${big(x.top)}.`])}">${st.souvs.includes(x.id)||!x.id?`<button class="bf" data-bf="${esc(x.f)}" aria-label="Build around ${esc(x.n)}">${cmPic(x)}</button>`:cmPic(x)}<span>${esc(x.n)}<b>+${x.best}%</b></span></span>`;
  let t='';const sv=c?c.sv:[];if(c){const it=c.it.map(x=>x[0]).filter(x=>I[x].p&&P.includes(x)).slice(0,5),au=c.au.slice(0,5);
    t=`<div class="cmh">${cmPic(c)}<div><p class="cmn">${esc(c.n)}</p><p class="sm">Runs built for it dealt about ${cmSay(c,c.best)}. The best one: ${big(c.top)}.</p></div></div><p class="cmw">${esc(c.how)}</p><p class="sm">${cmStack(c)}</p>`
     +(au.length?`<h3 class="rh">Augments to look for</h3><div class="ro6">${au.map(([k])=>{const a=aug(k),n=st.augs.filter(x=>x.k===k).length,q=k.split(':');return`<div title="${tip(a.n)}"><span class="sk1">${a.souv?vP(a.souv):img('a_'+q[1]+'_'+q[2],a.ab)}${n?`<b>${n}</b>`:''}</span><span>${esc(a.l[0][0].replace(/ reduction$/,''))}${a.ab&&au.some(([y])=>y!==k&&aug(y).l[0][0]===a.l[0][0])?`<small>${esc(a.ab)}</small>`:''}</span></div>`}).join('')}</div>`:'')
     +(it.length?`<h3 class="rh">Items</h3><div class="row">${it.map(x=>small(x,{has:st.owned.includes(x)})).join('')}</div>`:'')
     +(sv.length?`<h3 class="rh">Goes with</h3><div class="row">${sv.map(([s])=>svP(s,{has:st.souvs.includes(s)})).join('')}</div>`:'')}
  // others: held ones first, to switch to with a click, then the ones to take when they are offered and there is still time to build them
  const o=l.filter(x=>x!==c&&x.best>=10),held=o.filter(x=>x.id&&st.souvs.includes(x.id)||!x.id&&cmCan(x)),off=cmLeft()>=3?o.filter(x=>x.id&&!st.souvs.includes(x.id)&&!sv.some(y=>y[0]===x.id)).slice(0,4):[];
  if(held.length)t+=`<h3 class="rh">You could also build</h3><div class="cml">${held.map(x=>chip(x)).join('')}</div>`;
  if(off.length)t+=`<h3 class="rh">${c?'Take if offered':'Take one of these if offered'}</h3><div class="cml">${off.map(x=>chip(x)).join('')}</div>`;
  return t?card(c?'Big damage combo':'Big damage combos',t,'cm'):''}
