from r2 import *
V=json.load(open('full.json'));y=dem(Y)
a={2:[],0:[]};b={2:[],0:[]}
for i,p in enumerate(P):
    for s in p['s']:
        v=V.get(p['h']+'|'+s)
        if not v or v['ver'] not in a: continue
        (a if p['ra'][s]>=3 else b if p['ra'][s]==0 else {2:[],0:[]})[v['ver']].append((p['h'],s,y[i]))
for ver in a:
    A=collections.defaultdict(list);B=collections.defaultdict(list)
    for h,s,q in a[ver]:A[h,s].append(q)
    for h,s,q in b[ver]:B[h,s].append(q)
    d=[(np.mean(A[k],0)-np.mean(B[k],0),len(A[k])) for k in A if k in B];n=sum(x[1] for x in d);m=sum(x[0]*x[1] for x in d)/n
    print('verdict',ver,'players with 3+ own augments',n,'vs none, same hero and souvenir:',(100*(np.exp(m)-1)).round(1))
