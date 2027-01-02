# Midway Scout developer guide

[Contributing](../CONTRIBUTING.md) · [Player guide](../docs/user-guide.md) · [Security](../SECURITY.md) · [Data sources](data-scripts/README.md)

Run commands from the repository root. A checkout contains the generated pages, so you can open `DEMO.html` before installing tools. To make changes, use Python 3, Node.js 20+ and Microsoft Edge. The Windows helper uses Windows PowerShell 5.1 and C# 5.

## Choose a way to run it

- **Sample run** — `DEMO.html` opens seven snapshots from `source/tests/demo.js`. Test a shop, boss, souvenir, result or settings using the normal recommendation logic with an isolated store in memory. The demo skips the live polling loop. **Exit demo** returns to the offline guide when opened from disk.
- **Offline browsing** — `app/index.html` loads `app/offline.js` for hero pairings, items and souvenirs. `app/guide.html` opens a separate planner for manual hero, gold and shop input. Local file preferences use browser storage.
- **Live integration** — `START.bat` runs the Windows helper, writes Dota feed configuration and can start the game. Use it for recognition, speech and overlay placement. Browser tests use isolated profiles and simulated readings.
- **Automatic startup** — `AUTOSTART.bat` toggles a Windows Startup shortcut to `app/auto.ps1`. The watcher starts the helper when Steam opens Dota.

## Build and test

```powershell
npm.cmd ci --prefix source/tests
python source/build.py
python source/tests/test_souvenir_results.py
npm.cmd test --prefix source/tests
npm.cmd run test:windows --prefix source/tests
```

| Check | Coverage |
| --- | --- |
| `combos.cjs` | All 1,028 hero and souvenir combinations in all three modes, 3,248 public builds, conflicts, simulated buys, level choices and the offline field guide |
| `test_souvenir_results.py` | Replay parsing, duplicate and early exit filtering, whole loadouts, role selection, exact upgrade matches and sample thresholds |
| `smoke.cjs` | Simulated local feed, visible advice, overlay messages, clean and upgraded audio settings, navigation, missing resources and unexpected requests |
| `inject.cjs` | Game strings containing HTML remain inert across 2,000 renders |
| `journey.cjs` | Direct demo entry, hero previews, settings, keyboard focus, run isolation, forecasts while browsing, match reset, scene changes, text scaling and six window widths |
| `windows.ps1` | Parses PowerShell, checks file encoding, compiles C#, and exercises a temporary loopback server including authentication, origin checks, routes and redaction |
| `release.py` | Checks the packaged files and README download name, extracts the ZIP into a temporary folder and runs `journey.cjs` against it |

The browser suite uses the installed Edge by default. To use Playwright Chromium, run `npx.cmd playwright install chromium` from `source/tests` and set `$env:MIDWAY_SCOUT_BROWSER = 'chromium'` in that PowerShell session. The older `MADSIGHT_BROWSER` variable still works. Native checks and the overlay capture need Windows.

## How a live update reaches the screen

1. `app/midway.ps1` acquires the single-instance lock, compiles the C# sources and starts `Server.cs` on `localhost:41873`. It configures two Game State Integration feeds. Dota loads them at startup.
2. Dota posts the primary snapshot to `/gsi` and a slower map feed to `/map`. Both require `auth.token`. The server removes authentication data from the snapshot and reduces the map feed to the fields used by the app.
3. `Gate.cs` watches for changes in the game window and tells the PowerShell helper when to run Windows text recognition. Results go into the same local state.
4. The page polls `/state?seen=…`. In `live.js`, `step()` updates the run, rates the offers, records the forecast, saves a snapshot and renders the active view. Forecasts continue while the player browses reference pages.
5. The page posts instructions to `/advice` when they change and sends a periodic refresh. `Win.cs` draws the highlights and hover card. The helper uses Windows speech only for a new `S` row. Turning speech off suppresses those rows.
6. `Settings → Make a problem report` reads a redacted log excerpt from `/log` and creates the report locally. Never include keys, raw state, player names or unsanitised logs in diagnostics.

Live mode reads `app/data.json`. Browsers restrict local file requests, so `catalog.js` uses a script copy for direct file access. `source/build.py` regenerates that copy and both HTML pages. The server never exposes the script copy or the Edge profile.

## Where to change behavior

Browser modules live in [source/page](page). They share a scope in the generated live page. The build checks for duplicate function names and checks several exact text substitutions in `site-index.html`. Update the build and the shared helpers together when changing those lines.

