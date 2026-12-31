import json,sys
sys.path.insert(0,'/tmp/work')
from mkstat import R,H,I,rows,e,d
clamp=lambda x,a,b:max(a,min(b,x))
T={}
for h,k,c,dw,n,pk in rows:T.setdefault(h,{})[k]=((dw-e(c))*n/(n+400),pk)
# price line of the smaller, stronger sample
line=lambda c:-.5+1.02*c/1000
# mean residual of an item over all heroes: what a hero without records starts from
from collections import defaultdict
G=defaultdict(lambda:[0,0])
for h,k,c,dw,n,pk in rows:G[k][0]+=(dw-e(c))*min(n,3000);G[k][1]+=min(n,3000)
out={};dump={}
for h,x in H.items():
    v={}
    ids=[i for i in dict.fromkeys(x['it']+x['an']+list(x['si'])) if i in I and I[i].get('p')]
    for i in ids:
        c=I[i]['c'];a=T.get(h,{}).get(i);s=x['si'].get(i)
        r=pk=None
        if a:r,pk=a[0],a[1]
        if s:
            n=x['smp']*s[0]/100;r1=(s[1]-x['b']-line(c))*n/(n+200)
            r=r1 if r is None else .5*r+.5*r1;pk=s[0] if pk is None else .5*pk+.5*s[0]
        if s is None and r is not None:r=min(r*.75,6) # not among the ten usual buys of the stronger players
        if r is None:
            g=G.get(i);r=(g[0]/(g[1]+2000)*.6-1.5) if g else -2;pk=0
        v[i]=round(clamp(46+clamp(r,-7,8)*2.5+(e(c)+4.2)*1.15+min(pk,70)*.3-(3 if pk<1 else 0),8,95))
    out[h]=v
# souvenirs: a hero's own record, pulled towards how the souvenir does on every other hero
SG=defaultdict(lambda:[0,0])
for h,x in H.items():
    for k,s in x['ss'].items():
        n=x['smp']*s[0]/100;SG[k][0]+=(s[1]-x['b'])*n;SG[k][1]+=n
sv={}
for h,x in H.items():
    q={}
    for k in dict.fromkeys(x['so']+x['fx']):
        s=x['ss'].get(k);n=x['smp']*s[0]/100 if s else 0;dw=(s[1]-x['b']) if s else 0
        g=SG[k];on=g[1]-n;mu=(g[0]-dw*n)/(on+350)*(1 if s else .7) if on>0 else 0
        r=(dw*n+mu*140)/(n+140)
        q[k]=round(clamp((47 if s else 41)+clamp(r,-9,12)*2.2+(min(s[0],25)*.35 if s else 0),8,95))
    sv[h]=q
if __name__=='__main__':
    j=lambda v:''.join('%02d'%n for n in v.values())
    x=json.dumps({'t':'rate','v':{h:[j(out[h]),j(sv[h])] for h in H}},separators=(',',':'))
    a=open('/tmp/work/u/app/data.json',encoding='utf-8',newline='').read();assert a.endswith('\n]\n') or a.endswith('\n]'),repr(a[-5:])
    t=a.rstrip();open('/tmp/work/live/app/data.json','w',encoding='utf-8',newline='').write(t[:-2]+',\n'+x+'\n]\n')
    open('/tmp/work/rate.txt','w').write(x);print(len(x))
