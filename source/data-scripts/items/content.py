import json
R=lambda n,act,kind,gold,mx,rr,sec,todo:dict(n=n,act=act,kind=kind,gold=gold,max=mx,rr=rr,sec=sec,todo=todo)
rounds=[
R('1-1',1,'fight',800,1000,50,70,['Pick a souvenir that works from level 1.','Spend almost all your gold. Parts bought now pay back in every later stage.','Boots plus one part of your first real item is a fine first shop.']),
R('1-2',1,'fight',1100,2000,50,75,['Look for the optional objective. A rescued visitor adds gold.','Keep building one item. Owning a part makes the shop offer the rest far more often.']),
R('1-3',1,'fight',1500,3000,50,80,['Aghanim\'s Shard is affordable now and is a top buy for most casters and melee heroes.','Read the act 1 boss before you leave the shop.']),
R('Act 1 boss',1,'boss',2000,3000,50,120,['Go in with your ultimate ready and at least one life in reserve.','After the kill, Crumpy offers a second souvenir or a souvenir augment.']),
R('Sideshow',1,'side',200,4000,125,85,['Deaths here do not use lives, so play to win. First place pays 200 gold.','Check the shop. Items up to 4,000 gold can appear now.']),
R('2-1',2,'fight',2000,6000,125,90,['Commit to one antique. Antiques show up rarely, so take the hard part when you see it.','Limited offers from here cost at least 1,200 gold.']),
R('2-2',2,'fight',2250,10000,125,95,['Fill empty sockets. Even common main-skill augments add up.','Agree on who carries each team aura.']),
R('2-3',2,'fight',2500,10000,125,120,['Finish one full item before the boss, not two halves.']),
R('Act 2 boss',2,'boss',3000,10000,125,100,['Lich is the hardest of the three. Morphling is the easiest.','Keep one life in reserve.']),
R('Sideshow',2,'side',400,10000,200,105,['First place pays 400 gold. Deaths here are free.']),
R('3-1',3,'fight',3000,None,200,None,['Start reading elite modifiers before you attack.','Only buy parts you can finish. About 7,500 more gold per player follows this stage.']),
R('3-2',3,'fight',3500,None,200,None,['Good time to use Doozy or Recycleseus if they appear.','Reroll harder now. Gold has no use after the last shop.']),
R('3-3 Midway Massacre',3,'hold',4000,None,200,120,['Hold out for 120 seconds. Stay grouped and keep moving in a circle.','Next shop is the last one. Sell Battle Fury and Radiance, buy damage and one save.']),
R('Grand Finale',3,'final',0,None,200,None,['Final shop: spend everything. A life is a good last purchase.','Stay inside the spotlight. Dodge first and attack second.']),
R('Encore',3,'final',0,None,None,None,['The spotlight halves your healing here, so avoid damage instead of healing it.','Save ultimates and shields for the second half of his health.']),
]
V=lambda n,where,opts,pick,why,src:dict(n=n,where=where,o=opts,pick=pick,why=why,src=src)
visitors=[
V('Crumpy',[1,4,9],['A random souvenir','A legendary or rare souvenir augment','Trade a souvenir'],'souvenir','Take the random souvenir after act 1. After act 2, take the augment if your main souvenir carries your build.','judgement'),
V('Bashy',[2,13],['Glass Cannon: deal 10% more and take 10% more damage','Gold'],'Glass Cannon','Runs that take it win about 4.5 points more often. Strong players pick it more, so expect less than that. Skip it if you die often.','stats'),
V('Fortuna',[2,13],['Gamble: 100 to 1,000 gold','Safe 300 gold'],'Gamble','The random range averages 550, which beats the safe 300 if each amount is equally likely. Take the safe gold if it finishes an item right now.','judgement'),
V('Pogo',[2,13],['Random augment','Augment Upgrader','Two Augment Cleansers','Gold'],'Augment Upgrader','The Upgrader is worth 1,500 gold in the shop. Take Cleansers only when you carry Eldritch augments.','game'),
V('Zappy',[2,13],['8% spell amplification','15% magic resistance','Gold'],'zappy','Neither moves the win rate much. Casters take the amplification and front liners the resistance.','stats'),
V('Tubby',[2,13],['Grow: 25% more max health, 15 less speed','Shrink: 65 more speed, 10% less max health','Gold'],'tubby','Shrink does slightly better in the statistics, and speed is the best defense. Grow is for tanks with health scaling.','stats'),
V('Splashy',[2,13],['Plunge: 30 up and 20 down on random attributes','Splash: 10 up and 5 down','Gold'],'Gold','Both options show no gain in the statistics.','stats'),
V('Keeno',[2,13],['9% cooldown reduction, 30 less area','65 more area, 8% slower cooldowns','Gold'],'Gold','Both options are slightly below average in the statistics.','stats'),
V('Ditto',[7,13],['Copy a random augment on one of your items'],'Choose an item where every augment is good','He picks at random, so one bad augment on that item can waste the visit.','stats'),
V('Asmodeal',[2,9],['Trade one max life for gold','Hexed Bargain: shop costs 10% less, 15% less max mana','Unwavering Condition'],'Skip','Losing a max life hurts late. Hexed Bargain is fair early on a hero without mana problems. Unwavering Condition caps max health at 1,800, so it is only for fragile heroes.','judgement'),
V('Shifty',[5,10],['Fills every empty socket, and comes back after two stages'],'Skip if you hold good augments in your stash','Good if you have many empty sockets and nothing to put there. The augments are not chosen by you.','judgement'),
V('Smitty',[8,13],['Turns all augments on one item into one random ability or souvenir, rarity kept'],'Skip','Only gamble with an item whose augments you do not use at all.','stats'),
V('Recycleseus',[9,13],['Scraps an item and returns all of its augments'],'Use on an outgrown item with strong augments','Best on an early item you were about to sell.','game'),
V('Doozy',[12,13],['Augment Amplifier','Extra charge augment'],'Augment Amplifier','Put it in the item that holds your best augments. It boosts every other augment there. Take the extra charge only for a decisive item active.','stats'),
V('Eggmund',[1,6],['Fragile Egg: gold for the whole team after the next boss'],'One careful player takes it','You heal 25% less and it breaks if you die. Appears on Joker and above.','game'),
V('Rubick',[1,13],['Tome of Aghanim','Scroll of Aghanim'],'See the note','Seen on Insanity only and by chance. Players report that giving him the Tome or a Scepter on his return leads to a secret Aghanim fight. Not confirmed in the game files.','unconfirmed'),
]
bosses=[
dict(n="Maelrawn's Fabrication",as_='Tidehunter',act=1,hp=15000,ar=4,mr=30,diff=2,do=['Step sideways out of the Ravage lines. They come about every 15 seconds and stun for 1.6 seconds.','Break the anchor chain with 3 attacks.'],watch=['Gush takes 6 armor. Do not stand in melee right after it.']),
dict(n='Mechanical Messiah',as_='Pugna',act=1,hp=12500,ar=4,mr=30,diff=2,do=['Deal 2,000 damage quickly to break Life Drain. The first one comes at about 33 seconds, then every 40.','Kill Nether Wards with 4 hits before casting.'],watch=['Nether Blast lands 1.5 seconds after the marker.','Physical attackers cannot hit while Decrepify is on.']),
dict(n='Teethy & Toothy',as_='two Lifestealers',act=1,hp=8500,ar=4,mr=35,diff=2,note='8,500 health each',do=['Split your damage and bring both down together.','Walk out of the 450 radius when Infest ends. You have 3 seconds.'],watch=['Taking 30% of one\'s health too fast starts a 6 second Rage with 300 extra speed. Kite it.']),
dict(n='Construct of Ethreain',as_='Lich',act=2,hp=35000,ar=11,mr=30,diff=4,do=['Destroy Ice Spires first. Each takes 4 hero hits.','Spread out when Chain Frost is up. It hits for 950 or more and bounces off spires.'],watch=['Break away from the gaze before it pulls you in at 4 seconds.','Hypothermia freezes you for 1.5 seconds. Save a dispel.']),
dict(n='Rogue Replica',as_='Sven',act=2,hp=33000,ar=11,mr=30,diff=3,do=['Stay behind him. His cleave hits 975 or more in a wide front arc.','Break his orbiting shields with 8 hits.'],watch=['Back away during God\'s Strength. The cleave doubles and comes every 0.75 seconds.','Storm Hammer has a minimum range of 500, so very close or very far is safer.']),
dict(n='Elemental Mimictron',as_='Morphling',act=2,hp=30000,ar=11,mr=30,diff=2,do=['Use physical damage in agility form and any burst when he swaps.','Sidestep Tidal Wave, which hits for 1,000.'],watch=['He copies a spell from your team. Know which of yours is worst to face.','Strength form has 50% magic resistance.']),
dict(n='Smashy',as_='act 3 captain',act=3,hp=52500,ar=12,mr=0,diff=3,do=['Use magic damage. He has no magic resistance.','Leave the 700 radius when he winds up the crush.'],watch=['His haze takes 20 armor.','He enrages if Bashy dies first.']),
dict(n='Bashy (captain)',as_='act 3 captain',act=3,hp=37500,ar=8,mr=0,diff=3,do=['Use magic damage.','If both appear, lower Smashy first or finish them together.'],watch=['Do not fight him in a corner.']),
dict(n='Gaoler',as_='act 3 captain',act=3,hp=13250,ar=12,mr=0,diff=3,do=['Kill him fast. He has the least health of the captains.'],watch=['One smash hits for about 2,700 in a 250 radius. Stay out of it at any price.']),
dict(n='Mane Attraction',as_='Primal Beast',act=3,hp=15000,ar=8,mr=25,diff=3,do=['Sidestep Onslaught during its 2.5 second windup.'],watch=['Pulverize holds one player. Everyone else should burst him then.']),
dict(n='Cogliacci',as_='final boss',act=4,hp=150000,ar=65,mr=35,diff=5,do=['Stay inside the spotlight and move with it.','Bring both damage types. 65 armor stops about 80% of physical damage, so armor reduction matters.','Break a fallen teammate\'s box to revive them. It has 30,000 health.','Pass through the gaps between daggers.'],watch=['Outside the light you lose 120 plus 31% of max health each second.','Whips, hooks and daggers are magic (1,800 or more). The unicycle hit is physical (1,820 or more).','Wheel of Wonder is pure damage, so no resistance helps.','Illusions and summons take double damage in the light.']),
dict(n='Cogliacci, Encore',as_='from Harlequin upward',act=4,hp=None,ar=65,mr=35,diff=5,do=['Both forms have less health than the normal one: about 40% less for the first and 60% less for the second.','Save shields and ultimates for the second form.'],watch=['The spotlight halves healing.']),
dict(n='Aghanim',as_='secret boss',act=4,hp=150000,ar=65,mr=35,diff=5,do=['Stand in the gaps of the spiral shards. Each deals 2,450 pure damage.','Break the crystal with 12 or more hits to bring allies back.'],watch=['His crystal attack lowers armor and healing.','Beams linger and burn a third of your health each second.','How to reach him comes from player reports, not from the files.']),
]
M=lambda n,p,what,do,hard=0:dict(n=n,p=p,w=what,d=do,hard=hard)
elites=[
M('Frenzied',10,'Aura in 600 range: 60 attack speed, 20% speed, 30% lifesteal','Kill first. It makes the whole pack dangerous.',1),
M('Decaying',9,'Aura in 600 range drains 3 strength each second','Kill early or fight from beyond 600.',1),
M('Reviving',9,'Raises 8 or more skeletons','Kill early, and interrupt nothing: burst it.',1),
M('Deadly',8,'25% more damage','Focus it while your defenses are up.'),
M('Disabling',8,'A wave every 4 seconds: 3 seconds of silence, mute and break','Dodge the wave. Keep a dispel or Black King Bar.',1),
M('Shock',7,'Slowing nova, and bolts every 2 seconds that stun','Keep moving. Never stand still to cast.'),
M('Meteoric',7,'A meteor every 10 seconds for half your health','Leave the 275 radius or interrupt the 2.5 second channel.'),
M('Unstable',7,'A 5.5 second fuse, then a 300 radius stun and heavy damage','Run when the fuse starts.',1),
M('Petrifying',6,'Turns you to stone if you face it for 1.5 seconds','Look away during the gaze.',1),
M('Burning',6,'Fire trail that burns 6.6% of max health each second','Do not chase through the trail. Attack from range.'),
M('Swarm',6,'Copies itself every 5 seconds, up to 6','Use area damage early.'),
M('Clumsy',6,'Throws a net every 4 seconds that roots for 2 seconds','Step out of the 200 radius. You have 1.5 seconds.',1),
M('Freezing',5,'Halves healing on touch and freezes in 500 range on death','Finish it from range.'),
M('Explosive',5,'Explodes 1.5 seconds after death in 400 range','Kill it, then walk away.',1),
M('Shell',5,'A barrier of half its health and a short counterspell every 10 seconds','Do not open with your best spell. Bait the counterspell.'),
M('Bulwark',5,'75% less physical damage from the front','Hit it from the side, or use magic.'),
M('Quick',4,'35% more speed','Slow it or fight with your back to a wall.'),
M('Drunk',4,'50% more speed and 40% evasion','Magic damage or True Strike.',1),
M('Flickering',4,'Blinks every 8 seconds','Save burst for right after the blink.'),
M('Glimmering',4,'Invisible for 3 of every 8 seconds','Use area damage where it vanished.',1),
]
diffs=[('Clown','The base game.'),('Joker','Cooldowns no longer reset between stages and shrines no longer heal fully. Eggmund can appear.'),('Jester','Eldritch augments and souvenirs appear. They carry a drawback, so read them.'),('Harlequin','The Encore form of the final boss is active, and bosses gain an extra modifier at half health.'),('Puppet King','Harder elite modifiers and twice as many Eldritch enemies.'),('Insanity','Endless scaling. Rubick can appear.')]
BO={'Power':'primary_stat all_stat starting_augment'.split()}
exec(open('/tmp/work/bl.py').read().split('m=f(r)')[0].replace("import sys;sys.path.insert(0,'/tmp/work')","import sys;sys.path.insert(0,'/tmp/work')"))
import re
m=f(r);names=['Shop','Resources','Power','Discounts','Fortune','Survival','Attack','Spells'];bl=[]
for i,(k,v) in enumerate(m.items()):
    if i%8==0: bl.append(dict(n=names[i//8],s=[]))
    t=v['BlessingType'];a=('%g'%v['flValue'])
    d=L.get(f'dota_labyrinthblessing_{t}_desc:f'.lower());d=re.sub(r'\{instance_amount_count, plural, one\{(.*?)\} other\{(.*?)\}\}',lambda q:q[1] if a=='1' else q[2],d)
    if 'instance_cost' in d: d='More luck.'
    bl[-1]['s'].append([L.get(f'dota_labyrinthblessing_{t}_name:f'.lower()),d.replace('{s:instance_amount}',a),v['nCost']])
curses=dict(s='3% speed, 6% base damage, 4% spell amplification, 5% attack speed, 7% max health, 7% max mana, 3% higher shop prices, 6 of one attribute, or 3 of all',a='4 speed, 5 damage, 1% spell amplification, 5 attack speed, 30 health, 30 mana, 1% higher prices, 3 of one attribute, or 2 of all')
json.dump(dict(rounds=rounds,visitors=visitors,bosses=bosses,elites=elites,diffs=diffs,blessings=bl,curses=curses),open('/tmp/work/content.json','w'))
for b in bl: print(b['n'],[(x[0],x[2]) for x in b['s']]); 
print(bl[0]['s'][4],bl[1]['s'][7])
