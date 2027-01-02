/* ---------- the card for what the mouse points at ---------- */
// One row for each thing in the shop or on offer: where it is, and what to show beside it. The overlay watches the mouse, the page only prepares.
// H, x, y, w, h (fractions of the window), tier, line, pictures it leads to, pictures it goes with, warning, gold, its own picture, A when it has augments, arrowheads from -2 to 2
let hvKey='',hv_='';
const hvSaid=/^(Suits this hero|Does little for you now|For .+, in your plan|Wins \d+ points more often|About [\d.]+% more damage)$/;
// a down arrow never stands beside an S or A, nor beside what the guide recommends
const hvArw=(e,T,on)=>e?.n&&!(e.n<0&&(on||/[SA]/.test(T)))?e.n:'';
const hvOn=c=>[...(adv.plan?.buys||[]),...(adv.plan?.pin?[adv.plan.pin]:[])].some(b=>b.key===c.key||b.n===c.n&&b.price===c.price);
const hvPic=x=>x.i?'i_'+x.i:x.s?'v_'+x.s:x.ab&&abIdx(x.ab)>=0?'a_'+st.hero+'_'+abIdx(x.ab):'';
// what a part leads to: the best finished items for this hero, the planned ones first, with the gold that is then still missing
function hvInto(id){const h=hero(),l=targets(id,h).filter(x=>x.t!==id&&I[x.t].p&&!st.owned.includes(x.t)).map(x=>({...x,c:need(x.t,[...st.owned,id]).cost,p:st.plan?.includes(x.t)?1:0}));
  return l.sort((a,b)=>b.p-a.p||b.v-a.v).slice(0,4).map(x=>`i_${x.t}|${tierL(x.v)}|${fmt(x.c)}|${x.p}`)}
// souvenirs, skills and finished items it works with
function hvFits(id){const o=comboState().score('i:'+id).sources.slice(0,4).map(x=>'v_'+x.s),seen=new Set(o);for(const x of links(tags(IW[id]),flow(gives(id)),x=>x.i&&(x.i===id||!I[x.i].p))){const p=x.v>.25&&hvPic(x);if(p&&!seen.has(p)){seen.add(p);o.push(p)}if(o.length>3)break}return o}
function hvItem(c){const id=c.gain?.[0],aug_=c.id?.startsWith('a:')||c.id?.startsWith('s:')?c.id:null,k=c.augs?.find(a=>a.k),into=id&&I[id]?hvInto(id):[];let fit=[];
  if(aug_){const a=aug(aug_);fit=[a.ab&&abIdx(a.ab)>=0?'a_'+st.hero+'_'+abIdx(a.ab):a.souv?'v_'+a.souv:''].filter(Boolean)}
  else if(c.id?.startsWith('v:')){const s=c.id.slice(2);fit=links(sNeed(s),flow(sGive(s)),x=>x.s===s||x.i&&!I[x.i].p).filter(x=>x.v>.25).map(hvPic).filter(Boolean)}
  else if(id&&I[id])fit=hvFits(I[id].p||!into.length?id:into[0].split('|')[0].slice(2));
  const g=c.sure&&c.price!=null?st.gold-c.price:null;
  const X_=c.ex;let line=c.key==='life'?st.lives<=1?'Too few lives left':'You have enough lives for now':shortWhy(c);if(!aug_&&k&&(k.v??0)>=55){const e=augGain(k.k,k.r);if(e)line+='. '+gainTxt(aug(k.k),e).replace('gets about','about')}
  if(X_)line=(line?line+'. ':'')+exLine(X_);
  // the pictures below already say what it feeds or leads to
  if(/^Finish/.test(line)&&g<0)line=line.replace('Finishes it now','Would finish it');if(into.length&&/^Toward /.test(line)||fit.length&&/^(Feeds|Goes with) /.test(line))line=line.replace(/^[^.]*(\. )?/,'');
  line=line.split('. ').filter(x=>!hvSaid.test(x)).join('. ');
  return[tierL(c.v),line,into.join(';'),aug_?'':[...new Set(fit)].slice(0,4).join(';'),(c.pens||[]).join(', '),g==null?'':g<0?`-${fmt(-g)} gold short`:`+${fmt(g)} gold left`,c.key==='life'?'x_life':aug_?fit[0]||'':c.id?.startsWith('v:')?'v_'+c.id.slice(2):id&&I[id]?'i_'+id:'',c.augs?.length?'A':'',hvArw(effC(c),tierL(c.v),hvOn(c))]}
