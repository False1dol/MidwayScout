import json
B=json.load(open('merged.json'));C=json.load(open('content.json'))
for e in C['elites']:
    if e['n']=='Reviving': e['d']='Burst it before the skeletons add up.'
rows=[]
st=lambda x:x[5:] if x.startswith('item_') else x
for h in B['heroes'].values():
    h['it']=[st(x) for x in h['it']];h['an']=[st(x) for x in h['an']];h['si']={st(a):b for a,b in h['si'].items()}
for v in B['items'].values():
    if v.get('p'): v['p']=[[st(x) for x in p] for p in v['p']]

for k,v in C.items(): rows.append(dict(t=k,v=v))
for k,v in B['heroes'].items(): rows.append(dict(t='hero',id=k,**v))
def clean(v): return {a:b for a,b in v.items() if b not in (None,[],'')}
for x in ('item_tranquil_boots','item_boots_of_bearing'): B['items'].pop(x)
for k,v in B['items'].items(): rows.append(dict(t='item',id=k[5:],**clean(v)))
for k,v in B['souv'].items(): v['tip']=v.pop('t',None); rows.append(dict(t='souv',id=k,**clean(v)))
s='[\n'+',\n'.join(json.dumps(r,ensure_ascii=False,separators=(',',':')) for r in rows)+'\n]\n'
open('site/data.json','w').write(s);print(len(s),len(rows))
