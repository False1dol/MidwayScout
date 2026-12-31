exec(open('rec.py').read())
import sys,json
from multiprocessing import Pool
C={}
for l in """arc_warden s:blastfire_wraith s:flux_repulsor
axe s:raging_rotor s:nishai_totem s:caustic_finale
bex s:bloated_bilesac s:fatal_bonds s:caustic_finale
crystal_maiden s:deploy_turrets s:curiosity s:fatal_bonds a:4
dark_seer s:pocket_mirror s:frostbite_skull s:deploy_turrets
dawnbreaker s:sunward_armor s:nishai_totem
dazzle s:deploy_turrets a:2 s:hexbloom_orchid
gyrocopter s:wingmans_badge s:eldwurms_heart s:napalm_array
hoodwink s:seed_repeater s:conifer_caltrops s:side_gunner
invoker s:gorgons_gem s:solar_mirror s:resounding_gong
keeper_of_the_light s:wizards_staff s:deploy_turrets
kez s:dark_rift_scythe s:blade_dance s:resonant_uchigatana
kunkka s:captains_wheel s:curiosity s:nishai_totem
largo a:5 s:swan_song_score s:nishai_totem s:frostbite_skull
legion_commander s:pyrebrand s:bronze_legion_emblem s:dark_rift_scythe
lina s:dancing_dragon s:brightest_core s:moon_glaive
marci s:dark_rift_scythe s:tempest_wraps
mars s:caustic_finale s:boomstick s:colosseum
mirana s:side_gunner s:eldwurms_heart
muerta s:eldwurms_heart s:caustic_finale s:side_gunner
oracle s:deploy_turrets s:fatespinners_threads s:wheel_of_fortune
shredder s:nishai_totem s:deploy_turrets s:death_ward
snapfire s:spread_shooter s:eldwurms_heart
sniper s:eldwurms_heart s:moon_glaive s:flak_bombs
spirit_breaker s:imperators_regalia s:frenzied_whistle s:caustic_finale
techies s:gorgons_gem s:deploy_turrets s:death_ward
troll_warlord a:1 s:trick_hatchets
ursa s:dark_rift_scythe s:blade_dance s:sharp_shredders
venomancer s:deploy_turrets s:caustic_finale s:spiteblood_gland
void_spirit s:dimensional_blade s:fire_remnant
windrunner s:scattering_prism s:eldwurms_heart""".split('\n'):
    h,*a=l.split();C[h]=a
def one(h):
    q,r=prep(h);t90=np.quantile(r,.9);out=[]
    for a in C[h]:
        Rec.thr=max(4,int(np.quantile([p['sk'][int(a[2:])] for p in q],.75))) if a[0]=='a' else 0
        R=Rec(h,a,q,r);ix=[i for i,p in enumerate(q) if R.has(p)];hi,al=crossfit(h,a,q,r,6)
        nn=collections.Counter(x for i in ix for x in list(q[i]['it']&fin)+q[i]['s']);nl=collections.Counter(l for i in ix for l in q[i]['ln'])
        e=sorted(zip(R.b,R.cols),key=lambda z:-z[0])
        it=[(x,round(100*b,1),nn[x]) for b,(k,x) in e if k=='i' and nn[x]>=max(4,.03*len(ix)) and I[x]['c']>=1900 and b>.01][:9]
        li=[(x,round(100*b/2,1),nl[x]) for b,(k,x) in e if k=='l' and nl[x]>=4 and b>.008][:7]
        sv=[(x,round(100*b,1),nn[x]) for b,(k,x) in e if k=='s' and nn[x]>=4 and b>.02][:4]
        low=[(x,round(100*b,1),nn[x]) for b,(k,x) in e[::-1] if k=='i' and nn[x]>=max(8,.06*len(ix)) and I[x]['c']>=1900 and b<-.02][:3]
        dose=[]
        cnt=(lambda p:p['sv'][a[2:]]) if a[0]=='s' else (lambda p:p['sk'][int(a[2:])])
        bins=((0,2),(2,5),(5,99)) if a[0]=='s' else ((0,3),(3,6),(6,9),(9,99))
        for lo,hi2 in bins:
            z=[r[i] for i,p in enumerate(q) if (a[0]=='a' or R.has(p)) and lo<=cnt(p)<hi2];dose.append((len(z),round(float(100*(np.exp(np.mean(z))-1))) if z else 0))
        best=max((q[i] for i in ix),key=lambda p:p['md'])
        out.append(dict(h=h,a=a,thr=R.thr,n=len(ix),all=al,hi=hi,t=float((r[ix]>=t90).mean()),raw=float(np.mean([r[i] for i in ix])),bp=float(np.mean([q[i]['bd']/q[i]['md'] for i in ix])),dose=dose,it=it,li=li,sv=sv,low=low,best=[best['md'],best['id'],best['d'],sorted(best['it']),best['s'],dict(best['ln'])],med=float(med[h])))
    return out
if __name__=='__main__':
    import os
    with Pool(4) as pool: O=[x for l in pool.map(one,list(C),chunksize=1) for x in l]
    json.dump(O,open('combos.json','w'))
    def ln(h,l):
        z=l.split('.');return f"*{z[2]}" if z[0]=='v' else H[h]['ab'][int(z[1])]['n']+':'+H[h]['ab'][int(z[1])]['g'][int(z[2])]['l'][0][0]
    for o in O:
        print(f"{o['h']} {S[o['a'][2:]]['n'] if o['a'][0]=='s' else H[o['h']]['ab'][int(o['a'][2:])]['n']+'>='+str(o['thr'])} n{o['n']} all{100*(np.exp(o['all'])-1):+.0f}% best build {100*(np.exp(o['hi'])-1):+.0f}% top10 {o['t']*100:.0f}% dose {o['dose']} best {o['best'][0]//1000}k")
        print('   items',' '.join(f'{x}{b:+}({n})' for x,b,n in o['it']),'| LOW',' '.join(f'{x}{b}' for x,b,n in o['low']));print('   augs',', '.join(f'{ln(o["h"],x)}{b:+}({n})' for x,b,n in o['li']),'| souv',' '.join(f'{x}{b:+}({n})' for x,b,n in o['sv']))
