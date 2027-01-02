
/* ---------- settings, setup check and problem report ---------- */
const VER='1.2.0',RATED='2026-12-26',SETK='midway-live-settings';
let cfg={dmg:0,fun:0,aim:'',over:1,glow:1,letters:1,skill:1,hover:1,zoom:1,cb:0,voice:0},shopSeen=0;
const ratingMode=()=>cfg.fun?2:cfg.dmg;
function loadCfg(){
  try{
    const stored=JSON.parse(localStorage.getItem(SETK))||{};
    for(const [,rows] of SETS_UI)for(const [key,,options] of rows){
      // Spoken advice is opt-in for this window, even for older profiles.
      if(key!=='voice'&&options.some(([v])=>v===stored[key]))cfg[key]=stored[key]
    }
    if([0,1].includes(stored.dmg))cfg.dmg=stored.dmg;
    cfg.fun=Number(!cfg.dmg&&stored.fun===1);
    if(D.bosses.some(b=>b.n===stored.aim))cfg.aim=stored.aim;
    shopSeen=+localStorage.getItem('midway-live-shop')||0
  }catch{}
  applyCfg()
}
function applyCfg(){
  document.body.classList.toggle('cb',!!cfg.cb);
  $('.body').style.zoom=cfg.zoom;
  scheduleFit();modeBtn();
  const {voice,...preferences}=cfg;
  try{localStorage.setItem(SETK,JSON.stringify(preferences))}catch(e){}
}
// first row of the advice: what the overlay may do
const cfgRow=()=>['O',cfg.glow,cfg.cb].join('\t');
// groups of rows: key, name, choices, note. On and off is a switch, as in Windows
const OO=[[1,'On'],[0,'Off']],SETS_UI=[['On the game',[['over','Overlay',OO],['glow','Highlight',[[.55,'Soft'],[.78,'Medium'],[1,'Strong']]],['letters','Tier letters',OO],['skill','Skill to level up',OO],['hover','Card at the mouse',OO,'Point at something in the shop to see what it is worth to you.']]],
  ['This window',[['zoom','Size',[[.85,'Small'],[1,'Normal'],[1.2,'Large'],[1.45,'Huge']]],['cb','Colour-blind colours',OO]]],['Sound',[['voice','Spoken advice',[[0,'Off'],[.35,'Quiet'],[.7,'Normal'],[1,'Loud']],'Starts off every time. Choose a volume for this session.']]]];
const setRow=([k,n,o,d])=>`<div class="sr${o===OO?' sw':''}"><span id="l_${k}">${n}${d?`<small>${d}</small>`:''}</span>${o===OO?`<button class="swt" role="switch" aria-checked="${!!cfg[k]}" aria-labelledby="l_${k}" data-k="${k}" data-v="${cfg[k]?0:1}"></button>`:`<div class="seg" role="group" aria-labelledby="l_${k}">${o.map(([v,t])=>`<button data-k="${k}" data-v="${v}" aria-pressed="${cfg[k]===v}">${t}</button>`).join('')}</div>`}</div>`;
function checks(){const s=net.s,y=s?.sys||{},gsi=s&&s.gsiAge<30,ocr=s&&s.ocrAge<15,o=[];const A=(k,t,fix)=>o.push([k,t,k==='ok'?'':fix]);
  A(net.ok?'ok':'no',net.ok?'Local helper running':fileMode?'Offline guide':'Local helper disconnected','Close Dota 2 and open START.bat for live advice.');if(!net.ok)return o;
  A(y.cfg==='ok'?'ok':'no',y.cfg==='ok'?'Game feed configured':'Dota 2 setup incomplete','Install Dota through Steam, then start START.bat again. Without it only the screen is read.');
  A(gsi?'ok':y.option==='restart'?'no':'wait',gsi?'Game feed connected':'Waiting for the game feed',y.option==='restart'?'Close Dota, then start START.bat again. It opens Dota the right way.':'This starts when a match is running.');
  A(y.ocr==='ok'?'ok':y.ocr==='missing'?'no':'wait',y.ocr==='ok'?'Text recognition ready':'Checking text recognition','Open Windows Settings, Time & language, Language, add English (United States), then start again.');
  A(y.black?'no':ocr?'ok':'wait',ocr&&!y.black?'Game screen visible':'Waiting for the game screen',y.black?'In Dota, open Settings, Video and set Display Mode to Borderless Window.':y.dota?'Reading starts in a moment.':'Bring the Dota window to the front.');
  A(shopSeen?'ok':'wait',shopSeen?'Shop recognised':'Waiting for the first shop','Open a shop in a Midway of Madness run. Dota must be in English.');return o}
