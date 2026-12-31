exec(open('fit.py').read())
import pickle
L={**LAM};L={k:v*1.6 for k,v in LAM.items()}
X,n,G=feats(['hi','hs','ss','is']);cntX=(X!=0).sum(0);Xd=dem(X);W=solve((Xd.T@Xd).astype(float),(Xd.T@YD).astype(float),G,L)
w={a:W[j] for j,a in enumerate(n)};c={a:int(cntX[j]) for j,a in enumerate(n)}
# only heroes
K=[j for j,x in enumerate(G) if x=='h'];b=np.linalg.lstsq(Xd[:,K],YD,rcond=None)[0];print('hero only R2',1-((YD-Xd[:,K]@b)**2).sum(0)/(YD**2).sum(0))
pickle.dump((w,c),open('w.pkl','wb'))
def top(grp,k=0,m=30): 
    l=[(v[k],c[a],a[1:]) for a,v in w.items() if a[0]==grp and c[a]>=m];l.sort(key=lambda x:-x[0]);return l
f=lambda l:' '.join(f"{'+'.join(x[2])}:{100*(np.exp(x[0])-1):+.0f}%({x[1]})" for x in l)
for grp in 'i','s','a':
    for k in 0,1: t=top(grp,k,60);print(grp,['total','boss'][k],'\n  +',f(t[:22]),'\n  -',f(t[-14:]))
t=top('ss',0,25);print('ss',f(t[:20]),'\n -',f(t[-8:]));t=top('is',0,25);print('is',f(t[:20]))
print('h',f(top('h')));print({k:w[('cost',k)] for k in('cost','ns','na')})
for h in('sniper','axe','crystal_maiden','dawnbreaker'):
    for a,b in('i','hi'),('s','hs'):
        l=[(w[(b,h,x)][0]+w.get((a,x),[0,0])[0],c[(b,h,x)],(x,)) for (q,*r) in w if q==b and r[0]==h for x in [r[1]]];l.sort(key=lambda x:-x[0]);print(h,f(l[:9]),' | ',f(l[-4:]))
