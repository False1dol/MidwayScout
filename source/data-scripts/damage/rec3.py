exec(open('rec2.py').read().split("for k in('md'")[0])
aff=json.load(open('/tmp/ref2/umidsodikov_midway-of-madness-plus/data/affixes.json'));AF={a['id'].replace('item_dark_carnival_affix_',''):a for a in aff}
GEN={'item_stat_bonus':'b','item_active_bonus':'u','item_extra_charge':'x','support_adjacent':'j','support_all':'m'}
bad=collections.Counter();amb=collections.Counter()
def code(h,a):
    if a in GEN: return GEN[a]
    if a.startswith('eldritch_'): return 'e'
    if a.startswith('event_npc_'): return 'n.'+a[10:]
    x=AF.get(a);ks={s['stat_key'] for s in x['stats']} if x else set()
    if a.startswith('relic_'):
        s=max((s for s in S if a.startswith('relic_'+s+'_')),key=len,default=None)
        if s:
            gs=[{l[3] for l in q if len(l)>3} for q in S[s].get('g') or []]
            j=[i for i,k in enumerate(gs) if k==ks] or sorted([i for i,k in enumerate(gs) if k&ks],key=lambda i:-len(gs[i]&ks))
            if not j and not(ks): bad[a]+=1
            if len(j)!=1: amb[a]+=1
            return f'v.{s}'+(f'.{j[0]}' if j else '')
    if x:
        ab=H[h]['ab'];c=[i for i,q in enumerate(ab) if q['n']==x['target_name_en']]
        if not c: amb['NOAB '+a+' '+str(x['target_name_en'])]+=1;c=range(len(ab)) 
        o=[]
        for i in c:
            for j,q in enumerate(ab[i]['g']):
                k={l[3] for l in q['l'] if len(l)>3}
                if k&ks: o.append((-(k==ks),-len(k&ks),i,j))
        if o: return 'a.%d.%d'%min(o)[2:]
        if len(c)==1 and c!=range(1): bad['part '+a]+=1;return f'a.{c[0]}'
    bad[a]+=1;return None
if __name__=='__main__':
    for p in P:
        for a in p['a']: code(p['h'],a)
    print('bad',len(bad),bad.most_common(40));print('amb',len(amb),amb.most_common(40))
    chk=[(x,code(h,x)) for h,x in [('gyrocopter','gyrocopter_call_down_total_strikes'),('gyrocopter','relic_wingmans_badge_count'),('kez','kez_kazurai_katana_shodo_sai_AbilityCooldown_AbilityManaCost')]];print(chk)
