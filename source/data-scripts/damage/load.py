import json,glob,math
R='/tmp/ref2/umid_cloud/'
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
heroes={}
ids=json.load(open('/tmp/ref2/umidsodikov_midway-of-madness-plus/data/dota_ids.json'))
D=json.load(open('/tmp/work/live/app/data.json'))
H={x['id']:x for x in D if x['t']=='hero'};S={x['id']:x for x in D if x['t']=='souv'};I={x['id']:x for x in D if x['t']=='item'}
rate=[x for x in D if x['t']=='rate'][0]['v']
