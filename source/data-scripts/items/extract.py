import sys,re,glob;sys.path.insert(0,'/tmp/work')
from kv import *
from collections import Counter
D='/tmp/dk/';A=D+'ADD_dark_carnival__scripts__npc__'
def find(o):
    if 'DOTAAbilities' in o: return o['DOTAAbilities']
    return next(iter(o.values()))
G=loc(D+'resource__localization__abilities_english.txt');L=loc(D+'ADD_dark_carnival__resource__addon_english.txt')
M=loc(D+'loc.txt');DT=loc(D+'resource__localization__dota_english.txt')
def tt(k):
    k='dota_tooltip_ability_'+k.lower(); return L.get(k) or G.get(k)
def nm(k): return (tt(k) or tt(k+':n') or k).split('#|')[0]
def val(v):
    if isinstance(v,dict): v=v.get('value','')
    return v
def fmt(v):
    p=str(v).split()
    def f(x):
        try: y=abs(float(x)); return ('%g'%y)
        except: return x
    p=[f(x) for x in p]
    return p[0] if len(set(p))==1 else '/'.join(p)
def fill(s,av,top=None):
    if not s: return ''
    low={k.lower():val(v) for k,v in av.items()}
    if top: 
        for k in('AbilityCooldown','AbilityManaCost','AbilityDuration','AbilityCastRange','AbilityChannelTime'):
            if k in top: low.setdefault(k.lower(),top[k])
        low.setdefault('abilityduration',top.get('AbilityDuration',''))
    miss=[]
    def r(m):
        k=m.group(1).lower()
        if k in low and low[k]!='': return fmt(low[k])
        miss.append(k); return '?'
    s=re.sub(r'<h1>(.*?)</h1>',lambda m:'\n'+m.group(1).strip()+': ',s)
    s=s.replace('%%%%','\x01').replace('%%%','%\x01').replace('%%','\x01')
    s=re.sub(r'%([a-zA-Z_][\w]*)%',r,s)
    s=s.replace('\x01','%')
    s=s.replace('\\n','\n').replace('<br>','\n').replace('<br/>','\n');s=re.sub(r'<[^>]+>','',s);s=s.replace('\\"','"')
    s=re.sub(r'\n\s*\n+','\n',s).strip()
    if miss: MISS.append(miss)
    return s
MISS=[]
VAR={'$damage':'damage','$armor':'armor','$hp_regen':'HP regen','$health':'health','$mana':'mana','$mana_regen':'mana regen','$str':'Strength','$agi':'Agility','$int':'Intelligence','$all':'all attributes','$move_speed':'move speed','$attack':'attack speed','$evasion':'evasion','$spell_resist':'magic resistance','$cast_range':'cast range','$spell_amp':'spell amp','$selected_attrib':'selected attribute','$lifesteal':'lifesteal','$attack_range':'attack range','$attack_range_melee':'melee attack range','$attack_range_all':'attack range','$spell_lifesteal':'spell lifesteal','$aoe_bonus':'AoE','$debuff_amp':'debuff duration','$status_resist':'status resistance','$slow_resistance':'slow resistance','$hp_regen_amp':'HP regen amp','$health_restoration':'health restoration','$manacost_reduction':'mana cost reduction','$cooldown_reduction':'cooldown reduction','$primary_attribute':'primary attribute','$max_hp_percentage':'max HP','$max_mana_percentage':'max mana','$restoration_amp':'health restoration','$mana_regen_multiplier':'mana regen amp','$attack_pct':'attack speed','$projectile_speed':'projectile speed','$cast_speed':'cast speed','$spell_amp_int':'spell amp','$damage_type':'damage'}
IT=find(kv1(D+'scripts__npc__items.txt'));CU=find(kv1(A+'npc_items_custom.txt'));RE=find(kv1(A+'npc_items_relics.txt'))
IT={**IT};
for k,v in CU.items():
    if isinstance(v,dict): IT[k]={**IT.get(k,{}),**v}
REC={}
for k,v in IT.items():
    if isinstance(v,dict) and v.get('ItemRecipe')=='1' and v.get('ItemResult'):
        rq=v.get('ItemRequirements') or {}
        if not isinstance(rq,dict): continue
        opts=[[c.strip().rstrip('*') for c in x.split(';') if c.strip()] for x in rq.values() if x]
        if opts: REC[v['ItemResult']]=dict(cost=int(v.get('ItemCost') or 0),opts=opts,obs=v.get('IsObsolete')=='1')
