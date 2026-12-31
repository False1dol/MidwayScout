exec(open('syn2.py').read().split("lB=np.full")[0]);lB=np.full(B.shape[1],8.)
T=json.load(open('sty.json'))
ak=sorted({a for p in P for a in p['a']});ai={a:i for i,a in enumerate(ak)};AA=np.zeros((len(P),len(ak)),np.float32)
G=[]
for n,p in enumerate(P):
    h=p['h'];t=T[h];nm=[a['n'] for a in H[h]['ab']];link={nm.index(x) for s in p['s'] for x in (S[s].get('ab') or []) if x in nm}
    ls=lo=os_=0
    for a,c in p['a'].items():
        AA[n,ai[a]]=c;q=code(h,a)
        if q and q[0]=='a':
            j=int(q.split('.')[1]);y=t['a'][j] or 0
            if j in link: ls+=c*y
            else: os_+=c*y
    si_=sum(t['s'].get(s) or 0 for s in p['s']);it_=sum((t['i'].get(i) or 0) for i in p['it']&fin)
    G.append([Q[n,8],ls*it_/10,os_*it_/10,si_*it_])
G=np.array(G,float)
def run(cols,extra=None):
    Z=np.c_[Q[:,[0,1]],G[:,cols]];lam=np.r_[np.full(Z.shape[1],1.),lB,np.full(len(ak),20.)];X=np.c_[Z,B,AA]
    b,s,_=fit(dem(X),Y,lam);print(cols,[(round(100*x,2),round(100*e,2)) for x,e in zip(b[2:2+len(cols)],s[2:])],'cv',round(cv(X,lam)[0],4))
run([]);run([0]);run([0,1]);run([0,1,2,3])
print('it style sum pct',np.percentile([sum((T[p['h']]['i'].get(i) or 0) for i in p['it']&fin) for p in P],[10,50,90]))
# per souvenir and skill: how much an augment on that skill adds on top, pulled towards the middle
pr={};R=[]
for n,p in enumerate(P):
    h=p['h'];nm=[a['n'] for a in H[h]['ab']]
    cn=collections.Counter()
    for a,c in p['a'].items():
        q=code(h,a)
        if q and q[0]=='a': cn[int(q.split('.')[1])]+=c
    for s in p['s']:
        for x in S[s].get('ab') or []:
            if x in nm: R.append((n,pr.setdefault((s,nm.index(x),h),len(pr)),cn[nm.index(x)]))
W=np.zeros((len(P),len(pr)))
for n,j,c in R:W[n,j]=c
X=np.c_[Q[:,[0,1]],W.sum(1),W,B,AA];lam=np.r_[1.,1.,1.,np.full(len(pr),1200.),lB,np.full(len(ak),20.)];b,s,_=fit(dem(X),Y,lam);print('pair cv',round(cv(X,lam)[0],4),'middle',100*b[2])
cnt=(W>0).sum(0);o=sorted([(round(100*(b[2]+b[3+j]),1),round(100*s[3+j],1),int(cnt[j]),k[2],k[0],H[k[2]]['ab'][k[1]]['n']) for k,j in pr.items()],reverse=True)
print(len(o));print('\n'.join(map(str,o[:12]+o[-12:])));print('KUNKKA',[x for x in o if x[3]=='kunkka'])
import pickle;pickle.dump({(k[2],k[0],k[1]):(b[2]+b[3+j],int(cnt[j])) for k,j in pr.items()},open('link.pkl','wb'))
