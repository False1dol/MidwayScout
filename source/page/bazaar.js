
/* ---------- the antiques shop: every antique, its parts, and what each part can become ---------- */
let aq={on:false,tab:'tier',id:'',hero:'',back:[],q:''},UP=null,GENV=null;
const isRec=x=>x.startsWith('recipe_');
// part -> the items made directly from it
function ups(id){if(!UP){UP={};for(const t in I)for(const o of I[t].p||[])for(const x of new Set(o))(UP[x]??=new Set()).add(t)}return[...UP[id]||[]]}
// everything a part can end up in, however many steps away
function reach(id,seen=new Set()){for(const t of ups(id))if(!seen.has(t)){seen.add(t);reach(t,seen)}return seen}
const offered=id=>aq.hero==='*'||pool().some(t=>t===id||contains(t,id));
// for all heroes together: the average rating of an item over the heroes that are offered it, then ranked among all finished items. One lucky hero does not make a top item
const rated=h=>cfg.dmg?dmBase(h):rate(h).i;
function gen(){if(GENV)return GENV;const o={};for(const k in H){const r=rated(H[k]);for(const id of pool(H[k]))if(I[id].p&&r[id]!=null)(o[id]??=[]).push(r[id])}
  const l=Object.keys(o).map(id=>[id,59+(o[id].reduce((s,x)=>s+x,0)/o[id].length-59)*o[id].length/(o[id].length+1.5)]).sort((a,b)=>b[1]-a[1]);
  GENV={};l.forEach(([id],i)=>{const p=i/l.length,b=[[0,99],[.09,77],[.28,67],[.56,55],[.82,42],[1,20]],j=Math.max(1,b.findIndex(x=>x[0]>p));GENV[id]={v:b[j][1]+(b[j-1][1]-b[j][1])*(b[j][0]-p)/(b[j][0]-b[j-1][0]),n:o[id].length}});return GENV}
const val=id=>aq.hero==='*'?gen()[id]?.v??0:finVal(id,hero()),who=()=>aq.hero==='*'?'all heroes':hero().n;
// items with much the same stats and effects. Plain attributes, health and mana are on many items and say less, rare effects say more
const SW1={str:.6,agi:.6,int:.6,hp:.6,mana:.6,cdr:2.2,heal:1.5,crit:1.6,multi:1.6,spell:1.6,debuff:1.4,hit:1.4};
const gist=id=>{const o={...gives(id)};for(const k in o)o[k]*=SW1[k]||1;return o};
function likes(id){const a=gist(id),L=x=>Math.sqrt(Object.values(x).reduce((s,v)=>s+v*v,0))||1;return Object.keys(I).filter(x=>x!==id&&inPool(x)&&I[x].p&&!contains(id,x)&&!contains(x,id)).map(x=>{const b=gist(x);let s=0;for(const k in a)s+=a[k]*(b[k]||0);return{x,s:s/L(a)/L(b)}}).filter(q=>q.s>.7).sort((p,q)=>q.s-p.s).slice(0,4).sort((p,q)=>val(q.x)-val(p.x))}
const bestOn=id=>Object.keys(H).map(h=>({h,v:pool(H[h]).includes(id)?rated(H[h])[id]??0:0})).filter(q=>q.v).sort((a,b)=>b.v-a.v);
const tabs=()=>`<div class="seg tabs" role="group" aria-label="View"><button data-tab="tier" aria-pressed="${aq.tab==='tier'}">Tier list</button><button data-tab="ant" aria-pressed="${aq.tab==='ant'}">Antiques and parts</button></div>`;
function tierHtml(){const l=Object.keys(I).filter(x=>I[x].p&&inPool(x)).map(x=>({x,v:val(x)})).sort((a,b)=>b.v-a.v),W=q=>{const n=need(q.x,st.owned);return ware(q.x,{sel:q.x===aq.id,pr:n.used&&n.cost?fmt(n.cost)+' left':fmt(cost(q.x))})};
  return card('',`<div class="tl hd"><span></span><h2>Items</h2><h2>Antiques</h2></div>${['S','A','B','C','D'].map(t=>{const r=l.filter(q=>tierL(q.v)===t);return r.length?`<div class="tl">${tb(t)}${[0,1].map(a=>`<div class="wall s">${r.filter(q=>!!I[q.x].a===!!a).map(W).join('')}</div>`).join('')}</div>`:''}).join('')}<p class="sm" style="margin-top:12px">${aq.hero==='*'?'Average over the heroes that are offered an item, ranked against each other.':`For ${esc(hero().n)}${st.owned.length||st.souvs.length?', with what you hold now':''}. Both sides use one scale, best first.`}${cfg.dmg?' Rated by damage dealt, measured in 4,886 runs.':''}</p>`)}
