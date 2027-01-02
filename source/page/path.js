/* ---------- pathways: what sets off the souvenir you hold, and what makes that happen more often ---------- */
const pwCut=x=>+(/(\d+)% cooldown reduction/i.exec((I[x]?.s||[]).join(' '))?.[1]||0);
const pwAtk=h=>h.dt==='p'||bdSty()===-1;
// how long it runs of its own cooldown, with the augments and items you hold
function pwTime(f,ab){let cut=0,add=0;for(const q of st.augs){const a=aug(q.k);if(a.ab!==ab)continue;for(const x of a.l){const k=lineK(x[0].toLowerCase()),v=Math.abs(parseFloat(x[1][q.r]))||0;if(k==='c'&&x[2])cut+=v;else if(k==='t'&&!x[2]&&/^(wall )?duration$/i.test(x[0]))add+=v}}
  let cd=f.cd*(1-Math.min(80,cut)/100);for(const x of new Set(st.owned))cd*=1-pwCut(x)/100;return{cd,dur:f.dur+add}}
const pwN=x=>x.toFixed(1).replace('.0','');
// two words on how far it is from never ending
function pwUp(f,ab){if(!f.cd||!f.dur)return'';const t=pwTime(f,ab),n=Math.floor(t.dur/t.cd);if(n>1)return`Keep ${n} running at once.`;if(t.dur>=t.cd-.05)return'It never has to stop.';if(t.dur/t.cd<.25)return'';return`At top level it runs ${pwN(t.dur)} s of every ${pwN(t.cd)} s.${t.dur/t.cd<.5?'':` ${Math.ceil((1-t.dur/t.cd)*100)}% less cooldown and it never stops.`}`}
// Browsing a souvenir changes the diagram only.
let pwKey='',pwM={};
// the pathways of the main souvenir. {n the start, v how strong 1 to 3, p parts [{i item, a augment, s souvenir, has, g needed first}], t one line}
function pwAll(id=D.pb&&st.souvs.length?pbMain():''){if(!id)return[];const h=hero(),k=comboKey();if(k!==pwKey){pwKey=k;pwM={}}if(pwM[id])return pwM[id];const o=[],own=x=>st.owned.includes(x),r=pbOf(id),ch=PWS[id],used=new Set(),C=new Set(catalog(h)),get=x=>I[x]&&(own(x)||C.has(x)||PWL.has(x));
  const augsOf=(i,L,open)=>h.ab[i].g.map((g,j)=>({k:`a:${h.id}:${i}:${j}`,p:g.p,w:comboRank(g.l,L)})).filter(x=>x.w<99&&(!x.p||open.includes(x.p)||own(x.p==='Shard'?'aghanims_shard':'ultimate_scepter'))).sort((a,b)=>a.w-b.w).slice(0,3).map(x=>({a:x.k,has:st.augs.some(y=>y.k===x.k)}));
  const cdr=()=>{const l=['dc_quickening_charm','dc_spell_prism','octarine_core'].filter(get);return l.find(own)||l.find(x=>!own(x))},gate=g=>g==='S'?['aghanims_shard','Shard']:['ultimate_scepter','Scepter'];
  const skill=(f,c,v,g,t,L)=>{const ab=h.ab[f.i]?.n;if(!ab)return;const T=f.dur?pwTime(f,ab):null,p=[],q=g?gate(g):null;if(q)p.push({i:q[0],has:own(q[0]),g:1});p.push(...augsOf(f.i,L,q?[q[1]]:[]));const x=L.indexOf('c')>=0&&L.indexOf('c')<3&&f.cd&&(!T||T.dur<T.cd-.05)&&cdr();if(x)p.push({i:x,has:own(x)});if(p.length)o.push({c,v,b:v,T,ab,i:f.i,p,t:[t,pwUp(f,ab)].filter(Boolean).join(' ')})};
  for(const {f,v,g,L,ch:type} of comboSkills(id,h)){
    if(o.length>=3||v<1.5&&o.length||o.some(p=>p.i===f.i))continue;
    const c=f.c;
    const t=type==='x'?({c:'Cast it more often.',n:'Cast it more often.',d:'It grows with the damage of this skill.',r:'The wider this skill, the more it hits.',t:'The longer this skill lasts, the more you get.',l:'It grows with the level of this skill.'}[L[0]]||'It runs on this skill.'):
      type==='t'?(c.t?pwN(c.t.v)+' hits a second, about '+Math.round(c.t.v*4)+' stacks on each enemy.':c.n?'Many small hits, each one a stack.':'One stack for each enemy it hits.'):
      {first:'Cast your first ability to place Blood Rite.',target:'Cast it on a unit to fire a beam.',b:'Marks every enemy it touches.',c:'Cheap to cast again and again.',m:'Covers the most ground.',a:'More attacks, so it goes off more often.',g:'Makes the pack hit you.',k:'Kills the pack.',h:'Heals the most.',p:'Moves you in an instant.',u:'It goes off with this one.'}[type];
    skill(f,type,v,g,t,L)
  }
  for(const x of o)x.p.forEach(y=>used.add(y.i||y.a));
  // Gatling Core and the Drum Magazine reach the attack speed limit on their own; a limited offer that has yet to come is no pathway late in the run
  const full=ch==='a'&&(id==='gatling_core'||st.souvs.includes('drum_magazine')||st.souvs.includes('gatling_core')),late=x=>st.round>10&&!own(x)&&!C.has(x);
  const it=(PWI[ch]||[]).filter(x=>get(x.id)&&(!x.at||pwAtk(h))&&!used.has(x.id)&&(x.v>1)&&!late(x.id)&&!(full&&!own(x.id)&&(gives(x.id).as||0)>.15)).sort((a,b)=>b.v+own(b.id)-a.v-own(a.id)).slice(0,2);
  if(it.length){const a=it[0],far=!C.has(a.id)&&!own(a.id);it.forEach(x=>used.add(x.id));o.push({c:ch,v:a.v-(far?.5:0),it:1,p:it.map(x=>({i:x.id,has:own(x.id),v:x.v})),t:{t:/radiance|robe/.test(a.id)?'Burns everyone within 650 once a second: 4 stacks for standing there.':'Every hit adds magical damage, so every hit adds a stack.',b:'Puts its debuff on the whole pack.',c:'Shorter cooldowns, more casts.',u:'Your ultimate comes back sooner.',m:'Every step comes faster.',a:'More attacks, more chances.',g:'Lets you stand in the pack.',h:'More healing, more damage.',p:'Another way to move at once.'}[ch]+(far?` ${I[a.id].n} only comes as a limited offer.`:'')})}
  const so=pbPool(h).filter(s=>s!==id&&(st.souvs.includes(s)||st.round<13)&&comboFits(s))
    .map(s=>({id:s,v:pair(id,s).v})).filter(x=>x.v>0)
    .sort((a,b)=>b.v+st.souvs.includes(b.id)*3-a.v-st.souvs.includes(a.id)*3).slice(0,2);
  if(so.length){const s=so[0].id,m=s==='proximity_mine'&&ch==='t';o.push({c:ch,v:so[0].v,p:so.map(x=>({s:x.id,has:st.souvs.includes(x.id),v:x.v})),t:m?'A mine is only one stack, but it takes 10% magic resistance, so every burn hurts more.':pair(id,s).t||''})}
  o.forEach(x=>{x.v+=.9*x.p.filter(y=>y.has).length/x.p.length});o.sort((a,b)=>b.v-a.v);o.splice(4);
  // and what makes each one count for more
  const au=[...new Set(r[8].filter(k=>k[0]==='s'))].slice(0,2),am=r[7].filter(x=>id!=='shopkeepers_favor'&&get(x)&&!used.has(x)&&!late(x)).slice(0,3);if(au.length+am.length)o.push({amp:1,v:0,p:[...au.map(k=>({a:k,has:st.augs.some(y=>y.k===k)})),...am.map(x=>({i:x,has:own(x)}))],t:'Makes each one count for more.'});
  return pwM[id]=o}
