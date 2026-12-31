from decide import *
R=json.load(open('dec.json'))
IS={k:v for k,v in ix.items() if k[0]=='is'}
def itemrank(s):
    hs=[h for h in H if s in poolS[h]];pl=collections.Counter()
    for h in hs:
        for i in poolI[h]: pl[i]+=1
    o={}
    for i in pl:
        if len(hs)>3 and pl[i]<max(3,len(hs)*.15): continue
        m=0
        if not S[s].get('h'):
            for h in hs[:]:
                if i not in poolI[h]: continue
                U=[x for x in R[h]['U'] if x!=i][:5];f=lambda b:(lambda st:math.log1p(mech(s,st,(2,2))/(st['A']*st['S']*.65*ph*1.5+st['mag']*700+350)))(stats(h,b));m+=f(U+[i])-f(U)
            m/=pl[i]
        tg=T['it'][s].get(i,0);me=(w[ix['is',i,s]]@VW if('is',i,s) in ix else 0)
        o[i]=(1.6*m+.055*tg/1.5+me*1.0,m,tg,me)
    return sorted(o.items(),key=lambda x:-x[1][0])
if __name__=='__main__':
    for s in S:
        hs=[h for h in H if s in poolS[h]]
        l=itemrank(s);v=sorted(((np.array(R[h]['s'][s]['e'])@VW,np.array(R[h]['s'][s]['g'])@VW,h) for h in hs),key=lambda x:-(x[0]+x[1]))
        print(s,'| IT',' '.join(f'{i}:{100*q[0]:.0f}' for i,q in l[:8]),'| LOW',' '.join(i for i,q in l[-2:]),'| HE' if len(v)>1 else '|',' '.join(f'{h}:{100*a:.0f}+{100*b:.0f}' for a,b,h in v[:7]))
