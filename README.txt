MIDWAY SCOUT
A Windows companion for Dota 2's Midway of Madness

START HERE

Extract the entire ZIP before opening anything. Keep the app folder beside
the launchers. If you already extracted the ZIP, choose one of these files.

  DEMO.html    Open a sample shop in your browser. No Dota or Steam needed.
  START.bat    Open the live overlay and side window together with Dota 2.

If Windows hides extensions, look for DEMO or START.

TRY THE DEMO

Double-click DEMO.html. Change "Shop" to "Boss" or "Run won" at the top.
Choose "Exit demo" to browse the offline hero guides. You can try the demo
without running a script, changing Dota settings or writing sample runs to
your history.

PLAY LIVE

Use Windows 11 or Windows 10 version 2004 or newer, Microsoft Edge and
Dota 2 on Steam. The Windows scripts are unsigned. Review the source and
check the ZIP against the checksum on the release page before running it.
Midway Scout is a fan project. Valve warns that software reading client data
during play may put your account at risk. Use live mode at your own risk.
https://www.dota2.com/newsentry/3677788723152833273

1. Set Dota to English. Under Settings > Video, choose Borderless Window.
2. Close Dota. Double-click START.bat in this folder.
3. Start a Midway of Madness run. "Standby" is normal in the menu.
   In the shop, buy the numbered picks in order. A glowing pin saves an
   item for later when you click the pin in Dota.
4. Keep the guide open while playing. With one monitor, you can leave it
   behind Dota. Close the side window to stop Midway Scout.

Spoken advice starts OFF every time. To hear it for this session, open the
gear in the guide and choose Settings > Spoken advice > Quiet, Normal or Loud.

NEED HELP?

- If you see "Offline" or "Demo", use START.bat for a real game.
- Open Settings > Setup check. If the game feed is missing, close Dota and
  the guide, then use START.bat again. Keep the shop visible in English.
- If the guide closes before opening, check app\log.txt for the error.
- Settings > Make a problem report gives you text to review before sharing.
  Keep app\feed-key.txt, app\window and unedited logs private.
- Illustrated guide, troubleshooting and support
  https://github.com/False1dol/MidwayScout/blob/main/SUPPORT.md
- Latest Windows download, release notes and SHA256SUMS.txt
  https://github.com/False1dol/MidwayScout/releases/latest

OPTIONAL AUTOMATIC START

In Steam, right-click Dota 2, open Properties > General > Launch Options and
add -gamestateintegration alongside your other options. Run AUTOSTART.bat
once. It adds a Windows Startup shortcut. Run it again to turn this off.

UPDATE OR REMOVE

To update, close Dota and the guide. Copy the contents of the newly extracted
MidwayScout folder into your existing folder beside START.bat. To move to a
new folder, copy app\window from the old one to keep your settings and runs.
If automatic startup was on and you moved folders, run the new AUTOSTART.bat.

To remove the app, close the guide. Back up app\window first if you want to
keep your runs. Run REMOVE.bat, review the files listed and type yes to
confirm deletion. You can then delete the extracted folder. Remove the Steam
launch option if you added it only for Midway Scout.

WHAT STAYS ON THIS PC

The helper uses Dota's Game State Integration feed and Windows screen text
recognition. It reads the visible game, never clicks or types for you, and
does not read game memory. The helper and the guide talk over localhost.

Live setup writes two files in Dota's cfg\gamestate_integration folder.
  gamestate_integration_midway_live_guide.cfg
  gamestate_integration_midway_live_map.cfg

The app folder holds the game feed key, log, shop calibration and the Edge
profile used by the live window. Local browser settings apply to offline use.

THE SIGNS
S, A, B, C, D     how good it is for you now, S is best
Arrowheads        green: it adds something, two: a lot. Red: it costs you something, two: a lot
Red eye           it comes with a drawback (Eldritch)
Gold light        do this now, or: it is in the shop now
Numbers           what to buy first

