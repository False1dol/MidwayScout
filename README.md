![Midway Scout · Dota 2 · Midway of Madness](docs/images/banner.png)

**Midway Scout** is a Windows overlay and build guide for Dota 2’s *Midway of Madness*. See what to buy first, what to pin for later and how much gold you’ll have left.

**[Download for Windows ↓](https://github.com/False1dol/MidwayScout/releases/latest/download/MidwayScout-Windows.zip)** · [Release notes](https://github.com/False1dol/MidwayScout/releases/latest) · [Player guide](docs/user-guide.md) · [Troubleshooting](docs/troubleshooting.md)

[![Buy Aghanim’s Shard, then Point Booster. Pin Kaya and Sange, keep 920 gold and level Surge.](docs/images/buy-order.png)](docs/images/shop.png)

## Quick start

Right-click **`MidwayScout-Windows.zip`** and choose **Extract All**. Open the **MidwayScout** folder. No installer or developer tools needed.

- **Try a sample run** — Double-click `DEMO.html`. Explore seven scenes in your browser without starting Dota or changing your run history.
- **Play live** — Set Dota 2 to English and **Settings → Video → Display Mode → Borderless Window**. Close Dota, then double-click `START.bat`. It opens the game through Steam and starts the guide.

Live play needs Microsoft Edge and Windows 11 or Windows 10 version 2004 or newer. One monitor is enough. **Spoken advice starts muted** on every launch. Choose a volume in **Settings → Spoken advice** for the current session.

> **Before you play** · Midway Scout is an independent fan project. [Valve warns](https://www.dota2.com/newsentry/3677788723152833273) that apps reading client data during play can put your account at risk. Use live mode at your own risk. The demo uses simulated data.

<details>
<summary><strong>Check your download</strong></summary>

The Windows scripts are unsigned. Download <a href="https://github.com/False1dol/MidwayScout/releases/latest/download/SHA256SUMS.txt">SHA256SUMS.txt</a> from the same release as your ZIP. In the download folder, open PowerShell and run <code>Get-FileHash .\MidwayScout-Windows.zip -Algorithm SHA256 | Format-List Hash</code>. Compare all 64 characters, ignoring case. If the values differ, discard the ZIP and download both files again from the <a href="https://github.com/False1dol/MidwayScout/releases/latest">release page</a>.

</details>

## Your first shop

Start a *Midway of Madness* run. **Standby** is normal in the menu. When the first shop opens, follow the **numbered gold highlights** in Dota. A glowing pin marks something worth keeping for the next shop. Hover over an offer to see its cost, strengths and possible upgrades.

[![The overlay numbers two purchases, highlights a pin and shows a card for Kaya under the pointer.](docs/images/overlay.png)](docs/images/overlay.png)

*The real overlay is shown on a simulated shop. Midway Scout keeps its own marks out of screen captures so it can read the game.*

The side window explains each pick. Choose **Best to win**, **Max damage** or **Fun build**. Fun build shows how to use the souvenir you rolled and changes your shopping list to support it. Open **More run details** in a short window, or scroll in a narrow one. Close the side window to stop the helper.

## From the first pick to the final boss

| [Plan a hero](docs/user-guide.md#before-a-run) | [Choose a souvenir](docs/user-guide.md#souvenirs) |
| --- | --- |
| [![Hero pairings, setup check and overlay key](docs/images/waiting.png)](docs/images/waiting.png) | [![Three souvenir choices with the recommended pick highlighted](docs/images/souvenir.png)](docs/images/souvenir.png) |
| **[Prepare for a boss](docs/user-guide.md#live)** | **[Review your run](docs/user-guide.md#your-runs)** |
| [![Boss tactics and items to look for](docs/images/boss.png)](docs/images/boss.png) | [![Damage forecast compared with the result and finished items](docs/images/result.png)](docs/images/result.png) |

**Try Fun build** in `DEMO.html`. Pick **First souvenir** to see a tactic for each offer, then **Shop** to see how Dark Seer can stack Frostburn Skull with Ion Shell. Open **Build** for items, upgrades and a partner to look for. The demo uses fixed snapshots.

You can browse all 31 heroes before a match, follow a player while spectating and review up to 200 runs on this PC. Open **Souvenirs** to explore 3,248 standout builds from public wins. During a run, **Build → Public builds** can follow a matching example for wave clear, boss rounds, healing or survival.

Base ratings use data from **26 December 2026**. Souvenir combinations also use **33,837 public matches** that reached the finale through **1 January 2027**. Shop prices come from the game as you play. [How the ratings work](docs/user-guide.md#where-the-ratings-come-from)

## Setup and updates

<details>
<summary><strong>The guide opened, but I see no advice</strong></summary>

Open <strong>Settings → Setup check</strong>. If the top bar says <strong>Offline</strong> or <strong>Demo</strong>, close Dota and start <code>START.bat</code> from the extracted folder. If you are already in a run, check that the game is in English and Borderless Window mode. See the <a href="docs/troubleshooting.md">troubleshooting guide</a> for Windows warnings and missing text recognition.
</details>

<details>
<summary><strong>Start automatically with Dota</strong></summary>

In Steam, right-click Dota 2 and open <strong>Properties → General → Launch Options</strong>. Add <code>-gamestateintegration</code> alongside any existing options. Double-click <code>AUTOSTART.bat</code> once. Run it again to switch automatic startup off.
</details>

<details>
<summary><strong>Upgrade from Madsight or an earlier release</strong></summary>

Close the guide and Dota. Copy the <strong>contents</strong> of the new MidwayScout folder into the folder that already contains <code>START.bat</code>. Keep <code>app\window</code> for your settings and run history. If you move to a new folder, copy that directory across while the guide is closed and rerun <code>AUTOSTART.bat</code> once if you use automatic startup.
</details>

<details>
<summary><strong>What runs on my PC? How do I remove it?</strong></summary>

<p>The helper uses Dota’s Game State Integration feed and Windows text recognition. It runs locally, leaves purchases to you and never reads game memory or sends input to Dota. The Edge window follows your browser’s privacy settings.</p>

<p>Live setup writes two game feed files in Dota’s configuration folder. The local key, log, shop calibration and Edge profile stay under <code>app</code>. Optional automatic startup adds a Windows Startup shortcut. See <a href="SECURITY.md">security and privacy</a> for details.</p>

<p>Close the guide and back up <code>app\window</code> if you want to keep your runs. Run <code>REMOVE.bat</code>, review the list of files it will delete and confirm. Then delete the extracted folder. Remove the Steam launch option if you added it only for this tool.</p>
</details>

## Help and development

- [Get help](SUPPORT.md) · [Report a bug or wrong recommendation](https://github.com/False1dol/MidwayScout/issues/new/choose). **Settings → Make a problem report** collects diagnostic text. Review it before posting. Keep `app\feed-key.txt` and `app\window` private.
- [Contribute](CONTRIBUTING.md) · [Code of conduct](CODE_OF_CONDUCT.md) · [Changelog](CHANGELOG.md) · [Report a security issue](SECURITY.md#reporting-a-problem)
- [Developer guide](source/README.md) · [Download the source on main](https://github.com/False1dol/MidwayScout/archive/refs/heads/main.zip) · [Windows tests](https://github.com/False1dol/MidwayScout/actions/workflows/tests.yml)

The project code and documentation are [MIT licensed](LICENSE). Thanks to [Midway of Madness Plus](https://github.com/umidsodikov/midway-of-madness-plus), [midway-of-madness](https://github.com/JOA0O/midway-of-madness), [dota2.ai](https://github.com/qianhaoq/dota2.ai), [dc-build-brain](https://github.com/madonchik123/dc-build-brain) and [midwaystats.com](https://midwaystats.com/win-rates). See [third-party notices](THIRD_PARTY_NOTICES.md) for sources and licences.

Dota 2 and Steam are trademarks of Valve Corporation. Valve owns the Dota artwork, names and game text. Midway Scout is unaffiliated with Valve.
