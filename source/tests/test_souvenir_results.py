"""Offline checks for replay parsing, coverage thresholds and matched win counts."""
import gzip
import json
import sys
import tempfile
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / 'data-scripts'))
import souvenir_results as results
import souvenir_builds as builds


class ReplayTests(unittest.TestCase):
    def test_core_validation_uses_the_exact_augment_and_same_souvenir(self):
        build = dict(i=['staff'], k='a:h:2:1')
        rare = dict(i=['cloak'], k='a:h:2:1')
        table = {'h': {'skull': [build, rare]}}
        def player(win, s='skull', item='staff', upgrade='cooldown', band=2):
            return ('h', 5, band), win, [s], [item], [upgrade, upgrade]
        players = ([player(1)] * 10 + [player(0)] * 2
                   + [player(0, upgrade='damage')] * 12
                   + [player(0, s='other')] * 10
                   + [player(1, item='cloak', band=3)] * 11)
        builds.check(table, players, {'cooldown': 'a:h:2:1', 'damage': 'a:h:2:0'})
        self.assertEqual(build['check'], [12, 10, 5.0])
        self.assertNotIn('check', rare)

    def test_standouts_cover_healing_and_avoid_inactive_survivors(self):
        ordinary = dict(h='hero', diff=4, cost=18000, count=9, duration=2000)
        wins = [dict(ordinary, metrics=[25, 25, 40000, 7]) for _ in range(26)]
        healer = dict(ordinary, metrics=[8, 6, 93000, 1])
        idle = dict(ordinary, metrics=[1, 1, 0, 0])
        missing = dict(ordinary, metrics=[50, 49, None, None])
        builds.rank_players(wins + [healer, idle, missing])
        self.assertTrue(builds.standout(healer, 2))
        self.assertTrue(builds.standout(healer, 3))
        self.assertFalse(builds.standout(idle, 3))
        self.assertFalse(builds.standout(missing, 3))

    def test_does_not_combine_an_item_and_upgrade_from_different_wins(self):
        catalog = [dict(t='hero', id='h', it=['staff'], an=[], si={}),
                   dict(t='item', id='staff', p=[['part']]),
                   dict(t='souv', id='skull'), dict(t='more', v={}),
                   dict(t='pb', v=dict(s={'skull': [None]*7 + [['staff'], []]}, clash=[]))]
        demo = dict(h='h', s=['skull'], diff=2, ranks=[.99, .3, None, None],
                    metrics=[52, 10, None, None], typical=[20, 15, None, None], n=[30, 30, 0, 0])
        left = dict(demo, items=['staff'], augs={})
        right = dict(demo, items=[], augs={'s:skull:0': 3})
        self.assertEqual(builds.mine([left, right], catalog), {})
        together = dict(demo, items=['staff'], augs={'s:skull:0': 3})
        example = builds.mine([left, right, together], catalog)['h']['skull'][0]
        self.assertEqual(example['repeat'], [1, 1])
        self.assertEqual(example['a'][example['k']], 3)

    def test_only_finales_and_unique_matches(self):
        catalog = [
            dict(t='hero', id='dark_seer', so=['skull'], fx=['mirror'], ab=[dict(n='Ion Shell')]),
            dict(t='item', id='octarine_core', p=[['part']]),
        ]
        socket = dict(augment='item_dark_carnival_affix_dark_seer_ion_shell_damage')
        item = dict(item='item_octarine_core', sockets=[socket, socket])
        gear = dict(relics=[dict(relic='item_dark_carnival_relic_' + s)
                            for s in ['skull', 'mirror', 'skull', 'unknown']],
                    items=[item], shard=True)
        player = dict(hero='npc_dota_hero_dark_seer', final=gear,
                      rounds={'13': dict(net_worth=24999)})
        win = dict(match_id=1, winner=2, difficulty=4, max_round=14, players=[player])
        loss = dict(win, match_id=2, winner=3)
        early = dict(loss, match_id=3, max_round=13)
        with tempfile.TemporaryDirectory() as folder:
            path = Path(folder) / 'rows-test.jsonl.gz'
            with gzip.open(path, 'wt', encoding='utf8') as data:
                for game in (win, win, loss, early):
                    print(json.dumps(game), file=data)
            rows = list(results.samples([path], catalog))
        self.assertEqual(len(rows), 2)
        self.assertEqual(rows[0][1:4], (('dark_seer', 4, 4), 1, ['mirror', 'skull']))
        self.assertEqual(rows[1][2], 0)
        self.assertCountEqual(rows[0][4], ['i:octarine_core', 'a:0', 'i:aghanims_shard'])

    def test_matched_counts_and_suppressed_comparisons(self):
        rows = []
        for i in range(120):
            relics = ['a', 'b', 'c'] if i < 60 else ['other']
            # Only half the players in the comparison group won.
            gear = ['i:item', 'a:1']
            if i < 59:
                gear.append('a:2')
            if i < 24:
                gear.append('i:rare')
            rows.append((i, ('hero', 3, 4), int(i < 60), relics, gear))
        # These losses belong to another difficulty or gold band.
        for group in [('hero', 2, 4), ('hero', 3, 5), ('other_hero', 3, 4)]:
            rows.extend((i, group, 0, ['other'], []) for i in range(60))
        data = results.aggregate(rows)['h']['hero']
        for group in ['a', 'a+b', 'a+b+c']:
            self.assertEqual(data[group][''], [60, 60, 30.0])
            self.assertEqual(data[group]['i:item+a:1'], [60, 60, 30.0])
            self.assertIn('a:2', data[group])
            self.assertNotIn('i:item+a:2', data[group])
            self.assertNotIn('i:rare', data[group])


if __name__ == '__main__':
    unittest.main()
