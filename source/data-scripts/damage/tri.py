exec(open('mkctx.py').read().split("Z=np.c_[Q")[0])
import scipy.sparse as sp
val=D_*IT[:,None]
F_={};R_=[];C_=[];V_=[];GR=[]
def add(n,k,g,v=1.):
    j=F_.setdefault(k,len(F_))
    if j==len(GR):GR.append(g)
    R_.append(n);C_.append(j);V_.append(v)
for n,p in enumerate(P):
    h=p['h'];add(n,('h',h),'h');add(n,('cost',),'u',p['cost']/1e4);add(n,('link',),'u',Q[n,8]/10)
    for t in(0,1): add(n,('cx',t),'cx',val[n,t]/20);add(n,('cy',t),'u',D_[n,t]/5)
    for a,c in p['a'].items(): add(n,('a',a),'a',min(c,6)/2)
    for s in p['s']: add(n,('s',s),'s');add(n,('hs',h,s),'hs')
    for i in p['it']:
        add(n,('i',i),'i')
        if i in fin:
            add(n,('hi',h,i),'hi')
            for s in p['s']: add(n,('is',i,s),'is');add(n,('his',h,i,s),'his')
cnt=collections.Counter(C_);keep=np.array([cnt[j]>=(6 if GR[j] in('is','his') else 4) for j in range(len(GR))])
X=sp.csr_matrix((V_,(R_,C_)),shape=(len(P),len(GR)))[:,keep];GR=np.array(GR)[keep];names=[k for k,q in zip(F_,keep) if q]
Mx=sp.csr_matrix((np.ones(len(P)),(M,np.arange(len(P)))))
print(X.shape,collections.Counter(GR))
LAM={'h':1,'u':.1,'cx':.1,'a':18,'s':10,'hs':30,'i':12,'hi':45,'is':90,'his':60}
def norm(t):
    A=X[t];S_=Mx[:,t]@A;return (A.T@A-(S_.T@S_)/4).toarray(),A.T@Y[t]
def solve(G_,on,lam): 
    A,b=G_;ix=np.isin(GR,on);l=np.array([lam[g] for g in GR[ix]]);w=np.zeros(len(GR));w[ix]=np.linalg.solve(A[np.ix_(ix,ix)]+np.diag(l),b[ix]);return w
def pred(w,t):
    z=X@w;s=Mx@z;return (z-s[M]/4)[t]
