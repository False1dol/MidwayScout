# Souvenir damage worked out from texts: raw damage a second in a wave for a build. Stats come from the items, base stats from dotaconstants, level 25.
from prep import *
dc={v['name'].replace('npc_dota_hero_',''):v for v in json.load(open('/root/data/dc/heroes.json')).values()}
ab=json.load(open('/root/data/dc/abilities.json'));cdn={}
for k,v in ab.items():
    c=v.get('cd')
    if v.get('dname') and c not in(None,'undefined',''):
        c=float((c[-1] if isinstance(c,list) else c) or 0)
        if c>=2: cdn.setdefault(v['dname'],c)
PAS={'Greater Bash','Side Gunner','Encore',"Admiral's Rum",'Special Delivery'}
def casts(h,cdr):
    n=u=0
    for i,a in enumerate(H[h]['ab']):
        c=cdn.get(a['n'])
        if not c or a['n'] in PAS: continue
        if h=='invoker' and c>30: continue
        r=1/(c*(1-cdr)+2.5);
        if c>=30 and c>=max(cdn.get(x['n'],0) for x in H[h]['ab'])*.55:u=max(u,r)
        n+=r
    if h=='largo': n+=.25
    if h=='spirit_breaker': n=min(n,.3)
    return min(n,.9),u
PAT=[(r'^damage|^bonus damage','dmg'),(r'^attack speed','as'),(r'^strength','str'),(r'^agility','agi'),(r'^intelligence','int'),(r'^all attributes','all'),(r'^selected attribute','sel'),(r'^health$','hp'),(r'^mana$','mana'),(r'^armor','armor'),(r'^mov?e','ms'),(r'^cooldown reduction','cdr'),(r'^spell amplification','amp'),(r'^hp regen','reg'),(r'attack range','range')]
def istat(i):
    o=collections.Counter()
    for s in I[i].get('s') or []:
        n=[float(x) for x in re.findall(r'\d+(?:\.\d+)?',s)];t=re.sub(r'^\+?[\d./%]+\s*','',s.lower())
        if not n: continue
        for q,k in PAT:
            if re.match(q,t):
                v=max(n)
                if k=='ms' and '%' in s: v*=4
                o[k]+=v;break
    return o
IS={i:istat(i) for i in I}
EXTRA={'greater_crit':1.375,'lesser_crit':1.18,'dc_penta_edged_sword':1.25}
def stats(h,its,lv=25):
    b=dc[h];t=collections.Counter()
    for i in its: t.update(IS[i])
    a=b['primary_attr'];A={k:b['base_'+k]+b[k+'_gain']*(lv-1)+t[k]+t['all'] for k in('str','agi','int')}
    sel=a if a!='all' else 'agi';A[sel]+=t['sel']
    pri=A[a] if a!='all' else .45*sum(A.values())
    dmg=(b['base_attack_min']+b['base_attack_max'])/2+pri+t['dmg']
    if 'ristuls_devotion' in its or 'vladmir' in its: dmg*=1.18
    crit=1
    for i in its: crit=max(crit,EXTRA.get(i,1))
    asp=min(600,b['base_attack_time']+A['agi']+t['as']+(30 if 'assault' in its else 0));S_=asp/100/b['attack_rate']
    cdr=min(.5,1-(1-.2)**sum(i in('octarine_core','dc_spell_prism') for i in its)*(1-.12*('dc_quickening_charm' in its)))
    c,u=casts(h,cdr)
    return dict(h=h,melee=b['attack_type']=='Melee',A=dmg*crit,S=S_,str=A['str'],agi=A['agi'],int=A['int'],sum=sum(A.values()),pri=pri if a!='all' else max(A.values()),hp=b['base_health']+22*A['str']+t['hp'],
      mana=b['base_mana']+12*A['int']+t['mana'],armor=A['agi']/6+b['base_armor']+t['armor']+5*('assault' in its),ms=min(550,b['move_speed']+t['ms']),cdr=cdr,amp=1+t['amp']/100,reg=2+.1*A['str']+t['reg'],c=c,u=u,rng=b['attack_range']+t['range'],
      mag={'m':1,'p':0}.get(H[h].get('dt'),.5))
ph,mg=.62,.7
def rate(s,key,q):
    """extra from q augments of the group that holds key"""
    for i,grp in enumerate(S[s].get('g') or []):
        for x in grp:
            if x[3]==key: return q[i]*(float(x[1][2])*.7+float(x[1][3])*.3)
    raise KeyError((s,key))
