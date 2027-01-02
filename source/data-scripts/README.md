# How the numbers were worked out

The scripts in the subfolders document how the original statistics in `app/data.json` were calculated. They depend on files and paths from the computer that built the catalog. The standalone [souvenir comparison script](souvenir_results.py) runs with Python 3.9 or newer and a folder of public replay summaries.

Each line of `data.json` has a kind (`t`). This is where they come from:

| Folder | What it does | Kinds it makes |
| --- | --- | --- |
| `items` | Reads heroes, items, souvenirs, augments and bosses from the game files (`extract.py`, `kv.py`), adds texts and hints (`content.py`), and blends win rates of several sources into ratings | `hero`, `item`, `souv`, `rounds`, `visitors`, `bosses`, `elites`, `diffs`, `blessings`, `curses`, `rate`, `pair`, `combo`, `augb`, `augx`, `more` |
| `damage` | Who dealt how much damage in 4,886 recorded runs, split over items, souvenirs and augments. What fits together, what works against bosses, how sockets were used | `dmg`, `sock` |
| `forecast` | The damage forecast from 5,119 finished runs | `fc` |
| `souvenirs` | When it pays to build around a souvenir | `sv` |
| `combos` | The builds behind unusually high damage | `cmb` |
| `playbook` | How to play each souvenir, and how well that is backed by runs | `pb` |
| `team` | Which items and allies went with fewer deaths | `safe` |
| `souvenir_results.py` | Compares finale wins for sets of one to three souvenirs, finished items and spells with at least two socketed augments | `results` |
| `souvenir_builds.py` | Finds standout public wins and checks the same souvenir, finished item and exact upgrade on separate finales | `builds` |

Two ideas come up everywhere:

- **Small samples are pulled towards the average.** Three won runs do not make an item great.
- **Results are checked on runs that were not used to find them,** so that luck is not mistaken for a rule.

The sources and their licences are in [THIRD_PARTY_NOTICES.md](../../THIRD_PARTY_NOTICES.md).

## Fun build

The Midway souvenir playbook uses the same 184 souvenir IDs, item lists, partner rules and hero pools as the catalog. The top-run analysis adds observations from 20,212 players in 5,053 recorded runs up to Puppet King. It compares damage within the same hero, difficulty and gold. It cannot measure the value of healing and protection or establish which effect caused the damage.

The importer reads `playbook.json` from the supplied ZIP. It matches upgrades by hero, skill and stat, then stores the results under `pb.top` in the catalog. The app and ordinary builds work without the archive. To refresh from a matching copy, run these commands at the repository root.

```powershell
python source/data-scripts/playbook/import_fun.py "Midway souvenir playbook.zip"
python source/build.py
```

Fun build uses the observed roles to choose between stacking the souvenir and improving the skills that trigger it. Recorded items and upgrades help rank pieces that already fit the mechanics. The partner list can break ties between compatible offers. The four-upgrade goal comes from the playbook's four-or-more group. The remaining-shop estimate and rating weights are heuristics.

## Public build library

The library covers 23,948 player finishes in 5,987 winning matches. A build is an example selected for one hero, souvenir and role. The same win can illustrate several souvenirs. The app includes 3,248 examples across 973 hero and souvenir combinations, covering all 184 souvenirs. The 55 combinations without a qualifying example use the existing mechanics and ratings.

### Reproduce the library

Put the following public files together in one folder. Use a fresh folder for each snapshot.

