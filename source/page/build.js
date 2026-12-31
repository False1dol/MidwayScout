/* ---------- your build: spells or right-click, and what to build around ---------- */
// Not a third way to rate: both modes keep their ratings, and the build only shifts them. What you hold says where the build goes, one click corrects it.
// st.bd holds the choices per hero, so watching someone else does not mix them up: s style (-1 right-click, 0 both, 1 spells), f 's:souvenir' or 'a:skill'.
// SB is judgement from the souvenirs' texts. Per souvenir the skills it lives on (number in the hero's list) with what counts there, most important first:
// d damage, c cooldown, r reach, t duration, n number of hits or charges, l skill level, a attack speed or damage, h healing or barrier, m speed, p chance.
// After @ the kind of build it wants, when that is not simply the damage type of the first skill.
const SB=Object.fromEntries(`flux_repulsor 1dcrl,double_bubble 2ctal@-1,blastfire_wraith 3drln@-1,attunement_core 4ctl@0,raging_rotor 3drl@0,red_mist_war_drum 1trlc/3dr@0,executioners_whetstone 4dl@1,bloody_stew 2htcl@0,
bloated_bilesac 0drcl,fertile_wraps 1rcl/0dl,curse_whistle 2dcrl,engorgers_orb 3tdcl,frosty_locket 1dcrl/0h,miniature_igloo 2dtcl,chilling_cane 4dc/1dc/2d,arctic_coat 4drcl,damathryx_belt 3mtcl@0,quantum_knuckles 1crl@-1,ishkafels_kaleidoscope 2drcl,pocket_mirror 4dl/2c@0,
gleaming_hammer 4dl/1cr/0d,sunward_armor 0drl/2dl@-1,pulsar_explosion 1dlr/4cl/3d,solar_battery 2dhl@-1,dezun_charm 4d/2cnl@0,gravediggers_cloak 1tcl@0,hexbloom_orchid 0dnl/4d@-1,nothl_sigil 3tcl@-1,rocket_rig 1dcrl,aviators_radio 2cdl/4dr,napalm_array 3nlc@-1,wingmans_badge 1drl/4dcl,
seed_repeater 0dnl@-1,bandits_net 1drl,conifer_caltrops 0dnl/2mtl@0,squirrel_scope 3dcl@1,frostbound_compass 3dc/11d/0l,resounding_gong 12cd/0l,emberfall_gauntlets 7atcd/9d/2l@-1,meteoric_lodestone 8dc/2l,solar_mirror 9cdr/8d/2l,celestial_saddle 0cdr,sanctified_shroud 1dctl,prayer_beads 2cl@1,wizards_staff 3tcl/0c/1c@1,
adepts_talon 5dpl@-1,kraws_old_faithful 2clr/6dl@-1,resonant_uchigatana 0dcnl@-1,shadowhawks_charm 7tcl/5c@-1,sea_legs 1drl/3ml,captains_wheel 4cl/1drl,claddish_cutlass 2drcl@-1,tiny_boat 4dlr/1cr,bottomless_gullet 1cdl,frogling_flippers 2dcl,swan_song_score 3dl,stomping_metronome 2drl/4l,
pyrebrand 1htl@0,bronze_legion_emblem 0dcal,stonehall_gauntlet 2dhl@-1,commanders_warhorn 3dtcl@-1,dancing_dragon 1crl/2dl,brightest_core 2crl@-1,smoldering_soul 3nal/0d@-1,splintered_bolt 4dcl,porters_gauntlets 0drcl@0,springstep_boots 1cl/3drl@-1,royal_escort_sash 2hal@-1,tempest_wraps 3dtcl@-1,
boomstick 0dcnl,total_rebuke 1dcl@-1,legion_standard 2ml/1d/0c@-1,colosseum 4dcl@0,starcallers_sight 1drcl,moonlit_fletching 2dcl,moonstrider_saddle 3namtl@-1,sunburst_quiver 4tacl/0d@-1,revenant_charm 0dnrcl,deadeye_flintlocks 2pnl/1dl@-1,restless_round 1ncrl/0dl,veilwalkers_shroud 3tdcl@-1,
wheel_of_fortune 1dcrl,fatespinners_threads 2ctq/3dl,pyromancers_flint 3dl/1c/2c,false_prophets_manuscripts 4cl@0,lifeline_chain 2dcl,warped_saw 4drl/6r@1,barbed_plate 4dl/3ntl@1,whirlwind_rig 2cl/1drl@1,spread_shooter 3dncl@-1,sugarsnaps 2dcl,autocannon 1drl/4ctl,dragon_shells 1cdrl/4dt,
drum_magazine 3tl@-1,sawed_off_barrel 2dl@-1,training_scope 4dcl@0,flak_bombs 1drcl,frenzied_whistle 0cml/2d@0,imperators_regalia 1mtcl/2dl@0,heavy_dice 2pdl@-1,planeshifting_gauntlets 3cl/2pd@-1,medic_spring 2cdl,spare_coil 1dtl,cluster_charge 0dcrl,bombastic_ordnance 3drnl,
trick_hatchets 1dl/2dl@0,berserkers_kit 4pdl/1cn/2c@-1,rage_band 3nal@-1,hypnotic_salts 5tacl@-1,rampage_paws 1drl/4ct@0,bear_scouts_sash 3dn@-1,dirty_claws 1cr/3d@0,sharp_shredders 2nca@-1,miasma_fang 0dcrl,serpent_locket 1tacl/3d@0,nesting_urn 2cdl@0,spiteblood_gland 4dnl,
dimensional_blade 4cdl@-1,rift_aid_kit 2cdl,reverberating_gloves 3hcnl@-1,aether_echoes 1dl/2cl/4cl,sunbreeze_twine 1ctdl@0,behemoths_sinew 2drcl,bladed_fletchettes 3tcl@-1,scattering_prism 4tqcl@-1`.replace(/\n/g,'').split(',').map(x=>{const[id,v]=x.trim().split(' '),[a,s]=v.split('@');return[id,{l:a.split('/').map(p=>{const m=/^(\d+)([a-z]+)$/.exec(p);return[+m[1],m[2]]}),s:s==null?null:+s}]}));
// the souvenirs any hero can have: which kind of build they want
const SBG=Object.fromEntries('moon_glaive -10,side_gunner -10,gatling_core -10,trample_hooves -7,admirals_cutlass -6,mark -10,healing_hammer -10,tailwind -10,kazurai_katana -10,old_pebble -7,tag_team -10,juxtapose -10,blade_dance -10,gummy_vitamin -7,counter_helix -7,berserkers_blood -5,lightning_hands -5,dark_rift_scythe -8,jaw_of_the_vile -3,eldwurms_heart -6,aggrons_lucky_tibia 9,overload 2,gorgons_gem 9,frostbite_skull 8,nishai_totem 8,sun_beam 8,curiosity 9,whirling_death 8,death_ward 7,froglings 5,deploy_turrets 8,arcane_bolt 5,strygwyrs_tooth 5,caustic_finale 4,fatal_bonds 5'.split(',').map(x=>{const[a,b]=x.split(' ');return[a,b/10]}));
// items whose numbers alone say little about who buys them
const STI=Object.fromEntries('mjollnir -10,maelstrom -10,gungir -6,hydras_breath -10,dc_ballista -9,dc_enchanted_quiver -9,dc_khanda 6,phylactery 6,dc_giants_ring -2,dc_havoc_hammer 2,devastator -8,witch_blade -8,ethereal_blade 5,bloodthorn -8,orchid -3,dagon 10,dagon_2 10,dagon_3 10,dagon_4 10,dagon_5 10,harpoon -8,echo_sabre -8,shivas_guard 4,arcane_blink 9,swift_blink -8,overwhelming_blink 0,blink 0,ultimate_scepter 4,aghanims_shard 3,black_king_bar -2,guardian_greaves 0,arcane_boots 4,mekansm 0,pipe 0,force_staff 1,glimmer_cape 1,vanguard 0,crimson_guard 0,dc_vermillion_robe 0,radiance 0,heart 0,bfury -10,skadi -7,satanic -10,moon_shard -10,meteor_hammer 6,starforge 5,dc_spell_prism 10,octarine_core 10,refresher 7,bloodstone 9,veil_of_discord 9,kaya 9,kaya_and_sange 5,yasha_and_kaya 6,dc_timeless_relic 9,dc_devils_will 4,dc_apex 0,wind_waker 5,cyclone 5,aether_lens 9,dc_telescope 3,dc_princes_knife -5,watchers_gaze -8,desolator -10,assault -6,vladmir -7,wraith_band -5,bracer 0,null_talisman 5'.split(',').map(x=>{const[a,b]=x.split(' ');return[a,b/10]}));
const syMemo={};
// -1 only hits gain from it, 1 only spells do
function styItem(id){return syMemo[id+st.hero]??=(()=>{if(!I[id])return 0;if(STI[id]!=null)return STI[id];const g=gives(id),n=tags(IW[id]),h=hero(),m=h.attr;
  const P=(g.dmg||0)+(g.as||0)*.9+(g.crit||0)+(g.hit||0)*.6+(g[m==='uni'?'agi':m]||0)*.2+(n.as||0)*.3+(n.dmg||0)*.2+(n.hit||0)*.3,Q=(g.spell||0)+(g.cdr||0)*.9+(g.cast||0)*.5+(g.ult||0)*.5+(g.mana||0)*.25+(m==='int'?.1:.35)*(g.int||0)+(n.spell||0)*.4+(n.cdr||0)*.3;
  return clamp((Q-P)/Math.max(.55,P+Q),-1,1)})()}
