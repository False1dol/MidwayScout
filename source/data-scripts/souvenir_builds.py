"""Learn coherent souvenir builds from public wins. Check their cores on separate finales."""
import argparse
import json
from collections import Counter, defaultdict
from itertools import combinations
from pathlib import Path
from statistics import median

from souvenir_results import CATALOG, finales, write_row

ROLES = ('Waves', 'Boss rounds', 'Healing', 'Survival')
MIN_CHECK = 12
AFFIX = 'item_dark_carnival_affix_'
GENERIC = {'item_stat_bonus': 'g:base', 'item_active_bonus': 'g:active',
           'item_extra_charge': 'g:charge', 'support_all': 'g:amp'}


def read(path):
    return json.loads(path.read_text(encoding='utf8'))


def aug_index(affixes, heroes, souvenirs):
    """Map exact stat sets on the same target. Never guess among similar affixes."""
    index = dict(GENERIC)
    for affix in affixes:
        key = affix['id'].removeprefix(AFFIX)
        h = (affix['target_hero'] or '').removeprefix('npc_dota_hero_')
        s = (affix['target_id'] or '').removeprefix('item_dark_carnival_relic_')
        stats = {x['stat_key'] for x in affix['stats']}

        def matches(lines):
            return stats and stats == {line[3] for line in lines if len(line) > 3}

        if affix['pool'] == 'Souvenir' and s in souvenirs:
            keys = [f's:{s}:{i}' for i, lines in enumerate(souvenirs[s]['g']) if matches(lines)]
        elif h in heroes:
            keys = [f'a:{h}:{i}:{j}' for i, ab in enumerate(heroes[h]['ab'])
                    if ab['n'] == affix['target_name_en']
                    for j, g in enumerate(ab['g']) if matches(g['l'])]
        else:
            continue
        if len(keys) == 1:
            index[key] = keys[0]
    return index


def winning_matches(folder):
    games = {}
    for path in [*sorted(folder.glob('rp_*.jsonl')), folder / 'recent.jsonl']:
        with path.open(encoding='utf8') as rows:
            for line in rows:
                r = json.loads(line)
                mid = str(r['id'])
                if not r.get('win') or len(r['p']) != 4:
                    continue
                if mid not in games or r['p'][0].get('md') and not games[mid]['p'][0].get('md'):
                    games[mid] = r
    # Older snapshots have their combat totals in a separate file.
    with (folder / 'md.jsonl').open(encoding='utf8') as rows:
        for line in rows:
            r = json.loads(line)
            game = games.get(str(r['id']))
            if game:
                by_hero = {x['h']: x for x in r['p']}
                for player in game['p']:
                    if not player.get('md') and player['h'] in by_hero:
                        for key in ('md', 'bd'):
                            player[key] = by_hero[player['h']].get(key)
    return games


def players(games, names, heroes, items, index):
    for game in games.values():
        if any(not q.get('md') or q.get('bd') is None for q in game['p']):
            continue
        waves = sum(max(0, q['md'] - q['bd']) for q in game['p'])
        bosses = sum(q['bd'] for q in game['p'])
        if not waves or not bosses:
            continue
        for q in game['p']:
            h = names.get(str(q['h']), '').removeprefix('npc_dota_hero_')
            if h not in heroes:
                continue
            relics = sorted(set(q['s']).intersection(heroes[h]['so'] + heroes[h]['fx']))
            inventory = []
            for key in q['i']:
                x = key.removeprefix('item_')
                if x not in items:
                    x = 'dc_' + x
                if x in items:
                    inventory.append(x)
            inventory.sort(key=lambda i: (-(items[i].get('c') or 0), i))
            augs = Counter()
            for raw, n in q['a'].items():
                k = index.get(raw)
                if k and (k.startswith(('g:', 'a:' + h + ':')) or
                          k.startswith('s:') and k.split(':')[1] in relics):
                    augs[k] += n
            metrics = [round(100 * max(0, q['md'] - q['bd']) / waves, 1),
                       round(100 * q['bd'] / bosses, 1), q.get('hh'), q.get('d')]
            yield dict(h=h, diff=game['diff'], s=relics, items=inventory, augs=augs,
                       cost=sum(items[i].get('c') or 0 for i in inventory),
                       duration=game['dur'], count=sum(q['a'].values()), metrics=metrics)


