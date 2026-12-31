import json,glob,collections,statistics as s
R='/tmp/run2/midway-of-madness-plus-58f61b5/';rows={}
for f in sorted(glob.glob(R+'replays/*.jsonl'))+[R+'recent.jsonl']:
    for l in open(f):
        r=json.loads(l);o=rows.get(r['id'])
        if not o or o['p'][0].get('md') is None: rows[r['id']]=r
for l in open(R+'raw/md.jsonl'):
    m=json.loads(l);r=rows.get(m['id'])
    if not r: continue
    for p in r['p']:
        for q in m['p']:
            if q['h']==p['h'] and p.get('md') is None: p['md']=q['md'];p['bd']=q['bd']
    r.setdefault('rt',m.get('rt'))
g=[r for r in rows.values() if len(r['p'])==4 and all(p.get('md') for p in r['p'])]
