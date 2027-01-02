/* ---------- reading the screen ---------- */
// Positions are measured in window heights from the middle of the window, because Dota sizes its shop by height.
const TIER={common:0,uncommon:1,rare:2,legendary:3};
const nk=s=>String(s).toLowerCase().normalize('NFD').replace(/[^a-z0-9]/g,'');
function lev(a,b,max){if(Math.abs(a.length-b.length)>max)return max+1;let p=[...Array(b.length+1).keys()];for(let i=1;i<=a.length;i++){let q=[i],lo=i;for(let j=1;j<=b.length;j++){q[j]=Math.min(p[j]+1,q[j-1]+1,p[j-1]+(a[i-1]===b[j-1]?0:1));lo=Math.min(lo,q[j])}if(lo>max)return max+1;p=q}return p[b.length]}
const tol=n=>n<5?0:n<8?1:n<14?2:3;
// "LI" and "LL" are often read as one U: BUNDING UGHT is Blinding Light
const uMemo={},uShape=b=>uMemo[b]??=b.replace(/l[il]/g,'u');
const same=(a,b)=>{const d=lev(a,b,tol(b.length));if(d<=tol(b.length))return d;if(b.length<6||!a.includes('u'))return-1;const u=uShape(b);if(u===b)return-1;const e=lev(uShape(a),u,1);return e<=1?e+1:-1};
function best(txt,list){let r=null;const t=nk(txt);if(t.length<3)return null;for(const[k,id]of list){const d=same(t,k);if(d>=0&&(!r||d<r.d))r={id,d,k}}return r}
let NI=[],NS=[],NH=[];
// Small digits are often read as letters: "I DOO" is 1,000 and "4;ZOO" is 1,200 crossed out.
const DG={O:0,o:0,D:0,Q:0,I:1,l:1,'|':1,i:1,Z:2,z:2,S:5,s:5,B:8};
const digits=t=>{t=String(t).replace(/([:%])(?=\S)/g,'$1 ').replace(/(\d)\s+(?=[.,;]\s?[\dOoDQ]{3})/g,'$1').replace(/^([Il|1-9])\s?[,.;]?\s?(?=[OoDQ0-9]{3}(?:\W|$))/,(m,a)=>a in DG?DG[a]+',':a+',');
  return t.split(/(\s+)/).map(w=>/^[+*(]?[\dOoDQIl|iZzSsB.,;:%-]{2,}$/.test(w)&&(/\d/.test(w)||/^[OD]{3}$/.test(w))?w.replace(/[OoDQIl|iZzSsB]/g,c=>DG[c]).replace(/;/g,','):w).join('')};
const nums=s=>(digits(s).replace(/(\d)[.,]\s?(?=\d{3}(?!\d))/g,'$1').match(/\d+(\.\d+)?/g)||[]).map(Number);
const priceish=s=>{const t=digits(s);return /\d/.test(t)&&!/[:%]/.test(t)&&(t.match(/[a-z]/gi)||[]).length<=2};
let WORDS=null;
function sense(t){WORDS??=new Set([...NI,...NS,...NH].map(x=>x[0]).concat(Object.values(H).flatMap(h=>h.ab.flatMap(a=>[nk(a.n),...a.g.flatMap(g=>g.l.map(l=>nk(l[0])))])),Object.keys(TIER),'eldritch','limitedtimeoffer','owned','lives','atmaxlives','augments','rerollshop','total','itemactiveability','itembasestats'));
  const n=nk(t),lb=nk(t.split(':')[0]);if(n==='total')return 6;if(WORDS.has(n))return 9+n.length*.05;if(/^\d{1,2},\d{3}$|^\d{2,3}$/.test(t.trim()))return 8;if(/^total:? ?\d{1,2}[,.]?\d{3}$|^total:? ?\d{3}$/i.test(t))return 9;if(/roll.*\d|free/i.test(t))return 8.5;
  if(t.includes(':'))return (WORDS.has(lb)||CURSE[lb]?6:4)+(/\d/.test(t)?1.5:0);const v=n.length>3&&[...WORDS].some(w=>Math.abs(w.length-n.length)<3&&same(n,w)>=0);return v?5:priceish(t)?4-(/[a-z;]/i.test(t)?1:0):1+Math.min(1,n.length*.05)}
function toLines(o){ // words of one row belong together only while the gap between them is small
  const g={},out=[];for(const w of o.ws)if(!/^[AVv\u25b2\u25bc]$/.test(w[1]))(g[w[0]]??=[]).push(w); // a lone A or V is the price arrow
  for(const k in g){const ws=g[k].sort((a,b)=>a[2]-b[2]);let cur=null;
    for(const[,t,x,y,w,h]of ws){if(cur&&x-(cur.x+cur.w)<Math.max(cur.h,h)*1.3){cur.t+=' '+t;const y2=Math.max(cur.y+cur.h,y+h);cur.w=x+w-cur.x;cur.y=Math.min(cur.y,y);cur.h=y2-cur.y}else out.push(cur={k:+k,t,x,y,w,h})}}
  // the shop is read at several sizes: of the pieces that lie on each other, keep the one that makes most sense
  const big=out.filter(l=>l.k>=1000),pick=[];if(big.length){for(const l of out.map(l=>({l,q:sense(l.t)})).sort((a,b)=>b.q-a.q)){const a=l.l,on=pick.find(b=>b.k-b.k%1000!==a.k-a.k%1000&&Math.abs(a.y+a.h/2-b.y-b.h/2)<Math.max(a.h,b.h)*.6&&Math.min(a.x+a.w,b.x+b.w)-Math.max(a.x,b.x)>Math.min(a.w,b.w)*.45);if(on){const m=/:/.test(on.t)&&!/\d/.test(on.t)&&a.t.match(/:\D*(\d.*)$/);if(m)on.t=on.t.replace(/:.*$/,': '+m[1]);continue}pick.push(a)}}
  const H=o.h,W=o.w;return (big.length?pick:out).map(l=>({t:l.t,n:nk(l.t),x:(l.x-W/2)/H,w:l.w/H,y:(l.y+l.h/2)/H,h:l.h/H,c:(l.x+l.w/2-W/2)/H})).filter(l=>l.n);
}
const isTotal=n=>/^[tri1]?[o0]ta[l1i]/.test(n);
function lastNum(ls){const v=ls.filter(l=>priceish(l.t)).sort((a,b)=>a.x-b.x).flatMap(l=>nums(l.t)).filter(n=>n>=40&&n<20000);return v.length?v[v.length-1]:null}
function tierOf(l){for(const k in TIER)if(same(l.n,k)>=0)return TIER[k];return same(l.n,'eldritch')>=0?-1:null}
const CURSE={movementspeed:'movement speed',damage:'damage',spellamplification:'spell amplification',attackspeed:'attack speed',health:'health',mana:'mana',shopitemcost:'shop item cost',strength:'strength',agility:'agility',intelligence:'intelligence',allstats:'all stats'};
// what a drawback costs is fixed in the game files: this much for a common augment, twice for an uncommon one and so on
const CURSEV={movementspeed:4,damage:5,spellamplification:1,attackspeed:5,health:30,mana:30,shopitemcost:1,strength:3,agility:3,intelligence:3,allstats:2};
function drawback(ls,r=-1){const o=[];for(const l of ls){if(priceish(l.t))continue;const lb=nk(l.t.split(/[:\u2212+-]/)[0]).replace(/\d+$/,'');if(lb.length<4)continue;const k=Object.keys(CURSE).find(x=>same(lb,x)>=0||(lb.length>5&&x.startsWith(lb))||(x.length>5&&lb.startsWith(x)&&lb.length<x.length+4));if(!k)continue;
  // the number can stand in a piece of its own on the same row
  const v=r>=0?CURSEV[k]*(r+1):nums(l.t.replace(/^[^:]*:/,'')).concat(ls.filter(z=>z!==l&&Math.abs(z.y-l.y)<.007&&z.x>l.x).flatMap(z=>nums(z.t)))[0];const pc=/spell/.test(k)||k==='shopitemcost';o.push(k==='shopitemcost'?`${v?'+'+v+'% ':'higher '}shop prices`:v?`-${v}${pc?'%':''} ${CURSE[k]}`:`less ${CURSE[k]}`)}
  return[...new Set(o)].join(', ')}
// a souvenir's drawback is always the same size
const souvPen=p=>{const q=[[/spell amp/i,'-4% spell amplification'],[/attack speed/i,'-5% attack speed'],[/move/i,'-3% movement speed'],[/damage|base att/i,'-6% base damage'],[/health/i,'-7% max health'],[/mana/i,'-7% max mana'],[/cost/i,'+3% shop prices'],[/all stats/i,'-3 all stats'],[/strength/i,'-6 strength'],[/agility/i,'-6 agility'],[/intel/i,'-6 intelligence']].find(x=>x[0].test(p));return q?q[1]:p};
const curseCost=p=>{const m=p.match(/^[-+](\d+)(%?) (.*)$/),b=m&&CURSEV[nk(m[3])==='shopprices'?'shopitemcost':nk(m[3])];return curseCost0(p)*(b?.6+.2*Math.min(4,m[1]/b):1)};
const curseCost0=p=>{const a={str:'strength',agi:'agility',int:'intelligence'}[hero().attr];return/all stats/.test(p)?14:/shop prices/.test(p)?(st.round>=11?3:9):a&&p.includes(a)?9:/spell/.test(p)?(hero().dt==='m'?9:1):/damage|attack/.test(p)?(hero().dt==='p'?7:1):/strength|health/.test(p)?5:/agility|intelligence|mana/.test(p)?2:4};
function readAug(ls){ // title, "LABEL: +1" rows, rarity, and a red drawback
  const tl=ls.map(l=>[l,tierOf(l)]).filter(x=>x[1]!=null).sort((a,b)=>a[0].y-b[0].y)[0];if(!tl)return null;
  const ty=tl[0].y,r=tl[1],up=ls.filter(l=>l.y<tl[0].y),stats=up.filter(l=>/[:+]|\s-\d/.test(l.t)),heads=up.filter(l=>!stats.includes(l));
  const neg=drawback(r<0?up:ls.filter(l=>l.y>tl[0].y+.004&&l.y<tl[0].y+.05),r);
  if(r<0)return{k:null,r:0,y:ty,pen:neg||'a drawback'};
  const cand=[];const h=hero();
  h.ab.forEach((a,i)=>a.g.forEach((g,j)=>cand.push([`a:${st.hero}:${i}:${j}`,a.n,g.l])));
  for(const g in GEN)cand.push(['g:'+g,GEN[g].n,GEN[g].l]);
  for(const s in S)(S[s].g||[]).forEach((g,i)=>cand.push([`s:${s}:${i}`,S[s].n,g.l||g]));
  const lost=/^(cooldown|manacost|bonus|movement|attackspeed|spell|damage)/,hd=heads.filter(x=>!priceish(x.t)&&!lost.test(x.n));
  let b=null,two=null;const rows=stats.concat(heads.filter(x=>lost.test(x.n))),sn=rows.map(l=>[nk(l.t.split(/[:+]/)[0]).replace(/\d+$/,''),nums(l.t).map(String),l.t]);
  for(const[k,n,l]of cand){const nn=nk(n);let d=-1;for(const x of hd){let q=same(x.n,nn);if(q<0&&x.n.length>=4&&(nn.endsWith(x.n)||nn.startsWith(x.n)))q=2;if(q>=0&&(d<0||q<d))d=q}
    let lab_=0,val=0;for(const s of l){const lb=nk(s[0]),hit=sn.find(q=>q[0].length>2&&(same(q[0],lb)>=0||lb.startsWith(q[0])||q[0].startsWith(lb)));if(hit)lab_++;const v=String(parseFloat(String(s[1][r]).replace(/[^\d.]/g,'')));if(v!=='0'&&(hit?hit[1].includes(v):sn.some(q=>q[1].includes(v))))val++}
    if(d<0){if(hd.length||!val||lab_<l.length||val<l.length)continue;d=4} // no title: only a perfect match of every row counts
    const sc=-d*.4+lab_+val*.6-.25*Math.max(0,l.length-rows.length);
    if(!b||sc>b.sc){two=b;b={k,sc,d}}else if(!two||sc>two.sc)two={k,sc,d}}
  if(b&&b.d===4&&two&&two.sc>b.sc-.1)b=null;
  return{k:b&&(b.sc>.3||b.d===4||b.k[0]==='g')?b.k:null,r,y:ty,d:b?b.d:9,pen:neg||'',t:heads.map(l=>l.t).join(' ')};
}
// a card reaches from its name down to its last augment or drawback row
function cardH(bl,y,nx){let e=y+.015,t=false,m=false;for(const l of bl.filter(l=>l.y>y+.03&&l.y<nx-.028&&!/off$/.test(l.n)).sort((a,b)=>a.y-b.y)){if(l.y-e>(t?.03:.055))break;e=l.y;m=true;if(tierOf(l)!=null)t=true}
  return m?Math.min(e+(t?.017:.045),nx-.028+.017)-y+.018:.055}
function readShop(L){
  const rr=L.find(l=>/r[eo]?r?[o0][l1i]{1,2}sh[o0]p|rerol/.test(l.n)||(l.n.includes('shop')&&/roll|roii|ro11/.test(l.n))),lto=L.find(l=>/limitedtime/.test(l.n)||same(l.n,'limitedtimeoffer')>=0),tot=L.filter(l=>l.y>.19&&l.y<.26&&isTotal(l.n));
  if(!(rr&&(tot.length||lto))&&!(lto&&tot.length)&&tot.length<2)return null;
  const aug=L.find(l=>l.y<.15&&l.y>.07&&/^augments?/.test(l.n)),liv=L.find(l=>l.y>.5&&l.y<.78&&l.n==='lives');
  const cr=lto?lto.c:liv?liv.c:aug?aug.c+.008:9,R={cols:[],offers:[],odd:0};
  const inC=(c,l)=>Math.abs(l.c-c)<.135&&l.x<c+.11; // a line that starts at the card's edge belongs to a tooltip
  // columns: the title gives the middle, the TOTAL row confirms it
  const cs=[];for(const l of L)if(l.y>.08&&l.y<.145&&l.c<cr-.18){const m=best(l.t,NI);if(m&&(I[m.id].p||m.id==='aghanims_shard'))cs.push({id:m.id,c:l.c})}
  for(const t of tot){if(t.c>cr-.18)continue;const f=cs.find(c=>Math.abs(c.c-t.c)<.09);if(!f)cs.push({id:null,c:t.c+.004,seen:t})}
  for(const c of cs.sort((a,b)=>a.c-b.c)){
    const ls=L.filter(l=>inC(c.c,l)&&l.c<cr-.13),tl=ls.filter(l=>l.y>.19&&l.y<.26).sort((a,b)=>a.x-b.x),tt=tl.find(l=>isTotal(l.n));
    const sum_=q=>lastNum(q.map(l=>({...l,t:l.t.replace(/^\D+/,'')}))),total=(tt&&sum_(tl.filter(l=>Math.abs(l.y-tt.y)<.012)))??sum_(tl);
    const names=ls.filter(l=>l.y>.25&&l.y<.77&&!/[:+]/.test(l.t)&&!priceish(l.t)&&tierOf(l)==null&&l.n!=='owned');
    // all levels of Dagon and Necronomicon carry one name, so the parts below decide
    let opt=null;const nm_=c.id&&I[c.id].n,ids=c.id?Object.keys(I).filter(k=>I[k].n===nm_&&(I[k].p||k===c.id)).sort((a,b)=>I[a].c-I[b].c):Object.keys(I).filter(k=>I[k].p);
    for(const id of ids)for(const p of I[id].p||[]){const left=names.slice(),got=[];let d=0;
      for(const x of p){let bi=-1,bd=9;left.forEach((l,i)=>{const q=same(l.n,nk(I[x].n));if(q>=0&&q<bd){bd=q;bi=i}});if(bi>=0){got.push({id:x,l:left.splice(bi,1)[0]});d+=bd}else got.push({id:x,l:null})}
      const hit=got.filter(g=>g.l).length;if(c.id||hit===p.length&&hit>=2){const sc=hit-d*.1;if(!opt||sc>opt.sc)opt={id,got,sc,hit}}}
    if(!opt&&!c.id){R.odd++;continue}if(opt)c.id=opt.id;
    const got=(opt?opt.got:[]),ys=got.filter(g=>g.l).map(g=>g.l.y).sort((a,b)=>a-b),parts=[];
    // the recipe scroll is a price without a name
    const bare=ls.filter(l=>l.y>.26&&l.y<.77&&priceish(l.t)&&!ys.some(y=>l.y>y-.006&&l.y<y+.034)&&nums(l.t).some(n=>n>=40)).sort((a,b)=>b.y-a.y)[0];
    for(const g of got){if(!g.l){parts.push({id:g.id,price:null,owned:false,unseen:true});continue}
      const y=g.l.y,nx=Math.min(...ys.filter(q=>q>y+.01),bare&&bare.y>y?bare.y-.02:9,.795),bl=ls.filter(l=>l.y>y+.005&&l.y<nx-.012),owned=bl.some(l=>l.y<y+.034&&same(l.n,'owned')>=0);
      const a=readAug(bl.filter(l=>l.y>y+.03));parts.push({id:g.id,owned,price:owned?0:lastNum(bl.filter(l=>l.y<y+.03)),aug:a,x:c.c,y,h:cardH(bl,y,nx)})}
    // the dark OWNED is often not read, but the game says what is in the bag
    parts.forEach((p,i)=>{if(p.price==null&&st.owned.filter(y=>y===p.id).length>parts.filter((q,j)=>q.id===p.id&&q.owned&&j!==i).length){p.price=0;p.owned=true}});
    let rec=bare?lastNum([bare]):null;const rc=I[c.id].r||0;
    // a recipe below the edge of the shop: what the TOTAL has left over is its price
    if(rc&&rec==null&&total&&parts.length&&parts.every(p=>p.price!=null)){const v=total-parts.reduce((s,p)=>s+p.price,0);if(v>=rc*.6&&v<=rc*1.5)rec=v}
    {const un=parts.filter(p=>p.price==null);if(total&&un.length&&un.length<4){const have=parts.reduce((s,p)=>s+(p.price||0),0)+(rc?rec??rc:0);let win=null;
      const bagN=x=>st.owned.filter(y=>y===x).length;const go=(i,sum,w,ch)=>{if(i===un.length){const e=Math.abs(have+sum-total);if(e<=Math.max(4,total*.004)&&(!win||w<win.w))win={w,ch:ch.slice()};return}
        const p=un[i],base=cost(p.id),dup=un.slice(0,i).filter((q,j)=>q.id===p.id&&ch[j]===0).length;for(const[q,z]of[[0,bagN(p.id)>dup?0:p.unseen?3:2],[base,1],...(p.aug?.k||p.aug?.r>0||p.aug?.t!=null?[[base+RC[p.aug.r],.5]]:RC.map(z=>[base+z,2.5]))]){ch.push(q);go(i+1,sum+q,w+z,ch);ch.pop()}};
      go(0,0,0,[]);if(win)un.forEach((p,i)=>{p.price=win.ch[i];p.solved=true;if(!win.ch[i])p.owned=true})}}
    // one price hidden, all others known: what the TOTAL has left over is that price (not when the name is hidden too and a recipe could be mistaken for it)
    {const u=parts.filter(p=>p.price==null);if(total&&u.length===1&&(!rc||rec!=null&&!u[0].unseen)){const v=total-parts.reduce((s,p)=>s+(p.price||0),0)-(rc?rec:0),q=cost(u[0].id);if(v>=q*.6&&v<=(q+1200)*1.3){u[0].price=v;u[0].solved=true}}}
    // every price read, but they miss the TOTAL: put back a lost thousand, otherwise don't trust the ones that look too cheap
    if(total&&parts.length&&parts.every(p=>p.price!=null)){const off=total-parts.reduce((s,p)=>s+p.price,0)-(rc?rec??rc:0),slack=Math.max(4,total*.004,rc&&rec==null?rc*.3:0);
      if(Math.abs(off)>slack){const full=p=>cost(p.id)+(p.aug?.r>=0&&(p.aug.k||p.aug.t)?RC[p.aug.r]:0),k=Math.round(off/1000),fix=k>0&&Math.abs(off-k*1000)<=slack?parts.filter(p=>!p.owned&&p.price<1000&&p.price+k*1000<=full(p)*1.4):[];
        // one price misread, such as the struck out one: the difference makes it exactly the usual price with its augment
        const one=parts.filter(p=>!p.owned&&Math.abs(p.price+off-full(p))<=4);if(fix.length===1){fix[0].price+=k*1000;fix[0].solved=true}else if(one.length===1){one[0].price+=off;one[0].solved=true}else parts.forEach(p=>{if(!p.owned&&p.price<full(p)*.85)p.bad=true})}}
    const known=parts.every(p=>p.price!=null),sum=parts.reduce((s,p)=>s+(p.price||0),0)+(rc?rec??rc:0),list=parts.reduce((s,p)=>s+(p.owned?0:cost(p.id)+(p.aug?.k?RC[p.aug.r]:0)),0)+rc;
    const near=(a,b,q)=>a!=null&&b!=null&&Math.abs(a-b)<=Math.max(3,b*q);
    let tc=total,sure=true;if(c.id!=='aghanims_shard'){if(known&&near(total,sum,.004)&&total>=list*.65);else if(near(total,list,.3));else if(known&&near(sum,list,.3))tc=sum;else sure=false}
    else if(tc==null){tc=lastNum(ls.filter(l=>l.y>.2&&l.y<.5));sure=tc!=null&&tc>800&&tc<2600}
    R.cols.push({id:c.id,c:c.c,total:tc,sure,parts,bot:Math.max(.227,rec!=null&&bare?bare.y+.023:0,...parts.filter(p=>p.y).map(p=>p.y-.018+p.h))});
  }
  // right side: augment, limited offers, lives
  const rs=L.filter(l=>Math.abs(l.c-cr)<.14),y1=lto?lto.y:.29,y2=liv?liv.y:.6;
  const ab=rs.filter(l=>l.y>.12&&l.y<y1-.008),a=readAug(ab);
  if(a){const p=lastNum(ab.filter(l=>l.y>.18));R.offers.push({k:a.k,r:a.r,pen:a.pen,price:p,sure:!!a.k&&p>=200&&p<4000,t:a.t,x:cr,y:.137,h:y1-.137-.022,aug:1})}
  if(lto){const ls=rs.filter(l=>l.y>y1+.012&&l.y<y2-.02),nm=[];
    for(const l of ls){if(priceish(l.t)||/off$/.test(l.n))continue;const m=best(l.t,NI)||best(l.t,NS);if(m)nm.push({l,id:m.id})}
    // long names stand on two rows
    ls.forEach(l=>{const q=ls.find(z=>z.y>l.y+.01&&z.y<l.y+.035&&!priceish(z.t));if(q&&!nm.some(n=>n.l===l||n.l===q)){const m=best(l.t+q.t,NI)||best(l.t+q.t,NS);if(m)nm.push({l,id:m.id})}});
    for(const{l,id}of nm.sort((a,b)=>a.l.y-b.l.y)){const p=lastNum(ls.filter(z=>z.y>l.y+.02&&z.y<l.y+.062));const it=I[id]?p&&Object.keys(I).filter(k=>I[k].p&&I[k].n===I[id].n).sort((a,b)=>Math.abs(p-cost(a)*.8)-Math.abs(p-cost(b)*.8))[0]||id:null;
      R.offers.push({k:it?'i:'+it:id,price:p,sure:p!=null&&(!it||p<=cost(it)*1.3&&p>=cost(it)*.15),x:cr,y:l.y-.032,h:.088})}}
  if(liv){const p=lastNum(rs.filter(l=>l.y>liv.y+.05&&l.y<liv.y+.13));R.life=rs.some(l=>l.y>liv.y&&/ma[xy]/.test(l.n))?'max':p>=100&&p<2500?p:null;R.lifeAt={x:cr,y:liv.y+.0152,h:.099}}
  if(rr){const row=L.filter(l=>Math.abs(l.y-rr.y)<.016).sort((a,b)=>a.x-b.x),after=[rr.t.replace(/^.*sh[o0]p/i,'')].concat(row.filter(l=>l.x>rr.x+rr.w*.6&&l.x<rr.x+rr.w+.12).map(l=>l.t)).join(' ');
    R.free=/free/i.test(after)?nums(after)[0]||1:0;R.rr=R.free?0:nums(after).find(n=>n>=10&&n<4000)??null;R.rrAt=rr;const g=row.filter(l=>l.c<rr.x&&l.c>rr.x-.2&&priceish(l.t)).flatMap(l=>nums(l.t));R.gold=g.length?g[g.length-1]:null}
  return seatShop(R,cr);
}
// Where the columns of a shop stand (at a height of 1080): 302 apart and centred on 958, the column on the right after them. A title read by half has its middle elsewhere, so it only tells which place is meant.
function seatShop(R,cr){const sh=live.ar&&live.ar<1.7?940:960,px=x=>x*1080+sh,un=x=>(x-sh)/1080,cs=R.cols.map(c=>px(c.c)),r=cr<5?px(cr):null;let b=null;if(!cs.length)return R;
  // the column on the right is always read well and tells how many there are; without it the number of this shop stays
  const was=r==null&&live.shop?.n||0;for(let n=1;n<7;n++){if(n<cs.length||r!=null&&Math.abs(962.5+151*n-r)>30||was&&n!==was)continue;const q=cs.map(x=>958-151*n+302*Math.max(0,Math.min(n-1,Math.round((x-958+151*n)/302)))),e=[...q.map((x,i)=>Math.abs(x-cs[i])),...(r==null?[]:[Math.abs(962.5+151*n-r)])];if(new Set(q).size<q.length)continue;const m=Math.max(...e),t=e.reduce((s,x)=>s+x,0);if(m<(r!=null||was?100:45)&&(!b||t<b.t-.01))b={q,n,t}}
  if(!b)return R;R.n=b.n;
  // the reroll button: only the middle of gold and button together stays in place, so the button moves with the length of both numbers
  if(R.rrAt){const g=String(Math.round(st.gold||R.gold||1000)).length,q=R.rr?String(R.rr).length:3,w=q<3?201:q>3?222:208;R.rrBox=[un((g<3?905:g<4?913:g>4?930:924)+(q<3?2:q>3?-7:0)),871/1080,w/1080,36/1080]}
  R.cols.forEach((c,i)=>{c.c=un(b.q[i]);c.parts.forEach(p=>{if(p.x!=null)p.x=c.c})});if(r!=null){const x=un(962.5+151*b.n);R.offers.forEach(f=>f.x=x);if(R.lifeAt)R.lifeAt.x=x}return R}
const rrMark=s=>s.rrBox?mark(...s.rrBox):mark(s.rrAt.x-.02,s.rrAt.y-.022,s.rrAt.w+.09,.044);
// the same shop read again: rows that moved by a pixel or two stay where they were, so that no light trembles
function still(R,o){if(!o||o.n!==R.n)return R;const near=(a,b)=>a!=null&&b!=null&&Math.abs(a-b)<.007;
  // a column that Dota's own box covers for a moment is still there, as long as everything else is the same shop
  const at=(q,c)=>q.cols.find(d=>Math.abs(d.c-c.c)<.02),lost=o.cols.filter(c=>!at(R,c));if(lost.length===1&&R.cols.length>1&&R.cols.every(c=>at(o,c)?.id===c.id)&&R.rr===o.rr&&R.free===o.free&&(o.kept||0)<4){R.cols.push(lost[0]);R.cols.sort((a,b)=>a.c-b.c);R.kept=(o.kept||0)+1}
  for(const c of R.cols){const d=o.cols.find(d=>d.id===c.id&&Math.abs(d.c-c.c)<.02);if(!d)continue;c.parts.forEach((p,i)=>{const q=d.parts[i];if(q?.id===p.id&&near(p.y,q.y)){p.y=q.y;if(near(p.h,q.h))p.h=q.h;if(p.aug&&near(p.aug.y,q.aug?.y))p.aug.y=q.aug.y}});if(near(c.bot,d.bot))c.bot=d.bot}
  for(const f of R.offers){const g=o.offers.find(g=>g.k===f.k&&near(g.y,f.y));if(g){f.y=g.y;if(near(f.h,g.h))f.h=g.h}}if(R.lifeAt&&o.lifeAt&&near(R.lifeAt.y,o.lifeAt.y))R.lifeAt.y=o.lifeAt.y;return R}
function readStage(L){for(const l of L){if(l.y>.13||Math.abs(l.c)>.4)continue;const n=l.n.replace(/[il|](?=\d|$)/g,'1');if(/comp/.test(n))continue;
  let m=n.match(/t?a[gc]e([123])([123])?/);if(m){if(m[2])return(+m[1]-1)*5+ +m[2]-1;if(/f[il1]na|nale/.test(n))return[3,8,13][m[1]-1]}
  if(/s[i1l]de?.{0,2}sh/.test(n))return/2$/.test(n)?9:4;if(/grandf|ndfina/.test(n))return 13;if(/encore|enc0re/.test(n)&&n.length<16)return 14}
  return null}
function readDiff(L){for(const l of L)if(l.y>.02&&l.y<.12&&l.x<-.6){const i=['clown','joker','jester','harlequin','puppetking','insanity'].findIndex(w=>l.n.includes(w));if(i>=0)return i}return null}
// Dota prints long names very small, so "KEEPER OF THE LIGHT" comes out as "KEIPER O? LICHT": what part of the read letters stands in a name in the same order
function likeName(t,id){const a=t.replace(/[^a-z]/g,''),b=nk(H[id].n);if(!a)return 0;let p=Array(b.length+1).fill(0);for(const c of a){const q=[0];for(let j=1;j<=b.length;j++)q[j]=c===b[j-1]?p[j-1]+1:Math.max(p[j],q[j-1]);p=q}return p[b.length]/a.length}
function looseName(t){if(t.replace(/[^a-z]/g,'').length<5)return null;const top=(l,gap)=>{const s=l.map(h=>[likeName(t,h),h]).sort((a,b)=>b[0]-a[0]);return s[0]&&s[0][0]>=.75&&s[0][0]-(s[1]?.[0]||0)>=gap?s[0][1]:null};
  return top(Object.keys(H),.22)||top(Object.keys(live.alV||{}).filter(h=>H[h]&&live.alV[h]>1),.25)}
// The selected hero's name stands above the portrait, their gold at the bottom right corner.
function readHud(L,ar){const half=ar/2,nm=L.filter(l=>l.y>.842&&l.y<.872&&l.x>-.37&&l.c<-.195).sort((a,b)=>a.x-b.x).map(l=>l.n).join(''),g=L.filter(l=>l.x>half-.16&&l.y>.95&&l.y<.99&&/\d/.test(l.t)&&!/[a-z]{2}/i.test(l.t)).sort((a,b)=>b.w-a.w)[0];let id=null;
  if(nm.length>2){const b=best(nm,NH);id=b?b.id:null;if(!id&&nm.length>=5){const c=NH.filter(h=>h[0].startsWith(nm));if(c.length===1)id=c[0][1]}if(!id&&live.screen)id=looseName(nm)}
  const v=g?nums(g.t):[];return{id,nm,gold:v.length?v[v.length-1]:null}}
const CARDS={Crumpy:{'Receive a random souvenir':'rs','Legendary Souvenir Augment':'la','Rare Souvenir Augment':'ra'},Pogo:{'Random Augment':'','Augment Upgrader':'','2 Augment Cleansers':'','Augment Cleanser':''},Tubby:{'Grow Augment':'','Shrink Augment':'','Take the Gold':''},Fortuna:{'Reach for the Chest':'','Safe Option':''},Doozy:{'+1 Item Charge augment':'','Augment Amplifier':''},Eggmund:{'Take the Egg':'','Turn in the Egg':'','Double or Nothing':''},Keeno:{'Cooldown Reduction Augment':'','Area of Effect Augment':'','Take the Gold':''},Bashy:{'Glass Cannon Augment':'','Take the Gold':''},Splashy:{'Plunge Augment':'','Splash Augment':'','Take the Gold':''},Zappy:{'Spell Amplification Augment':'','Magic Resistance Augment':'','Take the Gold':''},Asmodeal:{'Hexed Bargain Augment':'','Unwavering Condition':'','Gold':''},Shifty:{'Fill Augment Slots':''},Smitty:{'Tune Augments':''},Recycleseus:{'Scrap Item':''},Ditto:{'Duplicate Augment':''},Rubick:{'Purchase the Tome':'','Purchase the Scroll':''}};
function readChoice(L){
  let v=null;for(const n in CARDS){const l=L.find(l=>l.c<-.1&&l.c>-.72&&l.y>.18&&l.y<.42&&l.h>.016&&same(l.n,nk(n))>=0);if(l){v=n;break}}
  const band=L.filter(l=>l.y>.25&&l.y<.62&&l.c>-.45);
  const head=L.some(l=>/chooseyour|yourfreesouvenir/.test(l.n));let sv=[];for(const l of band){const m=best(l.t,NS);if(m){sv.push({id:m.id.slice(2),l,d:m.d});continue}
    // half a title, when Dota's own box covers the rest of it
    if((v==='Crumpy'||head)&&l.n.length>5&&l.y>.36&&l.y<.42&&l.t===l.t.toUpperCase()){const q=NS.filter(z=>z[0].startsWith(l.n));if(q.length===1)sv.push({id:q[0][1].slice(2),l,d:4})}}
  sv=sv.filter(a=>!sv.some(b=>b!==a&&b.id===a.id&&(b.d<a.d||b.d===a.d&&sv.indexOf(b)<sv.indexOf(a)))); // the same name read twice is one card
  // a card can also offer an augment for a souvenir you have
  const au=band.flatMap(l=>{const m=/^(rare|legendary)souveniraugment$/.exec(l.n)||[['raresouveniraugment','rare'],['legendarysouveniraugment','legendary']].find(q=>same(l.n,q[0])>=0);return m?[{r:TIER[m[1]],l}]:[]}).filter((a,i,q)=>q.findIndex(b=>Math.abs(b.l.c-a.l.c)<.1)===i&&!sv.some(b=>Math.abs(b.l.c-a.l.c)<.1));
  const ch=head;
  // cards of one offer stand on one row
  const row=sv.filter(a=>sv.some(b=>b!==a&&Math.abs(a.l.y-b.l.y)<.03));
  if((v==='Crumpy'||ch||row.length>1)&&sv.length>=(v||ch?1:2)){
    const cards=sv.concat(sv.length?au:[]).map(({id,r,l})=>{const near=L.filter(z=>z.y>l.y&&Math.abs(z.c-l.c)<.13),pen=near.filter(z=>/^lose\b|^shop items? cost/i.test(z.t)).map(z=>z.t+near.filter(q=>q!==z&&q.x>z.x&&Math.abs(q.y-z.y)<.006).sort((p,q)=>p.x-q.x).map(q=>' '+q.t).join('')).join(', ');return{id,x:l.c,y:l.y,pen:id?souvPen(pen):pen?souvPen(pen):drawback(near),...(id?{}:{r,t:RN[r]+' souvenir augment'})}});return{who:v||'Crumpy',souv:cards}}
  if(!v){for(const n in CARDS){const u=Object.keys(CARDS[n]).filter(t=>t.length>9&&t!=='Take the Gold');if(n!=='Pogo'&&u.length&&u.filter(t=>band.some(l=>same(l.n,nk(t))>=0)).length>=Math.min(2,u.length)&&u.length>1){v=n;break}}}
  if(!v)return null;const cards=[];
  for(const t in CARDS[v]){const k=nk(t),l=band.filter(l=>same(l.n,k)>=0).sort((a,b)=>same(a.n,k)-same(b.n,k))[0]||band.find(l=>l.n.length>5&&k.startsWith(l.n)&&band.some(z=>z!==l&&Math.abs(z.c-l.c)<.06&&z.y>l.y&&z.y<l.y+.045&&same(l.n+z.n,k)>=0));if(l)cards.push({t,x:l.c,y:l.y,l,d:same(l.n,k)<0?9:same(l.n,k)})}
  // one title is one card: of two names that both fit it, the closer one
  for(let i=cards.length;i--;){const a=cards[i];if(cards.some(b=>b!==a&&b.l===a.l&&(b.d<a.d||b.d===a.d&&cards.indexOf(b)<i)))cards.splice(i,1)}cards.forEach(c=>{delete c.l;delete c.d});
  return cards.length?{who:v,cards}:null;
}

// Where the cards of an offer stand. The game centres them around one point: Crumpy's are 300 wide and 436 high, everybody else's 240 and 366, with 16 between them (at a height of 1080).
// The titles only tell which place is meant, so a title read by half or while the window still opens gives the right card too.
function seat(c){const l=c?.souv||c?.cards;if(!l?.length)return c;const big=c.who==='Crumpy',w=(big?300:240)/1080,y=(big?302:337)/1080,h=(big?436:366)/1080,mid=160/1080,step=w+16/1080;
  const at=o=>l.map(z=>mid+(Math.round((z.x-mid)/step-o)+o)*step),far=q=>q.reduce((s,x,i)=>s+Math.abs(x-l[i].x),0),odd=at(0),even=at(.5),q=far(odd)<=far(even)?odd:even,ok=new Set(q.map(x=>x.toFixed(3))).size===l.length;
  l.forEach((z,i)=>{z.b=[(ok?q[i]:z.x)-w/2,y,w,h]});return c}

/* ---------- deciding ---------- */
const mark=(x,y,w,h,tone,label)=>({x,y,w,h,tone,label});
const AW=.121;
// the augments known to sit on an item: they came with one of its parts
const augsOn=x=>st.augs.filter(a=>a.on&&(a.on===x||(I[x]?.p&&contains(x,a.on))));
const keepVal=x=>{const h=hero();return Math.max(h.si[x]||h.it.includes(x)||h.an.includes(x)?finVal(x,h):0,...targets(x,h).filter(t=>!st.owned.includes(t.t)).map(t=>t.v*.8),0)};
const handy=()=>[...new Set(st.owned)].filter(x=>I[x]&&x!=='aghanims_shard'&&x!=='ultimate_scepter'&&!x.startsWith('dark_carnival'));
const bestItem=()=>handy().filter(x=>I[x].p&&!BOOTS.includes(x)&&cost(x)>=1500).sort((a,b)=>finVal(b,hero())-finVal(a,hero())||cost(b)-cost(a))[0]||null;
const sumA=x=>augsOn(x).reduce((s,a)=>s+augScore(a.k,a.r).v,0),inFocus=x=>{const f=focus();return!!f&&(f===x||contains(f,x))};
// an old item whose augments are worth more than the item: Recycleseus gives them back
const oldGem=()=>{const b=bestItem();return handy().filter(x=>x!==b&&!inFocus(x)&&keepVal(x)<55&&augsOn(x).some(a=>augScore(a.k,a.r).v>=55)).sort((a,b)=>sumA(b)-sumA(a))[0]||null};
// which item to hand to a visitor who works on one
function handOver(who){const b=bestItem(),r=st.round,top=(l,f)=>l.map(x=>({x,v:f(x)})).sort((a,b)=>b.v-a.v)[0]?.x||null;
  if(who==='Shifty'){if(r>11)return null;const boss=[1,2].some(k=>/boss|final/.test(D.rounds[r+k]?.kind));
    return top(handy().filter(x=>x!==b&&I[x].p&&cost(x)>=1800&&!BOOTS.includes(x)&&!inFocus(x)&&!(boss&&keepVal(x)>=72)),x=>freeS(x)*1.2+cost(x)/2500+(I[x].a?1:0)-keepVal(x)/(boss?25:60))}
  if(who==='Recycleseus')return oldGem();
  if(who==='Smitty')return top(handy().filter(x=>{const a=augsOn(x);return a.length>1&&a.some(y=>y.r>=2)&&sumA(x)/a.length<48}),x=>augsOn(x).reduce((s,a)=>s+a.r+1,0));
  if(who==='Ditto')return top(handy().filter(x=>augsOn(x).length&&sumA(x)/augsOn(x).length>=58),x=>sumA(x)/augsOn(x).length);
  if(who==='Doozy')return top(handy().filter(x=>augsOn(x).length>1&&freeS(x)),sumA)||b;
  return null}
// something worth preparing for a visitor who is about to come
function prepTip(){const r=st.round,g=r>=4&&r<=12?oldGem():null,b=r>=10&&r<=11?bestItem():null;
  if(b)return{id:b,t:'Keep a socket open here. Doozy brings an Augment Amplifier soon.'};
  return g?{id:g,t:'Do not sell this. Recycleseus can give its augments back.'}:null}
function pickVisitor(ch){const h=hero(),t=n=>ch.cards.find(c=>c.t===n);let c=null,why_='',item=null;const r=st.round;
  const V=D.visitors.find(v=>v.n===ch.who),note=V?V.why:'';
  switch(ch.who){
    case'Crumpy':
      if(funPlan()?.stack){
        c=t('Legendary Souvenir Augment')||t('Rare Souvenir Augment');
        if(c){why_='A chance to stack another upgrade on '+S[funPlan().id].n+'.';break}
      }
      c=r>=8?t('Legendary Souvenir Augment')||t('Rare Souvenir Augment')||t('Receive a random souvenir'):t('Receive a random souvenir')||t('Legendary Souvenir Augment')||t('Rare Souvenir Augment');break;
    case'Pogo':c=t('Augment Upgrader');break;
    case'Tubby':c=t(visPick(V)==='Grow'?'Grow Augment':'Shrink Augment');break;
    case'Zappy':c=t('Take the Gold');break;
    case'Fortuna':{const w=wantNow();if(w&&w.cost>st.gold&&w.cost<=st.gold+300){c=t('Safe Option');why_=`The safe 300 gold lets you finish ${I[w.t].n} now.`}else c=t('Reach for the Chest');break}
    case'Doozy':item=handOver('Doozy');c=t('Augment Amplifier');if(item)why_=`Put it on ${I[item].n}. It strengthens every other augment there.`;break;
    case'Shifty':item=handOver('Shifty');if(item){c=t('Fill Augment Slots');why_=`Give ${I[item].n}. You can spare it for two stages, and it comes back with every socket filled.`}else why_=r>11?'The item would not be back in time.':'You have no finished item you can spare for two stages.';break;
    case'Smitty':item=handOver('Smitty');if(item){c=t('Tune Augments');why_=`Give ${I[item].n}. Its augments are rare but do little for you, and they all move to one skill or souvenir.`}else why_='He swaps augments for random ones. Only worth it for rare augments that do not suit you.';break;
    case'Recycleseus':item=handOver('Recycleseus');if(item){c=t('Scrap Item');why_=`Give ${I[item].n}. You have outgrown it, and its augments come back to you.`}else why_='He destroys the item. Only worth it for an old item with strong augments.';break;
    case'Ditto':item=handOver('Ditto');c=t('Duplicate Augment');why_=item?`Use ${I[item].n}. He copies one of its augments at random, and they are all good for you.`:'He copies at random. Use an item that holds only your best augment.';break;
    case'Bashy':c=t(st.lives<=0||(h.atk==='melee'&&h.attr==='str'&&st.diff>=2)?'Take the Gold':'Glass Cannon Augment');break;
    case'Eggmund':c=t('Turn in the Egg')||t('Take the Egg');break;
    case'Asmodeal':c=r<=4&&h.dt==='p'&&st.lives>1?t('Hexed Bargain Augment'):null;break;
    case'Keeno':case'Splashy':c=t('Take the Gold');break;
    case'Rubick':c=t('Purchase the Tome');break;
  }
  // what counted runs of this hero say, against the usual choice. A choice made for a reason of this moment stays
  if(cfg.dmg){const m={Bashy:['Glass Cannon Augment',st.lives>0?6:0],Keeno:['Area of Effect Augment',3]}[ch.who];if(m?.[1]&&t(m[0]))return{c:t(m[0]),why:`Measured: runs with it dealt about ${m[1]}% more damage.`,item};return{c,why:why_||note,item}}
  const q=V3[st.hero]?.v,pt=x=>q?.[ch.who+'|'+x]||0;if(q&&!why_&&!(ch.who==='Bashy'&&st.lives<=0)){const l=ch.cards.map(x=>({x,p:pt(x.t),z:pt(x.t)*.5+(x===c?3:0)}));if(ch.who==='Asmodeal'){for(const o of l)if(o.x!==c&&o.p<=0)o.z=-9;l.push({x:null,p:0,z:c?1:3})}l.sort((a,b)=>b.z-a.z);
    const w=l[0];if(w?.x&&w.p>=5&&(w.x!==c?w.z>=4:1)){c=w.x;why_=`${h.n} won clearly more often with it, by a count of three million runs across the heroes.`}else if(w&&w.x!==c){const bad=pt(c?.t)<-4;c=w.x;if(bad)why_=`${h.n} won clearly less often with the other choice, by a count of three million runs across the heroes.`}}
  return{c,why:why_||note,item}}
function wantNow(){return pool().filter(t=>!st.owned.includes(t)).map(t=>({t,...need(t,st.owned)})).filter(x=>x.used>0).sort((a,b)=>a.cost-b.cost)[0]}
// the price of an augment on its own (twice what it adds to an item) against its usual one, and against the gold of these stages
function augCost(price,r){if(price==null)return 0;return clamp((price/RC[r]/2-1)*30,-8,12)+clamp(price/(st.gold+roundGold(1)||1)*12-4,-2,6)}
function augAdd(p,host){if(!p)return{v:0,w:[]};let v=0;const w=[];if(p.k){const s=augScore(p.k,p.r);
  // it stays when the part is combined, so base stats are worth as much as the item they end up in
  if(p.k==='g:base'){const t=host&&!st.owned.includes(host)?host:null;s.v+=clamp(((t?cost(t):1500)-4000)/400,-10,6);
  // it strengthens passive values too: a cooldown cut grows with every one of them, and four sockets of it take Octarine Core near its limit
  if(t==='octarine_core'||t==='dc_spell_prism')s.v+=5+3*augsOn(t).filter(x=>x.k==='g:base').length}
  if(p.k[0]==='g'&&host&&p.k!=='g:base'||p.k==='g:base'&&SKT('b')[host]?.[1]>=5){const q=genFit(p.k.slice(2),host,p.r);s.v+=q==null?-10:clamp(q*.7,-6,10)}
  p.v=clamp(s.v,2,99); // on an item its price is always the usual one, a discount belongs to the item
  v+=s.v>=48?Math.min(16+p.r*2,(s.v-48)*(.36+p.r*.03)):-RC[p.r]/1200*6*Math.min(1,(48-s.v)/20);w.push(why(`Comes with ${RN[p.r].toLowerCase()} ${aug(p.k).n}. ${s.v>=60?'That augment suits you.':'That augment adds little for you.'}`,'game'))}
  if(p.pen){v-=curseCost(p.pen)*(p.k?.6:.8);w.push(why(`It carries a drawback: ${p.pen}.`,'game'))}return{v,w}}
const augTxt=a=>[a.k?`${RN[a.r]} augment, ${aug(a.k).n.split(':')[0]} (${vals(aug(a.k).l.filter(x=>nz(x[1][a.r])),a.r)})`:a.r>=0&&!(a.k===null&&a.pen&&!a.t)?`${RN[a.r]} augment, name not read`:'',a.pen?'Drawback: '+a.pen:''].filter(Boolean).join('. ');
// act 1: the limited offers cost winners more than they gave, except a cheap Shard or a finished small item
const offerAdd=id=>id.startsWith('dark_carnival')?0:st.round>3||id==='aghanims_shard'||(I[id].p&&cost(id)<=1200)||need(focus()||id,[...st.owned,id]).cost<need(focus()||id,st.owned).cost&&focus()?3:-9;
function candidates(R){const o=[];
  R.cols.forEach((c,ci)=>{
    if(c.id!=='aghanims_shard'||c.total!=null){const s=itemScore(c.id),open=c.parts.filter(p=>!p.owned);let v=s.v,w=s.why.slice();
      const exs=[];for(const p of open){const a=augAdd(p.aug,c.id);v+=a.v;w.push(...a.w);const x=extra(p);if(x){p.aug.xv=x.v;exs.push(x);w.push(...exWhy(x))}}
      if(open.length<c.parts.length||!open.length){v+=6}
      o.push({key:'c'+ci,ci,id:c.id,gain:[c.id],lose:c.parts.filter(p=>p.owned).map(p=>p.id),ex:exSum(exs),n:I[c.id].n,verb:open.length<c.parts.length?'Finish':'Buy all of',price:c.total,sure:c.sure&&c.total!=null,v,why:w,augs:open.map(p=>p.aug).filter(a=>a?.k),subs:open.filter(p=>p.aug).map(p=>augTxt(p.aug)),pens:open.map(p=>p.aug?.pen).filter(Boolean),cx:c.c,at:mark(c.c-AW,.166,AW*2,c.bot-.166)})}
    c.parts.forEach((p,pi)=>{if(p.owned||p.unseen&&!p.solved)return;const s=itemScore(p.id),a=augAdd(p.aug,c.id),ex=extra(p);if(ex){p.aug.xv=ex.v;a.w.push(...exWhy(ex))}const base=cost(p.id)+(p.aug?.k?RC[p.aug.r]:0);
      o.push({key:'p'+ci+'.'+pi,ci,part:1,id:p.id,gain:[p.id],lose:[],ex,n:I[p.id].n,verb:'Buy',price:p.price,sure:p.price!=null&&!p.bad&&p.price>=cost(p.id)*.55&&p.price<=(cost(p.id)+1200)*1.35,v:s.v+a.v,why:s.why.concat(a.w),augs:p.aug?.k?[p.aug]:[],subs:p.aug?[augTxt(p.aug)]:[],pens:p.aug?.pen?[p.aug.pen]:[],cx:c.c,at:mark(c.c-AW,p.y-.018,AW*2,p.h||.05)})})});
  R.offers.forEach((f,i)=>{let s,n,verb='Buy';if(f.sold)return;if(f.aug){if(!f.k)return;s=augScore(f.k,f.r);const so=socketOffer(f.k,f.r);f.so=so;s={v:clamp(s.v-augCost(f.price,f.r)+so.v,2,99),why:[...so.w,...s.why]};f.v=s.v;if(f.price!=null&&Math.abs(f.price/RC[f.r]/2-1)>.08)s.why.push(why(`It costs ${fmt(f.price)}, usually ${fmt(RC[f.r]*2)}.`,'game'));n=`${RN[f.r].toLowerCase()} ${aug(f.k).n}`;verb='Buy the augment'}else if(f.k.startsWith('v:')){s=souvScore(f.k.slice(2));n=S[f.k.slice(2)].n;verb='Buy the souvenir'}else{s=itemScore(f.k.slice(2));s.v+=offerAdd(f.k.slice(2));n=I[f.k.slice(2)].n}
    const v=s.v-(f.pen?curseCost(f.pen):0),w=f.pen?s.why.concat(why(`It carries a drawback: ${f.pen}.`,'game')):s.why;
    o.push({key:'o'+i,id:f.k,so:f.so,gain:f.k.startsWith('i:')?[f.k.slice(2)]:[],lose:[],n,verb,price:f.price,sure:f.sure,v,why:w,augs:f.aug?[f]:[],subs:f.pen?['Drawback: '+f.pen]:[],pens:f.pen?[f.pen]:[],at:mark(f.x-.125,f.y,.25,f.h)})});
  if(typeof R.life==='number'){const s=serviceScore('life');o.push({key:'life',gain:[],lose:[],n:'an extra life',verb:'Buy',price:R.life,sure:true,v:s.v,why:s.why,augs:[],at:mark(R.lifeAt.x-.125,R.lifeAt.y,.25,R.lifeAt.h)})}
  return o}
function decide(R){ // buy the best thing, look again with it in the bag, and so on
  const keep=st.owned,souvs=st.souvs,augs=st.augs,g0=st.gold,last=st.round>=13;let gold=g0;const buys=[],used=new Set(),floor=last?32:st.round<=4?42:50;let all=candidates(R);const first=all;
  // from act 2 on: a top item that the next shop's gold can finish is worth more than small things now
  const aim=last||st.round<4?null:all.filter(c=>c.ci!=null&&!c.part&&c.sure&&c.price>g0&&c.v>=69&&c.price<=g0+roundGold(1)).sort((a,b)=>b.v-a.v)[0];
  // a top item you cannot pay in full: its parts bring it back far more often than a pin alone, so start with them
  const lead=last?null:all.filter(c=>c.ci!=null&&!c.part&&c.sure&&c.price>g0&&c.v>=67&&c.price<=g0+roundGold(2)).sort((a,b)=>b.v-a.v)[0];
  const lift=l=>{if(lead)for(const c of l)if(c.part&&c.ci===lead.ci)c.v=Math.max(c.v,lead.v-15);return l};lift(all);
  const spoils=c=>aim&&c.key!=='life'&&c.ci!==aim.ci&&c.v+examplePriority(c)<aim.v+4&&gold-c.price+roundGold(1)<aim.price;
  try{for(let i=0;i<(last?8:5);i++){
    const ok=all.filter(c=>c.sure&&c.price<=gold&&c.v>=floor-(!last&&c.price<=gold*.12?6:0)&&!spoils(c)&&!used.has(c.key)&&!(c.ci!=null&&(used.has('col'+c.ci)||(!c.part&&used.has('any'+c.ci)))))
      .map(c=>({...c,z:c.v+examplePriority(c)+(c.part?0:c.ci!=null?5:0)})).sort((a,b)=>b.z-a.z);
    if(!ok.length)break;const b=ok[0];buys.push(b);used.add(b.key);if(b.ci!=null){used.add('any'+b.ci);if(!b.part)used.add('col'+b.ci)}
    gold-=b.price;st.gold=gold;const bag=st.owned.slice();for(const x of b.lose){const k=bag.indexOf(x);if(k>=0)bag.splice(k,1)}st.owned=bag.concat(b.gain);
    if(b.id?.startsWith('v:')&&!st.souvs.includes(b.id.slice(2)))st.souvs=st.souvs.concat(b.id.slice(2));
    if(b.augs.length)st.augs=st.augs.concat(b.augs.map(a=>({k:a.k,r:a.r,on:b.gain[0]||b.so?.h?.id})));
    all=lift(candidates(R));}
  const spare=gold,pin=last?null:all.filter(c=>c.ci!=null&&!c.part&&c.sure&&!used.has('any'+c.ci)&&c.price>gold&&c.v>=60&&c.price<=gold+roundGold(2)).map(c=>({c,q:c.v+(c.price<=gold+roundGold(1)?6:0)+(live.shop===R&&live.pinWas===c.id?5:0)})).sort((a,b)=>b.q-a.q)[0]?.c; // the one advised a moment ago stays unless another is clearly better
  if(live.shop===R)live.pinWas=pin?.id;
  // free rerolls do most in act 3; paid ones in act 1 never paid off
  let roll=null;if(R.free){if(last||st.souvs.includes('shopkeepers_favor')&&spare>=400&&!pin||(st.round>=10&&spare>=500)||!buys.length&&!pin)roll='free'}else if(R.rr!=null&&st.round>=5&&!pin&&spare>=R.rr+(last?400:buys.length?1200:700)&&R.rr<=spare*(last?.45:.2))roll='pay';
  // what a new page is likely to bring: a part of the plan that the rest of the gold pays for
  const after=spare-(roll==='free'?0:R.rr||0),odds=st.plan?.length?chance(id=>st.plan.some(t=>helps(id,t)&&(id===t&&need(t,st.owned).cost<=after||partsOf(id).some(p=>contains(t,p)&&!st.owned.includes(p)&&cost(p)<=after))),{gold:after,roll:true}):null;
  if(odds!=null&&!last){if(roll==='pay'&&odds<.3)roll=null;else if(!roll&&!pin&&R.rr!=null&&st.round>=5&&odds>=.6&&R.rr<=spare*.3&&after>=600)roll=R.free||!R.rr?'free':'pay'}
  if(pin)pin.back=chance(id=>id===pin.id,{gold:spare+roundGold(1),round:st.round+1});
  const save=!last&&!roll&&!pin&&!buys.length?aim||null:null;
  return{buys,pin,roll,odds,save,left:spare,all:first.sort((a,b)=>b.v-a.v),want:nextWant(),wantId:wantId()}}
  finally{st.owned=keep;st.souvs=souvs;st.augs=augs;st.gold=g0}}
const roundGold=k=>{let g=0;for(let i=st.round;i<Math.min(13,st.round+k);i++)g+=D.rounds[i].gold;return g};
function sellTip(){const h=hero(),full=live.slots>=9;if(!full)return null;const gem=st.round<=12?oldGem():null;const b=[...new Set(st.owned)].filter(x=>I[x]&&x!==gem&&x!=='aghanims_shard'&&!BOOTS.includes(x)&&!x.startsWith('dark_carnival')).map(x=>({x,v:keepVal(x)})).sort((a,b)=>a.v-b.v)[0];return b?`Your bag is full. Sell ${I[b.x].n} first if a purchase does not combine.`:null}
// skills that the game files call something else
const SKN={arcaneaura:'brillianceaura',starstorm:'starfall',sacredarrow:'miranaarrow',dispose:'grapple',rebound:'companionrun',spearofmars:'marsspear',blastoff:'suicide',proximitymines:'landmines',starbreaker:'firewreath',shriekofshuggoth:'bexshriek',thehowlingmass:'howlingmass',gladiators:'gladiatorsunite'};
function nextSkill(){
  const h=hero(),a=live.ab;
  if(!a.length||!live.level||!h.sk)return null;
  const at=n=>a.find(x=>{
    const q=nk(x.name.replace(/^item_|_dc$/g,''));
    return q.endsWith(nk(n))||SKN[nk(n)]&&q.endsWith(SKN[nk(n)])
  });
  // Kez's stances and both versions of Whirling Axes share ranks.
  const axes=h.id==='troll_warlord';
  const alt=h.id==='kez'?['Falcon Rush','Shodo Sai',"Raven's Veil",'Talon Toss']:axes?[h.sk.n[4]]:[];
  const names=h.sk.n.slice(0,4).map((n,i)=>alt[i]&&!at(n)&&at(alt[i])?alt[i]:n);
  const slots=names.map(at),known=slots.every(Boolean);
  const spent=(known?slots:a).reduce((s,x)=>s+x.level,0);
  const order=axes?h.sk.s.replaceAll('5','1'):h.sk.s;
  // Some hero souvenirs unlock the first ultimate rank at 1. Only those
  // that also raise the cap allow a fourth point at 18.
  const early=comboHeld().filter(s=>S[s].h===h.id&&/can be learned at level 1\b/i.test(S[s].d));
  const extra=early.some(s=>/\+1 max level/i.test(S[s].d));
  if(spent>=live.level||spent>=(order.length||15)+Number(extra))return null;
  const ultimate=i=>slots[i]?.ultimate||st.hero!=='invoker'&&i===2;
  const locked=i=>{
    const m=slots[i];
    if(!m)return false;
    if(!ultimate(i))return m.level>=(st.hero==='invoker'?7:4);
    return m.level>=3+Number(extra)||live.level<6*(m.level+(early.length?0:1))
  };
  const open=slots.findIndex((x,i)=>x&&ultimate(i)&&!locked(i));
  if(early.length&&open>=0)return names[open];
  if(!known){
    const i=+order[spent]-1;
    return names[i]&&!locked(i)?names[i]:null
  }
  // Keep the normal order as a tie breaker, protect ultimate levels and
  // promote only skills the feed confirms are available.
  const seen=slots.map(()=>0),choices=[];
  for(const digit of order){
    const i=+digit-1;
    if(++seen[i]>slots[i].level&&!locked(i)&&!choices.includes(i))choices.push(i)
  }
  slots.forEach((_,i)=>{if(!locked(i)&&!choices.includes(i))choices.push(i)});
  if(!choices.length)return null;
  const regular=names[choices[0]];
  if(!comboHeld().length&&!bdFocus())return order?regular:null;
  if(open>=0)return names[open];
  const scored=choices.map((i,index)=>{
    const name=names[i];
    const bonus=Math.max(...[h.sk.n[i],alt[i]].filter(Boolean).map(n=>{
      if(bdFocus()?.k==='a:'+n)return 20;
      const q=comboState().score('a:'+abIdx(n));
      const bonus=funPlan()?.via===n?8:exampleBoost('a:'+abIdx(n));
      return bonus+(q.v?Math.max(0,q.v+(q.result?.points||0)*.45):0)
    }));
    return {name,available:live.level>=2*slots[i].level+1,bonus,v:bonus-index*2}
  }).filter(x=>x.available).sort((a,b)=>b.v-a.v);
  return scored.length&&(scored[0].bonus||order)?scored[0].name:null
}
// what a purchase leads to: the best item that still needs it
function goalOf(id){const h=hero();if(!I[id])return null;let b=null;for(const x of targets(id,h)){if(x.t===id||st.owned.includes(x.t))continue;const a=need(x.t,st.owned).cost,z=need(x.t,[...st.owned,id]).cost;if(a<=z)continue;const v=x.v*(.66+.32*(1-z/(need(x.t,[]).cost||1)));if(!b||v>b.v)b={t:x.t,v}}return b?b.t:null}
function wantId(){const want=funWant()||exampleWant();if(want)return want.id||null;const h=hero(),b=pool(h).filter(t=>!st.owned.includes(t)).map(t=>({t,n:need(t,st.owned)})).filter(x=>x.n.used>0&&x.n.miss.length).sort((a,b)=>finVal(b.t,h)-finVal(a.t,h))[0];return b?b.n.miss[0]:null}
// the ways to go from here: how good the finished item is for this hero, souvenirs and items, and how close it is
function builds(){const h=hero(),reach=st.gold+futureGold();return pool(h).filter(t=>!st.owned.includes(t)&&I[t].p).map(t=>{const n=need(t,st.owned),p=n.used/((n.used+n.cost)||1);return{t,n,p,v:clamp(finVal(t,h)*(n.cost>reach?.7:.5+.5*soon(n.cost))+p*12,2,99)}}).sort((a,b)=>b.v-a.v)}
