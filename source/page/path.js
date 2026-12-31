/* ---------- pathways: what sets off the souvenir you hold, and what makes that happen more often ---------- */
// PWH per hero: number of the skill, what it brings, cooldown and duration at its top level (seconds). Numbers from the game files of 30 December 2026.
// t5 damages the same enemy 5 times a second with magical or pure damage, n many such hits, s one such hit per use, b puts a debuff on enemies, c cheap to cast often,
// m covers ground, a more or faster attacks, g gets you hit, k kills groups, h heals, p moves you at once, u ultimate. S or C behind it: only with Aghanim's Shard or Scepter.
const PWH=Object.fromEntries(`arc_warden 1 t2 b1 12 6/2 a3 15 7/3 s b1 c3 k2 3/4 a2 u 45 20
axe 1 g3 b2 12 3.3/2 b2 c2 6/3 s k2/4 c2 u 10
bex 0 b2 k1 16/1 n b2 14 3/2 n b1 k3 12/3 t4 b2 u 90 14
crystal_maiden 1 s b3 k2 c2 8/2 t4 b1 c2 6 3/4 n b2 k3 u 60 10
dark_seer 1 s k1 12/2 t5 k3 9 26/3 t2S m3 9 6/4 s b2 u 100 21
dawnbreaker 0 k3 11/1 t2 b2 12/2 h2/4 t2 h2 u 90
dazzle 0 b3 15 8/1 h1 18 5.5/2 k2 h3 c3 7/3 a2 u 40 12/4 b1
gyrocopter 1 n k2 c3 5.5 3/2 s b1/3 a3 k3/4 s b2 u 55
hoodwink 0 b1 k2 c2 10/1 s b3 12/2 m3/3 s u 45
invoker 3 n b1 15 6.2/5 s b2 17/7 a3 15 9/8 t2 k3 b1 20/9 s 12/11 t2 b3 23 11/12 s b3 36
keeper_of_the_light 0 s k3 13/1 s b3 15/2 c3 11/3 u 75 50/4 sC b2C 55
kez 0 k3 a2 12/1 a2 12 6/2 c3 7/3 b1 c3 7/4 b2 6/6 k2 u 30/7 b2 m1 u 30 12
kunkka 1 n b3 k2 10/2 k3 a1 4/3 p1 12/4 s b2 u 70/5 sS b2S 12
largo 1 s c2 6/2 t1 k3 14 7/3 b1 25/6 h2/7 m2
legion_commander 0 s k3 13/1 h3 13 5/2 a2/3 u 60 12
lina 0 n b2/1 s k3 c3 8/2 s b2 c2 7/3 a2/4 s u 50
marci 0 s b1 9/1 s b2 p1 12/3 a3 b1 u 60 16
mars 0 t2S s b2 k2 11/1 k3 b1 c2 8/2 g3/4 b1 u 45
mirana 0 n/1 s k3/2 s 16/3 m2 a2/4 a2 u 100 16
muerta 0 s b3 24 8/1 s b1 c2 10/2 a3/3 n a2 u 45 8/5 sS 12
oracle 1 s b2 k2 c2 6/2 c3 h1/3 s h3 c3 2.5/4 h3 u 60 9/5 t1S h2S 30 7
shredder 1 s k2 c3 4/2 s m2 c3 4/3 g3/4 t2 b2 k3 u 8/5 nS b1S 20 8
snapfire 1 s b3 k2 c2 8/2 s b1 14/3 a3 b1 12 6/4 t2 b2 k3 u 100
sniper 1 n b3 k2/2 a2 b1/3 a3 14 4/4 s c1 u 10/5 sS b2S 10
spirit_breaker 0 m3 s 13/1 m3 16 7/2 s b2/3 s u 20
techies 0 s b2 k2 c3 7/1 s b2 13 6/2 s 25/3 s k2 c3 u 12
troll_warlord 1 s b2 c2 9/2 s b2 k2 9/3 a3/5 a3 u 70 6.5
ursa 1 s b2 k2 c2 9/2 a3 9/3 a2 b1/4 u 30 5
venomancer 0 b2 s 18 15/1 h2 a1 14 7/2 c3 k1 5 40/3 n b3/4 t4 b3 u 80
void_spirit 1 s b1 11/2 s p3 b1 11/3 s k2 18/4 s p3 b2 u
windrunner 1 b2 10/2 s k3 c2 8/3 m3 11 6/4 a3 u 40 16`.split('\n').map(l=>{const i=l.indexOf(' ');return[l.slice(0,i),l.slice(i+1).split('/').map(q=>{const p=q.split(' '),c=p.slice(1).map(x=>/^([a-z])([\d.]*)([SC]?)$/.exec(x)).filter(Boolean),n=p.slice(1).filter(x=>/^[\d.]+$/.test(x)).map(Number);return{i:+p[0],c:Object.fromEntries(c.map(m=>[m[1],{v:+m[2]||1,g:m[3]}])),cd:n[0]||0,dur:n[1]||0}})]}));
// what sets a souvenir off. One that belongs to a skill of a hero and is not here lives on that skill (SB)
const PWS=Object.fromEntries('frostbite_skull t,caustic_finale b,fatal_bonds b,curiosity c,deploy_turrets c,froglings c,aggrons_lucky_tibia c,nishai_totem c,overload c,whirling_death c,sun_beam c,pocket_mirror c,pyromancers_flint c,wizards_staff c,death_ward u,proximity_mine m,trample_hooves m,spectral_prowlers m,imperators_regalia m,damathryx_belt m,conifer_caltrops m,moon_glaive a,side_gunner a,gummy_vitamin a,gatling_core a,lightning_hands a,healing_hammer a,tailwind a,kazurai_katana a,juxtapose a,berserkers_blood a,tag_team a,counter_helix a,blastfire_wraith a,seed_repeater a,hexbloom_orchid a,smoldering_soul a,deadeye_flintlocks a,stonehall_gauntlet a,bristleback g,stormcrafters_armor g,shadow_wave g,clasureme_cloak g,barbed_plate g,eldwurms_heart k,bone_guard k,holy_persuasion k,dark_rift_scythe k,goblins_greed k,purification h,fire_remnant p,aether_echoes p'.split(',').map(x=>x.split(' ')));
// items that set it off, strongest first, 1 to 3. A * only on heroes who live on attacks
const PWI=Object.fromEntries(`t:radiance 3,dc_vermillion_robe 3,dc_giants_ring 2,mjollnir* 2,hydras_breath* 2,dc_ballista* 1
b:shivas_guard 3,bloodstone 2,assault 2,radiance 2,gungir 2,veil_of_discord 1
c:dc_spell_prism 3,octarine_core 3,dc_quickening_charm 2
u:octarine_core 3,dc_spell_prism 3,dc_quickening_charm 2
m:dc_force_boots 3,slippers_of_the_abyss 3,treads_of_ermacor 2,dc_boots_of_bearing 2,berserkers_sabatons 2,dc_minotaur_horn 2
a:mjollnir 3,moon_shard 3,hydras_breath 2,butterfly 2,treads_of_ermacor 2
g:dc_arcanists_armor 3,dc_vermillion_robe 3,crimson_guard 2,satanic 2
h:guardian_greaves 3,wand_of_the_brine 2,dc_boots_of_bearing 2,pipe 2
p:dc_force_boots 3,arcane_blink 3,swift_blink 3,overwhelming_blink 3,force_staff 2`.split('\n').map(l=>[l[0],l.slice(2).split(',').map(x=>{const[a,b]=x.split(' ');return{id:a.replace('*',''),at:a.includes('*'),v:+b}})]));
// souvenirs that set off others
const PWO=Object.fromEntries(`t:proximity_mine 3,deploy_turrets 3,ishkafels_kaleidoscope 2,spectral_prowlers 2,death_ward 2,sun_beam 2,fire_remnant 2,arcane_bolt 2,lightning_hands 2,stormcrafters_armor 1,unicycle 1
b:frostbite_skull 3,proximity_mine 2,berserkers_blood 2,tag_team 1
c:aggrons_lucky_tibia 3,runic_infusion 1
u:aggrons_lucky_tibia 2
m:unicycle 3,tailwind 3,shukuchi 2,clasureme_cloak 2,frenzied_whistle 3,spectral_prowlers 2
a:gatling_core 3,side_gunner 2,blade_dance 1
g:red_mist_war_drum 3
k:caustic_finale 3,moon_glaive 2
h:pyromancers_flint 3,curse_whistle 3,shadow_wave 2
p:`.split('\n').map(l=>[l[0],l.slice(2).split(',').filter(Boolean).map(x=>{const[a,b]=x.split(' ');return{id:a,v:+b}})]));
// finished items any hero can meet as a limited offer (dark_carnival_game_mode.vdata)
const PWL=new Set('blink force_staff black_king_bar cyclone wind_waker swift_blink octarine_core solar_crest dagon_5 arcane_blink consecrated_wraps overwhelming_blink assault crimson_guard vladmir moon_shard radiance dc_boots_of_bearing guardian_greaves aether_lens pipe ultimate_scepter'.split(' '));
// which kind of augment on the skill helps most, by what it is used for
const PWA={t:'ctrld',n:'ctrnld',s:'cnrld',b:'crtnl',c:'cnl',m:'ctm',a:'catn',g:'ctr',k:'drcnl',h:'hcl',p:'cnl',u:'ctl'};
const pwCut=x=>+(/(\d+)% cooldown reduction/i.exec((I[x]?.s||[]).join(' '))?.[1]||0);
const pwAtk=h=>h.dt==='p'||bdSty()===-1;
// how long it runs of its own cooldown, with the augments and items you hold
function pwTime(f,ab){let cut=0,add=0;for(const q of st.augs){const a=aug(q.k);if(a.ab!==ab)continue;for(const x of a.l){const k=lineK(x[0].toLowerCase()),v=Math.abs(parseFloat(x[1][q.r]))||0;if(k==='c'&&x[2])cut+=v;else if(k==='t'&&!x[2]&&/^(wall )?duration$/i.test(x[0]))add+=v}}
  let cd=f.cd*(1-Math.min(80,cut)/100);for(const x of new Set(st.owned))cd*=1-pwCut(x)/100;return{cd,dur:f.dur+add}}
