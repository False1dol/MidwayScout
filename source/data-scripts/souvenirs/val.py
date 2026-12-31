# held-out check: does the predicted worth of committing show up in runs the model has not seen
import sys
from r2 import *
T=json.load(open('tags.json'));LAM.update(mx=1,mxs=20,tg=1,tgs=30,**{'is':90})
exec(open('final.py').read().split('X,n,G=')[0].split('**{')[1].split('\n',1)[1])
X,n,G=feats(['k'],extra=ex);Xd=dem(X)
com=np.array([k[0] in('ks0','ks','hks','sk0','sks') for k in n]);f=int(sys.argv[1]);tr=fold!=f
w=solve((Xd[tr].T@Xd[tr]).astype(float),(Xd[tr].T@YD[tr]).astype(float),G,LAM)
te=~tr;base=YD[te]-Xd[te][:,~com]@w[~com];pc=Xd[te][:,com]@w[com]
for j,t in enumerate(('all','boss')):
    x=pc[:,j];b=(x@base[:,j])/(x@x);print(f,t,'slope',b.round(2),'corr',np.corrcoef(x,base[:,j])[0,1].round(3),'by fifth of prediction',[(round(float(x[q].mean()),2),round(float(base[q,j].mean()),2)) for q in np.array_split(np.argsort(x),5)])
