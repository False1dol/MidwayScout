# What a hero's boss damage is made of (attacks, magic, pure), and the most boss damage in one run. Adds k, y and rb to the dmg line of data.json.
# Attack shares: 13 public runs with every source of damage per boss, qianhaoq/dota2.ai (Apache 2.0). Ability damage types: the same project's dotaconstants copy.
import json,statistics,collections
Q='/tmp/ref2/qianhaoq_dota2.ai/lib/data/'
exec(open('fit.py').read().split('def dem')[0])
A=json.load(open(Q+'constants/abilities.json'));b=json.load(open(Q+'midway/battles.json'))
obs=collections.defaultdict(list)
for r in b.values():
    for h,l in r.items():
        for e in l or []:
            dm=e.get('damage') or [];t=sum(d['amount'] for d in dm)
            if t>2500: obs[h].append((sum(d['amount'] for d in dm if d['source'] is None)/t,3 if e['boss']=='cogliacci' else 1))
TY={'Physical':'p','Magical':'m','Pure':'u'}
FIX={('dark_seer','Normal Punch'):'m',('legion_commander','Gladiators, Unite!'):'p',('mirana','Solar Flare'):'m',('muerta','Spectral Blast'):'m',('venomancer','Snakekiss'):'m',('hoodwink','Decoy'):'m'}
combo={x['t']:x['v'] for x in D if 'v' in x}['combo']['a']
k={};y={}
for h in H.values():
    ty='';w=collections.Counter()
    ws=[(x.split('>')+['','',''])[2] for x in combo[h['id']].split(';')]
    for i,a in enumerate(h['ab']):
        v=[x.get('dmg_type') for n,x in A.items() if x.get('dname')==a['n'] and n.startswith(h['id'])] or [x.get('dmg_type') for n,x in A.items() if x.get('dname')==a['n']]
        t=FIX.get((h['id'],a['n'])) or TY.get(next((q if isinstance(q,str) else q[0] for q in v if q),''),'a')
        ty+=t
        if t!='a': w[t]+=float(ws[i] or 0) if i<len(ws) else 0
    s=sum(w.values()) or 1;o=obs[h['id']];pri=.62 if h.get('dt')=='p' else .15
    n=sum(q for _,q in o);at=(sum(a*q for a,q in o)+pri*3)/(n+3)
    # back to before resistances, at an effective 0.28 for hits and 0.65 for magic
    raw=[(at+(1-at)*w['p']/s)/.28,(1-at)*w['m']/s/.65,(1-at)*w['u']/s];z=sum(raw);k[h['id']]=[round(100*x/z) for x in raw];y[h['id']]=ty
rb={};mb=collections.defaultdict(list)
for p in P:
    mb[p['h']].append(p['bd'])
    if p['d']>5 or len(p['it']&fin)<5: continue
    if p['h'] not in rb or p['bd']>rb[p['h']]['bd']: rb[p['h']]=p
tidy=lambda l:sorted(l,key=lambda i:-(I[i].get('c') or 0))
RB={h:[round(p['bd']/1000),round(statistics.median(mb[h])/1000),round(100*p['bd']/sum(max(q['bd'] or 0,1) for q in g[p['m']]['p'])),' '.join(tidy(p['it']&fin)[:7]),' '.join(p['s'])] for h,p in rb.items()}
f='/tmp/work/live/app/data.json';L=open(f,encoding='utf-8',newline='').read().split('\n')
i=next(i for i,l in enumerate(L) if '"t":"dmg"' in l);l=L[i];c=l.endswith(',');v=json.loads(l.rstrip(','))
v['v'].update(k=k,y=y,rb=RB);L[i]=json.dumps(v,separators=(',',':'))+(',' if c else '');s='\n'.join(L);json.loads(s);open(f,'w',encoding='utf-8',newline='').write(s)
for h in k: print(h,k[h],y[h],RB[h])
