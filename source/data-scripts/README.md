# How the numbers were worked out

**For reading only.** These scripts made the statistics in `app/data.json`. They show where a number comes from and how it was calculated, but they do not run as they are: they read files that are not part of this project, from folders of the computer they were written on, and some ran only once.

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

Two ideas come up everywhere:

- **Small samples are pulled towards the average.** Three won runs do not make an item great.
- **Results are checked on runs that were not used to find them,** so that luck is not mistaken for a rule.

The sources and their licences are in [THIRD_PARTY_NOTICES.md](../../THIRD_PARTY_NOTICES.md).
