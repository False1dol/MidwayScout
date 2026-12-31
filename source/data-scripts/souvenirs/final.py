from r2 import *
import pickle
T=json.load(open('tags.json'))
LAM.update(mx=1,mxs=20,tg=1,tgs=30,**{'is':90})
def ex(n,p,add):
    for s,x in p['x1'].items(): add(n,('mx',),'mx',x);add(n,('mxs',s),'mxs',x)
    for s in p['s']:
        v=sum(T['it'][s].get(i,0) for i in p['it']&fin)/3
        add(n,('item',),'tg',v);add(n,(s,),'tgs',v)
        if not S[s].get('h'): add(n,('gen',),'tg',v)
        ab=T['ab'][p['h']].get(s);a2=H[p['h']]['ab']
        if ab: add(n,('skill',),'tg',sum(ab[j]*min(p['sk'][a2[j]['n']],6) for j in range(len(ab)))/6)
X,n,G=feats(['k'],extra=ex);Xd=dem(X)
A=(Xd.T@Xd).astype(float)+np.diag([float(LAM[x]) for x in G]);B=(Xd.T@YD).astype(float)
C=np.linalg.inv(A);w=C@B;r=YD-Xd@w;sig=np.sqrt((r**2).sum(0)/(len(P)*.75-3000))
ix={k:j for j,k in enumerate(n)}
print('resid sd',sig,'n',len(n))
pickle.dump((ix,w,C,sig),open('fin.pkl','wb'))