// a skill: cast for its own damage, or part of the attacks
function stySkill(h,n){return syMemo['a'+h.id+n]??=(()=>{const t=abTy(h,n);if(t==='m'||t==='u')return 1;const x=skills(h).find(y=>y.n===n),w=x?.w||{},P=(w.as||0)+(w.hit||0)+(w.dmg||0)+(w.crit||0),Q=(w.spell||0)+(w.cdr||0)*.5+(w.cast||0)*.5;return P+Q<.3?0:clamp((Q-P)/(P+Q),-1,1)*(t==='p'?1:.8)})()}
function stySouv(id,h=hero()){if(SBG[id]!=null)return SBG[id];const b=SB[id];if(b){if(b.s!=null)return b.s;const a=h.ab[b.l[0][0]];return S[id]?.ab?.includes(a?.n)?stySkill(h,a.n):0}const v=bsSouv(id,h);return v[0]+v[1]>.3?clamp((v[1]-v[0])/(v[0]+v[1]),-1,1)*.5:0}
const mine=()=>st.bd?.[st.hero]||{};
// where the build goes: x from -1 to 1, n how much there is to judge by, l the word for it (null while it is too early to say)
let bdKey='',bd_=null;
function bdSee(){const h=hero(),k=st.hero+'|'+st.owned+'|'+st.souvs+'|'+st.augs.map(a=>a.k+a.r);if(k===bdKey)return bd_;bdKey=k;let s=0,n=0;const add=(v,w)=>{s+=v*w;n+=Math.abs(v)*w};
  for(const x of st.owned)if(I[x])add(styItem(x),I[x].p?Math.min(1.2,cost(x)/3500):cost(x)/5000);for(const v of st.souvs)if(S[v])add(stySouv(v,h),.6);
  for(const a of st.augs){const q=aug(a.k);if(q.ab)add(stySkill(h,q.ab),.12*(a.r+1));else if(q.souv)add(stySouv(q.souv,h),.12*(a.r+1))}
  // a little of what this hero deals without a build of its own
  const m=D.dmg?.k?.[h.id]||[50,45,5],p=(m[1]+m[2]-m[0])/100,x=(s+p*.35)/(n+.35);return bd_={x,n,l:n<.7?null:x>.2?1:x<-.2?-1:0}}
