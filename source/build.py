"""Joins the modules in page/ into ../app/index.html and ../app/guide.html. Usage: python build.py"""
import os
HERE=os.path.dirname(os.path.abspath(__file__)); P=os.path.join(HERE,'page',''); APP=os.path.join(HERE,'..','app','')
_open=open
def open(f,mode='r'): return _open(f,mode,encoding='utf-8',newline='')
import re
s=open(P+'site-index.html').read()
css=s[s.index('<style>')+7:s.index('</style>')]
a=s.index('/* ---------- data helpers'); b=s.index('/* ---------- state ----------')
helpers=s[a:b]
vp=re.search(r"^function visPick\(v\)\{.*$",s,re.M).group(0);_q="h.attr==='str'&&h.atk==='melee'&&['mars','axe','shredder','largo'].includes(st.hero)";assert vp.count(_q)==1;vp=vp.replace(_q,"h.atk==='melee'"); nw=re.search(r"^function nextWant\(\)\{.*\n.*$",s,re.M).group(0)
nw=nw.replace('`a part of ${I[Object.keys(h.si)[0]].n}`','(Object.keys(h.si).filter(x=>!st.owned.includes(x)).map(x=>leaf(x)?I[x].n:`parts of ${I[x].n}`)[0]||null)')
head="""{
const $=(s,r=document)=>r.querySelector(s);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fmt=n=>Math.round(n).toLocaleString('en-US');
const RN=['Common','Uncommon','Rare','Legendary'],RC=[250,500,800,1200];
const ATTR={str:'Strength',agi:'Agility',int:'Intelligence',uni:'Universal'};
let D={},H={},I={},S={};
let st={hero:'legion_commander',diff:0,round:0,gold:0,lives:2,owned:[],augs:[],souvs:[],team:[],plan:[]};

"""
def rp(a,b):
    global helpers
    assert helpers.count(a)==1,(helpers.count(a),a); helpers=helpers.replace(a,b)
