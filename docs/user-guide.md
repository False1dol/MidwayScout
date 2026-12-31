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
| **Green arrowheads** | It adds something, two of them: it adds a lot. In *Best to win* that is your chance to win, in *Max damage* your damage |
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
- **Souvenir synergies** shows what sets off your main souvenir and what makes it stronger.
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

![The Build page](images/build.png)

- **How to play your souvenir:** what to do with it, what to watch out for, and how several souvenirs work together or against each other.
- **Pathways:** what triggers your main souvenir, and what makes that happen more often. Ratings rise for these pieces by themselves.
- **Augments and drawbacks here:** what comes attached to the items in this shop, rated apart from the items. It shows the gold an augment adds and whether that is worth it for you.
- **Your build:** whether you are on a spell build or a right-click build. See [Steer the advice](#steer-the-advice).
- **Big damage combo:** the build behind the biggest recorded damage that fits what you hold, why it works, and what is still missing.
- **Sockets:** the augments in your items and what to put into the free sockets.
- **Staying alive:** what your team lacks, and which items went with fewer deaths.

### Items

![The Items page](images/items.png)

Choose a hero, then search for a name or abbreviation such as `BKB`. Select Black King Bar to see its stats, parts, alternatives and strongest heroes. Press Escape to clear the search. *Antiques and parts* shows the antiques of a hero, and which small parts lead to most of them.

### Souvenirs

All souvenirs of any hero, in three groups that tell you how well they did for recorded players: **Runs back it**, **Runs are split** and **Theory so far**. Theory means at least 10% less damage than usual. Those builds are ideas that nobody has proven yet.

![Souvenir recommendations and recorded results](images/souvenirs.png)

### Your runs

![The Runs page](images/runs.png)

Expand a row in **Runs** to review items, souvenirs, augments, allies, deaths and damage. Select an item for its recipe. Midway Scout stores up to 200 runs on your PC. Your completed runs can help calibrate your personal damage forecast. They never change item ratings.

## Best to win or Max damage

Choose a goal above the recommendations to change how the guide ranks your options.

- **Best to win** favors items and combinations associated with more wins for your hero.
- **Max damage** ignores win rates. It goes by the damage that players dealt in 4,886 recorded runs, split over their items, souvenirs and augments. Next to it you can pick what the damage is for: waves and the next boss, or one certain boss.

All those runs were finished runs. So *Max damage* cannot tell you how safe a build is.

Texts that start with **Measured** come from recorded runs. **Worked out** means calculated, for example from the armor of a boss. The rest comes from the numbers and texts of the game.

## Steer the advice

Midway Scout infers your play style from your build. Open **Build** to change the recommendation priorities.

- Under **Your build**, keep *Auto* or choose *Right-click*, *Both* or *Spells*.
- Under **Build around**, select a souvenir you hold or one of your skills. The guide prioritizes options that support it. Select it again to clear your choice.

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
- **From recorded runs:** win rates, damage and deaths, collected by several community projects in December 2026. They are listed in [THIRD_PARTY_NOTICES.md](../THIRD_PARTY_NOTICES.md).
- **From judgement:** some hints, for example how to deal with a boss, come from experience and not from numbers.

Small samples are pulled towards the average, so that a few lucky runs do not make an item look great. A patch can still change things overnight. The side window shows when the ratings were made and when Dota was last updated.

## Known limits

- Midway Scout counts the augments in your sockets from what it saw you buy, because the shop does not show them. Augments from visitors can be missing, and so can earlier ones if you start it in the middle of a run.
- After a souvenir choice it assumes that you took the one under your mouse, until the game shows otherwise.
- Allies are recognised by their portraits and by what they buy. You will not always see all of their items.
- The chances shown for the next shop are estimates from the shop rules in the game files.
- Recorded runs were mostly won or finished runs. They show what successful players did, which is not proof that it was the reason for their success.
