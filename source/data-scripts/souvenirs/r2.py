import math
from fit1 import *
import fit1
from mech import *
grpof={}
for k in relof:
    s=relof[k]
    if not s: continue
    ks={x['stat_key'] for x in AF[k]['stats']}
    for i,grp in enumerate(S[s].get('g') or []):
        if ks&{x[3] for x in grp}: grpof[k]=(s,i);break
for p in P:
    if p['h']=='arc_warden': # the double's copy was counted too
        p['ra']=collections.Counter({k:max(1,v//2) for k,v in p['ra'].items()})
    q=collections.defaultdict(lambda:[0,0])
    for k,v in p['a'].items():
        if k in grpof: q[grpof[k][0]][grpof[k][1]]+=v if p['h']!='arc_warden' else max(1,v//2)
    st=stats(p['h'],p['it']);R_=st['A']*st['S']*.65*ph*1.5+st['mag']*700+350;p['st']=st;p['R']=R_
    p['x0']={s:math.log1p(mech(s,st)/R_) for s in p['s'] if not S[s].get('h')}
    p['x1']={s:math.log1p(mech(s,st,[min(4,z) for z in q[s]])/R_) for s in p['x0']}
if __name__=='__main__':
    LAM.update(mx=1,mxs=20)
    def ex(n,p,add):
        for s,x in p['x1'].items(): add(n,('mx',),'mx',x);add(n,('mxs',s),'mxs',x)
    X,n,G=feats(['k']);A,B=cv(dem(X),G,LAM,'commit')
    X,n,G=feats(['k'],extra=ex);A,B=cv(dem(X),G,LAM,'commit+mech');W=dict(zip(n,solve(A,B,G,LAM)))
    print('global mech slope',W[('mx',)]if ('mx',) in W else [v for k,v in W.items() if k==('mx','mx')])
    # generic only simple: is mech alone (no hs/ks) better than souvenir + hero terms?
    l=sorted(((v,k) for k,v in W.items() if k[0]=='mxs'),key=lambda x:-x[0][0]);print(' '.join(f'{k[2]}:{v[0]:.2f}' for v,k in l))