# the live guide weighs things its own way
rp("let sc=x.v*(.66+.32*prog)+(st.round<=2&&x.v>=65?8:0); const reach","let sc=x.v*(.64+.34*prog)*soon(after.cost+cost(id))+(st.round<=2&&x.v>=65?5:0)+early(id)+(x.t===focus()?4:st.plan?.includes(x.t)?2:focus()&&st.round>=3?-3:0); const reach")
rp("const done=after.miss.length===0; if(done)sc+=10;","const done=after.miss.length===0; if(done)sc+=10;else if(st.round>=13)sc*=.5;")
rp("const s=st.lives<=0?96:st.lives===1?84:st.lives===2?(st.round>=11?72:46):22;","const s=lifeVal();")
rp("st.lives<=1?'You are close to losing your place in the fight. With no lives left, each death costs 30% of your max health.':st.lives===2?'Two lives is a fair reserve. Buy one more before the final boss.':'You have enough. Items win more here.','game'","s>=90?'Go into this fight with a life in reserve. With no lives left, each death costs 30% of your max health.':'Items win more here. Have two lives before the final boss.','stats'")
rp("let s=42;const q=h.ss[id];","const q=h.ss[id];let s=rate(h).s[id]??43;")
rp("s=48+clamp(shrink(h,q)*2.4,-22,34)+Math.min(q[0],25)*.4;","")
rp("s=34+[0,9,20,31][r]+(a.s?a.s[0]*.25+shrink(h,a.s)*2.4:0)+(i===0?7:i===2?6:i===1?4:0);","const e=augGain(k,r),im=skills(h).find(x=>x.n===a.ab)?.k||.6;if(e)w.unshift(why(gainTxt(a,e)+'.','game'));s=30+r*2+11*Math.log2(1+(e??30*(r+1)/4)*im/25)+(a.s?clamp((a.s[0]-38)*.55,-3,20)+shrink(h,a.s)*1.8:-3)+(i===0?5:i===2?5:i===1?3:0);")
rp("s=60+r*8;","s=44+r*8+Math.min(12,st.augs.length*3);")
rp("s=50+r*9;","s=54+r*9;")
rp("if(q){s+=shrink(h,q);","if(q){s+=clamp(shrink(h,q),-4,6);")
_a="active:{n:'Item Active Bonus',l:[['Values of the item\\'s active',";assert helpers.count(_a)==1
helpers=helpers.replace(_a,"active:{n:'Item Active Ability',l:[['Active Ability Bonuses',")
rp("ab:a.n,hero:p[1],s:g.s,","ab:a.n,hero:p[1],s:g.s,x:augX(p),")
rp("function aug(k){","// how much more often runs with an augment win than with the average one of that hero, in points (one letter each, m is 0)\nfunction augX(p){const c=D.augx?.[p[1]]?.split('/')[p[2]]?.[p[3]];return c&&c!=='.'?(c.charCodeAt(0)-109)/10:null}\n// how much stronger an augment makes its skill, in percent: its number against the skill's own number at the last level. Damage counts in full, reach and slows in part\nfunction augGain(k,r){const p=k.split(':');if(p[0]!=='a')return null;const f=+(D.augb?.[p[1]]?.split('/')[p[2]]?.split(',')[p[3]]??NaN),l=aug(k).l,x=l.find(y=>nz(y[1][3]))||l[0];if(!isFinite(f))return null;const n=q=>Math.abs(parseFloat(x[1][q]))||0;return f*(n(3)?n(r)/n(3):(r+1)/4)}\nconst gainTxt=(a,e)=>`${a.ab} gets about ${e<10?Math.max(1,Math.round(e)):Math.round(e/5)*5}% stronger`;\nfunction aug(k){")
rp("    if(i===0)w.push(why(`${a.ab} is the first skill you max.`,'stats'));","    if(a.x!=null){s+=clamp(a.x*6,-6,9)+(a.s?0:2);if(Math.abs(a.x)>=.2)w.push(why(`Runs with it won ${Math.abs(a.x)} points ${a.x>0?'more':'less'} often than with the average augment of this hero.`,'stats'))}\n    if(i===0)w.push(why(`${a.ab} is the first skill you max.`,'stats'));")
i=helpers.index("  if(a&&d.includes(a)&&!v.h){");j=helpers.index("  if(/learned at level 1/",i);helpers=helpers[:i]+helpers[j:]
rp("if(self){s=self.v;","if(self){s=self.v;const bw=bdWhyItem(id);if(bw)w.push(why(bw+'.','tip'));const sw=safeWhy(id);if(sw)w.push(why(sw,'tip'));const tw=st.team.length&&teamWhy(itemTeam(id),1.5);if(tw)w.push(why(tw+'.','tip'));")
rp("  return{v:clamp(s,2,99),why:w};\n}\nfunction listMiss","  const pf=self?0:pwFloor(id);if(pf>s){s=pf;w.unshift(why(pwWhy('i',id)+'.','game'))}\n  return{v:clamp(s,2,99),why:cfg.dmg?dmWhy(id,w):w};\n}\nfunction listMiss")
helpers=helpers.replace("const tw=st.team.length&&teamWhy(","const tw=st.team.length&&!cfg.dmg&&teamWhy(")
syn=open(P+'meta.js').read()+open(P+'syn.js').read()+open(P+'dmg.js').read()+open(P+'sv.js').read()+open(P+'boss.js').read()+open(P+'sock.js').read()+open(P+'ex.js').read()+open(P+'cmb.js').read()+open(P+'build.js').read()
combos=open(P+'triggers.js').read()+open(P+'combos.js').read()+open(P+'examples.js').read()+open(P+'fun.js').read()
brain=combos+syn+open(P+'brain.js').read()+open(P+'plan.js').read()+open(P+'team.js').read()+open(P+'safe.js').read(); live=open(P+'live.js').read().replace('\n/* ---------- loop ---------- */',open(P+'hover.js').read()+open(P+'ui2.js').read()+open(P+'set.js').read()+open(P+'fc.js').read()+open(P+'map.js').read()+open(P+'runs.js').read()+open(P+'pb.js').read()+open(P+'path.js').read()+'\n/* ---------- loop ---------- */')
view=open(P+'view.css').read()+open(P+'shell.css').read();live=live.replace('/*VIEW*/',open(P+'view.js').read()+open(P+'stage.js').read()+open(P+'bazaar.js').read()+open(P+'shell.js').read())
def nav(i,n,d):return f'<button id="{i}" aria-pressed="false" title="{n}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="{d}"/></svg><span>{n}</span></button>'
rail=nav('lvb','Live','M12 8.5a3.5 3.5 0 1 1 0 7 3.5 3.5 0 0 1 0-7ZM6 6a8.5 8.5 0 0 0 0 12M18 6a8.5 8.5 0 0 1 0 12')+nav('blb','Build','M12 3l8 4.5-8 4.5-8-4.5L12 3ZM4 12l8 4.5 8-4.5M4 16.5L12 21l8-4.500')+nav('aqb','Items','M5 8h14l-1 12H6L5 8ZM9 8V6.500a3 3 0 0 1 6 0V8')+nav('pbb','Souvenirs','M12 3l2.600 5.600 6.100.7-4.500 4.200 1.200 6L12 16.500 6.600 19.500l1.200-6L3.300 9.300l6.100-.7L12 3Z')+nav('rnb','Runs','M4 20V10M10 20V4M16 20v-7M21 20H3')
icon='img/x_scout.png'
for asset in (icon, 'img/x_midway.png'):
    if not os.path.isfile(APP+asset):
        raise FileNotFoundError(asset)
