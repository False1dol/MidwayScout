import json,glob,collections,numpy as np
R='/tmp/rd/';B='/mnt/project-files/midway-live/';rows={}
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
for l in open(R+'raw/stats.jsonl'):
    m=json.loads(l);r=rows.get(m['id'])
    if not r: continue
    for p in r['p']:
        for q in m['p']:
            if q['h']==p['h']:
                for k in ('d','dt','hh'):
                    if p.get(k) is None and k in q: p[k]=q[k]
D=[json.loads(l.strip().rstrip(',')) for l in open(B+'MidwayLive/app/data.json') if l.strip() not in '[]']
H={x['id']:x for x in D if x['t']=='hero'};S={x['id']:x for x in D if x['t']=='souv'};I={x['id']:x for x in D if x['t']=='item'}
ids=json.load(open(B+'souvenirs/rundata/dota_ids.json'))
hid=lambda n:ids['heroes'][str(n)].replace('npc_dota_hero_','')
def iid(n):
    n=n.replace('item_','',1);return n if n in I else 'dc_'+n if 'dc_'+n in I else None
g=[r for r in rows.values() if len(r['p'])==4 and all(p.get('md') and p.get('d') is not None for p in r['p'])]
