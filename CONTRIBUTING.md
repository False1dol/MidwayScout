# Contributing

Thank you for helping! You do not have to write code for it: a report about wrong advice is just as useful. [Open an issue](../../issues/new/choose) and paste the text from *Settings → Make a problem report*.

## Change something

You need Python 3. For the tests also Node.js 20 or newer and Microsoft Edge.

```
git clone <address of this project>
cd <its folder>
```

1. Edit a file in `source/page`. The Windows part is in `app/*.cs` and `app/*.ps1`.
2. `python source/build.py` puts the page together. Commit what it changes in `app` as well, so that a plain download of the project works.
3. Run the tests. None of them needs the game.

```
cd source/tests
npm install
npm test
npm run test:windows
```

4. To try it in the game, double-click `START.bat` in your clone.

[source/README.md](source/README.md) explains what is where and how the pieces fit together.

## What to keep in mind

- **Madsight only watches.** No reading of the game's memory, no clicks or keys sent to the game, no internet connection. These will not change. [SECURITY.md](SECURITY.md) has the full list.
- **All modules of the page share one scope.** Two functions must not have the same name; `build.py` stops if they do.
- **`build.py` changes some lines of `site-index.html` while it builds** and looks for their exact text. If you edit one of them, it stops and shows you which.
- **C# 5 only.** Windows PowerShell 5.1 compiles the `.cs` files on the player's PC. Newer C# does not work there.
- **Only plain letters in `.ps1`, `.cs` and `.bat`,** because Windows PowerShell reads them in an old alphabet.
- **Escape what comes from the game** with `esc()` or `tip()` before it goes into the page.
- **Plain English.** Many players are not native speakers. Short sentences, no jargon.
- If you change what a player sees, also change [docs/user-guide.md](docs/user-guide.md) and `README.txt`, which is the manual in the download.

## Pictures

`npm run pictures` in `source/tests` draws the icon and all pictures in `docs/images` again, from a made-up run. Use it after a change to the look. Please do not add real screenshots with names of players.

## Make a release

1. Set the version in `source/page/set.js` (`VER`), and `RATED` if the ratings are new.
2. Write what is new in `CHANGELOG.md`, under a heading with that version.
3. Run `python source/build.py`, commit, and push a tag with the same number:

```
git tag v1.0.0
git push origin v1.0.0
```

GitHub then runs the tests, makes the zip and publishes it under *Releases*. `python source/package.py` makes the same zip on your own PC, in `dist`.