// The playbook, measured combos and manual focus often name the same piece.
const pwQ=()=>cfg.dmg?1:.8;
function pwFloor(id){
  if(st.owned.includes(id))return 0;
  const {sources}=comboState().score('i:'+id);
  const gate=sources.find(x=>x.gate);
  if(gate)return (gate.strength>=2.5?81:72)-Math.max(0,st.round-11)*10;
  const q=sources.find(x=>x.trigger);
  if(q&&!pool().includes(id)&&PWL.has(id))
    return id==='radiance'?(st.round<9?72:st.round<11?60:0):q.v>=8?68:0;
  return 0
}
function pwItem(id,v){
  if(st.owned.includes(id)||!st.souvs.length)return v;
  const q=comboState().score('i:'+id);
  const counted=svItem(id)+cmItem(id)+(bdItems()[id]||0)*6.5+(q.first?.stats?Math.max(0,synergy(id))*.6:0);
  const boost=q.v<0?Math.min(0,q.v-Math.min(0,counted)):Math.max(0,pwQ()*q.v-Math.max(0,counted));
  const rated=clamp(Math.max(pwFloor(id),v+boost+(q.result?.points||0)),4,99);
  return cfg.fun?funRating('i:'+id,rated):exampleRating('i:'+id,rated)
}
function pwAug(a,k){
  if(a.gen||!st.souvs.length)return 0;
  const q=comboState().score(k);
  let benefit=q.v;
  if(a.souv){
    const road=svRoad(a.souv),c=cmAll().find(x=>x.id===a.souv);
    if(road?.late||road?.g<0||c?.pay===0)benefit=0
  }else if(q.first?.gateItem&&st.owned.includes(q.first.gateItem)){
    benefit*=1.2
  }
  const counted=svAug(a)+cmAug(a,k)+(bdFocus()?bdAug(a)*8:0);
  return Math.max(0,pwQ()*benefit-Math.max(0,counted))+(q.result?.points||0)*.7
}
const pwSouv=id=>comboOffer(id).v;
function pwWhy(kind,x){
  if(kind==='s')return setVal(x).w[0]?.t||'';
  if(kind==='i'&&st.owned.includes(x))return '';
  return comboReason(kind==='i'?'i:'+x:x)
}
// ---- the rows on the souvenir card: the start, then what to add. A ring marks what the shop has now
function pwHtml(){const l=pwAll(pbMain());if(!l.length)return'';const now_=adv.mode==='shop'?adv.all||[]:[],off=adv.mode==='choice'&&live.choice?.souv||[],hot=y=>!y.has&&(y.i?now_.some(c=>c.gain.includes(y.i)||c.id===y.i):y.a?now_.some(c=>c.id===y.a||(c.augs||[]).some(a=>a.k===y.a)):now_.some(c=>c.id==='v:'+y.s)||off.some(c=>c.id===y.s));
  const pic=y=>{const h=hot(y),c=`pwx${y.has?' has':''}${h?' hot':''}`,s=h?['In this shop now']:[];if(y.i)return`<span class="${c}" title="${tip(I[y.i].n,[...s,I[y.i].g])}">${iP(y.i)}${y.has?okM:''}</span>`;if(y.s)return`<span class="${c} r" title="${tip(S[y.s].n,[...s,S[y.s].d])}">${vP(y.s)}${y.has?okM:''}</span>`;const a=aug(y.a),q=y.a.split(':');return`<span class="${c} w" title="${tip(a.n,s)}">${a.souv?vP(a.souv):img('a_'+q[1]+'_'+q[2],a.ab)}${y.has?okM:''}<small>${esc(a.l[0][0].replace(/ reduction$/,''))}</small></span>`};
  return`<h3 class="rh">Pathways</h3>${l.map(x=>`<div class="pw"><div class="pwr">${x.ab?`<span class="pwx r" title="${tip(x.ab)}">${img('a_'+st.hero+'_'+x.i,x.ab)}</span><i>+</i>`:x.amp?`<span class="pwx r">${vP(pbMain())}</span><i>+</i>`:''}${x.p.map(pic).join('')}</div><p class="sm">${x.ab?`<b>${esc(x.ab)}.</b> `:''}${esc(x.t)}</p></div>`).join('')}`}
