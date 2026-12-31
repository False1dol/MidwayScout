MADSIGHT
A live overlay and build guide for Dota 2's Midway of Madness. Before version 1.0 it was called Midway live guide.

START
1. Right-click the zip, choose Properties, tick Unblock at the bottom, press OK. Otherwise Windows may stop the scripts in it.
   If there is no such box, skip this.
2. Extract the whole zip to a folder of its own, for example C:\Madsight. Not into Program Files, and better not into a
   folder that OneDrive syncs.
3. Set Dota's Display Mode to "Borderless Window" once (Settings, Video). The game must be in English.
4. Close Dota 2 if it is open. Double-click START.bat. It opens Dota with the game feed on, the side window and the overlay.
   Or let Madsight start by itself: double-click AUTOSTART.bat once. From then on it starts whenever Dota opens, also
   from Steam. For that, add -gamestateintegration once to Dota's launch options in Steam (right-click Dota 2,
   Properties, General). AUTOSTART.bat adds one shortcut to your Windows Startup folder. Start it again to switch it off.
All files are plain text, so you can read them first.
To stop, close the side window.

NEW VERSION
Look for it on the GitHub page of Madsight. Close the side window and extract the new zip over the old folder: your settings
and your runs stay. If you prefer a new folder, copy app\window from the old one, start AUTOSTART.bat once if you use it, and
restart Dota.

THE SIGNS
S, A, B, C, D     how good it is for you now, S is best
Arrowheads        green: it adds something, two: a lot. Red: it costs you something, two: a lot
Red eye           it comes with a drawback (Eldritch)
Gold light        do this now, or: it is in the shop now
Numbers           what to buy first