1. Download the [dated replays](https://github.com/umidsodikov/midway-of-madness-plus/tree/9f395e4d81e8fa8755a0dda17cc5c9152f0af048/replays) from 16 December 2026 through 1 January 2027. Keep the original `rp_*.jsonl` names. Add [recent.jsonl](https://github.com/umidsodikov/midway-of-madness-plus/blob/9f395e4d81e8fa8755a0dda17cc5c9152f0af048/recent.jsonl) and [md.jsonl](https://github.com/umidsodikov/midway-of-madness-plus/blob/9f395e4d81e8fa8755a0dda17cc5c9152f0af048/raw/md.jsonl) from the same revision.
2. Add `dota_ids.json` and `affixes.json` from the [matching dictionaries](https://github.com/umidsodikov/midway-of-madness-plus/tree/c1c8b95f32ab7da279fc33b9a7bf7225800a266b/data).
3. Include the 13 DC Build Brain files identified [below](#rebuild-the-souvenir-comparisons). Run the commands below from the repository root. Both data scripts use the Python 3.9+ standard library. Each replaces only its own catalog row.

```powershell
python source/data-scripts/souvenir_builds.py ..\replays
python source/build.py
python source/tests/test_souvenir_results.py
npm.cmd test --prefix source/tests
```

### How examples qualify

The script deduplicates winning matches. Each example retains the recorded hero's recognized souvenirs, items and counts of identifiable augments. The upgrade must match the ability or souvenir and its exact set of stat keys. The app omits ambiguous upgrades, names and match IDs.

For each player, find up to 48 other winners on the same hero and difficulty, preferring similar final item cost, upgrade count and game duration. Insanity runs form one group with a preference for nearby levels. Each measure needs at least 16 peers with data. The player must rank in the top fifth with ties counted halfway.

| Role | Additional requirement |
| --- | --- |
| Wave clear | Share of team damage outside boss rounds at least three percentage points above the median |
| Boss rounds | Share of team damage during boss rounds at least three points above the median, including other enemies in those rounds |
| Healing | At least 10,000 recorded hero healing and 25% above the median |
| Survival | At least two fewer deaths than the median, with damage or healing at or above the 45th percentile |

For each hero and souvenir, search for a finished item from the hero's pool and a specific ability or souvenir augment that appeared together in a standout win. Prefer repeated results, direct links to the souvenir and the player's other contributions. Unlisted combinations need at least two standout wins. Keep distinct examples for up to four roles. The first item in `i` and the upgrade in `k` identify the combination to check. The fields `s` and `a` hold the example's souvenirs and upgrade counts. The field `stat` holds the observed result, peer median and peer count. The pair `repeat` counts standout wins and all wins with enough data for that comparison.

### Separate win check

After selecting examples, exclude the 87 overlapping matches from the DC Build Brain sample. For each of the remaining 134,961 player records, check for the same hero, anchored souvenir, exact item and at least one socketed copy of the exact upgrade. Other pieces and the example's stack count can differ. Expected wins use players with the same hero and souvenir matched on difficulty and pre-finale net worth in 5,000-gold bands. The field `check` holds the sample size, wins and expected wins for the 2,103 combinations with at least 12 observations.

Across 133,516 matching observations, players won 94,692 times against about 91,437 expected, a difference of 2.44 percentage points. A player may match multiple combinations, teammates share an outcome and the sample excludes early defeats. This is an association, with no estimate of how much following the guide changes a player's chance of winning.

**Auto** requires a second standout win and a repeat count after removing the example equal to at least 20% of the full sample. It skips a combination if its adjusted win difference is at most −2 points, using `100 × (wins − expected) / (n + 50)`. A missing win check is neutral. Auto checks gold, conflicts, prerequisites, current items and upgrades, other held souvenirs and manual focus. It gives the core item and upgrade priority without requiring the full inventory. Shopkeeper's Favor keeps its free reroll advice. **Max damage** retains its separate scoring.

## Rebuild the souvenir comparisons

Place the selected [DC Build Brain replay summaries](https://github.com/madonchik123/dc-build-brain/releases/tag/dc-brain-rows) in a separate folder. The bundled snapshot used the ten daily `rows-YYYYMMDD-compact.jsonl.gz` files from 17 through 26 December 2026, then `rows-20261230-2330-recovered-89-96.jsonl.gz`, `rows-20261231-compact.jsonl.gz` and `rows-20270101-1157-gh.jsonl.gz`. No raw replay records, player names or match IDs go into the comparison table.

Run these from the repository root with the folder path in place of `..\replays`. The holdout command checks the last two files without writing to the catalog. The following command uses all files, replaces the `results` row and leaves the original ratings intact.

```powershell
python source/tests/test_souvenir_results.py
python source/data-scripts/souvenir_results.py ..\replays --holdout 2
python source/data-scripts/souvenir_results.py ..\replays
python source/build.py
```

### Counting and scoring

The script deduplicates match IDs and keeps matches with a known winner that reached round 14. Each eligible player's expected chance of winning is the observed finale win rate in their group, with the same hero, difficulty and round 13 net worth in 5,000 gold bands. The result covers 135,309 player records in 33,837 matches. It cannot estimate the risk of losing before the finale.

The table uses sorted souvenir IDs joined with `+`. Under each set, the empty key is its total. Other keys name an item (`i:octarine_core`), a skill by catalog index (`a:2`) or both (`i:octarine_core+a:2`). Each value contains the number of qualifying players, their wins and the sum of their expected wins. Unrecognized skills are skipped. The minimum is 25 observations, rising to 60 for joint item and skill comparisons. The snapshot has 40,755 comparisons, including 12,117 with both an item and a skill.

**Best to win** uses the largest supported subset that includes the proposed souvenir. A proposed item or spell gets only the additional difference over the same souvenirs and any other required gear. The rating adjustment shrinks by `n / (n + 80)` and stays within seven points either way. **Max damage** ignores this table.

### Check on later matches

With the last two files held out, 28,772 matches supplied the ratings and 5,065 later matches supplied the check. Hero and souvenir pairs at least two points above their matched baseline after shrinkage appeared 4,863 times in the later matches. They won 3.85 percentage points more often than their matched groups. Pairs at least two points below baseline appeared 1,983 times and won 0.28 percentage points less often. A player can contribute multiple pairs, and teammates share one outcome. These observations measure how the associations carried forward. They do not measure the effect of following the guide.
