"""Build offline win comparisons from DC Build Brain's public rows-*.jsonl.gz releases."""
import argparse
import gzip
import json
import re
from collections import Counter, defaultdict
from datetime import datetime
from functools import lru_cache
from itertools import combinations
from pathlib import Path


CATALOG = Path(__file__).resolve().parents[2] / 'app' / 'data.json'
MIN_RUNS = 25
MIN_JOINT = 60

# Internal ability names that differ from the English catalog. Skip ambiguous ones
# (e.g. a single whirling_axes upgrade for two forms of the skill).
ALIASES = {
    'summon_runes': 'Runic Infusion', 'howling_mass': 'The Howling Mass',
    'shriek': 'Shriek of Shuggoth', 'madness': 'Mouth of Madness',
    'tendril': 'Tendril from Beyond', 'brilliance_aura': 'Arcane Aura',
    'aggrandize': 'Quick Wit', 'fire_wreath': 'Starbreaker',
    'innate_weave': 'Weave', 'side_gunner_spawn_ability': 'Side Gunner',
    'bushwack': 'Bushwhack', 'gladiators_unite': 'Gladiators, Unite!',
    'grapple': 'Dispose', 'companion_run': 'Rebound', 'spear': 'Spear of Mars',
    'arrow': 'Sacred Arrow', 'starfall': 'Starstorm', 'land_mines': 'Proximity Mines',
    'suicide': 'Blast Off!', 'mutually_assured_destruction': 'M.A.D.',
    'switch_stance': 'Battle Stance',
}


def skill_index(heroes):
    def norm(s):
        return re.sub('[^a-z0-9]', '', s.lower())

    names = {}
    for h, hero in heroes.items():
        names[h] = {norm(a['n']): i for i, a in enumerate(hero['ab'])}
        for alias, name in ALIASES.items():
            if norm(name) in names[h]:
                names[h][norm(alias)] = names[h][norm(name)]

    @lru_cache(None)
    def lookup(h, augment):
        prefix = 'item_dark_carnival_affix_' + h + '_'
        if augment and augment.startswith(prefix):
            words = augment[len(prefix):].split('_')
            for end in range(len(words) - 1, 0, -1):
                i = names[h].get(norm(''.join(words[:end])))
                if i is not None:
                    return i
        return None

    return lookup


