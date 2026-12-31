import json,math,statistics as S
R=json.load(open('/home/user/umidsodikov/midway-of-madness-plus/data/run_stats.json'))['heroes']
d=json.load(open('/tmp/work/live/app/data.json'))
H={x['id']:x for x in d if x['t']=='hero'};I={x['id']:x for x in d if x['t']=='item'}
rows=[]
for h in H:
    r=R['npc_dota_hero_'+h];b=r['wy']/r['wn']*100
    for k,(g,w,n) in r['items'].items():
        k=k[5:]
        if k in I and I[k].get('p') and n>=60: rows.append([h,k,I[k]['c'],w/g*100-b,n,g/r['wn']*100])
def fitline(P):
    # weighted, price curve in pieces of 1000 gold, monotone by smoothing
    xs=[600,1500,2500,3500,4500,5500,6500,8000];ys=[]
    for x in xs:
        W=[(min(p[4],4000)*math.exp(-((p[2]-x)/700)**2),p[3]) for p in P];s=sum(a for a,_ in W);ys.append(sum(a*b for a,b in W)/s)
    return xs,ys
xs,ys=fitline(rows);print([(x,round(y,1)) for x,y in zip(xs,ys)])
def e(c):
    if c<=xs[0]:return ys[0]
    for i in range(1,len(xs)):
        if c<=xs[i]:t=(c-xs[i-1])/(xs[i]-xs[i-1]);return ys[i-1]*(1-t)+ys[i]*t
    return ys[-1]
if __name__=='__main__':
    from collections import defaultdict
    G=defaultdict(list)
    for r in rows:G[r[1]].append((r[3]-e(r[2]),r[4],r[5],r[0]))
    for k in sorted(G,key=lambda k:-sum(x[0]*x[1] for x in G[k])/sum(x[1] for x in G[k])):
        n=sum(x[1] for x in G[k]);m=sum(x[0]*x[1] for x in G[k])/n;print(k,I[k]['c'],len(G[k]),n,'adj %.1f sd %.1f'%(m,S.pstdev([x[0] for x in G[k]])))
    for h in('sniper','kunkka','crystal_maiden','lina'):
        q=sorted([(round(r[3]-e(r[2]),1),r[1],r[4],round(r[5],1),round(r[3],1)) for r in rows if r[0]==h],reverse=True);print('##',h,q[:22],'\n   LOW',q[-12:])
