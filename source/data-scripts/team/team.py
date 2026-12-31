from ds import *
FR={h for h in H if H[h]['atk']=='melee' and H[h]['attr']=='str'}
ML={h for h in H if H[h]['atk']=='melee'}
HEALH={'dazzle','oracle','largo','dawnbreaker','legion_commander','keeper_of_the_light'}
AURA={'vladmir','ristuls_devotion'};OWN={'satanic','lifesteal','mask_of_madness','dc_paladin_sword','vampire_fangs','slippers_of_the_abyss'}
SPL={'bloodstone','voodoo_mask','dc_paladin_sword','vampire_fangs'}
TI=['vladmir','ristuls_devotion','guardian_greaves','pipe','crimson_guard','assault','wand_of_the_brine','dc_boots_of_bearing','bloodstone','shivas_guard','solar_crest','glimmer_cape','dc_vermillion_robe','dc_arcanists_armor','watchers_gaze','veil_of_discord','devastator','mekansm']
P=[]
for m,r in enumerate(g):
    hs=[hid(p['h']) for p in r['p']];its=[{iid(i) for i in p['i']}-{None} for p in r['p']];dd=[p['d'] for p in r['p']]
    for j,p in enumerate(r['p']):
        mi=[its[k] for k in range(4) if k!=j]
        P.append(dict(m=m,h=hs[j],mates=hs[:j]+hs[j+1:],it=its[j],mit=mi,d=p['d'],od=sum(dd)-p['d'],md=p['md'],bd=max(p['bd'] or 0,1),hh=p.get('hh') or 0,diff=r['diff'],t=r['t'],dur=r['dur'],cost=sum(I[i].get('c') or 0 for i in its[j]),mcost=sum(I[i].get('c') or 0 for s in mi for i in s)))
M=np.array([p['m'] for p in P])
def ols(X,y,M):
    XtX=np.linalg.pinv(X.T@X);b=XtX@X.T@y;e=y-X@b
    u=np.zeros((M.max()+1,X.shape[1]));np.add.at(u,M,X*e[:,None]);V=XtX@(u.T@u)@XtX;return b,np.sqrt(np.diag(V))
def base(Q,hero=True):
    c=[np.ones(len(Q))]
    if hero: c+=[np.array([p['h']==h for p in Q],float) for h in list(H)[1:]]
    c+=[np.array([min(p['diff'],6)==k for p in Q],float) for k in range(2,7)]
    c+=[np.array([np.log(max(p['diff'],6)/6) for p in Q]),np.array([p['cost']/1e4 for p in Q]),np.array([p['mcost']/3e4 for p in Q])]
    t=np.array([p['t'] for p in Q],float);c+=[(t-t.mean())/t.std()];return c
def run(Q,feats,hero=True):
    X=np.column_stack(base(Q,hero)+[np.array([f(p) for p in Q],float) for f in feats.values()]);X=X[:,:];mm=np.unique([p['m'] for p in Q],return_inverse=True)[1]
    k=len(feats);out={}
    for nm,y in(('deaths',np.array([p['d'] for p in Q],float)),('dmg%',100*np.log([p['md'] for p in Q])),('boss%',100*np.log([p['bd'] for p in Q]))):
        b,s=ols(X,y,mm);out[nm]=(b[-k:],s[-k:])
    print('n',len(Q),'mean deaths',np.mean([p['d'] for p in Q]).round(2))
    for i,f in enumerate(feats): print(f'  {f:26s}',f'{X[:,-k+i].mean():.2f}',' '.join(f'{nm} {b[i]:+6.2f}±{s[i]:.2f}' for nm,(b,s) in out.items()))
