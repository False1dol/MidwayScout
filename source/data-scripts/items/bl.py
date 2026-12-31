import sys;sys.path.insert(0,'/tmp/work')
from kv import kv3,loc
r=kv3('/tmp/dk/scripts__events__dark_carnival__blessings.vdata');L=loc('/tmp/dk/loc.txt')
def f(o):
    if isinstance(o,dict):
        if 'm_mapBlessings' in o: return o['m_mapBlessings']
        for v in o.values():
            x=f(v)
            if x: return x
m=f(r)
for k,v in m.items():
    t=v.get('BlessingType') or v.get('m_BlessingType'); 
    print(k,v if k==list(m)[0] else '',v.get('nCost'),v.get('flValue'),t,'|',L.get(f'dota_labyrinthblessing_{t}_name:f'.lower()),'|',L.get(f'dota_labyrinthblessing_{t}_desc:f'.lower()))
