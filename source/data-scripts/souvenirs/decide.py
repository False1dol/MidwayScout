from r2 import *
import pickle,sys
from multiprocessing import Pool
T=json.load(open('tags.json'));ix,w,C,sig=pickle.load(open('fin.pkl','rb'))
VW=np.array([.7,.3]);Z=np.zeros(2)
cnt=collections.Counter();hc=collections.Counter()
for p in P:
    hc[p['h']]+=1
    for i in p['it']&fin: cnt[p['h'],i]+=1
BOOT={i for i in fin if any(q in i for q in('boots','treads','sabatons','greaves'))}
def inside(t,i): return any(x==i or inside(x,i) for o in I[t].get('p') or [] for x in o)
poolI={h:[i for i in fin if cnt[h,i]/hc[h]>=.03 and (I[i].get('c') or 0)>=3300] for h in H}
INS={(a,b) for a in fin for b in fin if a!=b and inside(a,b)}
poolS={h:[s for s in dict.fromkeys(H[h]['so']+H[h]['fx']) if s in S] for h in H}
def g(*k): j=ix.get(k);return w[j] if j is not None else Z
def okb(b): return sum(i in BOOT for i in b)<=1 and sum(I[i]['c'] for i in b)<=31500 and not any((x,y) in INS for x in b for y in b)
def terms(h,s,its,own_n,sk):
    """features of this player that a choice about s changes"""
    f=collections.Counter()
    f['cost','cost']+=sum(I[i]['c'] for i in its)/10000
    for i in its: f['i',i]+=1;f['hi',h,i]+=1
    for k,c in sk.items(): f['hk',h,k]+=min(c,10)/4
    if s:
        gen=not S[s].get('h');f['s',s]+=1
        if gen: f['hs',h,s]+=1
        c=min(own_n,5)/4
        f['ks0','all']+=c;f['ks',s]+=c
        if gen: f['hks',h,s]+=c
        c=min(sum(sk.get(x,0) for x in own[s]),10)/4
        if own[s]: f['sk0','all']+=c;f['sks',s]+=c
        if gen:
            st=stats(h,its);R_=st['A']*st['S']*.65*ph*1.5+st['mag']*700+350;ng=len(S[s].get('g') or []) or 1
            q=(own_n/2,own_n/2) if ng>1 else (own_n,0);x=math.log1p(mech(s,st,q)/R_);f['mx','mx']+=x;f['mxs',s]+=x
        v=sum(T['it'][s].get(i,0) for i in its)/3;f['tg','item']+=v;f['tgs',s]+=v
        if gen: f['tg','gen']+=v
        for i in its: f['is',i,s]+=1
        ab=T['ab'][h].get(s) or []
        f['tg','skill']+=sum(a*min(sk.get(H[h]['ab'][j]['n'],0),6) for j,a in enumerate(ab))/6
    return f
def names(f):
    o={}
    for k,v in f.items():
        j=ix.get(k)
        if j is not None and v: o[j]=o.get(j,0)+v
    return o
def val(f): return sum((w[j]*v for j,v in names(f).items()),Z)
def search(h,s,own_n,sk,start,passes=4):
    b=list(start);cur=val(terms(h,s,b,own_n,sk))@VW
    for _ in range(passes):
        ch=False
        for k in range(len(b)):
            best=None
            for i in poolI[h]:
                if i in b: continue
                c=b[:k]+[i]+b[k+1:]
                if not okb(c): continue
                v=val(terms(h,s,c,own_n,sk))@VW
                if v>cur+1e-6 and (best is None or v>best[0]): best=(v,c)
            if best: cur,b=best;ch=True
        if not ch: break
    return b
def hero(h):
    base=[];
    for i in sorted(poolI[h],key=lambda i:-cnt[h,i]):
        if len(base)<6 and okb(base+[i]): base.append(i)
    sks=[a['n'] for a in H[h]['ab'] if a['g']];hk=lambda k:g('hk',h,k)@VW
    top=sorted(sks,key=lambda k:-hk(k))[:2]
    U=search(h,None,0,{},base);out={}
    usk={k:4 for k in top}
    for s in poolS[h]:
        if own[s]:
            os_=sorted([x for x in own[s] if x in sks],key=lambda k:-hk(k))[:2]
            ask={}
            for k in (os_ or top): ask[k]=8/len(os_ or top)*.75
            rest=[k for k in top if k not in ask][:1]
            if rest: ask[rest[0]]=2
            else:
                for k in ask: ask[k]+=2/len(ask)
        else: ask={k:4 for k in top}
        # the same number of augments both ways: 4 for the souvenir, or 4 more on the best skills
        f0=terms(h,s,U,0,{k:v+2 for k,v in usk.items()});B_=search(h,s,4,ask,U);f1=terms(h,s,B_,4,ask)
        fn=terms(h,None,U,0,{k:v+2 for k,v in usk.items()})
        d=names(f1);
        for j,v in names(f0).items(): d[j]=d.get(j,0)-v
        js=list(d);vv=np.array([d[j] for j in js]);se=math.sqrt(max(0,vv@C[np.ix_(js,js)]@vv))*sig
        ga=val(f1)-val(f0);e0=val(f0)-val(fn);n=sum(1 for p in P if p['h']==h and s in p['s']);na=sum(1 for p in P if p['h']==h and s in p['s'] and p['ra'][s]>=3)
        # what the items alone add on this road
        fi=terms(h,s,U,4,ask);gi=val(f1)-val(fi)
        out[s]=dict(e=e0.tolist(),g=ga.tolist(),se=se.tolist(),gi=gi.tolist(),items=B_,swap=[i for i in B_ if i not in U],out=[i for i in U if i not in B_],n=n,na=na,sk=ask)
    return h,dict(U=U,top=top,s=out)
if __name__=='__main__':
    with Pool(4) as p: R=dict(p.imap_unordered(hero,H))
    json.dump(R,open('dec.json','w'))
    G=np.array([v['g'] for r in R.values() for v in r['s'].values()]);E=np.array([v['e'] for r in R.values() for v in r['s'].values()]);SE=np.array([v['se'] for r in R.values() for v in r['s'].values()])
    for q in(G,E,SE): print(np.percentile(q,[5,25,50,75,95],axis=0).round(3).tolist())
    for h in('sniper','lina','axe','dark_seer','legion_commander'):
        r=R[h];print(h,r['U'],r['top'])
        for s,v in sorted(r['s'].items(),key=lambda x:-(np.array(x[1]['e'])+np.array(x[1]['g']))@VW)[:10]: print('   ',s,'e',np.round(v['e'],2),'g',np.round(v['g'],2),'se',np.round(v['se'],2),'n',v['n'],v['na'],'+',v['swap'],'-',v['out'])
