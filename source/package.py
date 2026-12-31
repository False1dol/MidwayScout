"""Build the portable Windows ZIP, SHA256SUMS.txt and GitHub release notes in dist/.

Usage: python package.py [--tag v1.1.0]      with a tag it stops when the version in page/set.js is another one
"""
import argparse
from datetime import date
import hashlib
import os
import re
import subprocess
import sys
import zipfile

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
# Keep this filename stable for the README's link to the latest GitHub asset.
ASSET = "MidwayScout-Windows.zip"

# Every file is named. While you use Midway Scout it writes private things into the same folder (the key of your game feed, your browser
# window, a log), and none of that may ever get into a download.
FILES = {
    "DEMO.html": "DEMO.html", "START.bat": "START.bat", "AUTOSTART.bat": "AUTOSTART.bat", "REMOVE.bat": "REMOVE.bat", "README.txt": "README.txt",
    "LICENSE": "LICENSE.txt", "THIRD_PARTY_NOTICES.md": "THIRD_PARTY_NOTICES.txt",
    **{f"app/{f}": f"app/{f}" for f in ("midway.ps1", "auto.ps1", "Server.cs", "Win.cs", "Gate.cs", "index.html", "guide.html", "data.json", "offline.js", "madsight.ico")},
}
PICTURE = re.compile(r"[abhivx]_[a-z0-9_]+\.png")  # the names the small server gives out
OURS = {"window", "feed-key.txt", "log.txt", "shop-look.txt", "img"}  # known and left out on purpose


def read(name):
    with open(os.path.join(ROOT, name), "rb") as f:
        return f.read()


def stop(text):
    sys.exit("STOPPED: " + text)


def changes(version):
    """Use the release date for ZIP timestamps so local rebuilds don't depend on the clock."""
    log = read("CHANGELOG.md").decode("utf-8").replace("\r\n", "\n")
    part = re.search(r"^## (\d+\.\d+\.\d+) - (\d{4}-\d{2}-\d{2})\n(.*?)(?=^## |\Z)", log, re.M | re.S)
    if not part or part[1] != version or not part[3].strip():
        stop(f"add a dated entry '## {version} - YYYY-MM-DD' at the top of CHANGELOG.md")
    try:
        released = date.fromisoformat(part[2])
    except ValueError:
        stop(f"invalid release date in CHANGELOG.md: {part[2]}")
    return released, part[3].strip()


def notes(version, home, highlights, digest):
    repo = f"https://github.com/{home}"
    download = f"{repo}/releases/download/v{version}"
    docs = f"{repo}/blob/v{version}"
    return f"""## [Download Midway Scout for Windows ↓]({download}/{ASSET})

**Windows 11 or Windows 10 (2004+)** · Microsoft Edge · Portable ZIP · No developer tools needed

Right-click **{ASSET}**, choose **Extract All** and open the **MidwayScout** folder.

- **Try it first** — Double-click `DEMO.html`. Explore seven scenes without Steam, Dota or a setup script.
- **Play live** — Set Dota 2 to English and **Borderless Window**. Close Dota, then double-click `START.bat`. Leave the guide open while you play. Spoken advice starts muted each time.

Midway Scout is an independent fan project. [Read Valve’s account warning](https://www.dota2.com/newsentry/3677788723152833273) before trying live mode.

[Player guide]({docs}/docs/user-guide.md) · [Troubleshooting]({docs}/docs/troubleshooting.md) · [Get help]({docs}/SUPPORT.md)

![Sample shop with two purchases, a pin and gold remaining](https://raw.githubusercontent.com/{home}/v{version}/docs/images/buy-order.png)

## What's new in {version}

{highlights}

## Updating from Madsight or a previous release

Close the guide and Dota. Copy the contents of the extracted `MidwayScout` folder into your existing folder beside `START.bat`. Keep `app\\window` for your runs and settings. If you move folders, copy that directory across and run the new `AUTOSTART.bat` once if you use automatic startup.

## Verify the download

The Windows scripts are unsigned. In PowerShell, run `Get-FileHash .\\{ASSET} -Algorithm SHA256 | Format-List Hash` in your download folder. The hash should match the value below, ignoring case.

```text
{digest}  {ASSET}
```

[SHA256SUMS.txt]({download}/SHA256SUMS.txt) · [MIT licence for the code]({docs}/LICENSE) · [Game content and third-party notices]({docs}/THIRD_PARTY_NOTICES.md)
"""


