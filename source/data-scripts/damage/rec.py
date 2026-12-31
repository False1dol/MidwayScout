# The strongest recorded run of each hero with everything it carried: every item, the augments on each item, every souvenir. Rewrites r and rb in the dmg line of data.json.
src=open('load.py').read().replace('/tmp/ref2/umid_cloud/','/tmp/ref2/umid_new/')
import json,glob,math,numpy as np,sys,collections,re,time,statistics
exec(src);exec(open('fit.py').read().split('def dem')[0].split("exec(open('load.py').read())")[1])
print(len(rows),len(g),len(P),'newest',max(r.get('t',0) for r in g))
bad=collections.Counter();mm=0
for p in P:
    q=next(x for x in g[p['m']]['p'] if hid(x['h'])==p['h'])
    for i in q['i']:
        if not iid(i): bad[i]+=1
    c=collections.Counter(a for l in q['i'].values() for a in l)
    mm+=c!=collections.Counter(q['a'])
print('unknown items',bad.most_common(12),'item augments differ from the total',mm)
print([k for k in I if 'unwav' in k or 'condition' in k], len(I))
