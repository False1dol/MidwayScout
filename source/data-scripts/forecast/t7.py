import sys;sys.path.insert(0,'/tmp/w2')
import m2, m as m1
from m2 import *
import m as m1
from concurrent.futures import ThreadPoolExecutor
T=json.load(open('/mnt/project-files/midway-live/src/damage/sty.json'));nm={h:[a['n'] for a in H[h]['ab']] for h in H}
def ext(rows):
    G=np.zeros((len(rows),3))
    for n,(p,it,s,a,c) in enumerate(rows):
        h=p['h'];t=T[h];link={nm[h].index(x) for q in s for x in (S[q].get('ab') or []) if x in nm[h]};cc=collections.Counter(k[2] for k in a if k[0]=='a' and k[1]==h)
        iy=sum(t['i'].get(i) or 0 for i in set(it)&fin);G[n]=[sum(v for j,v in cc.items() if j in link)/10,sum((t['a'][j] or 0)*v for j,v in cc.items())*iy/50,sum(t['s'].get(q) or 0 for q in s)*iy/8]
    return G
mk=lambda f,seed:[(p,)+mask(p,f,np.random.RandomState(seed*100003+i)) for i,p in enumerate(P)]
def main(kind):
    new=kind!='old';tr=fold!=0;te=~tr;NO=[.08,.5,1.] if kind!='new4' else [.08,.25,.5,1.]
    mod=[]
    LAM2=m2.LAM;LAM2['gx']=1.;m1.LAM['gx']=1.
    for f in NO:
        rows=[r for r,q in zip(mk(f,int(f*100)),tr) if q];X,F=(m2.feats(rows,('m','a'),None,f) if new else m1.feats(rows,('m','a')))
        X=sp.hstack([X,sp.csr_matrix(ext(rows))]).tocsr() if new else X;w,mu=ridge(X,Y[tr],list(F)+([('gx',0)]*3 if new else []));mod.append((F,w,mu))
    o=[]
    for f in(.08,.13,.21,.29,.375,.5,.65,.85,1):
        rows=[r for r,q in zip(mk(f,7),te) if q];V=[]
        for F,w,mu in mod:
            X,_=(m2.feats(rows,('m','a'),F,f) if new else m1.feats(rows,('m','a'),F));X=sp.hstack([X,sp.csr_matrix(ext(rows))]).tocsr() if new else X;V.append((X@w+mu)[:,0])
        b=max(0,min(len(NO)-2,int(np.searchsorted(NO,f))-1));t=(f-NO[b])/(NO[b+1]-NO[b]);e=Y[te][:,0]-(V[b]*(1-t)+V[b+1]*t);o.append(f"{f}: too high by {100*(np.exp(-np.mean(e))-1):+.1f}% miss {100*(np.exp(np.median(abs(e)))-1):.1f}")
    return kind+'  '+' | '.join(o)
if __name__=='__main__': print(main(sys.argv[1]))
