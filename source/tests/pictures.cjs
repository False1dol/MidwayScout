// Makes every picture of ours again: app/madsight.ico from app/img/x_scout.png, and docs/images from the made-up run in demo.js. No game is needed and
// nobody's name can be in them. First build.py, then:   node pictures.cjs [ico] [screens] [overlay] [social]      nothing named means all
const fs=require('fs'),os=require('os'),path=require('path'),{execFileSync}=require('child_process'),launch=require('./browser.cjs');
const {pathToFileURL}=require('node:url');
const ROOT=path.join(__dirname,'../..'),APP=path.join(ROOT,'app'),DOCS=path.join(ROOT,'docs/images'),want=process.argv.slice(2),on=x=>!want.length||want.includes(x);
const uri=(f,t)=>`data:image/${t};base64,`+fs.readFileSync(f).toString('base64'),LOGO=uri(path.join(APP,'img/x_scout.png'),'png'),img=n=>uri(path.join(APP,'img',n+'.png'),'png');
const kb=f=>`${path.relative(ROOT,f)} ${Math.round(fs.statSync(f).size/1024)} KB`,wait=(p,n)=>p.waitForTimeout(n);

// the real page with the made-up run in place of the game
async function live(b,o={}){const p=await b.newPage({viewport:{width:1100,height:900},...o});p.on('pageerror',e=>{throw e});
  await p.route('http://localhost:41873/**',r=>{const u=new URL(r.request().url()).pathname;
    if(u==='/')return r.fulfill({contentType:'text/html',body:fs.readFileSync(APP+'/index.html','utf8').replace('<script>',()=>'<script>'+fs.readFileSync(path.join(__dirname,'demo.js'),'utf8')+'</script><script>')});
    return fs.existsSync(APP+u)?r.fulfill({path:APP+u}):r.fulfill({status:404})});
  await p.goto('http://localhost:41873/');await p.waitForFunction(()=>window.__live);await wait(p,400);return p}
const scene=async(p,s)=>{await p.evaluate(s=>scene(s),s);await wait(p,900)};

// ---- the Windows icon: one PNG for each size, in the usual container
async function ico(b){const sizes=[16,20,24,32,40,48,64,128,256],p=await b.newPage(),png=[];
  for(const s of sizes){await p.setViewportSize({width:s,height:s});await p.setContent(`<body style="margin:0;background:transparent"><img src="${LOGO}" width="${s}" height="${s}" style="display:block">`);png.push(await p.screenshot({omitBackground:true}))}
  const h=Buffer.alloc(6+16*sizes.length);h.writeUInt16LE(1,2);h.writeUInt16LE(sizes.length,4);let at=h.length;
  sizes.forEach((s,i)=>{const o=6+16*i;h[o]=h[o+1]=s%256;h.writeUInt16LE(1,o+4);h.writeUInt16LE(32,o+6);h.writeUInt32LE(png[i].length,o+8);h.writeUInt32LE(at,o+12);at+=png[i].length});
  const f=path.join(APP,'madsight.ico');fs.writeFileSync(f,Buffer.concat([h,...png]));await p.close();console.log(kb(f))}

// ---- the side window
async function screens(b){const p=await live(b),shot=async n=>{const f=path.join(DOCS,n+'.png');await p.screenshot({path:f});console.log(kb(f))};
  for(const[s,n]of[['start','waiting'],['souvenir','souvenir'],['boss','boss'],['end','result'],['shop','shop']]){await scene(p,s);await shot(n)}
  // A readable preview of the real buying decision at the top of the README.
  const order=path.join(DOCS,'buy-order.png');
  await p.locator('.live>.top').screenshot({path:order});
  console.log(kb(order));
  await p.click('[data-m="2"]');await p.click('#blb');await wait(p,600);await shot('build');
  await p.click('[data-m="0"]');
  for(const[id,n]of[['aqb','items'],['pbb','souvenirs'],['rnb','runs']]){await p.click('#'+id);await wait(p,600);await shot(n)}
  await p.click('#lvb');await p.click('#gear');await wait(p,500);await shot('settings');await p.close();
  const preview=await b.newPage({viewport:{width:1100,height:940}});
  preview.on('pageerror',e=>{throw e});
  await preview.goto(pathToFileURL(path.join(ROOT,'DEMO.html')).href);
  await preview.waitForSelector('.stg.buy');
  async function capture(name){
    await preview.evaluate(()=>Promise.all([...document.images].map(i=>i.decode())));
    await preview.waitForTimeout(200); // let the navigation highlight settle
    const f=path.join(DOCS,name+'.png');
    await preview.screenshot({path:f});console.log(kb(f))
  }
  await capture('demo');
  await preview.click('#exitDemo');
  await preview.waitForSelector('.welcome');
  await preview.click('#blb');
  await preview.waitForSelector('.targets');
  await capture('hero-guide');
  await preview.close()
}