def mech(s,p,q=(0,0),n=5,near=.6):
    """n enemies around, near: how much of the time you stand in them"""
    A,Sx,m=p['A'],p['S']*.65,mg*p['amp'];e=lambda k:rate(s,k,q)
    hits=.9 if not p['melee'] else 1;stand=1 if p['melee'] else near;cd=lambda c,k='AbilityCooldown':c*(1-e(k)/100 if k else 1)*(1-p['cdr'])
    kill=.6;cast=p['c']*.8
    if s=='eldwurms_heart': return A*Sx*(.35+e('ranged_splash_damage_pct')/100)*min(n-1,3+e('ranged_splash_radius')/60)*min(.9,.5+e('duration')/30)*ph
    if s=='moon_glaive':
        L=max(.2,.5-e('damage_reduction_percent')/100);return A*Sx*sum((1-L)**i for i in range(1,int(min(3+e('bounces'),12))+1))*ph
    if s=='strygwyrs_tooth': return (150+e('blood_rite_damage')+.07*p['hp'])*n*.8/cd(10)*.8
    if s=='gummy_vitamin': return Sx*(1+e('zombie_count'))*(20+e('zombie_damage')+(.1+e('zombie_damage_strength_pct')/100)*p['str'])*2.4*(1+e('zombie_duration')/4)*ph
    if s=='aggrons_lucky_tibia': return 700*p['mag']*(.25+e('refresh_pct')/100)*1.1+100*(.25)
    if s=='side_gunner': return A*(1+e('num_sidegunners'))/(1.5*(1-min(.6,e('sidegunner_fire_rate')/100)))*.65*ph*(1.25 if not p['melee'] else 1)
    if s=='spectral_prowlers': return (20+e('damage_per_second')+(.5+e('damage_agility_pct')/100)*p['agi'])*n*.45*stand
    if s=='stormcrafters_armor': return ((1+e('damage_pct')/100)*.18*p['hp']+(3+e('int_damage_pct')/100)*p['int'])*m*n*.8/12*(1 if p['melee'] else .7)
    if s=='trample_hooves': return A*(.6+e('attack_reduction')/100)*n*.8*(1+e('radius')/300)*p['ms']*.45/(350*(1-min(.6,e('step_distance')/100)) if e('step_distance') else 350)*ph*stand
    if s=='gatling_core': return A*.65*((20+e('attack_speed_per_stack'))*(10+e('max_stacks')))/100/1.7*ph*(.75 if not p['melee'] else .35)
    if s=='chaotic_sacrifice': return (50+e('golem_dmg'))*1.*ph*(.5+min(.5,e('golem_hp')/3000))*1.5
    if s=='admirals_cutlass': return ((35+e('damage_bonus')+1.5*p['str'])+(1.5+e('cleave_damage')/100)*(A+35+1.5*p['str'])*(n-1)*.8)/cd(10)*ph
    if s=='wild_raptors': return (2+e('hawk_count'))*(5+e('dive_damage')+(.75+e('dive_damage_strength_pct')/100)*p['str'])/3*ph*1.2
    if s=='holy_persuasion': return kill*.25*10*30*ph
    if s=='overload': return min(Sx,cast*(3+e('charges_per_cast')))*(.1+e('max_mana_pct_damage')/100)*p['mana']*(1+e('overload_aoe')/300)*n*.6*m if 1 else 0
    if s=='mark': return A*(.75+e('base_crit_pct')/100)*Sx*.65*ph
    if s=='healing_hammer': return A*(.2+e('bonus_pure_damage_pct')/100)*Sx
    if s=='tailwind': return A*Sx*.02
    if s=='kazurai_katana': return A*(.04+e('katana_bleed_attack_damage_pct')/100)*7*Sx*ph*.8
    if s=='frostbite_skull': 
        st=min(12,(4+e('duration'))*(cast*2.5+Sx*.5*(1-.5*p['mag'])));return st*(10+e('base_damage')+(.1+e('int_damage_pct')/100)*p['int'])*n*.5*m*.6
    if s=='veil_of_avernus': return .2*(1+e('health_to_barrier_pct')/20)*p['hp']*(.8+e('explosion_damage_pct')/100)*n*1.1/22/(1-min(.6,e('AbilityCooldown')/100))*1.3
    if s=='nishai_totem': return cast*(90+e('aftershock_damage'))*n*.8*m*(1 if p['melee'] else .7)+kill*.4*p['mag']*(100+.5*p['str'])*2*m
    if s=='old_pebble': return (20+e('bonus_damage'))*7*Sx*ph
    if s=='supernova': return (40+1*p['str'])*m*n*6/220
    if s=='dark_rift_scythe': return A*(.4+e('cleave_damage_pct')/100)*Sx*(n-1)*.6*ph*(1 if p['melee'] else .15)
    if s=='tag_team': return A*Sx*(.2*1.5+.05*.5)*ph+A*Sx*ph*.1*.6
    if s=='purification': return (.75+e('heal_to_damage_pct')/100)*(p['reg']*1.3+A*Sx*.1+20)*n*m*.9
    if s=='arcane_bolt': return (25+e('base_damage')+(1.5+e('int_damage_pct')/100)*p['int'])*m*.7/(1.2*(1-min(.6,e('AbilityCooldown')/100)))
    if s=='lightning_hands': return Sx*(.5+e('proc_chance_pct')/100)*(10+e('base_damage')+(.5+e('int_damage_pct')/100)*p['int'])*min(n+1,6+e('jump_count'))*m*.9
    if s=='berserkers_blood': return min(8*Sx,14)*(12+e('burn_damage_per_stack'))*m*min(n,2.2)
    if s=='blade_dance':
        c=min(.8,.15+e('crit_chance')/100+.12);return A*c*(.0+(1+e('agility_crit_multiplier')/100)*p['agi']/100)*Sx*ph+A*ph*.1
    if s=='bone_guard': return min(20,kill*10)*28*(1+e('warrior_damage')/60)*.35*ph
    if s=='counter_helix': return A*(.5+e('damage_pct')/100)*(Sx+(1.6 if p['melee'] else .5))/5*n*.85*stand
    if s=='sun_beam': return (60+e('damage_per_second')+(1+e('str_damage_pct')/100)*p['str'])*min(3,3+e('beam_duration'))/9*n*.6*m*min(1,cast*7)
    if s=='caustic_finale': return kill*2*(50+(.2+e('explosion_pct')/100)*p['sum'])*n*.6*m
    if s=='curiosity': return min(30,10*(cast+1.0))*Sx*ph*1.
    if s=='kraken_shell': return 0
    if s=='bristleback': return (200*.6+(e('quill_base_damage')+e('quill_stack_damage')*3))*n*ph*(.33+(.35 if p['melee'] else .1))
    if s=='proximity_mine': return (200+e('mine_damage'))*n*.55*m*p['ms']*.5/1000/(1-min(.6,e('distance_per_mine')/100))*1.15
    if s=='deploy_turrets': return cast/3*(2+e('turret_count'))*((9+e('turret_duration'))*(40+e('missile_damage')+.5*p['int'])*(1+.5*2)/(1-min(.6,e('missile_spawn_interval')/100))+50*3)*m*.8
    if s=='fatal_bonds': return (A*Sx*ph*.6+500*p['mag']+150)*(.15+e('damage_share_pct')/100)*(n-1)*.8
    if s=='wisp_spirits': return (125+e('explosion_damage')+(.2+e('explosion_damage_attributes_pct')/100)*p['sum'])*.5*(1+e('spirit_count')/6)*n*.5*.55*m
    if s=='juxtapose': return A*Sx*(.4+e('illusion_damage_out_pct')/100)*min(6+e('max_illusions'),Sx*.4*7)*.45*ph
    if s=='unicycle': return (200+e('damage'))*n*.12*m
    if s=='shukuchi': return (150+e('damage'))*n*1.2/9*m/(1-p['cdr'])
    if s=='whirling_death': return cast*(100+e('whirling_damage')+10*(p['armor']+7))*n*.8*(1 if p['melee'] else .6)
    if s=='shadow_wave': return .12*125*3*ph
    if s=='death_ward': return min(1/18,p['u'])*(7+e('ward_duration'))*(75+e('damage'))*(5+e('max_bounces')*.6)*1.3/ 1
    if s=='froglings': return min(6,cast*10)/6*(30+e('burst_damage'))*n*.7*m*1.0+min(6,cast*10)/6*A*.08*Sx*3
    if s=='fire_remnant': return (.5+e('immolation_primary_pct')/100)*p['pri']*n*.6*m*stand
    if s=='runic_infusion': return A*Sx*.15*ph+20
    return 0
if __name__=='__main__':
    B={'attack carry':('sniper',['greater_crit','butterfly','mjollnir','treads_of_ermacor','hydras_breath']),'caster':('lina',['octarine_core','ultimate_scepter','dc_spell_prism','dc_timeless_relic','wind_waker']),'tank':('axe',['dc_vermillion_robe','assault','ultimate_scepter','berserkers_sabatons','ristuls_devotion']),'spammer':('shredder',['octarine_core','dc_spell_prism','ultimate_scepter','shivas_guard','bloodstone']),'str melee':('dawnbreaker',['dc_giants_ring','harpoon','treads_of_ermacor','assault','satanic'])}
    st={k:stats(*v) for k,v in B.items()}
    for k,v in st.items(): print(k,{a:(round(b,2) if isinstance(b,float) else b) for a,b in v.items()})
    print(' '*20,*[k[:12].rjust(16) for k in B])
    for s in S:
        if S[s].get('h'): continue
        print(s.ljust(20),*[f'{mech(s,p):6.0f}>{mech(s,p,(2,2)):5.0f}'.rjust(16) for p in st.values()])