const checkHtml=()=>checks().map(([k,t,f])=>`<li class="ck ${k}"><b>${k==='ok'?'✓':k==='no'?'✕':'…'}</b><span>${esc(t)}${f?`<small>${esc(f)}</small>`:''}</span></li>`).join('');
const day=t=>new Date(t+'T12:00:00').toLocaleDateString('en-GB',{day:'numeric',month:'long',year:'numeric'});
function ageText(){const u=net.s?.sys?.game,ok=/^\d{4}-\d\d-\d\d$/.test(u||'');return`Base ratings from ${day(RATED)}.${D.results?.through?' Souvenir results through '+day(D.results.through)+'.':''}`+(ok?` Dota last updated ${day(u)}.${u>RATED?' Prices are read live, but ratings may be behind.':''}`:'')}
// no screen text, no names, no match number: only what the guide made of it
function report(log){const s=net.s||{},c=live.shop;return[`${document.title} ${VER}, ratings ${RATED}`,`Browser: ${(navigator.userAgent.match(/Edg?\/[\d.]+/)||['?'])[0]}`,`Helper: ${JSON.stringify(s.sys||{})}`,`Game feed ${s.gsiAge??'?'} s ago, screen ${s.ocrAge??'?'} s ago, picture ${s.ocr?s.ocr.w+'x'+s.ocr.h:'none'}`,`Settings: ${JSON.stringify(cfg)}`,`Hero ${st.hero}, stage ${D.rounds?.[st.round]?.n}, gold ${st.gold}, lives ${st.lives}, difficulty ${st.diff}, watching ${!!live.watch}`,`Items: ${st.owned.join(', ')}`,`Souvenirs: ${st.souvs.join(', ')}`,`Augments: ${st.augs.map(a=>a.k).join(', ')}`,`Shop: ${c?JSON.stringify({cols:c.cols?.map(x=>[x.id,x.total,x.parts?.map(p=>[p.id,p.price,p.owned?1:0,p.aug?.k||0])]),offers:c.offers?.map(f=>[f.k,f.price]),rr:c.rr,life:c.life}):'none'}`,'','Log:',log||'could not be read'].join('\n')}
let setOpen=false,ckHtml='';
function drawSet(setup=false){
  const e=$('#set');
  e.innerHTML=`<header><h2>Settings</h2><button id="shut" aria-label="Close settings" autofocus>${ico('x')}</button></header>
    ${demoMode?'<p class="sm">Demo changes last only in this window.</p>':''}
    ${SETS_UI.map(([n,l])=>`<h3>${n}</h3>${l.map(setRow).join('')}`).join('')}
    <h2>Overlay key</h2>${legend()}
    <h2 id="checkTitle" tabindex="-1">Setup check</h2><ul id="ck">${ckHtml=checkHtml()}</ul>
    <p class="sm">Midway Scout ${VER} · ${esc(ageText())}</p>
    <h2>Something wrong?</h2><p class="sm">Create a report to copy and share. It excludes player names and stays on this PC.</p>
    <button id="rep">Make a problem report</button><textarea id="rt" readonly hidden rows="10" aria-label="Problem report"></textarea>`;
  setOpen=true;
  $('#gear').setAttribute('aria-expanded','true');
  e.showModal();e.scrollTop=0;
  if(setup)$('#checkTitle').focus()
}
$('#set').addEventListener('close',()=>{
  setOpen=false;
  $('#gear').setAttribute('aria-expanded','false');
});
$('#set').addEventListener('click',e=>{
  if(e.target===$('#set')&&e.clientX<e.target.getBoundingClientRect().left)e.target.close()
});
function tickSet(){if(!setOpen)return;const h=checkHtml();if(h!==ckHtml&&$('#ck'))$('#ck').innerHTML=ckHtml=h}
document.addEventListener('click',async e=>{const b=e.target.closest('button');if(!b)return;
  if(b.dataset.m&&+b.dataset.m!==ratingMode()){
    cfg.dmg=Number(b.dataset.m==='1');
    cfg.fun=Number(b.dataset.m==='2');
    applyCfg();dmReset()
  }
  else if(b.id==='gear'||b.hasAttribute('data-setup'))drawSet(b.hasAttribute('data-setup'));
  else if(b.id==='shut')$('#set').close();
  else if(b.dataset.k){const v=cfg[b.dataset.k]=+b.dataset.v;applyCfg();if(b.className==='swt'){b.setAttribute('aria-checked',!!v);b.dataset.v=v?0:1}else b.parentNode.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',x===b))}
  else if(b.id==='rep'){let l=demoMode?'Demo run':fileMode?'Offline guide':'';if(!l)try{const r=await fetch('log');if(r.ok)l=await r.text()}catch(x){}if(!b.isConnected||!$('#set').open)return;const t=$('#rt');t.hidden=false;t.value=report(l);t.select();try{await navigator.clipboard.writeText(t.value);b.textContent='Copied. Press again to refresh'}catch(x){b.textContent='Select the text and copy it'}}});
