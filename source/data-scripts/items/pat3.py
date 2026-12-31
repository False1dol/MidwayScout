import json,math,collections as C
exec(open('pat2.py').read().split("print('heroes'")[0])
E=C.defaultdict(lambda:[0,0.]);HE={}
for h,b in H.items():
  for d in ds:
    c=b.get(d,{}).get('checkpoints',{}).get('4')
    if not c:continue
    for i in c['items']:
      k=N(i['item'])
      if k in I and I[k]['c']>=700:
        v=i['n']*(i['wr']-b[d]['wr']);E[k][0]+=i['n'];E[k][1]+=v
        q=HE.setdefault(N(h),{}).setdefault(k,[0,0.]);q[0]+=i['n'];q[1]+=v
r=[(k,n,100*s/n,I[k]['c']) for k,(n,s) in E.items() if n>=1500]
W=sum(math.sqrt(x[1]) for x in r);mx=sum(math.sqrt(x[1])*x[3] for x in r)/W;my=sum(math.sqrt(x[1])*x[2] for x in r)/W
b1=sum(math.sqrt(x[1])*(x[3]-mx)*(x[2]-my) for x in r)/sum(math.sqrt(x[1])*(x[3]-mx)**2 for x in r)
print('slope per 1000g',1000*b1,'mean',my)
o=sorted(((round(e-my-b1*(c-mx),1),round(e,1),n,c,k) for k,n,e,c in r),reverse=True)
for x in o:print(x, I[x[4]]['n'])
