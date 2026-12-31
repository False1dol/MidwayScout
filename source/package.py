"""Makes the download for players: dist/Madsight-<version>.zip with only what they need, and dist/notes.md for the release page.

Usage: python package.py [--tag v1.0.0]      with a tag it stops when the version in page/set.js is another one
"""
import argparse
import hashlib
import os
import re
import subprocess
import sys
import time
import zipfile

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)

# Every file is named. While you use Madsight it writes private things into the same folder (the key of your game feed, your browser
# window, a log), and none of that may ever get into a download.
FILES = {
    "START.bat": "START.bat", "AUTOSTART.bat": "AUTOSTART.bat", "REMOVE.bat": "REMOVE.bat", "README.txt": "README.txt",
    "LICENSE": "LICENSE.txt", "THIRD_PARTY_NOTICES.md": "THIRD_PARTY_NOTICES.txt",
    **{f"app/{f}": f"app/{f}" for f in ("midway.ps1", "auto.ps1", "Server.cs", "Win.cs", "Gate.cs", "index.html", "guide.html", "data.json", "madsight.ico")},
}
PICTURE = re.compile(r"[abhivx]_[a-z0-9_]+\.png")  # the names the small server gives out
OURS = {"window", "feed-key.txt", "log.txt", "shop-look.txt", "img"}  # known and left out on purpose


def read(name):
    with open(os.path.join(ROOT, name), "rb") as f:
        return f.read()


def stop(text):
    sys.exit("STOPPED: " + text)


def notes(version):
    """What is new in this version, from CHANGELOG.md, and how to install it."""
    log = read("CHANGELOG.md").decode("utf-8").replace("\r\n", "\n")
    part = re.search(rf"^## {re.escape(version)}\b[^\n]*\n(.*?)(?=^## |\Z)", log, re.M | re.S)
    if not part:
        stop(f"CHANGELOG.md says nothing about {version}")
    return part.group(1).strip() + f"""

## How to install

1. Download **Madsight-{version}.zip** below. You do not need the two "Source code" files.
2. Right-click it, choose Properties, tick **Unblock** and press OK. Then extract it to a folder of its own, for example `C:\\Madsight`.
3. In Dota set Display Mode to **Borderless Window**, close Dota, and double-click **START.bat**.

**Updating?** Close Madsight and extract the zip over the old folder. Your settings and runs stay.
"""


def main():
    a = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    a.add_argument("--tag", help="the tag of the release, for example v1.0.0")
    tag = a.parse_args().tag
    version = re.search(r"const VER='(\d+\.\d+\.\d+)'", read("source/page/set.js").decode("utf-8")).group(1)
    if tag and tag != "v" + version:
        stop(f"the tag is {tag}, but source/page/set.js says {version}")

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
    target = os.path.join(out, f"Madsight-{version}.zip")
    now = time.localtime()[:6]
    home = os.environ.get("GITHUB_REPOSITORY")  # set while GitHub makes the release: then the text can say where to look
    with zipfile.ZipFile(target, "w", zipfile.ZIP_DEFLATED, compresslevel=9) as z:
        def add(name, data):
            i = zipfile.ZipInfo("Madsight/" + name, now)
            i.compress_type = zipfile.ZIP_STORED if name.endswith(".png") else zipfile.ZIP_DEFLATED
            i.external_attr = 0o644 << 16
            z.writestr(i, data)
        for src, name in FILES.items():
            data = read(src)
            if name.endswith((".bat", ".ps1", ".cs", ".txt")):
                data = data.replace(b"\r\n", b"\n").replace(b"\n", b"\r\n")
            if name == "README.txt" and home:
                data = data.replace(b"the GitHub page of Madsight", f"https://github.com/{home}".encode("ascii"))
            add(name, data)
        for f in pictures:
            add("app/img/" + f, read("app/img/" + f))
    with open(os.path.join(out, "notes.md"), "w", encoding="utf-8", newline="\n") as f:
        f.write(notes(version))
    with open(target, "rb") as f:
        data = f.read()
    print(f"made dist/{os.path.basename(target)}: {len(data) / 1e6:.1f} MB, SHA-256 {hashlib.sha256(data).hexdigest()}")


if __name__ == "__main__":
    main()