const bdSty=()=>{const s=mine().s;if(s!=null)return s;return bdSee().l};
// how hard the build pulls the ratings: fully when you said so, by how clear it is when the guide found out
function bdPull(){const s=mine().s;if(s!=null)return s;const b=bdSee();return b.l?b.l*clamp(.3+(Math.abs(b.x)-.2)*1.1,0,1)*clamp(b.n/2.2,.4,1):0}
// ---- what to build around
const LK=[['q',/damage reduction/],['c',/cooldown reduction|charge restore/],['l',/ability level/],['a',/attack speed|attack damage|bonus damage per/],['h',/heal|lifesteal|regen|barrier/],['m',/speed|movement/],['p',/chance/],['d',/damage|dps|strikes|instances|per second|explosions|armor change/],['t',/duration/],['r',/radius|width|range|spread|distance/],['n',/count|charges|targets|bounce|total|additional|max|attacks|gunners/]];
const lineK=n=>LK.find(x=>x[1].test(n))?.[0]||'x';
// the choice as {k, n name, s style, w(key of an augment) weight 0 to 1, sk names of its skills with their letters}
let bfKey='',bf_=null;
function bdFocus(){const f=mine().f||null,k=st.hero+'|'+f+'|'+st.souvs;if(k===bfKey)return bf_;bfKey=k;return bf_=(()=>{if(!f)return null;const h=hero(),id=f.slice(2);
  if(f[0]==='s'){if(!st.souvs.includes(id)||!S[id])return null;const b=SB[id],sk=(b?.l||[]).map(([i,l])=>[h.ab[i]?.n,l]).filter(x=>x[0]);return{k:f,id,n:S[id].n,s:stySouv(id,h),sk}}
  const a=h.ab.find(x=>x.n===id);if(!a)return null;const d=abTy(h,id)!=='a';return{k:f,n:id,s:stySkill(h,id),sk:[[id,d?'dcnlrtaphm':'cdnltraphm']]}})()}
