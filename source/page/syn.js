/* ---------- what fits together ---------- */
// Roles, 0 to 3: clearing waves, hurting bosses, helping the team. The numbers are judgement from the item texts.
const RI=(()=>{const o={};for(const r of `mjollnir 310 maelstrom 210 gungir 201 butterfly 120 hydras_breath 330 specialists_array 210 satanic 020 ultimate_scepter 220 black_king_bar 010 caduceus 022 phylactery 010 swift_blink 110 skadi 021 manta 120 greater_crit 230 lesser_crit 120 starforge 210 meteor_hammer 210 kaya 110
treads_of_ermacor 120 necronomicon_4 120 necronomicon_3 120 necronomicon_2 110 necronomicon 110 dc_ballista 130 dc_enchanted_quiver 120 dc_timeless_relic 220 dc_fairy_trinket 110 dc_princes_knife 201 dc_spell_prism 221 dc_quickening_charm 111 dc_paladin_sword 120 dc_trident 120 kaya_and_sange 110 sange_and_yasha 010 yasha_and_kaya 110 dc_khanda 030 watchers_gaze 133 desolator 022 dc_apex 220
shivas_guard 202 assault 123 overwhelming_blink 210 harpoon 020 echo_sabre 020 berserkers_sabatons 120 armlet 010 ristuls_devotion 113 vladmir 113 ring_of_basilius 001 buckler 001 headdress 001 dc_penta_edged_sword 130 dc_havoc_hammer 310 dc_giants_ring 310 dc_minotaur_horn 101 dc_vermillion_robe 203 radiance 210 crimson_guard 003 dc_arcanists_armor 003 pipe 003 guardian_greaves 003 arcane_boots 002 mekansm 003 crellas_crozier 101 octarine_core 221 bloodstone 212 veil_of_discord 112 arcane_blink 110
dc_boots_of_bearing 003 dc_tranquil_boots 001 ancient_janggo 002 wand_of_the_brine 112 dc_trickster_cloak 002 solar_crest 002 pavise 001 glimmer_cape 001 dc_devils_will 130 dagon_5 020 dagon_4 020 dagon_3 020 dagon_2 010 dagon 010 dc_telescope 102 monkey_king_bar 130 dc_vindicators_axe 130 mask_of_madness 120 moon_shard 120 slippers_of_the_abyss 120 refresher 220 ethereal_blade 120 bloodthorn 020 orchid 010 bfury 310 devastator 120 witch_blade 020 aghanims_shard 220 force_staff 001`.trim().split(/\s+(?=[a-z])/)){const[k,v]=r.split(' ');o[k]=[+v[0],+v[1],+v[2]]}return o})();
// The role of a souvenir
const SW=Object.fromEntries('eldwurms_heart 210,oyo_malt_draught 000,moon_glaive 310,strygwyrs_tooth 210,tether 003,gummy_vitamin 220,aggrons_lucky_tibia 220,side_gunner 130,clasureme_cloak 000,gorgons_gem 210,spectral_prowlers 211,stormcrafters_armor 200,trample_hooves 310,gatling_core 230,chaotic_sacrifice 110,goblins_greed 000,admirals_cutlass 320,wild_raptors 210,holy_persuasion 100,overload 310,mark 130,healing_hammer 022,tailwind 010,kazurai_katana 130,frostbite_skull 220,veil_of_avernus 200,nishai_totem 300,old_pebble 120,supernova 101,shopkeepers_favor 000,dark_rift_scythe 310,jaw_of_the_vile 010,tag_team 131,purification 212,arcane_bolt 120,lightning_hands 310,berserkers_blood 220,blade_dance 120,bone_guard 210,counter_helix 210,sun_beam 212,caustic_finale 300,runic_infusion 110,curiosity 111,kraken_shell 000,bristleback 210,proximity_mine 210,deploy_turrets 210,fatal_bonds 310,wisp_spirits 120,juxtapose 220,unicycle 200,shukuchi 200,whirling_death 310,healing_ward 002,shadow_wave 003,death_ward 220,froglings 113,fire_remnant 210'.split(',').map(x=>x.split(' ')));
// What some items get stronger from
const IW={mjollnir:'as 1 multi .6',maelstrom:'as 1 multi .6',hydras_breath:'as 1 dmg .5',specialists_array:'dmg 1 as .5',greater_crit:'dmg 1 as .6',lesser_crit:'dmg 1 as .6',dc_giants_ring:'str 1',dc_havoc_hammer:'str 1 cdr .5',dc_khanda:'dmg 1 crit .5',dc_vermillion_robe:'hp 1',crimson_guard:'hp .7',dc_timeless_relic:'debuff .6 int .5',devastator:'int 1',witch_blade:'int 1',dc_paladin_sword:'dmg .7',monkey_king_bar:'as 1',moon_shard:'dmg .8 crit .6 hit .8',refresher:'mana .5',bloodstone:'spell .7',octarine_core:'mana .3 spell .4',dc_princes_knife:'multi 1',bfury:'dmg 1 crit .6',overwhelming_blink:'str 1',dc_ballista:'as .5',watchers_gaze:'as .6'};
const GX={mjollnir:'hit 1',maelstrom:'hit .7',hydras_breath:'hit 1 multi 1',specialists_array:'multi .8',greater_crit:'crit 1',lesser_crit:'crit .7',dc_khanda:'crit .4',dc_penta_edged_sword:'crit .6',dc_ballista:'hit .8',dc_enchanted_quiver:'hit .5',skadi:'hit .4 debuff .5',watchers_gaze:'debuff .6',desolator:'debuff .5',monkey_king_bar:'hit 1',bfury:'multi 1',vladmir:'dmg .4',ristuls_devotion:'dmg .4 spell .2',devastator:'hit .5 debuff .5',witch_blade:'hit .4 debuff .4',dc_timeless_relic:'debuff 1',radiance:'debuff .6',shivas_guard:'debuff .5',gungir:'debuff .6',rod_of_atos:'debuff .3',refresher:'cdr .8 heal .7',mekansm:'heal .7',guardian_greaves:'heal 1',dc_boots_of_bearing:'heal 1',dc_tranquil_boots:'heal .6',pipe:'heal .8',wand_of_the_brine:'heal 1',ethereal_blade:'spell .5',mage_slayer:'hit .3 debuff .4',veil_of_discord:'spell .5 debuff .3',bloodstone:'spell .4'};
const UN={dmg:60,as:70,str:30,agi:30,int:30,hp:400,mana:400,heal:14,armor:12,ms:70,cdr:18,spell:12,range:200};
const tags=s=>{const o={},a=(s||'').split(' ');for(let i=0;i+1<a.length;i+=2)o[a[i]]=+a[i+1];return o};
const giveMemo={};
function gives(id){return giveMemo[id]??=(()=>{const o=tags(GX[id]),add=(k,v)=>{o[k]=Math.min(1.4,(o[k]||0)+v/UN[k])};
  for(const s of I[id]?.s||[]){const n=Math.max(...(s.match(/\d+(\.\d+)?/g)||[0]).map(Number)),t=s.toLowerCase().replace(/^\+?[\d./%]+\s*/,'');
    if(/^damage|^bonus damage/.test(t))add('dmg',n);else if(t==='attack speed')add('as',n);else if(t==='strength')add('str',n);else if(t==='agility')add('agi',n);else if(t==='intelligence')add('int',n);
    else if(t==='all attributes'){add('str',n);add('agi',n);add('int',n)}else if(t==='selected attribute'){const m=hero().attr;add(m==='uni'?'str':m,n)}
    else if(t==='health')add('hp',n);else if(t==='mana')add('mana',n);else if(t==='hp regen')add('heal',n);else if(t==='armor')add('armor',n);else if(/^mov?e(ment)? speed/.test(t))add('ms',s.includes('%')?n*4:n);else if(t==='cooldown reduction')add('cdr',n);else if(t==='spell amplification')add('spell',n);else if(t==='attack range'||t==='melee attack range')add('range',n)}
  return o})()}