// ---- the overlay. The game's shop is only drawn in its place here, the lights, pennants and the card at the mouse come from the overlay itself
const W=1920,H=1080;
function shopHtml(lines,ids,rows,over,card,at){
  const x=v=>v*W/lines.w,y=v=>v*H/lines.h,box=(r,c,s='',t='')=>`<div class="${c}" style="left:${r.x*W}px;top:${r.y*H}px;width:${r.w*W}px;height:${r.h*H}px;${s}">${t}</div>`,pic=(n,l,t,w,h,s='')=>`<img src="${img(n)}" style="left:${l}px;top:${t}px;width:${w}px;height:${h}px;${s}">`;
  let o='';const cols=rows.filter(r=>r.h>.15&&r.y<.12),parts=rows.filter(r=>r.y>.2&&r.x<.7&&/^i_/.test(r.pic)),right=rows.filter(r=>r.x>.7);
  const L=lines.l.map(l=>({...l,X:x(l.x),Y:y(l.y),S:y(l.h)})),inside=(l,r,a=0,b=0)=>l.X>r.x*W&&l.X<(r.x+r.w)*W&&l.Y>r.y*H+a&&l.Y<(r.y+r.h)*H+b;
  for(const c of cols){const m=(c.x+c.w/2)*W;o+=`<div class="col" style="left:${c.x*W-14}px;width:${c.w*W+28}px"></div><div class="plate" style="left:${m-118}px;top:${c.y*H+8}px"></div><i class="pin" style="left:${m-15}px;top:143px"></i>`+pic(c.pic,m-38,179,79,58,'border:2px solid #8d7446')}
  // cards, and below the name of a part the augment or the drawback that comes with it
  const cards=parts.concat(right);for(const c of cards){const small=c.pic==='x_life'||/^a_/.test(c.pic);o+=box(c,'card')+(small?'':pic(c.pic,c.x*W+7,c.y*H+7,62,46));
    if(!small&&c.h>.1){const bad=L.some(l=>/ELDRITCH/.test(l.t)&&inside(l,c));o+=`<div class="aug${bad?' bad':''}" style="left:${c.x*W+7}px;top:${c.y*H+60}px;width:${c.w*W-14}px;height:${c.h*H-68}px"></div>`}
    if(/^a_/.test(c.pic))o+=`<div class="aug" style="left:${c.x*W+7}px;top:${c.y*H+7}px;width:${c.w*W-14}px;height:${c.h*H-34}px"></div>`+pic(c.pic,(c.x+c.w)*W-62,c.y*H+16,44,44,'border-radius:50%');
    if(c.pic==='x_life')o+=[0,1,2].map(i=>pic('x_life',c.x*W+66+i*30,c.y*H+20,34,34,'object-fit:contain')).join('')}
  for(const a of L.filter(l=>/^(ION SHELL|VACUUM)$/.test(l.t)))o+=pic(a.t==='VACUUM'?'a_dark_seer_0':'a_dark_seer_1',a.X+196,a.Y+4,42,42,'border-radius:50%');
  // a part you hold is dark and has no place in the advice
  for(const l of L.filter(l=>l.t==='OWNED')){const n=L.filter(q=>q.Y<l.Y&&Math.abs(q.X-l.X)<9).pop(),c=cols.find(c=>l.X>c.x*W&&l.X<(c.x+c.w)*W);if(n&&c)o+=`<div class="card" style="left:${c.x*W}px;top:${n.Y-9}px;width:${c.w*W}px;height:59px;opacity:.45"></div>`+pic('i_'+ids[n.t],c.x*W+7,n.Y-2,62,46,'opacity:.35')}
  for(const l of L){if(/^UP NEXT/.test(l.t))continue;const top=l.Y<140&&cols.find(c=>l.X>c.x*W&&l.X<(c.x+c.w)*W);if(top){o+=`<span class="nm" style="left:${(top.x+top.w/2)*W-118}px;top:${top.y*H+8}px;width:236px;text-align:center;font-size:21px;line-height:32px">${l.t}</span>`;continue}let t=l.t,c=/^(TOTAL|AUGMENTS|LIMITED|LIVES)/.test(t)?'lab':/OFF$/.test(t)?'off':/^(COMMON|UNCOMMON|ELDRITCH)$/.test(t)?t.toLowerCase():/^[A-Z' ]{4,}$/.test(t)?'nm':'tx';const p=/^[\d, ]+$/.test(t);if(p)c='pr';
    t=t.replace(/^([\d,]+) ([\d,]+)$/,'<s>$1</s> $2').replace(/^(TOTAL:) (.*)$/,'$1 <b>$2</b>').replace(/^Re-roll Shop$/,'&#8635; Re-roll Shop');o+=`<span class="${c}" style="left:${l.X}px;top:${l.Y-l.S*.18}px;font-size:${l.S*1.12}px">${t}${p||/^TOTAL/.test(l.t)?'<i class="coin"></i>':''}</span>`}
  const roll=rows.find(r=>r.y>.8);
  return`<style>body{margin:0;width:${W}px;height:${H}px;position:relative;overflow:hidden;background:radial-gradient(circle at 88% 30%,#3d2a63 0,transparent 38%),radial-gradient(circle at 5% 85%,#4a1d3b 0,transparent 40%),#0e0a16;font-family:Bahnschrift,"Segoe UI",sans-serif;color:#e9e3da}
  body>*{position:absolute;box-sizing:border-box}.bulb{border-radius:50%;background:#ffd98a;filter:blur(3px)}.board{left:196px;top:70px;width:1532px;height:806px;border-radius:12px;border:3px solid #6b5a3c;background:repeating-linear-gradient(92deg,#231a30 0 9px,#1f172b 9px 21px,#261c34 21px 30px);box-shadow:0 30px 90px #000}
  .col{top:100px;height:752px;background:linear-gradient(#0000,#0005);border:1px solid #4a3b5e;border-radius:10px}.plate{width:236px;height:32px;background:linear-gradient(#6d5740,#46372a);border:1px solid #8d7446;border-radius:5px}.pin{width:30px;height:30px;border-radius:50%;background:#2b2036;border:2px solid #8d7446}
  .card{background:linear-gradient(#3a3040,#221b2a);border:2px solid #a08147;border-radius:3px}.aug{background:linear-gradient(160deg,#2c5a43,#1d3a2d);border:1px solid #437a5d}.aug.bad{background:linear-gradient(160deg,#5a2333,#381724);border-color:#8a3a50}img{object-fit:cover}
  span{white-space:nowrap;line-height:1.3}.nm{font-weight:600;letter-spacing:.2px}.lab{color:#b8afc6;letter-spacing:1px}.lab b,.pr{color:#f3c257;font-weight:600}s{color:#8c8494;font-weight:400}.off{background:#2f7a4a;color:#dff7e6;padding:1px 6px;border-radius:3px}.common{color:#5fe08c;letter-spacing:2px}.uncommon{color:#69b6ff;letter-spacing:2px}.eldritch{color:#ff6f8f;letter-spacing:2px}.tx{color:#cfc7da}
  .coin{display:inline-block;width:.72em;height:.72em;border-radius:50%;background:radial-gradient(circle at 35% 30%,#ffe9a8,#e0a526 60%,#a8740f);margin-left:.35em}.foot{left:760px;top:856px;width:400px;height:62px;background:#1c1527;border:2px solid #6b5a3c;border-radius:10px}.rr{background:linear-gradient(#7a6549,#564430);border-radius:5px}
  .mouse{filter:drop-shadow(0 2px 3px #000)}</style>
  ${[...Array(26)].map((_,i)=>`<i class="bulb" style="left:${i*76+10}px;top:${26+Math.sin(i/2.1)*15}px;width:13px;height:13px;opacity:${.35+.5*(i%3)/2}"></i>`).join('')}
  <div class="board"></div><div class="foot"></div>${roll?box(roll,'rr'):''}${o}<img src="${over}" style="left:0;top:0;width:${W}px;height:${H}px"><img src="${card}" style="left:${at.x-16}px;top:${at.y-16}px">
  <svg class="mouse" style="left:${at.mx}px;top:${at.my}px" width="26" height="36" viewBox="0 0 13 18"><path d="M1 1v14l3.500-3 2.500 5 2-1-2.500-5H11z" fill="#fff" stroke="#111"/></svg>`}
async function overlay(b){const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'midway-scout-')),f=n=>path.join(tmp,n);
  try{const p=await live(b);
    // in the game the shop stands a little lower than in demo.js: Gate.cs knows where its names are
    await p.evaluate(()=>{const o=DEMO.shop1;for(const w of o.ws)w[3]+=17*o.h/1080});await scene(p,'shop');
    const d=await p.evaluate(()=>{const o=DEMO.shop1,l={};for(const[i,t,x,y,w,h]of o.ws){const q=l[i]??={t:'',x,y,h};q.t+=(q.t?' ':'')+t}return{lines:{w:o.w,h:o.h,l:Object.values(l)},ids:Object.fromEntries(Object.entries(__live.I()).map(([k,v])=>[v.n.toUpperCase(),k])),advice:__live.adviceText()}});await p.close();
    const R=d.advice.split('\n').map(r=>r.split('\t')),rows=R.filter(r=>r[0]==='H').map(r=>({x:+r[1],y:+r[2],w:+r[3],h:+r[4],pic:r[11]||''})),k=rows.findIndex(r=>r.pic==='i_kaya');if(k<0)throw Error('The made-up shop has changed: no Kaya in it');
    fs.writeFileSync(f('advice.txt'),d.advice);execFileSync('powershell',['-NoProfile','-STA','-ExecutionPolicy','Bypass','-File',path.join(__dirname,'overlay.ps1'),'-Advice',f('advice.txt'),'-Out',f('over.png'),'-Card',String(k),'-CardOut',f('card.png')],{stdio:'inherit'});
    // the card stands where Hover.Place puts it: under the column of the item
    const c=rows[k],m=c.x+c.w/2,free=R.find(r=>r[0]==='V')[4].split(';').map(q=>q.split(',').map(Number)).find(q=>Math.abs(q[0]-m)<.015),at={x:free[0]*W-140,y:free[1]*H+6,mx:c.x*W+216,my:c.y*H+20};
    const q=await b.newPage({viewport:{width:W,height:H}});await q.setContent(shopHtml(d.lines,d.ids,rows,uri(f('over.png'),'png'),uri(f('card.png'),'png'),at));await wait(q,500);
    const o=path.join(DOCS,'overlay.png');await q.screenshot({path:o,clip:{x:180,y:56,width:1740,height:860}});await q.close();console.log(kb(o))
  }finally{fs.rmSync(tmp,{recursive:true,force:true})}}