// how much an augment does for the choice
function bdAug(a){const f=bdFocus();if(!f||a.gen)return 0;const pw=pbAugW(a);if(a.souv)return f.id===a.souv?1:0;if(pw)return pw;const i=f.sk.findIndex(x=>x[0]===a.ab);if(i<0)return f.id&&S[f.id].ab?.includes(a.ab)?.25:0;
  const l=f.sk[i][1],q=a.l.map(x=>l.indexOf(lineK(x[0].toLowerCase()))).filter(x=>x>=0);return q.length?Math.max(.3,1-Math.min(...q)*.17-(f.id?0:.05)):.25}
// what it wants from items: shorter cooldowns, stronger spells, more or harder hits
function bdNeed(){const f=bdFocus();if(!f)return null;const h=hero(),o={};f.sk.forEach(([n,l],i)=>{const q=i?.8:1,c=l.indexOf('c');if(c>=0&&c<3){o.cdr=Math.max(o.cdr||0,(1-c*.25)*q)}const y=stySkill(h,n);
    if(l[0]==='d'||l[1]==='d')if(y>.3){o.spell=Math.max(o.spell||0,q);o.int=.25}else if(y<-.3){o.dmg=.7;o.crit=.5}});
  if(f.s<-.4)Object.assign(o,{as:.8,dmg:.7,crit:.5,hit:.3});if(f.id)for(const[k,v]of Object.entries(sNeed(f.id)))if(k!=='main')o[k]=Math.max(o[k]||0,v*.6);if(!Object.keys(o).length)o.cdr=.5;return o}
let biKey='',bi_=null;
function bdItems(){const f=bdFocus();if(!f)return{};const k=st.hero+f.k;if(k===biKey)return bi_;biKey=k;const w=bdNeed(),P=pool().filter(x=>I[x]),v=P.map(x=>dot(w,gives(x))),m=v.reduce((a,b)=>a+b,0)/v.length,d=Math.sqrt(v.reduce((a,b)=>a+(b-m)**2,0)/v.length)||1,o={};P.forEach((x,i)=>{o[x]=clamp((v[i]-m)/d,-1,2.4)});
  // Aghanim's gives some of its skills an augment or a second part
  const h=hero();if(o.ultimate_scepter!=null&&f.sk.some(([n])=>h.ab.find(a=>a.n===n)?.g.some(g=>g.p==='Scepter')))o.ultimate_scepter=Math.max(o.ultimate_scepter,1.2);if(f.id)for(const x of svRoad(f.id)?.items||[])if(o[x]!=null)o[x]=Math.max(o[x],.6)+.4;
  pbFocusItems().forEach((x,i)=>{if(o[x]!=null)o[x]=Math.max(o[x],1.6-i*.1)});return bi_=o}
// ---- the points
const bdItem=id=>(cfg.dmg?1:.85)*((mine().s?14:8)*bdPull()*styItem(id)*(bdFocus()?.6:1)+6.5*(bdItems()[id]||0));
// rating of an augment after the choice: what serves it climbs toward the top, the rest steps back a little
function bdAugV(a,r,v){const f=bdFocus();if(a.gen)return v;v+=7*bdPull()*(f?.5:1)*(a.ab?stySkill(hero(),a.ab):stySouv(a.souv));if(!f)return v;const w=bdAug(a);if(w<=.3)return v-(w?6:7);const T=40+w*(30+8*r);return v+Math.max(0,T-v)*.85+4*w}
function bdSouv(id){const f=bdFocus();let v=7*bdPull()*(f?.5:1)*stySouv(id);if(!f||f.id===id)return v;v+=pbSouvV(id);const on=S[id]?.ab?.filter(n=>f.sk.some(x=>x[0]===n)).length||0;if(on)v+=6+on*4;else{const w=bdNeed(),g=sGive(id);v+=clamp(dot(w,flow(g))*5,0,8)}return v}
const styWord=s=>s>0?'spell':'right-click';
function bdWhyItem(id){const pq=pwWhy('i',id);if(pq)return pq;const f=bdFocus(),p=bdPull(),y=styItem(id);if(f&&(bdItems()[id]||0)>=.8){const w=bdNeed(),g=gives(id),b=Object.keys(w).map(k=>[k,w[k]*(g[k]||0)]).sort((a,b)=>b[1]-a[1])[0],t={cdr:'Shorter cooldowns',spell:'Stronger spells',int:'Stronger spells',dmg:'More attack damage',as:'More attacks',crit:'Critical hits',hit:'More hits'}[b?.[1]>.05?b[0]:'']||'Suits it';return`${t} for ${f.n}`}
  return Math.abs(p)>=.35&&p*y>=.35?`Fits your ${styWord(p)} build`:''}
