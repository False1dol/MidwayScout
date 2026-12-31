/* ---------- the side window ---------- */
const okM='<i class="ok">✓</i>';
// one picture with its price. s: '' small, 'm' middle, 'l' what to buy now
function tile(c,s=''){const g=s&&c.gain[0]&&!whole(c)?goalOf(c.gain[0]):null,far=!(c.sure&&c.price<=st.gold);
  return`<div class="it ${s}${far?' far':''}" title="${tip(`${c.verb} ${c.n}`,[...(c.subs||[]),...c.why])}"><span class="p">${picOf(c)}${tb(tierL(c.v))}<span class="ag">${(c.augs||[]).filter(()=>!/^[ag]:|^s:/.test(c.id||'')).map(a=>({...a,v:a.xv??a.v})).sort((a,b)=>(b.v||0)-(a.v||0)).slice(0,s?3:1).map(a=>`<span class="gm">${augP(a.k,a.r)}${a.v!=null&&(s||tierNo(a.v)<2)?tb(tierL(a.v)):''}</span>`).join('')}</span></span>
  <span class="pr">${c.sure?money(c.price):'?'}</span>${s?exTag(c.ex):''}${s?pen(c.pens):pen(c.pens).replace('"pen"','"pen s"')}${s?`<span class="rs">${esc(shortWhy(c))}</span>`:''}${g&&g!==c.gain[0]?`<span class="for">for ${iP(g)}</span>`:''}</div>`}
const card=(t,b,c='')=>b?`<section class="card ${c}">${t?`<h2>${t}</h2>`:''}${b}</section>`:'';
const svP=(s,o={})=>`<span class="sv${o.has?' has':''}" title="${tip(S[s].n+(s===st.sg?' (assumed)':''),o.why||[S[s].d])}">${vP(s)}${o.t?tb(o.t):''}</span>`;
const small=(x,o={})=>`<div class="it" title="${tip(I[x].n,o.why||[I[x].g])}"><span class="p">${iP(x)}${o.has?okM:o.t?tb(o.t):''}</span>${o.pr?`<span class="pr">${o.pr}</span>`:''}${o.rs?`<span class="rs">${esc(o.rs)}</span>`:''}</div>`;
// watching without player data: the heroes of this game, to pick the right one when its name could not be read
function whoHtml(){if(!live.screen)return'';const v=live.alV||{},l=mapOk()&&live.mapH?.length>1?live.mapH.slice():Object.keys(v).filter(x=>v[x]>1).sort((a,b)=>v[b]-v[a]).slice(0,4);if(!l.length||l.length===1&&l[0]===st.hero&&live.known)return'';return`<div class="who" role="group" aria-label="Who you are watching">${l.sort().map(x=>`<button data-hero="${x}" aria-pressed="${live.known&&x===st.hero}" title="${tip(H[x].n,['Click if you are watching this hero.'])}">${img('h_'+x,H[x].n)}</button>`).join('')}</div>`}
let restShop=[];
// the parts of an item, with a tick on what you hold
function partsHtml(t){const bag=st.owned.slice(),o=(I[t].p||[]).map(o=>({o,n:o.reduce((s,x)=>s+(st.owned.includes(x)?cost(x):need(x,st.owned).used),0)})).sort((x,y)=>y.n-x.n)[0]?.o||[];
  return o.map(x=>{const k=bag.indexOf(x),has=k>=0;if(has)bag.splice(k,1);return`<span class="${has?'has':need(x,st.owned).used>0?'half':''}" title="${esc(I[x]?.n||x)}">${iP(x)}${has?okM:''}</span>`}).join('')}
