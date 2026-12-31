exec(open('so2.py').read().split("print({k:(I['greater_crit']")[0])
B=json.load(open('/tmp/work/bsitem.json'));aff=json.load(open('/tmp/ref2/umidsodikov_midway-of-madness-plus/data/affixes.json'));
T={}
for a in aff:
    if a['target_hero']: T[a['id'].replace('item_dark_carnival_affix_','')]=(a['target_hero'].replace('npc_dota_hero_',''),a['target_name_en'])
dl=[x for x in D if x['t']=='dmg'][0];dl=dl.get('v',dl);
def let(h,n):
    ab=H[h]['ab'];y=dl['y'][h]
    for i,a in enumerate(ab):
        if a['n']==n: return y[i]
    return None
idh=lambda p:ids['heroes'][str(p['h'])] if 'heroes' in ids else None
print(list(ids)[:5],str(ids.get('heroes'))[:100])
lean=[];name=[]
for r,p in P:
    h=ids['heroes'][str(p['h'])];h=h.replace('npc_dota_hero_','') if isinstance(h,str) else h.get('id','').replace('npc_dota_hero_','');name.append(h);b=B.get(h,{});q=[0,0,0]
    for k in p['i']:
        v=b.get(k.replace('item_',''));
        if v and I.get(k.replace('item_',''),{}).get('p'): q=[a+c for a,c in zip(q,v)]
    lean.append((q[1]-q[0])/max(.5,sum(q)))
lean=np.array(lean);name=np.array(name)
med={h:lean[name==h].mean() for h in set(name)}
for h in ['lina','muerta','windrunner','void_spirit','snapfire','kunkka','mirana','sniper','hoodwink']:
    ix=np.where(name==h)[0];l=lean[ix];lo,hi=np.quantile(l,[.33,.67]);print(h,len(ix),'lean',round(lo,2),round(hi,2))
    c=[collections.Counter(),collections.Counter()];n=[0,0]
    for i in ix:
        g=0 if lean[i]<=lo else 1 if lean[i]>=hi else None
        if g is None: continue
        for k,v in P[i][1]['a'].items():
            if k in T and T[k][0]==h: c[g][T[k][1]]+=v;n[g]+=v
    for ab in sorted(set(c[0])|set(c[1])): print('   ',ab,let(h,ab),'phys build %.1f%%  magic build %.1f%%'%(100*c[0][ab]/n[0],100*c[1][ab]/n[1]))
# pooled: number of augments per letter group and its interaction with the lean
N=[];F=[]
cn={'phys':np.zeros(len(P)),'mag':np.zeros(len(P)),'att':np.zeros(len(P))}
for i,(r,p) in enumerate(P):
    for k,v in p['a'].items():
        if k in T and T[k][0]==name[i]:
            x=let(name[i],T[k][1]);g={'p':'phys','m':'mag','u':'mag','a':'att'}.get(x)
            if g: cn[g][i]+=v
L=np.array([lean[i]-med[name[i]] for i in range(len(P))])
F=[L]+[cn[g] for g in cn]+[cn[g]*L for g in cn];N=['lean to magic']+list(cn)+[g+' x lean' for g in cn]
fit(np.array(F).T,N) if 0 else None
def fit(F,names):
    A=np.hstack([X,F]);R=A.T@A+np.eye(A.shape[1])*3;b=np.linalg.solve(R,A.T@y);e=y-A@b;s2=(e@e)/len(y);se=np.sqrt(np.diag(np.linalg.inv(R))*s2)
    for i,n in enumerate(names): j=X.shape[1]+i;print(f'{n:44s} {100*b[j]:6.1f}% +-{100*se[j]:4.1f}  n={int((F[:,i]!=0).sum())}')
    return b
fit(np.array(F).T,N)
# amp: by how many other augments share its item, and rank unknown
F=[];N=[]
for m in range(1,8):
    F.append([sum(1 for a in p['i'].values() if 'support_all' in a and (len(a)-1)==m-1 or ('support_all' in a and m==7 and len(a)>7)) for r,p in P]);N.append(f'amp with {m-1} others')
F.append([sum(len(a) for a in p['i'].values()) for r,p in P]);N.append('augments in all')
fit(np.array(F,float).T,N)