// how good an item is for this hero, itself or as a way to something in the pool
const inPool=id=>aq.hero!=='*'?pool().includes(id):!!gen()[id];
const worth=id=>Math.max(inPool(id)?val(id):0,...[...reach(id)].filter(inPool).map(val),0);
const byWorth=(a,b)=>(inPool(b)-inPool(a))||worth(b)-worth(a)||cost(b)-cost(a);
function inShop(){const s=new Set(),p=adv.mode==='shop'&&live.shop;if(p)for(const c of p.cols||[]){if(c.id&&!c.done)s.add(c.id);for(const q of c.parts||[])if(q.id&&!q.owned&&!q.done)s.add(q.id)}return s}
let sells=new Set();
// one picture you can press. The gold stone marks an antique, the tick a part you hold, the gold light one the open shop sells
function ware(id,o={}){if(isRec(id))return`<span class="rec">Recipe<span class="pr">${fmt(cost(id))}</span></span>`;const v=I[id],has=(o.has??st.owned.includes(id)),t=!o.plain&&inPool(id)?tierL(val(id)):'';
  return`<button class="wa${o.big?' big':''}${o.sel?' sel':''}${o.dim?' dimd':''}" data-w="${id}" title="${tip(v.n,[fmt(cost(id))+' gold',sells.has(id)?'In the shop right now.':'',v.g])}"><span class="p${sells.has(id)?' lit':''}">${iP(id)}${t?tb(t):''}${v.a?'<i class="anq"></i>':''}${has?okM:''}</span>${o.name?`<span class="wn">${esc(v.n)}</span>`:''}${o.pr!=null?`<span class="pr">${o.pr}</span>`:''}</button>`}
// the recipe that is closest with what you hold
function bestWay(id,bag){return I[id].p.map(o=>{let b=bag,c=0;for(const x of o){const r=need(x,b);c+=r.cost;b=r.bag}return{o,c}}).sort((a,b)=>a.c-b.c)[0].o}
function treeHtml(id,bag,top){if(!I[id].p)return'';const o=bestWay(id,bag.l);let own=I[id].r;
  return`<ul class="tree${top?' top1'+(o.some(x=>I[x].p)?'':' flat'):''}">${o.map(x=>{
    // Dagon 5 is a Dagon and the same recipe again and again: one line says that better than five levels
    let rc=0,n=0;while(/_\d$/.test(x)&&!bag.l.includes(x)&&I[x].p){const q=bestWay(x,bag.l),y=q.find(z=>!isRec(z));if(!y||q.filter(z=>!isRec(z)).length>1)break;const r=q.filter(isRec);rc=(I[x].r||0)+r.reduce((s,z)=>s+cost(z),0);n++;x=y}if(n&&o.length===1&&rc===own){n++;own=0}
    const k=bag.l.indexOf(x),has=k>=0;if(has)bag.l=bag.l.filter((_,i)=>i!==k);return`<li>${ware(x,{has,plain:1,name:top,pr:fmt(cost(x))})}${has||isRec(x)?'':treeHtml(x,bag)}</li>${n?`<li><span class="rec" title="${n} recipes, one for each level">${n>1?n+' × ':''}Recipe<span class="pr">${fmt(rc)}</span></span></li>`:''}`}).join('')}${own?`<li><span class="rec" title="Recipe">Recipe<span class="pr">${fmt(own)}</span></span></li>`:''}</ul>`}
