import sys,json,re,pickle,numpy as np
sys.path.insert(0,'/root/w/pb');from chk import S,H,I
from multi import *
import chk
M=pickle.load(open('/root/w/an/m.pkl','rb'));P,rr=M['P'],M['rr']
pct=lambda x:int(round(100*(np.exp(x)-1)))
by={}
for n,p in enumerate(P):
    for s in p['s']:by.setdefault(s,[]).append(n)
def dq(l):return re.sub(r'\s+',' ',l).strip()
out=[]
order=[]
rows=[(l.rstrip('\n').split('|')) for f in('gen.txt','hero.txt') for l in open('/root/w/pb/'+f) if l.strip()]
assert len(rows)==184 and len({r[0] for r in rows})==184
flat=lambda s:[[x[0] for x in gg] for gg in s['g']]
heads={'v':1}
def aug(i,a,hs):
    if a[0]=='v' and a[1:].isdigit():
        g=S[i]['g'][int(a[1:])];return {'l':[[x[0],('+' if not str(x[1][3]).startswith('-') else '')+str(x[1][3])+('%' if x[2] else '')] for x in g if str(x[1][3])!='0'][:3]}
    s,_,n=a.partition(': ');return {'n':n,'k':s}
EV={}
for i,c,why,how,hs,it,au,pa,catch in rows:
    s=S[i];c='S' if c=='B' else c;h_=s.get('h')
    ix=np.array(by[i]);dz=np.array([P[n]['sv'][i] for n in ix])
    av=pct(rr[ix].mean());st=[]
    hasaug=bool(s['g'])
    for lab,a,b in(('none',0,1),('1',1,2),('2 to 3',2,4),('4 or more',4,99)):
        q=(dz>=a)&(dz<b);st.append([lab,int(q.sum()),pct(rr[ix][q].mean()) if q.sum()>=5 else None])
    hi=st[3]
    good=(av>=8 and len(ix)>=50) or (hi[2] is not None and hi[2]>=15 and hi[1]>=10)
    bad=av<=-10 and not good
    ev='yes' if good else 'no' if bad else 'mid'
    b=max(ix,key=lambda n:rr[n]);p=P[b]
    r=dict(id=i,n='Axe (souvenir)' if i=='counter_helix' else s['n'],c=c,h=s.get('h') or '',hs=hs.split(),pool=[h for h in H if i in H[h]['so']+H[h]['fx']] if not s.get('h') else [s['h']],
      d=dq(s['d']),why=why,how=how,it=[I[x]['n'] for x in it.split()],
      au=[aug(i,a,hs) for a in (au.split(';') if h_ else au.split()) if a],pa=[],catch=catch,ev=ev,num=len(ix),av=av,st=st if hasaug else [],
      best=[p['h'],int(p['md']),round(float(np.exp(rr[b])),1),[t for t in p['s'] if t!=i]],
      eng=[k for k,e in enumerate(ENG) if i in e[3].split()])
    for x in pa.split(';'):
        q,_,w=x.partition(':');
        ok=[h for h in H if q in H[h]['so']+H[h]['fx'] and i in H[h]['so']+H[h]['fx']];assert ok,(i,q)
        r['pa'].append([q,w,ok if len(ok)<=3 else []])
    for t in(why,how,catch):assert '—' not in t and t.strip(),i
    out.append(r)
for e in ENG:
    for x in e[3].split():assert x in S,x
for a,b,t in CLASH:
    assert a in S and b in S and t,(a,b)
OK=[c for c in CLASH if any(c[0] in H[h]['so']+H[h]['fx'] and c[1] in H[h]['so']+H[h]['fx'] for h in H)]
print('dropped',[c[:2] for c in CLASH if c not in OK]);CLASH=OK
tr=[]
assert set(TRIO)==set(H),set(H)-set(TRIO)
for h,(ss,t) in TRIO.items():
    ss=ss.split()
    for x in ss:assert x in H[h]['so']+H[h]['fx'],(h,x)
    k=[n for n,p in enumerate(P) if p['h']==h and sum(x in p['s'] for x in ss)>=2]
    k3=[n for n in k if all(x in P[n]['s'] for x in ss)]
    tr.append(dict(h=h,s=ss,t=t,n2=len(k),a2=pct(rr[k].mean()) if len(k)>=8 else None,n3=len(k3)))
    print(h,ss,len(k),tr[-1]['a2'],len(k3))
cnt=[sum(1 for p in P if len(p['s'])==k) for k in(1,2,3,4)]+[sum(1 for p in P if len(p['s'])>=5)]
med=[int(np.median([p['md'] for p in P if len(p['s'])==k])) for k in(1,2,3,4)]
print(cnt,med,{e:sum(r['ev']==e for r in out) for e in('yes','mid','no')})
import collections;print(collections.Counter(r['c'] for r in out))
open('/root/w/pb/site/playbook.json','w').write('[\n'+',\n'.join(json.dumps(r,ensure_ascii=False,separators=(',',':')) for r in out)+'\n]')
meta=dict(heroes={h:H[h]['n'] for h in sorted(H,key=lambda h:H[h]['n'])},eng=[e[:3]+(e[3].split(),) for e in ENG],clash=CLASH,trio=sorted(tr,key=lambda t:H[t['h']]['n']))
mj=json.dumps(meta,ensure_ascii=False,separators=(',',':'))
assert '</' not in mj
open('/root/w/pb/site/index.html','w').write(open('/root/w/pb/page.html').read().replace('/*META*/null',mj))
