import sys;sys.path.insert(0,'/tmp/w2')
from ld import *
import numpy as np
B='/mnt/project-files/midway-live/'
D=[json.loads(l.strip().rstrip(',')) for l in open(B+'MidwayLive/app/data.json') if l.strip() not in '[]']
H={x['id']:x for x in D if x['t']=='hero'};S={x['id']:x for x in D if x['t']=='souv'};I={x['id']:x for x in D if x['t']=='item'}
ids=json.load(open(B+'souvenirs/rundata/dota_ids.json'));AF={a['id'].replace('item_dark_carnival_affix_',''):a for a in json.load(open(B+'souvenirs/rundata/affixes.json'))}
hid=lambda n:ids['heroes'][str(n)].replace('npc_dota_hero_','')
def iid(n):
    n=n.replace('item_','',1);return n if n in I else 'dc_'+n if 'dc_'+n in I else None
SL=sorted(S,key=len,reverse=True);HO={h:i for i,h in enumerate(H)}
def augkey(k):
    if k.startswith('relic_'):
        s=next((s for s in SL if k.startswith('relic_'+s+'_')),None);return ('s',s) if s else ('g','x')
    a=AF.get(k)
    if a and a.get('target_hero'):
        h=a['target_hero'].replace('npc_dota_hero_','');n=a['target_name_en'];i=next((i for i,x in enumerate(H.get(h,{}).get('ab',[])) if x['n']==n),None)
        return ('a',h,i) if i is not None else ('g','x')
    return ('g','x')
P=[]
for m,r in enumerate(g):
    hs=[hid(p['h']) for p in r['p']]
    for j,p in enumerate(r['p']):
        its=[iid(i) for i in p['i']];its=[i for i in its if i]
        au=[];[au.extend([augkey(k)]*v) for k,v in p['a'].items()]
        P.append(dict(m=m,h=hs[j],mates=hs[:j]+hs[j+1:],it=its,s=[s for s in set(p['s']) if s in S],a=au,md=p['md'],bd=max(p['bd'] or 0,1),diff=r['diff'],dur=r['dur'],t=r['t'],round=r['round'],y=p['y'],cost=sum(I[i].get('c') or 0 for i in its)))