// Render the README masthead and the GitHub social card from the same art and shop.
async function social(b){
  const p=await b.newPage();
  const art=img('x_midway'),order=uri(path.join(DOCS,'buy-order.png'),'png');
  for(const [name,height] of [['banner',320],['social-preview',640]]){
    const card=name==='social-preview';
    await p.setViewportSize({width:1280,height});
    await p.setContent(`<!doctype html><meta charset="utf-8"><style>
      *{box-sizing:border-box}
      body{margin:0;background:#0b111a;color:#f4f8ff;font:normal 24px/1.35 "Segoe UI",sans-serif}
      header{height:${card?428:320}px;display:flex;align-items:center;gap:25px;padding:0 56px;
        background:${card?'linear-gradient(transparent 70%,#0b111a),':''}linear-gradient(90deg,#081421e6,#0716278c 39%,transparent 68%),url("${art}") center 12%/cover}
      .mark{width:132px;filter:drop-shadow(0 5px 18px #051120)}
      h1{font:750 79px/1.12 "Segoe UI Variable Display","Segoe UI",sans-serif;letter-spacing:-3.6px;margin:0 0 11px}
      b{color:#ffc45c;font-weight:inherit}
      p{margin:0 0 0 4px;color:#c0d6e3;font-weight:650;font-size:19px;letter-spacing:3.2px;text-transform:uppercase}
      i{font-style:normal;color:#53dab2;padding:0 3px}
      .order{display:block;width:1140px;margin:-34px auto 0}
    </style><header><img class="mark" src="${LOGO}"><div><h1>Midway <b>Scout</b></h1><p>Dota 2 <i>·</i> Midway of Madness</p></div></header>
    ${card?`<img class="order" src="${order}">`:''}`);
    const f=path.join(DOCS,name+'.png');
    await p.screenshot({path:f});console.log(kb(f))
  }
  await p.close()
}

(async()=>{fs.mkdirSync(DOCS,{recursive:true});const b=await launch();try{const jobs=[];if(on('ico'))jobs.push(ico(b));if(on('screens'))jobs.push(screens(b));if(on('overlay'))jobs.push(overlay(b));await Promise.all(jobs);if(on('social'))await social(b)}finally{await b.close()}})().catch(e=>{console.error(e);process.exit(1)});