def rank_players(rows):
    # Take up to 48 other wins on this hero at the same difficulty. Among
    # Insanity runs, prefer nearby levels. Compare similar investment and time.
    groups = defaultdict(list)
    for p in rows:
        groups[p['h'], min(6, p['diff'])].append(p)
    for group in groups.values():
        for p in group:
            def distance(q):
                return (abs(q['diff'] - p['diff']) + abs(q['cost'] - p['cost']) / 5000
                        + abs(q['count'] - p['count']) / 4 + abs(q['duration'] - p['duration']) / 500)
            peers = sorted((q for q in group if q is not p), key=distance)[:48]
            p['ranks'], p['typical'], p['n'] = [], [], []
            for axis, value in enumerate(p['metrics']):
                values = [q['metrics'][axis] for q in peers if q['metrics'][axis] is not None]
                if value is None or len(values) < 16:
                    p['ranks'].append(None)
                    p['typical'].append(None)
                    p['n'].append(0)
                    continue
                better = sum((x > value if axis == 3 else x < value) for x in values)
                p['ranks'].append((better + .5 * values.count(value)) / len(values))
                p['typical'].append(round(median(values), 1))
                p['n'].append(len(values))


def standout(p, axis):
    rank = p['ranks'][axis]
    if rank is None or rank < .8:
        return False
    actual, typical = p['metrics'][axis], p['typical'][axis]
    if axis == 3:
        # A player sitting out the fight could have very few deaths.
        return actual <= typical - 2 and max(x or 0 for x in p['ranks'][:3]) >= .45
    if axis == 2:
        return actual >= max(10000, typical * 1.25)
    return actual >= typical + 3


def mine(rows, catalog):
    """Choose one real win per role and souvenir BEFORE checking any win rates."""
    heroes, items, souvenirs = (by_id(catalog, t) for t in ('hero', 'item', 'souv'))
    playbook = next(x['v'] for x in catalog if x['t'] == 'pb')
    more = next(x['v'] for x in catalog if x['t'] == 'more')
    clashes = {frozenset([a, b]) for a, b, _ in playbook['clash']}
    groups = defaultdict(list)
    for p in rows:
        for s in p['s']:
            groups[p['h'], s].append(p)
    builds = defaultdict(dict)
    for (h, s), group in sorted(groups.items()):
        hero = heroes[h]
        pool = set(hero['it'] + hero['an'] + list(hero['si']) + more.get(h, []))
        book = playbook['s'][s]
        preferred = set(book[7]) if s != 'shopkeepers_favor' else set()
        # A core always means a finished item AND one precise upgrade on
        # this hero or the anchoring souvenir. Both appeared in the same run.
        support = defaultdict(list)
        bias = {}
        for p in group:
            for k in sorted(p['augs']):
                if k.startswith('s:' + s + ':'):
                    link = 3
                elif k.startswith('a:'):
                    skill = hero['ab'][int(k.split(':')[2])]['n']
                    link = 2 if k in book[8] or skill in souvenirs[s].get('ab', []) else 0
                else:
                    continue
                for i in p['items']:
                    if i in pool and items[i].get('p'):
                        support[i, k].append(p)
                        bias[i, k] = link + int(i in preferred)
        paths, used = [], set()
        candidates = []
        for (item, k), sample in support.items():
            for axis in range(len(ROLES)):
                hits = [p for p in sample if standout(p, axis)]
                # Allow a newly discovered pairing without a playbook link
                # only when several different wins repeated it in this role.
                if not hits or not bias[item, k] and len(hits) < 2:
                    continue
                # Leave the example itself out of the repeat bonus. Shrink
                # sparse samples and prefer exact souvenir upgrades.
                others = sum(p['ranks'][axis] is not None for p in sample) - 1
                repeat = (len(hits) - 1 - .20 * others) / (others + 6)
                for p in hits:
                    if any(frozenset(pair) in clashes for pair in combinations(p['s'], 2)):
                        continue
                    ranks = [x for x in p['ranks'] if x is not None]
                    strength = (p['ranks'][axis] + .25 * sum(ranks) / len(ranks)
                                + .8 * repeat + .06 * bias[item, k] + .03 * min(4, p['augs'][k]))
                    candidates.append((strength, axis, p, item, k, others + 1, len(hits)))
        # Distinct examples help a player pivot when a different upgrade drops.
        for strength, axis, p, item, k, n, hits in sorted(candidates, key=lambda x: -x[0]):
            if axis in used or any((x['i'][0], x['k']) == (item, k) or
                                   x['a'] == p['augs'] and set(x['i']) == set(p['items']) for x in paths):
                continue
            used.add(axis)
            paths.append(dict(r=axis, d=p['diff'], s=p['s'],
                              i=[item] + [x for x in p['items'] if x != item],
                              k=k, a=dict(p['augs']), repeat=[hits, n],
                              stat=[p['metrics'][axis], p['typical'][axis], p['n'][axis]]))
            if len(used) == len(ROLES):
                break
        if paths:
            builds[h][s] = paths
    return dict(builds)


