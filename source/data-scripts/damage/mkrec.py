# The strongest recorded run of each hero, whole: every item, the augments on each item, every souvenir. Rewrites r and rb in the dmg line of data.json.
exec(open('rec3.py').read().split("if __name__")[0])
f='/tmp/work/live/app/data.json';L=open(f,encoding='utf-8',newline='').read().split('\n')
i=next(i for i,l in enumerate(L) if '"t":"dmg"' in l);c=L[i].endswith(',');v=json.loads(L[i].rstrip(','))
med={k:collections.defaultdict(list) for k in('md','bd')}
for p in P:
    for k in med: med[k][p['h']].append(p[k])
def cs(h,ct):
    o=collections.Counter()
    for a,n in ct.items():
        q=code(h,a)
        if a.startswith('eldritch_'): q='e.'+a[9:]
        if q: o[q]+=n
        else: print('LEFT OUT',h,a,n)
    return ','.join(k+(f'*{n}' if n>1 else '') for k,n in o.most_common())
def whole(p):
    l=sorted(((iid(i),collections.Counter(a)) for i,a in p['q']['i'].items() if iid(i)),key=lambda x:(x[0] not in fin,-(I[x[0]].get('c') or 0)))
    t=[x+(':'+cs(p['h'],a) if a else '') for x,a in l]
    if p['miss']: t.append('?:'+cs(p['h'],p['miss']))
    return ' '.join(t)
for k,key in(('md','r'),('bd','rb')):
    o={}
    for h,p in bst(k).items():
        r=g[p['m']];tot=sum(max(q[k] or 0,1) for q in r['p']);t=sum(r.get('rt') or [0])
        o[h]=[round(p[k]/1000),round(statistics.median(med[k][h])/1000)]+([round(p[k]/t) if t else 0] if k=='md' else [])+[round(100*p[k]/tot),whole(p),' '.join(sorted(p['s']))]
    assert set(o)==set(v['v'][key]);v['v'][key]=o
L[i]=json.dumps(v,separators=(',',':'))+(',' if c else '');s='\n'.join(L);json.loads(s);open(f,'w',encoding='utf-8',newline='').write(s)
print(v['v']['r']['gyrocopter'],v['v']['r']['kez'],v['v']['rb']['dazzle'])
print('augments per run',sorted(sum(sum(int((c.split('*')+['1'])[1]) for c in t.split(':')[1].split(',')) for t in x[4].split() if ':' in t) for x in v['v']['r'].values()))
