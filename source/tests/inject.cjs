// Everything on the game screen ends up as text in the page, also what other players write and call themselves. This puts HTML into that text and into the
// game feed, draws every page, and fails when any of it becomes a real element.   node inject.cjs [rounds] [part] [parts]
const fs=require('fs'),path=require('path'),launch=require('./browser.cjs'),APP=path.join(__dirname,'../../app'),[,,rounds='100',part='0',parts='1']=process.argv;
(async()=>{
  const b=await launch(),p=await b.newPage({viewport:{width:1100,height:900}});let errors=0;p.on('pageerror',e=>{if(errors++<3)console.log('error in the page:',e.message)});
  await p.route('http://localhost:41873/**',r=>{const u=new URL(r.request().url()).pathname;if(u.startsWith('/img/'))return r.fulfill({status:404});
    if(u==='/')return r.fulfill({contentType:'text/html',body:fs.readFileSync(APP+'/index.html','utf8').replace('<script>',()=>'<script>'+fs.readFileSync(path.join(__dirname,'demo.js'),'utf8')+'</script><script>')});
    return fs.existsSync(APP+u)?r.fulfill({path:APP+u}):r.fulfill({status:404})});
  await p.goto('http://localhost:41873/');await p.waitForFunction(()=>window.__live);await p.waitForTimeout(300);
  const res=await p.evaluate(async([rounds,part,parts])=>{
    const L=__live,D=DEMO,BAD='#xx,img[src="x"],svg[onload],img[onerror]',PAY=['<img/src=x/onerror=__xss=1>','"><svg/onload=__xss=1>',"'><b/id=xx>",'<i/id=xx>LOSE','&lt;b/id=xx&gt;<b/id=xx>'];
    let seed=1000+part*7919,pages=0,k=5e6+part*1e6;const rnd=()=>(seed=(seed*1103515245+12345)&0x7fffffff)/0x7fffffff,pay=()=>PAY[Math.floor(rnd()*PAY.length)],J=x=>JSON.parse(JSON.stringify(x)),bad=[],modes={};
    const own=['bloodstone','staff_of_wizardry','boots'],base={hero:'dark_seer',diff:2,lives:3,full:true,team:D.T3,bd:{},owned:own,gold:3240,round:5,souvs:['frostbite_skull'],augs:[{k:'a:dark_seer:2:0',r:1,on:'bloodstone'}]};
    const SCREENS={shop:D.shop1,choice:D.pick('CRUMPY',['EXPLOSIVE BOOTS','KEEN BEACON','TRAMPLE CLAWS'],'LOSE 5% MOVE SPEED'),augment:D.pick('CRUMPY',['EXPLOSIVE BOOTS','RARE SOUVENIR AUGMENT','TRAMPLE CLAWS'],'LOSE 5% MOVE SPEED'),fight:D.fight(['STAGE 2: FINALE',880,-20,20],['Construct of Ethreain',860,40,20])};
    const strings=(o,f)=>{for(const q in o)if(typeof o[q]==='string')o[q]=f(q,o[q]);else if(o[q]&&typeof o[q]==='object')strings(o[q],f)};
    for(let i=part;i<rounds&&bad.length<6;i+=parts)for(const kind in SCREENS){
      const o=J(SCREENS[kind]),g=J(D.gsi(3240,own,{level:9,m:'9'+i}));
      // some words are replaced, others keep their name and get it glued on, so that they are still recognised
      for(const w of o.ws){const q=rnd();if(q<.1)w[1]=pay();else if(q<.22)w[1]+=pay()}
      if(rnd()<.7)o.ws.push([900+i,'LOSE',1291,780,40,15],[900+i,pay(),1340,780,90,15]);
      if(rnd()<.6)strings(g,(q,v)=>/^(matchid|game_state|customgamename)$/.test(q)?v:rnd()<.25?pay():v);g.player.name=pay();
      Object.assign(L.live,{shop:null,choice:null,boss:null,bossAt:0,shopAt:0,choiceAt:0,on:true,match:'9'+i,told:false,guess:null});Object.assign(L.st,J(base));L.dmReset();
      const s={n:++k,gsi:g,gsiAge:0,ocr:o,ocrAge:0,sys:{cfg:'ok',ocr:'ok',dota:1,game:pay(),note:rnd()<.3?pay():''}};
      for(let t=0;t<2;t++){s.ocrStamp=++k;try{L.step(J(s))}catch(e){bad.push(kind+' threw '+e.message)}}modes[L.adv.mode]=(modes[L.adv.mode]||0)+1;
      for(const id of['lvb','blb','aqb','pbb','rnb']){document.getElementById(id).click();pages++;const e=document.querySelector(BAD);if(e){bad.push(kind+' on page '+id+': '+e.parentNode.outerHTML.slice(0,160));e.remove()}}}
    document.getElementById('gear').click();document.getElementById('rep').click();await new Promise(r=>setTimeout(r,300));if(document.querySelector(BAD))bad.push('settings');
    if(window.__xss)bad.push('a script ran');return{pages,modes,bad}},[+rounds,+part,+parts]);
  await b.close();if(errors)res.bad.push(errors+' errors in the page');if(!(res.modes.shop&&res.modes.choice))res.bad.push('no shop or choice was recognised, so this tested nothing');
  console.log(res.bad.length?'FAILED\n  '+res.bad.join('\n  '):`inject: ${res.pages} pages drawn with HTML in the game's text, none of it came through ${JSON.stringify(res.modes)}`);process.exit(res.bad.length?1:0)
})().catch(e=>{console.error(e);process.exit(1)});