const swMemo={};
function souvInfo(id){return swMemo[id]??=(()=>{const m=SW[id];if(m)return{r:[...m].map(Number)};
  // a hero's own souvenir: read it from its text
  const d=(S[id]?.d||'').toLowerCase(),r=[1,1,0];
  if(/within|nearby|radius|area|cleave|bounce|each enemy|all enemies|every enem/.test(d))r[0]=2;if(/captain|critical|permanent|per second|bonus damage|more damage|attack damage/.test(d))r[1]=2;if(/\ball(y|ies|ied)\b/.test(d))r[2]=2;
  return{r}})()}
const dot=(w,g)=>{let s=0;for(const k in w){const q=k==='main'?(hero().attr==='uni'?'str':hero().attr):k;s+=w[k]*(g[q]||0)}return s};
const HELPERS=['dazzle','oracle','crystal_maiden','keeper_of_the_light','largo'];
// the coming fight decides whether waves or the boss count more
function roleVal(r){const k=D.rounds[st.round].kind,boss=k==='boss'||k==='final',t=(HELPERS.includes(st.hero)?1.15:.85)*teamNeed();return Math.max(r[0]*(boss?.65:1),r[1]*(boss?1:st.round>=10?.95:.8),r[2]*t,(r[0]*.55+r[1]*.55)*(boss?.95:1))}
const roleOf=r=>{const m=Math.max(...r);return m<1?[]:['w','b','t'].filter((x,i)=>r[i]===m||r[i]>=2)};
/* What works together. Every skill, souvenir, item and augment says what it needs and what it brings (attack damage, casts, debuffs, a
   pulled group, healing an ally, ...). The skills together make the hero's profile, and augments and souvenirs on a skill make it count for more. */