def validation_rows(files, catalog, excluded):
    # Match IDs are strings in one source and numbers in the other.
    for mid, group, won, relics, owned, sockets in finales(files, catalog):
        if str(mid) not in excluded:
            yield group, won, relics, owned, [x.removeprefix(AFFIX) for x in sockets if x]


def check(builds, rows, index):
    """Count exact cores in independent finales, including losses and alternate builds."""
    by_pair = defaultdict(dict)
    for h, hero in builds.items():
        for s, paths in hero.items():
            for path in paths:
                by_pair[h, s][path['i'][0], path['k']] = path
    controls = defaultdict(Counter)
    samples = defaultdict(Counter)
    matches = Counter()
    players = 0
    for (h, difficulty, band), won, relics, gear, sockets in rows:
        players += 1
        keys = {index.get(x) for x in sockets}
        for s in relics:
            pair = h, s
            if pair not in by_pair:
                continue
            group = difficulty, band
            controls[pair, group][won] += 1
            for item, key in by_pair[pair]:
                if item in gear and key in keys:
                    samples[pair, item, key][group] += 1
                    matches[pair, item, key] += won
    for (pair, item, key), bands in samples.items():
        n = sum(bands.values())
        if n < MIN_CHECK:
            continue
        expected = 0
        for group, count in bands.items():
            control = controls[pair, group]
            expected += count * control[1] / sum(control.values())
        path = by_pair[pair][item, key]
        path['check'] = [n, matches[pair, item, key], round(expected, 1)]
    return players


def by_id(catalog, kind):
    return {x['id']: x for x in catalog if x['t'] == kind}


def learn(folder, catalog):
    games = winning_matches(folder)
    heroes = by_id(catalog, 'hero')
    index = aug_index(read(folder / 'affixes.json'), heroes, by_id(catalog, 'souv'))
    names = read(folder / 'dota_ids.json')['heroes']
    rows = list(players(games, names, heroes, by_id(catalog, 'item'), index))
    rank_players(rows)
    return games, index, dict(wins=len(games), players=len(rows), minimum=MIN_CHECK, h=mine(rows, catalog))


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('folder', type=Path)
    args = parser.parse_args()
    files = sorted(args.folder.glob('rows-*.jsonl.gz'))
    if not files:
        parser.error('No independent finale rows')
    catalog = read(CATALOG)
    games, index, result = learn(args.folder, catalog)
    result['checks'] = check(result['h'], validation_rows(files, catalog, games), index)
    paths = [x for hero in result['h'].values() for examples in hero.values() for x in examples]
    if not paths or not result['checks']:
        parser.error('No usable examples or comparisons')
    print(result['wins'], 'wins,', len(paths), 'builds across',
          sum(map(len, result['h'].values())), 'hero/souvenir pairs,',
          len({s for hero in result['h'].values() for s in hero}), 'souvenirs,',
          sum('check' in x for x in paths), 'independent checks')
    write_row('builds', result)


if __name__ == '__main__':
    main()