SETTINGS AND PAGES
Use the top bar to switch between Live, Build, Items, Souvenirs and Runs. Before a run, choose a hero to see pairings
or open Build for their plan. During a shop, Live shows what to buy in order and what to pin. In shorter windows,
"More run details" reveals extra panels. Press Escape to close Settings or return to Live.
Point at an item in the shop and rest there: a small card shows its tier, the gold left after buying it, what it
builds into and what it works with. It never takes a click. Switch it off with "Card at the mouse".
Choose "Best to win", "Max damage" or "Fun build" at the top of the side window.
"Fun build" makes a plan for the souvenir you rolled. Live shows how to trigger it and which upgrade to look for.
Open Build to see supporting items and partners. With Oyo Malt Draught on Legion Commander, for example, boost
regeneration and look for Pyrebrand to turn it into damage. Click a souvenir or skill under "Build around" to
change focus. Click it again to return to Auto.
"Max damage" uses damage from 4,886 recorded runs, split over items, souvenirs and augments.
All three goals consider how your souvenirs work together. Open Build for shared upgrades and conflicts.
"Best to win" also checks public finales on the same hero and difficulty at similar net worth. Those results show
how often a build won after it reached the finale. Other team members and earlier choices also affect the outcome.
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
"Your build" shows whether your items, augments and souvenirs make a spell build or a right-click build, and all three goals suggest
more of the same. Auto works it out by itself, one click corrects it. Under "Build around" you can click a souvenir you hold or a
skill: augments, items and souvenirs that serve it then come first. Click it again to stop. The choice ends with the run.
While you watch a game, the game feed says which hero you are looking at; without it the name above the portrait is read. The
small hero pictures at the top show who Midway Scout takes it to be; if that is wrong, click the right one.
"Staying alive" looks at your team: whether an ally was seen with a lifesteal aura, who takes the hits in front, and which items
went with fewer or more deaths in 4,886 recorded runs. In "Best to win" these count a little when your team makes staying alive
hard; "Max damage" is left as it is. All those runs were won, so it is a hint, not proof.
"Best to win" includes Public builds under Build. Auto follows a repeated combination that fits your hero, souvenirs,
current purchases and remaining gold. Choose a different public win to follow it, or select Off for standard ratings.
The guide checks the souvenir, item and exact upgrade together. Open "See the winning build" for the rest of the loadout.
The example shows what one player achieved. The results below it count separate public finales when enough are available.
In Max damage, "Big damage combo" shows the build behind the biggest damage that fits your souvenirs and augments and what is
still missing. From 4,557 runs of umidsodikov/midway-of-madness-plus (MIT licence), up to Puppet King. It moves ratings only a little.
"How to play your souvenirs" appears once you hold one: what to do with it, what to watch out for, its items and augments, and how
the souvenirs you hold work together or against each other. When souvenirs are on offer, "What they could do" explains each one.
"Souvenirs" lists every souvenir for a hero. Expand one to find standout public wins for wave clear, boss rounds, healing
and survival. See the items, partner souvenirs and upgrade stacks that player actually finished with.
"Souvenir synergies" on Live shows what sets your main souvenir off (skills, Aghanim's Shard, items, other souvenirs), and what makes
it happen more often. A tick marks what you have, a ring what the shop has now. The smaller icons switch the diagram. How
often a skill hits comes from the game files; that every hit is one stack is read from the souvenir's text, not measured.
"Runs" keeps the whole build of every run you play: items, souvenirs, augments, allies, deaths and damage,
next to the recorded players of that hero. It is kept only on this PC and never changes a rating.
"Damage forecast" says what your build should deal by the end of a finished run, worked out from 5,119 recorded runs, and how
much of it in boss rounds. After a won run it is compared with your real number, and later forecasts learn from the miss. Those
numbers stay on this PC. When the result screen cannot be read, the side window asks for the number; you can skip that.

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

CREDITS

The code is under the MIT licence. See LICENSE.txt and THIRD_PARTY_NOTICES.txt
for licences and sources. Keep those files when sharing the download.
Dota 2 pictures, names and text belong to Valve Corporation. Midway Scout is
an independent fan project and is unaffiliated with Valve.
