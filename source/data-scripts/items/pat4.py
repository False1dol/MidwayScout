exec(open('pat2.py').read().split("print('heroes'")[0])
T=C.defaultdict(lambda:[0,0.])
for h,b in H.items():
  x=HD[N(h)];g_={'Zappy':x.get('dt'),'Tubby':x['atk']+x['attr'],'Tonko':x.get('dt'),'Bashy':x['atk']+x['attr'],'LifeBroker':'','EggKeeper':''}
  for d in ds:
    if d not in b:continue
    for n in g_:
      o=[q for q in b[d]['dialogs'].get(n,[]) if q['picked']];t=sum(q['picked'] for q in o)
      if t<30:continue
      a=sum(q['picked']*q['wr'] for q in o)/t
      for q in o:T[n,g_[n],q['option']][0]+=q['picked'];T[n,g_[n],q['option']][1]+=q['picked']*(q['wr']-a)
for k,(n,s) in sorted(T.items(),key=str):print(k,n,round(100*s/n,1))
