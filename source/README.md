# How Madsight is built

New here? [CONTRIBUTING.md](../CONTRIBUTING.md) has the short version: how to change something, build it and test it.

## The big picture

```
 Dota 2 ── game feed ───────────────┐
                                    ▼
 screen ── picture ── midway.ps1 ─▶ Server.cs ◀──▶ the page (side window)
             ▲        text                │         reads, rates, advises
             │        recognition         ▼
          Gate.cs                       Win.cs
          tells when to look            overlay and card at the mouse
```

1. `START.bat` runs `app/midway.ps1`. It puts the two feed files into Dota's folder, starts Dota, compiles the C# files and opens the side window.
2. Dota sends its **game feed** to `Server.cs`, a small server that only this computer can reach.
3. `midway.ps1` takes a **picture of the game** and lets Windows read the text in it. That takes a moment, so `Gate.cs` compares small parts of the picture several times a second and says when a shop opened, changed or closed.
4. **The page** asks the server for news (`/state`), works out the advice, and sends back what the overlay should draw (`/advice`). All the thinking happens here.
5. `Win.cs` **draws**. It knows nothing about the game, it only follows the rows of text it gets. Their format is described above `Draw` and `Feed`.

## What is where

| Place | What |
| --- | --- |
| `app/` | What players get. Windows compiles the `.cs` files at every start, so you edit them right there. C# 5 only |
| `app/index.html`, `app/guide.html` | **Made by `build.py`.** Do not edit them, your change would be lost |
| `app/data.json` | Items, heroes, souvenirs, ratings and statistics, one record per line |
| `app/img` | Pictures: `i_` items, `h_` heroes, `v_` souvenirs, `a_` skills, `x_` signs, `b_` larger copies. The overlay compares the screen with `i_`, `h_` and `v_`, so do not replace those |
| `source/page` | The page, in modules. See below |
| `source/build.py` | Puts the modules together |
| `source/package.py` | Makes the zip for players |
| `source/tests` | Tests and pictures. See below |
| `source/data-scripts` | How the numbers in `data.json` were worked out. [For reading only](data-scripts/README.md) |

### The modules of the page

| Module | What it does |
| --- | --- |
| `live.js` | Follows the run: takes the game feed and the text from the screen, keeps the state, starts everything |
| `map.js` | The second game feed: who is on the map and what is bought |
| `brain.js` | Reads the shop and the choices out of the text, rates them, and decides |
| `plan.js` | The plan for the next items, the odds of the next shop, the next boss |
| `syn.js`, `team.js`, `safe.js` | What fits together, who fits whom, and what keeps you alive |
| `build.js`, `sock.js`, `ex.js` | Your kind of build, sockets, and what comes attached to an item |
| `dmg.js`, `boss.js`, `fc.js` | *Max damage*, damage to one boss, the damage forecast |
| `sv.js`, `pb.js`, `path.js`, `cmb.js`, `meta.js` | Souvenirs: worth, how to play them, what sets them off, big combos, counted runs |
| `stage.js`, `view.js`, `bazaar.js`, `runs.js` | Draw the pages: Live, Build, Items, Your runs |
| `hover.js`, `ui2.js`, `set.js` | The card at the mouse, the voice, the settings |
| `view.css`, `icon.svg` | The look, and the only drawing of the icon |
| `site-index.html` | The older reference page behind *Look something up*. `build.py` takes shared functions from it and changes some of them on the way. It becomes `guide.html` |

All modules share one scope, so two functions must not have the same name. `build.py` stops if they do.

## Tests

They need Node.js 20 or newer and Microsoft Edge, but no game. In `source/tests`, once: `npm install`.

| Command | What it checks |
| --- | --- |
| `npm test` | Opens the page with a made-up shop and clicks through everything. Then puts HTML into the text from the game and makes sure that it stays text |
| `npm run test:windows` | The PowerShell and C# files, and what the small server gives out and refuses |
| `node compare.cjs <other app folder> [part] [parts]` | Runs 930 game situations through this page and another copy, and shows where the advice differs. Use it to see what a change really does. `0 3`, `1 3` and `2 3` in three windows is faster |
| `npm run pictures` | Not a test: draws the icon and the pictures in `docs/images` again |

Without Edge: `npx playwright install chromium`, and set `MADSIGHT_BROWSER=chromium`.

`demo.js` holds the made-up run. `fx.cjs` has the made-up shop for the first test.

## Names from before

Madsight was called *Midway live guide* until version 1.0. A few names have stayed on purpose, because older copies use them too: the two feed files in Dota's folder, the locks that keep two copies from running at once (`MidwayLive…`), and the keys under which the page saves settings and runs (`midway-live-…`). Change them, and players lose their runs or end up with two copies side by side.
