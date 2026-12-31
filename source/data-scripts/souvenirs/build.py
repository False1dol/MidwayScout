from decide import *
from sheet import itemrank
R=json.load(open('dec.json'));O=json.load(open('old.json'));TX=dict(l.rstrip('\n').split('|',1) for l in open('reviews.txt'))
OV={'berserkers_blood':['moon_shard','treads_of_ermacor','assault','satanic'],'jaw_of_the_vile':['bfury','hydras_breath','greater_crit','satanic'],'kraken_shell':['assault','shivas_guard','crimson_guard'],'supernova':['dc_giants_ring','overwhelming_blink','dc_havoc_hammer'],'old_pebble':['moon_shard','mjollnir','assault'],'tag_team':['mjollnir','moon_shard','greater_crit','butterfly'],'bristleback':['shivas_guard','crimson_guard','dc_arcanists_armor'],'tailwind':['berserkers_sabatons','moon_shard','mjollnir','butterfly'],'oyo_malt_draught':['dc_vermillion_robe','dc_arcanists_armor','crimson_guard'],'fatal_bonds':['dc_timeless_relic','shivas_guard','watchers_gaze'],'legion_standard':['shivas_guard','assault','dc_penta_edged_sword'],'runic_infusion':[],'arcane_bolt':['dc_timeless_relic','wand_of_the_brine','starforge','dc_trident','wind_waker'],
 'blade_dance':['butterfly','skadi','treads_of_ermacor','swift_blink','mjollnir'],'gatling_core':['greater_crit','watchers_gaze','hydras_breath','desolator','dc_ballista']}
fxn=lambda q:round(100*(math.exp(q)-1))
sn=collections.Counter(s for p in P for s in p['s']);s3=collections.Counter(s for p in P for s in p['s'] if p['ra'][s]>=3)
out={'h':{},'s':{}};flat=[];full={}
for s in S:
    r=[i for i,q in itemrank(s) if q[0]>=.018][:5] if s not in OV else OV[s]
    gen=not S[s].get('h')
    out['s'][s]=[' '.join(r),TX[s],round(100*s3[s]/max(1,sn[s]))]
for h,r in R.items():
    ss=list(r['s']);E=np.array([r['s'][s]['e'] for s in ss])@VW;G=np.array([r['s'][s]['g'] for s in ss])
    SEm=np.array([r['s'][s]['se'] for s in ss])@VW;Gm=G@VW
    conf=[]
    for s in ss:
        v=r['s'][s];gen=not S[s].get('h')
        conf.append(2 if v['n']>=40 and v['na']>=8 else 1 if (sn[s]>=150 and s3[s]>=15 and v['n']>=12) or not gen else 0)
    tr=np.array([[.6,.8,1.][c] for c in conf]);Ga=Gm*np.where(Gm>0,tr,1)
    V=E+.5*np.maximum(0,Ga);z=(V-V.mean())/V.std()
    ow=np.array([O[h][s]['w'] for s in ss]);zw=(ow-ow.mean())/ow.std();m=.6*zw+.4*z;m=(m-m.mean())/m.std()
    d=np.clip(53+14*z,4,99);W=np.clip(ow.mean()+ow.std()*m,4,99)
    hh=[]
    for j,s in enumerate(ss):
        v=r['s'][s];ver=2 if Ga[j]>=.12 and Gm[j]>=1.5*SEm[j] else 1 if Ga[j]>=.05 else 0
        g=[fxn(x*(tr[j] if Gm[j]>0 else 1)) for x in G[j]]
        hh.append([s,int(round(W[j])),int(round(d[j])),g[0],g[1],ver,conf[j],' '.join(v['swap']) if ver else '',fxn(v['e'][0]),fxn(v['e'][1])]);flat.append((h,s,ver,conf[j],g))
        full[h,s]=dict(w=W[j],d=d[j],ow=ow[j],od=O[h][s]['d'],n=v['n'],na=v['na'],ver=ver)
    out['h'][h]={'u':' '.join(r['U']),'a':r['top'],'s':{x[0]:x[1:] for x in hh}}
json.dump(out,open('sv.json','w'),separators=(',',':'),ensure_ascii=False);json.dump({f'{a}|{b}':{k:float(x) for k,x in v.items()} for (a,b),v in full.items()},open('full.json','w'))
print(len(open('sv.json').read()),collections.Counter((x[2]) for x in flat),collections.Counter(x[3] for x in flat))
TN=lambda v:'SABCD'[0 if v>=77 else 1 if v>=67 else 2 if v>=55 else 3 if v>=42 else 4]
print('d tiers',collections.Counter(TN(v['d']) for v in full.values()),'w',collections.Counter(TN(v['w']) for v in full.values()),'old d',collections.Counter(TN(v['od']) for v in full.values()),'tier changes d',sum(TN(v['d'])!=TN(v['od']) for v in full.values()),'w',sum(TN(v['w'])!=TN(v['ow']) for v in full.values()))
for h in H:
    l=out['h'][h]['s'];print(h,'D:',' '.join(f'{s}{x[1]}{"*" if x[4]==2 else ""}' for s,x in sorted(l.items(),key=lambda q:-q[1][1])[:6]),'| W:',' '.join(f'{s}{x[0]}' for s,x in sorted(l.items(),key=lambda q:-q[1][0])[:5]))
bs=collections.defaultdict(list)
for h,s,v,c,g in flat: bs[s].append((v,g[0],g[1],h))
print('ALL-IN for',[(s,sum(x[0]==2 for x in l),len(l)) for s,l in bs.items() if sum(x[0]==2 for x in l)>=max(1,.5*len(l))])
