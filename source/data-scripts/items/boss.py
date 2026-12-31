import sys,glob;sys.path.insert(0,'/tmp/work')
from kv import *
D='/tmp/dk/';A=D+'ADD_dark_carnival__scripts__npc__'
AB={}
def walk(o):
    for k,v in o.items():
        if isinstance(v,dict):
            if ('AbilityBehavior' in v or 'AbilityValues' in v): AB[k]=v
            else: walk(v)
for f in glob.glob(A+'npc_abilities*'): walk(kv1(f))
u=next(iter(kv1(A+'npc_units_custom.txt').values()))
want=['npc_dota_lich_automaton','npc_dota_tidehunter_automaton','npc_dota_sven_automaton','npc_dota_life_stealer_automaton','npc_dota_boss_aghanim','npc_dota_creature_primal_beast','npc_dota_dark_carnival_smashy','npc_dota_dark_carnival_bashy','npc_dota_dark_carnival_gaoler','npc_dota_cosmic_roshan']
skip=('model','particle','anim','projectile_speed','turn','think','fx','scale','offset','sequence','height','indicator','visual')
for w in want:
    print('##',w)
    for i in range(1,24):
        a=u[w].get('Ability%d'%i)
        if not a or a in('no_health_bar','absolute_no_cc'): continue
        d=AB.get(a)
        if not d: print(a,'?');continue
        av={x:(y.get('value') if isinstance(y,dict) else y) for x,y in (d.get('AbilityValues') or {}).items()}
        print(a.replace('dark_carnival_',''),d.get('AbilityUnitDamageType','')[12:],'cd',d.get('AbilityCooldown') or av.get('AbilityCooldown'),json.dumps({x:y for x,y in av.items() if not any(s in x.lower() for s in skip)}).replace('"','')[:520])
b=[k for k in u if 'bex' in k.lower()];print(b)
