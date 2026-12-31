import json,math,collections as C
m=json.load(open('x/meta.json'));H=m['heroes'];N=lambda s:s.replace('npc_dota_hero_','').replace('item_','')
print('all',m['difficulties'].get('all'))
for d in '123456':print(d,m['difficulties'][d])
ds=['3','4','5','6','7','8']
# visitors: choice vs the other choices with the same visitor, same hero+difficulty
T=C.defaultdict(lambda:[0,0,0])
for h,b in H.items():
  for d in ds:
    if d not in b:continue
    for n,o in b[d]['dialogs'].items():
      o=[x for x in o if x['picked']>=1];tot=sum(x['picked'] for x in o)
      if tot<30:continue
      avg=sum(x['picked']*x['wr'] for x in o)/tot
      for x in o:
        v=x['picked'];T[n,x['option']][0]+=v;T[n,x['option']][1]+=v*(x['wr']-avg);T[n,x['option']][2]+=v*avg
for (n,o),(k,s,a) in sorted(T.items()):
  if k>400:
    if n in('DoorPrize',):continue
    print(f'{n:15}{o:45}{k:7} {100*s/k:+.1f} ±{196*math.sqrt(.2/k):.1f}  base {100*a/k:.0f}')
