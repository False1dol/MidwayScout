# Item values and item-with-souvenir pairs from ONE fit that also holds the style terms, so that nothing counts twice. Rewrites i, cx and adds q in the dmg line.
exec(open('tri2.py').read().split("if __name__")[0])
on=base+['cx','is'];al=np.ones(len(P),bool);w1=slv(al,on,LAM)
yb=np.log([p['bd'] for p in P]);Yall=Y;Y=dem(yb[:,None])[:,0];w2=slv(al,on,LAM);Y=Yall
A_={k:(float(w1[j]),float(w2[j])) for j,k in enumerate(names)};z0=(0.,0.)
AL='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz';enc=lambda v:''.join(AL[max(0,min(51,13+int(round(x/.025))))] for x in v)
f='/tmp/work/live/app/data.json';L=open(f,encoding='utf-8',newline='').read().split('\n');i=next(i for i,l in enumerate(L) if '"t":"dmg"' in l);c=L[i].endswith(',');v=json.loads(L[i].rstrip(','));d=v['v'];more={x['t']:x['v'] for x in D if 'v' in x}['more']
new={};cc=[]
for h in H.values():
    l=[k for k in dict.fromkeys(h['it']+more.get(h['id'],[])+h['an']+list(h['si'])) if k in I and I[k].get('p')]
    q=[tuple(a+b for a,b in zip(A_.get(('i',k),z0),A_.get(('hi',h['id'],k),z0))) for k in l];new[h['id']]=''.join(enc(x) for x in q);assert len(new[h['id']])==len(d['i'][h['id']])
    o=[ord(x) for x in d['i'][h['id']][::2]];cc.append(np.corrcoef([x[0] for x in q],[x-65 if x<97 else x-71 for x in o])[0,1])
print('agreement with the values before, per hero',np.round(cc,2))
d['i']=new
nis=collections.Counter();[nis.update((it,s) for it in p['it']&fin for s in p['s']) for p in P]
q=[(k[1],k[2],round(1000*a),round(1000*b)) for k,(a,b) in A_.items() if k[0]=='is' and k[1] in fin and nis[(k[1],k[2])]>=15 and max(abs(a),abs(b))>=.008]
print(len(q),'pairs');o=collections.defaultdict(list)
for it,s,a,b in q:o[s].append(f'{it}.{a}.{b}')
d['q']={s:' '.join(x) for s,x in o.items()}
d['p']=' '.join(x for x in d['p'].split(' ') if (m:=re.match(r'(\w+)\+(\w+?)([+-]\d+)$',x)) and m[1] not in I and m[2] not in I)
print(len(d['p'].split()),'souvenir pairs kept',len(json.dumps(d['q'])))
print('cx',A_[('cx',0)],A_[('cx',1)]);d['cx']['a']=[round(1e4*x/20,1) for x in A_[('cx',0)]];d['cx']['s']=[round(1e4*x/20,1) for x in A_[('cx',1)]]
print({k:q_ for k,q_ in d['cx'].items() if k!='m'})
L[i]=json.dumps(v,separators=(',',':'))+(',' if c else '');s='\n'.join(L);json.loads(s);open(f,'w',encoding='utf-8',newline='').write(s)