let TG=null;const cbMemo={};
function pack(t){if(t in cbMemo)return cbMemo[t];TG??=Object.fromEntries((D.combo?.k||'').split(' ').map(x=>[x[0],x.slice(1)]));const o={};for(const m of t.matchAll(/(-?)([A-Za-z])(X|\d)/g))o[TG[m[2]]]=(m[1]?-1:1)*(m[3]==='X'?1:m[3]/10);return cbMemo[t]=o}
const sNeed=id=>pack((D.combo?.s[id]||'>').split('>')[0]),sGive=id=>pack((D.combo?.s[id]||'>').split('>')[1]);
const skills=h=>(D.combo?.a[h.id]||'').split(';').map((x,i)=>{const p=x.split('>');return{n:h.ab[i]?.n,w:pack(p[0]),g:pack(p[1]||''),k:+p[2]||0}});
// more cooldown reduction means more casts, more attack speed more hits
function flow(g){const o={...g},a=(k,f,q)=>{if(g[f])o[k]=(o[k]||0)+g[f]*q};a('cast','cdr',.5);a('ult','cdr',.5);a('hit','as',.5);a('move','ms',.3);return o}
const plus=(o,g,q)=>{for(const k in g)o[k]=(o[k]||0)+g[k]*q;return o};
const pfMemo={};
// the bare hero
function bare(h){return pfMemo[h.id]??=(()=>{const w={},g={[h.attr==='uni'?'str':h.attr]:.8},p=h.dt==='p';plus(g,{str:.3,agi:.3,int:.3,dmg:p?.9:.3,as:p?.6:.2,hit:p?.6:.2},1);if(h.atk==='melee')plus(g,{melee:1,tank:.3},1);else g.range=.4;
  const l=skills(h),q=l.reduce((s,x)=>s+x.k,0)||1;for(const x of l){plus(w,x.w,x.k*2.2/q);plus(g,x.g,x.k*2.2/q)}return{w,g}})()}
// what an augment brings: a shorter cooldown means casts, more radius or targets more of what the skill does anyway
function augGives(k,r){const a=aug(k),o={},q=(r+1)/4;if(a.gen)return o;const l=a.l.filter(x=>nz(x[1][r])).map(x=>x[0].toLowerCase()).join(' '),s=a.ab?skills(hero()).find(x=>x.n===a.ab):null,g=s?.g||(a.souv?sGive(a.souv):{});
  if(/cooldown|charge|restore time/.test(l))plus(o,g.ult>.3?{ult:1}:{cast:.7},q);if(/radius|range|width|target|bounce|duration|count|spread/.test(l))for(const t of['debuff','multi','ally','heal','group','illu'])if(g[t])o[t]=(o[t]||0)+g[t]*.6*q;
  if(/heal|lifesteal|regen/.test(l))plus(o,{heal:.7},q);if(/attack speed/.test(l))plus(o,{as:.7},q);if(/move.*speed|movement/.test(l))plus(o,{ms:.6,move:.3},q);if(/critical/.test(l))plus(o,{crit:.6},q);if(/armor/.test(l))plus(o,{armor:.5},q);if(/spell amp/.test(l))plus(o,{spell:.6},q);if(/barrier/.test(l))plus(o,{ally:.3,tank:.3},q);if(/mana (re|cost)/.test(l))plus(o,{mana:.3},q);
  return o}
// how much more a skill counts because of the augments and souvenirs on it
function boost(n){let v=0;for(const a of st.augs)if(aug(a.k).ab===n)v+=(a.r+1)*.12;for(const s of st.souvs)if(S[s]?.ab?.includes(n))v+=.5;return Math.min(1.6,v)}
let ownKey='',own_=null;
// everything you hold: [what, needs, brings]
function held(){const k=st.hero+'|'+st.owned+'|'+st.souvs+'|'+JSON.stringify(st.augs);if(k===ownKey)return own_;ownKey=k;const l=[];
  for(const x of new Set(st.owned))if(I[x])l.push({i:x,w:tags(IW[x]),g:flow(gives(x))});for(const s of st.souvs)if(S[s])l.push({s,w:sNeed(s),g:flow(sGive(s))});
  for(const a of st.augs)l.push({a:a.k,r:a.r,w:{},g:augGives(a.k,a.r)});for(const x of skills(hero())){const b=boost(x.n);if(b)l.push({ab:x.n,w:plus({},x.w,b),g:plus({},x.g,b*.5)})}return own_=l}
// how well something with these needs and gifts goes with what you hold, best partners first
function links(w,g,not){const o=[];for(const x of held()){if(not&&not(x))continue;const v=dot(w,x.g)+dot(x.w,g);if(Math.abs(v)>.08)o.push({...x,v})}return o.sort((a,b)=>b.v-a.v)}
const sumV=l=>l.reduce((s,x)=>s+x.v,0);
// how a hero's bare profile takes to a thing, against the others of its kind (-2 to 2)
const zMemo={};
function native(kind,id,h){const m=zMemo[kind+h.id]??=(()=>{const b=bare(h),bg=flow(b.g),o={},grp={};const put=(k,c,w,g)=>{(grp[c]??=[]).push(k);o[k]=dot(w,bg)+dot(b.w,g)};
    if(kind==='s')for(const s of new Set([...h.so,...h.fx]))put(s,S[s]?.h?'own':'any',sNeed(s),flow(sGive(s)));else for(const t of pool(h))if(I[t].p)put(t,'i',tags(IW[t]),flow(gives(t)));
    for(const c in grp){const v=grp[c].map(k=>o[k]),a=v.reduce((s,x)=>s+x,0)/v.length,d=Math.sqrt(v.reduce((s,x)=>s+(x-a)**2,0)/v.length)||1;for(const k of grp[c])o[k]=clamp((o[k]-a)/d,-2,2)}return o})();return m[id]||0}
