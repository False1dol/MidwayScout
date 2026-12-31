exec(open('base.py').read())
def prep(h):
    q=[p for p in P if p['h']==h];r=np.array([p['r'] for p in q]);r-=r.mean();return q,r
def lines(h): return [f'a.{i}.{j}' for i,a in enumerate(H[h]['ab']) for j,_ in enumerate(a['g'])]
class Rec:
    """anchor: souvenir id 's:x' or skill 'a:i'. fit items, augment lines and second souvenirs inside the holders, pulled toward the hero-wide effect"""
    def __init__(s,h,anc,q,r,ix=None):
        ix=np.arange(len(q)) if ix is None else ix
        s.h=h;s.anc=anc;s.L=lines(h);s.gsv=[f'v.{anc[2:]}.{j}' for j in range(len(S[anc[2:]].get('g') or []))] if anc[0]=='s' else []
        its=sorted({i for n in ix for i in q[n]['it']&fin});svs=sorted({x for n in ix for x in q[n]['s']}-{anc[2:]})
        s.cols=[('i',i) for i in its]+[('l',l) for l in s.L+s.gsv]+[('s',x) for x in svs]
        X=np.array([s.row(q[n]) for n in ix],float);y=r[ix]
        hold=np.array([s.has(q[n]) for n in ix])
        lam=np.array([20. if c[0]=='i' else 25. if c[0]=='l' else 20. for c in s.cols])
        def ridge(X,y,lam,prior):
            m=X.mean(0);ym=y.mean();Z=X-m;b=np.linalg.solve(Z.T@Z+np.diag(lam),Z.T@(y-ym-Z@prior));return prior+b
        X=X.copy();b0=ridge(X,y,lam,np.zeros(len(s.cols)))
        s.b=ridge(X[hold],y[hold],lam*1.0,b0) if hold.sum()>=6 else b0
        s.mx=X[hold].mean(0) if hold.any() else X.mean(0);s.y0=y[hold].mean() if hold.any() else 0
    def row(s,p):
        o=[]
        for k,x in s.cols: o.append(float(x in p['it']) if k=='i' else min(p['ln'].get(x,0),5)/2 if k=='l' else float(x in p['s']))
        return o
    def has(s,p): return s.anc[2:] in p['s'] if s.anc[0]=='s' else p['sk'][int(s.anc[2:])]>=s.thr
    def score(s,p): return float(np.dot(np.array(s.row(p))-s.mx,s.b))
def crossfit(h,anc,q,r,reps=4):
    """among holders: those whose build the recipe (learnt on other runs) likes best (upper third). Their damage against the hero's average"""
    a=[];allh=[]
    for z in range(reps):
        f=np.random.RandomState(z).randint(0,3,len(g))
        for k in range(3):
            tr=np.array([n for n in range(len(q)) if f[q[n]['m']]!=k]);te=[n for n in range(len(q)) if f[q[n]['m']]==k]
            R=Rec(h,anc,q,r,tr);H_=[n for n in te if R.has(q[n])]
            if len(H_)<3: continue
            sc=np.array([R.score(q[n]) for n in H_]);o=np.argsort(-sc)[:max(1,round(len(H_)/3))]
            a+=[r[H_[i]] for i in o];allh+=[r[n] for n in H_]
    return (np.mean(a) if a else 0,np.mean(allh) if allh else 0)
