# Troubleshooting

Open **Setup check → Details** on the waiting screen or scroll to **Setup check** in Settings. Each entry shows what is working and how to resolve a problem.

| What you see | What to do |
| --- | --- |
| **Offline** or **Demo** | `DEMO.html` and `app\index.html` work without Dota. For the live overlay, close Dota and run `START.bat`. |
| **Standby** in the menu | Start a Midway of Madness run. The game feed may wait for a match. |
| **Disconnected** | Close the guide and Dota, then reopen `START.bat`. |
| **In game**, but no shop advice | Check English text recognition, Borderless Window and [shop visibility](#it-starts-but-nothing-happens-in-the-game). |
| No spoken advice | Every launch starts muted. Pick a volume under **Settings → Spoken advice** in the live window. |

- [It does not start](#it-does-not-start)
- [It starts, but nothing happens in the game](#it-starts-but-nothing-happens-in-the-game)
- [The overlay](#the-overlay)
- [The advice looks wrong](#the-advice-looks-wrong)
- [After moving or updating](#after-moving-or-updating)
- [Still stuck?](#still-stuck)

## It does not start

**I can’t find START.bat or DEMO.html.**
Right-click the ZIP and choose **Extract All**. Look in the extracted folder beside `README.txt` and the `app` directory. Windows may show the files as **START** and **DEMO**. Keep the entire folder together.

**The demo says it cannot load hero or item data.**
Extract the whole ZIP again. The browser needs `app\offline.js` and the `app\img` folder. Open `DEMO.html` in Microsoft Edge.

**Windows blocks a file.**
Check the source before running any downloaded script. For a ZIP you trust, check **Properties** on the downloaded ZIP. If an **Unblock** option is available, apply it and [extract the ZIP](../README.md#quick-start) to a new folder. Keep your old `app\window` folder until the new copy works. If Windows or your organisation still blocks the scripts, leave those protections in place. You can use `DEMO.html` without running a Windows script.

**"Please extract the whole zip file to a folder first".**
You started it from inside the zip. Right-click the zip, choose *Extract All*, and start `START.bat` from the new folder.

**The black window says "Could not start", or something in red.**
The same line says why. If the window closes too fast, look at the last lines of `app\log.txt`. The usual reasons:

| What it says | What to do |
| --- | --- |
| *Access … is denied* | Windows does not let programs write into that folder. Move Midway Scout out of `Program Files`, for example to `C:\MidwayScout` |
| *Failed to listen on prefix* or *conflicts with an existing registration* | Another program uses the same port, 41873. Restart your PC, then start Midway Scout before other programs |
| *running scripts is disabled* or *language mode* | A rule on this PC forbids scripts. That is common on PCs of a company or a school, and Midway Scout cannot change it |

**"Midway Scout is already running."**
Look for its window in the taskbar. If there is none, wait a minute or restart your PC.

## It starts, but nothing happens in the game

**It keeps saying "Waiting for Dota 2".**
Dota only sends its game feed when it was started with the option `-gamestateintegration`.
- With `START.bat`: close Dota first. `START.bat` then opens it the right way.
- With `AUTOSTART.bat`: in Steam right-click Dota 2, choose Properties → General, and add `-gamestateintegration` to the launch options. Then restart Dota.

The feed also only runs during a match. In the main menu "Waiting for Dota 2" is normal.

**"Dota was not found through Steam".**
Midway Scout looks for Dota in the libraries that Steam knows. Without it, hero, gold and items cannot be read, but it still reads the shop from the screen. Start Steam once and try again.

**"The picture of the game is black".**
In Dota open Settings → Video and set Display Mode to **Borderless Window**.

**"Windows has no English text recognition".**
Open Windows Settings → Time & language → Language & region, add **English (United States)**, and start Midway Scout again. You do not have to change the language of Windows.

If that does not help, open *Windows PowerShell* as administrator and run this. It can take a few minutes:

```powershell
Get-WindowsCapability -Online | Where-Object Name -Like 'Language.OCR*en-US*' | Add-WindowsCapability -Online
```

**No shop is recognised.**
Dota has to be in English. In Steam right-click Dota 2, choose Properties and set the language there. Also make sure that nothing covers the shop, for example a chat or browser window.

## The overlay

**I see nothing over the game.**
Check *Settings → Overlay* in the side window, and that Dota runs as a Borderless Window. The overlay only shows while Dota is the window in front, or on another screen than the window in front. On Windows 10 before version 2004 it cannot work.

**It is missing in my screenshots, recordings or stream.**
That is on purpose and cannot be switched off. Midway Scout reads the picture of the game, and its own marks would get in the way. Your viewers can see the side window if you add it to your scene.

**It is in the way.**
Turn off single parts under *Settings*, or make the light softer.

**How do I turn spoken advice on or off?**
Open **Settings → Spoken advice** in the live window. Pick Quiet, Normal or Loud for this session, or Off for silence. The next launch starts muted, even after an upgrade. Spoken cues require a Windows voice and a live shop, choice or boss. The browser demo is silent.

## The advice looks wrong

**It takes me for another hero, or shows items I do not have.**
This can happen while you watch a game. Click the right hero in the small pictures at the top of the side window.

**"Not read clearly, check yourself".**
A price or a name was not readable, often because something covered it. Move your mouse away from the shop for a moment.

**The sockets are not right.**
The shop does not show which augments your items hold, so Midway Scout counts what it saw you buy. Start it before the run, then it misses less.

**Dota was just patched.**
Prices are always read live, but the ratings come from recorded runs and need some time to catch up. The date below the setup check shows how old they are.

## After moving or updating

**I moved the folder and it no longer starts by itself.**
Double-click `AUTOSTART.bat` once. It notices the new place.

**I extracted a new version to a new folder and my runs are gone.**
They are in the old folder. Close Midway Scout and copy `app\window` from the old folder to the new one.

**I used it when it was still called Madsight or Midway live guide.**
Do the same: copy `app\window` over. If the old one started by itself, double-click the new `AUTOSTART.bat`. It takes the place of the old one.

**After an update Dota sends nothing.**
A new folder has a new key for the game feed, and Dota only reads it when it starts. Restart Dota once.

## Still stuck?

[Open an issue](https://github.com/False1dol/MidwayScout/issues/new/choose) and describe what you expected and what happened. In the live window, **Settings → Make a problem report** prepares a summary. Review it before posting. If the window never opens, copy only the relevant error from `app\log.txt` and remove names or personal paths. Never share `app\feed-key.txt` or `app\window`. For security issues, follow [private reporting instructions](../SECURITY.md#reporting-a-problem).
