/* ---------- what comes attached to a part: an augment, an eldritch drawback, or both ---------- */
// Prices, read from 48 parts in recorded shops: an augment adds a fixed amount by its rarity (RC), a drawback never makes a part cheaper, only a sale does.
// An augment sold on its own costs twice as much and needs a free socket, so on a part it is worth its price already when it is of average use.
// A drawback in gold is what the lost stats cost as parts, more when the hero lives on them. A Cleanser takes it away for 625, so it never counts for more
const PENG={movementspeed:[60,60],damage:[250,100],spellamplification:[30,150],attackspeed:[110,40],health:[120,120],mana:[70,90],shopprices:[0,0],strength:[140,140],agility:[140,140],intelligence:[140,140],allstats:[230,230]}; // [hits, spells] for the smallest size
const penGold=p=>p?Math.min(625,p.split(', ').reduce((s,x)=>{const m=x.match(/^(?:[-+](\d+)%? |less |higher )(.*)$/);if(!m)return s+120;const k=nk(m[2]),g=PENG[k],h=hero(),b=CURSEV[k==='shopprices'?'shopitemcost':k];if(!g)return s+120;
  return s+(k==='shopprices'?(st.gold+futureGold())*.01:g[h.dt==='m'?1:0]*(k==={str:'strength',agi:'agility',int:'intelligence'}[h.attr]?1.5:1))*(m[1]?Math.max(1,Math.min(5,m[1]/b)):1)},0)):0;
// v: rating of the extra alone. pay: gold it adds to the price. ok: 2 worth it, 1 fair, 0 not
function extra(p){const a=p.aug;if(!a||!a.k&&!a.pen||a.k&&a.v==null)return null;const D=penGold(a.pen),R=a.k?RC[a.r]:0,full=cost(p.id)+R,off=p.price!=null&&p.price<full*.92?full-p.price:0;
  if(!a.k)return{id:p.id,a,v:off>=D?50:D<=70?46:30,pay:0,off,D,ok:off>=D?1:D<=70?1:0};
  const W=R*clamp((a.v-28)/20,0,3.5)-D,pay=R-(off?off*R/full:0),q=W/pay;return{id:p.id,a,v:clamp(28+20*W/R,2,99),pay,off,D,ok:q>=1.35?2:q>=.7?1:0}}
// several parts bought together count as one
function exSum(l){l=l.filter(Boolean);if(!l.length)return null;if(l.length===1)return l[0];const g=l.filter(x=>x.a.k),pay=g.reduce((s,x)=>s+x.pay,0),W=l.reduce((s,x)=>s+(x.a.k?RC[x.a.r]*(x.v-28)/20:-x.D+x.off),0),q=pay?W/pay:0;return{many:1,l,pay,D:l.reduce((s,x)=>s+x.D,0),ok:pay?q>=1.35?2:q>=.7?1:0:Math.min(...l.map(x=>x.ok))}}
const exWord=x=>x.pay?['not worth it','fair price','worth it'][x.ok]:x.off&&x.off>=x.D?'the sale covers it':x.ok?'hardly matters':'no discount';
const exShort=x=>x.pay?`+${fmt(x.pay)} ${exWord(x)}`:exWord(x);
// for the card at the mouse
const exLine=x=>x.pay?`${x.many?'Augments':`Augment ${tierL(x.v)}`}: ${['not worth','a fair price at','worth'][x.ok]} +${fmt(x.pay)}`:x.off&&x.off>=x.D?'The sale makes up for the drawback':x.ok?'The drawback hardly matters to you':'The drawback does not make it cheaper';
function exWhy(x){const a=x.a,o=[];if(!a)return[];if(a.k)o.push(why(`The augment adds ${fmt(x.pay)} gold here${x.off?', with the sale':''}. On its own it would cost about ${fmt(RC[a.r]*2)} and need a free socket. For you it is ${exWord(x)}.`,'game'));
  if(a.pen)o.push(why(a.k?`The drawback takes away about ${fmt(x.D)} gold worth of stats and gives no discount.`:`The drawback gives no discount${x.off?', the lower price is a sale':''}. The same part without it costs the same, so wait for that one unless you need it now.`,'game'));return o}
const exTag=x=>x?`<span class="xv x${x.ok}">${esc(exShort(x))}</span>`:'';
// every extra of this shop with its own letter
function exHtml(){if(adv.mode!=='shop'||!live.shop)return'';const seen=new Set(),l=[];for(const c of live.shop.cols)for(const p of c.parts){if(p.owned||p.done||p.unseen&&!p.solved)continue;const x=extra(p);if(!x)continue;const k=p.id+x.a.k+x.a.r+x.a.pen;if(seen.has(k))continue;seen.add(k);l.push(x)}
  return l.length?card('Augments and drawbacks here',`<div class="row">${l.sort((a,b)=>b.v-a.v).slice(0,8).map(x=>`<div class="it" title="${tip(x.a.k?aug(x.a.k).n:'Eldritch',[augTxt(x.a),...exWhy(x)])}"><span class="p">${x.a.k?augP(x.a.k,x.a.r):'<span class="ph eld">−</span>'}${tb(tierL(x.v))}<span class="ag">${iP(x.id)}</span></span>${exTag(x)}${pen(x.a.pen?[x.a.pen]:[])}</div>`).join('')}</div>`,'exs'):''}