def stats(k,d):
    out=[];used=set()
    for a,v in (d.get('AbilityValues') or {}).items():
        l=tt(k+'_'+a)
        if not l: continue
        x=val(v)
        if x in('','0'): continue
        pct=l.startswith('%'); l=l.lstrip('%')
        m=re.match(r'^([+-])\s*(\$\w+)?(.*)$',l)
        if m and (m.group(2) or m.group(3)):
            n=VAR.get((m.group(2) or '').strip(),(m.group(2) or '').strip('$').replace('_',' '))
            t=(n+' '+re.sub('<[^>]+>','',m.group(3) or '').strip()).strip()
            out.append(f"{m.group(1)}{fmt(x)}{'%' if pct else ''} {t}")
        else:
            l=re.sub('<[^>]+>','',l).strip().rstrip(':').strip()
            out.append(f"{l.capitalize() if l.isupper() else l}: {fmt(x)}{'%' if pct else ''}")
    return out
def item(k):
    d=IT.get(k) or {}
    av=d.get('AbilityValues') or {}
    o=dict(n=nm(k),c=int(str(d.get('ItemCost') or 0).split()[0]),s=stats(k,d),d=fill(tt(k+'_description'),av,d))
    notes=[fill(tt(k+'_note%d'%i),av,d) for i in range(6) if tt(k+'_note%d'%i)]
    if notes:o['nt']=notes
    if d.get('AbilityCooldown') or av.get('AbilityCooldown'): o['cd']=fmt(val(av.get('AbilityCooldown') or d.get('AbilityCooldown')))
    if d.get('AbilityManaCost') or av.get('AbilityManaCost'): o['mc']=fmt(val(av.get('AbilityManaCost') or d.get('AbilityManaCost')))
    if k in REC: o['r']=REC[k]['cost'];o['p']=REC[k]['opts']
    if d.get('IsAntique')=='1': o['a']=1
    return o
pool=kv3(D+'scripts__dark_carnival_game_mode_item_pool.vdata')
items={}
def add(k):
    if k in items: return
    items[k]=item(k)
    for op in items[k].get('p',[]):
        for c in op: add(c)
for h,v in pool.items():
    if isinstance(v,dict):
        for x in v['m_Items']['m_vecItemNames']+v['m_Antiques']['m_vecItemNames']: add(x)
gm=kv3(D+'scripts__dark_carnival_game_mode.vdata')['dark_carnival_act2']
for x in gm['m_LimitedTimeOfferItems']['m_vecItemNames']: add(x)
for k,v in CU.items():
    if isinstance(v,dict) and v.get('IsAntique')=='1': 
        if k not in items: print('antique not reachable',k,nm(k),v.get('ItemPurchasable'))
for x in['item_dark_carnival_socket_tool_extract','item_dark_carnival_socket_tool_upgrade','item_dark_carnival_socket_tool_duplicate','item_dark_carnival_socket_tool_cleanse','item_dark_carnival_unwavering_condition','item_dark_carnival_tome_of_aghanim','item_dark_carnival_scroll_of_aghanim','item_dark_carnival_fragile_egg']: add(x)
souv={}
for k,v in RE.items():
    if not isinstance(v,dict) or v.get('RelicDisabled')=='1' : continue
    av=v.get('AbilityValues') or {}
    s=dict(n=nm(k),d=fill(tt(k+'_description'),av,v),c=int(v.get('ItemCost') or 0))
    ex=stats(k,v)
    s['s']=ex
    cd=val(av.get('AbilityCooldown') or v.get('AbilityCooldown') or '')
    if cd and cd!='0': s['cd']=fmt(cd)
    notes=[fill(tt(k+'_note%d'%i),av,v) for i in range(6) if tt(k+'_note%d'%i)]
    if notes:s['nt']=notes
    souv[k[25:]]=s
# affixes
HK={'bex':'bex'}
heroes={}
hc=kv1(A+'npc_heroes_custom.txt')['DOTAHeroes'];byo={v.get('override_hero'):v for v in hc.values() if isinstance(v,dict)}
def hn(h): return {'shredder':'Timbersaw','windrunner':'Windranger','bex':'Bex & Bogg'}.get(h) or ' '.join(w if w in('of','the') else w.capitalize() for w in h.split('_'))
affs={}
def lab(ab,vk,own):
    for q in(vk,'dc_'+vk): 
        l=tt(ab+'_'+q)
        if l: return re.sub('<[^>]+>','',l).strip().rstrip(':').strip()
    base={'AbilityCooldown':'%Cooldown','AbilityManaCost':'%Mana Cost','AbilityCastRange':'Cast Range','additional_levels':'Ability Level','AbilityChargeRestoreTime':'%Charge Restore Time','AbilityCharges':'Charges'}.get(vk)
    return base or vk.replace('_',' ').title()
