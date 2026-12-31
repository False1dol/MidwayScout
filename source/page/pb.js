/* ---------- souvenir playbook: how to make each souvenir work ---------- */
// D.pb.s per souvenir: [kind C build around / S on the side / W needs its setup / T team, evidence yes / mid / no, players who had it, their damage against the usual in percent,
// why it breaks, how to play it, best heroes (general ones), items, augments best first, partners [souvenir, why], watch out, damage with 0 / 1 / 2-3 / 4+ of its augments, best [hero, million]].
// eng groups that feed each other, clash pairs that work against each other, trio one plan per hero. Texts are ideas checked against recorded runs, no build was tried in a game.
// It is advice to read. Ratings only follow it for the souvenir you chose under Build around.
const PBK={C:'Build around it',S:'Strong on the side',W:'Needs its setup',T:'For the team'},PBE={yes:'Runs back it',mid:'Runs are split',no:'Theory so far'};
let pb={on:false,id:'',hero:'',q:'',live:null};
const pbOf=id=>S[id]&&D.pb?.s[id]||null,pbSg=n=>n>0?`+${n}%`:n<0?`−${-n}%`:'0%';
const pbNum=r=>r[3]?`${r[2]} players dealt ${Math.abs(r[3])}% ${r[3]>0?'more':'less'} damage than usual`:`${r[2]} players dealt the usual damage`;
const pbEv=r=>`<span class="pbe ${r[1]}" title="${tip(PBE[r[1]],[pbNum(r)+'.','The build itself has not been tried in a game.'])}">${PBE[r[1]]}</span>`;
// runs back some only with many of their own augments: then that is the number to show
const pbDmg=r=>r[1]==='yes'&&r[3]<8&&r[11][3]>0?`${pbSg(r[11][3])} damage with four or more of its own augments`:`${pbSg(r[3])} damage`;
const pbLink=(a,b)=>(pbOf(a)?.[9].find(x=>x[0]===b)||pbOf(b)?.[9].find(x=>x[0]===a))?.[1]||'';
const pbClash=(a,b)=>D.pb?.clash.find(c=>c.includes(a)&&c.includes(b))?.[2]||'';
const pbEng=(a,b)=>D.pb?.eng.find(e=>e[3].includes(a)&&e[3].includes(b))||null;
const pbCap=t=>t?t[0].toUpperCase()+t.slice(1)+(/[.!?]$/.test(t)?'':'.'):'';
const pbPool=h=>[...new Set([...h.so,...h.fx])].filter(x=>pbOf(x));
// what the choice under Build around takes from the playbook
function pbFocusItems(){const f=bdFocus();return f?.id?pbOf(f.id)?.[7]||[]:[]}
function pbAugW(a){const f=bdFocus(),l=f?.id&&pbOf(f.id)?.[8];if(!l)return 0;const i=l.findIndex(k=>{const b=aug(k);return b.n===a.n&&b.ab===a.ab&&b.souv===a.souv});return i<0?0:1-i*.1}
function pbSouvV(id){const f=bdFocus();if(!f?.id||f.id===id)return 0;return pbClash(f.id,id)?-7:pbLink(f.id,id)?4:0}
// pictures of the build
function pbBuild(id,h,held){const r=pbOf(id),P=pool(h);let it=r[7].filter(x=>P.includes(x));if(!it.length)it=r[7];const own=held?st.owned:[];return`<h3 class="rh">Items</h3><div class="row">${it.map(x=>small(x,{has:own.includes(x)})).join('')}</div>
  <h3 class="rh">Augments, best first</h3><div class="ro6">${r[8].map(k=>{const a=aug(k),q=k.split(':'),n=held?st.augs.filter(x=>x.k===k).length:0;return`<div title="${tip(a.n)}"><span class="sk1">${a.souv?vP(a.souv):img('a_'+q[1]+'_'+q[2],a.ab)}${n?`<b>${n}</b>`:''}</span><span>${esc(a.l[0][0].replace(/ reduction$/,''))}<small>${esc(a.souv?'its own':a.ab)}</small></span></div>`}).join('')}</div>`}
