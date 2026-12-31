exec(open('base.py').read())
import itertools
rng=np.random.RandomState(3);half=rng.randint(0,2,len(g))
rows_=[];out={}
for h in hs:
    q=[p for p in P if p['h']==h];r=np.array([p['r'] for p in q]);r=r-r.mean();sd=r.std();top=r>=np.quantile(r,.9);hf=np.array([half[p['m']] for p in q])
    F=collections.defaultdict(list)
    def nmk(i): return H[h]['ab'][i]['n']
    thr={i:max(3,int(np.quantile([p['sk'][i] for p in q],.75))) for i in range(len(H[h]['ab']))}
    for n,p in enumerate(q):
        f=[('s',s) for s in p['s']]+[('i',i) for i in p['it']&fin]+[('k',i) for i in thr if p['sk'][i]>=thr[i]]+[('v',s) for s in p['s'] if p['sv'][s]>=4]
        p['f']=f
        for x in f:F[(x,)].append(n)
        for a,b in itertools.combinations(sorted(f),2):
            if a[0]=='i' and b[0]=='i' : F[(a,b)].append(n)
            elif not(a[0] in 'sv' and b[0] in 'sv' and a[1]==b[1]): F[(a,b)].append(n)
        ns=[x for x in f if x[0] in 'sk']
        for a,b in itertools.combinations(sorted(ns),2):
            for i in f:
                if i[0]=='i':F[(a,b,i)].append(n)
    for k,ix in F.items():
        if len(ix)<8: continue
        ix=np.array(ix);m=r[ix].mean();t=m/(sd/np.sqrt(len(ix)));A=ix[hf[ix]==0];B=ix[hf[ix]==1]
        rows_.append(dict(h=h,k=k,n=len(ix),m=m,sh=r[ix].sum()/(len(ix)+15),t=t,top=top[ix].mean(),a=r[A].mean() if len(A) else 0,b=r[B].mean() if len(B) else 0,na=len(A),nb=len(B)))
    out[h]=thr
def nice(h,x): return (S[x[1]]['n'] if x[0] in 'sv' else I[x[1]]['n'] if x[0]=='i' else H[h]['ab'][x[1]]['n']+f'>={out[h][x[1]]}')+('^4' if x[0]=='v' else '')
if __name__=='__main__':
    # honest shrink: pick on half A by shrunk score, look at half B
    for L in(1,2,3):
        w=[z for z in rows_ if len(z['k'])==L and z['na']>=5 and z['nb']>=5]
        by=collections.defaultdict(list)
        for z in w: by[z['h']].append(z)
        aa=[];bb=[]
        for h,l in by.items():
            for z in sorted(l,key=lambda z:-z['a']*z['na']/(z['na']+10))[:4]: aa.append(z['a']);bb.append(z['b'])
        print('len',L,'candidates',len(w),'picked on A',round(np.mean(aa),3),'seen on B',round(np.mean(bb),3),'share positive',np.mean(np.array(bb)>0).round(2))
    for h in hs:
        l=[z for z in rows_ if z['h']==h]
        print('==',h,len([p for p in P if p['h']==h]))
        for L,c in((1,7),(2,8),(3,5)):
            for z in sorted([z for z in l if len(z['k'])==L and min(z['a'],z['b'])>0],key=lambda z:-z['sh'])[:c]:
                print('  ',L,' + '.join(nice(h,x) for x in z['k']),f"n{z['n']} +{100*(np.exp(z['m'])-1):.0f}% sh{100*(np.exp(z['sh'])-1):.0f}% t{z['t']:.1f} top10 {z['top']*100:.0f}% halves {z['a']:.2f}/{z['b']:.2f}")
