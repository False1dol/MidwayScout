# Midway Scout player guide

[Quick start](../README.md#quick-start) · [Troubleshooting](troubleshooting.md) · [Settings](#settings) · [How ratings work](#where-the-ratings-come-from)

## Try a shop without starting Dota

1. [Download the Windows ZIP](https://github.com/False1dol/MidwayScout/releases/latest/download/MidwayScout-Windows.zip), extract it and open **`MidwayScout\DEMO.html`**. In the sample shop, Dark Seer has **3,240 gold**.
2. Follow the two numbered purchases. Aghanim’s Shard costs 1,120 and Point Booster costs 1,200. That leaves **920 gold**. The pin on Kaya and Sange suggests keeping it for a later shop.
3. Change **Shop** to **Boss** in the **Demo run** menu to see fight tips. Select **Run won** to see how the final build did.
4. Choose **Exit demo** to browse heroes offline. To play live, close Dota and double-click **`START.bat`** in the extracted folder.

![Sample shop with a scene menu, two buys, a pin and the skill to level](images/demo.png)

The demo runs in the browser using sample readings. It keeps a separate history and never controls the live overlay. During a live game you make the purchases yourself.

## Find your way around

[Overlay](#on-the-game) · [Before a run](#before-a-run) · [Live](#live) · [Build](#build) · [Items](#items) · [Souvenirs](#souvenirs) · [Runs](#your-runs) · [Spectating](#watching-a-game)

## The signs

The same few signs are used everywhere, over the game and in the side window.

| Sign | What it means |
| --- | --- |
| A pennant with **S, A, B, C or D** | How good it is for you now. S is best |
| **Green arrowheads** | They indicate a win rate boost in *Best to win* and a damage boost in *Max damage*. *Fun build* leaves those estimates off. |
| **Red arrowheads** | It costs you something, two of them: a lot |
| A **red eye** | It comes with a drawback (Eldritch) |
| **Gold light** | Do this now. In lists: it is in the shop now |
| A **green tick** | You have it |

You can look them up at any time under *Settings → Overlay key*.

## On the game

![Windows overlay drawn on a simulated shop](images/overlay.png)

- **Gold light** around a card: buy it. With several, the numbers tell you what to buy first.
- **Gold light on a pin:** pin this item, so that it is still there in the next shop. **On the reroll button:** reroll.
- **S and A** mark the best of the rest. A small pennant at the lower edge of an item is for the augment that comes with it.
- **At a souvenir or a visitor** the light is on the card to take.
- **On the right** you see which skill to level up, when you have a point to spend.
- **The card at the mouse** opens when you point at something in the shop and rest there for a moment. From top to bottom: its tier and the gold you would have left, why it is good or bad for you, what it builds into with the gold still missing, and what it works well with.
- **Spoken advice** starts off every time. In a live session, use **Settings → Spoken advice** to hear a short cue for a shop, a choice or a boss.

The overlay never takes a click, so you play as always. You can switch off each part under [Settings](#settings).

> The overlay does not show up in screenshots, recordings and streams. It has to keep out of the picture, because Midway Scout reads that same picture.

## The side window

It opens on your second screen if you have one. With one screen, put it where you like or leave it behind the game.

### Before a run

![The starting screen with hero pairings and a setup check](images/waiting.png)

- **Try a demo** opens the same sample as `DEMO.html`. When the live helper is running, the demo opens in a separate window or tab. Close it to return to the live guide.
- **Hero pairings** shows how well each partner fits your selected hero. Select a portrait to read that partner’s build, or choose **Build** for your own hero. [See an example hero guide](images/hero-guide.png).
- **Field guide** opens a separate planner. Set a hero, stage and gold there to compare shop offers by hand.
- **Setup check → Details** shows what the helper can read. When you open `app\index.html` directly, you can browse offline. For live advice, close Dota and run `START.bat`.

### Live

Live follows the game. If you leave another page idle for 20 seconds, the next shop, choice or boss can bring you back here. Settings stays open until you close it. Press Escape to close Settings, clear a search or return to Live.

In a narrow window, scroll for the full plan. In a wider window, **More run details** reveals panels that do not fit on screen.

![The live page in a shop](images/shop.png)

- The top bar tracks your hero, stage, lives and gold. Diamonds mark boss rounds.
- **Buy order** lists the purchases by name, number and price, with gold left after buying. **Pin** marks an item to save for later. You may also see advice to reroll or save. **Also in this shop** rates the other offers.
- **Item plan** shows target items, the parts you have and still need, gold missing and when you can probably afford each item.
- **Look for:** augments and souvenirs that fit your build.
- **Souvenir synergies** shows one souvenir at a time. Select a small icon to see another. The ratings still consider every souvenir you hold.
- **Level up** favors spells that help your souvenirs when the game reports your skill levels. It prioritizes available ultimate ranks, including level 1 unlocks and extra ranks from souvenirs. With a partial reading the guide falls back to the usual skill order.
- **Damage forecast:** what your build should deal by the end of a finished run. The band is the likely range, the thin line is what the middle player with your hero deals.

At a souvenir it explains each one, before a boss it tells you what the boss does, and after the run it looks back at what you built.

<table>
  <tr>
    <td width="33%"><a href="images/souvenir.png"><img src="images/souvenir.png" alt="Choosing a souvenir"></a></td>
    <td width="33%"><a href="images/boss.png"><img src="images/boss.png" alt="Before a boss"></a></td>
    <td width="33%"><a href="images/result.png"><img src="images/result.png" alt="After the run"></a></td>
  </tr>
</table>

### Build

Before a run, pick any hero for their opening moves, skills and items. During a run, this page explains your build and lets you steer the advice.

![Fun build showing Dark Seer how to use Frostburn Skull](images/build.png)

- **Fun build** shows how to trigger the souvenir you rolled, which upgrades to take first, items within your remaining budget and a partner to watch for. Under **Your build → Build around**, choose another souvenir or a skill to change focus. Click it again to go back to Auto.
- **Public builds** in *Best to win* looks for winning examples that match your hero and souvenirs. Leave it on **Auto**, pick a particular build or select **Off** for standard ratings. Open **See the winning build** to inspect the player's other items, partner souvenirs and upgrade counts.
- **Your souvenir plan** highlights combinations and conflicts across everything you hold. It shows supporting items from your shopping plan, spell upgrades and a partner to take if offered. Hover over a recommendation for public results when available.
- **How to play your souvenir** explains what to do with it and what to watch out for. Switch icons to browse without changing your plan.
- **Pathways** shows what triggers the selected souvenir, how to trigger it more often and which upgrades need Shard or Scepter first.
- **Augments and drawbacks here:** what comes attached to the items in this shop, rated apart from the items. It shows the gold an augment adds and whether that is worth it for you.
- **Your build:** whether you are on a spell build or a right-click build. See [Steer the advice](#steer-the-advice).
- **Big damage combo** in *Max damage* shows a high-damage build that fits what you hold, why it works, and what is still missing.
- **Sockets:** the augments in your items and what to put into the free sockets.
- **Staying alive:** what your team lacks, and which items went with fewer deaths.

### Items

![The Items page](images/items.png)

Choose a hero, then search for a name or abbreviation such as `BKB`. Select Black King Bar to see its stats, parts, alternatives and strongest heroes. Press Escape to clear the search. *Antiques and parts* shows the antiques of a hero, and which small parts lead to most of them.

### Souvenirs

Choose a hero and open a souvenir to explore examples before playing. A standout win finished in the top 20% of similar wins on at least one measure. **Wave clear** and **Boss rounds** measure the player's share of team damage in those rounds. **Healing** measures recorded hero healing. **Survival** looks for low deaths alongside evidence of participation in fights.

The library contains 3,248 examples for 973 of the 1,028 hero and souvenir combinations. All 184 souvenirs have examples on at least one hero. A missing example means there was too little relevant evidence. The guide still checks the souvenir's mechanics, other souvenirs and spell upgrades.

For example, one Oracle with **Tether**, **Guardian Greaves** and four copies of the upgrade that increases health and mana sharing recorded 156,631 healing. The median was about 56,163 for 40 comparable Oracle wins. In separate public finales with that souvenir, item and at least one copy of the upgrade, 12 of 16 won, close to the matched average. The healing stood out. The evidence for a win advantage is weak.

![Souvenir recommendations and recorded results](images/souvenirs.png)

### Your runs

![The Runs page](images/runs.png)

Expand a row in **Runs** to review items, souvenirs, augments, allies, deaths and damage. Select an item for its recipe. Midway Scout stores up to 200 runs on your PC. Your completed runs can help calibrate your personal damage forecast. They never change item ratings.

## Choose a build goal

Choose a goal above the recommendations to change how the guide ranks your options.

- **Fun build** starts with the souvenirs you have. The next shop, skill advice and future souvenir picks favor ways to use their effects together. The guide remembers your goal. You can also choose **Fun build** under **Build goal** in the manual field guide.
- **Best to win** favors items and combinations associated with more wins for your hero. It compares public finales on the same hero and difficulty, grouped by net worth in bands of 5,000 gold before the finale.
- **Max damage** ignores win rates. It goes by the damage that players dealt in 4,886 recorded runs, split over their items, souvenirs and augments. Next to it you can pick what the damage is for: waves and the next boss, or one certain boss.

With **Oyo Malt Draught** on Legion Commander, try adding health and boosting Max HP Regen. The Draught helps you survive even on its own. If you see **Pyrebrand** or **Circlet of the Omniscience**, you can turn that regeneration into damage.

Some souvenirs want a different investment. With **Keen Beacon**, aim for four of its own upgrades while there are enough shops left. With Oracle’s **Wheel of Fortune**, upgrade **Fortune’s End** to cast it more often. These targets come from patterns in the playbook’s high-damage runs. The effect already works before you reach them.

In **Best to win**, Dark Seer players holding **Frostburn Skull and Pocket Mirror** won 36 of 44 public finales (82%). Comparable Dark Seer runs won about 69%. This small sample gives the pair a modest boost. It cannot tell you whether the pair caused the wins or how often a player with this build reached the finale.

The **Public builds** card checks the three highlighted pieces together against a separate set of wins and losses. It needs at least 12 matching finales. The comparison group had the same hero and souvenir at the same difficulty and similar net worth. A single copy of the exact upgrade qualifies. The rest of the player's inventory shows how the example finished.

The broader **Your souvenir plan** comparisons need at least 25 examples, or 60 when combining a souvenir set with both an item and a spell. A spell investment means two or more socketed augments on that spell. If there are too few examples, the guide names the smaller combination it could check and still uses the game mechanics. *Max damage* uses finished runs, so it cannot tell you how safe a build is.

Texts that start with **Measured** come from recorded runs. **Worked out** means calculated, for example from the armor of a boss. The rest comes from the numbers and texts of the game.

## Steer the advice

Midway Scout infers your play style from your build. Open **Build** to change the recommendation priorities.

- In **Public builds**, *Auto* follows a repeated result that fits your purchases, equipped souvenirs, available upgrades and remaining budget. A manual pick lets you try a rarer example. A warning explains when it no longer fits. The guide stops pushing an upgrade once you reach the recorded count.
- Under **Your build**, keep *Auto* or choose *Right-click*, *Both* or *Spells*.
- Under **Build around**, select a souvenir or skill to give it extra weight. The guide still checks the rest of your build. Select it again to clear your choice.

These choices end with the run.

If the result page after a won run cannot be read, the side window asks for your damage. You can skip that. With the number, later forecasts learn from how far they were off.

## Settings

Open the gear in the upper right. Press Escape or select the close button to return to the same page.

![Overlay, window and voice controls](images/settings.png)

| Setting | What it does |
| --- | --- |
| Overlay | Everything that is drawn over the game |
| Highlight | How strong the gold light is |
| Tier letters | S and A over the game |
| Skill to level up | The skill on the right |
| Card at the mouse | The card for what you point at |
| Size | Size of the text in the side window |
| Colour-blind colours | Other colours for tiers and arrowheads |
| Spoken advice | **Off** at launch. Choose Quiet, Normal or Loud for this live session. Closing or reloading the window resets it to Off. |

**Setup check** explains what the helper can read. Seeing **Waiting for the game feed** in the main menu is normal. During a run, check that the game feed and text recognition are ready.

**Make a problem report** creates diagnostic text and tries to copy it to your clipboard. Review it before posting. Keep your feed key, Edge profile and raw logs private.

## Watching a game

Select a hero while you spectate, and the advice is written as if you played that hero. Select another one, and it switches. If the shop is not on your screen, Midway Scout names the next part to look for instead.

In some games Dota sends no data about the players. Then the hero, the gold and the six main items are read from the screen. The small hero pictures at the top show whom it takes you to be watching. If that is wrong, click the right one.

## Where the ratings come from

- **From the game's own files:** prices, parts, numbers and texts of items, souvenirs, augments and bosses.
- Community projects supplied win rates, damage and deaths. Souvenir comparisons use [DC Build Brain public replay summaries](https://github.com/madonchik123/dc-build-brain/releases/tag/dc-brain-rows) through 1 January 2027. See [all sources](../THIRD_PARTY_NOTICES.md) and [how the comparisons work](../source/data-scripts/README.md).
- **From judgement:** some hints, for example how to deal with a boss, come from experience and not from numbers.

Small samples are pulled towards the average, so that a few lucky runs do not make an item look great. A patch can still change things overnight. The side window shows when the ratings were made and when Dota was last updated.

## Known limits

- Midway Scout counts the augments in your sockets from what it saw you buy, because the shop does not show them. Augments from visitors can be missing, and so can earlier ones if you start it in the middle of a run.
- After a souvenir choice it assumes that you took the one under your mouse, until the game shows otherwise.
- Allies are recognised by their portraits and by what they buy. You will not always see all of their items.
- The chances shown for the next shop are estimates from the shop rules in the game files.
- Recorded runs were mostly won or finished runs. They show what successful players did, which is not proof that it was the reason for their success.
