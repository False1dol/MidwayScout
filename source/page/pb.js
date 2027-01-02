/* ---------- souvenir playbook: how to make each souvenir work ---------- */
// D.pb.s per souvenir: [kind C build around / S on the side / W needs its setup / T team, evidence yes / mid / no, players who had it, their damage against the usual in percent,
// why it breaks, how to play it, best heroes (general ones), items, augments best first, partners [souvenir, why], watch out, damage with 0 / 1 / 2-3 / 4+ of its augments, best [hero, million]].
// The playbook explains mechanics. D.builds supplies actual individual wins.
// Shared ratings use the playbook for each held souvenir, with extra weight for a manual focus.
const PBK={C:'Build around it',S:'Strong on the side',W:'Needs its setup',T:'For the team'},PBE={yes:'High damage potential',mid:'Mixed damage',no:'Lower average damage'};
let pb={id:'',hero:'',q:'',live:null};
const pbSg=n=>n>0?`+${n}%`:n<0?`−${-n}%`:'0%';
const pbNum=r=>r[3]?`${r[2]} players dealt ${Math.abs(r[3])}% ${r[3]>0?'more':'less'} damage than usual`:`${r[2]} players dealt the usual damage`;
const pbEv=r=>`<span class="pbe ${r[1]}" title="${tip(PBE[r[1]],[pbNum(r)+'.','These results cover the souvenir across builds.'])}">${PBE[r[1]]}</span>`;
// runs back some only with many of their own augments: then that is the number to show
const pbDmg=r=>r[1]==='yes'&&r[3]<8&&r[11][3]>0?`${pbSg(r[11][3])} damage with four or more of its own augments`:`${pbSg(r[3])} damage`;
// what the choice under Build around takes from the playbook
function pbFocusItems(){const f=bdFocus();return f?.id?pbOf(f.id)?.[7]||[]:[]}
function pbAugW(a){const f=bdFocus(),l=f?.id&&pbOf(f.id)?.[8];if(!l)return 0;const i=l.findIndex(k=>{const b=aug(k);return b.n===a.n&&b.ab===a.ab&&b.souv===a.souv});return i<0?0:1-i*.1}
function pbSouvV(id){const f=bdFocus();if(!f?.id||f.id===id)return 0;return pbClash(f.id,id)?-7:pbLink(f.id,id)?4:0}
// pictures of the build
function pbBuild(id,h,held){const r=pbOf(id),P=pool(h);const items=id==='shopkeepers_favor'?[]:r[7];
  let it=items.filter(x=>P.includes(x));if(!it.length)it=items.filter(x=>PWL.has(x));
  const own=held?st.owned:[];
  return`${it.length?`<h3 class="rh">Items</h3><div class="row">${it.map(x=>small(x,{has:own.includes(x)})).join('')}</div>`:''}
  <h3 class="rh">Augments, best first</h3><div class="ro6">${r[8].map(k=>{const a=aug(k),q=k.split(':'),n=held?st.augs.filter(x=>x.k===k).length:0;return`<div title="${tip(a.n)}"><span class="sk1">${a.souv?vP(a.souv):img('a_'+q[1]+'_'+q[2],a.ab)}${n?`<b>${n}</b>`:''}</span><span>${esc(a.l[0][0].replace(/ reduction$/,''))}<small>${esc(a.souv?'its own':a.ab)}</small></span></div>`}).join('')}</div>`}
function pbPartners(id,h){const P=pbPool(h),l=pbOf(id)[9].filter(([s])=>P.includes(s)&&!pbClash(id,s)&&(h.id!==st.hero||comboFits(s)));return l.length?`<h3 class="rh">Goes well with</h3>${l.map(([s,t])=>`<div class="set">${svP(s,{has:st.souvs.includes(s)})}<p class="sm"><b>${esc(S[s].n)}</b><br>${esc(pbCap(t))}</p></div>`).join('')}`:''}
// measured on this hero: do its own augments pay, or are they better spent on skills
function pbRoad(id){const r=svRow(id,hero())?svRoad(id):null;if(!r)return'';if(r.late)return'There is no time left to collect four of its own augments. Take one or two if they come.';if(r.v===2)return`You have ${r.n} of 4 of its own augments. ${svSrc(r)}: with four about ${dmPct(r.all)} damage, ${dmPct(r.boss)} in boss rounds.`;return r.g<=-3?'On this hero, augments on your best skills gave more damage than its own.':''}
// ---- while playing: the souvenirs you hold
function pbMain(){const a=st.souvs.filter(pbOf),c=a.filter(x=>x!==st.sg),l=c.length&&!a.includes(pb.live)?c:a;if(pb.live&&l.includes(pb.live))return pb.live;const f=funPlan()?.id||bdFocus()?.id||svBest()?.s||cmBest()?.id;if(l.includes(f))return f;const e={yes:2,mid:1,no:0},k={C:2,S:1,W:1,T:0};return l.slice().sort((a,b)=>e[pbOf(b)[1]]*2+k[pbOf(b)[0]]-e[pbOf(a)[1]]*2-k[pbOf(a)[0]])[0]||''}
function pbTogether(l){
  const matches=[];
  for(const [i,a] of l.entries())for(const b of l.slice(i+1)){
    const p=pair(a,b);
    if(p.v)matches.push({a,b,...p})
  }
  return matches.sort((x,y)=>(y.v<0)-(x.v<0)||y.v-x.v).map(x=>
    `<div class="set">${svP(x.a,{has:1})}<i>${x.v<0?'&times;':'+'}</i>${svP(x.b,{has:1})}<p class="sm${x.v<0?' bad':''}">${esc(x.t)}</p></div>`).join('')
}

