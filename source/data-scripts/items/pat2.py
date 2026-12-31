import json,math,collections as C
m=json.load(open('x/meta.json'));H=m['heroes'];N=lambda s:s.replace('npc_dota_hero_','').replace('item_','')
ds=['3','4','5','6','7','8']
L=[json.loads(l.rstrip().rstrip(',')) for l in open('live/app/data.json') if l.startswith('{')]
I={x['id']:x for x in L if x['t']=='item'};S={x['id']:x for x in L if x['t']=='souv'};HD={x['id']:x for x in L if x['t']=='hero'}
rate=[x for x in L if x['t']=='rate'][0]['v'];V=[x for x in L if x['t']=='visitors'][0]['v']
base={d:m['difficulties'][d]['wr'] for d in ds}
g=C.Counter();hs=C.defaultdict(float)
for h,b in H.items():
  for d in ds:
    if d in b:g[h]+=b[d]['games'];hs[h]+=b[d]['games']*(b[d]['wr']-base[d])
adj={h:hs[h]/g[h] for h in g}
print('heroes',[(N(h),round(100*v,1)) for h,v in sorted(adj.items(),key=lambda x:-x[1])])
P=C.defaultdict(lambda:[0,0.])
for h,b in H.items():
  for d in ds:
    if d not in b:continue
    for t in b[d]['teammates']:
      if t['n']>=25:
        k=tuple(sorted((h,t['hero'])));e=base[d]+adj[h]+adj[t['hero']]
        P[k][0]+=t['n']/2;P[k][1]+=t['n']/2*(t['wr']-e)
r=sorted(((s/n,n,k) for k,(n,s) in P.items() if n>=900),reverse=True)
print('best duos beyond own strength');[print(f'{100*a:+.1f} {n:.0f}',N(k[0]),N(k[1]),f'sum {100*(a+adj[k[0]]+adj[k[1]]):+.1f}') for a,n,k in r[:10]+r[-6:]]
# early items
E=C.defaultdict(lambda:[0,0.])
for h,b in H.items():
  for d in ds:
    if d not in b:continue
    c=b[d]['checkpoints'].get('4')
    if not c:continue
    for i in c['items']:
      if i['n']>=20:E[N(i['item'])][0]+=i['n'];E[N(i['item'])][1]+=i['n']*(i['wr']-b[d]['wr'])
r=sorted(((s/n,n,k) for k,(n,s) in E.items() if n>=4000),reverse=True)
print('after act1');print([(k,round(100*a,1),n,I.get(k,{}).get('c')) for a,n,k in r[:22]]);print([(k,round(100*a,1),n,I.get(k,{}).get('c')) for a,n,k in r[-18:]])
# souvenirs vs mine
def corr(a):
  x,y=zip(*a);mx=sum(x)/len(x);my=sum(y)/len(y);return sum((p-mx)*(q-my) for p,q in a)/math.sqrt(sum((p-mx)**2 for p in x)*sum((q-my)**2 for q in y)+1e-9)
def two(s):return[int(s[i:i+2]) for i in range(0,len(s),2)]
cs=[];ci=[];big=[]
for h,b in H.items():
  k=N(h);hd=HD.get(k)
  if not hd:print('no',k);continue
  its=list(dict.fromkeys(hd['it']+[x for x in [y for y in L if y['t']=='more'][0]['v'].get(k,[])]+hd['an']+list(hd['si'])))
  R=dict(zip(its,two(rate[k][0])));sv=list(hd['ss']) if isinstance(hd['ss'],dict) else []
  A=C.defaultdict(lambda:[0,0.]);B=C.defaultdict(lambda:[0,0.])
  for d in ds:
    if d not in b:continue
    for s in b[d]['souvenirs']:
      A[s['souvenir']][0]+=s['n'];A[s['souvenir']][1]+=s['n']*(s['wr']-b[d]['wr'])
    for s in b[d]['items']:
      B[N(s['item'])][0]+=s['n'];B[N(s['item'])][1]+=s['n']*(s['wr']-b[d]['wr'])
  allA=b.get('all',{}).get('souvenirs',[])
  a=[(R[i],s/n) for i,(n,s) in B.items() if i in R and n>=150]
  if len(a)>8:ci.append(corr(a))
  if k=='legion_commander':
    print('LC souv',sorted([(round(100*s/n,1),n,i) for i,(n,s) in A.items() if n>300],reverse=True)[:40]);print('LC ss',hd['ss'] if len(str(hd['ss']))<1500 else str(hd['ss'])[:600], len(rate[k][1])//2)
    print('LC items',sorted([(round(100*s/n,1),n,i,R.get(i)) for i,(n,s) in B.items() if n>300],reverse=True)[:45])
print('item corr',sorted(round(x,2) for x in ci),sum(ci)/len(ci))
# antiques in the shop
of=C.Counter()
for h,b in H.items():
  an=set(HD[N(h)]['an']) if N(h) in HD else set()
  for x in b.get('all',{}).get('shop',[]):of['an' if N(x['item']) in an else 'other']+=x['offered']
print(of)
print('visitors mine');[print(v['n'],v.get('pick'),'|',v.get('o'),'|',v.get('why')) for v in V]
