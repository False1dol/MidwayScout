import json,collections,sys,math
import numpy as np
exec(open('so.py').read().split('# 2. hosts')[0].replace('print(','(lambda *a:None)('))
exec(open('so.py').read().split('b=json.load')[0].split("exec(open('load.py').read())")[1])
ids=json.load(open('/tmp/ref2/umidsodikov_midway-of-madness-plus/data/dota_ids.json'))
print(str(ids)[:150])
P=[]
for r in rows.values():
    for p in r['p']:
        if p.get('md') and p.get('i'): P.append((r,p))
print(len(P))
amp=collections.Counter()
for r,p in P:
    for k in p['a']:
        if 'support' in k or 'amp' in k: amp[k]+=1
print(amp.most_common(12))
hk=[p['h'] for r,p in P];uh=sorted(set(hk));df=[r['diff'] for r,p in P];ud=sorted(set(df))
def base():
    X=np.zeros((len(P),len(uh)+len(ud)+4));
    for i,(r,p) in enumerate(P):
        X[i,uh.index(p['h'])]=1;X[i,len(uh)+ud.index(r['diff'])]=1
        its={k.replace('item_',''):a for k,a in p['i'].items()}
        X[i,-4]=math.log(max(600,r['dur']));X[i,-3]=sum(I.get(k,{}).get('c',0) or 0 for k in its)/10000;X[i,-2]=sum(p['a'].values())/10
        X[i,-1]=sum(1 for k in its if I.get(k,{}).get('p'))/6
    return X
X=base();y=np.array([math.log(p['md']) for r,p in P]);
def fit(F,names):
    A=np.hstack([X,F]);R=A.T@A+np.eye(A.shape[1])*3;b=np.linalg.solve(R,A.T@y);e=y-A@b;s2=(e@e)/len(y);se=np.sqrt(np.diag(np.linalg.inv(R))*s2)
    for i,n in enumerate(names): j=X.shape[1]+i;print(f'{n:44s} {100*b[j]:6.1f}% +-{100*se[j]:4.1f}  n={int((F[:,i]!=0).sum())}')
    return b
print({k:(I['greater_crit'][k] if k!='g' else 0) for k in list(I['greater_crit'])[:8]})
fe=[];N=[]
def f(name,fn): N.append(name);fe.append([fn(r,p,{k.replace('item_',''):a for k,a in p['i'].items()}) for r,p in P])
tot=lambda it:sum(socks(k) for k in it if k in I)
f('sockets filled share',lambda r,p,it:sum(len(a) for a in it.values())/max(1,tot(it)))
f('sockets total/10',lambda r,p,it:tot(it)/10)
for h in ['greater_crit','octarine_core','dc_trident','dc_spell_prism','treads_of_ermacor','hydras_breath','watchers_gaze','ultimate_scepter','berserkers_sabatons','mjollnir','satanic','butterfly','dc_ballista','bfury','kaya_and_sange']:
    f(h+' owned',lambda r,p,it,h=h:h in it);f('   +base stats',lambda r,p,it,h=h:min(2,it.get(h,[]).count('item_stat_bonus')))
for h in ['echo_sabre','dc_ballista','wind_waker','satanic','wand_of_the_brine']: f('charge in '+h,lambda r,p,it,h=h:'item_extra_charge' in it.get(h,[]))
for h in ['satanic','berserkers_sabatons','slippers_of_the_abyss','treads_of_ermacor','dc_ballista','dc_havoc_hammer','mjollnir']: f('active in '+h,lambda r,p,it,h=h:'item_active_bonus' in it.get(h,[]))
f('base stats elsewhere',lambda r,p,it:sum(a.count('item_stat_bonus') for a in it.values()))
fit(np.array(fe,float).T,N)
