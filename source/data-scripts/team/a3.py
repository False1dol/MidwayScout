from team import *
dt=collections.defaultdict(list)
for r in g:
    for p in r['p'][1:]:
        if p.get('dt'): dt[hid(p['h'])].append(p['dt'])
T={h:float(np.median(dt[h]))/1e3 for h in H};print({h:round(v) for h,v in sorted(T.items(),key=lambda q:-q[1])})
A=np.mean(list(T.values()))
soak=lambda p:sum(T[x] for x in p['mates'])/100
best=lambda p:max(T[x] for x in p['mates'])/100
TK={'dawnbreaker','legion_commander','axe','mars','marci'}
ls=lambda p:any(s&AURA for s in p['mit']+[p['it']])
heal=lambda p:sum(x in HEALH for x in p['mates'])
RA=[p for p in P if p['h'] not in ML];AC={'muerta','sniper','troll_warlord','gyrocopter','windrunner','hoodwink','mirana'}
AT=[p for p in P if p['h'] in AC]
for n,Q in(('all',P),('ranged',RA),('ranged attackers',AT),('odd',[p for p in RA if p['m']%2]),('even',[p for p in RA if not p['m']%2]),('hard 5+',[p for p in RA if p['diff']>=5])):
    print(n);run(Q,{'soak/100k':soak,'aura mate':lambda p:any(s&AURA for s in p['mit']),'own aura':lambda p:bool(p['it']&AURA),'healers':heal})
    run(Q,{'real tank>=1':lambda p:any(x in TK for x in p['mates']),'other STR melee, no tank':lambda p:not any(x in TK for x in p['mates']) and any(x in FR for x in p['mates']),'SB':lambda p:'spirit_breaker' in p['mates'],'aura mate':lambda p:any(s&AURA for s in p['mit']),'own aura':lambda p:bool(p['it']&AURA),'healers':heal})
print('own LS with/without team aura');
run(AT,{'aura':ls,'LS no aura':lambda p:bool(p['it']&OWN) and not ls(p),'LS with aura':lambda p:bool(p['it']&OWN) and ls(p),'satanic':lambda p:'satanic' in p['it'],'dt':soak})
print('aura x soft front');
run(AT,{'soft front':lambda p:best(p)<1.1,'aura & soft':lambda p:ls(p) and best(p)<1.1,'aura & firm':lambda p:ls(p) and best(p)>=1.1,'healers':heal})
z=collections.Counter()
for r in g: z[sum(bool(({iid(i) for i in p['i']}-{None})&AURA) for p in r['p'])]+=1
print('runs by aura carriers',z)
c=collections.Counter(p['h'] for p in P if p['it']&AURA);t=collections.Counter(p['h'] for p in P);print('who carries',sorted([(round(c[h]/t[h],2),h) for h in H],reverse=True))
for a,b in(({'spirit_breaker','oracle'},''),({'spirit_breaker'},'')):
    q=[p for p in RA if a<=set(p['mates'])];print(a,len(q),np.mean([p['d'] for p in q]).round(2),'aura share',np.mean([ls(p) for p in q]).round(2))
