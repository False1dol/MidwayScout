exec(open('ld.py').read())
P=[p for p in P if p['d']<=5]
hs=sorted(H);hx={h:i for i,h in enumerate(hs)}
bad.clear()
for p in P:
    p['cost']=sum((I[i].get('c') or 0) for i in p['it']);p['na']=sum(p['a'].values())
    sk=collections.Counter();ln=collections.Counter();sv=collections.Counter()
    for a,c in p['a'].items():
        q=code(p['h'],a)
        if q and q[0]=='a': sk[int(q.split('.')[1])]+=c; ln[q]+=c
        elif q and q[0]=='v': sv[q.split('.')[1]]+=c; ln[q]+=c
        elif q: ln[q]+=c
    p['sk']=sk;p['ln']=ln;p['sv']=sv
X=np.zeros((len(P),len(hs)+31*3+4));y=np.log([p['md'] for p in P])
for n,p in enumerate(P):
    i=hx[p['h']];X[n,i]=1;X[n,len(hs)+i]=(p['d']-5)/2;X[n,len(hs)+31+i]=np.log(max(p['cost'],4000)/2e4);X[n,len(hs)+62+i]=(p['na']-12)/10;X[n,-1]=np.log(p['dur']/2600);X[n,-2]=len(p['s'])-2
lam=np.r_[np.full(31,.01),np.full(93,10.),np.full(4,1.)]
b=np.linalg.solve(X.T@X+np.diag(lam),X.T@y);res=y-X@b
hy=np.array([hx[p['h']] for p in P])
for n,p in enumerate(P): p['r']=res[n]
med={h:np.median([p['md'] for p in P if p['h']==h]) for h in hs}
