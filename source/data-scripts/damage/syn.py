exec(open('rec3.py').read().split("if __name__")[0])
M=np.array([p['m'] for p in P])
def dem(X):
    s=np.zeros((M.max()+1,)+X.shape[1:]);np.add.at(s,M,X);return X-s[M]/4
hs=sorted(H);fam={}
its=sorted({i for p in P for i in p['it']});sos=sorted({s for p in P for s in p['s']})
hi={h:i for i,h in enumerate(hs)};ii={x:i for i,x in enumerate(its)};si={x:i for i,x in enumerate(sos)}
F=['cost/1k','nsouv','own','souvAug','base','amp','otherGen','eld','own×souvSkill','own same skill^2','souvAug^2','ownOnSpellItem']
def feat(p):
    h=p['h'];ab=H[h]['ab'];nm=[a['n'] for a in ab];link={nm.index(n) for s in p['s'] for n in (S[s].get('ab') or []) if n in nm}
    c=collections.Counter()
    for a,n in p['a'].items():
        q=code(h,a)
        if q: c['a'+q.split('.')[1] if q[0]=='a' else 'v.'+q.split('.')[1] if q[0]=='v' else q[0]]+=n
    own=[v for k,v in c.items() if k[0]=='a'];sv=[v for k,v in c.items() if k[0]=='v']
    return[p['cost']/1000,len(p['s']),sum(own),sum(sv),c['b'],c['m'],c['u']+c['x']+c['j']+c['n'],c['e'],sum(v for k,v in c.items() if k[0]=='a' and int(k[1:]) in link),sum(v*v for v in own)/10,sum(v*v for v in sv)/10,0]
Q=np.array([feat(p) for p in P])[:,:-1]
B=np.zeros((len(P),len(hs)+len(its)+len(sos)))
for n,p in enumerate(P):
    B[n,hi[p['h']]]=1
    for i in p['it']:B[n,len(hs)+ii[i]]=1
    for s in p['s']:B[n,len(hs)+len(its)+si[s]]=1
y=np.log([p['md'] for p in P])
def fit(X,y,lam):
    A=X.T@X+np.diag(lam);b=np.linalg.solve(A,X.T@y);r=y-X@b;return b,np.sqrt(np.diag(np.linalg.inv(A))*r.var()),1-r.var()/y.var()
X=dem(np.c_[Q,B]);Y=dem(y[:,None])[:,0]
b,s,r2=fit(X,Y,np.r_[np.full(Q.shape[1],1.),np.full(B.shape[1],8.)])
print('r2',r2);
for f,x,e in zip(F,b,s): print(f'{f:18s} {100*x:6.2f}% ±{100*e:.2f}')
# one coefficient set per hero for own / souvenir augments / linked
for h in hs:
    ix=np.array([p['h']==h for p in P]);R=Y-X[:,Q.shape[1]:]@b[Q.shape[1]:]
    c=Q[ix][:,[0,2,3,8,5]];c=c-c.mean(0);z=R[ix]-R[ix].mean();bb,ss,r=fit(c,z,np.full(5,20.));print(h,ix.sum(),' '.join(f'{n}{100*q:+.1f}±{100*w:.1f}' for n,q,w in zip(['cost ','own ','souvA ','link ','amp '],bb,ss)))