function bdWhyAug(a){const f=bdFocus();return f&&bdAug(a)>=.5?`Serves your ${f.n} build`:!f&&a.ab&&Math.abs(bdPull())>=.35&&bdPull()*stySkill(hero(),a.ab)>=.35?`Fits your ${styWord(bdPull())} build`:''}
// ---- the control in the side window
// a held souvenir that carries a combination of its own: worth offering
const bdOffer=()=>{const b=mine().f?null:st.souvs.filter(s=>SB[s]&&S[s]).sort((a,b)=>(svRoad(b)?.v||0)-(svRoad(a)?.v||0)||SB[b].l.length-SB[a].l.length)[0];return b||null};
const LW={d:'damage',c:'short cooldown',r:'reach',t:'duration',n:'more hits',l:'skill levels',a:'attack bonus',h:'healing',m:'speed',p:'chance',q:'less damage lost'};
const bdPlan=(id,h=hero())=>(SB[id]?.l||[]).slice(0,2).map(([i,l])=>`${h.ab[i]?.n} ${LW[l[0]]}`).join(', ');
function bdHtml(){if(!live.on&&!live.shop&&!live.choice)return'';const h=hero(),m=mine(),b=bdSee(),f=bdFocus(),w=['Right-click','Both','Spells'],o=bdOffer(),sb=f?null:svBest();
  const seg=`<div class="seg sty" role="group" aria-label="Kind of build"><button data-sty="" aria-pressed="${m.s==null}">Auto${b.l==null?'':': '+w[b.l+1]}</button>${w.map((t,i)=>`<button data-sty="${i-1}" aria-pressed="${m.s===i-1}">${t}</button>`).join('')}</div>`;
  const chip=(k,p,n,x='')=>`<button class="bf${f?.k===k?' on':''}${x}" data-bf="${esc(k)}" aria-pressed="${f?.k===k}" title="${tip(n,k[0]==='s'?[bdPlan(k.slice(2))&&'Looks for '+bdPlan(k.slice(2)),S[k.slice(2)].d]:['Augments, souvenirs and items for this skill first.'])}">${p}</button>`;
  const chips=st.souvs.filter(s=>S[s]).map(s=>chip('s:'+s,vP(s),S[s].n,s===(sb?.s||o)?' tip':'')).join('')+h.ab.map((a,i)=>a.g.length?chip('a:'+a.n,img('a_'+h.id+'_'+i,a.n),a.n):'').join('');
  let t='';if(f){const g=augBest().filter(x=>bdAug(aug(x.k))>=.5).slice(0,4),B=bdItems(),it=Object.keys(B).filter(x=>I[x].p&&cost(x)>=2000&&B[x]>=.5).map(x=>({x,v:finVal(x,h)+B[x]*4})).sort((p,q)=>q.v-p.v).slice(0,5),r=f.id?svRoad(f.id):null;
      t=`<h2>For ${esc(f.n)}</h2><div class="row au">${g.map(augT).join('')}</div><div class="row">${it.map(q=>small(q.x,{t:tierL(finVal(q.x,h)),has:st.owned.includes(q.x),why:[bdWhyItem(q.x)]})).join('')}</div>${r?`<p class="sm">${r.g<=-2?`More for fun: four of its augments give about ${dmPct(r.g)} damage than four on your best skills.`:r.g>=3?`${svSrc(r)}: with four of its augments about ${dmPct(r.g)} damage.`:'About as much damage as your usual build.'}</p>`:''}`}
    else if(o||sb){const s=sb?.s||o,p=bdPlan(s);if(p)t=`<p class="sm">${esc(S[s].n)} goes with ${esc(p)}. Click it to build around it.</p>`}
  return card('Your build',`${seg}<h2 class="bfh">Build around</h2><div class="bfs">${chips}</div>${t}`,'bd')}
function bdSet(o){(st.bd??={})[st.hero]={...mine(),...o};saveRun();dmReset()}
document.addEventListener('click',e=>{const b=e.target.closest('[data-sty],[data-bf]');if(!b)return;if(b.dataset.sty!=null)bdSet({s:b.dataset.sty===''?null:+b.dataset.sty});else bdSet({f:mine().f===b.dataset.bf?null:b.dataset.bf})});
