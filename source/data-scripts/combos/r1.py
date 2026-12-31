exec(open('rec.py').read())
import sys
for h in hs:
    q,r=prep(h);t90=np.quantile(r,.9);o=[]
    A=['s:'+s for s in set(H[h]['so']+H[h]['fx'])]+[f'a:{i}' for i in range(len(H[h]['ab']))]
    for a in A:
        if a[0]=='a':Rec.thr=max(4,int(np.quantile([p['sk'][int(a[2:])] for p in q],.75)))
        n=[i for i,p in enumerate(q) if Rec.has(type('x',(),{'anc':a,'thr':getattr(Rec,'thr',0)})(),p)]
        if len(n)<15: continue
        hi,al=crossfit(h,a,q,r,2);o.append((hi,al,len(n),(r[n]>=t90).mean(),a+(f'>={Rec.thr}' if a[0]=='a' else '')))
    o.sort(reverse=True);print(h,len(q));print('\n'.join(f"   {(S[x[4][2:]]['n'] if x[4][0]=='s' else H[h]['ab'][int(x[4][2:].split('>')[0])]['n']+x[4][3:]):32s} n{x[2]:4d} with best build {100*(np.exp(x[0])-1):+.0f}%  all holders {100*(np.exp(x[1])-1):+.0f}%  top10 {100*x[3]:.0f}%" for x in o[:9]),flush=True)
