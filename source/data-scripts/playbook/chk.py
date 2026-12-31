import json,sys
D=json.load(open('/root/w/MidwayLive/app/data.json'))
S={};H={};I={}
for d in D:
    t=d.get('t') or d.get('type') or d.get('k')
    if t=='souv':S[d['id']]=d
    elif t=='hero':H[d['id']]=d
    elif t=='item':I[d['id']]=d
def chk(fn,gen):
    ids=[]
    for l in open(fn):
        l=l.rstrip('\n')
        if not l:continue
        p=l.split('|');n=9
        if len(p)!=n: print('FIELDS',p[0],len(p));continue
        i=p[0];ids.append(i)
        if i not in S:print('NOSOUV',i);continue
        hs=p[4].split() if gen else [S[i].get('h')]
        for h in hs:
            if h not in H:print(i,'NOHERO',h);continue
            if i not in H[h]['so']+H[h]['fx']:print(i,'pool',h)
        for it in p[5].split():
            if it not in I:print(i,'NOITEM',it)
            elif not I[it].get('p'):print(i,'part?',it,I[it].get('c'))
        for x in p[7].split(';'):
            if not x:continue
            q=x.split(':')[0]
            if q not in S:print(i,'NOPARTNER',q);continue
            ok=[h for h in H if q in H[h]['so']+H[h]['fx'] and i in H[h]['so']+H[h]['fx'] and (gen or h in hs)]
            if not ok:
                print(i,'partner not avail',q,'| on',hs, '| ph',S[q].get('h'))
        if '—' in l:print('dash',i)
    return ids
if __name__=='__main__':
    print({k:len(v) for k,v in dict(S=S,H=H,I=I).items()})
    g=chk('gen.txt',True)
    print(len(g),'missing',[i for i in S if not S[i].get('h') and i not in g])
