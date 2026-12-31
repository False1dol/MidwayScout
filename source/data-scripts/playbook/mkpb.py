# playbook line for data.json: python3 mkpb.py PLAYBOOK_DIR DATA_IN DATA_OUT
import sys,json,re
P,A,B=sys.argv[1:4]
L=[l.strip() for l in open(A) if '"t":"pb"' not in l[:12]]
X=[json.loads(l.rstrip(',')) for l in L if len(l)>3]
S={d['id']:d for d in X if d['t']=='souv'};H={d['id']:d for d in X if d['t']=='hero'};I={d['id']:d for d in X if d['t']=='item'}
J={r['id']:r for r in json.load(open(P+'/site/playbook.json'))}
key=lambda x:x['l'] if isinstance(x,dict) else x
o={};miss=[]
for f in('gen.txt','hero.txt'):
    for l in open(P+'/'+f):
        l=l.rstrip('\n')
        if not l:continue
        i,c,why,how,hs,it,au,pa,catch=l.split('|');j=J[i];h=S[i].get('h');ks=[]
        for a in(au.split(';') if h else au.split()):
            if re.fullmatch(r'v\d+',a):
                assert int(a[1:])<len(S[i]['g']),(i,a);ks.append(f's:{i}:{a[1:]}');continue
            s,_,n=a.partition(': ');m=[(x,y) for x,ab in enumerate(H[h]['ab']) if ab['n']==s for y,g in enumerate(ab['g']) if any(z[0]==n for z in key(g))]
            if not m:miss.append((i,a,[[z[0] for z in key(g)] for ab in H[h]['ab'] if ab['n']==s for g in ab['g']]));continue
            ks.append(f'a:{h}:{m[0][0]}:{m[0][1]}')
        assert all(x in I for x in it.split());ps=[x.split(':',1) for x in pa.split(';') if x];assert all(p[0] in S for p in ps)
        o[i]=['S' if c=='B' else c,j['ev'],j['num'],j['av'],why,how,hs.split(),it.split(),ks,ps,catch,[x[2] for x in j['st']],[j['best'][0],round(j['best'][1]/1e6,2)]]
print(len(o),'missing',miss)
src=open(P+'/multi.py').read();ns={};exec(src,ns)
html=open(P+'/site/index.html').read();m=json.loads(re.search(r'const M=(\{.*?\}),\$=',html,re.S).group(1))
pb={'s':o,'eng':m['eng'],'clash':m['clash'],'trio':{t['h']:[t['s'],t['t'],t['n2'],t['a2']] for t in m['trio']}}
line=json.dumps({'t':'pb','v':pb},ensure_ascii=False,separators=(',',':'));print(len(line),len(pb['trio']),len(pb['clash']))
k=max(n for n,l in enumerate(L) if len(l)>3);L[k]=L[k].rstrip(',')+',';L.insert(k+1,line)
open(B,'w',newline='\n').write('\n'.join(L)+'\n');json.load(open(B))
