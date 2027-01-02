/* Pick one attainable public build. An example is one player's actual finish.
   Only its souvenir, one item and one exact augment were checked together. */
const exampleRoles=['Wave clear','Boss rounds','Healing','Survival'];
const exampleGoal=()=>st.bd?.[st.hero]?.route||'auto';
const exampleOwn=id=>st.owned.some(x=>contains(x,id));
const exampleCount=k=>st.augs.filter(x=>x.k===k).length;
const exampleGate=k=>aug(k).p==='Shard'?'aghanims_shard':aug(k).p?'ultimate_scepter':null;

const exampleRepeated=x=>x.repeat[0]>=2&&(x.repeat[0]-1)/x.repeat[1]>=.20;
function exampleOption(s,x,ids,profile,available,focus,budget){
  const item=x.i[0],skill=aug(x.k),gate=exampleGate(x.k);
  const id=s+'.'+x.r,owned=exampleOwn(item),copies=exampleCount(x.k);
  const gateNeeded=gate&&!exampleOwn(gate)&&!copies;
  // A missing partner from the example is optional. Never chase a conflict.
  const missing=x.s.filter(v=>!ids.includes(v));
  const together=x.s.filter(v=>v!==s&&ids.includes(v));
  const remaining=owned?{cost:0,used:0,bag:st.owned}:need(item,st.owned);
  const price=remaining.cost+(gateNeeded&&gate!==item?need(gate,remaining.bag).cost:0);
  const [hits,total]=x.repeat,[n,w,e]=x.check||[0,0,0];
  const delta=clamp(100*(w-e)/(n+50),-6,6);
  const repeated=exampleRepeated(x);
  const coreMatches=Number(owned)+Number(copies>0);
  const parts=profile(s);
  const connects=parts.get(x.k)?.v>0||parts.get('i:'+item)?.v>0;
  const supportsFocus=!focus||(focus[0]==='s'?s===focus.slice(2):
    Object.keys(x.a).some(k=>k[0]==='a'&&aug(k).ab===focus.slice(2)));
  let blocked='';
  if(!supportsFocus)blocked='A different build focus is selected.';
  else if(!comboFits(s)||missing.some(v=>!comboFits(v)))blocked='Conflicts with a souvenir you hold.';
  else if(!owned&&(!available.has(item)||BOOTS.includes(item)&&st.owned.some(i=>BOOTS.includes(i)&&!contains(item,i))))
    blocked='This item does not fit your available shop or boots.';
  else if(gateNeeded&&!available.has(gate))blocked='The required upgrade is outside your shop pool.';
  else if(price>budget)blocked='There is too little gold left in this run.';
  else if(st.round>13)blocked='Shopping has ended.';

  // Auto needs a repeat of the advertised result. A favorable win record
  // alone does not make a good healing, survival or damage example.
  const auto=!blocked&&s!==st.sg&&s!=='shopkeepers_favor'&&repeated&&delta>-2;
  const overlap=x.i.slice(1).filter(exampleOwn).length+
    Object.keys(x.a).filter(k=>k!==x.k&&k[0]!=='g'&&exampleCount(k)).length;
  const boss=['boss','final'].includes(D.rounds[st.round]?.kind);
  const role=x.r===3&&st.lives<=1?5:x.r===1&&boss?3:x.r===0&&!boss?1:x.r===2&&x.stat[0]<25000?-3:0;
  const strength=delta+Math.min(4,(hits-1)*.7)+6*(hits-.2*total)/(total+6)
    +Number(connects)*2+Number(x.k[0]==='s')*1.5+role
    +together.length*7+coreMatches*6+Math.min(4,overlap)+Math.min(3,remaining.used/1000)
    -Math.min(3,missing.length)-Number(!!gateNeeded)*2-Math.abs(Math.min(x.d,6)-(st.diff+1))*.4;
  return {id,s,x,item,skill,gate:gateNeeded?gate:null,copies,owned,blocked,auto,strength,delta,repeated}
}

let exampleKey='',exampleCache;
function examples(){
  const key=comboKey();
  if(key===exampleKey)return exampleCache;
  const options=[],choice=exampleGoal(),table=D.builds?.h?.[st.hero];
  if(!cfg.dmg&&!cfg.fun&&table&&st.souvs.length){
    const {ids,profile}=comboState(),available=new Set(pool()),focus=st.bd?.[st.hero]?.f;
    const budget=st.gold+futureGold()*.8;
    for(const s of ids)for(const x of table[s]||[])
      options.push(exampleOption(s,x,ids,profile,available,focus,budget));
    options.sort((a,b)=>Number(!!a.blocked)-Number(!!b.blocked)||Number(b.auto)-Number(a.auto)||b.strength-a.strength||a.id.localeCompare(b.id))
  }
  const selected=options.find(x=>x.id===choice),automatic=options.find(x=>x.auto);
  const active=choice==='off'?null:selected?selected.blocked?null:selected:automatic;
  const boosts=new Map();
  if(active){
    const {s,x,item,owned,copies,gate,delta}=active;
    const manual=active===selected;
    const weight=manual?1:clamp(.74+.04*delta+.08*Number(owned||copies>0),.55,1);
    const add=(k,v)=>boosts.set(k,Math.max(boosts.get(k)||0,v*weight));
    // A gate comes first. The observed stack count is a target, not a reason
    // to recommend unlimited copies. Other gear is never copied wholesale.
    if(gate)add('i:'+gate,19);
    if(!owned&&s!=='shopkeepers_favor')add('i:'+item,gate?9:copies?22:17);
    if(!gate&&copies<x.a[x.k])add(x.k,owned?26:22);
    if(x.k[0]==='a'&&!gate)add('a:'+x.k.split(':')[2],9);
    const {score}=comboState();
    for(const [k,count] of Object.entries(x.a)){
      if(k===x.k||k[0]==='g'||exampleCount(k)>=count||!score(k).first)continue;
      const needs=exampleGate(k);
      if(needs&&!exampleOwn(needs))continue;
      add(k,Math.min(10,4+count*2));
      if(k[0]==='a')add('a:'+k.split(':')[2],4)
    }
    for(const v of x.s)if(v!==s&&comboFits(v)&&pair0(s,v).v>0)add('v:'+v,6)
  }
  exampleKey=key;
  return exampleCache={options,active,selected,automatic,boosts}
}

