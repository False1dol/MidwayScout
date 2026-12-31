/* ---------- sockets ---------- */
// Rules from the game files: one socket for each basic part, an augment only goes into a free one, and it stays when the item is built into a bigger one.
// D.sock is read from 4,886 recorded runs (umidsodikov/midway-of-madness-plus), which list the augments of every item: l how much magic there is in a
// hero's builds (middle, half the spread), k per skill how much more often it is augmented in magic builds than in builds of hits (percent, logarithm),
// b, c, x per item how often it holds Item Base Stats, Item Extra Charge or Item Active Ability (percent) and what that did for the damage (percent)
const SKT=k=>D.sock?.[k]||{};
let leKey='',le_=0;
// where the build at hand leans, against the usual builds of this hero: -1 hits, 1 magic. The fewer things you hold, the closer to 0
function lean(){const ms=mine().s;if(ms!=null)return ms*1.1;const h=hero(),key=h.id+'|'+st.owned+'|'+st.souvs;if(key===leKey)return le_;leKey=key;const l=SKT('l')[h.id];if(!l)return le_=0;let p=0,q=0,n=0;
  const add=(v,w)=>{p+=v[0]*w;q+=v[1]*w;n+=(v[0]+v[1]+v[2])*w};for(const x of st.owned)if(I[x])add(bsItem(x,h),I[x].p?Math.min(1,cost(x)/3500):cost(x)/5000);for(const s of st.souvs)if(S[s])add(bsSouv(s,h),.5);
  return le_=n?clamp(((q-p)/Math.max(.5,n)-l[0])/Math.max(.2,l[1]),-1.3,1.3)*Math.min(1,n/1.8):0}
// what the build does to the worth of a skill's augments
function leanAdj(a){if(!a.ab||a.hero!==st.hero)return 0;const i=hero().ab.findIndex(x=>x.n===a.ab),x=SKT('k')[st.hero]?.[i];return x?clamp(lean()*x/100*9,-16,9):0}
const leanWhy=(a,v)=>why(`Runs with items like yours put ${v<0?'fewer':'more'} augments on ${a.ab}.`,'stats');
const sockN=id=>Math.min(9,socks(id));
// items with many sockets for their price are worth a little more: runs with more sockets dealt a little more damage
const sockAdj=id=>I[id]?.p?clamp((sockN(id)-2-cost(id)/2700)*.6,-1.5,1.5):0;
const hosts=()=>[...new Set(st.owned)].filter(x=>I[x]&&x!=='aghanims_shard'&&!x.startsWith('dark_carnival'));
const freeAll=()=>st.owned.filter(x=>I[x]&&x!=='aghanims_shard'&&!x.startsWith('dark_carnival')).reduce((s,x)=>s+freeS(x),0);
// what an item becomes: itself, or the item you are building with it
const grows=x=>{const f=focus();return f&&f!==x&&contains(f,x)?f:x};
const usesActive=id=>/^Active|\bActive:/.test(I[id]?.d||'')||!!I[id]?.cd;
// how well one of the four augments for items sits in item t: points, or null when it does nothing there
function genFit(g,t,r=2,l=augsOn(t)){if(!I[t])return null;const q=SKT({base:'b',charge:'c',active:'x'}[g])[t];
  if(g==='base')return q?clamp(q[1]*1.1-3,-6,13)*(cfg.dmg?1:.7)+clamp((q[0]-7)*.3,-2,6)*(cfg.dmg?.5:1):I[t].p&&cost(t)>=4000?-2:-8;
  if(g==='charge')return r<3||!q||q[0]<4||!usesActive(t)&&q[0]<13?null:clamp(q[0]*.3,0,13)-4;
  if(g==='active')return!q||!usesActive(t)&&q[0]<13?null:clamp((q[0]-4)*.7,-3,9)+(cfg.dmg?q[1]:0);
  // it raises the others in the item, and with fewer than two of them the runs show nothing
  const o=l.filter(x=>x.k!=='g:amp'),n=sockN(t);if(r===0||n<3||l.some(x=>x.k==='g:amp'))return null;const sum=o.reduce((s,x)=>s+Math.max(0,augBase(x.k,x.r).v-40),0);return clamp(sum/12+Math.min(o.length,4)*1.5+(n-3)*1.2-5,-8,14)}
// the best item for an augment you are about to get. {id, t (what it becomes), v} or null
function hostFor(k,r){const g=k.startsWith('g:')?k.slice(2):'',o=[];for(const x of hosts()){const f=freeS(x);if(f<1)continue;const t=grows(x),l=augsOn(x);let v=clamp((Math.max(keepVal(x),t!==x?finVal(t,hero())*.9:0)-55)*.25,-12,8);
    if(g){const q=genFit(g,t,r,l);if(q==null)continue;v+=q*1.6}
    else{if(l.some(a=>a.k==='g:amp'&&a.r>0))v+=7;v+=Math.min(4,f)*.8+Math.min(3,l.length)*.7;
      // the last free socket of an item whose own stats are worth doubling stays free for that
      const b=SKT('b')[t];if(f===1&&b&&b[1]>=8&&r<3&&!l.some(a=>a.k==='g:base'))v-=9}
    o.push({id:x,t,v})}
  return o.sort((a,b)=>b.v-a.v)[0]||null}
