<p align="center"><img src="source/page/icon.svg" width="140" alt="The icon of Madsight: an eye under a jester's cap"></p>

<h1 align="center">Madsight</h1>

<p align="center">
  <b>A live overlay and build guide for Dota 2's Midway of Madness.</b><br>
  It reads your shop and lights up what to buy, what to pin and when to reroll.
</p>

<p align="center">
  <a href="../../releases/latest"><b>⬇ Download for Windows</b></a> &nbsp;·&nbsp;
  <a href="docs/user-guide.md">User guide</a> &nbsp;·&nbsp;
  <a href="docs/troubleshooting.md">Something not working?</a>
</p>

![A shop with the overlay: the two best buys glow and are numbered 1 and 2, an item to pin glows, good items carry an S or an A, and a card at the mouse shows what the item under it leads to](docs/images/overlay.png)

<p align="center"><sub>The shop in this picture is a mock-up, because the overlay keeps itself out of screenshots. The lights, the letters and the card at the mouse are drawn by Madsight.</sub></p>

## What it does

- **In the shop** the best buys glow, numbered in the order to buy them. Good alternatives carry an S or an A. Rest your mouse on an item to see what it leads to and how much gold you would have left.
- **At a souvenir or a visitor** it shows which one to take, and why.
- **Before a boss** it tells you what the boss does and what to do about it.
- **During the run** it plans your next items, shows how your build fits together and forecasts your damage.
- **After the run** you see how your build compares with recorded players of the same hero.

The advice fits *your* run: your hero, items, augments, souvenirs, gold, lives and team. One switch changes what everything is rated by: the best chance to win, or the most damage.

<table>
  <tr>
    <td width="50%"><a href="docs/images/shop.png"><img src="docs/images/shop.png" alt="The side window in a shop: what to buy, the plan, and your build"></a></td>
    <td width="50%"><a href="docs/images/souvenir.png"><img src="docs/images/souvenir.png" alt="The side window at a souvenir: which one to take and why"></a></td>
  </tr>
  <tr>
    <td><a href="docs/images/build.png"><img src="docs/images/build.png" alt="The Build page: how to play your souvenir and what goes with it"></a></td>
    <td><a href="docs/images/items.png"><img src="docs/images/items.png" alt="The Items page: a tier list for your hero"></a></td>
  </tr>
</table>

## Install

There is nothing to install, you only extract a folder.

1. **[Download](../../releases/latest)** the file `Madsight-….zip`.
2. **Unblock it.** Right-click the zip, choose **Properties**, tick **Unblock** at the bottom and press OK. Otherwise Windows may stop the scripts inside. If there is no such box, skip this step.
3. **Extract it** to a folder of its own, for example `C:\Madsight`. Not into `Program Files`, and better not into a folder that OneDrive syncs.
4. **Set up Dota once:** in Settings → Video set Display Mode to **Borderless Window**. The game must be in **English**.
5. **Close Dota, then double-click `START.bat`.** It opens Dota together with Madsight.

Start a run of Midway of Madness. At the first shop the best buy lights up. To stop, close the side window.

> The green **Code** button → **Download ZIP** works too. You then get the source code along with it.

### Let it start by itself

Double-click `AUTOSTART.bat` once. From then on Madsight opens whenever Dota does. For this Dota needs one launch option: in Steam right-click Dota 2, choose Properties → General and add `-gamestateintegration`. Double-click `AUTOSTART.bat` again to switch it off.

### What you need

- Windows 11, or Windows 10 version 2004 or newer
- Dota 2 on Steam, in English
- Microsoft Edge for the side window. It is part of Windows

A second screen is nice for the side window, but you can play with the overlay alone.

## Can I get banned for using it?

**Nobody can promise you that you will not.** This is what we know:

- Madsight takes its information from Dota's official game feed (Game State Integration) and from the picture on your screen, which it reads with the text recognition of Windows.
- It does not read or change the memory of the game, and it never clicks or types for you.
- Valve has not said what it thinks of tools like this one. In 2023, after a ban wave against cheats that read hidden data from the game, [Valve wrote](https://www.dota2.com/newsentry/3677788723152833273): *"If you are running any application that reads data from the Dota client as you're playing games, your account can be permanently banned from playing Dota."*

Decide for yourself. You use Madsight at your own risk.

## What it does to your PC

- **It sends nothing over the internet**, and its page can only be opened from your own PC. The side window is a window of Microsoft Edge, which follows your Edge and Windows privacy settings.
- **It is all plain text.** Windows compiles the few C# files each time it starts, so what you can read here is what runs.
- **It adds two small files to Dota's folder** that switch on the game feed: `gamestate_integration_midway_live_guide.cfg` and `gamestate_integration_midway_live_map.cfg` in `dota 2 beta\game\dota\cfg\gamestate_integration`.
- **Everything else stays in its own folder:** your settings and past runs in `app\window`, the key of the game feed, and a short log. Only `AUTOSTART.bat` adds something outside of it, one shortcut in your Startup folder.

**To remove it,** close the side window, double-click `REMOVE.bat` and delete the folder.

**To update it,** close the side window and extract the new version over the old folder. Your settings and runs stay. If you prefer a new folder, copy `app\window` from the old one.

## Good to know

- The ratings are from December 26, 2026. Madsight tells you when Dota was updated since then. Prices are always read live.
- It works while you **watch** a game too: select a hero, and the advice is written as if you played that hero.
- A voice says the most important advice out loud. You can turn it down or off under Settings.

More in the [user guide](docs/user-guide.md).

## Help out

Found wrong advice, or something that does not work? [Open an issue](../../issues/new/choose). *Settings → Make a problem report* in the side window gives you a text to paste, without any player names.

Want to change something? [CONTRIBUTING.md](CONTRIBUTING.md) shows how the code is laid out, how to build it and how to test it without starting the game.

## Credits and licence

The code is under the [MIT licence](LICENSE). The ratings build on the work of others, above all [Midway of Madness Plus](https://github.com/umidsodikov/midway-of-madness-plus), [midway-of-madness](https://github.com/JOA0O/midway-of-madness), [dota2.ai](https://github.com/qianhaoq/dota2.ai), [dc-build-brain](https://github.com/madonchik123/dc-build-brain) and [midwaystats.com](https://midwaystats.com/win-rates). The full list with all licences is in [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).

Pictures, names and texts from Dota 2 belong to Valve Corporation and are not covered by the MIT licence. Madsight is a fan project. It is not affiliated with, endorsed by or sponsored by Valve. Dota 2 and Steam are trademarks of Valve Corporation.
