# makes the line "safe" of data.json: deaths and damage in 4,886 finished runs. Usage: python3 mk.py  (see NOTES.md)
from a4 import itemfit,AC
from team import *
CL={'a':AC,'s':{h for h in H if h not in ML and h not in AC},'m':ML}
out={'c':{h:c for c,l in CL.items() for h in l},'i':{}}
for c,l in CL.items():
    for i,n,d,sd,y,sy in itemfit([p for p in P if p['h'] in l],100):
        k=.33**2/(.33**2+sd**2)   # little data: pulled towards no effect
        out['i'].setdefault(c,{})[i]=[round(d*k,2),round(y),1 if abs(d)>=2*sd else 0]
B0=np.column_stack(base(P));Z=np.column_stack([[h in p['mates'] for p in P] for h in H]).astype(float);Z-=Z.mean(0)
X=np.hstack([B0,Z,np.array([[any(s&AURA for s in p['mit'])] for p in P],float)]);L=np.diag([1e-3]*B0.shape[1]+[40]*len(H)+[0.])
b=np.linalg.solve(X.T@X+L,X.T@np.array([p['d'] for p in P],float))[B0.shape[1]:]
out['m']={h:round(b[i],2) for i,h in enumerate(H)}
dt=collections.defaultdict(list)
for r in g:
    for p in r['p'][1:]:
        if p.get('dt'): dt[hid(p['h'])].append(p['dt'])
out['k']={h:round(float(np.median(dt[h]))/1e3) for h in H}
out['d']={h:round(float(np.mean([p['d'] for p in P if p['h']==h])),1) for h in H}
out['a']={h:round(100*sum(bool(p['it']&AURA) for p in P if p['h']==h)/sum(p['h']==h for p in P)) for h in H}
s=json.dumps({'t':'safe','v':out},separators=(',',':'));open('safe-line.json','w').write(s+'\n');print(len(s),out['m'],out['d'],b[-1])
t=np.array([sum(out['m'][x] for x in p['mates']) for p in P]);print('team sum pct',np.percentile(t,[5,25,50,75,90,95]).round(2),'SB+oracle+WR',out['m']['spirit_breaker']+out['m']['oracle']+out['m']['windrunner'])
