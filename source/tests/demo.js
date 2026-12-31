/* Preview only: plays a scripted run into the real page, in place of the game. Nothing in here is part of the app. */
{
// a memory of its own in place of the browser's storage, so that every visit starts the same. The runs in it are samples
const DAY=864e5,NOW=Date.now(),run=(m,ago,h,d,r,won,it,s,a,al,dt,lh,li)=>({m,h,d,r,t:NOW-ago*DAY,won,end:1,it,s,a:a.map(([k,q])=>['a:'+h+':'+k,q]),al,dt,lh,li,md:1}),
 cast=(m,ago,h,d,r,md,res,team,lhF)=>({m,h,d,t:NOW-ago*DAY,won:!!res,r,p:[Math.log(md*.97),Math.log(md*.28)],md,lo:Math.round(md*.72),hi:Math.round(md*1.36),cp:{3:Math.round(md*.82),8:Math.round(md*.93)},lh:{},lhF,res,team,bd:0}),
 RUNS=[run('401',5.1,'mars',1,14,1,['bloodstone','black_king_bar','dc_apex','octarine_core','overwhelming_blink','dc_boots_of_bearing'],['bone_guard','counter_helix'],[['0:0',2],['1:1',1],['2:0',1]],[['oracle',['aether_lens']],['lina',['ultimate_scepter','kaya_and_sange']],['gyrocopter',['dragon_lance','satanic']]],7,1320,1),
  run('402',4.2,'dark_seer',1,9,0,['kaya','boots','staff_of_wizardry','soul_booster'],['ishkafels_kaleidoscope'],[['1:0',1]],[['sniper',['dragon_lance']],['axe',['vanguard']],['dazzle',['aether_lens']]],9,640,0),
  run('403',2.9,'dark_seer',2,14,1,['bloodstone','shivas_guard','kaya_and_sange','ultimate_scepter','octarine_core','dc_boots_of_bearing'],['frostbite_skull','proximity_mine'],[['2:0',2],['3:2',1],['2:1',2],['1:0',0]],[['crystal_maiden',['aether_lens','wind_waker']],['mars',['vladmir','assault']],['sniper',['dragon_lance','satanic']]],6,1540,2),
  run('404',1.1,'sniper',2,14,1,['dc_apex','satanic','dragon_lance','dc_paladin_sword','treads_of_ermacor','ristuls_devotion'],['quantum_knuckles','deploy_turrets'],[['0:0',2],['1:1',2],['2:0',0]],[['dark_seer',['bloodstone','shivas_guard']],['oracle',['aether_lens']],['mars',['vladmir']]],5,1810,2)],
 CASTS=[cast('401',5.1,'mars',1,14,812000,768420,2960000,1320),cast('403',2.9,'dark_seer',2,14,884000,941380,3310000,1540),cast('404',1.1,'sniper',2,14,1190000,1254760,3520000,1810)],
 mem=new Map([['midway-live-settings','{"dmg":0}'],['midway-live-shop','1'],['midway-live-runs',JSON.stringify(RUNS)],['midway-live-forecast',JSON.stringify(CASTS)]]),
 store={getItem:k=>mem.has(k)?mem.get(k):null,setItem:(k,v)=>void mem.set(k,String(v)),removeItem:k=>void mem.delete(k),clear:()=>mem.clear(),key:i=>[...mem.keys()][i]??null,get length(){return mem.size}};
try{Object.defineProperty(self,'localStorage',{value:store,configurable:true})}catch(e){}
const mk=(W,H,dx,dy,rows)=>({w:W,h:H,ws:rows.flatMap(([t,x,y,h],i)=>{let cx=x;return t.split(' ').map(w=>{const ww=w.length*h*.62,r=[i,w,Math.round(cx+dx),Math.round(y-h/2+dy),Math.round(ww),Math.round(h)];cx+=ww+h*.4;return r})})});
const shop1=mk(1764,992,187,51,[["SHIVA'S GUARD",67,47,18],['KAYA AND SANGE',345,47,18],["AGHANIM'S SCEPTER",600,47,18],['PERSEVERANCE',904,47,18],['AUGMENTS',1210,44,13],
['TOTAL: 4,500',75,165,14],['TOTAL: 3,000',353,165,14],['TOTAL: 3,450',631,165,14],['TOTAL: 1,400',910,165,14],
['PLATEMAIL',90,207,14],['1,400',90,224,13],['-20% OFF',200,254,10],['SPLINTMAIL',90,273,14],['950 760',90,290,13],['HEALTH: -30',32,338,12],['ELDRITCH',105,378,11],['CHASM STONE',90,425,14],['900',90,442,13],
['KAYA',368,207,14],['2,000 2,250',368,224,13],['ION SHELL',310,254,12],['COOLDOWN: -8%',310,276,12],['MANA COST: -4%',310,289,12],['COMMON',392,312,11],['SANGE',368,386,14],['2,000',368,403,13],
['POINT BOOSTER',646,207,14],['1,200',646,224,13],['STAFF OF WIZARDRY',646,273,14],['OWNED',646,290,12],['OGRE AXE',646,424,14],['1,000',646,441,13],['MANA: -30',588,489,12],['ELDRITCH',665,528,11],['BLADE OF ALACRITY',646,576,14],['1,000',646,593,13],
['RING OF HEALTH',924,208,14],['700',924,225,13],['VOID STONE',924,359,14],['700 950',924,377,13],['VACUUM',867,407,12],['RADIUS: +75',867,429,12],['COMMON',948,464,11],
['SURGE',1146,81,12],['COOLDOWN: -12%',1146,104,12],['MANA COST: -6%',1146,117,12],['UNCOMMON',1230,140,11],['1,000',1225,166,14],['LIMITED TIME OFFER',1187,200,13],['-20% OFF',1320,215,10],["AGHANIM'S SHARD",1197,244,15],['1,400 1,120',1199,283,13],['RADIANCE',1197,338,15],['4,700 3,760',1199,377,13],
['LIVES',1237,596,13],['+1',1290,650,20],['425',1230,700,14],['3,240',560,745,20],['Re-roll Shop',685,745,15],['125',815,745,14],['UP NEXT: STAGE 2-1',600,-30,18]]);
const pick=(who,l,pen)=>mk(1920,1080,330,240,[[who,84,110,26],['Choose your free souvenir!',46,138,18],...l.map((t,i)=>[t,[388,674,961][i],199,16]),...(pen?[[pen,961,440,15]]:[])]);
const fight=(...r)=>mk(1920,1080,0,60,r);
const gsi=(gold,items,o={})=>({map:{customgamename:'dark_carnival',matchid:o.m||'501',game_state:o.post?'DOTA_GAMERULES_STATE_POST_GAME':'DOTA_GAMERULES_STATE_GAME_IN_PROGRESS',paused:false,win_team:o.post?'radiant':'none'},player:{gold,team_name:'radiant',deaths:3,last_hits:640},hero:{name:'npc_dota_hero_dark_seer',level:o.level||7,alive:true,aghanims_shard:!!o.shard},
 abilities:Object.fromEntries((o.ab||[]).map(([n,l],i)=>['ability'+i,{name:'dark_seer_'+n,level:l}])),items:Object.fromEntries([...Array(9).keys()].map(i=>['slot'+i,{name:items[i]?'item_'+items[i]:'empty'}]))});
const T4=[{h:'crystal_maiden',it:['aether_lens','wind_waker']},{h:'mars',it:['vladmir','assault']},{h:'sniper',it:['dragon_lance','satanic']}],T3=[{h:'crystal_maiden',it:['aether_lens']},{h:'mars',it:['vladmir']},{h:'sniper',it:['dragon_lance']}],AB=[['vacuum',2],['ion_shell',4],['surge',1],['wall_of_replica',1]];
const base={diff:2,lives:3,team:T3,full:true};
const SC=[
 {id:'start',n:'No run',g:null,st:{}},
 {id:'souvenir',n:'First souvenir',g:gsi(0,[],{level:1}),o:pick('CRUMPY',['EXPLOSIVE BOOTS','FROSTBURN SKULL','ISHKAFEL\'S KALEIDOSCOPE']),st:{...base,round:0,souvs:[],augs:[],team:[]}},
 {id:'shop',n:'Shop',g:gsi(3240,['bloodstone','staff_of_wizardry','boots'],{level:9,ab:AB}),o:shop1,st:{...base,round:5,souvs:['frostbite_skull'],augs:[{k:'a:dark_seer:2:0',r:1,on:'bloodstone'}]}},
 {id:'round',n:'Between shops',g:gsi(1260,['bloodstone','kaya','staff_of_wizardry','boots'],{level:10,ab:AB,shard:1}),o:fight(['STAGE 2: PLAINS',880,-20,20]),st:{...base,round:6,souvs:['frostbite_skull'],augs:[{k:'a:dark_seer:2:0',r:1,on:'bloodstone'},{k:'a:dark_seer:3:2',r:1,on:'kaya'}]}},
 {id:'boss',n:'Boss',g:gsi(610,['bloodstone','kaya_and_sange','ultimate_scepter','boots'],{level:13,ab:[['vacuum',4],['ion_shell',4],['surge',3],['wall_of_replica',2]],shard:1}),o:fight(['STAGE 2: FINALE',880,-20,20],['Construct of Ethreain',860,40,20]),st:{...base,round:8,lives:2,souvs:['frostbite_skull'],augs:[{k:'a:dark_seer:2:0',r:1,on:'bloodstone'},{k:'a:dark_seer:3:2',r:1,on:'kaya'},{k:'a:dark_seer:2:1',r:2,on:'ultimate_scepter'}]}},
 {id:'second',n:'Next souvenir',g:gsi(900,['bloodstone','kaya_and_sange','ultimate_scepter','boots'],{level:14,ab:[['vacuum',4],['ion_shell',4],['surge',4],['wall_of_replica',2]],shard:1}),o:pick('CRUMPY',['EXPLOSIVE BOOTS','KEEN BEACON','TRAMPLE CLAWS'],'LOSE 5% MOVE SPEED'),st:{...base,round:9,lives:2,souvs:['frostbite_skull'],augs:[{k:'a:dark_seer:2:0',r:1,on:'bloodstone'},{k:'a:dark_seer:3:2',r:1,on:'kaya'},{k:'a:dark_seer:2:1',r:2,on:'ultimate_scepter'}]}},
 {id:'end',n:'Run won',end:1,g:gsi(1180,['bloodstone','kaya_and_sange','ultimate_scepter','shivas_guard','octarine_core','dc_boots_of_bearing'],{level:25,ab:[['vacuum',4],['ion_shell',4],['surge',4],['wall_of_replica',3]],shard:1}),o:fight(['STAGE 4: FINALE',880,-20,20]),st:{...base,round:14,lives:2,team:T4,souvs:['frostbite_skull','deploy_turrets'],augs:[{k:'a:dark_seer:2:0',r:1,on:'bloodstone'},{k:'a:dark_seer:3:2',r:1,on:'kaya_and_sange'},{k:'a:dark_seer:2:1',r:2,on:'ultimate_scepter'},{k:'a:dark_seer:1:0',r:1,on:'shivas_guard'}],plan0:['kaya_and_sange','ultimate_scepter','shivas_guard','radiance'],log:{2:{a:[{n:'bloodstone',x:['bloodstone']}],g:['bloodstone']},5:{a:[{n:'kaya_and_sange',x:['kaya_and_sange']},{n:'ultimate_scepter',x:['staff_of_wizardry','point_booster']}],g:['kaya_and_sange','staff_of_wizardry']},7:{a:[{n:'ultimate_scepter',x:['ultimate_scepter']},{n:'radiance',x:['radiance']}],g:['ultimate_scepter']},10:{a:[{n:'shivas_guard',x:['shivas_guard']},{n:'dc_boots_of_bearing',x:['dc_boots_of_bearing']}],g:['shivas_guard','dc_boots_of_bearing']},12:{a:[{n:'octarine_core',x:['octarine_core']}],g:['octarine_core']}}}}];
let cur=null,n=0,k=0;const real=self.fetch.bind(self),J=x=>new Response(JSON.stringify(x));
self.fetch=(u,o)=>{u=String(u);if(u.startsWith('advice'))return Promise.resolve(new Response(''));if(u==='log')return Promise.resolve(new Response('Preview, no log'));if(!u.startsWith('state'))return real(u,o);
 return new Promise(r=>setTimeout(()=>{const s=cur||SC[0];n++;r(J({n,gsi:s.g,gsiAge:s.g?0:999,ocr:s.o||null,ocrAge:0,ocrStamp:n,sys:{cfg:'ok',ocr:'ok',dota:1,game:'2026-12-23'}}))},n<4?30:500))};
const COPY=x=>JSON.parse(JSON.stringify(x));
self.scene=id=>{const s=SC.find(x=>x.id===id),L=self.__live;if(!s||!L)return;cur=s;L.setT?.(0);
 Object.assign(L.live,{shop:null,choice:null,boss:null,bossAt:0,shopAt:0,choiceAt:0,on:!!s.g,phase:'',match:s.g?'501':L.live.match,told:false,guess:null});
 Object.assign(L.st,{log:{},plan0:null,won:false,fc:undefined},COPY(s.st),{bd:{},owned:[]});if(s.id==='start')Object.assign(L.st,{hero:'dark_seer',round:0,souvs:[],team:[]});
 const all=L.fcAll(),at=all.findIndex(r=>r.m==='501');if(at>=0)all.splice(at,1);
 const S=g=>L.step({n:++n,gsi:g,gsiAge:g?0:999,ocr:s.o||null,ocrAge:0,ocrStamp:++n,sys:{cfg:'ok',ocr:'ok',dota:1,game:'2026-12-23'}});L.dmReset();S(s.g);Object.assign(L.st,COPY(s.st));S(s.g);L.dmReset();
 // the end of the run: the forecast is closed, then the number from the result page is known
 if(s.end){const g=COPY(s.g);g.map.game_state='DOTA_GAMERULES_STATE_POST_GAME';g.map.win_team='radiant';cur={...s,g};S(g);const r=L.fcAll().find(r=>r.m==='501');if(r){r.won=true;r.res=Math.round(r.md*1.083/10)*10+7;r.team=Math.round(r.res*3.42)}S(g);L.render()}
 L.goLive?.();return s.id};
self.SCENES=SC.map(({id,n})=>({id,n}));self.DEMO={shop1,pick,fight,gsi,T3};
// the page around the preview asks for a moment; the preview tells it how high it is and when somebody clicks in it
if(parent!==self){const say=x=>parent.postMessage({midway:1,...x},'*');
 addEventListener('message',e=>{if(e.source!==parent||!e.data?.midway)return;if(e.data.scene)scene(String(e.data.scene))});
 addEventListener('pointerdown',()=>say({touch:1}),true);addEventListener('keydown',()=>say({touch:1}),true);
 const wait=setInterval(()=>{if(!self.__live)return;clearInterval(wait);say({ready:1});const B=document.querySelector('.body');new ResizeObserver(()=>say({h:Math.ceil(B.getBoundingClientRect().bottom+scrollY)+62})).observe(B)},30)}
// the reference page is not part of the preview
addEventListener('click',e=>{if(e.target.closest?.('a[href^="guide.html"]'))e.preventDefault()},true);
}