function pbPartners(id,h){const P=pbPool(h),l=pbOf(id)[9].filter(x=>P.includes(x[0]));return l.length?`<h3 class="rh">Goes well with</h3>${l.map(([s,t])=>`<div class="set">${svP(s,{has:st.souvs.includes(s)})}<p class="sm"><b>${esc(S[s].n)}</b><br>${esc(pbCap(t))}</p></div>`).join('')}`:''}
// measured on this hero: do its own augments pay, or are they better spent on skills
function pbRoad(id){const r=svRow(id,hero())?svRoad(id):null;if(!r)return'';if(r.late)return'There is no time left to collect four of its own augments. Take one or two if they come.';if(r.v===2)return`You have ${r.n} of 4 of its own augments. ${svSrc(r)}: with four about ${dmPct(r.all)} damage, ${dmPct(r.boss)} in boss rounds.`;return r.g<=-3?'On this hero, augments on your best skills gave more damage than its own.':''}
// ---- while playing: the souvenirs you hold
function pbMain(){const a=st.souvs.filter(pbOf),c=a.filter(x=>x!==st.sg),l=c.length&&!a.includes(pb.live)?c:a;if(pb.live&&l.includes(pb.live))return pb.live;const f=bdFocus()?.id||svBest()?.s||cmBest()?.id;if(l.includes(f))return f;const e={yes:2,mid:1,no:0},k={C:2,S:1,W:1,T:0};return l.slice().sort((a,b)=>e[pbOf(b)[1]]*2+k[pbOf(b)[0]]-e[pbOf(a)[1]]*2-k[pbOf(a)[0]])[0]||''}
function pbTogether(l){const o=[];l.forEach((a,i)=>l.slice(i+1).forEach(b=>{const c=pbClash(a,b),k=!c&&pbLink(a,b),g=!c&&!k&&pbEng(a,b);if(c||k||g)o.push({a,b,c,o:c?0:k?1:2,t:c||pbCap(k)||`Both belong to "${g[0]}", so the same items help both.`})}));
  return o.sort((x,y)=>x.o-y.o).slice(0,3).map(x=>`<div class="set">${svP(x.a,{has:1})}<i>${x.c?'×':'+'}</i>${svP(x.b,{has:1})}<p class="sm${x.c?' bad':''}">${esc(x.t)}</p></div>`).join('')}
function pbHtml(){if(!D.pb||!live.on&&!live.shop&&!live.choice)return'';const l=st.souvs.filter(pbOf),m=pbMain();if(!m)return'';const r=pbOf(m),f=mine().f==='s:'+m,road=pbRoad(m),both=pbTogether(l);
  return card(l.length>1?'How to play your souvenirs':'How to play your souvenir',`${l.length>1?`<div class="pbt" role="group" aria-label="Souvenir">${l.map(s=>`<button data-pbl="${s}" aria-pressed="${s===m}" title="${tip(S[s].n)}">${vP(s)}</button>`).join('')}</div>`:''}
  <div class="cmh">${vP(m)}<div><p class="cmn">${esc(S[m].n)}</p>${pbEv(r)}<span class="sm"> ${pbDmg(r)}</span></div></div>${m===st.sg?`<p class="sm">Assumed from your mouse, not seen on the screen yet. <button class="lkb" data-nosv="${m}">Not mine</button></p>`:''}<p class="cmw">${esc(r[5])}</p><p class="sm">Watch out: ${esc(r[10])}</p>${pwHtml()||pbBuild(m,hero(),true)}${road?`<p class="sm" style="margin-top:10px">${esc(road)}</p>`:''}
  ${f||!svRoad(m)?.late?`<button class="fcx" data-bf="s:${m}" aria-pressed="${f}">${f?'Building around it. Click to stop':'Build around it'}</button>`:''}${both?`<h3 class="rh">Together</h3>${both}`:''}`,'pb')}
// ---- a souvenir choice: what each one on offer could do
function pbOffer(){if(!D.pb||adv.mode!=='choice'||!live.choice?.souv)return'';const l=(adv.why_||[]).filter(e=>e.id&&pbOf(e.id));if(!l.length)return'';
  return card('What they could do',l.map(e=>{const r=pbOf(e.id),w=st.souvs.filter(s=>s!==e.id).map(s=>pbClash(s,e.id)?[0,s,pbClash(s,e.id)]:pbLink(s,e.id)?[1,s,pbCap(pbLink(s,e.id))]:null).filter(Boolean).sort((a,b)=>a[0]-b[0])[0];
    return`<div class="set pbo">${svP(e.id)}<div><p><b>${esc(S[e.id].n)}</b> ${pbEv(r)}</p><p>${esc(r[4])}</p>${w?`<p class="sm${w[0]?'':' bad'}">${w[0]?'With':'Against'} your ${esc(S[w[1]].n)}: ${esc(w[2])}</p>`:''}</div></div>`}).join(''),'pbs')}
