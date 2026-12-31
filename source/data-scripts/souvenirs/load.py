import json,glob
R='/root/data/new/'
rows={}
for f in sorted(glob.glob(R+'replays/*.jsonl'))+[R+'recent.jsonl']:
    for l in open(f):
        r=json.loads(l);o=rows.get(r['id'])
        if not o or (o['p'][0].get('md') is None): rows[r['id']]=r
for l in open(R+'raw/md.jsonl'):
    m=json.loads(l);r=rows.get(m['id'])
    if not r: continue
    for p in r['p']:
        for q in m['p']:
            if q['h']==p['h'] and p.get('md') is None: p['md']=q['md'];p['bd']=q['bd']
    r.setdefault('rt',m.get('rt'))
D=[json.loads(l.strip().rstrip(',')) for l in open('/root/w/src/data.json') if l.strip() not in '[]']
H={x['id']:x for x in D if x['t']=='hero'};S={x['id']:x for x in D if x['t']=='souv'};I={x['id']:x for x in D if x['t']=='item'}
ids=json.load(open('/root/data/dota_ids.json'))
AF={a['id'].replace('item_dark_carnival_affix_',''):a for a in json.load(open('/root/data/affixes.json'))}
