import sys;sys.path.insert(0,'/mnt/project-files/midway-live/forecast/build')
src=open('/mnt/project-files/midway-live/forecast/build/ld.py').read().replace("R='/tmp/run/'","R='/tmp/rd/'");open('/tmp/w/ld.py','w').write(src)
from m import *
AU={'vladmir','ristuls_devotion'};by=collections.defaultdict(list)
for p in P: by[p['m']].append(p)
rows=[(p,p['it'],p['s'],p['a'],p['cost']) for p in P];X,F=feats(rows,('m','a'))
def cols(p):
    o=[set(q['it']) for q in by[p['m']] if q is not p];h=lambda s:float(any(s&x for x in o))
    return [h(AU),h({'guardian_greaves','mekansm'}),h({'assault'}),h({'dc_boots_of_bearing','boots_of_bearing'}),h({'crimson_guard'}),h({'wand_of_the_brine'}),h({'solar_crest'})]
Z=np.array([cols(p) for p in P]);pc=lambda e:round(100*(np.exp(np.median(abs(e)))-1),2)
def cv(X):
    E=np.zeros_like(Y);l=np.concatenate([[LAM[k[0]] for k in F],[5]*(X.shape[1]-len(F))])
    for k in range(5):
        t=fold!=k;mu=Y[t].mean(0);w=np.linalg.solve((X[t].T@X[t]).toarray()+np.diag(l),X[t].T@(Y[t]-mu));E[~t]=Y[~t]-mu-X[~t]@w
    return E,w
e0,_=cv(X);e1,_=cv(sp.hstack([X,sp.csr_matrix(Z[:,:1])]).tocsr());e2,w=cv(sp.hstack([X,sp.csr_matrix(Z)]).tocsr())
for n,e in(('now',e0),('+aura',e1),('+all ally items',e2)): print(n,'miss',pc(e[:,0]),'boss',pc(e[:,1]),'sd',e.std(0).round(4))
print((100*w[-7:]).round(1),Z.mean(0).round(2))
