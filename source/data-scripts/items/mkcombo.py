import json,re
AB={}
def H(h,t):AB[h]=t.split(';')
H('arc_warden','>>.4;spell .8 cdr .5>debuff .8 cast .3>.7;dmg .6 cdr .8>as .8 ally .5 cast .3>1.2;spell 1 cdr .8>cast .6 debuff .4>1.3;dmg .7 as .6 hit .4 cdr .8 main .4>ult .5 illu .7 hit .5>1.5')
H('axe','armor 1>str .6>1;armor .5 cdr .8 ms .3>group 1 tank 1 armor .4 cast .3>1.2;cdr .4 spell .6>debuff .9 utarget .7 heal .3 cast .3>.8;tank 1 group .7 as .4 armor .5 hp .5 str .4>kill .4>1.7;cdr .4 ms .3>ult 1 kill .5 ally .4 utarget .8>1')
H('bex','spell .5 cdr 1>illu .9 cast .5>1.5;spell .8 cdr .5>debuff .8 group .5 utarget .5 cast .3>.8;spell 1 cdr .8>debuff .5 cast .5>1.2;spell 1 cdr .6 hp .3>ult .6 debuff .4 tank .3>1.4;spell .5>>.5;spell .6>>.5;>debuff .3>.5')
H('crystal_maiden','mana .8>ally .4>.6;spell 1 cdr 1>cast .9 debuff .8>1.3;spell .8 cdr .7>debuff .9 utarget .9 cast .5>1;cast .4>mana 1 cdr .4 ally .5>1;spell 1 cdr .7 armor .3 group .8>ult .7 debuff .8>1.5')
H('dark_seer','int 1 dmg .4>as .8>.8;cdr .9 spell .5>group 1 cast .4 debuff .4>1.2;spell 1 cdr .6 group .8>cast .4 ally .3 utarget .8 debuff .3>1.5;cdr .4>ms .7 move .8 ally .5 cast .4 utarget .5>.7;dmg .3 main .5 cdr .6 group .6>illu 1 ult .5 debuff .5>1.3;dmg .4>>.4')
H('dawnbreaker','dmg 1 cdr .9 crit .3>multi .8 cast .6 hit .5 heal .2>1.4;spell .5 cdr .6>cast .4 move .4 debuff .4>.9;dmg 1 as .9 crit .4 multi .5>heal .8 crit .8 ally .6>1.5;>dmg .5>.7;cdr .7 spell .3>ult .6 heal .9 ally .8 port .4>1.1')
H('dazzle','as .4 cdr .5>debuff .9 utarget .8 cast .5>.9;cdr 1>ally .8 utarget .6 cast .3>1.2;cdr 1 heal .5 illu .3>heal .9 ally 1 cast .8 utarget .8>1.5;as .5 cdr .4 dmg .4>ult .6 hit .4>.8;as .4 cdr .5>debuff .6>1')
H('gyrocopter','>ms .4 move .4>.4;spell .7 cdr .7>cast .5 debuff .2>1;spell .5 cdr .4>utarget .5 cast .3 debuff .4>.7;dmg 1 as .7 crit .9 hit .7 range .4 cdr .7>multi 1 hit .6 cast .3>1.6;spell .8 cdr .9 group .5>ult .8 debuff .5>1.3;dmg .8 crit .6 hit .5>hit .4>1')
H('hoodwink','dmg 1 cdr .9 crit .8 hit .7>multi .9 cast .7 debuff .4>1.6;cdr .6 spell .5>group .6 debuff .6 cast .4>.9;cdr .3>ms .6 move .9 cast .2>.9;spell .8 cdr .8>ult .8 debuff .5>1.2;>>.3;spell .4>debuff .4 cast .2>.4;>illu .2>.4')
H('invoker','>heal .3 str .4>.5;>as .3 cdr .3 agi .4>.6;>dmg .4 int .4>.8;hit .5 as .4 cdr .5>debuff .7 utarget .6 cast .3>.6;>ms .2>.2;cdr .5 spell .4>debuff .4 cast .3>.5;cdr .4 spell .3 group .4>cast .3>.4;dmg .7 as .5 hit .6 cdr .7>as .7 dmg .5 cast .3 ally .4 utarget .5>1.3;spell 1 cdr .9 group .5>cast .4 debuff .7>1.4;spell .5 cdr .8>cast .4>1;>illu .5 debuff .3 cast .2>.6;spell .5>debuff .6 cast .2>.4;spell .8 cdr .8>debuff .6 cast .3>1')
H('keeper_of_the_light','spell 1 cdr 1 group .4>cast .6>1.7;spell .6 cdr .5>debuff .8 cast .4>.7;cdr .5>mana 1 cdr .6 ally .9 utarget .8 cast .6>1.2;cdr .5 heal .3>ult .5 heal .7 ally .6>1.2;spell .3>group .8 debuff .4>.5;>ms .4>.3')
H('kez','dmg 1 cdr .8 crit .7 hit .6>multi .8 cast .5 hit .4>1.3;as .7 dmg .8 cdr .5>hit .6 cast .3 move .3>1.2;dmg .5 cdr .4>cast .3 heal .3 utarget .5>.7;cdr .4 dmg .4>cast .3 utarget .5 debuff .3>.6;dmg 1 as .8>debuff .9 heal .2>1.3;dmg .9 as .6>crit .8 tank .2 debuff .3>1;dmg .7 cdr .7 spell .3 group .5>ult .8 multi .4 heal .4>1.2;cdr .4>ms .3 ally .3 debuff .3>.5')
H('kunkka','hp .4>ally .4 ms .2 tank .2>.6;spell .9 cdr 1>cast .8 debuff .5>1.3;dmg 1 crit .8 cdr .6>multi .9 kill .4>1.4;cdr .3 ms .2>utarget .6 cast .3 port .4 move .2>.6;spell 1 cdr 1>ult .8 debuff .5 ally .4>1.5;spell .5 cdr .3>group .5 cast .2>.5')
H('largo','>ally .3>.5;cdr .7 spell .4>heal .4 utarget .8 cast .6 ally .5>1;str .4 spell .9 cdr .9 group .4>cast .6 debuff .6>1.4;spell .6>mana .4 ally .7 utarget .6 cast .4 debuff .3>1.1;cdr .3 mana .4>ult .7 ally 1 heal .5 cast .3>1.2;spell .6>ally .4>1;heal .7>heal .8 ally .6>1;>ms .5 move .3 ally .4>.7')
H('legion_commander','spell .5 cdr .6>as .5 cast .4>.9;cdr .5 heal .5>heal .6 ally .5 utarget .7 as .2 cast .4>.9;tank .8 dmg 1 as .7 hit .3 crit .6>hit .7 heal .8>1.6;cdr .8 dmg .5>ult .7 dmg .7 kill .4 group .3>1.5;>armor .5>.4')
H('lina','spell .8>debuff .8>.8;spell 1 cdr .9>cast .7 kill .3>1.1;spell .8 cdr .7>debuff .5 cast .5>.8;cast .9 cdr .5 dmg .9 crit .5 hit .6>as 1 ms .3 hit .4>1.6;spell 1 cdr .8>ult .8 utarget .8>1.3;>spell .4>.5')
H('marci','cdr .5>utarget .6 cast .4 debuff .4 group .3>.7;cdr .6>cast .4 move .3 port .2 debuff .3 ally .3>.7;dmg .4 as .3>dmg .6 heal .5 ally .8 utarget .6 cast .2>1.1;dmg 1 crit .8 hit .7 cdr 1>ult .9 as .5 hit .9 debuff .4>1.8;>ally .2>.4')
H('mars','spell .9 cdr .9>group .6 debuff .5 cast .5>1.1;dmg 1 crit .5 cdr 1>multi .9 crit .8 cast .5 hit .4>1.3;armor .4 hp .4>tank .9 armor .3>.7;group .4>heal .5 tank .3>.6;cdr .8 spell .3>ult .7 ally .9 heal .4 group .4>1.6')
H('mirana','as .7 spell .7 hit .3>hit .3>1;spell .9 cdr .9>cast .6 debuff .2>1.1;spell .4 cdr .3>debuff .3 cast .3>.5;dmg .4>as .5 ms .5 move .5 ally .3 cast .3>1.1;cdr .9 dmg .9 crit .5 hit .4>ult .7 as .9 dmg .4 ally .7>1.5')
H('muerta','spell .4 cdr .5>debuff .7 cast .4 illu .2>.7;spell .7 cdr .7>debuff .4 cast .4 utarget .5>.8;dmg 1 as .9 hit .8 crit .9>hit .8 multi .7>1.7;dmg .8 as .7 spell .7 cdr .8>ult .7 dmg .7>1.5;>spell .6>.7;>debuff .2 cast .2>.4')
H('oracle','>ally .3>.5;spell .9 cdr .9>debuff .7 utarget .8 cast .6>1.2;cdr .3>ally .6 utarget .6 cast .5>.8;spell .7 cdr 1 heal .7>heal .9 ally .8 utarget .9 cast 1>1.4;cdr .9 heal .8>ult .6 ally .9 heal .4 utarget .5>1.4;spell .4 heal .4>heal .3 ally .3 cast .2>.5')
H('shredder','>mana .5>.5;spell .9 cdr 1>cast .9 debuff .6>1.2;spell .5 cdr .7>cast .5 move .5 port .2>.8;tank .9>armor 1 heal .7 tank .8>1.2;spell 1 mana .7 group .4>ult .4 debuff .7 kill .4 cast .3>1.7;spell .5>debuff .3 cast .2>.5;spell .5>cast .2>.4')
H('snapfire','>dmg .2>.5;spell .8 cdr .9>cast .5 debuff .5>.9;cdr .5 spell .4>ally .5 utarget .7 cast .5 port .3>.7;dmg 1 crit 1 hit .9 cdr 1 multi .6>as .8 hit .9 debuff .3 cast .4>1.8;spell 1 cdr .7>ult .8 debuff .7>1.1')
H('sniper','range .5>range .5 dmg .3>.9;spell .7 cdr .8>debuff .8 cast .5>.9;as .9 dmg .5 multi .4>hit .6 debuff .3>1.4;dmg .5>range .8 as .2 cast .3>1;dmg .7 cdr .9 spell .3>ult .9 utarget .8 crit .2>1.4;>debuff .3 cast .2>.3')
H('spirit_breaker','ms 1 cdr .8>move .9 ms .5 utarget .6 cast .4 debuff .4>1.4;cdr .6>ms .9 move .4 cast .4>1;ms 1 as .7 hit .3>debuff .8 hit .3>1.7;cdr .7 ms .4>ult .9 utarget .8 port .5>1;>ms .6 ally .4>.8')
H('techies','spell 1 cdr .9 group .3>cast .7 debuff .5>1.1;spell .6 cdr .5>ms .3 debuff .4 cast .5 ally .2 utarget .4>.8;spell .7 cdr .8 hp .3>move .4 cast .4 debuff .4 port .3>.9;spell 1 cdr .9>ult .8 kill .6 cast .4>1.7;mana 1>heal .5>.6')
H('troll_warlord','as .7>armor .6>.5;cdr .8 spell .6>cast .5 debuff .6 multi .2>1;cdr .7 spell .5>cast .5 debuff .5>.8;dmg 1 hit .9 crit .8>as 1 hit .7>1.7;as .5>debuff .5 ms .2>.7;dmg .7 cdr .8>ult .7 as .8 heal .9>1.2')
H('ursa','hp 1>dmg .5>1;cdr .8 spell .4>cast .6 debuff .6>1;cdr .8 dmg .5>as 1 cast .4 hit .5>1.2;as 1 hit .5 multi .9>dmg .7 debuff .6>1.7;cdr 1 hp .4>ult .9 tank .6>1.2')
H('venomancer','spell .9 cdr .8>debuff .9 cast .5>.9;cdr .6 heal .5>heal .6 ally .9 utarget .7 cast .5 as .2>1;cdr 1>illu 1 cast .8 debuff .5 hit .2>1.5;spell .8 hit .3>debuff 1>1.1;spell 1 cdr .8 group .4>ult .8 debuff .9>1.5')
H('void_spirit','main 1>dmg .5>1.2;spell .5 cdr .6>group .5 debuff .5 cast .4>.7;spell .8 cdr .9>port .8 cast .6 move .4>1.1;spell .8 cdr .9>tank .4 cast .6>1.1;dmg .9 cdr .7 crit .6 hit .6 spell .5 multi .3>ult .9 port .9 multi .6 debuff .6 hit .5>1.6')
H('windrunner','>ms .4 move .3>.5;cdr .6>debuff .5 utarget .7 cast .3>.7;spell .8 cdr .9 dmg .2>cast .5 debuff .3 kill .3>1;cdr .5>ms .8 move .8 tank .2 cast .3 debuff .2>1;dmg 1 crit 1 hit .9 cdr .9>as 1 hit 1 ult .6 utarget .4>1.8')
SV='''eldwurms_heart=dmg .8 as .6 kill .8 melee .4>multi .8 range .7 ms .3
oyo_malt_draught=hp .5>ms .3 tank .3
moon_glaive=dmg 1 as .8 hit .8 crit .4>multi 1 hit .8
strygwyrs_tooth=hp 1 cast .4 kill .3 group .3>heal .4
tether=heal 1 mana .5>ally .4 ms .3
gummy_vitamin=as 1 hit .5 str .7>illu .8
aggrons_lucky_tibia=cast 1 ult .6 spell .6>cast .6 ult .5 cdr .4
side_gunner=dmg 1 crit .8 hit .5>hit .5
clasureme_cloak=tank .3>ms .2
gorgons_gem=str .8 mana 1 int .6 spell .8>int .8 mana .5
spectral_prowlers=agi 1 ms .4 move .6>ms .6 ally .2
stormcrafters_armor=int 1 tank .8>
trample_hooves=ms 1 move .9 dmg 1>
gatling_core=dmg 1 crit .8 hit .8 multi .8 range .5 move -.9>as 1 hit .6
chaotic_sacrifice=>illu .6
goblins_greed=kill .5>
admirals_cutlass=str 1 dmg .4 crit .5 group .3>multi .5
wild_raptors=str 1>debuff .6
holy_persuasion=kill .8>illu .7
overload=mana 1 cast .8 as .5>
mark=dmg 1 as .4 range .2>crit .6 debuff .5
healing_hammer=dmg 1 as .6>heal .8 ally .6
tailwind=as 1 hit .3>ms .8
kazurai_katana=dmg 1 as .9 multi .5>debuff .9
frostbite_skull=int 1 cast .5 debuff .4 hit .2>debuff .9
veil_of_avernus=hp 1 group .3 tank .5>
nishai_totem=cast 1 str .6 spell .5 kill .3>debuff .8
old_pebble=as .8 crit .6 hit .3>dmg .8 armor .3
supernova=str .7>
shopkeepers_favor=>
dark_rift_scythe=dmg 1 as .5 crit .4 kill .5 melee .8>multi .9
jaw_of_the_vile=as .5 dmg .5 multi .5>heal .6 hp .4
tag_team=as 1 dmg .8 melee .5 hit .3>debuff .5 crit .6 ally .2
purification=heal 1 ally .6>heal .8 ally .5
arcane_bolt=int 1 spell .8 cast .5>
lightning_hands=int 1 as 1 hit .7 multi .4>
berserkers_blood=str 1 as 1 hit .5 mana -.5 int -.3>debuff .8 heal .5
blade_dance=agi 1 dmg .8 as .4 hit .3>crit 1 as .3
bone_guard=kill 1 multi .3>illu 1
counter_helix=as .8 dmg 1 tank .7 group .5 hit .3>
sun_beam=str 1 utarget 1 cast .3>heal .6 ally .5
caustic_finale=debuff 1 str .3 agi .3 int .3 group .3 kill .5>
runic_infusion=>
curiosity=cast 1 debuff .4 ult .3>dmg .4
kraken_shell=tank .6 debuff .2>
bristleback=tank 1 hp .5 armor .6>
proximity_mine=ms .8 move 1 spell .5>debuff .5
deploy_turrets=cast 1 cdr .4 int .7 spell .4>illu .3
fatal_bonds=debuff 1 group .5 multi .3 spell .4 dmg .3>
wisp_spirits=str .3 agi .3 int .3>
juxtapose=as 1 dmg .9 hit .8 crit .3>illu .9 hit .3
unicycle=>
shukuchi=>move .3
whirling_death=armor 1 cast 1 tank .4>armor .4
healing_ward=>
shadow_wave=tank .5>heal .5 ally .5 debuff .3
death_ward=ult 1 cdr .5>
froglings=cast 1 ally .6>ally .7 ms .2 heal .3
fire_remnant=main 1 port 1 ms .2>port .3
seed_repeater=as 1 hit .8 dmg .6 crit .4>multi .8
sea_legs=ms 1 move .8 spell .5>debuff .4
captains_wheel=ult .5 spell 1 cdr .8>debuff .6
claddish_cutlass=as .3 dmg 1 multi .5>ms .5 dmg .5
tiny_boat=cast .8 spell .8 cdr .6>ally .3
bandits_net=cdr .4 spell .6>group .3 debuff .4
conifer_caltrops=ms .7 dmg .9 crit .6 hit .5>hit .5 multi .5
squirrel_scope=cdr .6 spell .9>spell .5 ult .4
frosty_locket=spell .7 cdr .6 mana .3>ally .8
miniature_igloo=spell .8 cdr .7>heal .6 ally .8
pyrebrand=heal 1 hp .6>ally .3
bronze_legion_emblem=spell .4>as .4
stonehall_gauntlet=as 1 hit .8 dmg .8 crit .4>hit .5 heal .4
chilling_cane=spell .5 mana .9 cast .5>spell .7
commanders_warhorn=cdr .7 dmg .3>illu .7
arctic_coat=cdr .6 spell .8 armor .2>
damathryx_belt=ms .5 move .5>heal .6 ally .4
quantum_knuckles=as .9 dmg .9 group .5 hit .3 crit .5>int .5 multi .8
ishkafels_kaleidoscope=group .9 spell .9>debuff .6
pocket_mirror=cast 1 main .5 cdr .4>illu 1
rocket_rig=spell .8 cdr .7>
aviators_radio=cdr .5 spell .8>debuff .4
napalm_array=dmg 1 as .3>debuff .3
wingmans_badge=spell 1 cdr .9 ult .4>
dancing_dragon=spell .9 cdr .8 cast .3>debuff .5
brightest_core=dmg 1 crit .8 hit .7 multi .4 cdr .8 range .3>hit .5 multi .5
smoldering_soul=as .9 dmg .8 multi .4 spell .3>debuff .8
splintered_bolt=spell .9 cdr .8 ult .4>
adepts_talon=as .6 dmg .8 crit .3>heal .7
lifeline_chain=spell .4 cdr .6>tank .4 ally .4
kraws_old_faithful=dmg .9 cdr .8 crit .3>heal .4 multi .5
resonant_uchigatana=dmg 1 cdr .7 crit .6 hit .5>multi .4
shadowhawks_charm=cdr .2>cdr .5 ally .4
warped_saw=spell .9 mana .5>debuff .3
barbed_plate=tank .8 spell .4 armor .2>
whirlwind_rig=cdr .9 spell .8>cast .5
revenant_charm=spell .6 cdr .4>debuff .6
deadeye_flintlocks=as .8 hit .5 spell .7>debuff .5
restless_round=spell .6 cdr .6>debuff .6
veilwalkers_shroud=dmg .7 as .6 kill .5>ms .3
medic_spring=cdr .6 spell .3>heal .5 ally .6
spare_coil=spell .8 cdr .5>debuff .4
cluster_charge=spell 1 cdr .8 group .3>debuff .3
bombastic_ordnance=cdr .6 spell .8>move .4
drum_magazine=dmg 1 crit .9 hit .9 multi .5>as 1 hit .5
sawed_off_barrel=dmg 1 crit .7 cdr .5 hit .4>multi .7 debuff .5
training_scope=dmg .4 cdr .9 group .3>agi .3 ult .3
flak_bombs=spell .8 group .4 kill .4>debuff .3
spread_shooter=dmg 1 crit .9 hit .9 cdr .8>multi 1 hit .7
sugarsnaps=str .9 cdr .7>heal .4 ally .5 ms .3
autocannon=spell .8 cdr .6>debuff .3
dragon_shells=spell 1 cdr .5>debuff .8
dimensional_blade=dmg 1 crit .8 hit .7 as .3 cdr .5>multi .8
rift_aid_kit=spell .5 cdr .7>heal .5 ally .6
reverberating_gloves=spell .3 dmg .6 hit .4 cdr .5>as .9
aether_echoes=port .7 spell .6 cdr .8>group .5 debuff .5
bottomless_gullet=cdr .6 spell .3>str .4 tank .4
frogling_flippers=str 1 cdr .6 spell .6>
swan_song_score=spell .5 kill .4>
stomping_metronome=spell .7 cdr .3>debuff .3 cast .2
starcallers_sight=spell .9 cdr .7>
moonlit_fletching=spell .3>
moonstrider_saddle=cdr .5>ally .6 ms .2
sunburst_quiver=as .7 spell .5 cdr .7>ally .8
miasma_fang=debuff .4 spell .9 group .3>debuff .5
serpent_locket=as .8 hit .8 spell .4>debuff .5
nesting_urn=cdr 1>illu .4
spiteblood_gland=tank .7 hp .3 spell .7>debuff .4
trick_hatchets=cdr .2 spell .6 dmg .3>debuff .4
berserkers_kit=dmg .9 hit .7 cdr .8 crit .5>hit .6 multi .6 debuff .5
rage_band=dmg .9 hit .5 as .4>multi .6
hypnotic_salts=dmg .5 as .4 kill .6>heal .4
raging_rotor=mana .7 group .7 as .2 dmg .2>
red_mist_war_drum=tank .5 armor .6 hp .6>group .7 tank .8
executioners_whetstone=cdr .5 kill .4>
bloody_stew=spell .6 cdr .4>heal .7 ally .7
porters_gauntlets=cdr .6>group .6 debuff .4
springstep_boots=cdr .9 dmg .9 crit .7 hit .6>hit .6
royal_escort_sash=hp .3>ally .9
tempest_wraps=dmg .8 as .7 hit .6 crit .6>cdr .7 cast .5 ms .4
flux_repulsor=spell .9 cdr .5>
double_bubble=dmg .4 cdr .8 crit .5 hit .5 multi .3>dmg .7 as .8 range .4 ally .5
blastfire_wraith=as 1 hit .7 spell .8>hit .2 debuff .3
attunement_core=cdr .8 main .5 dmg .5>illu .6
dezun_charm=cdr .8 as .2>ally .8 armor .2
gravediggers_cloak=cdr .6 hp .3 kill .3>heal .4 ally .5
hexbloom_orchid=as .8 hit .8 illu .3>debuff .7
nothl_sigil=dmg .7 as .5>as .4 heal .4
frenzied_whistle=ms .9 mana .6>move .6 debuff .4
imperators_regalia=ms .8 move 1>debuff .6
heavy_dice=as .8 ms .8 hit .4>heal .6 debuff .5
planeshifting_gauntlets=as .3 cdr .8 dmg .2>as .8 ms .6
rampage_paws=cdr .9 spell .4>debuff .5
bear_scouts_sash=as .3 cdr .2>illu .4 debuff .3
dirty_claws=cdr .9 as .4 spell .3>debuff .4 heal .3
sharp_shredders=dmg .8 kill .5 crit .4>hit .4 as .3
frostbound_compass=cdr .5 as .4 hit .4 spell .5>debuff .8
resounding_gong=cdr .8 spell .5>debuff .7
emberfall_gauntlets=dmg .9 crit .7 hit .6 as .7 cdr .6>multi .9 debuff .5
meteoric_lodestone=spell 1 cdr .9 group .5>debuff .4
solar_mirror=spell .8 cdr .9>group .2
wheel_of_fortune=spell .9 cdr 1>
fatespinners_threads=spell .8 tank .3 cdr .3>ally .4
pyromancers_flint=cast .8 heal .8 cdr .6 spell .3>heal .6 ally .4 cast .4
false_prophets_manuscripts=cdr 1 ult .5>dmg .5 spell .5 ms .3 ally .5
celestial_saddle=spell .4 cdr .7>debuff .8 ally .4
sanctified_shroud=spell .5 cdr .5>ally .8
prayer_beads=cdr .5>ally .8 mana .4
wizards_staff=int .9 cast 1 spell .6 cdr .4>
sunbreeze_twine=cdr .6 group .2>dmg .6 spell .4
behemoths_sinew=cdr .7 spell .4>
bladed_fletchettes=tank .5 dmg .9 crit .5 hit .7>hit .5 ally .5 ms .2
scattering_prism=dmg 1 crit .9 hit .9 range .4 cdr .7>multi 1 hit .4
boomstick=spell .9 cdr .9 group .3>debuff .3
total_rebuke=dmg .9 crit .5 cdr .9>multi .4 port .4
legion_standard=armor .3 cdr .3>illu .5
colosseum=cdr .9>ally .6 heal .4
gleaming_hammer=spell .3 cdr .6 heal .4>heal .7 ally .6
sunward_armor=dmg .9 tank .9 crit .4>multi .6
pulsar_explosion=cdr .8 spell .4 dmg .3>dmg .4 debuff .4
solar_battery=dmg 1 crit .4 hit .7 multi .4 cdr .3>as .7 heal .6 crit .7
bloated_bilesac=cdr .8 spell .8>debuff .5
fertile_wraps=kill .4 cdr .5>illu .6
curse_whistle=spell .6 cdr .7>heal .8 ally .8
engorgers_orb=spell .7 cdr .5 kill .5>'''
TAG={k:c for k,c in zip('dmg as str agi int hp mana heal armor ms cdr spell crit hit multi debuff range main cast ult group illu move tank ally utarget port kill melee'.split(),'dasghpmwrvcltxibnyCUGIMTAuPkz')}
sv=dict((l.split('=',1)) for l in SV.split('\n'))
d=json.load(open('/tmp/work/live/app/data.json'))
S={x['id']:x for x in d if x['t']=='souv'};HH={x['id']:x for x in d if x['t']=='hero'}
print('missing',set(S)-set(sv),'extra',set(sv)-set(S))
for h,x in HH.items():assert len(AB[h])==len(x['ab']),(h,len(AB[h]),len(x['ab']))
def ck(t):
    a=t.split()
    for i in range(0,len(a),2):assert a[i] in TAG,(t,a[i]);float(a[i+1])
    return ''.join(('-' if a[i+1][0]=='-' else '')+TAG[a[i]]+('%d'%round(abs(float(a[i+1]))*10) if a[i+1]!='1' else 'X') for i in range(0,len(a),2))
def pk(t):
    p=t.split('>');return '>'.join([ck(p[0]),ck(p[1])]+p[2:])
x=json.dumps({'t':'combo','v':{'k':' '.join(c+k for k,c in TAG.items()),'a':{h:';'.join(pk(e) for e in v) for h,v in AB.items()},'s':{k:pk(v) for k,v in sv.items()}}},separators=(',',':'))
a=open('/tmp/work/u/app/data.json',encoding='utf-8',newline='').read().rstrip()
open('/tmp/work/live/app/data.json','w',encoding='utf-8',newline='').write(a[:-2]+',\n'+x+'\n]\n');open('/tmp/work/combo.txt','w').write(x);print(len(x),x[:700])
