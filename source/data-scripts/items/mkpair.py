import re,json,math
src=open('/tmp/work/reg.py').read().split("print(len(rows)")[0]
exec(src)
rowsd={tuple(sorted((r[0],r[1]))):r for r in rows}
hs=sorted(B);g=lambda h,k:B[h]['b']['g'].get(k,0);w=lambda h,k:B[h]['b']['w'].get(k,0);ph=lambda h:B[h]['dt']=='p';rg=lambda h:B[h]['atk']=='ranged'
def f(a,b):return[1,rg(a)and rg(b),g(a,'heal')*ph(b)+g(b,'heal')*ph(a),g(a,'ally')*ph(b)+g(b,'ally')*ph(a),g(a,'tank')*rg(b)+g(b,'tank')*rg(a),min(g(a,'debuff'),g(b,'debuff')),min(g(a,'armor'),g(b,'armor'))]
X=np.array([[float(z) for z in f(r[0],r[1])] for r in rows]);W=np.array([r[2] for r in rows],float);Y=np.array([r[3]-mu for r in rows])
A=(X.T*W)@X+np.eye(X.shape[1])*W.sum()*.002;beta=np.linalg.solve(A,(X.T*W)@Y);pred=X@beta
rv=(W*(Y-pred)**2).sum()/W.sum();noise=2200*len(rows)/W.sum();tau=max(.1,rv-noise);K=2200/tau
print('beta',beta.round(2),'R2',1-rv/((W*Y**2).sum()/W.sum()),'tau2',tau,'K',K)
s='';out={}
for i,a in enumerate(hs):
  for b in hs[i+1:]:
    p=float(np.array(f(a,b),float)@beta);r=rowsd.get((a,b));n=r[2] if r else 0;v=(p*K+(r[3]-mu)*n)/(K+n) if r else p
    out[a,b]=v;s+=chr(109+max(-60,min(13,round(v*5))))
o=sorted(out.items(),key=lambda x:-x[1]);print(o[:12]);print(o[-8:])
st_={N(k):round(100*v,1) for k,v in adj.items()}
L_=open('/tmp/work/live/app/data.json',encoding='utf-8',newline='').read().rstrip().split('\n')
L_=[l for l in L_ if not l.startswith('{"t":"pair"')]
if not L_[-2].endswith(','):L_[-2]+=','
L_[-1:]=[json.dumps({'t':'pair','v':{'h':hs,'p':s,'s':[st_[h] for h in hs]}},separators=(',',':')),']']
open('/tmp/work/live/app/data.json','w',encoding='utf-8',newline='').write('\n'.join(L_)+'\n');json.loads('\n'.join(L_));print(s[:100],set(s))