// parts without a place of their own, mostly owned ones: only those below the last seen one need room
function gone(l){const y=l.filter(p=>p.y).map(p=>p.y),n=l.filter(p=>!p.y).length;return y.some((v,i)=>i&&v<y[i-1])?n:l.length-1-l.findLastIndex(p=>p.y)}
function hoverRows(){if(!cfg.hover||adv.mode!=='shop'&&!(adv.mode==='choice'&&live.choice?.souv))return'';const ar=live.ar||16/9,f=n=>n.toFixed(4),X=x=>f(.5+x/ar),shop=adv.mode==='shop',l=shop?adv.all||[]:adv.why_||[];
  const k=[comboKey(),st.gold,st.plan,ar,adv.plan?.roll,live.shop?.rr,l.map(c=>[c.key||c.id,Math.round(c.v),c.price,c.x])].join();if(k===hvKey)return hv_;hvKey=k;const o=[],row=(m,a)=>{if(isFinite(m.x+m.y+m.w+m.h))o.push(['H',X(m.x),f(m.y),f(m.w/ar),f(m.h),...a.map(hvTxt0)].join('\t'))};
  if(shop){for(const c of l){let m=c.at;if(c.ci!=null&&!c.part)m={...m,y:.085,h:.155};row(m,hvItem(c))}
    const s=live.shop,q=adv.plan;if(s.rrAt&&q)row(rrMark(s),['',q.roll?q.odds?`About ${pct(q.odds)}% to help your plan`:'Reroll now':q.buys.length?'Buy first, then look again':q.pin?'Better keep the gold for your pin':'Better save the gold',(st.plan||[]).slice(0,4).map(t=>`i_${t}|${tierL(finVal(t,hero()))}|${fmt(need(t,st.owned).cost)}|0`).join(';'),'','',s.rr!=null&&!s.free?st.gold<s.rr?`-${fmt(s.rr-st.gold)} gold short`:`+${fmt(st.gold-s.rr)} gold left`:''])}
  else for(const e of l){if(!e.id){row(mark(...e.b),[souvT(e.v),e.why[0]?.t||'','','',e.pen||'','','']);continue}
    const p=(e.set||[]).filter(x=>x.v>0),w=e.set?.[0]?.t||(cfg.fun&&funShort(e.id))||(svRoad(e.id)?.v===2&&svGood(e.v)?'Build around it':'')||dmShortS(e.id)||e.why.find(x=>x.s!=='stats'&&x.t.length<75)?.t||'';row(mark(...e.b),[souvT(e.v),w,'',[...new Set([...p.map(x=>'v_'+x.s),...(e.l||[]).filter(x=>x.v>.25).map(hvPic).filter(Boolean)])].slice(0,4).join(';'),e.pen||'','','v_'+e.id,'',hvArw(eff('s',e.id),souvT(e.v),e===l[0])])}
  // where the card may stand: the bare wood under a column (middle, from, to), else the strip right of the shop, from below the replay buttons. V, strip, from, to, places
  if(shop){const s=live.shop,rx=s.lifeAt?.x??s.offers[0]?.x,pl=[];for(const c of s.cols){if(!c.parts.length||c.parts.every(p=>!p.y))continue;const end=Math.max(...c.parts.filter(p=>p.y).map(p=>p.y-.018+p.h))+.13*gone(c.parts);pl.push([X(c.c),f(c.bot+(I[c.id].r&&c.bot<=end+.002?.075:0)),'.79'])}
    if(rx!=null){const e=Math.max(...s.offers.map(q=>q.y+q.h),0);if(e&&s.lifeAt)pl.push([X(rx),f(e),f(s.lifeAt.y-.03)])}
    o.unshift(['V',rx!=null?X(rx+.157):'','.352','.8',pl.map(q=>q.join(',')).join(';')].join('\t'))}
  else o.unshift(['V',X(Math.max(...l.map(e=>e.x))+.143),'.286','.7',''].join('\t'));
  return hv_=o.join('\n')}
const hvTxt0=t=>String(t??'').replace(/[\t\n]+/g,' ').trim();
