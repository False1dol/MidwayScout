import json,glob,math,collections,re,numpy as np,statistics as stt
W='/root/w/';R=W+'g/cd/'
rows={}
for f in sorted(glob.glob(R+'replays/*.jsonl'))+[R+'recent.jsonl']+sorted(glob.glob(W+'x/replays/*.jsonl'))+[W+'x/recent.jsonl']:
    for l in open(f):
        r=json.loads(l);o=rows.get(r['id'])
        if not o or (o['p'][0].get('md') is None and r['p'][0].get('md') is not None): rows[r['id']]=r
for l in open(R+'raw/md.jsonl'):
    m=json.loads(l);r=rows.get(m['id'])
    if not r: continue
    for p in r['p']:
        for q in m['p']:
            if q['h']==p['h'] and p.get('md') is None: p['md']=q['md'];p['bd']=q['bd']
D=json.load(open(W+'MidwayLive/app/data.json'))
H={x['id']:x for x in D if x['t']=='hero'};S={x['id']:x for x in D if x['t']=='souv'};I={x['id']:x for x in D if x['t']=='item'}
ids=json.load(open(W+'souvenirs/rundata/dota_ids.json'))
aff=json.load(open(W+'g/plus/data/affixes.json'));AF={a['id'].replace('item_dark_carnival_affix_',''):a for a in aff}
hid=lambda n:{'windranger':'windrunner'}.get(ids['heroes'][str(n)].replace('npc_dota_hero_',''),ids['heroes'][str(n)].replace('npc_dota_hero_',''))
def iid(n):
    n=n.replace('item_','',1);return n if n in I else 'dc_'+n if 'dc_'+n in I else None
fin={i for i in I if I[i].get('p')}
exec(open(W+'src/damage/rec3.py').read().split('GEN=')[1].split("if __name__")[0].join(['GEN=','']))
g=[r for r in rows.values() if all(p.get('md') for p in r['p'])]
P=[]
for m,r in enumerate(g):
    tot=sum(p['md'] for p in r['p'])
    for p in r['p']:
        its=[iid(i) for i in p['i']];a=collections.Counter(p['a']);h=hid(p['h'])
        P.append(dict(m=m,id=r['id'],h=h,it=set(its)-{None},s=[s for s in dict.fromkeys(p['s']) if s in S],a=a,md=p['md'],bd=max(p.get('bd') or 1,1),d=r['diff'],dur=r['dur'],lh=p.get('lh'),share=p['md']/tot,raw=p,dead=p.get('d'),n=len(r['p'])))
