exec(open('base.py').read())
import pickle
from scipy import sparse
from scipy.sparse.linalg import spsolve
gen=[s for s in S if not S[s].get('h')]
BIG={i for i in fin if I[i]['c']>=1900}
col={};lam=[]
def c(k,l):
    if k not in col: col[k]=len(col);lam.append(l)
    return col[k]
R_,C_,V_=[],[],[]
def add(n,k,l,v=1.): R_.append(n);C_.append(c(k,l));V_.append(v)
for n,p in enumerate(P):
    h=p['h']
    for i in p['it']&BIG: add(n,('i',i),8);add(n,('hi',h,i),25)
    for (l,k) in p['ln'].items():
        if l[0]=='a': add(n,('l',h,l),15,min(k,6)/2)
    for i,k in p['sk'].items(): add(n,('k2',h,i),15,max(0,k-4)/4)
    for s in p['s']:
        add(n,('s',s),5)
        if s in gen: add(n,('hs',h,s),25)
        k=min(p['sv'][s],8)
        if k: add(n,('d',s),10,k/3);add(n,('d2',s),15,max(0,k-3)/3)
        if k and s in gen: add(n,('hd',h,s),30,k/3)
A=sparse.csr_matrix((V_,(R_,C_)),shape=(len(P),len(col)));rr=np.array([p['r'] for p in P])
hm=np.array([rr[hy==i].mean() for i in range(31)]);rr=rr-hm[hy]
G=(A.T@A).toarray()+np.diag(np.array(lam,float));w=np.linalg.solve(G,A.T@rr)
fit=A@w;e=rr-fit
if __name__=='__main__':
    print('cols',len(col),'sd before',rr.std(),'after',e.std())
    pickle.dump(dict(P=P,col=col,w=w,e=e,rr=rr,fit=fit),open('m.pkl','wb'))
