import sys;sys.path.insert(0,'/tmp/w')
from m import *
from concurrent.futures import ProcessPoolExecutor
FS=[.08,.25,.5,.75,1.]
def one(b):
    f=FS[b];X_=[];rs=np.random.RandomState(7+b);rows=[(p,)+mask(p,min(1,f*(1 if f==1 else rs.uniform(.8,1.2))),rs) for p in P]
    X,F=feats(rows,('m','a'));E=np.zeros_like(Y)
    for k in range(5):
        w,mu=ridge(X[fold!=k],Y[fold!=k],F);E[fold==k]=Y[fold==k]-X[fold==k]@w-mu
    w,mu=ridge(X,Y,F);return F,w,mu,E
if __name__=='__main__':
    with ProcessPoolExecutor(3) as ex: res=list(ex.map(one,range(5)))
    import pickle;pickle.dump(res,open('/tmp/w/res.pkl','wb'))
    h=np.array([p['h'] for p in P]);d=np.array([p['diff'] for p in P])
    base=np.zeros(len(P))
    for k in range(5):
        for x in H: q=h==x;base[q&(fold==k)]=Y[q&(fold==k),0]-np.median(Y[q&(fold!=k),0])
    pc=lambda e:round(100*(np.exp(np.median(abs(e)))-1),1)
    print('hero middle only',pc(base))
    for f,(F,w,mu,E) in zip(FS,res):
        print(f,'miss',pc(E[:,0]),'boss',pc(E[:,1]),'within 25%',round(np.mean(abs(np.exp(-E[:,0])-1)<.25),3),'beats hero middle',round(np.mean(abs(E[:,0])<abs(base)),3),'q10/90',np.percentile(E[:,0],[10,50,90]).round(3))
    E=res[-1][3];sd={x:E[h==x,0].std() for x in H};print('sd by hero',sorted((round(float(v),2),x) for x,v in sd.items()))
    for lo,hi in((1,1),(2,2),(3,3),(4,4),(5,5),(6,6),(7,9),(10,99)): q=(d>=lo)&(d<=hi);print('diff',lo,hi,q.sum(),'bias',E[q,0].mean().round(3),'miss',pc(E[q,0]))
    # does pred order hold: decile calibration
    pr=Y[:,0]-E[:,0];o=np.array_split(np.argsort(pr),10);print('calib',[(int(np.exp(np.median(pr[q]))/1e3),int(np.exp(np.median(Y[q,0]))/1e3)) for q in o])
