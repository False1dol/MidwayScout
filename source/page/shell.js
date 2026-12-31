/* Navigation, the waiting room and the connection to the current run. */
const glyph=code=>`<span class="glyph" aria-hidden="true">&#x${code};</span>`;
const panelIcons={plan:'E8FD',eng1:'E8D7',lk:'E721',also:'E719',opt:'E8B1',bs:'E7BA',tm:'E716',fcp:'E9D9'};
const panelIcon=k=>panelIcons[k]?glyph(panelIcons[k]):'';
const pageNames={lvb:'Live',blb:'Build',aqb:'Items',pbb:'Souvenirs',rnb:'Your runs'};
let page='lvb',drawn='',barD='',momentKey='',touched=0,previewHero='';
const browsingHero=()=>H[previewHero]||hero();
const heroSelect=h=>`<label class="hero-pick">${img('h_'+h.id,h.n)}
  <select id="browseHero" aria-label="Choose a hero">${Object.values(H).sort((a,b)=>a.n.localeCompare(b.n)).map(x=>`<option value="${x.id}"${h===x?' selected':''}>${esc(x.n)}</option>`).join('')}</select></label>`;
const guideLink=`<a class="action secondary" href="guide.html" target="_blank" rel="noopener">${glyph('E736')}Field guide</a>`;

function startDemo(){
  const toolbar=$('#preview');
  const id=new URLSearchParams(location.search).get('demo');
  toolbar.hidden=false;
  toolbar.innerHTML=`<label for="moment">Demo run</label>
    <select id="moment">${SCENES.map(s=>`<option value="${s.id}">${s.n}</option>`).join('')}</select>
    <button class="inline" id="exitDemo">Exit demo ${ico('x')}</button>`;
  const select=$('#moment');
  select.value=SCENES.some(s=>s.id===id)?id:'shop';
  net.ok=true;
  const show=()=>{scene(select.value);goLive()};
  select.addEventListener('change',show);
  $('#exitDemo').onclick=()=>{
    if(fileMode||location.port!=='41873')location.replace(location.pathname);
    else window.close();
  };
  show();
}

function partners(){
  if(!D.pair)return'';
  const h=browsingHero();
  const list=Object.values(H).filter(x=>x!==h).map(x=>({h:x,fit:pairFit(h.id,x.id)}))
    .sort((a,b)=>b.fit-a.fit||strength(b.h.id)-strength(a.h.id)).slice(0,6);
  return `<section class="pairings card">
    <div class="pair-head"><h2>${glyph('E716')}Hero pairings</h2>${heroSelect(h)}</div>
    <div class="pairs">${list.map(({h:x,fit})=>`<button data-partner="${x.id}" title="View ${esc(x.n)}’s build">
      <span class="portrait">${img('h_'+x.id,'')}
      <small>${arw(lvN(fit,.4,1.6))}${fit>0?'+':''}${fit.toFixed(1)} pts</small></span><span>${esc(x.n)}</span></button>`).join('')}</div>
    <p class="sm">Estimated change in win rate when paired with ${esc(h.n)}.</p>
  </section>`
}
function setupSummary(){
  const rows=checks();
  const labels=['Local helper','Dota 2 setup','Game feed','Text recognition','Game screen','First shop'];
  const states={ok:'Ready',wait:'Waiting',no:'Check setup'};
  const body=fileMode&&!demoMode?`<p class="sm">Open <b>START.bat</b> with Dota closed to connect the overlay. Use English and Borderless Window in Dota 2.</p>`:
    `<ul>${[0,2,3,4,5].filter(i=>rows[i]).map(i=>{
      const [state,title,fix]=rows[i];
      return `<li title="${tip(title,[fix])}">${labels[i]}<span class="${state}">${glyph(state==='ok'?'E73E':state==='wait'?'E823':'E7BA')}${states[state]}</span></li>`
    }).join('')}</ul>`;
  return `<section class="card setup"><h2>${glyph('E9D9')}Setup check<button class="inline" data-setup>Details ${glyph('E76C')}</button></h2>${body}</section>`
}

