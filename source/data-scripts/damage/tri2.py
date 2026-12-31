exec(open('tri.py').read())
import time
# keep it small: first the plain model on everything, then the pair part on what it leaves, per fold
base=['h','u','a','s','hs','i','hi'];rng=np.random.RandomState(1);fold=rng.randint(0,3,M.max()+1)[M]
sse=collections.Counter()
from scipy.sparse.linalg import cg,LinearOperator
def slv(t,on,lam):
    ix=np.where(np.isin(GR,on))[0];A=X[t][:,ix].tocsr();S_=(Mx[:,t]@A).tocsr();l=np.array([lam[g] for g in GR[ix]]);d=np.asarray(A.multiply(A).sum(0)).ravel()*.75+l
    AT=A.T.tocsr();ST=S_.T.tocsr()
    op=LinearOperator((len(ix),)*2,matvec=lambda v:AT@(A@v)-(ST@(S_@v))/4+l*v,dtype=float)
    r,info=cg(op,AT@Y[t],rtol=1e-4,maxiter=600,M=LinearOperator((len(ix),)*2,matvec=lambda v:v/d,dtype=float));w=np.zeros(len(GR));w[ix]=r;return w
if __name__=='__main__':
    cfgs={'base':(base,LAM),'cx':(base+['cx'],LAM),'cx+is':(base+['cx','is'],LAM)}
    for k in(40,100,200): cfgs[f'cx+is+his{k}']=(base+['cx','is','his'],{**LAM,'his':k})
    for f in range(3):
        t=fold!=f
        for k,(on,l) in cfgs.items():
            a=time.time();w=slv(t,on,l);sse[k]+=((Y[~t]-pred(w,~t))**2).sum()
            if f==0:print(k,round(time.time()-a,1),flush=True)
    for k in cfgs: print(k,round(1-sse[k]/(Y**2).sum(),4))