function fits(id){const g=flow(gives(id)),o=[];for(const s of st.souvs)if(S[s]){const v=dot(sNeed(s),g)+dot(tags(IW[id]),flow(sGive(s)));if(v>.25)o.push({s,v})}return o.sort((a,b)=>b.v-a.v)}
// Win rates worked into one number per item and souvenir: 6,000 to 79,000 runs a hero plus a smaller sample of stronger
// players, with the part taken off that an item owes only to its price (dear items stand in runs that went well anyway).
const rtMemo={};
function rate(h){return rtMemo[h.id]??=(()=>{const x=D.rate?.[h.id],o={i:{},s:{}};if(!x)return o;const put=(m,l,t)=>{if(t.length===l.length*2)l.forEach((k,i)=>{m[k]=+t.substr(i*2,2)})};
  put(o.i,[...new Set([...h.it,...h.an,...Object.keys(h.si)])].filter(k=>I[k]?.p),x[0]);put(o.s,[...new Set([...h.so,...h.fx])],x[1]);return o})()}
// something you hold already does the same job
const AURA=[['vladmir','ristuls_devotion'],['mekansm','guardian_greaves'],['pipe','dc_vermillion_robe'],['ancient_janggo','dc_boots_of_bearing'],['cyclone','wind_waker']];
function twice(id){if(!I[id]?.p||st.owned.includes(id))return 0;let v=0;const own=[...new Set(st.owned)].filter(x=>I[x]?.p);
  if(own.some(x=>contains(x,id)))v=30;
  if(BOOTS.includes(id)&&own.some(x=>BOOTS.includes(x)&&!contains(id,x)))v=Math.max(v,28);
  if(AURA.some(a=>a.includes(id)&&a.some(x=>x!==id&&own.includes(x)&&!contains(id,x))))v=Math.max(v,22);return v}
function synergy(id){const h=hero(),l=links(tags(IW[id]),flow(gives(id)),x=>x.i&&(x.i===id||!I[x.i].p)),p=f=>sumV(l.filter(f));
  let v=clamp(p(x=>x.s)*6,-10,14)+clamp(p(x=>x.i)*2,-3,7)+clamp(p(x=>x.ab||x.a)*2.5,-4,9);for(const a of st.augs)if(a.k==='g:active'&&I[id].cd)v+=1;
  return v+native('i',id,h)*(h.si[id]?1:2)}
let fvKey='',fv={};
// act 1: how runs did that held this item after the first boss, compared with other items of the same cost (317,000 replays, dc-build-brain,
// December 2026, Jester and harder). Better teams also buy better, so only a part of the difference counts, and only as a small push
const EARLY={vladmir:2.5,consecrated_wraps:2.5,dc_vambrace:2.5,cloak:1.8,splintmail:1.4,ogre_axe:1.2,staff_of_wizardry:1.1,lesser_crit:1.0,claymore:0.9,blade_of_alacrity:0.8,void_stone:0.8,ancient_janggo:0.7,broadsword:0.6,maelstrom:-0.6,yasha:-0.7,mithril_hammer:-0.8,falcon_blade:-0.8,ring_of_health:-0.9,quarterstaff:-1.0,aether_lens:-1.1,veil_of_discord:-1.1,pers:-1.3,sange:-1.5,mekansm:-1.5,talisman_of_evasion:-1.6,vanguard:-1.9};
const early=id=>st.round<4&&!cfg.dmg?EARLY[id]||0:0;
function finVal(id,h){if(cfg.dmg)return dmFin(id,h);const b=rate(h).i[id]??(id==='aghanims_shard'&&h.si[id]?clamp(47+clamp(shrink(h,h.si[id])*2.5,-12,14)+h.si[id][0]*.2,25,80):Math.min(52,finVal0(id,h)));if(h!==hero())return b;const k=st.hero+'|'+st.owned+'|'+st.souvs+'|'+st.round+'|'+st.augs.length+'|'+(live.boss?.n||'')+st.team.map(a=>a.h+a.it)+safeKey();if(k!==fvKey){fvKey=k;fv={}}
  return fv[id]??=pwItem(id,clamp(58+(b+(RI[id]?roleVal(RI[id])*3.5-5.5:-3)-59)*1.4+synergy(id)+svItem(id)+cmItem(id)+bdItem(id)-twice(id)+bossVal(id)+teamVal(id)+safeVal(id)-(teamHas(id)?16:0)+sockAdj(id),4,99))}
// how many shops it takes until the gold is there
function shops(c){let g=st.gold,k=0;for(let i=st.round;g<c&&i<13;i++){g+=D.rounds[i].gold;k++}return g<c?9:k}
const soon=c=>[1,.98,.95,.91,.87,.83,.79,.75,.72,.6][shops(c)];
// the item you are building right now
let foKey='',fo=null;
function focus(){const k=st.hero+'|'+st.owned+'|'+st.souvs+'|'+st.round;if(k===foKey)return fo;foKey=k;fo=null;let b=0;const h=hero();for(const t of pool(h)){if(!I[t].p||st.owned.includes(t))continue;const n=need(t,st.owned);if(!n.used)continue;const v=finVal(t,h)+34*n.used/(n.used+n.cost);if(v>b){b=v;fo=t}}return fo}
// lives, as measured over some 4,000 replays: they decide the finale, before act 3 an item is usually worth more
function lifeVal(){const l=st.lives,r=st.round;if(r>=13)return l<=1?97:l===2?50:20;if(r>=10)return l<=0?97:l===1?60:20;
  if(l<=0)return (r===3&&st.gold>=900)||(r===8&&st.gold>=2500)?92:55;return l===1?34:18}
