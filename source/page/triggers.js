/* Shared by the live page and the manual field guide. */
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

const LK=[['q',/damage reduction/],['c',/cooldown reduction|charge restore/],['l',/ability level/],['a',/attack speed|attack damage|bonus damage per/],['h',/heal|lifesteal|regen|barrier/],['m',/speed|movement/],['p',/chance/],['d',/damage|dps|strikes|instances|per second|explosions|armor change/],['t',/duration/],['r',/radius|width|range|spread|distance/],['n',/count|charges|targets|bounce|total|additional|max|attacks|gunners/]];
const lineK=n=>LK.find(x=>x[1].test(n))?.[0]||'x';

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
blastfire_wraith,seed_repeater,hexbloom_orchid@gatling_core@3@Huge attack speed sets it off again and again.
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

const pbOf=id=>S[id]&&D.pb?.s[id]||null;

const pbLink=(a,b)=>(pbOf(a)?.[9].find(x=>x[0]===b)||pbOf(b)?.[9].find(x=>x[0]===a))?.[1]||'';
const pbClash=(a,b)=>D.pb?.clash.find(c=>c.includes(a)&&c.includes(b))?.[2]||'';
const pbEng=(a,b)=>D.pb?.eng.find(e=>e[3].includes(a)&&e[3].includes(b))||null;
const pbCap=t=>t?t[0].toUpperCase()+t.slice(1)+(/[.!?]$/.test(t)?'':'.'):'';
const pbPool=h=>[...new Set([...h.so,...h.fx])].filter(x=>pbOf(x));

// D.cmb per hero, strongest first: [souvenir s:id or skill a:number, augments the skill needs, why it works, damage against the average run of this hero in
// percent with it at all and with the build that suits it best, runs, best run, do its own augments pay (2 yes, 1 a little or unknown, 0 no), percent with 0-1,
// 2-4 and 5+ of its own augments, items, augments (a.skill.number or v.souvenir.number), souvenirs that go with it (each with percent), items that did worse].
// Source: 4,557 finished runs up to Puppet King (umidsodikov/midway-of-madness-plus, MIT). The percent of the best build come from runs it was not learnt from.
let cmU={};
function cmAll(h=hero()){return cmU[h.id]??=(D.cmb?.[h.id]||[]).map(r=>{const s=r[0][0]==='s',id=r[0].slice(2),ab=s?null:h.ab[id]?.n;if(s?!S[id]:!ab)return null;
  const key=k=>{const p=k.split('.');return p[0]==='a'?`a:${h.id}:${p[1]}:${p[2]}`:`s:${p[1]}:${p[2]}`};
  return{f:s?'s:'+id:'a:'+ab,id:s?id:null,ab,i:s?null:id,n:s?S[id].n:ab,thr:r[1],how:r[2],all:r[3],best:r[4],runs:r[5],top:r[6],pay:r[7],d:r[8],it:r[9].filter(x=>I[x[0]]),au:r[10].map(([k,v])=>[key(k),v]),sv:r[11].filter(x=>S[x[0]]),low:r[12].filter(x=>I[x])}}).filter(Boolean)}

