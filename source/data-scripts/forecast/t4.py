import sys;sys.path.insert(0,'/tmp/w2')
from m import *
from concurrent.futures import ProcessPoolExecutor
T=json.load(open('/mnt/project-files/midway-live/src/damage/sty.json'))
nm={h:[a['n'] for a in H[h]['ab']] for h in H}
def ext(rows):
    G=np.zeros((len(rows),6))
    for n,(p,it,s,a,c) in enumerate(rows):
        h=p['h'];t=T[h];link={nm[h].index(x) for q in s for x in (S[q].get('ab') or []) if x in nm[h]}
        cc=collections.Counter(k[2] for k in a if k[0]=='a' and k[1]==h);ys=[(t['a'][j] or 0)*v for j,v in cc.items()];lk=sum(v for j,v in cc.items() if j in link)
        iy=sum(t['i'].get(i) or 0 for i in set(it)&fin);sy=sum(t['s'].get(q) or 0 for q in s);ay=sum(ys)
        G[n]=[lk/10,ay*iy/50,sy*iy/8,ay*sy/12,iy*iy/20,ay*ay/200]
    return G
def job(b):
    f=[.08,.5,1.][b];rs=np.random.RandomState(7+b);rows=[(p,)+mask(p,min(1,f*(1 if f==1 else rs.uniform(.8,1.2))),rs) for p in P]
    X0,F=feats(rows,('m','a'));G=ext(rows);out=[]
    for name,cols in(('now',[]),('link',[0]),('link+style',[0,1,2]),('all six',[0,1,2,3,4,5])):
        X=sp.hstack([X0,sp.csr_matrix(G[:,cols])]).tocsr() if cols else X0;F2=list(F)+[('gx',c) for c in cols];LAM['gx']=1.;E=np.zeros_like(Y)
        for k in range(5):
            w,mu=ridge(X[fold!=k],Y[fold!=k],F2);E[fold==k]=Y[fold==k]-X[fold==k]@w-mu
        big=np.abs(G[:,1])+np.abs(G[:,2]);q=big>=np.quantile(big,.9);sp_=np.array([sum(T[r[0]['h']]['i'].get(i) or 0 for i in set(r[1])&fin) for r in rows]);z=(G[:,1]+G[:,2]>np.quantile(G[:,1]+G[:,2],.9))
        pc=lambda e:round(100*(np.exp(np.median(abs(e)))-1),2)
        out.append(f"{f} {name}: sd {E[:,0].std():.4f} miss {pc(E[:,0])} boss sd {E[:,1].std():.4f} | most matched tenth: miss {pc(E[z,0])} median error {np.median(E[z,0]):+.3f} | weights {w[len(F):,0].round(3) if cols else ''}")
    return out,(E if b==2 else None)
if __name__=='__main__':
    print(len(g),len(P))
    with ProcessPoolExecutor(3) as ex:
        for o,_ in ex.map(job,range(3)): print('\n'.join(o))