/* ---------- souvenirs that make each other stronger ---------- */
// How strongly two souvenirs work together, read from their texts: 3 changes how you play, 2 is strong, 1 helps, -2 means one undoes the other.
// First group @ second group @ strength @ reason. The first rule that fits a pair counts.
const SETS=`dancing_dragon@brightest_core@3@Dragon Slave drops many Light Strike Arrays, and each one shoots fireballs.
bandits_net@conifer_caltrops@3@Every tree planted while you run becomes a mine.
wingmans_badge@aviators_radio@3@Homing Missiles call in strikes, and each strike brings wingmen.
rage_band@hypnotic_salts@2@Longer Battle Trance keeps your Fervor stacks working.
trick_hatchets@berserkers_kit@3@More axes, and every axe that hits also attacks.
rampage_paws@dirty_claws@3@Every Earthshock during Enrage adds Fury Swipes.
bear_scouts_sash@dirty_claws@2@Cubs and Earthshock stack the same Fury Swipes.
deadeye_flintlocks@restless_round@3@Your attacks fire Dead Shots, and each hit raises a revenant.
revenant_charm@restless_round@1@Both lean on The Calling.
bottomless_gullet,frogling_flippers@frogling_flippers,stomping_metronome@3@More Strength and more Frogstomps multiply each other.
solar_battery@sunward_armor@3@Every charged attack becomes a Starbreaker smash.
gleaming_hammer@pulsar_explosion@2@Both build on Solar Guardian and the hammer.
bloated_bilesac@fertile_wraps@3@Dying enemies spawn horrors, and the horrors explode.
springstep_boots@tempest_wraps@3@More Fury combos, and every combo shortens your cooldowns.
autocannon@dragon_shells@3@Mortimer Kisses fires Scatterblasts, and each one burns.
captains_wheel@tiny_boat@3@Torrent sends ships, and ships bring Torrents.
sea_legs@tiny_boat,captains_wheel@2@More Torrents trigger more ships.
sea_legs@claddish_cutlass@1@The extra speed lays more Torrents.
heavy_dice@planeshifting_gauntlets@3@Better odds for a bash that can chain without end.
heavy_dice@frenzied_whistle,imperators_regalia@2@Many more bashes, and each can chain and heal.
frenzied_whistle@imperators_regalia,trample_hooves,proximity_mine@2@Charging back and forth covers a lot of ground.
planeshifting_gauntlets@tag_team,aggrons_lucky_tibia@2@It raises the odds of random effects.
pyrebrand@purification@3@Regeneration burns enemies twice.
pyromancers_flint@purification@3@Every spell also heals, and every heal deals damage.
pyromancers_flint@fatespinners_threads@2@Extra Purifying Flames are reflected as damage.
attunement_core@double_bubble,blastfire_wraith,gatling_core@2@A lasting second self doubles it.
double_bubble@gatling_core,side_gunner,kazurai_katana,wisp_spirits@2@The field adds damage, speed and range for standing still.
blastfire_wraith,seed_repeater,hexbloom_orchid,drum_magazine@gatling_core@3@Huge attack speed sets it off again and again.
scattering_prism@moon_glaive,kazurai_katana,lightning_hands@3@Whirlwind hits the whole room, and each arrow carries it.
emberfall_gauntlets@lightning_hands,side_gunner@2@Piercing fireballs give every attack more targets.
smoldering_soul,brightest_core@gatling_core,moon_glaive,side_gunner@2@More attacks carry the burn and the fireballs to more enemies.
spread_shooter@moon_glaive,lightning_hands,side_gunner@2@Extra shots carry the attack effect to more enemies.
napalm_array@old_pebble,gatling_core,side_gunner@2@The fire burns for a share of your attack damage.
pocket_mirror@aggrons_lucky_tibia,quantum_knuckles@3@Every extra cast makes another copy of you.
raging_rotor@nishai_totem,whirling_death,deploy_turrets,froglings@3@Counter Helix has no cooldown, so each activation is a cast that sets it off.
raging_rotor@red_mist_war_drum@2@Taunted enemies spin you, and you spin yourself in between.
red_mist_war_drum@bristleback,whirling_death,kraken_shell@2@Taunted enemies feed everything that needs you to be hit.
bladed_fletchettes@kazurai_katana,lightning_hands@2@Every evaded attack fires an arrow with your effects.
barbed_plate@bristleback,oyo_malt_draught,warped_saw@2@You stand in the crowd that builds your chakrams.
whirlwind_rig@nishai_totem,deploy_turrets@1@Timber Chain keeps you casting in the middle of them.
aether_echoes,total_rebuke,dimensional_blade@fire_remnant@2@Every teleport leaves a Fire Remnant.
aether_echoes@dimensional_blade@2@Each Astral Step pulls, then your attacks cleave.
reverberating_gloves@moon_glaive,old_pebble,lightning_hands@2@The barrier turns into attack speed for it.
total_rebuke,claddish_cutlass@old_pebble@2@It hits for your attack damage.
legion_standard@colosseum@2@Soldiers fight inside your Arena.
sunburst_quiver@gatling_core,side_gunner,moon_glaive@2@Magic damage on every attack wants many attacks.
stonehall_gauntlet@kazurai_katana,old_pebble,jaw_of_the_vile@2@Counter attacks carry your damage and lifesteal.
serpent_locket@gummy_vitamin,side_gunner@1@More attacks use up more Poison Sting.
miasma_fang@fatal_bonds@2@The spreading poison is shared between bonded enemies.
fatespinners_threads@froglings@1@Both keep your allies fighting.
meteoric_lodestone@solar_mirror,fatal_bonds@2@Meteors into a gathered crowd.
chilling_cane@arctic_coat,deploy_turrets@2@Everything you cast deals 20% more.
wizards_staff@aggrons_lucky_tibia,gorgons_gem@2@Each cast and all your Intelligence feed Spirit Form.
gorgons_gem@berserkers_blood@-2@Without mana there is no barrier.
overload@berserkers_blood@-2@Without mana the Hat does nothing.
gorgons_gem@admirals_cutlass,wild_raptors,gummy_vitamin,supernova,sun_beam,bottomless_gullet,frogling_flippers@-2@Your Strength becomes Intelligence, and this needs Strength.
gatling_core@trample_hooves,tailwind,spectral_prowlers,proximity_mine@-2@Moving removes the attack speed.
gorgons_gem@arcane_bolt@3@All your Strength becomes Intelligence, and the bolt hits for 150% of it.
gorgons_gem@stormcrafters_armor@3@The blast deals 300% of your Intelligence.
gorgons_gem@overload,lightning_hands,deploy_turrets,frostbite_skull@2@More Intelligence and mana feed it.
overload@lightning_hands@1@Spells load your attacks, and attacks chain.
gatling_core@moon_glaive,lightning_hands,kazurai_katana,juxtapose,blade_dance,healing_hammer@3@Up to 200 attack speed sets it off again and again.
gatling_core@gummy_vitamin,overload,counter_helix,tag_team,eldwurms_heart@2@Up to 200 attack speed feeds it.
moon_glaive@kazurai_katana,healing_hammer,old_pebble,side_gunner@2@Every bounce spreads the damage of the attack.
side_gunner@old_pebble,mark,kazurai_katana@2@The gunner copies your attack.
juxtapose@tag_team,old_pebble,counter_helix@2@Copies share your attack damage.
mark,blade_dance@old_pebble@2@Critical hits multiply the extra base damage.
old_pebble@counter_helix,trample_hooves,dark_rift_scythe,healing_hammer,kazurai_katana@2@It deals a share of your attack damage.
dark_rift_scythe@tag_team,blade_dance,jaw_of_the_vile@2@Big hits cleave through the crowd.
eldwurms_heart@old_pebble,kazurai_katana,mark@1@Dragon attacks splash.
purification@berserkers_blood,healing_ward,shadow_wave,healing_hammer,tether@3@Every heal also deals damage around it.
purification@jaw_of_the_vile,strygwyrs_tooth,sun_beam,froglings,oyo_malt_draught,gleaming_hammer,bloody_stew,swan_song_score@2@Its healing also deals damage.
tether@healing_ward,strygwyrs_tooth,jaw_of_the_vile,shadow_wave@1@Your ally gets 40% of the healing.
fatal_bonds@caustic_finale,frostbite_skull@3@Each debuff bonds the crowd, and every hit is shared.
fatal_bonds@kazurai_katana,death_ward,deploy_turrets,lightning_hands,arcane_bolt@2@Every hit is shared between the bonded.
frostbite_skull@lightning_hands,arcane_bolt,wisp_spirits,deploy_turrets@2@Many magic hits stack Frostbite fast.
caustic_finale@frostbite_skull,kazurai_katana,berserkers_blood,wild_raptors,proximity_mine,tag_team@2@Everything it touches explodes on death.
aggrons_lucky_tibia@death_ward@2@A refreshed ultimate brings a second ward.
aggrons_lucky_tibia@deploy_turrets,whirling_death,nishai_totem,froglings,overload,curiosity@2@Refreshed spells set it off more often.
deploy_turrets,nishai_totem,whirling_death,froglings,overload,curiosity@deploy_turrets,nishai_totem,whirling_death,froglings,overload,curiosity@1@One cast sets off both.
tailwind@trample_hooves,spectral_prowlers,proximity_mine@3@Uncapped speed covers ground, and ground is damage.
trample_hooves,spectral_prowlers@proximity_mine,trample_hooves,sea_legs@2@Running around does the work.
trample_hooves@shukuchi,unicycle@2@The speed burst turns into damage.
bristleback@veil_of_avernus,kraken_shell,whirling_death,shadow_wave,oyo_malt_draught@2@You can stand in the crowd that sets it off.
stormcrafters_armor@veil_of_avernus,bristleback,counter_helix@1@Both want you to be hit.
veil_of_avernus@jaw_of_the_vile,bottomless_gullet,old_pebble@1@You last longer up front.
bone_guard,holy_persuasion@goblins_greed,strygwyrs_tooth,jaw_of_the_vile,froglings@1@Kills pay twice.`.split('\n').map(l=>l.split('@')).map(l=>[l[0].split(','),l[1].split(','),+l[2],l[3]]);
const prMemo={};
function pair(a,b){const p=pair0(a,b);if(cfg.dmg){const m=Math.round(dmPair(a,b));return m>0&&p.v>=0?{...p,v:Math.max(p.v,m>=3?2:1),t:p.t||`Measured: together about ${m}% more damage.`}:m<0&&p.v<=1?{v:0}:p}const q=p.v<0?null:V3[st.hero]?.p.find(x=>x[0]===a&&x[1]===b||x[0]===b&&x[1]===a);if(!q)return p;const n=q[2]>=20?2:1;return{v:Math.max(p.v,n),t:p.v>=n?p.t:`Runs with both won far more often on ${hero().n}.`,m:1}}
function pair0(a,b){const k=a<b?a+'|'+b:b+'|'+a;if(k in prMemo)return prMemo[k];if(a===b)return prMemo[k]={v:0};const r=SETS.find(([x,y])=>(x.includes(a)&&y.includes(b))||(x.includes(b)&&y.includes(a)));if(r)return prMemo[k]={v:r[2],t:r[3]};
  // two souvenirs that change the same skill
  const s=S[a]?.ab?.find(x=>S[b]?.ab?.includes(x));return prMemo[k]=s?{v:1,t:`Both change ${s}.`}:{v:0}}