// What some items get stronger from
const IW={mjollnir:'as 1 multi .6',maelstrom:'as 1 multi .6',hydras_breath:'as 1 dmg .5',specialists_array:'dmg 1 as .5',greater_crit:'dmg 1 as .6',lesser_crit:'dmg 1 as .6',dc_giants_ring:'str 1',dc_havoc_hammer:'str 1 cdr .5',dc_khanda:'dmg 1 crit .5',dc_vermillion_robe:'hp 1',crimson_guard:'hp .7',dc_timeless_relic:'debuff .6 int .5',devastator:'int 1',witch_blade:'int 1',dc_paladin_sword:'dmg .7',monkey_king_bar:'as 1',moon_shard:'dmg .8 crit .6 hit .8',refresher:'mana .5',bloodstone:'spell .7',octarine_core:'mana .3 spell .4',dc_princes_knife:'multi 1',bfury:'dmg 1 crit .6',overwhelming_blink:'str 1',dc_ballista:'as .5',watchers_gaze:'as .6'};
const GX={mjollnir:'hit 1',maelstrom:'hit .7',hydras_breath:'hit 1 multi 1',specialists_array:'multi .8',greater_crit:'crit 1',lesser_crit:'crit .7',dc_khanda:'crit .4',dc_penta_edged_sword:'crit .6',dc_ballista:'hit .8',dc_enchanted_quiver:'hit .5',skadi:'hit .4 debuff .5',watchers_gaze:'debuff .6',desolator:'debuff .5',monkey_king_bar:'hit 1',bfury:'multi 1',vladmir:'dmg .4',ristuls_devotion:'dmg .4 spell .2',devastator:'hit .5 debuff .5',witch_blade:'hit .4 debuff .4',dc_timeless_relic:'debuff 1',radiance:'debuff .6',shivas_guard:'debuff .5',gungir:'debuff .6',rod_of_atos:'debuff .3',refresher:'cdr .8 heal .7',mekansm:'heal .7',guardian_greaves:'heal 1',dc_boots_of_bearing:'heal 1',dc_tranquil_boots:'heal .6',pipe:'heal .8',wand_of_the_brine:'heal 1',ethereal_blade:'spell .5',mage_slayer:'hit .3 debuff .4',veil_of_discord:'spell .5 debuff .3',bloodstone:'spell .4'};
const UN={dmg:60,as:70,str:30,agi:30,int:30,hp:400,mana:400,heal:14,armor:12,ms:70,cdr:18,spell:12,range:200};
const tags=s=>{const o={},a=(s||'').split(' ');for(let i=0;i+1<a.length;i+=2)o[a[i]]=+a[i+1];return o};
const giveMemo={};
function gives(id){return giveMemo[hero().attr+":"+id]??=(()=>{const o=tags(GX[id]),add=(k,v)=>{o[k]=Math.min(1.4,(o[k]||0)+v/UN[k])};
  for(const s of I[id]?.s||[]){const n=Math.max(...(s.match(/\d+(\.\d+)?/g)||[0]).map(Number)),t=s.toLowerCase().replace(/^\+?[\d./%]+\s*/,'');
    if(/^damage|^bonus damage/.test(t))add('dmg',n);else if(t==='attack speed')add('as',n);else if(t==='strength')add('str',n);else if(t==='agility')add('agi',n);else if(t==='intelligence')add('int',n);
    else if(t==='all attributes'){add('str',n);add('agi',n);add('int',n)}else if(t==='selected attribute'){const m=hero().attr;add(m==='uni'?'str':m,n)}
    else if(t==='health')add('hp',n);else if(t==='mana')add('mana',n);else if(t==='hp regen')add('heal',n);else if(t==='armor')add('armor',n);else if(/^mov?e(ment)? speed/.test(t))add('ms',s.includes('%')?n*4:n);else if(t==='cooldown reduction')add('cdr',n);else if(t==='spell amplification')add('spell',n);else if(t==='attack range'||t==='melee attack range')add('range',n)}
  return o})()}
const dot=(w,g)=>{let s=0;for(const k in w){const q=k==='main'?(hero().attr==='uni'?'str':hero().attr):k;s+=w[k]*(g[q]||0)}return s};
/* What works together. Every skill, souvenir, item and augment says what it needs and what it brings (attack damage, casts, debuffs, a
   pulled group, healing an ally, ...). The skills together make the hero's profile, and augments and souvenirs on a skill make it count for more. */
let TG=null;const cbMemo={};
function pack(t){if(t in cbMemo)return cbMemo[t];TG??=Object.fromEntries((D.combo?.k||'').split(' ').map(x=>[x[0],x.slice(1)]));const o={};for(const m of t.matchAll(/(-?)([A-Za-z])(X|\d)/g))o[TG[m[2]]]=(m[1]?-1:1)*(m[3]==='X'?1:m[3]/10);return cbMemo[t]=o}
const sNeed=id=>pack((D.combo?.s[id]||'>').split('>')[0]),sGive=id=>pack((D.combo?.s[id]||'>').split('>')[1]);
const skillTags=h=>(D.combo?.a[h.id]||'').split(';').map((x,i)=>{const p=x.split('>');return{n:h.ab[i]?.n,w:pack(p[0]),g:pack(p[1]||''),k:+p[2]||0}});
// more cooldown reduction means more casts, more attack speed more hits
function flow(g){const o={...g},a=(k,f,q)=>{if(g[f])o[k]=(o[k]||0)+g[f]*q};a('cast','cdr',.5);a('ult','cdr',.5);a('hit','as',.5);a('move','ms',.3);return o}
