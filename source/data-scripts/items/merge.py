import json,re
B=json.load(open('/tmp/work/base.json')); H,I,S=B['heroes'],B['items'],B['souv']
T='/tmp/work/t/'
def rd(f): return [l.rstrip('\n').split('|') for l in open(T+f) if l.strip()]
H['bex'].update(attr='int',atk='ranged')
H['keeper_of_the_light']['n']='Keeper of the Light'
I['item_pelt_of_the_old_wolf']['n']='Pelt of the Old Wolf'
def sub(k,a,b):
    assert a in I[k]['d'],(k,a); I[k]['d']=I[k]['d'].replace(a,b)
sub('item_gungir','Deals ? ','Deals 200 ');sub('item_rod_of_atos','Deals ? ','Deals 100 ')
sub('item_soul_ring','Consume ? ','Consume 170 ')
sub('item_consecrated_wraps','every ?s','every 4s');sub('item_consecrated_wraps','of ? charges','of 3 charges')
for k,v in I.items():
    if '?' in (v['d'] or ''): print('Q',k,re.findall('.{20}[?].{20}',v['d']))
# vampire fangs/broom cost: components+recipe
def leafcost(k):
    v=I[k]
    if not v.get('p'): return v['c']
    return min(sum(leafcost(x) for x in p) for p in v['p'])+(v.get('r') or 0)
for k,v in I.items():
    lc=leafcost(k)
    if v['c']==0 and v.get('p'): v['c']=lc
    if v.get('p') and abs(lc-v['c'])>1: print('cost',v['n'],v['c'],lc,v['r'])
N={}
for k,v in I.items(): N.setdefault(v['n'],k)
SN={v['n']:k for k,v in S.items()}
for a in rd('items.txt'): I['item_'+a[0]].update(g=a[1],w=a[2])
tag={}
for a in rd('souv.txt'): S[a[0]]['t']=a[1]
for a in rd('heroes.txt'): H[a[0]].update(dt=a[1],plan=a[3],start=a[4],watch=a[5]); assert H[a[0]]['atk']==a[2] or print('atk',a[0],H[a[0]]['atk'])
def cl(s):
    s=re.sub(r'\s*:?(\\n|\n)*$','',s.replace('\\n','')).strip().rstrip(':')
    return s if not s.isupper() and not re.match('[A-Z]{3}',s) else re.sub(r'\b(Dps|Hp|Ms|Aoe)\b',lambda m:m[0].upper(),s.title())
tok=lambda s:set(w.rstrip('s') for w in re.findall('[a-z]+',s.lower().replace('hp','health').replace('movespeed','move speed').replace('restoration','restore').replace('percent','pct')))-{'and','of','per','the','bonu'}
un=[]
h=None
for h in H.values():
    seen=set();ab=[]
    for a in h['ab']:
        gs=[]
        for g in a['g']:
            for l in g['l']: l[0]=cl(l[0]).replace('Abilitydamage','Damage')
            key=json.dumps(g['l']) 
            if (a['n'],key) in seen: continue
            seen.add((a['n'],key)); gs.append(g)
        if gs: ab.append({'n':a['n'],'g':gs})
    h['ab']=ab
for l in open('/tmp/work/stats.txt'):
    l=l.rstrip('\n')
    if l[:2] not in('I ','A ','S ','K '):
        f=l.split('|');h=H[f[0]];hk=f[0]
        h.update(win=float(f[1]),pick=float(f[2]),b=float(f[3]),runs=int(f[4]),smp=int(f[5]),pk=float(f[6]),si={},ss={},sg={});continue
    if l[0]=='K':
        nm,s=l[2:].split('|');h['sk']={'n':nm.split(','),'s':s};continue
    for e in l[2:].split(';'):
        n,p,w=e.rsplit(':',2);p=float(p);w=float(w)
        if l[0]=='I': h['si'][N[n]]=[p,w]
        elif l[0]=='S': h['ss'][SN[n]]=[p,w]
        elif n=='Augment Amplifier': h['sg']['amp']=[p,w]
        elif n=='Item Base Stats': h['sg']['base']=[p,w]
        else:
            an,lb=n.rsplit(': ',1) if n.count(': ')==1 else n.split(': ',1)
            c=[a for a in h['ab'] if a['n'].lower().replace("’","'")==an.lower()]
            if not c: un.append((hk,n,'ability'));continue
            best=None
            for g in c[0]['g']:
                gt=tok(' '.join(x[0] for x in g['l']));q=tok(lb)
                sc=len(gt&q)/len(gt|q)
                if 's' not in g and (best is None or sc>best[0]): best=(sc,g)
            if best is None or best[0]<.12: un.append((hk,n,best and best[0],[[x[0] for x in g['l']] for g in c[0]['g']]));
            if best and best[0]<.34: print('low',hk,n,'=>',[x[0] for x in best[1]['l']])
            if best: best[1]['s']=[p,w]
for u in un: print(u)
# souvenir ownership & tip from abilities
own={}
for k,h in H.items():
    for s in h['so']: own.setdefault(s,[]).append(k)
for k,v in S.items():
    o=own.get(k,[])
    if 't' not in v:
        h=H[o[0]]; v['h']=o[0]
        v['ab']=[a['n'] for a in h['ab'] if a['n'].lower() in v['d'].lower()]
        if not v['ab']: print('noab',v['n'],v['d'][:80])
    if v['n']=='Trick Hatchets': v['ab']=['Whirling Axes (Ranged)','Whirling Axes (Melee)']
    for g in v.get('g') or []:
        for l in (g if isinstance(g,list) else g['l']): l[0]=cl(l[0])
json.dump(B,open('/tmp/work/merged.json','w'))
print(S['raging_rotor'],S['tether']['g'],H['axe']['ab'][1])
import os;print(os.path.getsize('/tmp/work/merged.json'))