const pwN=x=>x.toFixed(1).replace('.0','');
// two words on how far it is from never ending
function pwUp(f,ab){if(!f.cd||!f.dur)return'';const t=pwTime(f,ab),n=Math.floor(t.dur/t.cd);if(n>1)return`Keep ${n} running at once.`;if(t.dur>=t.cd-.05)return'It never has to stop.';if(t.dur/t.cd<.25)return'';return`At top level it runs ${pwN(t.dur)} s of every ${pwN(t.cd)} s.${t.dur/t.cd<.5?'':` ${Math.ceil((1-t.dur/t.cd)*100)}% less cooldown and it never stops.`}`}
// the ratings follow the main souvenir, not the one whose tab you happen to look at
function pwMain(){const l=pb.live;pb.live=null;try{return pbMain()}finally{pb.live=l}}
let pwKey='',pwM={};
// the pathways of the main souvenir. {n the start, v how strong 1 to 3, p parts [{i item, a augment, s souvenir, has, g needed first}], t one line}
function pwAll(id=D.pb&&st.souvs.length?pwMain():''){if(!id)return[];const h=hero(),k=[st.hero,st.souvs,st.owned,st.augs.map(a=>a.k+a.r),st.round,mine().s,mine().f].join('|');if(k!==pwKey){pwKey=k;pwM={}}if(pwM[id])return pwM[id];const o=[],own=x=>st.owned.includes(x),r=pbOf(id),ch=PWS[id],used=new Set(),C=new Set(catalog(h)),get=x=>I[x]&&(own(x)||C.has(x)||PWL.has(x));
  const augsOf=(i,L,open)=>h.ab[i].g.map((g,j)=>({k:`a:${h.id}:${i}:${j}`,p:g.p,w:Math.min(...g.l.map(l=>{const q=L.indexOf(lineK(l[0].toLowerCase()));return q<0?99:q}))})).filter(x=>x.w<99&&(!x.p||open.includes(x.p)||own(x.p==='Shard'?'aghanims_shard':'ultimate_scepter'))).sort((a,b)=>a.w-b.w).slice(0,3).map(x=>({a:x.k,has:st.augs.some(y=>y.k===x.k)}));
  const cdr=()=>{const l=['dc_quickening_charm','dc_spell_prism','octarine_core'].filter(get);return l.find(own)||l.find(x=>!own(x))},gate=g=>g==='S'?['aghanims_shard','Shard']:['ultimate_scepter','Scepter'];
  const skill=(f,c,v,g,t,L)=>{const ab=h.ab[f.i]?.n;if(!ab)return;const T=f.dur?pwTime(f,ab):null,p=[],q=g?gate(g):null;if(q)p.push({i:q[0],has:own(q[0]),g:1});p.push(...augsOf(f.i,L,q?[q[1]]:[]));const x=L.indexOf('c')>=0&&L.indexOf('c')<3&&f.cd&&(!T||T.dur<T.cd-.05)&&cdr();if(x)p.push({i:x,has:own(x)});if(p.length)o.push({c,v,b:v,T,ab,i:f.i,p,t:[t,pwUp(f,ab)].filter(Boolean).join(' ')})};
  if(ch){const w=f=>{const c=f.c;if(ch==='t'){const x=c.t||c.n||c.s;return x?{x,v:c.t?(c.t.v>=4?3:c.t.v>=2?2.5:2):c.n?2.5:1+(c.c?.5:0)}:null}return c[ch]?{x:c[ch],v:c[ch].v}:null};
    // an ultimate with a long cooldown sets it off too rarely
    const F=(PWH[h.id]||[]).map(f=>({f,...w(f)})).filter(x=>x.v).map(x=>({...x,v:x.v-(x.f.c.u&&ch!=='u'&&x.f.cd>=45?1:0)})).sort((a,b)=>b.v-a.v);
    for(const{f,x,v}of F.slice(0,2)){if(v<1.5&&o.length)continue;const c=f.c,t=ch==='t'?(c.t?`${pwN(c.t.v)} ${c.t.v===1?'hit':'hits'} a second, about ${Math.round(c.t.v*4)} stacks on each enemy.`:c.n?'Many small hits, each one a stack.':'One stack for each enemy it hits.'):{b:'Marks every enemy it touches.',c:'Cheap to cast again and again.',m:'Covers the most ground.',a:'More attacks, so it goes off more often.',g:'Makes the pack hit you.',k:'Kills the pack.',h:'Heals the most.',p:'Moves you in an instant.',u:'It goes off with this one.'}[ch];
      skill(f,ch,v,x.g,t,ch==='t'?PWA[c.t?'t':c.n?'n':'s']:PWA[ch])}}
  else if(SB[id])SB[id].l.slice(0,2).forEach(([i,l],n)=>{const f=(PWH[h.id]||[]).find(x=>x.i===i)||{i,c:{},cd:0,dur:0};skill(f,'x',n?2:3,'',({c:'It goes off with this skill, so cast it more often.',n:'It goes off with this skill, so cast it more often.',d:'It grows with the damage of this skill.',r:'The wider this skill, the more it hits.',t:'The longer this skill lasts, the more you get.',l:'It grows with the level of this skill.'}[l[0]]||'It runs on this skill.'),l)});
  for(const x of o)x.p.forEach(y=>used.add(y.i||y.a));
  // Gatling Core and the Drum Magazine reach the attack speed limit on their own; a limited offer that has yet to come is no pathway late in the run
  const full=ch==='a'&&(id==='drum_magazine'||st.souvs.includes('gatling_core')),late=x=>st.round>10&&!own(x)&&!C.has(x);
  const it=(PWI[ch]||[]).filter(x=>get(x.id)&&(!x.at||pwAtk(h))&&!used.has(x.id)&&(x.v>1)&&!late(x.id)&&!(full&&!own(x.id)&&(gives(x.id).as||0)>.15)).sort((a,b)=>b.v+own(b.id)-a.v-own(a.id)).slice(0,2);
  if(it.length){const a=it[0],far=!C.has(a.id)&&!own(a.id);it.forEach(x=>used.add(x.id));o.push({c:ch,v:a.v-(far?.5:0),it:1,p:it.map(x=>({i:x.id,has:own(x.id),v:x.v})),t:{t:/radiance|robe/.test(a.id)?'Burns everyone within 650 once a second: 4 stacks for standing there.':'Every hit adds magical damage, so every hit adds a stack.',b:'Puts its debuff on the whole pack.',c:'Shorter cooldowns, more casts.',u:'Your ultimate comes back sooner.',m:'Every step comes faster.',a:'More attacks, more chances.',g:'Lets you stand in the pack.',h:'More healing, more damage.',p:'Another way to move at once.'}[ch]+(far?` ${I[a.id].n} only comes as a limited offer.`:'')})}
  const P=pbPool(h),so=[...new Map((PWO[ch]||[]).concat(ch?[]:r[9].map(([s])=>({id:s,v:2}))).map(x=>[x.id,x])).values()].filter(x=>x.id!==id&&P.includes(x.id)&&(st.souvs.includes(x.id)||st.round<13)&&!pbClash(id,x.id)).sort((a,b)=>b.v+st.souvs.includes(b.id)*3-a.v-st.souvs.includes(a.id)*3).slice(0,2);
  if(so.length){const s=so[0].id,m=s==='proximity_mine'&&ch==='t';o.push({c:ch,v:so[0].v,p:so.map(x=>({s:x.id,has:st.souvs.includes(x.id),v:x.v})),t:m?'A mine is only one stack, but it takes 10% magic resistance, so every burn hurts more.':pbCap(pbLink(id,s))||{t:'Its hits add stacks.',b:'Its debuff counts too.',c:'More casts from the same skills.',u:'It can bring your ultimate back.',m:'Covers ground for you.',a:'More attacks for it.',g:'The pack comes to you.',k:'Kills more for it.',h:'It heals for you.'}[ch]||''})}
  o.forEach(x=>{x.v+=.9*x.p.filter(y=>y.has).length/x.p.length});o.sort((a,b)=>b.v-a.v);o.splice(4);
  // and what makes each one count for more
  const au=[...new Set(r[8].filter(k=>k[0]==='s'))].slice(0,2),am=r[7].filter(x=>get(x)&&!used.has(x)&&!late(x)).slice(0,3);if(au.length+am.length)o.push({amp:1,v:0,p:[...au.map(k=>({a:k,has:st.augs.some(y=>y.k===k)})),...am.map(x=>({i:x,has:own(x)}))],t:'Makes each one count for more.'});
  return pwM[id]=o}