const orHtml=id=>{const p=I[id].p||[];if(p.length<2)return'';const now=bestWay(id,st.owned),l=p.filter(o=>o!==now);return`<div class="ors"><span>or from</span>${l.map(o=>`<div>${o.map(x=>ware(x,{plain:1})).join('')}</div>`).join('<span>or</span>')}</div>`};
// one row for each thing a part turns into: what it becomes, what else that takes, and where it leads from there
function pathsHtml(id,lim=99){const l=ups(id).sort((a,b)=>offered(b)-offered(a)||worth(b)-worth(a)||(I[b].a||0)-(I[a].a||0)||cost(b)-cost(a)),bag=st.owned.includes(id)?st.owned:[...st.owned,id];
  return l.slice(0,lim).map(t=>{const o=I[t].p.filter(q=>q.includes(id)),ways=o.map(q=>{const r=q.slice();r.splice(r.indexOf(id),1);return r}).filter((q,i,a)=>a.findIndex(z=>z.join()===q.join())===i).sort((a,b)=>a.length-b.length),rest=ways[0],next=[...reach(t)].sort((a,b)=>byWorth(a,b)),n=need(t,bag);
    return`<div class="path${offered(t)?'':' off'}"><div class="to1">${ware(t,{name:1,dim:!offered(t)})}</div><div class="with">${rest.length||I[t].r?`<span>with</span>`:''}${rest.map(x=>ware(x,{plain:1})).join('')}${I[t].r?`<span class="rec s">Recipe<span class="pr">${fmt(I[t].r)}</span></span>`:''}${ways.slice(1).map(w=>`<span>or</span>${w.map(x=>ware(x,{plain:1})).join('')}`).join('')}</div><div class="pr" title="Gold still needed once you hold this part">${fmt(n.cost)}<small>to go</small></div>${next.length?`<div class="then"><span>then</span>${next.slice(0,6).map(x=>ware(x,{dim:!offered(x)})).join('')}${next.length>6?`<span>and ${next.length-6} more</span>`:''}</div>`:''}</div>`}).join('')}
