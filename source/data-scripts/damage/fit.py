import numpy as np,sys,collections,re,time
exec(open('load.py').read())
g=[r for r in rows.values() if all(p.get('md') for p in r['p'])]
hn=ids['heroes'];fixh={'windranger':'windrunner'}
def hid(n): x=hn[str(n)].replace('npc_dota_hero_','');return x
seen={hid(p['h']) for r in g for p in r['p']};print('unknown heroes',seen-set(H))
alias={'dc_boots_of_bearing':'boots_of_bearing'}
def iid(n):
    n=n.replace('item_','',1)
    return n if n in I else 'dc_'+n if 'dc_'+n in I else None
P=[]
for m,r in enumerate(g):
    for p in r['p']:
        its={iid(i) for i in p['i']}-{None};a=collections.Counter()
        for k,v in p['a'].items(): a[k]+=v
        P.append(dict(m=m,h=hid(p['h']),it=its,s=[s for s in set(p['s']) if s in S],a=a,md=p['md'],bd=max(p['bd'],1),d=r['diff'],dur=r['dur'],cost=sum(I[i].get('c',0) or 0 for i in its),dead=p.get('d')))
fin={i for i in I if I[i].get('p')}
M=np.array([p['m'] for p in P]);
def dem(X):
    s=np.zeros((M.max()+1,)+X.shape[1:],dtype=X.dtype);np.add.at(s,M,X);return X-s[M]/4
def feats(kinds):
    F={};R=[];C=[];V=[];G=[]
    def add(i,k,grp,v=1.):
        j=F.setdefault((grp,)+k,len(F))
        if j==len(G):G.append(grp)
        R.append(i);C.append(j);V.append(v)
    for n,p in enumerate(P):
        h=p['h'];add(n,(h,),'h')
        add(n,('cost',),'cost',p['cost']/10000);add(n,('ns',),'cost',len(p['s'])/3.);add(n,('na',),'cost',sum(p['a'].values())/10.)
        for i in p['it']:
            add(n,(i,),'i');
            if 'hi' in kinds and i in fin: add(n,(h,i),'hi')
        for s in p['s']:
            add(n,(s,),'s')
            if 'hs' in kinds: add(n,(h,s),'hs')
        for a,c in p['a'].items(): add(n,(a,),'a',min(c,6)/2)
        if 'ss' in kinds:
            q=sorted(p['s'])
            for x in range(len(q)):
                for y in range(x): add(n,(q[y],q[x]),'ss')
        if 'is' in kinds:
            for i in p['it']&fin:
                for s in p['s']: add(n,(i,s),'is')
        if 'ii' in kinds:
            q=sorted(p['it']&fin)
            for x in range(len(q)):
                for y in range(x): add(n,(q[y],q[x]),'ii')
    cnt=collections.Counter(C);keep=[j for j in range(len(G)) if cnt[j]>=(8 if G[j] in('ss','is','ii') else 4)];mp={j:k for k,j in enumerate(keep)}
    X=np.zeros((len(P),len(keep)),dtype=np.float32)
    for r_,c_,v_ in zip(R,C,V):
        if c_ in mp: X[r_,mp[c_]]+=v_
    names=list(F);return X,[names[j] for j in keep],[G[j] for j in keep]
LAM={'h':1,'cost':.1,'i':12,'hi':45,'s':10,'hs':30,'a':18,'ss':60,'is':90,'ii':90}
def solve(A,b,G,lam): return np.linalg.solve(A+np.diag([lam[x] for x in G]),b)
Y=np.stack([np.log([p['md'] for p in P]),np.log([p['bd'] for p in P])],1)
YD=dem(Y)
