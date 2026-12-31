import sys;sys.path.insert(0,'/tmp/w')
from m import *
import pickle
res=pickle.load(open('/tmp/w/res.pkl','rb'));h=np.array([p['h'] for p in P])
# characters: value v (in 0.01) sits at 45+v in this alphabet, so 'Z..' is easy to read back
AL=''.join(chr(c) for c in range(35,127) if chr(c) not in '\\<&');MID=len(AL)//2
cl=[0,0]
def enc(x):
    v=int(round(float(x)*100));cl[1]+=1;cl[0]+=abs(v)>MID-1;return AL[max(0,min(len(AL)-1,MID+v))]
items=sorted(i for i in I if (i in fin or i=='blink') and any(('i',i) in r[0] for r in res));souv=sorted(S)
U=[res[0],res[2],res[4]]
def g_(k): return [U[b][1][U[b][0][k]][j] if k in U[b][0] else 0. for b in range(3) for j in (0,1)]
E6=lambda k:''.join(enc(x) for x in g_(k))
out=dict(al=AL,f=[.08,.5,1],i=' '.join(items),s=' '.join(souv),h=list(H))
r4=lambda l:[round(float(x),3) for x in l]
out['b0']=r4([U[b][2][j]+U[b][1][U[b][0][('1',)]][j] for b in range(3) for j in (0,1)])
out['H']={x:r4(g_(('h',x))) for x in H};out['d']=[r4(g_(('d',k))) for k in range(1,7)]
for k in('dl','cost','na'): out[k]=r4(g_((k,)))
out['M']={x:r4(np.array(g_(('m',x)))) for x in H}
# a team whose heroes are not known counts as three average ones
c=collections.Counter(h);avg=sum(c[x]*np.array(g_(('m',x))) for x in H)/len(P);out['m0']=r4(avg)
hard=[np.log(min(p['diff'],30)/6) for p in P if p['diff']>=6];out['dl0']=round(float(np.mean(hard)),3)
out['iw']=''.join(E6(('i',i)) for i in items);out['sw']=''.join(E6(('s',s)) for s in souv);out['ks']=''.join(E6(('ks',s)) for s in souv)
out['hi']={x:''.join(E6(('hi',x,i)) for i in items) for x in H};out['hs']={x:''.join(E6(('hs',x,s)) for s in souv) for x in H}
out['hk']={x:''.join(E6(('hk',x,i)) for i in range(len(H[x]['ab']))) for x in H}
out['q']=[r4(np.percentile(r[3][:,0],[10,90])) for r in U];sd=res[4][3][:,0].std()
out['hq']={x:round(float(np.clip(res[4][3][h==x,0].std()/sd,.7,1.5)),2) for x in H};out['sd']=round(float(sd),3)
out['mid']={x:[round(float(np.median([p[k] for p in P if p['h']==x and p['diff']==5]))/1000) for k in('md','bd')] for x in H}
# last hits
ST={}
for l in open(R+'raw/stats.jsonl'):
    r=json.loads(l)
    for p in r['p']: ST[r['id'],hid(p['h'])]=p['lh']
for r in g:
    for p in r['p']:
        if p.get('lh') is not None: ST[r['id'],hid(p['h'])]=p['lh']
lh=np.array([ST.get((g[p['m']]['id'],p['h']),0) for p in P])
out['lh']={x:round(float(np.exp(np.mean(np.log(lh[(h==x)&(lh>0)]))))) for x in H};out['lb']=.62
# recorded runs of each hero: difficulty (1-6), damage in thousands (two characters), items, |, souvenirs
C=''.join(chr(c) for c in range(48,127) if chr(c) not in '\\<&|');assert len(C)*len(C)>5000
print(len(C),len(items),len(souv));C2=C+''.join(chr(c) for c in range(0xC0,0x180))
ip={i:C2[k] for k,i in enumerate(items)};sq={s:C2[k] for k,s in enumerate(souv)}
out['c']=C2[:max(len(items),len(souv),len(C))];n=len(C);out['cn']=n;runs={};tot=0
for x in H:
    l=sorted((p for p in P if p['h']==x),key=lambda p:-p['t'])[:450];tot+=len(l);o=[]
    for p in l:
        v=min(n*n-1,round(p['md']/1000));o.append(str(min(p['diff'],6))+C[v//n]+C[v%n]+''.join(ip[i] for i in sorted(set(p['it'])) if i in ip and i in fin)+'|'+''.join(sq[s] for s in p['s']))
    runs[x]=' '.join(o)
out['r']=runs;out['n']=[len(g),len(P),tot]
line=json.dumps({'t':'fc','v':out},ensure_ascii=False,separators=(',',':'))
open('/mnt/project-files/midway-live/forecast/fc-line.json','w',encoding='utf-8',newline='').write(line+'\n')
print('bytes',len(line.encode()),'runs',len(json.dumps(runs)),'clipped',cl)
# check values for the page
rs=np.random.RandomState(5);T=[]
for n_ in rs.randint(0,len(P),60):
    p=P[n_];b=rs.randint(0,3);rows=[(p,)+mask(p,[.08,.5,1][b],rs)];F,w,mu,_=U[b];X,_=feats(rows,('m','a'),F);v=(X@w+mu)[0]
    _,it,s,a,c_=rows[0];T.append(dict(h=p['h'],b=int(b),diff=p['diff'],mates=p['mates'],it=it,s=s,a=[list(q) for q in a],c=c_,v=[float(x) for x in v]))
json.dump(T,open('/tmp/w/check.json','w'))
