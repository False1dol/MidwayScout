"""Join the playbook's top-run observations to the existing mechanics by ID.

Run from the repository root with the playbook ZIP as the only argument.
The browser needs only the resulting catalog. No HTML or scripts are extracted.
"""
import json
import sys
from pathlib import Path
from zipfile import ZipFile


def observations(rows, catalog):
    heroes = {x["id"]: x for x in catalog if x["t"] == "hero"}
    book = next(x["v"]["s"] for x in catalog if x["t"] == "pb")
    items = {x["n"]: x["id"] for x in catalog if x["t"] == "item"}
    skills = {}
    for hero, data in heroes.items():
        for i, ability in enumerate(data["ab"]):
            for j, upgrade in enumerate(ability["g"]):
                for label, *_ in upgrade["l"]:
                    key = (hero, ability["n"] + ": " + label)
                    skills.setdefault(key, set()).add(f"a:{hero}:{i}:{j}")

    if len(rows) != len(book) or {r["id"] for r in rows} != set(book):
        raise ValueError("Playbook IDs must match the catalog exactly")
    out = {}
    for row in rows:
        sid, top = row["id"], row["tr"]
        pool = {h for h, data in heroes.items() if sid in data["so"] + data["fx"]}
        if pool != set(row["pool"]) or not set(top["oth"]) <= set(book):
            raise ValueError(f"Unknown hero or partner for {sid}")
        if [items[n] for n in row["it"]] != book[sid][7]:
            raise ValueError(f"Refresh the base playbook items for {sid} before joining")
        upgrades = []
        for name, _, hero in top["sk"]:
            # Match the exact stat, including secondary lines of an augment.
            key, = skills[hero, name]
            if hero not in pool:
                raise ValueError(f"Unexpected hero {hero} for {sid}")
            upgrades.append(key)
        entry = dict(role=top["v"], items=[items[n] for n in top["its"]],
                     augs=upgrades, partners=top["oth"])
        if top["via"]:
            name = top["via"][0]
            if name not in {a["n"] for a in heroes[row["h"]]["ab"]}:
                raise ValueError(f"Unknown skill {name} for {sid}")
            entry["via"] = top["via"]
        if top["v"] == "stack":
            entry["stack"] = [top["n4"], top["l4"]]
        out[sid] = entry
    return out


def main(archive, path):
    with ZipFile(archive) as source:
        rows = json.loads(source.read("playbook.json"))
    raw = path.read_text(encoding="utf-8")
    catalog = json.loads(raw)
    pb = next(x for x in catalog if x["t"] == "pb")
    pb["v"]["top"] = observations(rows, catalog)
    # Keep all unrelated catalog rows byte-for-byte, including packed numbers.
    lines = raw.splitlines(keepends=True)
    index, = (i for i, line in enumerate(lines) if line.startswith('{"t":"pb",'))
    suffix = lines[index][lines[index].rfind("}") + 1:]
    lines[index] = json.dumps(pb, ensure_ascii=False, separators=(",", ":")) + suffix
    path.write_bytes("".join(lines).encode("utf-8"))
    print(f"Joined top runs for {len(rows)} souvenirs")


if __name__ == "__main__":
    main(sys.argv[1], Path("app/data.json"))
