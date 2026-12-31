import sys;sys.path.insert(0,'/tmp/w')
from m import *
import pickle
E=pickle.load(open('/tmp/w/res.pkl','rb'))[4][3][:,0];hh=np.array([p['h'] for p in P]);rs=np.random.RandomState(2)
def go(bias,N=12,T=3000):
    a=np.zeros(N);b=np.zeros(N)
    for _ in range(T):
        hs=rs.choice(list(H),3,replace=False);hist=[];
        for n in range(N):
            h=hs[rs.choice(3,p=[.6,.25,.15])];e=rs.choice(IX[h]);e=E[e]+bias
            w=.93**np.arange(len(hist)-1,-1,-1) if hist else np.array([]);x=np.array([q[1] for q in hist])
            al=(w@x)/(w.sum()+4) if hist else 0;m=np.array([q[0]==h for q in hist],bool);v=al+(((x[m]-al)@w[m])/(w[m].sum()+4) if m.any() else 0)
            a[n]+=abs(e-v);b[n]+=abs(e);hist.append((h,np.clip(e,-1,1)))
    f=lambda z:[round(100*(np.exp(q/T)-1),1) for q in z[[0,2,5,8,11]]];print('player',bias,'learning, runs 1 3 6 9 12',f(a),'without',f(b))
IX={h:np.where(hh==h)[0] for h in H}
for b in(0,.2,-.35): go(b)
