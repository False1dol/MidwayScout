# Security and privacy

## Reporting a problem

Please use **Security → Report a vulnerability** on this project’s GitHub page. If that option is missing, open a public issue requesting a private contact method. Keep the technical details private. Only the latest release receives fixes.

Never post `app/feed-key.txt`, game feed configuration, raw `/state` responses, full logs or the `app/window` profile. Review screenshots and diagnostic reports for names, chat and local paths before sharing them.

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