const poolS=h=>[...new Set([...h.so,...h.fx])].filter(x=>S[x]);
let siKey='',si={};
// how good a souvenir is alone on this hero
function solo(id){const k=st.hero+'|'+st.round+'|'+st.diff;if(k!==siKey){siKey=k;si={}}return si[id]??=(()=>{const keep=[st.souvs,st.augs,st.owned];st.souvs=[];st.augs=[];st.owned=[];try{return souvScore1(id).v}finally{[st.souvs,st.augs,st.owned]=keep}})()}
let bsKey='',bs_=null;
// the best sets of three for this hero that start from what you have (the two that matter most, when there are more)
function bestSets(){const key=st.hero+'|'+st.souvs+'|'+st.round+'|'+st.diff;if(key===bsKey)return bs_;bsKey=key;const h=hero(),P=poolS(h),own=st.souvs.filter(s=>S[s]),o=[];
  const bond=(a,b)=>Math.max(0,pair(a,b).v),two=own.length<2?own:own.map(a=>({a,v:solo(a)/20+own.reduce((s,b)=>s+bond(a,b),0)})).sort((x,y)=>y.v-x.v).slice(0,2).map(x=>x.a);
  const core=two.length>1&&pair(...two).v<0?two.slice(0,1):two;
  const add=l=>{const a=l.reduce((s,x)=>s+solo(x),0)/3;let v=a,n=0;for(let i=0;i<3;i++)for(let j=i+1;j<3;j++){const q=pair(l[i],l[j]).v;v+=q*4;if(q>0)n++}if(n>1||(core.length&&n))o.push({l,v,t:a+(v-a)*.5})};
  const free=P.filter(x=>!own.includes(x));
  if(core.length===2)for(const x of free)add([...core,x]);else for(let i=0;i<free.length;i++)for(let j=i+1;j<free.length;j++)if(core.length)add([core[0],free[i],free[j]]);else for(let k=j+1;k<free.length;k++)add([free[i],free[j],free[k]]);
  o.sort((a,b)=>b.v-a.v);const out=[];for(const x of o){if(out.every(y=>y.l.filter(z=>x.l.includes(z)&&!core.includes(z)).length<(core.length?1:2)))out.push(x);if(out.length>3)break}return bs_=out}