// The three highlighted pieces come from one win. Show the entire known
// loadout separately, so one player's exact item list isn't a shopping list.
function publicBuildHtml(){
  if(cfg.dmg||cfg.fun||!comboHeld().length||!live.on&&!live.shop&&!live.choice)return '';
  const {options,active,automatic,selected}=examples(),choice=exampleGoal();
  if(!options.length)return card('Public builds','<p class="sm">No standout win matched this hero and souvenir. Your plan uses the available combinations and game mechanics.</p>');
  const opt=(id,t)=>`<option value="${esc(id)}" ${choice===id?'selected':''}>${esc(t)}</option>`;
  const picker=`<select id="public-build" aria-label="Public build to follow">
    ${opt('auto','Auto · '+(automatic?exampleRoles[automatic.x.r]+' with '+S[automatic.s].n:'No repeated match'))}
    ${options.map(p=>opt(p.id,exampleRoles[p.x.r]+' · '+S[p.s].n+' + '+I[p.item].n+(p.blocked?' (unavailable)':p.auto?'':' (example)'))).join('')}
    ${opt('off','Off · Standard ratings')}</select>`;
  const show=selected||active||options[0];
  const {s,x,item,skill,owned,copies,gate,blocked}=show;
  const progress='Have '+copies+' · Example had '+x.a[x.k];
  const detail=blocked||(!active?'Example only. Auto needs a repeated result and a build you can reach.':
    selected&&!selected.auto?'Following your choice. Evidence for this combination is limited or mixed.':'');
  const line=(pic,title,note,done)=>`<div class="run-piece ${done?'has':''}">${pic}<div><b>${esc(title)}</b><small>${esc(note)}</small></div></div>`;
  const body=choice==='off'?'<p class="sm">Public builds are off for this hero. Souvenir interactions still count.</p>':
    `<div class="run-stat"><b>${esc(exampleRoles[x.r])} · ${esc(exampleDifficulty(x))}</b><p class="sm">${esc(exampleStat(show))}</p></div>
    ${detail?`<p class="sm run-flag">${esc(detail)}</p>`:''}
    <div class="run-core">
    ${line(vP(s),S[s].n,s===st.sg?'Unconfirmed':'Your souvenir',s!==st.sg)}
    ${line(augPic(x.k),skill.n,gate?'Requires '+I[gate].n+' first':progress,copies>=x.a[x.k])}
    ${line(iP(item),I[item].n,owned?'Owned':fmt(need(item,st.owned).cost)+' gold to finish',owned)}
    </div>
    <p class="sm">${esc(exampleRepeat(show))} ${esc(exampleCheck(show))}</p>
    <details><summary>See the winning build</summary>
    ${publicLoadout(x,true)}
    <p class="sm run-foot">Only the three highlighted pieces were checked together. One copy of the upgrade counts. The rest shows what this player had at the finish.</p></details>`;
  return card('Public builds',picker+body,'run-build')
}
document.addEventListener('change',e=>{
  if(e.target.id==='public-build')bdSet({route:e.target.value})
});
function publicLoadout(x,liveRun){
  return `<p class="sm">This player held ${esc(x.s.map(s=>S[s].n).join(', '))}.</p>
    <div class="row">${x.i.map(i=>small(i,{has:liveRun&&exampleOwn(i)})).join('')}</div>
    <h3 class="rh">Recorded upgrades</h3>
    ${exampleAugs(x).map(([k,n])=>`<p class="sm"><b>${n}×</b> ${esc(aug(k).n)}</p>`).join('')}`
}
function publicLibrary(id,h){
  const paths=D.builds?.h?.[h.id]?.[id];
  if(!paths)return '<p class="sm">No standout public example for this hero and souvenir yet.</p>';
  return `<h3 class="rh">Public wins on ${esc(h.n)}</h3>${paths.map(x=>`
    <details class="public-example"><summary>${esc(exampleRoles[x.r])} · ${esc(I[x.i[0]].n)} + ${esc(aug(x.k).n)}</summary>
    <p class="sm"><b>${esc(exampleDifficulty(x))}</b> · ${esc(exampleStat({x},h))}</p>
    <p class="sm">${esc(exampleRepeat({x}))} ${esc(exampleCheck({x}))}</p>
    ${publicLoadout(x,false)}</details>`).join('')}`
}

