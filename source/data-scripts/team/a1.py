from team import *
F={'front1':lambda p:sum(x in FR for x in p['mates'])==1,'front2':lambda p:sum(x in FR for x in p['mates'])==2,'front3':lambda p:sum(x in FR for x in p['mates'])==3,
'mate aura LS':lambda p:any(s&AURA for s in p['mit']),'own aura':lambda p:bool(p['it']&AURA),'own LS':lambda p:bool(p['it']&OWN),'own bloodstone':lambda p:'bloodstone' in p['it'],
'mate healers':lambda p:sum(x in HEALH for x in p['mates'])}
for i in TI[2:]: F['mate '+i]=lambda p,i=i:any(i in s for s in p['mit'])
print('ALL');run(P,F)
RC=[p for p in P if p['h'] not in ML];print('RANGED');run(RC,F)
print('RANGED attack carries');run([p for p in P if p['h'] in('muerta','sniper','troll_warlord','gyrocopter','windrunner','hoodwink','mirana','lina')],F)
print('MUERTA');run([p for p in P if p['h']=='muerta'],dict(list(F.items())[:8]),False)
q=[p for p in P if p['h']=='muerta']
for k in range(4):
    z=[p for p in q if sum(x in FR for x in p['mates'])==k];print('muerta front',k,len(z),np.mean([p['d'] for p in z]).round(2),int(np.median([p['md'] for p in z])))
for a in(0,1):
  for o in(0,1):
    z=[p for p in q if any(s&AURA for s in p['mit']+[p['it']])==a and bool(p['it']&OWN)==o];print('muerta aura',a,'ownLS',o,len(z),np.mean([p['d'] for p in z]).round(2),int(np.median([p['md'] for p in z])))
print(sum(set(p['mates'])=={'spirit_breaker','oracle','windrunner'} for p in q))
