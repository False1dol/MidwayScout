# Contributing to Midway Scout

For a wrong recommendation, [open an issue](https://github.com/False1dol/MidwayScout/issues/new/choose) with the hero, stage, offered items and expected pick. For a crash, include the steps that reproduce it. **Settings → Make a problem report** prepares diagnostic text. Check it for personal details before posting. Follow [SECURITY.md](SECURITY.md) for private reports.

Please follow the [code of conduct](CODE_OF_CONDUCT.md). Contribute only material you have the right to share. This project uses the [MIT licence](LICENSE) for its own code and documentation. For third-party changes, include the source, applicable terms and any alterations in [the notices](THIRD_PARTY_NOTICES.md).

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

Use one stable `vMAJOR.MINOR.PATCH` tag per published version. Substitute your version for `1.1.0` below.

1. Set `VER` in `source/page/set.js`. Update `RATED` only for new ratings. Add a dated entry such as `## 1.1.0 - 2026-12-31` at the top of [CHANGELOG.md](CHANGELOG.md) and match the version and date in [CITATION.cff](CITATION.cff). Review the licence and third-party notices.
2. Rebuild and run the tests above. Review any changed screenshots. Package the app and open the extracted demo through the release test.

   ```powershell
   python source/package.py --tag v1.1.0
   python source/tests/release.py
   git diff --check
   git status --short
   ```

3. Review `dist/notes.md`, `dist/SHA256SUMS.txt` and `dist/MidwayScout-Windows.zip`. Keep `dist` local. Check live integration separately if it changed.
4. Push the reviewed commit to `main`. Wait for [Windows tests](https://github.com/False1dol/MidwayScout/actions/workflows/tests.yml) to pass on that commit. Verify the remote and commit. **Pushing the tag publishes a public release.**

   ```powershell
   git remote -v
   git log -1 --oneline origin/main
   git tag -a v1.1.0 origin/main -m "Midway Scout 1.1.0"
   git push origin refs/tags/v1.1.0
   ```

5. Watch the [release workflow](.github/workflows/release.yml). It checks the tag against the app version, runs the [Windows suite](.github/workflows/tests.yml) and passes the tested archive, checksum and notes to the publishing job. If publication fails, inspect the run before retrying. Fix published versions in a new patch release. Keep existing release tags intact.
6. Download [the latest Windows ZIP](https://github.com/False1dol/MidwayScout/releases/latest/download/MidwayScout-Windows.zip) and [its checksum](https://github.com/False1dol/MidwayScout/releases/latest/download/SHA256SUMS.txt) into an empty folder. On the release commit, run `python source/tests/release.py --download <folder>` to check both files and open the demo. Keep the asset names stable for existing links.

The repository social preview is [docs/images/social-preview.png](docs/images/social-preview.png). Update it under **Settings → General → Social preview** after a branding change.