function lobby(on,issues){
  const offline=fileMode&&!demoMode;
  const problem=issues.find(([level])=>level==='bad'||net.s?.sys?.cfg==='no');
  let heading='Waiting for Dota 2',msg='Start a Midway of Madness run to get live shop picks, build advice and boss tips.';
  if(offline){heading='Midway of Madness';msg='Try a sample run to see shop picks, plan a build and prepare for boss fights.'}
  else if(problem){heading=net.ok?'Check your setup':'Helper disconnected';msg=problem[1]}
  else if(on){heading='Select a hero';msg='Select a hero in Dota 2 or pick a portrait here to follow their run.'}
  else if(net.s?.gsiAge<30){heading='Waiting for a run';msg='Dota 2 is connected. Start Midway of Madness to see live advice.'}
  const demo=demoMode?'':`<a class="action" href="?demo=shop"${offline||!net.ok?'':' target="_blank" rel="noopener"'}>${glyph('E768')}Try a demo</a>`;
  const last=recapHtml();
  return `<div class="lobby">
    <section class="welcome"><div class="eyebrow">${offline?'Dota 2 · Offline guide':'Midway of Madness'}</div>
      <h1>${esc(heading)}</h1><p>${esc(msg)}</p>${on?whoHtml():''}
      <div class="actions">${problem?`<button class="action" data-setup>${glyph('E713')}Check setup</button>`:demo}${problem?demo:''}${guideLink}</div>
    </section>
    ${last?`<div class="grid"><div class="col">${last}</div><div class="col">${picksHtml()}</div></div>`:partners()}
    <div class="help-grid">${setupSummary()}<section class="card"><h2>${glyph('E7B3')}Overlay key</h2>${legend()}</section></div>
    <footer>${esc(ageText())}</footer>
  </div>`
}

// A build page between runs must not write choices into the last or next match.
function heroGuide(){
  const h=browsingHero();
  const order=h.sk?.s?.split('').slice(0,9).map((v,i)=>{
    const j=abIdx(h.sk.n[+v-1],h),n=h.ab[j]?.n;
    return j<0?'':`<span title="${tip(n,['Level '+(i+1)])}">${img('a_'+h.id+'_'+j,n)}${i+1}</span>`
  }).join('')||'';
  const score=rated(h);
  const items=pool(h).filter(x=>I[x].p&&score[x]!=null).sort((a,b)=>score[b]-score[a]).slice(0,6);
  return `<div class="grid scout">
    <div class="col"><section class="card">
      <div class="pair-head"><h2>Hero guide</h2>${heroSelect(h)}</div>
      <h1>${esc(h.n)}</h1><p>${esc(h.plan)}</p>
      <h3>Start with</h3><p>${esc(h.start)}</p><h3>Watch out for</h3><p>${esc(h.watch)}</p>
      ${order?`<h3>First levels</h3><div class="levels">${order}</div>`:''}</section>
      <div class="card"><h2>Plan a run</h2><p class="sm">Use the field guide to compare offers before a game. During a run, you can set your play style or build around a skill or souvenir here.</p>
        <div class="actions">${guideLink}</div></div>
    </div>
    <section class="card targets"><h2>Items to aim for</h2>
    ${items.map(id=>`<button data-w="${id}">${iP(id)}<b>${esc(I[id].n)}</b><span class="pr">${coin}${fmt(cost(id))}</span></button>`).join('')}
    <button class="inline" data-page="pbb">Browse souvenirs ${glyph('E76C')}</button></section>
  </div>`
}

function showPage(next){
  if(!pageNames[next]||!D.rounds)return;
  if(page!==next){
    if(page==='aqb')Object.assign(aq,{id:'',hero:'',back:[],q:''});
    if(page==='pbb')Object.assign(pb,{id:'',hero:'',q:''});
    page=next;
    if(!live.on&&!live.shop&&!live.choice){
      if(next==='aqb')aq.hero=previewHero;
      if(next==='pbb')pb.hero=previewHero;
    }
    render()
  }
  scrollTo(0,0)
}
function goLive(){showPage('lvb')}
for(const event of ['pointerdown','keydown','wheel','input'])document.addEventListener(event,()=>touched=now(),{capture:true,passive:true});
document.addEventListener('click',e=>{
  const b=e.target.closest('button');
  if(!b)return;
  if(b.id==='moreRun'){expanded=!expanded;fitLive();if(expanded)b.scrollIntoView({block:'end'});else scrollTo(0,0)}
  else if(b.dataset.partner){previewHero=b.dataset.partner;showPage('blb')}
  else if(b.dataset.page||b.closest('#rail'))showPage(b.dataset.page||b.id)
});
document.addEventListener('change',e=>{
  if(e.target.id==='browseHero'){previewHero=e.target.value;render()}
});
document.addEventListener('keydown',e=>{
  if(e.key!=='Escape'||setOpen||e.defaultPrevented)return;
  if(page==='aqb'&&aq.q){e.preventDefault();aq.q='';render()}
  else if(page==='pbb'&&pb.q){e.preventDefault();pb.q='';render()}
  else if(page!=='lvb'){goLive();$('#lvb').focus()}
});