// Keep browsing tabs independent of the build used by the shop and overlay.
function funCard(p,ids){
  const {id,upgrades}=p;
  const items=p.items.filter(x=>!I[x].p||planAll().some(q=>q.t===x));
  const hint=funProgress(p),proof=funEvidence(id);
  const next=st.round<13&&allSouv().find(x=>x.q.v>=55&&x.q.set?.some(y=>y.s===id&&y.v>0));
  const row=(pic,name,detail)=>`<div class="set">${pic}<p class="sm"><b>${esc(name)}</b>${detail?'<br>'+esc(detail):''}</p></div>`;
  const body=`<div class="cmh">${vP(id)}<div><p class="cmn">${esc(S[id].n)}</p>
    <p class="sm">${id===st.sg?'Unconfirmed pick':mine().f==='s:'+id?'Your pick':'Auto'} · ${PBK[pbOf(id)[0]]}</p></div></div>
    <p class="cmw">${esc(funPlay(id))}</p><p class="sm">${esc(pbOf(id)[4])}</p>
    ${ids.length>1?pbTogether(ids):''}
    ${upgrades.length||hint?'<h3 class="rh">Upgrade first</h3>':''}
    ${hint?`<p class="sm run-tip">${esc(hint)}</p>`:''}
    ${upgrades.map(k=>row(augPic(k),funUpgradeName(k),exampleCount(k)?exampleCount(k)+' in your build':'')).join('')}
    ${items.length?'<h3 class="rh">Items in reach</h3>':''}
    ${items.map(x=>row(iP(x),I[x].n,fmt(need(x,st.owned).cost)+' gold to finish · '+comboReason('i:'+x))).join('')}
    ${next?'<h3 class="rh">If offered</h3>'+row(vP(next.x),S[next.x].n,next.q.set.find(y=>y.s===id).t):''}
    ${proof?`<details class="public-example"><summary>What the playbook found</summary><p class="sm">${esc(proof)} These are patterns in recorded runs.</p></details>`:''}`;
  return card('Fun build',body,'pb combo-plan fun-plan')
}