function bossHtml(){const b=bossPrep();if(!b)return'';const w={magic:'mostly magic',physical:'mostly hits',both:'magic and hits'}[b.t],d=b.known&&b.l[0]!==live.boss?b.l[0].do.slice(0,2):[];
  if(b.known&&b.l[0]===live.boss&&!b.items.length)return'';
  return card(b.known&&b.l[0]===live.boss?`Against this boss, <b>${w}</b>`:`${b.k?b.k===1?'Boss after the next stage':'Boss in two stages':'Boss next'}, <b>${b.known?esc(b.l[0].n)+', ':''}${w}</b>`,(d.length?`<ul class="do">${d.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`:'')+(b.items.length?`<div class="row">${b.items.map(x=>small(x.x,{has:x.has,pr:x.has?'':fmt(x.c)})).join('')}</div>`:d.length?'':'<p class="sm">Keep a life in reserve.</p>'))}
function teamHtml(){if(!st.team.length||cfg.dmg)return'';const m=mates(),f=fitW(m.length===3?teamFit():0),c=teamCtx(),mi=m.length<3||!c?[]:[teamNeed()>1&&!HEAL[st.hero]?'healing':0,c.boss>.2?'boss damage':0,c.wave>.2?'wave clear':0,c.noFront?'a front line':0].filter(Boolean),b=[];for(const o of teamBest()){const q=b.find(x=>x.t===o.t);if(q)q.l.push(o);else if(b.length<3)b.push({t:o.t,l:[o]})}
  return card(`${f}${mi.length?`, <b>missing ${mi.join(' and ')}</b>`:''}`,`<div class="row">${st.team.map(a=>{const q=pairFit(st.hero,a.h);return`<span class="al" title="${tip(H[a.h]?.n||a.h,[Math.abs(q)>=.4?`You win about ${Math.abs(q).toFixed(1)} points ${q>0?'more':'less'} often together than your separate strength says.`:'You two neither help nor hurt each other much.',...(a.it||[]).map(x=>I[x].n)])}">${img('h_'+a.h,H[a.h]?.n||a.h)}${q>=.8?'<b>+</b>':q<=-.8?'<b class="lo">–</b>':''}</span>`}).join('')}</div>
  ${b.map(q=>`<div class="gain"><div>${q.l.map(o=>`<span title="${tip(I[o.x].n,o.p.filter(x=>x[0]>1).map(x=>x[1]+'.'))}">${iP(o.x)}</span>`).join('')}</div><span>${esc(q.t)}</span></div>`).join('')}`)}
const allSouv=()=>[...new Set([...hero().so,...hero().fx])].filter(x=>S[x]&&!st.souvs.includes(x)).map(x=>({x,q:souvScore(x)})).sort((a,b)=>b.q.v-a.q.v).map(x=>({...x,T:souvT(x.q.v)}));
function setHtml(x){const q=[[0,1],[0,2],[1,2]].map(([i,j])=>[x.l[i],x.l[j],pair(x.l[i],x.l[j])]).filter(y=>y[2].v>0),b=q.map(y=>[y[2].v-(st.souvs.includes(y[0])&&st.souvs.includes(y[1])?9:0),y[2].t]).sort((a,b)=>b[0]-a[0])[0];
  return`<div class="set">${x.l.map(s=>svP(s,{has:st.souvs.includes(s)})).join('<i>+</i>')}<p class="sm">${esc(b?.[1]||'')}</p></div>`}
function souvHtml(){const l=allSouv().filter(x=>x.T<'B'||x.T==='S').slice(0,5),b=bestSets().slice(0,1);
  if(cfg.dmg&&cfg.aim)l.length=0;if(!l.length&&!st.souvs.length)return b.length?card('Best together',b.map(setHtml).join('')):'';
  return card(st.souvs.length?'Your souvenirs':'Souvenirs to look for',(st.souvs.length?`<div class="row">${st.souvs.map(s=>svP(s,{has:1})).join('')}</div>`:'')+(l.length?`${st.souvs.length?'<h2 style="margin-top:16px">Look for</h2>':''}<div class="row">${l.map(x=>svP(x.x,{t:x.T,why:x.q.why})).join('')}</div>`:'')+(b.length?`<div class="best"><h2 style="margin-top:16px">Best together</h2>${b.map(setHtml).join('')}</div>`:''))}