| Area | Files |
| --- | --- |
| Startup, game state, spectators and OCR | `live.js`, `map.js`, `catalog.js` |
| Shopping, planning and ratings | `brain.js`, `plan.js`, `syn.js`, `team.js`, `safe.js` |
| Shared souvenir triggers, pair rules, public comparisons and matching a winning build | `triggers.js`, `combos.js`, `examples.js` |
| Playbook priorities in Fun build | `fun.js`, `combos.js`, `pb.js`, `stage.js` |
| Build focus, sockets, attached augments and drawbacks | `build.js`, `sock.js`, `ex.js` |
| Damage mode, bosses and forecasts | `dmg.js`, `boss.js`, `fc.js` |
| Souvenir advice and combinations | `sv.js`, `pb.js`, `path.js`, `cmb.js`, `meta.js` |
| Navigation, hero preview, responsive layout | `shell.js`, `shell.css`, `view.css` |
| Live, Build, Items and Runs views | `stage.js`, `view.js`, `bazaar.js`, `runs.js` |
| Hover card, spoken cues, preferences, version and rating date | `hover.js`, `ui2.js`, `set.js` |
| Field guide and shared rating helpers | `site-index.html` |
| Catalog and rating provenance | [app/data.json](../app/data.json), [data script notes](data-scripts/README.md) |

Edit the C# and PowerShell sources directly in `app`. Treat `app/index.html`, `app/guide.html` and `app/offline.js` as generated files. Commit those outputs with their inputs. No JavaScript build dependencies ship to players.

## State and compatibility

- **Spoken advice** starts at `0` for every page load. `loadCfg()` ignores legacy voice levels. `applyCfg()` persists the other preferences and leaves the current volume in memory. `voiceRow()` skips muted events so the player can opt in mid-run.
- **Saved builds and preferences** use the existing `midway-live-*` storage keys. The field guide has a separate `midway-guide-1` entry. The demo uses its own in-memory store.
- **Earlier names** include Madsight and Midway live guide. Keep the `MidwayLive…` locks, both `gamestate_integration_midway_live_*.cfg` filenames and the shortcut icon path `app/madsight.ico` compatible. Startup and removal account for earlier shortcuts.
- **Private runtime files** include `app/window/`, `feed-key.txt`, `log.txt` and `shop-look.txt` under `app`. Keep them out of commits, test fixtures and downloads. Adding a file to `.gitignore` alone does not control the release. `source/package.py` has its own allowlist.

## Compare recommendations

Keep a clean copy of the baseline `app` folder, including its generated page and catalog. Rebuild your working copy, then run the comparison against the baseline. This example assumes it lives next to the checkout.

```powershell
node source/tests/compare.cjs ..\baseline\app
```

The comparison covers 31 heroes, two rating modes, five stages and three situations for 930 scenarios. Inspect the reported advice differences, invalid markup and page errors. Spoken cues are excluded. The comparison uses placeholder images, so check the real screenshots separately. For three independent parts, append `0 3`, `1 3` or `2 3` to the command.

## Screenshots

```powershell
python source/build.py
npm.cmd run pictures --prefix source/tests
```

The pictures come from a simulated run. The overlay illustration uses the native drawing code over a mock shop because the app excludes its overlay from capture. Review the files in [docs/images](../docs/images) at both wide and narrow sizes.

| Command from the repository root | Output |
| --- | --- |
| `node source/tests/pictures.cjs screens social` | Live pages, offline demo, hero guide, buy order, README banner and social preview |
| `node source/tests/pictures.cjs overlay` | Native overlay illustration |
| `node source/tests/pictures.cjs ico` | Nine-size Windows shortcut icon |

The social card uses the buy-order screenshot. Generate `screens` before or together with `social`. The branding assets are `app/img/x_scout.png` and `app/img/x_midway.png`. Keep the existing `i_`, `h_` and `v_` game images intact. They also support recognition.

## Package locally

```powershell
python source/package.py
python source/tests/release.py
```

The packager rebuilds the pages and writes three files under `dist/`.

| Output | Purpose |
| --- | --- |
| `MidwayScout-Windows.zip` | A single `MidwayScout` folder with the launchers, quick start, licence notices and app |
| `SHA256SUMS.txt` | SHA-256 of the ZIP, compatible with `sha256sum --check` |
| `notes.md` | Release page with the versioned download, demo, upgrade instructions and checksum |

`source/package.py` reads the app version from `source/page/set.js` and the release date and notes from `CHANGELOG.md`. The date fixes the ZIP timestamps. It packs an explicit list of files and sorted game images. New runtime files must also appear in the expected list in `source/tests/release.py`. Never include a local Edge profile, feed key, calibration or log.

GitHub Actions sets `GITHUB_REPOSITORY` for the project URLs. The release job publishes the exact ZIP from the Windows test job after verifying its checksum. See the [release checklist](../CONTRIBUTING.md#prepare-a-release) for tagging and verification.