// search by name, or by the letters people use: bkb, mkb, sny
const short=n=>{const w=n.toLowerCase().replace(/['’]s?\b/g,'').split(/[^a-z]+/).filter(Boolean);return[w.map(x=>x[0]).join(''),w.filter(x=>!/^(of|the|and)$/.test(x)).map(x=>x[0]).join(''),w.map(x=>x==='and'?'n':x[0]).join('')]};
function findHtml(){const q=nk(aq.q);if(!q)return'';const l=Object.keys(I).filter(x=>!isRec(x)&&!x.startsWith('dark_carnival')).map(x=>{const n=nk(I[x].n),w=I[x].n.toLowerCase().split(/[^a-z]+/);return{x,s:n.startsWith(q)?3:short(I[x].n).includes(q)?3:w.some(y=>y.startsWith(q))?2:q.length>2&&n.includes(q)?1:0}}).filter(o=>o.s).sort((a,b)=>b.s-a.s||offered(b.x)-offered(a.x)||worth(b.x)-worth(a.x)).slice(0,18);
  return card('',l.length?`<div class="wall">${l.map(o=>ware(o.x,{sel:o.x===aq.id,name:1,dim:!offered(o.x),pr:fmt(cost(o.x))})).join('')}</div>`:`<p class="sm">No item is called that.</p>`)}
function shelfHtml(){const all=Object.keys(I).filter(x=>I[x].a),fin=all.filter(x=>!ups(x).length),mine=fin.filter(inPool).sort(byWorth),rest=fin.filter(x=>!inPool(x)).sort((a,b)=>cost(b)-cost(a)),
    parts=Object.keys(I).filter(x=>!isRec(x)&&ups(x).length).map(x=>({x,l:[...reach(x)].filter(t=>I[t].a&&!ups(t).length)})).filter(q=>q.l.length).map(q=>({...q,m:q.l.filter(inPool).length})).sort((a,b)=>b.m-a.m||b.l.length-a.l.length||cost(a.x)-cost(b.x));
  const pm=parts.filter(q=>q.m),few=pm.filter(q=>q.m>1||st.owned.includes(q.x)||sells.has(q.x)||q.x===aq.id),pl=aq.all?pm:few;
  const W=(x,o)=>ware(x,{sel:x===aq.id,...o}),left=x=>{const n=need(x,st.owned);return n.used?fmt(n.cost)+' left':fmt(cost(x))};
  return card(`Antiques for <b>${esc(who())}</b>`,`<div class="wall">${mine.map(x=>W(x,{pr:left(x)})).join('')}</div>`)
    +card('Parts, by how many of these antiques they lead to',`<div class="wall s">${pl.map(q=>W(q.x,{plain:1,pr:q.m+(q.m>1?' antiques':' antique')})).join('')}</div>${few.length<pm.length?`<button class="bk mo" data-all="1">${aq.all?'Show fewer':`Show ${pm.length-few.length} more that lead to one antique`}</button>`:''}`,'aft')
    +(rest.length?card(`Antiques that ${esc(hero().n)} is not offered`,`<div class="wall s">${rest.map(x=>W(x,{plain:1,dim:1,pr:fmt(cost(x))})).join('')}</div>`,'aft'):'')}
function detailHtml(id){const v=I[id],n=need(id,st.owned),can=offered(id),bag={l:st.owned.slice()},up=ups(id).length,sim=inPool(id)&&v.p?likes(id):[],on=v.p?bestOn(id):[];
  const flex=v.p?[...new Set([...bestWay(id,st.owned)].flatMap(x=>[x,...(I[x].p?.[0]||[])]))].filter(x=>!isRec(x)&&I[x]).map(x=>({x,l:[...reach(x)].filter(t=>t!==id&&!contains(id,t)&&inPool(t)).sort((a,b)=>val(b)-val(a)||(I[b].a||0)-(I[a].a||0))})).filter(q=>q.l.length).slice(0,7):[];
  return card('',`<div class="dh"><span class="p">${iP(id)}${inPool(id)?tb(tierL(val(id))):''}</span><div><p class="big1">${esc(v.n)}</p><p class="pr">${fmt(cost(id))}${n.used&&!st.owned.includes(id)?` <span class="no">${fmt(n.cost)} left</span>`:''}</p>${can?'':`<p class="sm">${esc(hero().n)} is not offered this.</p>`}${sells.has(id)?'<p class="insh">In the shop right now</p>':''}</div></div>
    ${cfg.dmg&&aq.hero!=='*'&&dmTable('i',hero())[id]?`<p style="margin-top:12px">${esc(dmSay(dmTable('i',hero())[id],`the average item of ${hero().n}`))}</p>`:''}${v.g?`<p style="margin-top:12px">${esc(noWin(v.g))}</p>`:''}${v.w&&v.w!=='None.'?`<p class="sm" style="margin-top:6px">${esc(v.w.replace(/^None\. /,''))}</p>`:''}${(v.s||[]).length?`<p class="sm" style="margin-top:6px">${v.s.map(esc).join(', ')}</p>`:''}${v.p&&!id.startsWith('dark_carnival')&&!/shard|blessing/.test(id)?`<p class="sm sk" style="margin-top:8px" title="One socket for each basic part it is made of. Augments stay in when you combine.">${'<i></i>'.repeat(socks(id))} ${socks(id)} socket${socks(id)>1?'s':''}</p>`:''}${id==='octarine_core'?'<p class="sm" style="margin-top:6px">Item Base Stats augments raise its cooldown cut too. A Chinese guide works out that four strong ones leave skills ready nearly all the time.</p>':''}`,'now')
    +(sim.length?card('Similar stats, best first',sim.map(q=>`<div class="fx">${ware(q.x)}<div><b>${esc(I[q.x].n)}</b><span class="pr">${fmt(cost(q.x))}</span><small>${esc((I[q.x].s||[]).slice(0,4).join(', '))}</small></div></div>`).join('')):'')
    +(on.length>1?card(`Best on${Object.keys(H).length>on.length?`, of ${on.length} heroes that are offered it`:''}`,`<div class="row on">${on.slice(0,8).map(q=>`<span class="al">${img('h_'+q.h,H[q.h].n)}</span>`).join('')}</div>`):'')
    +(up?card('What it can turn into',pathsHtml(id)):'')
    +(v.p?card('Made from',treeHtml(id,bag,true)+orHtml(id)):'')
    +(flex.length?card('If you change your mind, its parts also fit',flex.map(q=>`<div class="fx">${ware(q.x,{plain:1})}<span>→</span><div>${q.l.slice(0,6).map(x=>ware(x)).join('')}${q.l.length>6?`<span>and ${q.l.length-6} more</span>`:''}</div></div>`).join('')):'')}
function bazaarHtml(){const keep=[st.hero,st.owned,st.souvs,st.team,st.augs],own=aq.hero&&aq.hero!==st.hero,all=aq.hero==='*';
  try{if(own){if(!all)st.hero=aq.hero;st.owned=[];st.souvs=[];st.team=[];st.augs=[]}
    sells=own?new Set():inShop();const l=Object.keys(I).filter(x=>I[x].a&&inPool(x)&&aq.tab==='ant').sort((a,b)=>need(b,st.owned).used/cost(b)-need(a,st.owned).used/cost(a)||byWorth(a,b));if(!I[aq.id])aq.id=(!own&&(st.plan||[]).find(x=>I[x]&&inPool(x)&&(I[x].a||aq.tab==='tier')))||l[0]||Object.keys(I).filter(x=>I[x].p&&inPool(x)).sort((a,b)=>val(b)-val(a))[0];
    return`<div class="bz"><div class="bh">${all?'':img('h_'+st.hero,hero().n)}${tabs()}<select id="aqh" aria-label="Hero"><option value="*"${all?' selected':''}>All heroes</option>${Object.keys(H).sort((a,b)=>H[a].n<H[b].n?-1:1).map(h=>`<option value="${h}"${h===st.hero&&!all?' selected':''}>${esc(H[h].n)}</option>`).join('')}</select><input id="aqs" type="search" placeholder="Find an item" aria-label="Find an item" autocomplete="off" spellcheck="false" value="${esc(aq.q)}"><span class="key"><i class="anq"></i> antique${live.shop?'<i class="lit"></i> in the shop now':''}</span>${aq.back.length?'<button class="bk" data-back="1">Back</button>':''}</div><div class="bg${aq.tab==='tier'?' tr1':''}"><div class="col">${aq.q&&nk(aq.q)?findHtml():aq.tab==='tier'?tierHtml():shelfHtml()}</div><div class="col dt">${detailHtml(aq.id)}</div></div></div>`}
  finally{[st.hero,st.owned,st.souvs,st.team,st.augs]=keep}}
function openShop(id){if(id&&aq.on&&id!==aq.id)aq.back.push(aq.id);aq.on=true;if(id)aq.id=id;else aq.back=[];$('#aqb').setAttribute('aria-pressed',true);render();const d=$('.dt');if(d)d.scrollTop=0;if(!id)scrollTo(0,0);else if(innerWidth<=900)$('.dt .card')?.scrollIntoView()}
function shutShop(){aq={on:false,q:'',tab:aq.tab,id:'',hero:'',back:[],all:aq.all};$('#aqb').setAttribute('aria-pressed',false);render();scrollTo(0,0)}
document.addEventListener('click',e=>{const b=e.target.closest('button');
  if(b?.id==='aqb')return aq.on?shutShop():openShop();
  if(b?.dataset.tab){if(aq.tab!==b.dataset.tab||aq.q){aq.q='';aq.tab=b.dataset.tab;render();scrollTo(0,0)}return}
  if(b?.dataset.back){aq.id=aq.back.pop();return render()}
  if(b?.dataset.all){aq.all=!aq.all;return render()}
  if(b?.dataset.w)return openShop(b.dataset.w);
  // any item picture in the guide opens that item here
  const m=!aq.on&&!b?.dataset.run&&e.target.tagName==='IMG'&&/\/?i_([\w]+)\.png/.exec(e.target.getAttribute('src')||'');if(m&&I[m[1]])openShop(m[1])});
document.addEventListener('change',e=>{if(e.target.id==='aqh'){aq.hero=e.target.value===st.hero?'':e.target.value;aq.id='';aq.back=[];render()}});
document.addEventListener('input',e=>{if(e.target.id==='aqs'){aq.q=e.target.value;render()}});
document.addEventListener('keydown',e=>{if(e.key!=='Escape'||!aq.on)return;if(aq.q){aq.q='';render()}else shutShop()});
