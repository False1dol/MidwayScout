# How well items, souvenirs and augments fit together: adds lk (augments on a skill the souvenir uses) and cx (item style against build style) to the dmg line of data.json.
exec(open('syn3.py').read().split("run([]);run")[0])
import pickle
TT=T;ctx=[];sit=[]
for n,p in enumerate(P):
    h=p['h'];t=T[h];a=sum(c*(t['a'][int(q.split('.')[1])] or 0) for x,c in p['a'].items() if (q:=code(h,x)) and q[0]=='a');s=sum(t['s'].get(x) or 0 for x in p['s'])
    ctx.append((a,s));sit.append(sum((t['i'].get(i) or 0) for i in p['it']&fin))
C=np.array(ctx,float);IT=np.array(sit,float)
hix=np.array([hi[p['h']] for p in P]);mean=np.array([C[hix==k].mean(0) for k in range(len(hs))]);mi=np.array([IT[hix==k].mean() for k in range(len(hs))])
D_=C-mean[hix]
Z=np.c_[Q[:,[0,1,8]],D_*IT[:,None],D_];lam=np.r_[np.full(Z.shape[1],1.),lB,np.full(len(ak),20.)];X=np.c_[Z,B,AA];b,s,_=fit(dem(X),Y,lam)
print('link',b[2]*100,'aug×item',100*b[3],100*s[3],'souv×item',100*b[4],100*s[4],'cv',cv(X,lam)[0])
co=(b[3],b[4])
# by hero, does it hold
R=Y-dem(X)@b+dem(D_*IT[:,None])@b[3:5];V=dem(D_*IT[:,None])
E_=V@np.array(co)
print('per hero slope (1 = as measured over all):',{hs[k]:(round(float((E_[hix==k]*R[hix==k]).sum()/(E_[hix==k]**2).sum()),1)) for k in range(len(hs))})
val=D_@np.array(co);print('context per item step, percent: ',np.percentile(100*val,[2,10,50,90,98]))
lk=pickle.load(open('link.pkl','rb'));o=collections.defaultdict(list)
for (h,sv,j),(v,c) in lk.items(): o[h].append(f'{sv}.{j}.{max(0,round(1000*v))}')
f='/tmp/work/live/app/data.json';L=open(f,encoding='utf-8',newline='').read().split('\n');i=next(i for i,l in enumerate(L) if '"t":"dmg"' in l);c=L[i].endswith(',');v=json.loads(L[i].rstrip(','))
v['v']['lk']={h:' '.join(x) for h,x in o.items()};v['v']['cx']={'a':round(1e4*co[0],1),'s':round(1e4*co[1],1),'m':{hs[k]:[round(float(x),1) for x in mean[k]] for k in range(len(hs))}}
L[i]=json.dumps(v,separators=(',',':'))+(',' if c else '');s='\n'.join(L);json.loads(s);open(f,'w',encoding='utf-8',newline='').write(s);print(v['v']['cx']['m']['kunkka'],v['v']['cx']['a'],v['v']['cx']['s'],v['v']['lk']['kunkka'])
# plain comparison: Kunkka with Captain's Wheel
k=[n for n,p in enumerate(P) if p['h']=='kunkka' and 'captains_wheel' in p['s']];lg=np.log([P[n]['md'] for n in k]);dd=np.array([P[n]['d'] for n in k]);z=lg-np.array([lg[dd==d].mean() for d in dd]);ti=IT[k];rel=Y[k]
qs=np.percentile(ti,[33,67]);print('terciles',qs)
for nm,mk in(('right-click lean',ti<=qs[0]),('middle',(ti>qs[0])&(ti<=qs[1])),('spell lean',ti>qs[1])): print(nm,mk.sum(),'median dmg',np.median(np.exp(lg[mk])),'vs same difficulty %+.0f%%'%(100*(np.exp(z[mk].mean())-1)),'±%.0f'%(100*z[mk].std()/mk.sum()**.5),'vs team %+.0f%%'%(100*(np.exp(rel[mk].mean())-1)),'augs on Torrent/Ghostship',np.mean([Q[n,8] for n,m in zip(k,mk) if m]))
li=Q[k,8]
for lo,hi_ in((0,3),(4,7),(8,99)):
    m=(li>=lo)&(li<=hi_);
    for nm,mk in(('rc',ti<=np.median(ti)),('sp',ti>np.median(ti))): q=m&mk;print('linked',lo,hi_,nm,q.sum(),'%+.0f%%'%(100*(np.exp(z[q].mean())-1)),'±%.0f'%(100*z[q].std()/max(1,q.sum())**.5),'team %+.0f%%'%(100*(np.exp(rel[q].mean())-1)))
