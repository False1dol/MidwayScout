# blend in what outside sites publish: dotacounterpick.com (win boost of late items, best first and later souvenirs, effect of each augment) and midwaymadness.org (top souvenirs per hero, antique priority)
import json,sys
sys.path.insert(0,'/tmp/work')
import mkiv
from mkiv import out,sv,H,I,e,clamp
X=json.load(open('ext/ext.json'))
X['keeper_of_the_light']['a']['2,1']=.4;X['keeper_of_the_light']['a']['2,2']=.3
PR={'dc_apex':3,**{k:-1 for k in('dc_book_of_the_dead','dc_slippers_of_the_abyss','treads_of_ermacor','dc_giants_ring','dc_elven_tunic','dc_trident','dc_princes_knife','dc_penta_edged_sword','dc_devils_will','dc_khanda')}}
R={};A={};M={}
for h,x in X.items():
    v=dict(out[h]);t=lambda b,c:46+clamp(b-(-.5+1.02*c/1000),-7,8)*2.5+(e(c)+4.2)*1.15
    m=min(x['i'].values())
    for k in v:
        c=I[k]['c'];pk=H[h]['si'].get(k,[0])[0]
        if k in x['i']:v[k]=v[k]*.55+(t(x['i'][k],c)+4+min(pk,70)*.15)*.45
        else:
            top=t(m,c)+min(pk,70)*.3 # it did not make the six best, so its boost is smaller than theirs
            if v[k]>top:v[k]=v[k]*.7+top*.3
        v[k]=round(clamp(v[k]+PR.get(k,0),8,95))
    more=[k for k in x['i'] if k not in v] # seen in winning runs, but missing from the item list of this hero
    if more:
        M[h]=more;ids=list(dict.fromkeys(H[h]['it']+more+H[h]['an']+list(H[h]['si'])))
        for k in more:v[k]=round(clamp(46*.55+(t(x['i'][k],I[k]['c'])+4)*.45,8,95))
        old=v;v={k:old[k] for k in ids if k in old}
    q=dict(sv[h])
    for k in q:
        b=max([0]+[[8,6,5][x[f].index(k)] for f in('st','la') if k in x[f]])+(2 if k in x['st'] and k in x['la'] else 0)+(4 if k in x['mm'] else 0)
        q[k]=round(clamp(q[k]+b,8,95))
    R[h]=[''.join('%02d'%n for n in v.values()),''.join('%02d'%n for n in q.values())]
    # one letter per augment: m is 0.0, each step is 0.1 up to 1.2; a dot is not measured
    A[h]='/'.join(''.join('.' if f'{i},{j}' not in x['a'] else chr(ord('m')+round(clamp(x['a'][f'{i},{j}'],-1.2,1.3)*10)) for j in range(len(a['g']))) for i,a in enumerate(H[h]['ab']))
L=[l for l in open('u/app/data.json',encoding='utf-8',newline='').read().rstrip().split('\n')]
new=json.dumps({'t':'rate','v':R},separators=(',',':'));al=json.dumps({'t':'augx','v':A},separators=(',',':'))
i=[n for n,l in enumerate(L) if l.startswith('{"t":"rate"')];assert len(i)==1 and L[-1]==']'
L[i[0]]=new+(',' if L[i[0]].endswith(',') else '')
ml=json.dumps({'t':'more','v':M},separators=(',',':'));L[-2]=L[-2]+',';L[-1:]=[al+',',ml,']']
open('live/app/data.json','w',encoding='utf-8',newline='').write('\n'.join(L)+'\n');json.loads('\n'.join(L));print(len(new),len(al),ml);open('ext/rate2.txt','w').write(new);open('ext/augx.txt','w').write(al+',\n'+ml)
