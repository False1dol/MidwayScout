import json,collections,sys
sys.path.insert(0,'.');exec(open('load.py').read())
# 1. sockets per item in measured fights vs rule
def socks(i):
    x=I.get(i)
    if not x or not x.get('p'): return 1
    return min(sum(socks(y) for y in o if not y.startswith('recipe_')) for o in x['p'])
b=json.load(open('/tmp/ref2/qianhaoq_dota2.ai/lib/data/midway/battles.json'));c=collections.defaultdict(collections.Counter);full=[0,0]
def w(x):
    if isinstance(x,dict):
        if 'key' in x and isinstance(x.get('sockets'),list): c[x['key']][len(x['sockets'])]+=1;full[0]+=len(x['sockets']);full[1]+=sum(s is None for s in x['sockets'])
        for v in x.values(): w(v)
    elif isinstance(x,list):
        for v in x:w(v)
w(b)
print('sockets,empty',full)
for k,v in sorted(c.items(),key=lambda x:-sum(x[1].values())):
    r=socks(k)
    if v.most_common(1)[0][0]!=r: print('DIFF',k,dict(v),'rule',r)
print(len(c),'items')
# 2. hosts of item augments
H2=collections.defaultdict(collections.Counter);tot=collections.Counter()
n=0
for r in rows.values():
    for p in r['p']:
        for it,a in (p.get('i') or {}).items():
            k=it.replace('item_','');tot[k]+=1
            for z in a:
                if z.startswith('item_') : H2[z][k]+=1
print({k:sum(v.values()) for k,v in H2.items()})
for z,v in H2.items():
    print(z,[(k,q,round(q/tot[k],3)) for k,q in v.most_common(14)])
print(len(rows),max((len(a),it) for r in rows.values() for p in r['p'] for it,a in (p.get('i') or {}).items())[0:2])
