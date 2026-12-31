exec(open('syn.py').read().split('# one coefficient')[0])
L_=Q[:,8];Lc=L_-L_.mean()
rng=np.random.RandomState(1);fold=rng.randint(0,5,M.max()+1)[M]
def cv(Xr,lam):
    X=dem(Xr);o=np.zeros(len(Y))
    for f in range(5):
        t=fold!=f;A=X[t].T@X[t]+np.diag(lam);o[~t]=X[~t]@np.linalg.solve(A,X[t].T@Y[t])
    return 1-((Y-o)**2).sum()/(Y**2).sum(),o
lB=np.full(B.shape[1],8.);
base,_=cv(np.c_[Q[:,:8],B],np.r_[np.full(8,1.),lB]);wl,_=cv(np.c_[Q[:,:9],B],np.r_[np.full(9,1.),lB]);HL=np.zeros((len(P),len(hs)))
for n,p in enumerate(P): HL[n,hi[p['h']]]=L_[n]
# hero-specific own count as control, and hero specific link
OW=np.zeros_like(HL)
for n,p in enumerate(P): OW[n,hi[p['h']]]=Q[n,2]
b1,_=cv(np.c_[Q[:,:8],OW,B],np.r_[np.full(8,1.),np.full(len(hs),50.),lB]);b2,_=cv(np.c_[Q[:,:9],OW,HL,B],np.r_[np.full(9,1.),np.full(2*len(hs),50.),lB])
print('cv r2 base',base,'+link',wl,'| hero own',b1,'+hero link',b2)
# items that pay more (less) with many linked augments
IL=B[:,len(hs):len(hs)+len(its)]*Lc[:,None];X=dem(np.c_[Q[:,:9],B,IL]);bb,ss,_=fit(X,Y,np.r_[np.full(9,1.),lB,np.full(IL.shape[1],60.)])
o=sorted([(bb[len(bb)-len(its)+i]/ss[len(bb)-len(its)+i],x,round(100*bb[len(bb)-len(its)+i],2)) for x,i in ii.items()],reverse=True);print('items × link',o[:14],o[-12:])
print('link distribution',np.percentile(L_,[10,25,50,75,90,98]),'share runs with a linked souvenir',np.mean([any(any(n in [a['n'] for a in H[p['h']]['ab']] for n in (S[s].get('ab') or [])) for s in p['s']) for p in P]))
# is it the skill or the souvenir: placebo, augments on the skills of a hero souvenir the player does NOT hold
hsv={h:[s for s in S.values() if s.get('h')==h and s.get('ab')] for h in hs}
pl=[]
for p in P:
    nm=[a['n'] for a in H[p['h']]['ab']];have={n for s in p['s'] for n in (S[s].get('ab') or [])};oth={n for s in hsv[p['h']] if s['id'] not in p['s'] for n in s['ab']}-have
    pl.append(sum(n for a,n in p['a'].items() if (q:=code(p['h'],a)) and q[0]=='a' and H[p['h']]['ab'][int(q.split('.')[1])]['n'] in oth))
X=dem(np.c_[Q[:,:9],np.array(pl)[:,None],B]);bb,ss,_=fit(X,Y,np.r_[np.full(10,1.),lB]);print('placebo',100*bb[9],100*ss[9],'link',100*bb[8],100*ss[8])
# per skill fixed value: each augment kind its own weight, then link on top
ak=sorted({a for p in P for a in p['a']});ai={a:i for i,a in enumerate(ak)};AA=np.zeros((len(P),len(ak)),np.float32)
for n,p in enumerate(P):
    for a,c in p['a'].items():AA[n,ai[a]]=c
r0,_=cv(np.c_[Q[:,[0,1]],B,AA],np.r_[1.,1.,lB,np.full(len(ak),20.)]);r1,_=cv(np.c_[Q[:,[0,1,8]],B,AA],np.r_[1.,1.,1.,lB,np.full(len(ak),20.)]);X=dem(np.c_[Q[:,[8,0,1]],B,AA]);bb,ss,_=fit(X,Y,np.r_[1.,1.,1.,lB,np.full(len(ak),20.)])
print('with every augment separately: cv',r0,r1,'link',100*bb[0],100*ss[0])
