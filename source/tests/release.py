"""Verify a local release or a downloaded ZIP and checksum, then run the extracted demo."""
import argparse
import hashlib
import json
import os
from pathlib import Path
import re
import subprocess
import tempfile
import zipfile

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
ASSET = "MidwayScout-Windows.zip"
REQUIRED = {
    "DEMO.html", "START.bat", "AUTOSTART.bat", "REMOVE.bat", "README.txt",
    "LICENSE.txt", "THIRD_PARTY_NOTICES.txt", "app/midway.ps1", "app/auto.ps1",
    "app/Server.cs", "app/Win.cs", "app/Gate.cs", "app/madsight.ico",
    "app/index.html", "app/guide.html", "app/data.json", "app/offline.js",
}


def check_metadata(folder, local):
    readme = (ROOT / "README.md").read_text(encoding="utf-8")
    workflow = (ROOT / ".github/workflows/release.yml").read_text(encoding="utf-8")
    guide = (ROOT / "CONTRIBUTING.md").read_text(encoding="utf-8")
    assert "archive/refs/heads/main.zip" in readme, "Missing runnable source archive"
    for asset in (ASSET, "SHA256SUMS.txt"):
        for doc in (readme, guide):
            assert f"releases/latest/download/{asset}" in doc, "Check release links"
        assert f"dist/{asset}" in workflow, "Publish the files in the README"

    version = re.search(r"const VER='([\d.]+)'", (ROOT / "source/page/set.js").read_text(encoding="utf-8"))[1]
    log = (ROOT / "CHANGELOG.md").read_text(encoding="utf-8")
    released = re.search(rf"^## {re.escape(version)} - (\d{{4}}-\d{{2}}-\d{{2}})$", log, re.M)[1]
    citation = (ROOT / "CITATION.cff").read_text(encoding="utf-8").splitlines()
    assert f"version: {version}" in citation and f"date-released: {released}" in citation, "Update CITATION.cff"
    assert any(line.startswith("url:") and f"/releases/tag/v{version}\"" in line for line in citation)
    checksum = hashlib.sha256((folder / ASSET).read_bytes()).hexdigest()
    entry = f"{checksum}  {ASSET}"
    assert (folder / "SHA256SUMS.txt").read_text(encoding="ascii").splitlines() == [entry], "Checksum mismatch"
    if local:
        notes = (folder / "notes.md").read_text(encoding="utf-8")
        for required in (entry, f"/download/v{version}/{ASSET}", "DEMO.html", "START.bat", "THIRD_PARTY_NOTICES.md"):
            assert required in notes, f"Missing from release notes: {required}"
    return version


def check_download(download):
    folder = download or ROOT / "dist"
    version = check_metadata(folder, download is None)
    pictures = {"app/img/" + p.name for p in (ROOT / "app/img").glob("*.png")}
    expected = {"MidwayScout/" + name for name in REQUIRED | pictures}
    with zipfile.ZipFile(folder / ASSET) as archive:
        names = archive.namelist()
        assert len(names) == len(set(names)), "Duplicate ZIP entries"
        assert set(names) == expected, f"Unexpected or missing files: {set(names) ^ expected}"
        assert archive.testzip() is None, "ZIP integrity check failed"
        with tempfile.TemporaryDirectory(prefix="Midway Scout ") as target:
            archive.extractall(target)
            app = Path(target) / "MidwayScout" / "app"
            data = (app / "data.json").read_text(encoding="utf-8")
            offline = (app / "offline.js").read_text(encoding="utf-8")
            assert json.loads(data) == json.loads(offline.split("=", 1)[1].rstrip(";\n"))
            # Compare against the checkout before opening anything from a public download.
            for name in REQUIRED | pictures:
                item = app.parent / name
                if name == "README.txt":
                    text = item.read_text(encoding="utf-8")
                    assert text.startswith(f"MIDWAY SCOUT {version}\n")
                    assert "LICENSE.txt" in text and "THIRD_PARTY_NOTICES.txt" in text
                    assert (os.environ.get("GITHUB_REPOSITORY") or "False1dol/MidwayScout") in text
                elif name == "LICENSE.txt":
                    assert item.read_text(encoding="utf-8") == (ROOT / "LICENSE").read_text(encoding="utf-8")
                elif name == "THIRD_PARTY_NOTICES.txt":
                    notices = (ROOT / "THIRD_PARTY_NOTICES.md").read_text(encoding="utf-8")
                    assert item.read_text(encoding="utf-8") == notices.replace("[LICENSE](LICENSE)", "LICENSE.txt")
                else:
                    assert item.read_bytes() == (ROOT / name).read_bytes(), name
            subprocess.run(["node", str(HERE / "journey.cjs"), "--app", str(app)], check=True)
        print(f"release: {ASSET}, {len(names)} entries, offline launch and catalog verified")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--download", type=Path, help="folder containing the published ZIP and SHA256SUMS.txt")
    check_download(parser.parse_args().download)
