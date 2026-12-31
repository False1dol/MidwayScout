# how much an augment adds to its skill: its legendary number against the skill's own number at the last level, from the game files
import sys,json;sys.path.insert(0,'/tmp/work')
from kv import *
D='/tmp/dk/';A=D+'ADD_dark_carnival__scripts__npc__'
def loc_(p):
    try: return {k.lower():v for k,v in loc(p).items()}
    except Exception as e: print(p,e); return {}
G=loc_(D+'resource__localization__abilities_english.txt');L=loc_(D+'ADD_dark_carnival__resource__addon_english.txt');M=loc_(D+'loc.txt')
def nm(k):
    k='dota_tooltip_ability_'+k.lower()
    for s in('',':n'):
        for q in(L,G,M):
            if q.get(k+s): return q[k+s].split('#|')[0]
def find(o): return o.get('DOTAAbilities') or next(iter(o.values()))
def val(v): return v.get('value','') if isinstance(v,dict) else v
def num(s):
    o=[]
    for x in str(s).split():
        try:o.append(abs(float(x.strip('%+='))))
        except:pass
    return o
def walk(o,ab):
    for k,v in o.items():
        if isinstance(v,dict):
            if 'AbilityValues' in v or 'AbilityBehavior' in v: ab[k]=v
            else: walk(v,ab)
def mrg(a,b):
    a=dict(a) if isinstance(a,dict) else ({'value':a} if a not in(None,'') else {})
    for k,z in b.items(): a[k]=mrg(a.get(k),z) if isinstance(z,dict) else ({**a[k],'value':z} if isinstance(a.get(k),dict) else z)
    return a
ov=find(kv1(A+'npc_abilities_override.txt'));cu=find(kv1(A+'npc_abilities_custom.txt'))
rows=[json.loads(json.dumps(x)) for x in json.load(open('live/app/data.json'))]
H={x['id']:x for x in rows if x['t']=='hero'};out={};miss=[];n=0
for h in H:
    ab={};walk(kv1(D+f'heroes/{h}.txt'),ab)
    for src in(ov,cu):
        for k,v in src.items():
            if isinstance(v,dict) and(k in ab or k.startswith(h)):
                ab[k]=mrg(ab.get(k) or {},v)
    r=[]
    for a in H[h]['ab']:
        c=[k for k,v in ab.items() if isinstance(v,dict) and (nm(k) or '').lower()==a['n'].lower()]
        keys={l[3] for g in a['g'] for l in g['l'] if len(l)>3}
        def has(k): return len(keys&set((ab[k].get('AbilityValues') or {})))
        c=sorted(c or [k for k in ab if isinstance(ab[k],dict)],key=has,reverse=True)[:1]
        gs=[]
        for g in a['g']:
            ls=[]
            for l in g['l']:
                k=l[3] if len(l)>3 else '';x=num(l[1][3]);x=x[0] if x else 0;b=None
                if k in('AbilityCooldown','AbilityManaCost') and l[2]: ls.append(round(x));continue
                if k=='additional_levels': ls.append(-1);continue
                if c:
                    v=ab[c[0]];av=v.get('AbilityValues') or {};z=num(val(av.get(k,'')) ) or num(v.get(k,''))
                    if z: b=z[-1] or (z[0] if z else 0)
                n+=1
                if b is None: ls.append(None);miss.append((h,a['n'],k,c[:1]))
                elif b==0: ls.append(0 if False else -2)
                else: ls.append(min(999,round(100*x/b)))
            gs.append(ls)
        r.append(gs)
    out[h]=r
print(n,len(miss),miss[:40])
json.dump(out,open('base.json','w'))
for h in('sniper','hoodwink','lina'):
    for a,q in zip(H[h]['ab'],out[h]):
        print(h,a['n'],[( [l[0] for l in g['l']],[l[1][3] for l in g['l']],z,g.get('s')) for g,z in zip(a['g'],q)])
import re
def w(n,k):
    n=n.lower()
    if k=='AbilityManaCost' or re.search(r'mana cost',n): return .12
    if re.search(r'knockback|pull dist|drag|speed penalty|latch|grapple|projectile speed|charge bonus speed|travel time|redirect',n): return .12
    if re.search(r'reset time|delay|interval',n): return .5
    if re.search(r'damage|dps|strike|attack speed|critical|count|bounce|charges|stack|target|volley|ships|explosions|rockets|chance|attacks|stomps|gunners|wraith|spirit|heal|spell amp|barrier|instances|cleave',n) and not re.search('duration|radius|range|width',n): return 1
    if re.search(r'stun|root|duration|trance',n): return .55
    if re.search(r'radius|range|width|distance',n): return .4
    if re.search(r'slow|speed|movement',n): return .25
    return .45
out2={};ex=[]
for h in H:
    r=[]
    for a,q in zip(H[h]['ab'],out[h]):
        gs=[]
        for g,z in zip(a['g'],q):
            t=0;prev=[]
            for l,x in zip(g['l'],z):
                k=l[3] if len(l)>3 else '';y=num(l[1][3])
                if k in('AbilityCooldown','AbilityChargeRestoreTime') : c=min(60,y[0] if y else 0);t+=100*c/(100-c) if l[2] or k=='AbilityCooldown' else min(80,x or 0);continue
                if x==-1: t+=26*(y[0] if y else 0)/(.75 if y and y[0]==1 else 1);continue
                if x is None or x==-2: x=45
                v=min(150,x)*w(l[0],k)
                # two rows of one kind (bonus and base damage) are parts of one number
                kd=round(w(l[0],k),2)
                if kd in prev: t+=v*.35
                else: t+=v
                prev.append(kd)
            gs.append(int(min(170,round(t))));ex.append((gs[-1],h,a['n'],[l[0] for l in g['l']]))
        r.append(','.join(map(str,gs)))
    out2[h]='/'.join(r)
ex.sort(key=lambda x:x[0]);print('LOW',*ex[:14],sep='\n');print('MID',ex[len(ex)//4][0],ex[len(ex)//2][0],ex[3*len(ex)//4][0]);print('HIGH',*ex[-25:],sep='\n')
if len(sys.argv)>1:
    f='live/app/data.json';s=open(f,encoding='utf-8',newline='').read();L=[x for x in s.split('\n') if '"t":"augb"' not in x]
    i=next(i for i,x in enumerate(L) if '"t":"augx"' in x);L.insert(i,json.dumps({'t':'augb','v':out2},separators=(',',':'))+',')
    json.loads('\n'.join(L));open(f,'w',encoding='utf-8',newline='').write('\n'.join(L))
