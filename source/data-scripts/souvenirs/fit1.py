from prep import *
def dem(X):
    s=np.zeros((M.max()+1,)+X.shape[1:],dtype=np.float32);np.add.at(s,M,X);return X-s[M]/4
YD=dem(Y.astype(np.float64))
own={s:(S[s].get('ab') or []) for s in S}
LAM=dict(h=1,cost=.1,i=20,hi=70,s=16,hs=48,a=30,hk=25,ks0=1,ks=25,hks=60,sk0=1,sks=25)
def feats(kinds,rowsP=P,extra=None):
    F={};R=[];C=[];V=[];G=[]
    def add(i,k,grp,v=1.):
        j=F.setdefault((grp,)+k,len(F))
        if j==len(G):G.append(grp)
        R.append(i);C.append(j);V.append(v)
    for n,p in enumerate(rowsP):
        h=p['h'];add(n,(h,),'h');add(n,('cost',),'cost',p['cost']/10000);add(n,('ns',),'cost',len(p['s'])/3.);add(n,('na',),'cost',sum(p['a'].values())/10.)
        add(n,('ni',),'cost',len(p['it']&fin)/5)
        for i in p['it']:
            add(n,(i,),'i')
            if i in fin: add(n,(h,i),'hi')
        for a,c in p['a'].items():
            if a not in abof and not a.startswith('relic_'): add(n,(a,),'a',min(c,4)/2)
        for k,c in p['sk'].items(): add(n,(h,k),'hk',min(c,10)/4)
        for s in p['s']:
            add(n,(s,),'s')
            if not S[s].get('h'): add(n,(h,s),'hs')
            if 'k' in kinds:
                c=min(p['ra'][s],5)/4
                if c:
                    add(n,('all',),'ks0',c);add(n,(s,),'ks',c)
                    if not S[s].get('h'): add(n,(h,s),'hks',c)
                if own[s]:
                    c=min(sum(p['sk'][x] for x in own[s]),10)/4
                    if c: add(n,('all',),'sk0',c);add(n,(s,),'sks',c)
        if extra: extra(n,p,add)
    X=np.zeros((len(rowsP),len(F)),dtype=np.float32);np.add.at(X,(R,C),V);return X,list(F),G
def solve(A,b,G,lam): return np.linalg.solve(A+np.diag([lam[x] for x in G]).astype(float),b)
fold=np.random.RandomState(1).randint(0,5,M.max()+1)[M]
def cv(X,G,lam,label):
    As=[(X[fold==k].T@X[fold==k]).astype(float) for k in range(5)];Bs=[X[fold==k].T@YD[fold==k] for k in range(5)];A=sum(As);B=sum(Bs);e=np.zeros(2)
    for k in range(5):
        w=solve(A-As[k],B-Bs[k],G,lam);e+=((YD[fold==k]-X[fold==k]@w)**2).sum(0)
    print(label,X.shape[1],'R2',(1-e/(YD**2).sum(0)).round(4),flush=True)
    return A,B
