exec(open('fit.py').read())
fold=np.random.RandomState(1).randint(0,4,M.max()+1)[M]
def cv(kinds,lams):
    X,n,G=feats(kinds);X=dem(X);As=[X[fold==k].T@X[fold==k] for k in range(4)];Bs=[X[fold==k].T@YD[fold==k] for k in range(4)];A=sum(As).astype(float);B=sum(Bs).astype(float)
    for lam in lams:
        e=np.zeros(2)
        for k in range(4):
            w=solve(A-As[k],B-Bs[k],G,lam);r=YD[fold==k]-X[fold==k]@w;e+=(r**2).sum(0)
        print(kinds,X.shape[1],{k:lam[k] for k in lam if k in set(G)},'R2 md/bd',(1-e/(YD**2).sum(0)).round(4),flush=True)
L=LAM;S2=lambda f,**k:{**{a:b*f for a,b in L.items()},**k}
cv([],[L,S2(3),S2(6)])
cv(['hi','hs'],[L,S2(2),S2(4),S2(2,hi=60),S2(2,hi=200)])
cv(['hi','hs','ss'],[S2(2),S2(3)])
cv(['hi','hs','ss','is'],[S2(2),S2(3,**{'is':600})])