// what a souvenir adds to a set: with what you hold in full, with what may still come in part
function setVal(id){const own=st.souvs.filter(s=>S[s]&&s!==id),w=[];let v=0;const now=own.map(s=>({s,...pair(id,s)})).filter(x=>x.v);
  for(const x of now){v+=x.v>0?[0,5,11,18][x.v]:-14;w.push(x)}
  if(st.round<9){const next=poolS(hero()).filter(s=>s!==id&&!own.includes(s)&&solo(s)>=50).map(s=>pair(id,s).v+own.reduce((q,o)=>q+Math.max(0,pair(o,s).v)*.3,0)).sort((a,b)=>b-a).slice(0,4);v+=next.reduce((q,x)=>q+x,0)*(st.round<4?.8:.45)-(st.round<4?3:1.5)}
  return{v:clamp(v,-22,30),w:w.sort((a,b)=>b.v-a.v)}}
function souvScore(id){const b=souvScore1(id);if(b.v<=3)return b;const s=setVal(id),w=s.w.filter(x=>x.t);
  const v=clamp(b.v+s.v+bdSouv(id)+cmSouv(id)+pwSouv(id),4,99),y=[...cmWhySouv(id),...svSay(b.why,v)];return{...b,v,why:pwWhy('s',id)?[why(pwWhy('s',id)+'.','game'),...y]:w.length?[...w.slice(0,2).map(x=>why(`With ${S[x.s].n}: ${x.t}`,'tip')),...y]:y,set:s.w}}
function souvScore1(id){if(cfg.dmg)return dmSouv(id);const b=souvScore0(id);if(b.v<=3)return b;const h=hero(),q=souvInfo(id),l=links(sNeed(id),flow(sGive(id)),x=>x.s===id),n=native('s',id,h);
  // measured win rates count, but how it goes with the hero, the items, the augments and the other souvenirs counts as much
  let tm;const v=56+(b.v+roleVal(q.r)*2-53)*1.3+n*(h.ss[id]?5:9)+clamp(sumV(l)*5,-14,24)+(tm=souvTeam(id)).v+Math.min(5,(+V3[st.hero]?.s[id]||0)*.25)+svWin(id,h);
  const w=l.filter(x=>x.v>.3&&!x.a).slice(0,3).map(x=>x.i?I[x.i].n:x.s?S[x.s].n:x.ab);const tw=teamWhy(tm.p,1.8),ww=w.length?[why(`Goes with your ${w.join(', ')}.`,'tip')]:[];return{v:clamp(v,4,99),why:[...ww,...svWhy(id,v),...(tw?[why(tw+'.','tip')]:[]),...b.why],l}}
