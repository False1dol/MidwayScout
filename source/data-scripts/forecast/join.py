# test copy only: forecast.js before the loop, data line into data.json
s=open('app/index.html',encoding='utf-8',newline='').read();a='/* ---------- loop ---------- */';assert s.count(a)==1
open('app/index.html','w',encoding='utf-8',newline='').write(s.replace(a,open('forecast.js',encoding='utf-8').read()+a))
d=open('app/data.json',encoding='utf-8',newline='').read().rstrip();assert d.endswith(']')
import json;l=open('/mnt/project-files/midway-live/forecast/fc-line.json',encoding='utf-8').read().strip();d=d[:-1].rstrip()+',\n'+l+'\n]\n';json.loads(d);open('app/data.json','w',encoding='utf-8',newline='').write(d)
