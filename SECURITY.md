# Security

## Reporting a problem

Please do not write about a security problem in a public issue. Use **Security → Report a vulnerability** on the GitHub page of this project. If you do not see that button, open an issue that only says that you found something, without any details.

Only the latest version gets fixes.

## What Madsight promises

A change that breaks one of these is a security problem, even if everything still works.

- **It sends nothing over the internet.** The page and the scripts only talk to `localhost`.
- **Only your own PC can reach it.** The small server listens on `localhost:41873`. It refuses other computers, other websites (`Origin`) and other names for this computer (`Host`).
- **It only gives out its page, its data and its pictures.** Never the key of the game feed, the scripts, or the folder with your settings.
- **The game feed needs a key.** Each copy makes its own. What comes without it is refused.
- **Text from the game stays text.** Names and chat messages that are read from the screen must never become part of the page as HTML.
- **It only watches the game.** It does not read or change the memory of Dota and sends it no keys and no clicks.
- **A problem report holds nothing private:** no player names, no match number, no Windows user name.

`source/tests/windows.ps1` and `source/tests/inject.cjs` check most of this. They run for every change.