// The shop first picks a skill or souvenir and then one of its augments (dark_carnival_game_mode.vdata): each skill counts 1, the innate a half, each
// souvenir 1. Every augment already in a socket adds a quarter to its own skill, up to a limit that grows with the stages.
// So an augment on a strong skill brings more of the same, and one on a weak skill crowds the strong ones out
const MOREW=[0,0,0,.25,.25,.5,.5,.75,.75,1,1,1.5,1.5,2];let bkKey='',bk_=null;
const bucket=a=>a.gen?null:a.ab?'a:'+a.ab:'s:'+a.souv;
function buckets(){const k=st.hero+'|'+st.souvs+'|'+st.augs.length;if(k===bkKey)return bk_;bkKey=k;const h=hero(),o={},mid=l=>l.reduce((s,x)=>s+x,0)/l.length;
  h.ab.forEach((a,i)=>{if(a.g.length)o['a:'+a.n]={v:mid(a.g.map((g,j)=>augBase(`a:${h.id}:${i}:${j}`,2).v))}});for(const s of st.souvs)if(S[s]?.g?.length)o['s:'+s]={v:mid(S[s].g.map((g,i)=>augBase(`s:${s}:${i}`,2).v))};
  for(const x of st.augs){const b=o[bucket(aug(x.k))];if(b)b.n=(b.n||0)+1}// skills that still need Aghanim's do not count for the middle
  const l=Object.keys(o).filter(x=>x[0]==='a'&&o[x].v>20).map(x=>o[x].v);return bk_={o,avg:l.length?mid(l):50}}
function steer(k){const B=buckets(),b=B.o[bucket(aug(k))],r=st.round;if(!b||r>=12||(b.n||0)*.25>=MOREW[Math.min(13,r+3)])return 0;return clamp((b.v-B.avg)/7,-1,1)*3*(1-r/14)}
const augBase=(k,r)=>cfg.dmg?dmAug(k,r):augScore0(k,r);
function augScore(k,r){const b=augBase(k,r);if(b.v<=16)return b;const a=aug(k),h=hero(),la=leanAdj(a);let v=steer(k)+la+svAug(a)+cmAug(a,k);v+=pwAug(a,k);const bw=pwWhy('a',k)||bdWhyAug(a)||cmWhyAug(a,k);if(bw)b.why.unshift(why(bw+'.','tip'));if(Math.abs(la)>=3)b.why.push(leanWhy(a,la));if(v>=1.5)b.why.push(why(`Once it is in a socket, shops offer more ${a.ab||S[a.souv].n} augments.`,'game'));const g=augGives(k,r),hl=held(),w=[];
  const l=a.l.map(x=>x[0].toLowerCase()).join(' ');if(/damage|cooldown|charge|count|critical|projectile|bounce|attack speed/.test(l))v+=2;if(!cfg.dmg&&/heal|barrier|all(y|ies)/.test(l))v+=HELPERS.includes(st.hero)?5:2;
  // souvenirs that change this skill, and souvenirs and items that live on what the augment brings
  const on=a.ab?st.souvs.filter(s=>S[s]?.ab?.includes(a.ab)):[];if(on.length){v+=6+2*r+(on.length-1)*3;w.push(...on.map(s=>S[s].n))}
  let u=0;for(const x of hl)if(x.s||x.i){const d=dot(x.w,g);u+=d*(x.s?9:4);if(d>.25&&x.s&&!on.includes(x.s))w.push(S[x.s].n)}v+=clamp(u,-5,12);
  // and the skill itself is fed by what you hold
  const s=a.ab?skills(h).find(x=>x.n===a.ab):null,nd=s?s.w:a.souv?sNeed(a.souv):null;if(nd){let f=0;for(const x of hl)if((x.i&&I[x.i].p)||(x.s&&x.s!==a.souv))f+=dot(nd,x.g);v+=clamp(f*1.6,-3,8)*(.5+.17*r)}
  const tm=cfg.dmg?{v:0,p:[]}:augTeam(k,r),tw=teamWhy(tm.p,1.8);v+=tm.v;if(tw)b.why.unshift(why(tw+'.','tip'));
  return{v:clamp(bdAugV(a,r,b.v+v),2,99),why:w.length?[why(`Goes with your ${[...new Set(w)].slice(0,3).join(', ')}.`,'tip'),...b.why]:b.why}}
// an augment for one of the souvenirs you have, which one is not known: the middle of what it could be; early on another souvenir is worth more
function souvAug(r){const v=st.souvs.flatMap(s=>(S[s]?.g||[]).map((g,i)=>augScore('s:'+s+':'+i,r).v));return v.length?v.reduce((a,b)=>a+b,0)/v.length-(st.round<8?10:0):4}
const TN='SABCD',tierNo=v=>v>=77?0:v>=67?1:v>=55?2:v>=42?3:4,tierL=v=>TN[tierNo(v)];