// ---- the points. Only what other parts of the guide have not already given for the same reason
const pwQ=()=>cfg.dmg?1:.6;
const pwOf=(k,x)=>{for(const p of pwAll())if(!p.amp){const y=p.p.find(y=>y[k]===x);if(y)return{p,y,n:p.p.indexOf(y)}}return null};
// an item that opens a pathway but has no measured damage of its own would stay at the bottom: the Shard, and Radiance as a limited offer
function pwFloor(id){if(st.owned.includes(id))return 0;const q=pwOf('i',id);if(!q)return 0;if(q.y.g)return id==='aghanims_shard'?(q.p.b>=2.5?81:72)-Math.max(0,st.round-11)*10:0;if(q.p.it&&!pool().includes(id)&&PWL.has(id))return id==='radiance'?(st.round<9?72:st.round<11?60:0):q.y.v>=3?68:0;return 0}
function pwItem(id,v){const f=pwFloor(id);if(f>v)return f;const q=!st.owned.includes(id)&&pwOf('i',id);if(!q||id==='aghanims_shard'||v>=90)return v;const w=q.p.it?2+q.y.v:q.y.g?6:5;return v+pwQ()*Math.max(0,w-Math.max(0,svItem(id)+cmItem(id)+(bdItems()[id]||0)*6.5))}
function pwAug(a,k){if(a.gen||a.souv)return 0;const q=pwOf('a',k);if(!q||bdFocus()&&bdAug(a)>=.5)return 0;const w=[9,8,6][Math.min(2,q.p.p.filter(y=>y.a).indexOf(q.y))]*Math.min(1,q.p.v/2.5)
  // the Shard or Scepter it needs is there: now the skill should never stop. Until then only half
  ,z=q.p.p.find(y=>y.g),u=!z?1:z.has?(q.p.T&&q.p.T.dur<q.p.T.cd-.05&&/[ct]/.test(a.l.map(l=>lineK(l[0].toLowerCase())).join(''))?1.5:1.2):.5;return pwQ()*Math.max(0,w*u-Math.max(0,svAug(a)+cmAug(a,k)))}