// The plan always follows the whole build. Tabs below it only change which
// souvenir's mechanics are open. Describe subsets and records as such.
function pbPlan(){
  const {ids,score,groups,gear}=comboState();
  if(!ids.length||!live.on&&!live.shop&&!live.choice)return '';
  if(funPlan())return funCard(funPlan(),ids);
  const h=hero(),plan=planAll(),match=comboResult(groups,'',gear);
  const items=plan.filter(x=>(score('i:'+x.t).v>0||exampleBoost('i:'+x.t))).slice(0,3);
  const skills=augBest().filter(x=>x.k[0]==='a'&&(score(x.k).v>0||exampleBoost(x.k))).slice(0,3);
  const next=st.round>=13?null:allSouv().find(x=>x.q.v>=55&&x.q.set?.some(p=>p.v>0)&&!x.q.set.some(p=>p.v<0));
  const proof=[];
  if(ids.includes('shopkeepers_favor'))proof.push('Use the free rerolls from Shopkeeper\'s Favor to find parts for your next item or upgrades for your best skill.');
  if(match)proof.push(comboRecord(match));
  if(!cfg.fun&&!cfg.dmg&&ids.length>1&&(!match||match.ids.length<ids.length))proof.push('Too few public finales to rate the full set together.');
  const trio=D.pb?.trio?.[h.id];
  if(trio&&trio[0].every(s=>ids.includes(s))){
    proof.push(trio[1]);
    if(trio[3]!=null)proof.push(trio[2]+' players holding at least two of these three averaged '+pbSg(trio[3])+' damage.')
  }
  const boss=cfg.dmg&&cfg.aim,r=(boss?D.dmg?.rb:D.dmg?.r)?.[h.id];
  if(r&&ids.length>=2&&ids.every(s=>r.at(-1).split(' ').includes(s))){
    proof.push('One recorded '+h.n+' run with these souvenirs dealt '+fmt(r[0]*1000)+(boss?' boss':'')+' damage. The median was '+fmt(r[1]*1000)+'.')
  }
  const row=(key,name,pic)=>`<div class="set" title="${tip(name,[comboEvidence(key)])}">${pic}<p class="sm"><b>${esc(name)}</b><br>${esc(comboReason(key))}</p></div>`;
  const body=pbTogether(ids)
    +proof.map(t=>`<p class="sm">${esc(t)}</p>`).join('')
    +(items.length?'<h3 class="rh">Items in your plan</h3>'+items.map(x=>row('i:'+x.t,I[x.t].n,small(x.t))).join(''):'')
    +(skills.length?'<h3 class="rh">Spell upgrades</h3>'+skills.map(x=>row(x.k,aug(x.k).n,augPic(x.k))).join(''):'')
    +(next?`<h3 class="rh">If offered</h3><div class="set">${svP(next.x,{t:next.T,why:next.q.why})}<p class="sm"><b>${esc(S[next.x].n)}</b><br>${esc(next.q.why[0].t)}</p></div>`:'');
  return card('Your souvenir plan',body,'pb combo-plan')
}
function pbHtml(){if(!D.pb||!live.on&&!live.shop&&!live.choice)return'';const l=st.souvs.filter(pbOf),m=pbMain();if(!m)return'';const r=pbOf(m),f=mine().f==='s:'+m,road=cfg.fun?'':pbRoad(m);
  return card(l.length>1?'How to play your souvenirs':'How to play your souvenir',`${l.length>1?`<div class="pbt" role="group" aria-label="Souvenir">${l.map(s=>`<button data-pbl="${s}" aria-pressed="${s===m}" title="${tip(S[s].n)}">${vP(s)}</button>`).join('')}</div>`:''}
  <div class="cmh">${vP(m)}<div><p class="cmn">${esc(S[m].n)}</p>${cfg.fun?`<span class="sm">${PBK[r[0]]}</span>`:`${pbEv(r)}<span class="sm"> ${pbDmg(r)}</span>`}</div></div>${m===st.sg?`<p class="sm">Assumed from your mouse, not seen on the screen yet. <button class="lkb" data-nosv="${m}">Not mine</button></p>`:''}${cfg.fun?(m===funPlan()?.id?'':`<p class="cmw">${esc(funPlay(m))}</p>`):`<p class="cmw">${esc(r[5])}</p><p class="sm">Watch out: ${esc(r[10])}</p>`}${pwHtml()||pbBuild(m,hero(),true)}${road?`<p class="sm" style="margin-top:10px">${esc(road)}</p>`:''}
  ${cfg.fun||f||!svRoad(m)?.late?`<button class="fcx" data-bf="s:${m}" aria-pressed="${f}">${f?'Building around it. Click to stop':'Build around it'}</button>`:''}`,'pb')}
// ---- a souvenir choice: what each one on offer could do
function pbOffer(){
  if(!D.pb||adv.mode!=='choice'||!live.choice?.souv)return '';
  const offers=(adv.why_||[]).filter(e=>e.id&&pbOf(e.id));
  return card('What they could do',offers.map(e=>{
    const r=pbOf(e.id);
    const pairs=(e.set||[]).map(x=>`<p class="sm${x.v<0?' bad':''}"><b>${esc(S[x.s].n)}</b> ${esc(x.t)}</p>`).join('');
    const evidence=comboOffer(e.id).why.map(w=>`<p class="sm">${esc(w.t)}</p>`).join('');
    return `<div class="set pbo">${svP(e.id)}<div><p><b>${esc(S[e.id].n)}</b> ${cfg.fun?PBK[r[0]]:pbEv(r)}</p><p>${esc(cfg.fun?funPlay(e.id):r[4])}</p>${pairs}${evidence}</div></div>`
  }).join(''),'pbs')
}
// ---- the whole playbook
function pbRow(id,h){const r=pbOf(id),open=pb.id===id,d=r[11].map((v,i)=>v==null?'':`${['none','one','two to three','four or more'][i]} ${pbSg(v)}`).filter(Boolean);
  return`<div class="rn1${open?' open':''}"><button class="pbh" data-pb="${id}" aria-expanded="${open}">${vP(id)}<span><b>${esc(S[id].n)}${cfg.fun?'':arw(lvN(r[3],4,12),pbDmg(r))}</b><small>${PBK[r[0]]}${h.id===st.hero&&st.souvs.includes(id)?', you hold it':''}</small></span><span class="pbw">${esc(r[4])}</span>${glyph(open?'E70E':'E70D')}</button>${open?`<div class="rnb"><p class="cmw">${esc(cfg.fun?funPlay(id):r[5])}</p>${cfg.fun?`<p class="sm">${esc(funEvidence(id))}</p>`:`<p class="sm">Watch out: ${esc(r[10])}</p>`}${publicLibrary(id,h)}${pbBuild(id,h,h.id===st.hero)}${pbPartners(id,h)}
    ${!S[id].h&&r[6].length?`<h3 class="rh">Best heroes</h3><div class="row">${r[6].map(x=>`<span class="al" title="${esc(H[x].n)}">${img('h_'+x,H[x].n)}</span>`).join('')}</div>`:''}<h3 class="rh">What runs show</h3><p class="sm">${pbNum(r)}. Best: ${r[12][1]} million by ${esc(H[r[12][0]]?.n||'')}.${d.length>1?` Damage by number of its own augments: ${d.join(', ')}.`:''}</p><h3 class="rh">What it does</h3><p class="sm">${esc(S[id].d)}</p></div>`:''}</div>`}
