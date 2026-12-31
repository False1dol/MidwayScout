# Security and privacy

## Reporting a problem

Report vulnerabilities privately using [Security → Report a vulnerability](https://github.com/False1dol/MidwayScout/security/advisories/new). Include the version, affected component, impact and steps to reproduce with sample data. If the form is unavailable, request a private contact method in an issue without posting details. Only the [latest stable release](https://github.com/False1dol/MidwayScout/releases/latest) receives fixes.

Never post `app/feed-key.txt`, game feed configuration, raw `/state` responses, full logs or the `app/window` profile. Review screenshots and diagnostic reports for names, chat and local paths before sharing them.

## Verify a download

Get `MidwayScout-Windows.zip` and `SHA256SUMS.txt` from the [same GitHub release](https://github.com/False1dol/MidwayScout/releases). In the download folder, run these commands in PowerShell.

```powershell
Get-FileHash .\MidwayScout-Windows.zip -Algorithm SHA256 | Format-List Hash
Get-Content .\SHA256SUMS.txt
```

Compare all 64 characters, ignoring case. If they differ, discard the download. The checksum detects a different or incomplete file. It does not authenticate the publisher. The Windows scripts are unsigned.

## What runs locally

- **Live mode** uses Dota’s Game State Integration feed and Windows text recognition. The helper reads the visible game and draws an overlay. It never reads game memory or sends clicks or keys to Dota.
- **The local server** listens on `localhost:41873`. It checks the host, loopback address and browser origin. Both feed endpoints require a per-installation key in `auth.token`. Protect that key like a password.
- **Browser access** includes the two pages, game data, artwork, live state and a redacted log excerpt for problem reports. The server never serves the helper scripts, key file or Edge profile. Game text must remain inert when rendered.
- **Networking** for the helper and guide stays on this computer. Selecting an external reference link opens that site in your browser. Edge, Steam and Dota have their own network and privacy settings.
- **The demo** runs from local files and uses simulated readings and temporary settings. It skips the helper, game configuration and overlay.

## Files on your computer

- `app/window/` holds the dedicated Edge profile, saved runs and live preferences.
- `app/feed-key.txt` holds the shared game feed key. `app/log.txt` and `app/shop-look.txt` hold startup diagnostics and shop calibration.
- In Dota’s `cfg/gamestate_integration` directory, the helper writes `gamestate_integration_midway_live_guide.cfg` and `gamestate_integration_midway_live_map.cfg`.
- `AUTOSTART.bat` creates an optional shortcut in the Windows Startup folder.

**Settings → Make a problem report** prepares text locally and attempts to copy it to your clipboard. The app omits raw game text and player names, and the helper redacts Windows user profile paths in the log excerpt. Check the report before sharing it.

**Removal deletes local run history.** Back up `app/window` first if you want to keep it. Close the side window, run `REMOVE.bat` and review the list before confirming. Separately remove the downloaded folder and any Steam option you added only for this app. Offline browser data can be cleared through your browser.

## Checks for maintainers

[Windows checks](source/tests/windows.ps1) exercise local server restrictions and feed validation. [Injection tests](source/tests/inject.cjs) check game text rendering. [Release checks](source/tests/release.py) verify that the ZIP contains only the expected app files and images. The [developer guide](source/README.md#build-and-test) lists the commands.
