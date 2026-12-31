# How often each item was held, in all runs of a hero and in the runs with each souvenir: adds nt to the dmg line of data.json. One letter for each item: n = 2^(k/5)-1.
exec(open('rec3.py').read().split("if __name__")[0])
AL='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz';e=lambda n:AL[min(51,round(5*math.log2(1+n)))]
f='/tmp/work/live/app/data.json';L=open(f,encoding='utf-8',newline='').read().split('\n');i=next(i for i,l in enumerate(L) if '"t":"dmg"' in l);c=L[i].endswith(',');v=json.loads(L[i].rstrip(','));more={x['t']:x['v'] for x in D if 'v' in x}['more'];nt={}
for h in H.values():
    l=[k for k in dict.fromkeys(h['it']+more.get(h['id'],[])+h['an']+list(h['si'])) if k in I and I[k].get('p')];assert len(l)*2==len(v['v']['i'][h['id']]),h['id']
    K=[p for p in P if p['h']==h['id']];o={'':''.join(e(sum(k in p['it'] for p in K)) for k in l)}
    for s in sorted({s for p in K for s in p['s']}):
        q=[p for p in K if s in p['s']]
        if len(q)>=60: o[s+'*'+str(len(q))]=''.join(e(sum(k in p['it'] for p in q)) for k in l)
    nt[h['id']]=' '.join(f'{k}:{x}' for k,x in o.items())
v['v']['nt']=nt;L[i]=json.dumps(v,separators=(',',':'))+(',' if c else '');s='\n'.join(L);json.loads(s);open(f,'w',encoding='utf-8',newline='').write(s);print(len(json.dumps(nt)),nt['kunkka'][:300])
