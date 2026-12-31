# Contributing to Midway Scout

For a wrong recommendation, [open an issue](https://github.com/False1dol/MidwayScout/issues/new/choose) with the hero, stage, offered items and expected pick. For a crash, include the steps that reproduce it. **Settings → Make a problem report** prepares diagnostic text. Check it for personal details before posting. Follow [SECURITY.md](SECURITY.md) for private reports.

## Try a change locally

Open `DEMO.html` from a checkout to see the sample shop immediately. No game, developer tools or running helper are needed for the preview. Select **Exit demo** to try the offline hero guide.

For development, use Windows, Python 3, Node.js 20 or newer and Microsoft Edge. The Windows tests use Windows PowerShell 5.1. Run these commands in PowerShell from the repository root.

```powershell
npm.cmd ci --prefix source/tests
python source/build.py
npm.cmd test --prefix source/tests
npm.cmd run test:windows --prefix source/tests
```

1. Find the relevant module in the [developer guide](source/README.md). Edit the browser code in `source/page` or the native code in `app/*.cs` and `app/*.ps1`.
2. After a page, catalog or demo change, run `python source/build.py`. Reload `DEMO.html` or the live window. Include the regenerated files in your change.
3. Run the tests. They use simulated readings and an isolated local server. Only use `START.bat` if you intend to configure Dota and run the live app.

## Before opening a pull request

- Keep the app read-only with respect to the game. Use the local feed and screen recognition. Never read game memory, send input or upload player information.
- Escape game text with `esc()` or `tip()`. Keep spoken advice off on launch, including when importing older preferences.
- Use C# 5 syntax. Save `.bat`, `.ps1` and `.cs` files as ASCII with CRLF line endings. Browser sources use UTF-8 and LF.
- Include updated `app/index.html`, `app/guide.html` and `app/offline.js` when their inputs change. Check `git status --short` for new files as well as edits.
- If advice changes, compare it against a clean baseline using [the comparison test](source/README.md#compare-recommendations).
- For visible changes, update the [player guide](docs/user-guide.md), [download instructions](README.txt) and affected screenshots. Keep both `DEMO.html` and `START.bat` easy to find.
- Never attach real profiles, feed keys or unedited logs. Keep screenshots free of player names.

## Refresh screenshots

```powershell
python source/build.py
npm.cmd run pictures --prefix source/tests
```

This rebuilds the Windows icon, app screens, overlay illustration, README banner and GitHub social preview from the bundled sample run. Inspect the output in [docs/images](docs/images). Rebuild the full set after changing the shop because the social preview uses the buy order. See [selective capture commands](source/README.md#screenshots).

## Prepare a release

1. Set `VER` in `source/page/set.js`. Change `RATED` only when the ratings change. Add a matching `## 1.1.0` section to [CHANGELOG.md](CHANGELOG.md), substituting the new version.
2. Rebuild, test and inspect the images. Check the archive and its generated release notes locally. Use the intended tag in place of `v1.1.0`.

   ```powershell
   python source/package.py --tag v1.1.0
   python source/tests/release.py
   git diff --check
   git status --short
   ```

3. Review `dist/notes.md` and `dist/MidwayScout-Windows.zip`. Keep `dist` local. The archive test opens the extracted demo and checks the file list, integrity and catalog. Check the game integration separately if it changed.
4. After the reviewed changes are on the release branch, verify the target with `git remote -v`. Only push a release tag when you intend to publish.

   ```powershell
   git tag v1.1.0
   git push origin v1.1.0
   ```

The [release workflow](.github/workflows/release.yml) runs the [test workflow](.github/workflows/tests.yml) before publishing the ZIP. The README links to the runnable archive of `main` so it works before the first release. After publishing, verify the [latest release download](https://docs.github.com/en/repositories/releasing-projects-on-github/linking-to-releases) at `https://github.com/False1dol/MidwayScout/releases/latest/download/MidwayScout-Windows.zip`. Keep the asset name stable. For a new GitHub repository, upload [social-preview.png](docs/images/social-preview.png) under **Settings → General → Social preview**.
