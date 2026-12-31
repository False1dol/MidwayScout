from a4 import itemfit,AC,T
from team import *
import sys
print('=====')
# run level: team damage and team deaths by number of aura carriers
Rn=[]
for m in range(len(g)):
    q=P[4*m:4*m+4];Rn.append(dict(k=sum(bool(p['it']&AURA) for p in q),y=100*np.log(sum(p['md'] for p in q)),b=100*np.log(sum(p['bd'] for p in q)),d=sum(p['d'] for p in q),dur=q[0]['dur'],q=q))
hs=list(H);X=np.array([[1.]+[h in {p['h'] for p in r['q']} for h in hs]+[min(r['q'][0]['diff'],6)==k for k in range(2,7)]+[np.log(max(r['q'][0]['diff'],6)/6),sum(p['cost'] for p in r['q'])/1e5,(r['q'][0]['t']-1.766e9)/1e6]+[r['k']==1,r['k']>=2] for r in Rn],float)
for n in('y','b','d'):
    b,s=ols(X,np.array([r[n] for r in Rn],float),np.arange(len(Rn)));print('run',n,'1 carrier %+.2f±%.2f  2+ %+.2f±%.2f'%(b[-2],s[-2],b[-1],s[-1]))
b,s=ols(X,np.array([100*np.log(r['dur']) for r in Rn]),np.arange(len(Rn)));print('duration %',b[-2:],s[-2:])
# me, ranged attacker, buying it myself when no ally does vs nobody has it
Q=[p for p in P if p['h'] in AC and not any(x&AURA for x in p['mit'])]
print('attackers, no ally has it');run(Q,{'I carry':lambda p:bool(p['it']&AURA)})
Q=[p for p in P if p['h'] not in ML and not any(x&AURA for x in p['mit'])]
print('ranged, no ally has it');run(Q,{'I carry':lambda p:bool(p['it']&AURA)})
# by hero: gain from an ally's aura
print('gain by hero')
for h in H:
    q=[p for p in P if p['h']==h];X2=np.column_stack(base(q,False)+[np.array([any(x&AURA for x in p['mit']) for p in q],float)]);X2=X2[:,X2.std(0)>0] if 0 else X2
    y=100*np.log([p['md'] for p in q]);b,s=ols(X2,y,np.arange(len(q)));b2,s2=ols(X2,np.array([p['d'] for p in q],float),np.arange(len(q)));print(f'  {h} {b[-1]:+.0f}±{s[-1]:.0f} deaths {b2[-1]:+.1f}±{s2[-1]:.1f}',end=';')
print()
# split half reliability of item death effects by class
CL={'phys ranged':AC,'spell ranged':{h for h in H if h not in ML and h not in AC},'melee':ML}
for n,c in CL.items():
    q=[p for p in P if p['h'] in c];a={r[0]:r for r in itemfit([p for p in q if p['m']%2],60)};b={r[0]:r for r in itemfit([p for p in q if not p['m']%2],60)};k=[i for i in a if i in b]
    print(n,len(q),'items',len(k),'split-half r deaths',np.corrcoef([a[i][2] for i in k],[b[i][2] for i in k])[0,1].round(2),'dmg',np.corrcoef([a[i][4] for i in k],[b[i][4] for i in k])[0,1].round(2))
    f=itemfit(q,100);print('  fewer',[(r[0],round(r[2],2),round(r[4])) for r in sorted(f,key=lambda r:r[2])[:14]]);print('  more',[(r[0],round(r[2],2),round(r[4])) for r in sorted(f,key=lambda r:-r[2])[:14]])
# early vs late confounding: gold in items already controlled. deaths per minute alternative
