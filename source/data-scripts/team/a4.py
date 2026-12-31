from team import *
T=dict(dawnbreaker=136,marci=129,legion_commander=129,mars=121,axe=120,arc_warden=117,troll_warlord=106,kez=105,dazzle=102,ursa=101,kunkka=91,void_spirit=90,spirit_breaker=89,shredder=84,snapfire=84,largo=81,techies=75,gyrocopter=72,dark_seer=71,venomancer=69,windrunner=66,oracle=64,mirana=63,keeper_of_the_light=60,lina=60,sniper=59,invoker=57,bex=56,crystal_maiden=56,muerta=55,hoodwink=47)
AC={'muerta','sniper','troll_warlord','gyrocopter','windrunner','hoodwink','mirana'}
def itemfit(Q,mn):
    own=sorted(i for i in {i for p in Q for i in p['it']} if I[i].get('p') and sum(i in p['it'] for p in Q)>=mn)
    X=np.hstack([np.column_stack(base(Q,len({p['h'] for p in Q})>1)),np.array([[i in p['it'] for i in own] for p in Q],float)])
    Y=np.array([[p['d'],100*np.log(p['md'])] for p in Q],float);k=X.shape[1]-len(own);L=np.diag([1e-3]*k+[25]*len(own));A=np.linalg.inv(X.T@X+L);b=A@X.T@Y;s=(Y-X@b).std(0);se=np.sqrt(np.diag(A))[k:]
    return [(i,sum(i in p['it'] for p in Q),b[k+j,0],se[j]*s[0],b[k+j,1],se[j]*s[1]) for j,i in enumerate(own)]
for n,Q,mn in(('attackers',[p for p in P if p['h'] in AC],60),('muerta',[p for p in P if p['h']=='muerta'],25)):
    print(n);
    for r in sorted(itemfit(Q,mn),key=lambda r:r[2]): print('  %-24s n%5d deaths %+.2f±%.2f dmg %+.0f±%.0f'%r)
soft=lambda p:max(T[x] for x in p['mates'])<110
D4={'dc_trident','treads_of_ermacor','dc_arcanists_armor','dc_trickster_cloak','kaya_and_sange','sange_and_yasha','consecrated_wraps','black_king_bar','hurricane_pike','dc_vermillion_robe','satanic','butterfly','skadi'}
print('own tough items by soft/firm team');RA=[p for p in P if p['h'] in AC]
F={}
for i in sorted(D4): F[i+' firm']=lambda p,i=i:i in p['it'] and not soft(p);F[i+' soft']=lambda p,i=i:i in p['it'] and soft(p)
run(RA,F)
