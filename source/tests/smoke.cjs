// Opens the page with a made-up shop and clicks through every page. Fails on an error in the page, on a missing file, and when no advice comes out.
const fs=require('fs'),path=require('path'),launch=require('./browser.cjs'),F=require('./fx.cjs'),APP=path.join(__dirname,'../../app');
(async()=>{
  const b=await launch(),p=await b.newPage({viewport:{width:1100,height:950}}),bad=[],missing=new Set(),need=(ok,t)=>{if(!ok)bad.push(t)};let advice='',n=1;
  p.on('pageerror',e=>bad.push('error in the page: '+e.message));p.on('console',m=>m.type()==='error'&&!/Failed to load resource/.test(m.text())&&bad.push('console: '+m.text()));
  await p.route('**/*',async r=>{const q=r.request(),u=new URL(q.url());
    if(u.protocol==='data:')return r.continue();
    if(u.host!=='localhost:41873'){bad.push('asked for something on the internet: '+u.href);return r.abort()}
    if(u.pathname==='/advice'){advice=q.postData();return r.fulfill({body:'ok'})}
    if(u.pathname==='/state'){await new Promise(r=>setTimeout(r,200));n++;return r.fulfill({contentType:'application/json',body:JSON.stringify({n,gsiAge:0,ocrAge:0,mapAge:0,map:null,sys:{cfg:'ok',ocr:'ok',option:'ok',dota:true,game:'2026-12-23'},gsi:JSON.parse(F.gsi('hoodwink',2100,[],{})),ocrStamp:n,ocr:F.shop(1)})})}
    const f=APP+(u.pathname==='/'?'/index.html':u.pathname);if(!fs.existsSync(f)){missing.add(u.pathname);return r.fulfill({status:404})}return r.fulfill({path:f})});
  await p.goto('http://localhost:41873/');await p.waitForFunction(()=>window.__live?.adv?.mode==='shop',null,{timeout:15000}).catch(()=>bad.push('the made-up shop was not recognised'));
  await p.waitForTimeout(1500);need(/^O\t/.test(advice)&&/\nM\t/.test(advice),'no advice for the overlay');need(await p.$('.stg.buy,.stg.save'),'no advice on the live page');
  need(!/^S\t/m.test(advice),'speech was sent on first launch');
  await p.click('#gear');
  need(await p.isVisible('[data-k="voice"][data-v="0"][aria-pressed=true]'),'speech is on by default');
  await p.click('[data-k="voice"][data-v="0.35"]');
  await p.waitForFunction(()=>/^S\t\d+\t0\.35\t/m.test(__live.adviceText()),null,{timeout:5000});
  await p.click('[data-k="voice"][data-v="0"]');
  need(await p.evaluate(()=>!/^S\t/m.test(__live.adviceText())),'mute still emits speech');
  await p.click('[data-k="voice"][data-v="1"]');
  need(await p.evaluate(()=>!('voice' in JSON.parse(localStorage.getItem('midway-live-settings')))),
    'volume was saved for the next session');
  const h=await p.$$eval('#set h3',l=>l.map(e=>e.textContent));need(h.length===3,'settings are incomplete: '+h);await p.click('#shut');
  await p.click('[data-m="2"]');
  await p.reload();
  await p.waitForFunction(()=>window.__live?.adv?.mode==='shop');
  need(await p.isVisible('[data-m="2"][aria-pressed=true]')&&await p.evaluate(()=>__live.cfg.dmg===0),'Fun build did not persist');
  // Simulate a profile saved by a previous version with speech enabled.
  await p.evaluate(()=>localStorage.setItem('midway-live-settings',JSON.stringify({voice:1,zoom:1.2,cb:1})));
  await p.reload();
  await p.waitForFunction(()=>window.__live?.adv?.mode==='shop');
  need(await p.evaluate(()=>__live.cfg.fun===0&&__live.cfg.voice===0&&__live.cfg.cb===1&&__live.cfg.zoom===1.2&&!/^S\t/m.test(__live.adviceText())),
    'legacy speech preference or display settings were restored incorrectly');
  for(const i of['blb','aqb','pbb','rnb','lvb']){await p.click('#'+i);await p.waitForTimeout(400);need((await p.$eval('#main',e=>e.innerText.trim().length))>20,'page '+i+' is empty')}
  await p.goto('http://localhost:41873/guide.html');await p.waitForTimeout(800);need(await p.$('#nav button'),'the reference page is empty');
  for(const m of missing)bad.push('missing file: '+m);await b.close();
  console.log(bad.length?'FAILED\n  '+bad.join('\n  '):'smoke: pages and overlay ready, speech starts off on clean and upgraded profiles');process.exit(bad.length?1:0)
})().catch(e=>{console.error(e);process.exit(1)});
