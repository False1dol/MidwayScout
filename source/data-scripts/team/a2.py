from team import *
# each mate's effect on MY deaths & damage (ranged me), ridge shrunk
for lab,Q in(('all',P),('ranged me',[p for p in P if p['h'] not in ML])):
    B0=np.column_stack(base(Q));Z=np.column_stack([[h in p['mates'] for p in Q] for h in H]).astype(float);Z-=Z.mean(0)
    X=np.hstack([B0,Z]);L=np.diag([1e-3]*B0.shape[1]+[40]*len(H));res={}
    y=np.array([[p['d'],100*np.log(p['md'])] for p in Q],float);b=np.linalg.solve(X.T@X+L,X.T@y)[B0.shape[1]:]
    print(lab);print(' '.join(f'{h}:{b[i,0]:+.2f}/{b[i,1]:+.0f}' for i,h in sorted(enumerate(H),key=lambda q:b[q[0],0])))
# CV: does any of this improve death prediction?
Q=P;y=np.array([p['d'] for p in Q],float);B0=np.column_stack(base(Q));rng=np.random.RandomState(0);fold=rng.randint(0,5,len(g))[M]
sets={'base':[], 'mates':[np.column_stack([[h in p['mates'] for p in Q] for h in H]).astype(float)],
'front':[np.column_stack([[sum(x in FR for x in p['mates'])==k for p in Q] for k in(1,2,3)]).astype(float)],
'mateitems':[np.column_stack([[any(i in s for s in p['mit']) for p in Q] for i in TI]).astype(float)]}
own=sorted({i for p in Q for i in p['it'] if I[i].get('p')});sets['ownitems']=[np.column_stack([[i in p['it'] for p in Q] for i in own]).astype(float)]
sets['own+mates+mi']=sets['mates']+sets['mateitems']+sets['ownitems']
for n,a in sets.items():
    X=np.hstack([B0]+a);L=np.diag([1e-3]*B0.shape[1]+[30]*(X.shape[1]-B0.shape[1]));e=np.zeros(len(y))
    for k in range(5):
        t=fold!=k;e[~t]=y[~t]-X[~t]@np.linalg.solve(X[t].T@X[t]+L,X[t].T@y[t])
    print(n,'R2 cv',round(1-(e**2).sum()/((y-y.mean())**2).sum(),4))
X=np.hstack([B0]+sets['own+mates+mi']);L=np.diag([1e-3]*B0.shape[1]+[30]*(X.shape[1]-B0.shape[1]));b=np.linalg.solve(X.T@X+L,X.T@y)[-len(own):]
c=[sum(i in p['it'] for p in Q) for i in own]
l=sorted((round(b[i],2),own[i],c[i]) for i in range(len(own)) if c[i]>=100);print('own item deaths low',l[:22]);print('high',l[-15:])
