exec(open('rec.py').read())
# own augments of a held souvenir: 0-1, 2-4, 5+
o=[]
for h in hs:
    q,r=prep(h)
    for s in set(H[h]['so']+H[h]['fx']):
        b=[[],[],[]]
        for i,p in enumerate(q):
            if s in p['s']: c=p['sv'][s];b[0 if c<2 else 1 if c<5 else 2].append(r[i])
        if len(b[2])>=6: o.append((np.mean(b[2]),h,S[s]['n'],[f"{len(x)}:{100*(np.exp(np.mean(x))-1):+.0f}%" if x else '-' for x in b]))
for x in sorted(o,reverse=True): print(*x[1:])
