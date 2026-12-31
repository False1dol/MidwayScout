"""Check the local release ZIP and run the offline journey from a fresh extraction."""
import json
from pathlib import Path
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


def check_download():
    readme = (ROOT / "README.md").read_text(encoding="utf-8")
    workflow = (ROOT / ".github/workflows/release.yml").read_text(encoding="utf-8")
    guide = (ROOT / "CONTRIBUTING.md").read_text(encoding="utf-8")
    assert "archive/refs/heads/main.zip" in readme, "Missing runnable source archive"
    assert ASSET in readme and f"releases/latest/download/{ASSET}" in guide, "Check release links"
    assert f"dist/{ASSET}" in workflow, "Publish the same file the README links to"
    pictures = {"app/img/" + p.name for p in (ROOT / "app/img").glob("*.png")}
    expected = {"MidwayScout/" + name for name in REQUIRED | pictures}
    with zipfile.ZipFile(ROOT / "dist" / ASSET) as archive:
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
            for name in ("index.html", "guide.html", "offline.js", "../DEMO.html"):
                assert (app / name).read_bytes() == (ROOT / "app" / name).read_bytes(), name
            subprocess.run(["node", str(HERE / "journey.cjs"), "--app", str(app)], check=True)
        print(f"release: {ASSET}, {len(names)} entries, offline launch and catalog verified")


if __name__ == "__main__":
    check_download()
