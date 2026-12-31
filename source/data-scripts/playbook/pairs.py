from sheet import *
half=np.random.RandomState(1).randint(0,2,10**5);mi={m:k for k,m in enumerate(sorted({p['m'] for p in P}))}
F=collections.defaultdict(list)
for n,p in enumerate(P):
    for a,b in itertools.combinations(sorted(p['s']),2): F[a,b].append(n)
R=[]
for k,v in F.items():
    if len(v)<12: continue
    v=np.array(v);hf=np.array([half[P[n]['m']] for n in v]);x=e[v];R.append((x.sum()/(len(v)+12),k,len(v),x.mean()/(e.std()/len(v)**.5),x[hf==0].mean() if (hf==0).any() else 0,x[hf==1].mean() if (hf==1).any() else 0,rr[v].mean()))
R.sort(reverse=True);print(len(R),'pairs; t>2:',sum(r[3]>2 for r in R),'expected',.023*len(R),'corr halves',np.corrcoef([r[4] for r in R],[r[5] for r in R])[0,1])
A=[r for r in R if r[2]>=24];q=sorted(A,key=lambda r:-r[4])[:40];print('top40 by half A in half B',np.mean([r[5] for r in q]),'all',np.mean([r[5] for r in A]))
for r in R[:70]: print(f"{r[1][0]} + {r[1][1]} n{r[2]} syn {pc(r[0])} t{r[3]:.1f} total {pc(r[6])} halves {pc(r[4])}/{pc(r[5])}")
print('LOW');
for r in R[-15:]: print(f"{r[1][0]} + {r[1][1]} n{r[2]} syn {pc(r[0])} t{r[3]:.1f} total {pc(r[6])}")
print('number of souvenirs vs damage raw', [(k,sum(len(p['s'])==k for p in P),round(float(np.median([p['md'] for p in P if len(p['s'])==k])))) for k in range(1,6)])