function pbookHtml(){const h=H[pb.hero]||hero(),P=pbPool(h),q=pb.q.trim().toLowerCase(),t=D.pb.trio[h.id],l=P.filter(x=>!q||[S[x].n,S[x].d,...pbOf(x).slice(4,6)].join(' ').toLowerCase().includes(q)).sort((a,b)=>cfg.fun?S[a].n.localeCompare(S[b].n):pbOf(b)[3]-pbOf(a)[3]);
  const group=id=>{
    if(cfg.fun)return pbOf(id)[0];
    if(cfg.dmg)return pbOf(id)[1];
    const paths=D.builds?.h?.[h.id]?.[id];
    return paths?.some(exampleRepeated)?'yes':paths?.length?'mid':'no'
  };
  const labels=cfg.fun?PBK:cfg.dmg?PBE:{yes:'Repeated standout builds',mid:'Individual examples',no:'No standout example yet'};
  const sec=(k,n)=>{const x=l.filter(y=>group(y)===k);return x.length?`<h2 class="pbg">${n} <small>${x.length}</small></h2>${x.map(y=>pbRow(y,h)).join('')}`:''};
  return`<div class="rns1"><div class="bh pbb">${img('h_'+h.id,h.n)}<select id="pbh" aria-label="Hero">${Object.keys(H).sort((a,b)=>H[a].n<H[b].n?-1:1).map(x=>`<option value="${x}"${x===h.id?' selected':''}>${esc(H[x].n)}</option>`).join('')}</select><input id="pbq" type="search" placeholder="Search souvenirs" aria-label="Find a souvenir" autocomplete="off" spellcheck="false" value="${esc(pb.q)}"></div>
  ${t&&!q?card(`Three that go together on ${esc(h.n)}`,`<div class="set">${t[0].map(s=>svP(s,{has:h.id===st.hero&&st.souvs.includes(s)})).join('<i>+</i>')}<p class="sm">${esc(t[1])} ${t[3]==null?`Theory: ${t[2]?`only ${t[2]} ${t[2]===1?'player':'players'}`:'no player'} held two of them.`:`${t[2]} players held two or more of them: ${pbSg(t[3])} damage.`}</p></div>`):''}
  ${card('',l.length?Object.entries(labels).map(([k,n])=>sec(k,n)).join(''):'<p class="sm">No matching souvenirs. Try another name or hero.</p>','pbl')}
  <p class="sm">Open a souvenir to see public wins for this hero. A standout finished in the top 20% of similar wins for wave clear, boss rounds, healing or survival. Average damage figures cover many builds up to Puppet King.</p></div>`}
function pbOpen(on){showPage(on?'pbb':'lvb')}
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;
  if(b.dataset.pb){pb.id=pb.id===b.dataset.pb?'':b.dataset.pb;render()}else if(b.dataset.nosv){dropGuess();saveRun();dmReset()}else if(b.dataset.pbl){pb.live=b.dataset.pbl;render()}});
document.addEventListener('change',e=>{if(e.target.id==='pbh'){pb.hero=e.target.value;pb.id='';render()}});
document.addEventListener('input',e=>{if(e.target.id==='pbq'){pb.q=e.target.value;render()}});