def tc(s):
    p=s.startswith('%'); s=s.lstrip('%+-').strip(); 
    if s.isupper(): s=s.title().replace("'S","'s")
    s=s.replace(' Of ',' of ').replace(' Per ',' per ').replace('Hp','HP').replace('Aoe','AoE').replace('Dps','DPS')
    return s,p
nolab=Counter()
def aff(k,v):
    out=[]
    for ab,vs in (v.get('AbilityValues') or {}).items():
        if not isinstance(vs,dict): continue
        ls=[]
        for vk,x in vs.items():
            x=val(x); n,p=tc(lab(ab,vk,0))
            if vk in('AbilityCooldown','AbilityManaCost'): p=True;n={'AbilityCooldown':'Cooldown reduction','AbilityManaCost':'Mana cost reduction'}[vk]
            ls.append([n,x.split(),1 if p else 0,vk])
        out.append((ab,ls))
    return out
allaff={};
for f in('npc_items_affixes.txt','npc_items_souvenir_affixes.txt'):
    for k,v in find(kv1(A+f)).items():
        if not isinstance(v,dict) or v.get('AffixDropDisabled')=='1' : 
            if isinstance(v,dict) and v.get('AbilityValues') : print('dropdisabled',k)
            continue
        for ab,ls in aff(k,v): allaff.setdefault(ab,[]).append(dict(l=ls,p=v.get('AffixPool',''),k=k))
sa=Counter()
abil_owner={}
for ab in allaff:
    if ab.startswith('item_dark_carnival_relic_'):
        s=ab[25:]
        if s in souv: souv[s].setdefault('g',[]).extend([a['l'] for a in allaff[ab]])
        else: sa[ab]+=1
print('souv affix unmatched',sa)
hdata={}
for h,v in pool.items():
    if not isinstance(v,dict): continue
    full=v['m_sHeroName']
    if h!='bex':
        r=kv1(D+f'heroes/{h}.txt');b=r['DOTAHeroes'][full]
    else: b=hc.get(full) or next((x for k,x in hc.items() if 'bex' in k),{})
    o={**b,**{k:x for k,x in byo.get(full,{}).items()}}
    abs_=[o.get('Ability%d'%i) for i in range(1,10)]
    abs_=[a for a in abs_ if a and a not in('generic_hidden',)and 'special_bonus' not in a]
    e=dict(n=hn(h),attr={'DOTA_ATTRIBUTE_STRENGTH':'str','DOTA_ATTRIBUTE_AGILITY':'agi','DOTA_ATTRIBUTE_INTELLECT':'int','DOTA_ATTRIBUTE_ALL':'uni'}.get(b.get('AttributePrimary'),'?'),atk='ranged' if 'RANGED' in str(b.get('AttackCapabilities')) else 'melee',
      it=v['m_Items']['m_vecItemNames'],an=v['m_Antiques']['m_vecItemNames'],so=[x[25:] for x in v['m_Souvenirs']['m_vecItemNames']],fx=[x[25:] for x in v.get('m_FlexSouvenirPool',{}).get('m_vecItemNames',[])])
    pre=h+'_'
    if h=='windrunner': pre=('windrunner_','windranger_')
    if h=='largo': pre=('largo_',)
    e['ab']=[]
    for ab,al in allaff.items():
        if ab.startswith(pre): 
            e['ab'].append(dict(k=ab,n=nm(ab),g=[dict(l=a['l'],p=a['p']) if a['p'] else dict(l=a['l']) for a in al]))
    hdata[h]=e
    print(h,e['attr'],e['atk'],len(e['so']),[ (a['n'],len(a['g'])) for a in e['ab']])
used={a['k'] for e in hdata.values() for a in e['ab']}
print('unowned',[a for a in allaff if a not in used and 'relic' not in a])
print('missing vars',Counter(x for m in MISS for x in m).most_common(40))
print('?desc',[ (k,s['d'][:80]) for k,s in souv.items() if not s['d'] or '?' in s['d']][:30])
print('?item',[ (k,s['d'][:200]) for k,s in items.items() if '?' in s['d']][:30])
json.dump(dict(heroes=hdata,items=items,souv=souv),open('/tmp/work/base.json','w'))
print(len(items),len(souv))
for k in['item_dc_apex','item_greater_crit','item_dc_spell_prism','item_bracer','item_black_king_bar']: print(k,json.dumps(items.get(k),ensure_ascii=False))
for k in list(souv)[:6]: print(k,json.dumps(souv[k],ensure_ascii=False)[:900])