// ---- the whole playbook
function pbRow(id,h){const r=pbOf(id),open=pb.id===id,d=r[11].map((v,i)=>v==null?'':`${['none','one','two to three','four or more'][i]} ${pbSg(v)}`).filter(Boolean);
  return`<div class="rn1${open?' open':''}"><button class="pbh" data-pb="${id}" aria-expanded="${open}">${vP(id)}<span><b>${esc(S[id].n)}${arw(lvN(r[3],4,12),pbDmg(r))}</b><small>${PBK[r[0]]}${st.souvs.includes(id)?', you hold it':''}</small></span><span class="pbw">${esc(r[4])}</span></button>${open?`<div class="rnb"><p class="cmw">${esc(r[5])}</p><p class="sm">Watch out: ${esc(r[10])}</p>${pbBuild(id,h,h.id===st.hero)}${pbPartners(id,h)}
    ${!S[id].h&&r[6].length?`<h3 class="rh">Best heroes</h3><div class="row">${r[6].map(x=>`<span class="al" title="${esc(H[x].n)}">${img('h_'+x,H[x].n)}</span>`).join('')}</div>`:''}<h3 class="rh">What runs show</h3><p class="sm">${pbNum(r)}. Best: ${r[12][1]} million by ${esc(H[r[12][0]]?.n||'')}.${d.length>1?` Damage by number of its own augments: ${d.join(', ')}.`:''}</p><h3 class="rh">What it does</h3><p class="sm">${esc(S[id].d)}</p></div>`:''}</div>`}
function pbookHtml(){const h=H[pb.hero]||hero(),P=pbPool(h),q=pb.q.trim().toLowerCase(),t=D.pb.trio[h.id],l=P.filter(x=>!q||[S[x].n,S[x].d,...pbOf(x).slice(4,6)].join(' ').toLowerCase().includes(q)).sort((a,b)=>pbOf(b)[3]-pbOf(a)[3]);
  const sec=(k,n)=>{const x=l.filter(y=>pbOf(y)[1]===k);return x.length?`<h2 class="pbg">${n}</h2>${x.map(y=>pbRow(y,h)).join('')}`:''};
  return`<div class="rns1"><div class="bh pbb">${img('h_'+h.id,h.n)}<select id="pbh" aria-label="Hero">${Object.keys(H).sort((a,b)=>H[a].n<H[b].n?-1:1).map(x=>`<option value="${x}"${x===h.id?' selected':''}>${esc(H[x].n)}</option>`).join('')}</select><input id="pbq" type="search" placeholder="Find a souvenir" aria-label="Find a souvenir" autocomplete="off" spellcheck="false" value="${esc(pb.q)}"></div>
  ${t&&!q?card(`Three that go together on ${esc(h.n)}`,`<div class="set">${t[0].map(s=>svP(s,{has:h.id===st.hero&&st.souvs.includes(s)})).join('<i>+</i>')}<p class="sm">${esc(t[1])} ${t[3]==null?`Theory: ${t[2]?`only ${t[2]} ${t[2]===1?'player':'players'}`:'no player'} held two of them.`:`${t[2]} players held two or more of them: ${pbSg(t[3])} damage.`}</p></div>`):''}
  ${card('',l.length?sec('yes','Runs back it')+sec('mid','Runs are split')+sec('no','Theory so far'):'<p class="sm">No souvenir of this hero fits.</p>','pbl')}
  <p class="sm">Theory means players who had it dealt at least 10% less damage than usual. None of these builds has been tried in a game yet. Runs up to Puppet King.</p></div>`}
function pbOpen(on){pb.on=on;$('#pbb').setAttribute('aria-pressed',on);if(on){if(aq.on)shutShop();if(rn.on)runsOpen(false)}else{pb.hero='';pb.q='';pb.id=''}drawn='';render();scrollTo(0,0)}
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.id==='pbb')return pbOpen(!pb.on);if((b.id==='aqb'||b.id==='rnb')&&pb.on)return pbOpen(false);
  if(b.dataset.pb){pb.id=pb.id===b.dataset.pb?'':b.dataset.pb;render()}else if(b.dataset.nosv){dropGuess();saveRun();dmReset()}else if(b.dataset.pbl){pb.live=b.dataset.pbl;render()}});
document.addEventListener('change',e=>{if(e.target.id==='pbh'){pb.hero=e.target.value;pb.id='';render()}});
document.addEventListener('input',e=>{if(e.target.id==='pbq'){pb.q=e.target.value;render()}});
document.addEventListener('keydown',e=>{if(e.key!=='Escape'||!pb.on)return;if(pb.q){pb.q='';render()}else pbOpen(false)});
