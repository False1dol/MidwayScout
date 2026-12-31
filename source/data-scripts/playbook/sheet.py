import pickle,collections,numpy as np,json,sys,itertools
M=pickle.load(open('m.pkl','rb'));P,col,w,e,rr=M['P'],M['col'],M['w'],M['e'],M['rr']
D=[json.loads(x.strip().rstrip(',')) for x in open('/root/w/MidwayLive/app/data.json') if x.strip().rstrip(',') not in '[]']
S={x['id']:x for x in D if x['t']=='souv'};H={x['id']:x for x in D if x['t']=='hero'};I={x['id']:x for x in D if x['t']=='item'}
g=lambda k:w[col[k]] if k in col else 0.
pc=lambda x:f'{100*(np.exp(x)-1):+.0f}'
by=collections.defaultdict(list)
for n,p in enumerate(P):
    for s in p['s']: by[s].append(n)
def ln(h,l):
    z=l.split('.');return '*'+S[z[1]]['g'][int(z[2])][0][0] if z[0]=='v' and len(z)>2 else l if z[0]=='v' else H[h]['ab'][int(z[1])]['n']+':'+H[h]['ab'][int(z[1])]['g'][int(z[2])]['l'][0][0] if len(z)>2 else H[h]['ab'][int(z[1])]['n']
def heroest(h,s,d=3): return g(('s',s))+g(('hs',h,s))+d/3*(g(('d',s))+g(('hd',h,s)))
def sheet(s):
    ix=np.array(by[s]);gen=not S[s].get('h');dz=np.array([P[n]['sv'][s] for n in ix]);o=[f"## {s} ({S[s]['n']}) {S[s].get('h') or 'GENERAL'} n{len(ix)} mean {pc(rr[ix].mean())}% dose "+' '.join(f"{a}-{b-1}:{(q:=(dz>=a)&(dz<b)).sum()}/{pc(rr[ix][q].mean()) if q.any() else 0}" for a,b in((0,1),(1,2),(2,4),(4,6),(6,99)))+f" boss {np.mean([P[n]['bd']/P[n]['md'] for n in ix]):.2f}"]
    if gen:
        c=collections.Counter(P[n]['h'] for n in ix)
        r=sorted(((heroest(h,s),h,c[h]) for h in H if s in H[h]['so']+H[h]['fx']),reverse=True)
        o.append('  heroes '+' '.join(f"{h}{'*' if s in H[h]['so'] else ''}{pc(v)}({n})" for v,h,n in r[:9])+' | LOW '+' '.join(f'{h}{pc(v)}({n})' for v,h,n in r[-3:]))
    a=collections.defaultdict(list)
    for n in ix:
        for i in P[n]['it']: 
            if I[i].get('p') and I[i]['c']>=1900:a[i].append(n)
    m=rr[ix].mean();me=e[ix].mean()
    T=sorted(((np.sum(rr[v]-m)/(len(v)+15),np.sum(e[v]-me)/(len(v)+15),i,len(v)) for i,v in a.items() if len(v)>=5),reverse=True)
    o.append('  items '+' '.join(f'{i}{pc(x)}/{pc(y)}({n})' for x,y,i,n in T[:9])+' | syn '+' '.join(f'{i}{pc(y)}({n})' for x,y,i,n in sorted(T,key=lambda z:-z[1])[:5])+' | LOW '+' '.join(f'{i}{pc(x)}({n})' for x,y,i,n in T[-3:]))
    if not gen:
        b=collections.defaultdict(list)
        for n in ix:
            for l,k in P[n]['ln'].items():
                b[l].append((n,min(k,5)))
        T=[]
        for l,v in b.items():
            if len(v)<5: continue
            x=np.zeros(len(P));
            for n,k in v:x[n]=k
            z=x[ix]-x[ix].mean();T.append((3*z@(rr[ix]-m)/(z@z+15),l,len(v)))
        T.sort(reverse=True);o.append('  augs(3) '+', '.join(f"{ln(S[s]['h'],l)}{pc(x)}({n})" for x,l,n in T[:7] if l[0] in 'av'))
    q=collections.defaultdict(list)
    for n in ix:
        for t in P[n]['s']:
            if t!=s:q[t].append(n)
    T=sorted(((np.sum(e[v])/(len(v)+12),np.sum(rr[v])/(len(v)+12),t,len(v)) for t,v in q.items() if len(v)>=5),reverse=True)
    o.append('  pairs '+' '.join(f'{t}{pc(x)}/{pc(y)}({n})' for x,y,t,n in T[:7])+' | LOW '+' '.join(f'{t}{pc(x)}({n})' for x,y,t,n in T[-3:]))
    for n in sorted(ix,key=lambda n:-rr[n])[:2 if gen else 1]:
        p=P[n];o.append(f"  best {p['h']} {p['md']/1e6:.2f}M x{np.exp(rr[n]):.1f} d{p['d']} #{p['id']} it {' '.join(sorted(i for i in p['it'] if I[i]['c']>=1900))} | sv {[(t,p['sv'][t]) for t in p['s']]} | "+', '.join(f"{ln(p['h'],l)}x{k}" for l,k in p['ln'].most_common(5) if l[0]=='a'))
    return '\n'.join(o)
if __name__=='__main__':
    gen=[s for s in S if not S[s].get('h')]
    for s in (gen if sys.argv[1]=='g' else sorted([s for s in S if S[s].get('h')],key=lambda s:S[s]['h'])): print(sheet(s))
