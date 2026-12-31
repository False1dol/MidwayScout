# fits the four stages, writes res.pkl. Usage: ex3.py STAGE(0-3)
import sys;sys.path.insert(0,'/tmp/w2')
from t7 import *
import pickle
NO=[.08,.25,.5,1.]
if __name__=='__main__':
    b=int(sys.argv[1]);f=NO[b];rows=mk(f,b+1);LAM=m2.LAM;LAM['gx']=1.;X,F=m2.feats(rows,('m','a'),None,f);G=ext(rows);X=sp.hstack([X,sp.csr_matrix(G)]).tocsr();n=len(F)
    for c in range(3):F[('gx',c)]=n+c
    E=np.zeros_like(Y)
    for k in range(5): w,mu=ridge(X[fold!=k],Y[fold!=k],F);E[fold==k]=Y[fold==k]-X[fold==k]@w-mu
    w,mu=ridge(X,Y,F);pickle.dump((F,w,mu,E),open(f'/tmp/w2/res{b}.pkl','wb'))
    rs=np.random.RandomState(b);C=[]
    for i in rs.randint(0,len(P),40):
        p,it,s,a,c=rows[i];C.append(dict(h=p['h'],f=f,diff=p['diff'],mates=p['mates'],it=it,s=s,a=[list(q) for q in a],c=c,v=[float(x) for x in (X[i]@w+mu)[0]]))
    json.dump(C,open(f'/tmp/w2/check{b}.json','w'));print(f,'miss',round(100*(np.exp(np.median(abs(E[:,0])))-1),2),'q',np.percentile(E[:,0],[10,90]).round(3),'link, style',w[n:,0].round(3))
