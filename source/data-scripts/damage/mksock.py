# what the replays say about sockets: which skills get augments in hit builds and in spell builds, and which items carry item augments well
exec(open('so3.py').read().split("med={h:")[0].replace('print(','(lambda *a:None)('))
import re
out={'l':{},'k':{},'b':{},'c':{},'x':{}}
for h in sorted(set(name)):
    ix=np.where(name==h)[0];l=lean[ix];lo,hi=np.quantile(l,[.33,.67]);out['l'][h]=[round(float((lo+hi)/2),2),round(float(max(.12,(hi-lo)/2)),2)]
    c=[collections.Counter(),collections.Counter()];n=[0,0]
    for i in ix:
        g=0 if lean[i]<=lo else 1 if lean[i]>=hi else None
        if g is None: continue
        for k,v in P[i][1]['a'].items():
            if k in T and T[k][0]==h: c[g][T[k][1]]+=v;n[g]+=v
    o=[]
    for a in H[h]['ab']:
        p,m=c[0][a['n']],c[1][a['n']];al=25;t=(p+m)/max(1,sum(n));o.append(int(round(100*math.log(((m+al*t+1)/(n[1]+al))/((p+al*t+1)/(n[0]+al))))))
    out['k'][h]=o
tot=collections.Counter();use={k:collections.Counter() for k in('item_stat_bonus','item_extra_charge','item_active_bonus')}
for r,p in P:
    for k,a in p['i'].items():
        k=k.replace('item_','');tot[k]+=1
        for z in use:
            if z in a: use[z][k]+=1
G={}
for z,kk in(('item_stat_bonus','b'),('item_extra_charge','c'),('item_active_bonus','x')):
    hs=[k for k in I if tot[k]>=60 and use[z][k]>=12];F=[];N=[]
    for k in hs:
        F.append([('item_'+k) in p['i'] for r,p in P]);N.append(0);F.append([z in p['i'].get('item_'+k,[]) for r,p in P]);N.append(1)
    F.append([sum(len(a) for a in p['i'].values()) for r,p in P]);A=np.hstack([X,np.array(F,float).T]);R=A.T@A+np.eye(A.shape[1])*1;iR=np.linalg.inv(R);b=iR@(A.T@y);e=y-A@b;se=np.sqrt(np.diag(iR)*(e@e)/len(y))
    g=np.array([b[X.shape[1]+2*i+1] for i in range(len(hs))]);s=np.array([se[X.shape[1]+2*i+1] for i in range(len(hs))]);w=1/(s*s+.05**2);mu=(g*w).sum()/w.sum();tau2=max(.0004,((g-mu)**2*w).sum()/w.sum()-(s*s*w).sum()/w.sum())
    al=sum(use[z].values())/sum(tot[k] for k in tot if k in I)
    for k,gi,si in zip(hs,g,s): out[kk][k]=[round(100*use[z][k]/tot[k]),round(100*float((gi*tau2+mu*si*si)/(tau2+si*si)))]
    print(kk,'avg use %.3f mean gain %.3f tau %.3f'%(al,mu,tau2**.5));print(sorted(out[kk].items(),key=lambda q:-q[1][1]))
print(out['k']['lina'],out['l']['lina'],out['k']['kunkka'],out['k']['sniper'])
s='{"t":"sock","v":'+json.dumps(out,separators=(',',':'))+'}';print(len(s))
f='/tmp/work/live/app/data.json';L_=[l for l in open(f,encoding='utf-8',newline='').read().rstrip().split('\n') if '"t":"sock"' not in l];assert L_[-1]==']'
if not L_[-2].endswith(','): L_[-2]+=','
else: pass
L_[-2]=L_[-2].rstrip(',')+','
new='\n'.join(L_[:-1])+'\n'+s+'\n]\n';json.loads(new);open(f,'w',encoding='utf-8',newline='').write(new)