SETTINGS AND PAGES
Point at an item in the shop and rest there: a small card shows its tier, the gold left after buying it, what it
builds into and what it works with. It never takes a click. Switch it off with "Card at the mouse".
"Best to win" and "Max damage" at the top of the side window switch what everything is rated by. Max damage uses no win
rates: it goes by the damage players dealt in 4,886 recorded runs, split over their items, souvenirs and augments.
It also looks at how things fit together: augments on a skill your souvenir uses, items in the style of your build, and
which items players really held with your souvenir. With a new souvenir the plan starts afresh.
Texts that start with "Measured" come from those runs, the rest is worked out from the game's own numbers and texts.
All those runs were finished runs, so it says nothing about how safe a build is.
Beside the switch you pick what the damage is for: waves and the next boss, or one boss such as Cogliacci. The runs know
the damage in all boss rounds together, not per boss. The difference to one boss is worked out from its armor, its magic
resistance and the kind of damage your hero deals. Such texts start with "Worked out".
"Sockets" in the side window shows the augments in your items and what to put in the free sockets. An augment sold on
its own says which item it belongs in, or that you should hold it. Augments are rated by the build you are playing, taken
from which skills recorded runs with similar items put their augments on. The shop does not show how your sockets are
filled, so the app counts what it saw you buy; augments from visitors or a late start can be missing.
"Augments and drawbacks here" rates what comes attached to an item part, apart from the item itself: its letter, the gold it
adds, and whether that is worth it for you. An augment adds 250, 500, 800 or 1,200 gold by its rarity. A drawback (Eldritch)
did not lower the price in any recorded shop, only a sale does. Over the game the small letter beside an augment is this one.
"Your build" shows whether your items, augments and souvenirs make a spell build or a right-click build, and both modes suggest
more of the same. Auto works it out by itself, one click corrects it. Under "Build around" you can click a souvenir you hold or a
skill: augments, items and souvenirs that serve it then come first. Click it again to stop. The choice ends with the run.
While you watch a game, the game feed says which hero you are looking at; without it the name above the portrait is read. The
small hero pictures at the top show who Madsight takes it to be; if that is wrong, click the right one.
"Staying alive" looks at your team: whether an ally was seen with a lifesteal aura, who takes the hits in front, and which items
went with fewer or more deaths in 4,886 recorded runs. In "Best to win" these count a little when your team makes staying alive
hard; "Max damage" is left as it is. All those runs were won, so it is a hint, not proof.
"Big damage combo" shows the build behind the biggest damage that fits your souvenirs and augments, why it works and what is
still missing. From 4,557 runs of umidsodikov/midway-of-madness-plus (MIT licence), up to Puppet King. It moves ratings only a little.
"How to play your souvenirs" appears once you hold one: what to do with it, what to watch out for, its items and augments, and how
the souvenirs you hold work together or against each other. When souvenirs are on offer, "What they could do" explains each one.
"Souvenirs" on the left lists all of them for any hero. "Runs back it", "Runs are split" and "Theory so far" say how well recorded
players with that souvenir did; theory means at least 10% less damage than usual. The builds are ideas that nobody has tried in a
game yet. "Build around it" makes ratings follow one souvenir strongly.
"Pathways" on that card shows what sets your main souvenir off (skills, Aghanim's Shard, items, other souvenirs), and what makes
it happen more often. A tick marks what you have, a ring what the shop has now. Ratings rise for these pieces by themselves. How
often a skill hits comes from the game files; that every hit is one stack is read from the souvenir's text, not measured.
"Your runs" on the left keeps the whole build of every run you play: items, souvenirs, augments, allies, deaths and damage,
next to the recorded players of that hero. It is kept only on this PC and never changes a rating.
"Damage forecast" says what your build should deal by the end of a finished run, worked out from 5,119 recorded runs, and how
much of it in boss rounds. After a won run it is compared with your real number, and later forecasts learn from the miss. Those
numbers stay on this PC. When the result screen cannot be read, the side window asks for the number; you can skip that.
Press Settings in the side window: overlay, strength, spoken advice, tier letters, text size, colour-blind colours,
a setup check and a button that makes a problem report. The report holds no player names.

WHAT IT READS
- Dota's official game feed (Game State Integration): hero, level, skills, gold, items, deaths.
- The picture of the Dota window, with Windows' own text recognition: shop, prices, augments,
  limited offers, stage, difficulty, visitor choices, boss names.
It does not read or change the game's memory and never clicks or types for you.
Nothing is sent over the internet. The page is only reachable from this computer.

YOUR DOTA ACCOUNT
Nobody can promise that using it is without risk. Valve has not said what it thinks of tools like this one. In 2023 it wrote:
"If you are running any application that reads data from the Dota client as you're playing games, your account can be
permanently banned from playing Dota." (dota2.com/newsentry/3677788723152833273) You use Madsight at your own risk.

WHAT IT CHANGES ON THIS COMPUTER
- Two files in dota 2 beta\game\dota\cfg\gamestate_integration: gamestate_integration_midway_live_guide.cfg and
  gamestate_integration_midway_live_map.cfg. The second asks Dota which heroes and bosses are on the map and what is bought.
- The folder app\window holds the side window's settings and your runs, app\feed-key.txt the key of the game feed, app\log.txt
  a short log and app\shop-look.txt how the shop's lower edge looks in numbers, to notice at once that it opens.
- One shortcut in your Startup folder, only if you use AUTOSTART.bat.
To remove everything, close the side window, double-click REMOVE.bat, then delete this folder.

IF SOMETHING IS WRONG
The side window says what is missing in plain words, and Settings has a setup check. If it closes at once, look in app\log.txt.
- Windows blocks a file: delete the folder, then start again with step 1 above.
- "Waiting for Dota" does not go away in a match: close Dota and use START.bat, or add the launch option from step 4.
- The overlay is missing in screenshots and streams: that is on purpose, it would get in the way of reading the screen.

WATCHING A GAME
Select a hero while you spectate and the advice is written as if you played that hero. Select another
hero and it switches. If the shop is not on your screen, it names the next part to look for instead.

In some watched games Dota sends no player data. Then hero, gold and the six main items are read from
the screen.

KNOWN LIMITS
- Lives are read from the hearts in the shop and counted from deaths in between.
- After a souvenir choice it assumes you took the one under your mouse until the game shows otherwise.
- Allies are recognised by their portraits. You will not always see all of their items.
- The chances shown for the next shop are estimates from the shop rules in the game files.

SOURCE CODE
All of it is on the GitHub page of Madsight, with a guide that has pictures. You do not need it to use Madsight.

CREDITS
Madsight's own code is under the MIT licence, see LICENSE. Where the data comes from, and the licences of others, are in
THIRD_PARTY_NOTICES. Keep both files when you pass this on.
Pictures, names and texts from Dota 2 belong to Valve Corporation. Madsight is a fan project, not affiliated with Valve.
