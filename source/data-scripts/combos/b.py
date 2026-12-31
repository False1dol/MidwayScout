exec(open('base.py').read())
print(len(P),'bad',bad.most_common(5),'r2',1-res.var()/y.var(),'sd',res.std(),'gold coef',b[93-31:93-26],'aug',b[93:98],b[-2:])
def nm(h,q):
    z=q.split('.')
    if z[0]=='a': return H[h]['ab'][int(z[1])]['n']+(':'+H[h]['ab'][int(z[1])]['g'][int(z[2])]['l'][0][0] if len(z)>2 else '')
    if z[0]=='v': return '*'+z[1]+('.'+z[2] if len(z)>2 else '')
    return q
import sys
for h in sys.argv[1:]:
    q=[p for p in P if p['h']==h];print('=====',h,len(q),'median',round(med[h]/1e3))
    for p in sorted(q,key=lambda p:-p['r'])[:7]:
        print(round(p['md']/1e3),'x%.1f'%(p['md']/med[h]),'expected x%.1f'%np.exp(p['r']),'boss',round(p['bd']/p['md'],2),'d',p['d'],'min',p['dur']//60,'lh',p['lh'],'share',round(p['share'],2),'cost',p['cost'],'|',' '.join(p['s']),'|',' '.join(sorted(p['it']&fin)),'|',', '.join(f'{nm(h,k)}x{c}' for k,c in p['ln'].most_common(9) if k!='e'))