// the augments that do most for this hero with what you hold now, rated at rare; the reasons name every rarity
let abKey='',ab_=[];
function augBest(){const k=st.hero+'|'+st.souvs+'|'+st.owned+'|'+st.round+'|'+JSON.stringify(st.augs)+st.team.map(a=>a.h);if(k===abKey)return ab_;abKey=k;const o=[];
  hero().ab.forEach((a,i)=>a.g.forEach((g,j)=>{const k=`a:${st.hero}:${i}:${j}`,q=augScore(k,2);if(q.v>16)o.push({k,v:q.v,T:tierL(q.v),n:lab(g.l).split(', ')[0].replace(/^Cooldown reduction$/i,'Cooldown').replace(/^Ability Level$/,'Skill level'),
    why:[RN.map((n,r)=>{const e=augGain(k,r);return e>=1?`${n} ${Math.round(e)}%`:''}).filter(Boolean).join(', ')+' stronger, roughly.',...q.why.slice(1).filter(w=>!/^At rare|gets about/.test(w.t))]})}));
  // and the augments of the souvenirs you hold
  for(const s of st.souvs)(S[s]?.g||[]).forEach((g,j)=>{const k=`s:${s}:${j}`,q=augScore(k,2);if(q.v>16)o.push({k,v:q.v,T:tierL(q.v),n:lab(g.l||g).split(', ')[0].replace(/^Cooldown reduction$/i,'Cooldown'),why:[...svWhy(s).slice(0,1),...q.why.slice(1)].map(w=>w.t||w)})});
  for(const g of['base','amp']){const h=hostFor('g:'+g,2),t=h?.t||(!h&&waitFor(g,2)),f=t?genFit(g,t,2,h?augsOn(h.id):[]):null;if(f>=5){const v=augScore('g:'+g,2).v+clamp(f*.65,-8,9);o.push({k:'g:'+g,v,T:tierL(v),n:(g==='base'?'Stats of ':'Boosts ')+I[t].n,why:socketOffer('g:'+g,2).w})}}
  return ab_=o.sort((a,b)=>b.v-a.v)}
