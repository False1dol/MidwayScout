from load import *
import numpy as np,collections,re
hn=ids['heroes'];hid=lambda n:hn[str(n)].replace('npc_dota_hero_','')
def iid(n):
    n=n.replace('item_','',1);return n if n in I else 'dc_'+n if 'dc_'+n in I else None
fin={i for i in I if I[i].get('p')}
SL=sorted(S,key=len,reverse=True)
relof={}
for k in AF:
    if k.startswith('relic_'): relof[k]=next((s for s in SL if k.startswith('relic_'+s+'_')),None)
# ability augment -> display name of the skill
abof={k:(a['target_hero'].replace('npc_dota_hero_',''),a['target_name_en']) for k,a in AF.items() if a.get('target_hero')}
g=[r for r in rows.values() if all(p.get('md') for p in r['p'])]
P=[]
for m,r in enumerate(g):
    for p in r['p']:
        its={iid(i) for i in p['i']}-{None};a=collections.Counter(p['a'])
        ra=collections.Counter();sk=collections.Counter()
        for k,v in a.items():
            s=relof.get(k) or (next((s for s in SL if k.startswith('relic_'+s+'_')),None) if k.startswith('relic_') else None)
            if s: ra[s]+=v
            elif k in abof: sk[abof[k][1]]+=v
        P.append(dict(m=m,h=hid(p['h']),it=its,s=[s for s in set(p['s']) if s in S],a=a,ra=ra,sk=sk,md=p['md'],bd=max(p['bd'] or 0,1),d=r['diff'],dur=r['dur'],cost=sum(I[i].get('c',0) or 0 for i in its)))
M=np.array([p['m'] for p in P])
Y=np.stack([np.log([p['md'] for p in P]),np.log([p['bd'] for p in P])],1)