// a weak augment in an item you keep, that a much better one could replace. Only an Augment Extractor empties a socket
function weakest(){const o=[];for(const x of hosts())if(keepVal(x)>=60)for(const a of augsOn(x))if(a.k[0]!=='g')o.push({x,a,v:augScore(a.k,a.r).v});return o.sort((a,b)=>a.v-b.v)[0]||null}
// the item you do not own yet that an item augment waits for
const waitFor=(g,r)=>[focus(),...(st.plan||[])].filter((t,i,l)=>t&&l.indexOf(t)===i).map(t=>({t,v:genFit(g,t,r)})).filter(x=>x.v!=null&&x.v>=(g==='amp'?-9:4)).sort((a,b)=>b.v-a.v)[0]?.t||null;
// an augment sold on its own: where it would go, and what that does to its worth
function socketOffer(k,r){const g=k.startsWith('g:')?k.slice(2):'',full=st.full,w=[];let v=0,wait=null,h=hostFor(k,r);
  // a poor place now, a good one soon: hold it
  if(g&&h&&genFit(g,h.t,r,augsOn(h.id))<2){const t=waitFor(g,r);if(t&&t!==h.t){h=null;wait=t}}
  if(h){const t=h.t!==h.id?`${I[h.id].n}, which becomes ${I[h.t].n}`:I[h.id].n;let y='';
    if(g==='base'){const b=SKT('b')[h.t];y=b&&b[1]>=4?` Measured: runs with it there dealt about ${b[1]}% more damage.`:''}else if(g==='amp')y=' It raises every other augment in that item.';else if(!g&&augsOn(h.id).some(a=>a.k==='g:amp'))y=' The Augment Amplifier there makes it stronger.';
    if(g)v+=clamp(genFit(g,h.t,r,augsOn(h.id))*.65,-8,9);w.push(why(`Put it in ${t}.${y}`,g==='base'&&y?'stats':'tip'));if(full&&freeAll()>=5)v+=3}
  else if(!wait&&!hosts().some(x=>freeS(x)>0)){if(hosts().length||st.round>0){const q=weakest(),me=augBase(k,r).v;v-=q&&me-q.v>=25?6:16;w.push(why(q&&me-q.v>=25?`No free socket. An Augment Extractor could take ${aug(q.a.k).n} out of ${I[q.x].n} for it.`:'No free socket. Buy the next item part first, it brings one.','game'))}}
  else if(g){wait=wait||waitFor(g,r);v-=wait?5:16;w.push(why(wait?`Nothing you own uses it well. Hold it for ${I[wait].n}.`:'Nothing you own or plan uses it well.','tip'))}
  return{v,w,h,wait}}
// for the side window: what a free socket is best filled with
function wantIn(x){const t=grows(x),l=augsOn(x),n=sockN(t),b=SKT('b')[t],o=[];if(b&&b[1]>=5&&!l.some(a=>a.k==='g:base'))o.push({k:'g:base',v:b[1]+60});
  if(n>=4&&l.filter(a=>a.k!=='g:amp').length>=2&&!l.some(a=>a.k==='g:amp'))o.push({k:'g:amp',v:64});const c=SKT('c')[t];if(c&&c[0]>=13&&!cfg.dmg&&!l.some(a=>a.k==='g:charge'))o.push({k:'g:charge',v:63});
  return o.sort((a,b)=>b.v-a.v)}
function sockHtml(){const l=[];let i=0;const bag=hosts().map(x=>({x,n:sockN(x),v:Math.max(keepVal(x),grows(x)!==x?70:0)})).filter(q=>q.n>1||augsOn(q.x).length).sort((a,b)=>b.v-a.v).slice(0,6);if(!bag.length)return'';
  // one wish for each skill, so the same picture does not stand there twice
  const best=augBest().filter((a,i,l)=>a.k[0]!=='g'&&a.v>=55&&l.findIndex(b=>bucket(aug(b.k))===bucket(aug(a.k)))===i),mk=k=>k[0]==='g'?`<b>${{base:'+',amp:'▲',charge:'2',active:'!'}[k.slice(2)]}</b>`:'';let used=0;
  for(const q of bag){const a=augsOn(q.x).slice(0,q.n),f=q.n-a.length,w=wantIn(q.x).slice(0,f);let s=a.map(y=>`<span class="sk1" title="${tip(aug(y.k).n,[`${RN[y.r]}. In this socket.`])}">${augP(y.k,y.r)}${mk(y.k)}</span>`).join('');
    for(let j=0;j<f;j++){const g=w[j]||best[used];if(!w[j]&&g)used=(used+1)%Math.max(1,Math.min(4,best.length));s+=g&&j<Math.max(2,w.length)?`<span class="sk1 want" title="${tip('Look for: '+aug(g.k).n,[g.k==='g:base'?`Measured: runs with it here dealt about ${SKT('b')[grows(q.x)]?.[1]}% more damage.`:g.k==='g:amp'?'It raises every other augment in this item.':g.k==='g:charge'?'Only the legendary one gives a second charge.':'One of the best for your build.'])}">${augP(g.k,2)}${mk(g.k)}</span>`:'<span class="sk1 mt" title="Free socket"></span>'}
    l.push(`<div class="sk"><span class="p" title="${tip(I[q.x].n,[`${q.n} sockets.`])}">${iP(q.x)}</span><div>${s}</div></div>`)}
  return card('Sockets',l.join('')+`<p class="sm">Bright is ${st.full?'filled':'what I saw you buy'}, faded is what to look for.${/<b>/.test(l.join(''))?' <b>+</b> raises the item\'s own stats, <b>▲</b> raises its other augments.':''}</p>`,'sks')}