def finales(files, catalog):
    """Stream the eligible players, preserving individual sockets for build checks."""
    heroes = {x['id']: x for x in catalog if x['t'] == 'hero'}
    items = {x['id'] for x in catalog if x['t'] == 'item' and x.get('p')}
    items.add('aghanims_shard')
    pools = {h: set(x['so'] + x['fx']) for h, x in heroes.items()}
    seen = set()
    for path in sorted(files):
        with gzip.open(path, 'rt', encoding='utf8') as rows:
            for line in rows:
                m = json.loads(line)
                mid = m.get('match_id')
                if not mid or mid in seen or m.get('winner') not in (2, 3) or not m.get('difficulty'):
                    continue
                seen.add(mid)
                # Do not compare a completed build to players knocked out in earlier shops.
                if (m.get('max_round') or 0) < 14:
                    continue
                for player in m['players']:
                    h = (player.get('hero') or '').removeprefix('npc_dota_hero_')
                    final = player.get('final') or {}
                    worth = (player.get('rounds', {}).get('13') or {}).get('net_worth')
                    if h not in heroes or not worth:
                        continue
                    relics = {r['relic'].removeprefix('item_dark_carnival_relic_')
                              for r in final.get('relics', [])} & pools[h]
                    if not relics:
                        continue
                    gear = final.get('items', [])
                    owned = {i['item'].removeprefix('item_') for i in gear} & items
                    if final.get('shard'):
                        owned.add('aghanims_shard')
                    if final.get('scepter'):
                        owned.add('ultimate_scepter')
                    sockets = [s.get('augment') for i in gear for s in i.get('sockets', [])]
                    yield str(mid), (h, m['difficulty'], worth // 5000), int(m['winner'] == 2), sorted(relics), owned, sockets


def samples(files, catalog):
    skill = skill_index({x['id']: x for x in catalog if x['t'] == 'hero'})
    for mid, group, won, relics, owned, sockets in finales(files, catalog):
        counts = Counter(skill(group[0], s) for s in sockets)
        extras = ['i:' + x for x in sorted(owned)]
        extras += ['a:' + str(i) for i, n in counts.items() if i is not None and n >= 2]
        yield mid, group, won, relics, extras


def baselines(rows):
    # Match each player's result to the finale win rate for that hero,
    # difficulty and pre-finale net worth band. No player or match IDs are shipped.
    base = defaultdict(Counter)
    for _, group, won, _, _ in rows:
        base[group][won] += 1
    return {g: c[1] / (c[0] + c[1]) for g, c in base.items()}


def aggregate(rows):
    base = baselines(rows)
    totals = defaultdict(lambda: [0, 0, 0.0])
    for _, group, won, relics, extras in rows:
        expected = base[group]
        for size in range(1, min(3, len(relics)) + 1):
            for subset in combinations(relics, size):
                key = '+'.join(subset)
                for suffix in ['', *extras]:
                    score = totals[group[0], key, suffix]
                    score[0] += 1
                    score[1] += won
                    score[2] += expected
    by_hero = defaultdict(dict)
    for (h, key, suffix), (n, wins, expected) in totals.items():
        if n >= MIN_RUNS:
            by_hero[h].setdefault(key, {})[suffix] = [n, wins, round(expected, 1)]
    # Only count item + spell combinations where both margins could reach the
    # cutoff. This avoids keeping millions of one-off combinations in memory.
    totals.clear()
    for _, group, won, relics, extras in rows:
        for size in range(1, min(3, len(relics)) + 1):
            for subset in combinations(relics, size):
                key = '+'.join(subset)
                data = by_hero[group[0]].get(key)
                if not data or data[''][0] < MIN_JOINT:
                    continue
                common = [x for x in extras if x in data and data[x][0] >= MIN_JOINT]
                for item, skill in combinations(common, 2):
                    if item.startswith('i:') and skill.startswith('a:'):
                        score = totals[group[0], key, item + '+' + skill]
                        score[0] += 1
                        score[1] += won
                        score[2] += base[group]
    for (h, key, suffix), (n, wins, expected) in totals.items():
        if n >= MIN_JOINT:
            by_hero[h][key][suffix] = [n, wins, round(expected, 1)]
    return dict(matches=len({x[0] for x in rows}), players=len(rows), minimum=MIN_RUNS,
                jointMinimum=MIN_JOINT, h=by_hero)


def check_pairs(train, test):
    """Temporal check. A finale can contain more than one qualifying pair."""
    base = baselines(test)
    buckets = defaultdict(list)
    for _, group, won, relics, _ in test:
        for pair in combinations(relics, 2):
            data = train['h'].get(group[0], {}).get('+'.join(pair))
            if data:
                n, wins, expected = data['']
                points = 100 * (wins - expected) / (n + 80)
                if abs(points) >= 2:
                    buckets[points > 0].append(won - base[group])
    print('Training matches', train['matches'], 'held-out matches', len({x[0] for x in test}))
    for positive, values in sorted(buckets.items()):
        print('Positive' if positive else 'Negative', len(values), 'pair observations,',
              round(100 * sum(values) / len(values), 2), 'points vs similar runs')


def write_row(kind, result):
    # Replace just this table, preserving the other generated rows and their order.
    lines = CATALOG.read_text(encoding='utf8').splitlines()
    row = json.dumps({'t': kind, 'v': result}, separators=(',', ':'), sort_keys=True)
    for i, line in enumerate(lines):
        if line.startswith('{"t":"' + kind + '",'):
            lines[i] = row + (',' if line.endswith(',') else '')
            break
    else:
        lines[-2] = lines[-2].rstrip(',') + ','
        lines.insert(-1, row)
    raw = '\n'.join(lines) + '\n'
    json.loads(raw)
    CATALOG.write_bytes(raw.encode('utf8'))


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('folder', type=Path)
    parser.add_argument('--holdout', type=int, default=0,
                        help='Test on the last N files without updating the catalog')
    args = parser.parse_args()
    files = sorted(args.folder.glob('rows-*.jsonl.gz'))
    raw = CATALOG.read_text(encoding='utf8')
    if args.holdout:
        if not 0 < args.holdout < len(files):
            parser.error('Need separate training and test files')
        train = list(samples(files[:-args.holdout], json.loads(raw)))
        seen = {x[0] for x in train}
        test = [x for x in samples(files[-args.holdout:], json.loads(raw)) if x[0] not in seen]
        check_pairs(aggregate(train), test)
        return
    result = aggregate(list(samples(files, json.loads(raw))))
    if not result['h']:
        parser.error('No supported comparisons in this folder')
    dates = [m[1] for f in files if (m := re.match(r'rows-(\d{8})-', f.name))]
    if dates:
        result['through'] = datetime.strptime(max(dates), '%Y%m%d').date().isoformat()
    print(result['matches'], 'matches,', result['players'], 'players,',
          sum(len(g) for hero in result['h'].values() for g in hero.values()), 'comparisons')
    write_row('results', result)


if __name__ == '__main__':
    main()
