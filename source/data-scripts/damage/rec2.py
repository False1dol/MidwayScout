exec(open('rec.py').read().split('bad=coll')[0])
extra=miss=0;kn=collections.Counter()
for p in P:
    q=next(x for x in g[p['m']]['p'] if hid(x['h'])==p['h']);p['q']=q
    c=collections.Counter(a for l in q['i'].values() for a in l);t=collections.Counter(q['a'])
    extra+=sum((c-t).values());miss+=sum((t-c).values());kn.update((t-c))
    p['miss']=t-c;p['ni']=len(q['i'])
print('on items beyond total',extra,'total not on items',miss,'of',sum(sum(p['a'].values()) for p in P),kn.most_common(6))
print(collections.Counter(p['ni'] for p in P))
def bst(k):
    b={}
    for p in P:
        if p['d']>5 or len(p['it']&fin)<5: continue
        if p['h'] not in b or p[k]>b[p['h']][k]: b[p['h']]=p
    return b
for k in('md','bd'):
    old={x['t']:x['v'] for x in D if 'v' in x}['dmg'][{'md':'r','bd':'rb'}[k]]
    for h,p in sorted(bst(k).items()): print(k,h,round(p[k]/1000),'old',old[h][0],'items',p['ni'],'miss',dict(p['miss']),'unk',[i for i in p['q']['i'] if not iid(i)],p['s'])