const augT=x=>`<div class="it" title="${tip(aug(x.k).n,x.why)}"><span class="p">${augP(x.k,2)}${tb(x.T)}</span><span class="rs">${esc(x.n.replace(/\//g,'/\u200b'))}</span></div>`;
function augHtml(){const l=augBest().filter(x=>x.T<'C'||x.T==='S').slice(0,4);return card('Augments to look for',l.length?`<div class="row au">${l.map(augT).join('')}</div>`:'','aug')}
let moreOpen=false;
function moreHtml(h,r){const bs=live.boss?[live.boss]:r.kind==='boss'?D.bosses.filter(b=>b.act===r.act):r.kind==='final'?D.bosses.filter(b=>b.act===4):[],s=allSouv().filter(x=>x.T<'D'||x.T==='S').slice(0,18),c=bestSets();
  return`<details${moreOpen?' open':''}><summary>More about this run</summary><div class="more">
  ${card('Other shop offers',restShop.length?`<div class="row">${restShop.map(c=>tile(c)).join('')}</div>`:'')}
  ${card(esc(h.n),`<p>${esc(h.plan)}</p><p>${esc(h.watch)}</p><p>${r.todo.map(esc).join(' ')}</p>${st.augs.length?`<p>Augments: ${st.augs.map(a=>esc(aug(a.k).n)).join('; ')}</p>`:''}`)}
  ${card('All good souvenirs',['S','A','B','C'].map(t=>{const l=s.filter(x=>x.T===t);return l.length?`<div class="tr">${tb(t)}<div class="row">${l.map(x=>svP(x.x,{why:x.q.why})).join('')}</div></div>`:''}).join(''))}
  ${card('All good augments',['S','A','B','C'].map(t=>{const l=augBest().filter(x=>x.T===t).slice(0,8);return l.length?`<div class="tr">${tb(t)}<div class="row au">${l.map(x=>augT(x).replace(tb(x.T)+'</span>','</span>')).join('')}</div></div>`:''}).join(''))}
  ${card('Souvenir combinations',c.map(setHtml).join(''))}
  ${bs.map(b=>card(esc(b.n),`<ul class="do">${[...b.do,...b.watch].map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`)).join('')}
  </div><p class="sm" style="margin-top:12px">Point at any picture for its name and the reasons. <a href="guide.html" target="_blank" rel="noopener">Look something up</a></p></details>`}
// the look back after a run. It only reports: no rating ever reads st.log
function recapHtml(){const h=hero(),L=Object.values(st.log||{});if(live.watch||!L.length||st.round<1)return fcAfter();const own=[...new Set(st.owned)].filter(x=>I[x]),done=own.filter(x=>I[x].p&&cost(x)>=1500||x==='aghanims_shard').sort((a,b)=>finVal(b,h)-finVal(a,h)),loose=own.filter(x=>!I[x].p&&x!=='aghanims_shard').reduce((s,x)=>s+cost(x)*count(st.owned,x),0),hit=x=>own.some(o=>o===x||contains(o,x));
  const all=L.reduce((s,e)=>s+e.a.length,0),took=L.reduce((s,e)=>s+e.a.filter(q=>q.x.some(x=>e.g.includes(x))).length,0),pl=(st.plan0||[]).filter(x=>I[x]);
  return fcAfter()+card('Your last run',`<p class="big1">${img('h_'+st.hero,h.n)}${st.won?'Won the run':'Reached '+esc(stage(st.round))}</p>${done.length?`<h2 style="margin-top:18px">Finished</h2><div class="row">${done.map(x=>small(x,{t:tierL(finVal(x,h))})).join('')}</div>`:''}
  ${pl.length?`<h2 style="margin-top:18px">Planned after act 1</h2><div class="row">${pl.map(x=>`<div class="it${hit(x)?'':' far'}" title="${tip(I[x].n)}"><span class="p">${iP(x)}${hit(x)?okM:''}</span></div>`).join('')}</div>`:''}
  ${st.souvs.length?`<h2 style="margin-top:18px">Souvenirs</h2><div class="row">${st.souvs.filter(s=>S[s]).map(s=>svP(s)).join('')}</div>`:''}
  <p class="sm" style="margin-top:16px">${took} of ${all} suggested items bought, whole or in part.${loose>=1500?` ${fmt(loose)} gold ended in unfinished parts.`:''}${st.gold>=800?` ${fmt(st.gold)} gold was left.`:''} This only looks back and never changes the ratings.</p>`)}
// between runs: who goes well with your hero, and who would complete the last team
function picksHtml(){if(!D.pair)return'';const m=mates(),used={},
  // the same reason under every face helps nobody: after two, the next best one
  vary=l=>l.map(x=>{const w=x.w.slice().sort((a,b)=>(used[a]||0)-(used[b]||0)||x.w.indexOf(a)-x.w.indexOf(b)),y=(used[x.w[0]]||0)<2?x.w[0]:w[0];used[y]=(used[y]||0)+1;return{...x,w:[y,...x.w.filter(z=>z!==y)].filter(Boolean)}}),row=(l,t)=>card(t,`<div class="row">${l.map(x=>`<div class="it m" title="${tip(H[x.h].n,x.w.map(y=>y+'.'))}"><span class="p">${img('h_'+x.h,H[x.h].n)}</span>${x.q>=.4?`<span class="ln"><span class="pr">+${x.q.toFixed(1)}</span>${arw(lvN(x.q,.4,1.6),x.w[0])}</span>`:`<span class="rs">${esc(x.w[0]||'')}</span>`}</div>`).join('')}</div>`);
  const p=Object.keys(H).map(h=>{const q=pairFit(st.hero,h);return{h,q,v:q+strength(h)*.1,w:[q>=.4?`${q.toFixed(1)} points more wins together`:'Strong on their own']}}).filter(x=>x.h!==st.hero).sort((a,b)=>b.v-a.v).slice(0,6);
  return row(p,`Good partners for ${esc(hero().n)}`)+(m.length===3?row(vary(bestPicks(m,6)),`Picks that complete ${m.map(h=>esc(H[h].n)).join(', ')}`):'')}