def main():
    a = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    a.add_argument("--tag", help="the tag of the release, for example v1.1.0")
    tag = a.parse_args().tag
    version = re.search(r"const VER='(\d+\.\d+\.\d+)'", read("source/page/set.js").decode("utf-8")).group(1)
    if tag and tag != "v" + version:
        stop(f"the tag is {tag}, but source/page/set.js says {version}")

    released, highlights = changes(version)
    subprocess.run([sys.executable, os.path.join(HERE, "build.py")], check=True)

    # a script or C# file that the app loads but that is not in the list would only be missed on the player's PC
    for script in ("app/midway.ps1", "app/auto.ps1"):
        for f in re.findall(r"Join-Path \$app '([\w-]+\.(?:cs|ps1|ico))'", read(script).decode("ascii")):
            if f"app/{f}" not in FILES:
                stop(f"{script} needs app/{f}, but it is not in FILES")
    pictures = sorted(os.listdir(os.path.join(ROOT, "app", "img")))
    odd = [f for f in pictures if not PICTURE.fullmatch(f)]
    if odd or len(pictures) < 1000:
        stop(f"app/img is not complete ({len(pictures)} files) or has files that do not belong there: {odd[:5]}")
    for f in sorted(os.listdir(os.path.join(ROOT, "app"))):
        if f"app/{f}" not in FILES and f not in OURS:
            print(f"left out: app/{f}")

    out = os.path.join(ROOT, "dist")
    os.makedirs(out, exist_ok=True)
    target = os.path.join(out, ASSET)
    timestamp = (released.year, released.month, released.day, 0, 0, 0)
    home = os.environ.get("GITHUB_REPOSITORY") or "False1dol/MidwayScout"
    with zipfile.ZipFile(target, "w", zipfile.ZIP_DEFLATED, compresslevel=9) as z:
        def add(name, data):
            i = zipfile.ZipInfo("MidwayScout/" + name, timestamp)
            i.compress_type = zipfile.ZIP_STORED if name.endswith(".png") else zipfile.ZIP_DEFLATED
            i.external_attr = 0o644 << 16
            z.writestr(i, data)
        for src, name in FILES.items():
            data = read(src)
            if name.endswith((".bat", ".ps1", ".cs", ".txt")):
                data = data.replace(b"\r\n", b"\n").replace(b"\n", b"\r\n")
            if name == "README.txt":
                data = data.replace(b"MIDWAY SCOUT\r\n", f"MIDWAY SCOUT {version}\r\n".encode("ascii"), 1)
                data = data.replace(b"https://github.com/False1dol/MidwayScout", f"https://github.com/{home}".encode("ascii"))
            if name == "THIRD_PARTY_NOTICES.txt":
                data = data.replace(b"[LICENSE](LICENSE)", b"LICENSE.txt")
            add(name, data)
        for f in pictures:
            add("app/img/" + f, read("app/img/" + f))
    with open(target, "rb") as f:
        digest = hashlib.sha256(f.read()).hexdigest()
    with open(os.path.join(out, "SHA256SUMS.txt"), "w", encoding="ascii", newline="\n") as f:
        f.write(f"{digest}  {ASSET}\n")
    with open(os.path.join(out, "notes.md"), "w", encoding="utf-8", newline="\n") as f:
        f.write(notes(version, home, highlights, digest))
    print(f"made dist/{ASSET}: {os.path.getsize(target) / 1e6:.1f} MB, SHA-256 {digest}")


if __name__ == "__main__":
    main()