function pwSouv(id){const m=st.souvs.length&&D.pb?pwMain():'';if(!m||st.souvs.includes(id))return 0;const q=pwOf('s',id);if(!q||pair(id,m).v>0)return 0;return pwQ()*Math.max(0,3+q.y.v*2-Math.max(0,cmSouv(id)+pbSouvV(id)))}
function pwWhy(k,x){const q=pwOf(k,x);if(!q||k==='i'&&st.owned.includes(x))return'';const n=S[pwMain()].n;return q.y.g?`Opens ${q.p.ab} for ${n}`:k==='a'?`${q.p.ab} sets off ${n}`:q.p.ab?`More ${q.p.ab} for ${n}`:`Sets off ${n}`}
// ---- the rows on the souvenir card: the start, then what to add. A ring marks what the shop has now
function pwHtml(){const l=pwAll(pbMain());if(!l.length)return'';const now_=adv.mode==='shop'?adv.all||[]:[],off=adv.mode==='choice'&&live.choice?.souv||[],hot=y=>!y.has&&(y.i?now_.some(c=>c.gain.includes(y.i)||c.id===y.i):y.a?now_.some(c=>c.id===y.a||(c.augs||[]).some(a=>a.k===y.a)):now_.some(c=>c.id==='v:'+y.s)||off.some(c=>c.id===y.s));
  const pic=y=>{const h=hot(y),c=`pwx${y.has?' has':''}${h?' hot':''}`,s=h?['In this shop now']:[];if(y.i)return`<span class="${c}" title="${tip(I[y.i].n,[...s,I[y.i].g])}">${iP(y.i)}${y.has?okM:''}</span>`;if(y.s)return`<span class="${c} r" title="${tip(S[y.s].n,[...s,S[y.s].d])}">${vP(y.s)}${y.has?okM:''}</span>`;const a=aug(y.a),q=y.a.split(':');return`<span class="${c} w" title="${tip(a.n,s)}">${a.souv?vP(a.souv):img('a_'+q[1]+'_'+q[2],a.ab)}${y.has?okM:''}<small>${esc(a.l[0][0].replace(/ reduction$/,''))}</small></span>`};
  return`<h3 class="rh">Pathways</h3>${l.map(x=>`<div class="pw"><div class="pwr">${x.ab?`<span class="pwx r" title="${tip(x.ab)}">${img('a_'+st.hero+'_'+x.i,x.ab)}</span><i>+</i>`:x.amp?`<span class="pwx r">${vP(pbMain())}</span><i>+</i>`:''}${x.p.map(pic).join('')}</div><p class="sm">${x.ab?`<b>${esc(x.ab)}.</b> `:''}${esc(x.t)}</p></div>`).join('')}`}
