## What changes for the player?

Describe the problem, the change and how to reproduce it. For interface changes, include a screenshot from the simulated run.

## Checks

- [ ] Rebuilt the pages with `python source/build.py` and included changed outputs in `app`.
- [ ] Ran `npm.cmd test --prefix source/tests` and `npm.cmd run test:windows --prefix source/tests`.
- [ ] For changes to recommendations, checked `compare.cjs` against a baseline and explained any differences.
- [ ] For visible changes, refreshed the screenshots, player guide and `README.txt`.
- [ ] For packaging changes, ran `python source/package.py` and `python source/tests/release.py`.

Mention any checks you could not run. Please keep feed keys, player names, logs and browser profiles private.