function exampleBoost(k){
  if(cfg.dmg||!st.souvs.length)return 0;
  return examples().boosts.get(k)||0
}
// Ratings stop at 99. Resolve close shop decisions using the missing piece,
// especially when a cheap part carries the exact upgrade. Respect sockets.
function examplePriority(c){
  if(c.v<55||!st.souvs.length||cfg.dmg)return 0;
  const p=examples().active;
  if(!p)return 0;
  const target=p.gate||p.item;
  const gear=c.gain?.includes(target)&&exampleBoost('i:'+target)?8:0;
  const upgrade=exampleBoost(p.x.k)&&c.augs?.some(a=>a.k===p.x.k&&(a.v??c.v)>16);
  if(!upgrade||c.so&&!c.so.h)return gear;
  return Math.max(gear,p.owned?14:10)
}
function exampleWant(){
  const p=examples().active;
  if(!p)return null;
  if(p.gate)return {id:p.gate,name:I[p.gate].n};
  if(!p.owned&&exampleBoost('i:'+p.item)){
    const part=need(p.item,st.owned).miss[0];
    return {id:part||p.item,name:(part?I[part].n+' for ':'')+I[p.item].n}
  }
  if(exampleBoost(p.x.k))return {name:p.skill.n};
  return null
}
function exampleWhy(k){
  if(!exampleBoost(k))return '';
  const {s,x,gate}=examples().active;
  if(k==='i:'+gate)return 'Unlocks '+aug(x.k).n;
  return exampleRoles[x.r]+' with '+S[s].n+' in a public win'
}
// Apply once after ordinary ratings. Move a core upgrade near the front even
// on a support hero, without letting one recorded run beat every shop offer.
function exampleRating(k,v){
  const boost=exampleBoost(k);
  if(!boost||v<=16)return v;
  const raised=Math.max(v+boost,boost>=12?52+boost*1.35:0);
  return Math.max(v,raised<=85?raised:99-14*Math.exp((85-raised)/14))
}
function exampleStat(path,h=hero()){
  const {x}=path,[value,typical,n]=x.stat;
  const units=['% of team damage outside boss rounds','% of team damage during boss rounds',' healing',value===1?' death':' deaths'];
  const show=v=>x.r===2?fmt(v):String(v);
  return show(value)+units[x.r]+' in this win. The median for '+n+' similar '+h.n+' wins was '+show(typical)+(x.r<2?'%':'')+'.'
}
function exampleCheck(path){
  const {x}=path;
  if(!x.check)return 'Too few separate finales to compare this souvenir, item and upgrade together.';
  const [n,w,e]=x.check;
  return 'Players with those three pieces won '+w+' of '+n+' other finales ('+Math.round(100*w/n)+'%). Comparable runs with the same souvenir won '+Math.round(100*e/n)+'%.'
}

function exampleRepeat({x}){
  const [hits,total]=x.repeat;
  return 'This combination ranked in the top 20% for '+exampleRoles[x.r].toLowerCase()+' in '+hits+' of '+total+' recorded '+(total===1?'win':'wins')+'.'
}
const exampleDifficulty=x=>x.d<=5?D.diffs[x.d-1][0]:'Insanity '+(x.d-5);
const exampleAugs=x=>Object.entries(x.a).sort(([a,u],[b,v])=>v-u||a.localeCompare(b));
// Also look in the other direction when a souvenir is offered after the item
// or upgrade has already been acquired. Never add up independent examples.
function exampleOffer(s){
  if(cfg.dmg||cfg.fun||!st.augs.length&&!st.owned.length||exampleGoal()==='off'||!comboFits(s)||s==='shopkeepers_favor')return null;
  const paths=D.builds?.h?.[st.hero]?.[s];
  if(!paths)return null;
  const candidates=[];
  for(const x of paths){
    const hasItem=exampleOwn(x.i[0]),hasUpgrade=exampleCount(x.k)>0;
    if(!hasItem&&!hasUpgrade)continue;
    if(!exampleRepeated(x)||x.s.some(v=>!comboFits(v)))continue;
    if(x.check&&x.check[1]<x.check[2])continue;
    candidates.push({x,v:hasItem&&hasUpgrade?9:hasUpgrade?5:3})
  }
  return candidates.sort((a,b)=>b.v-a.v)[0]
}
