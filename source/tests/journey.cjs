// Exercise the extracted app directly, with neither Dota nor the local helper.
const assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
const path=require('node:path');
const launch=require('./browser.cjs');
// Point the same checks at an extracted release with --app <path to app>.
const at=process.argv.indexOf('--app');
const root=at<0?path.resolve(__dirname,'../../app'):path.resolve(process.argv[at+1]);
const url=name=>pathToFileURL(path.resolve(root,name)).href;
const capture=process.argv.includes('--pictures');
const shots=path.resolve(__dirname,'../../dist/review');
(async()=>{
  const browser=await launch();
  try{
    const p=await browser.newPage({viewport:{width:560,height:900}});
    p.setDefaultTimeout(4500);
    const errors=[],bad=[],requests=[];
    p.on('pageerror',e=>{errors.push(e.stack);console.error(e.message)});
    p.on('request',r=>{if(!/^(file|data):/.test(r.url()))requests.push(r.url())});
    const click=s=>p.locator(s).first().click();
    const shot=async name=>{
      if(capture){
        await p.evaluate(()=>Promise.all([...document.images].map(i=>i.decode().catch(()=>{}))));
        await p.screenshot({path:path.join(shots,name+'.png')})
      }
    };
    const fits=async label=>{
      const overflow=await p.evaluate(()=>{
        const width=document.documentElement.clientWidth;
        if(document.documentElement.scrollWidth<=width+1)return '';
        return [...document.querySelectorAll('body *')].filter(e=>e.getBoundingClientRect().right>width+1)
          .slice(0,4).map(e=>e.className+' '+e.tagName).join(', ')||'page'
      });
      if(overflow)bad.push(label+' overflows at '+overflow)
    };
    await p.goto(url('../DEMO.html'));
    await p.waitForSelector('.stg.buy');
    assert.equal(await p.inputValue('#moment'),'shop');
    assert.equal(await p.evaluate(()=>__live.cfg.voice),0);
    assert.equal(await p.evaluate(()=>window.localStorage.length),0);
    await click('#exitDemo');
    await p.waitForSelector('.welcome');
    await shot('offline');
    await p.selectOption('#browseHero','axe');
    await click('#blb');
    assert.equal(await p.textContent('.scout h1'),'Axe');
    const heroes=await p.locator('#browseHero option').evaluateAll(options=>options.map(o=>[o.value,o.text]));
    for(const [id,name] of heroes){
      await p.selectOption('#browseHero',id);
      assert.equal(await p.textContent('.scout h1'),name);
      assert.ok(await p.locator('.targets [data-w]').count(),name+' has no target items');
      const levels=await p.evaluate(id=>__live.H()[id].sk?.s?.slice(0,9).length||0,id);
      assert.equal(await p.locator('.levels img').count(),levels,name+' preview dropped a skill');
    }
    await p.selectOption('#browseHero','axe');
    if(capture){
      await p.setViewportSize({width:1100,height:900});
      await p.selectOption('#browseHero','legion_commander');
      await shot('hero-guide');
      await p.setViewportSize({width:560,height:900});
      await p.selectOption('#browseHero','axe')
    }
    await click('.targets button');
    assert.equal(await p.inputValue('#aqh'),'axe');
    await click('#lvb');
    await click('[data-setup]');
    assert.equal(await p.evaluate(()=>document.activeElement.id),'checkTitle');
    await p.keyboard.press('Escape');
    await p.waitForSelector('#set',{state:'hidden'});
    const stored=()=>p.evaluate(()=>JSON.stringify({...window.localStorage}));
    const prior=await stored();
    await click('.actions a');
    await p.waitForSelector('.stg.buy');
    await shot('narrow');
    assert.match(await p.innerText('.orders'),/Aghanim's Shard/i);
    assert.match(await p.innerText('.after'),/920/);
    await click('#aqb');
    await p.fill('#aqs','bkb');
    assert.ok(await p.locator('.wall [data-w=black_king_bar]').count());
    await click('#gear');
    assert.equal(await p.getAttribute('[data-k="voice"][data-v="0"]','aria-pressed'),'true');
    await click('[data-k="voice"][data-v="1"]');
    assert.equal(await p.evaluate(()=>__live.cfg.voice),1);
    await p.keyboard.press('Escape');
    await p.waitForSelector('#set',{state:'hidden'});
    assert.equal(await p.inputValue('#aqs'),'bkb');
    await p.locator('#aqs').press('Escape');
    assert.equal(await p.inputValue('#aqs'),'');
    await click('#pbb');
    await click('.pbh');
    assert.equal(await p.evaluate(()=>document.activeElement.getAttribute('aria-expanded')),'true');
    await click('#rnb');
    await click('.rnh');
    assert.ok(await p.locator('.rn1.open').count());
    await click('.rnb [data-item]');
    await p.waitForSelector('.dt');
    await p.keyboard.press('Escape');
    await p.waitForSelector('.stg.buy');
    assert.equal(await p.locator('#lvb').getAttribute('aria-pressed'),'true');
    await click('[data-m="1"]');
    await p.selectOption('#aim',{label:'Aghanim'});
    assert.equal(await p.evaluate(()=>__live.cfg.aim),'Aghanim');
    await click('[data-m="0"]');
    await p.setViewportSize({width:1100,height:850});
    await click('#moreRun');
    assert.equal(await p.getAttribute('#moreRun','aria-expanded'),'true');
    assert.ok(await p.evaluate(()=>scrollY>0));
    await click('#moreRun');
    assert.equal(await p.getAttribute('#moreRun','aria-expanded'),'false');
    assert.equal(await p.evaluate(()=>scrollY),0);
    for(const width of [1100,885,820,560,390,320]){
      await p.setViewportSize({width,height:900});
      for(const moment of ['start','souvenir','round','boss','second','end','shop']){
        await p.selectOption('#moment',moment);
        await fits(width+' '+moment);
        if(width===390&&['start','shop','souvenir'].includes(moment))await shot('small-'+moment);
        if(moment==='end')assert.ok(await p.locator('[data-fc="edit"]').count());
      }
      for(const id of ['blb','aqb','pbb','rnb','lvb']){
        await click('#'+id);
        await fits(width+' '+id);
        if(id==='aqb'){await click('[data-tab="ant"]');await fits(width+' parts');await click('[data-tab="tier"]')}
      }
    }
    await p.setViewportSize({width:560,height:860});
    await click('#gear');
    await click('[data-k="zoom"][data-v="1.45"]');
    await click('#shut');
    for(const id of ['lvb','blb','aqb','pbb','rnb']){await click('#'+id);await fits('large '+id)}
    // A new feed reading must update the forecast even when Live never draws.
    await click('#aqb');
    await p.fill('#aqs','bkb');
    const state=await p.evaluate(()=>{
      const L=window.__live;
      const read=gsi=>L.step({gsi,gsiAge:0,ocrAge:999,sys:{cfg:'ok',ocr:'ok',dota:1}});
      L.st.round=8;
      read(DEMO.gsi(1700,['bloodstone']));
      const forecast=L.st.fc?.last?.r;
      read(DEMO.gsi(1700,['bloodstone'],{post:true}));
      const won=L.fcAll().some(r=>r.m==='501'&&r.r===8&&r.won);
      read(DEMO.gsi(800,[],{m:'502'}));
      return {forecast,won,reset:!L.live.shop&&!L.live.boss&&!L.live.choice&&!L.st.won&&L.st.round===0}
    });
    assert.deepEqual(state,{forecast:8,won:true,reset:true});
    assert.equal(await p.inputValue('#aqs'),'bkb');
    assert.equal(await stored(),prior,'a demo wrote to settings or run history');
    await click('#exitDemo');
    await p.waitForSelector('.welcome');
    await p.goto(url('guide.html'));
    await p.waitForSelector('#nav button');
    await fits('guide');
    await shot('guide');
    await click('#rd6');
    assert.equal(await p.getAttribute('#rd6','aria-pressed'),'true');
    await click('#undo');
    assert.equal(await p.getAttribute('#rd0','aria-pressed'),'true');
    for(const tab of ['build','find','fights','cogs','run']){
      await click('#tab-'+tab);
      assert.equal(await p.getAttribute('#tab-'+tab,'aria-current'),'page');
      await fits('guide '+tab)
    }
    assert.deepEqual(requests,[]);
    assert.deepEqual(errors,[]);
    assert.deepEqual(bad,[]);
    console.log('journey: DEMO.html, all hero previews, offline guide, isolated demo, keyboard, settings, forecasts, match reset, 7 scenes and 6 window widths passed')
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