# Edge blocks fetch() from file URLs. Ship a classic script for opening either page
# directly. The live server continues to read data.json and never serves this copy.
open(APP+'offline.js','w').write('window.offlineCatalog='+open(APP+'data.json').read().strip()+';\n')
demo=open(HERE+'/tests/demo.js').read()
catalog=open(P+'catalog.js').read()
html=f'''<!DOCTYPE html>
<html lang="en" data-theme="dark"><head><meta charset="utf-8"><title>Midway Scout</title><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="theme-color" content="#0b111a"><link rel="icon" href="{icon}">
<style>
{view}</style></head><body><div class="app">
<header class="mast"><div class="mast-in">
<button class="brand" data-page="lvb" aria-label="Midway Scout home"><img src="{icon}" alt=""><span>Midway <b>Scout</b></span></button>
<nav id="rail" aria-label="Pages">{rail}</nav>
<div class="tools"><span id="signal" role="status"></span>
<button id="gear" aria-label="Settings" title="Settings" aria-haspopup="dialog" aria-controls="set" aria-expanded="false"><span class="glyph" aria-hidden="true">&#xE713;</span></button></div>
</div></header>
<div id="preview" hidden></div>
<div class="body"><header id="bar" hidden><div id="hd"></div><div class="rateby"><div id="md" class="seg" role="group" aria-label="What to rate by"><button data-m="0" aria-pressed="true">Best to win</button><button data-m="1" aria-pressed="false">Max damage</button><button data-m="2" aria-pressed="false" title="Build around the souvenir you get">Fun build</button></div><select id="aim" aria-label="Rate damage against" hidden></select></div></header><main id="main"><p>Starting…</p></main></div>
<dialog id="set" aria-label="Settings"></dialog></div>
<script>
const demoMode=new URLSearchParams(location.search).has('demo');
if(demoMode){demo}
{head}{catalog}{helpers}{nw}
{vp}
{brain}{live}}}
</script></body></html>'''
# all modules share one scope: a second function of the same name would silently replace the first
_n=re.findall(r'(?:^|[;}\n])\s*(?:async )?function ([A-Za-z_$][\w$]*)\(',html);_d=sorted({x for x in _n if _n.count(x)>1});assert not _d,('defined twice',_d)
open(APP+'index.html','w').write(html)
g=s.replace('/*CATALOG*/', catalog).replace('/*COMBOS*/', combos).replace('RC=[250,500,800,1200]','RC=[500,1000,1600,2400]')
g=re.sub(r'<link[^>]*fonts[^>]*>\n?','',g)
_t='</title>\n';assert g.count(_t)==1;g=g.replace(_t,f'</title>\n<link rel="icon" href="{icon}">\n')
open(APP+'guide.html','w').write(g)

print('built app/index.html, app/guide.html and app/offline.js')
