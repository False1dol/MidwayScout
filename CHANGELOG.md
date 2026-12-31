# Changelog

## 1.1.0 - 2026-12-31

Madsight is now **Midway Scout**. Look for the gold fox on the window and in the field guide.

- **Live** shows named purchases in order, what to pin, the price of each pick and how much gold will remain. Open **More run details** for extra panels in shorter windows.
- **Build** lets you plan before a match. Pick a hero on the waiting screen to see their partners and open a build from any portrait.
- **DEMO.html** opens a sample shop from the extracted folder. Switch between seven moments or exit the demo to browse the field guide. Your own settings and runs stay separate.
- **Spoken advice starts off** on every launch, even after an upgrade. Choose a volume in Settings to enable it for the current session.
- Search and Settings keep keyboard focus when the game updates. Damage forecasts keep tracking while you browse, and a new match clears the previous advice.
- The local helper verifies the game feed key in the authentication field and refuses malformed updates.
- The portable Windows ZIP includes a quick start, licence and third-party notices. Each release includes a separate SHA-256 checksum for the download.

## 1.0.0

The first public version.

- **New name and icon.** Madsight was called *Midway live guide* before.
- `AUTOSTART.bat` notices when the folder was moved or when an older copy was set to start by itself, and takes its place. Before, it switched itself off instead.
- `REMOVE.bat` also removes what an older copy left behind.
- Settings show the version.

**Coming from Midway live guide?** Close it, then copy the folder `app\window` from the old folder to the new one. It holds your settings and your runs. If the old one started by itself, double-click the new `AUTOSTART.bat` once. Restart Dota.
