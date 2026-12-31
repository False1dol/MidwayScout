import re
exec(open('/tmp/work/pat2.py').read().split("print('best duos")[0].replace("print(","(lambda *a:None)("))
import numpy as np
B=json.load(open('/tmp/work/bare.json'))
K=sorted({k for x in B.values() for k in x['b']['g']}|{k for x in B.values() for k in x['b']['w']})
rows=[(N(a),N(b),n,100*s/n) for (a,b),(n,s) in P.items() if n>=100]
tot=sum(r[2] for r in rows);mu=sum(r[2]*r[3] for r in rows)/tot
se=[1.96*math.sqrt(2200/r[2]) for r in rows]
print(len(rows),'mean',mu,'sd',math.sqrt(sum(r[2]*(r[3]-mu)**2 for r in rows)/tot),'noise sd',math.sqrt(sum(2200 for r in rows)/tot))
F={}
g=lambda h,k:B[h]['b']['g'].get(k,0);w=lambda h,k:B[h]['b']['w'].get(k,0)
F['bothmelee']=lambda a,b:B[a]['atk']==B[b]['atk']=='melee'
F['bothranged']=lambda a,b:B[a]['atk']==B[b]['atk']=='ranged'
F['bothmagic']=lambda a,b:B[a]['dt']==B[b]['dt']=='m'
F['bothphys']=lambda a,b:B[a]['dt']==B[b]['dt']=='p'
for k in ['group','debuff','heal','ally','tank','multi','kill','armor','port','illu']:
  F['need-give '+k]=lambda a,b,k=k:g(a,k)*w(b,k)+g(b,k)*w(a,k)
  F['both '+k]=lambda a,b,k=k:min(g(a,k),g(b,k))
F['heal x tank']=lambda a,b:g(a,'heal')*g(b,'tank')+g(b,'heal')*g(a,'tank')
F['heal x phys']=lambda a,b:g(a,'heal')*(B[b]['dt']=='p')+g(b,'heal')*(B[a]['dt']=='p')
F['group x multi']=lambda a,b:g(a,'group')*g(b,'multi')+g(b,'group')*g(a,'multi')
F['ally x phys']=lambda a,b:g(a,'ally')*(B[b]['dt']=='p')+g(b,'ally')*(B[a]['dt']=='p')
F['tank x ranged']=lambda a,b:g(a,'tank')*(B[b]['atk']=='ranged')+g(b,'tank')*(B[a]['atk']=='ranged')
W=np.array([r[2] for r in rows],float);Y=np.array([r[3] for r in rows]);
for n,f in F.items():
  X=np.array([float(f(r[0],r[1])) for r in rows])
  mx=(W*X).sum()/W.sum();v=(W*(X-mx)**2).sum()
  if v<=0:continue
  b=(W*(X-mx)*(Y-mu)).sum()/v;sd=math.sqrt((W*(X-mx)**2).sum()/W.sum());res=Y-mu-b*(X-mx);t=b/math.sqrt((W**2*(X-mx)**2*res**2).sum()/v**2)
  print(f'{n:18} per sd {b*sd:+.2f}  t {t:+.1f}')
import pickle;pickle.dump((rows,{N(k):v for k,v in adj.items()},mu),open('/tmp/work/pairs.pkl','wb'))
