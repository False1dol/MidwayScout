exec(open('load.py').read())
import pickle,numpy as np,collections
w,c=pickle.load(open('w.pkl','rb'))
Z=np.zeros(2);g=lambda *a:w.get(a,Z);n=lambda *a:c.get(a,0)
AL='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz'
enc=lambda v:''.join(AL[max(0,min(51,13+int(round(float(x)/.025))))] for x in v)
aff=json.load(open('/tmp/ref2/umidsodikov_midway-of-madness-plus/data/affixes.json'))
A={}
for a in aff:
    if a['target_id']: A.setdefault((a['target_id'],a['target_name_en']),[]).append((a['id'].replace('item_dark_carnival_affix_',''),{s['stat_key'] for s in a['stats']},{s['stat_label_en'] for s in a['stats']}))
byhero={}
for a in aff:
    if a['target_hero']: byhero.setdefault(a['target_hero'].replace('npc_dota_hero_',''),[]).append((a['target_name_en'],a['id'].replace('item_dark_carnival_affix_',''),{s['stat_key'] for s in a['stats']}))
rel={}
for a in aff:
    if a['id'].startswith('item_dark_carnival_affix_relic_'):
        x=a['id'].replace('item_dark_carnival_affix_','');sid=max((s for s in S if x.startswith('relic_'+s+'_')),key=len,default=None)
        if sid: rel.setdefault(sid,[]).append((x,{s['stat_key'] for s in a['stats']}))
D2={x['t']:x['v'] for x in D if 'v' in x};more=D2['more']
pool=lambda h:[k for k in dict.fromkeys(h['it']+h['an']+list(h['si'])) if k in I and I[k].get('p')]
g_=g
out={'i':{},'s':{},'a':{},'g':{},'r':{}};miss=[];un=0;tot=0
for h in H.values():
    out['i'][h['id']]=''.join(enc(g('i',i)+g('hi',h['id'],i)) for i in pool(h))
    out['s'][h['id']]=''.join(enc(g('s',s)+g('hs',h['id'],s)) if n('s',s)>3 else '..' for s in dict.fromkeys(h['so']+h['fx']))
    P=[]
    for ab in h['ab']:
        q=''
        for grp in ab['g']:
            ks={x[3] for x in grp['l'] if len(x)>3};cand=[(a,k) for nm,a,k in byhero.get(h['id'],[]) if nm==ab['n']] or [(a,k) for nm,a,k in byhero.get(h['id'],[])]
            m=[a for a,k in cand if k==ks] or [a for a,k in cand if ks and ks<=k] or [a for a,k in cand if ks&k and k<=ks]
            m=[a for a in m if n('a',a)] or m;tot+=1
            if not m: miss.append((h['id'],ab['n'],sorted(ks)))
            q+=enc(w[('a',m[0])]) if m and n('a',m[0])>=8 else '..'
            un+=not(m and n('a',m[0])>=8)
        P.append(q)
    out['a'][h['id']]='/'.join(P)
sm=0
for s in S.values():
    if not s.get('g'): continue
    q=''
    for grp in s['g']:
        ks={x[3] for x in grp if len(x)>3};m=[a for a,k in rel.get(s['id'],[]) if k==ks] or [a for a,k in rel.get(s['id'],[]) if ks&k]
        if not m: sm+=1
        q+=enc(w[('a',m[0])]) if m and n('a',m[0])>=8 else '..'
    out['g'][s['id']]=q
print('augment groups',tot,'without number',un,'unmapped',len(miss),miss[:12],'souv aug unmapped',sm)
print(D2.get('rate') and [(h['id'],len(pool(h)),len(D2['rate'][h['id']][0])//2) for h in list(H.values())[:3]])
# pairs measured together
pr=[(a[1],a[2],w[a][0],c[a]) for a in w if a[0] in('ss','is') and c[a]>=25 and abs(w[a][0])>=.021]
print(len(pr),'pairs');out['p']=' '.join(f"{x}+{y}{round(100*v):+d}" for x,y,v,_ in sorted(pr,key=lambda q:-q[2]))
# the strongest single runs: Clown to difficulty 5, where the monsters' health is alike
exec(open('fit.py').read().split('def dem')[0].split("exec(open('load.py').read())")[1])
best={};med={}
import statistics
for p in P:
    med.setdefault(p['h'],[]).append(p['md'])
    if p['d']>5 or len(p['it']&fin)<5: continue
    if p['h'] not in best or p['md']>best[p['h']]['md']: best[p['h']]=p
def tidy(l):return sorted(l,key=lambda i:-(I[i].get('c') or 0))
for h,p in best.items():
    r=g[p['m']];t=sum(r.get('rt') or [0]);share=p['md']/sum(q['md'] for q in r['p'])
    out['r'][h]=[round(p['md']/1000),round(statistics.median(med[h])/1000),round(p['md']/t) if t else 0,round(100*share),' '.join(tidy(p['it']&fin)[:7]),' '.join(p['s'])]
print({h:out['r'][h] for h in('sniper','axe','dazzle')},len(out['r']))
out['i']={h['id']:''.join(enc(g_('i',i)+g_('hi',h['id'],i)) for i in dict.fromkeys(h['it']+more.get(h['id'],[])+h['an']+list(h['si'])) if i in I and I[i].get('p')) for h in H.values()}
out['n']=[len(rows),len(P)]
L_=open('/tmp/work/u/app/data.json',encoding='utf-8',newline='').read().rstrip().split('\n')
L_=[l for l in L_ if '"t":"dmg"' not in l];assert L_[-1]==']'
x='{"t":"dmg","v":'+json.dumps(out,separators=(',',':'))+'}'
new='\n'.join(L_[:-1])+',\n'+x+'\n]\n';json.loads(new);open('/tmp/work/live/app/data.json','w',encoding='utf-8',newline='').write(new);print(len(x),x[:900])
