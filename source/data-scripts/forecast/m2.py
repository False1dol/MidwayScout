import sys;sys.path.insert(0,'/tmp/w2')
from prep import *
import scipy.sparse as sp
M=np.array([p['m'] for p in P]);fold=np.random.RandomState(1).randint(0,5,len(g))[M]
Y=np.stack([np.log([p['md'] for p in P]),np.log([p['bd'] for p in P])],1)
fin={i for i in I if I[i].get('p')}
def mask(p,f,rs):
    if f>=1: return p['it'],p['s'],p['a'],p['cost']
    it=list(p['it']);rs.shuffle(it);k=[];c=0;B=f*p['cost'];w=0
    for i in it:
        x=I[i].get('c') or 0
        if c+x<=B: k.append(i);c+=x
    s=list(p['s']);rs.shuffle(s);s=s[:1+(f>.2)+(f>.6)]
    a=[x for x in p['a'] if rs.rand()<f];return k,s,a,B
FN=1.
def feats(rows,kinds,F=None,fn=None):
    global FN;FN=fn or 1.
    new=F is None;F={} if new else F;R=[];C=[];V=[]
    def add(n,k,v=1.):
        if new: j=F.setdefault(k,len(F))
        else:
            j=F.get(k)
            if j is None: return
        R.append(n);C.append(j);V.append(v)
    for n,(p,it,s,a,c) in enumerate(rows):
        h=p['h'];add(n,('1',));add(n,('h',h))
        x=min(p['diff'],30);add(n,('d',min(p['diff'],6)));add(n,('dl',),np.log(max(x,6)/6))
        add(n,('cost',),c/25000/FN)
        if 'm' in kinds:
            for q in p['mates']: add(n,('m',q))
        for i in set(it):
            if i in fin or i=='blink': add(n,('i',i));add(n,('hi',h,i))
        for q in s: add(n,('s',q));add(n,('hs',h,q))
        if 'a' in kinds:
            add(n,('na',),len(a)/18/FN)
            cc=collections.Counter(a)
            for k,v in cc.items():
                if k[0]=='a' and k[1]==h: add(n,('hk',h,k[2]),min(v,10)/4)
                elif k[0]=='s' and k[1] in s: add(n,('ks',k[1]),min(v,5)/4)
    X=sp.csr_matrix((V,(R,C)),shape=(len(rows),len(F)));return X,F
LAM={'1':1e-6,'h':2,'d':1,'dl':.1,'cost':.1,'na':.1,'m':3,'i':10,'hi':30,'s':10,'hs':30,'hk':15,'ks':20}
def ridge(X,Y,F,mul=1):
    l=np.array([LAM[k[0]]*mul for k in F]);A=(X.T@X).toarray()+np.diag(l);mu=Y.mean(0);return np.linalg.solve(A,X.T@(Y-mu)),mu