// Only replace changed markup. Keep keyboard focus and the entire text selection
// when a new reading (or an expanding row) changes the current view.
function updateMain(html){
  if(html===drawn)return;
  const M=$('#main'),active=document.activeElement,top=scrollY;
  const detailTop=$('.dt')?.scrollTop;
  const key=e=>e.id||JSON.stringify(e.dataset);
  const controls=()=>[...M.querySelectorAll('button,input,select,summary,[data-item]')];
  const matching=()=>controls().filter(e=>key(e)===key(active));
  const index=M.contains(active)?matching().indexOf(active):-1;
  const selection=active.selectionStart!=null?[active.selectionStart,active.selectionEnd]:null;
  drawn=html;
  M.innerHTML=html;
  for(const el of M.querySelectorAll('img[data-item]')){
    if(el.closest('button'))continue;
    el.setAttribute('role','button');
    el.setAttribute('aria-label','View '+el.alt);
    el.tabIndex=0;
  }
  if(index>=0){
    const el=matching()[index];
    el?.focus({preventScroll:true});
    if(selection)el?.setSelectionRange?.(...selection)
  }
  if(detailTop&&$('.dt'))$('.dt').scrollTop=detailTop;
  fitLive();
  scrollTo(0,top)
}

// Use real dimensions after fonts and images load. Reserve the last row for a
// disclosure instead of silently dropping advice or shrinking type.
let expanded=false,layoutFrame=0;
function fitLive(){
  const root=$('.live');
  if(!root)return;
  const button=$('#moreRun'),panels=['.extras','.foot','.also','.two'].map(q=>root.querySelector(':scope > '+q)).filter(Boolean);
  for(const el of panels)el.hidden=false;
  button.hidden=true;
  button.removeAttribute('title');
  if(root.offsetWidth<=755)return;
  const fits=()=>root.getBoundingClientRect().bottom+scrollY+16<=innerHeight;
  if(fits())return;
  button.hidden=false;
  button.setAttribute('aria-expanded',expanded);
  if(expanded){button.innerHTML='Show less '+glyph('E70E');return}
  button.innerHTML=`More run details ${glyph('E70D')}`;
  const hidden=[];
  for(const el of panels){
    el.hidden=true;hidden.push(el);
    if(fits())break
  }
  // A shorter panel may fit after a taller one has been folded.
  for(const el of hidden){
    el.hidden=false;
    if(!fits())el.hidden=true
  }
  const names=hidden.filter(el=>el.hidden).flatMap(el=>[...el.querySelectorAll('h2')].map(h=>[...h.childNodes].find(n=>n.nodeType===3)?.textContent)).filter(Boolean);
  button.title=names.join(', ')
}
function scheduleFit(){
  cancelAnimationFrame(layoutFrame);
  layoutFrame=requestAnimationFrame(fitLive)
}
addEventListener('resize',scheduleFit);
document.addEventListener('load',e=>{if(e.target.tagName==='IMG'&&e.target.closest?.('.live'))scheduleFit()},true);


function render(){
  if(!hero()||!D.rounds)return;
  const on=!!(live.on||live.shop||live.choice);
  const known=on&&(!live.screen||live.known);
  const post=known&&/POST_GAME/.test(live.phase);
  const moment=known&&!post?(live.shop?'s'+st.round:live.choice?'c'+live.choice.who+st.round:live.boss?'b'+live.boss.n:''):'';
  const fresh=moment&&moment!==momentKey;
  momentKey=moment;
  if(fresh&&now()-touched>20000&&!setOpen){
    expanded=false;
    if(page!=='lvb')return goLive();
    scrollTo(0,0)
  }
  const issues=status().filter(([level])=>level!=='good');
  const alerts=issues.map(([c,t])=>`<p class="${c} st">${esc(t)}</p>`).join('');
  const state=demoMode?'Demo':fileMode?'Offline':!net.ok?'Disconnected':post?'Run ended':known?live.watch?'Watching':'In game':net.s?.gsiAge<30?'Connected':'Standby';
  const signal=$('#signal');
  if(signal.textContent!==state)signal.textContent=state;
  signal.className=!net.ok&&!fileMode?'bad':known||net.s?.gsiAge<30?'ok':'idle';
  const bar=$('#bar');
  bar.hidden=!known&&page==='lvb';
  bar.querySelector('.rateby').hidden=page==='rnb'||(post&&page==='lvb');
  const bh=known?barHtml():`<h1>${pageNames[page]}</h1>`;
  if(barD!==bh){$('#hd').innerHTML=barD=bh}
  for(const b of document.querySelectorAll('#rail button'))b.setAttribute('aria-pressed',b.id===page);
  $('#main').setAttribute('aria-label',pageNames[page]);
  fcAsk();
  let html;
  if(page==='aqb')html=bazaarHtml();
  else if(page==='rnb')html=runsHtml();
  else if(page==='pbb')html=pbookHtml();
  else if(page==='blb')html=known?alerts+buildHtml(hero(),D.rounds[st.round]):heroGuide();
  else if(!known)html=lobby(on,issues);
  else if(post)html=alerts+`<div class="grid"><div class="col">${recapHtml()||card('Run complete','<p>Check Runs for your saved builds.</p>')}</div><div class="col">${picksHtml()}</div></div>`;
  else html=alerts+liveHtml(true);
  updateMain(html)
}
