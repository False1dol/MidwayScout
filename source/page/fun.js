/* Fun build. Start with the souvenir's mechanics. Use the playbook's top
   damage runs to help choose where to spend sockets. */
const funPlan=()=>cfg.fun?comboState().fun:null;
const funGrowth=id=>D.pb?.eng.find(e=>e[3].includes('shopkeepers_favor'))?.[3].includes(id);
const funOwn=id=>st.augs.filter(a=>a.k.startsWith('s:'+id+':')).length;
function funPair(a,b){
  const pair=pair0(a,b),link=pair.v>0&&pbLink(a,b);
  return link?{...pair,t:pbCap(link)}:pair
}

// Don't ask a player to reconsider a pick already made.
function funPlay(id){
  const held={
    goblins_greed:'Finish small enemies with area spells and spend the extra gold on your next big item.',
    shopkeepers_favor:'Use your free rerolls to hunt the missing part of one item or extra copies of one upgrade.',
    old_pebble:'Put the growing base damage into crits, cleaves and skills that copy a single hit.',
    bottomless_gullet:'Finish a weak enemy with every Catchy Lick. Save one for each captain.',
    training_scope:'Finish captains with Assassinate, up to five each stage. Line up the pack behind your target.'
  };
  return held[id]||pbOf(id)?.[5]||S[id].d
}

// Start with what is already working. A confirmed pick beats a mouse guess.
// A manual skill focus keeps the normal skill controls in charge.
function funBuild(ids,profile,score,focus){
  if(focus?.startsWith('a:'))return null;
  const candidates=ids.filter(id=>pbOf(id)&&(id!==st.sg||ids.length===1));
  if(!candidates.length)return null;
  const weight=id=>{
    const book=pbOf(id),top=D.pb.top?.[id],parts=profile(id);
    const matches=st.augs.filter(a=>a.k[0]==='a'&&parts.has(a.k)).length;
    const gear=st.owned.filter(x=>parts.has('i:'+x)).length;
    const growth=funGrowth(id)&&st.round>=9;
    return (growth?0:Math.min(4,funOwn(id))*4)+Math.min(4,matches)+Math.min(3,gear)
      +Number(book[0]==='C')*2+Number(['stack','skill','drive'].includes(top?.role))*2
      +Number(book[6].includes(st.hero))-(id==='shopkeepers_favor'?20:growth?3:0)
  };
  const id=candidates.find(s=>focus==='s:'+s)||candidates.sort((a,b)=>weight(b)-weight(a))[0];
  const book=pbOf(id),top=D.pb.top?.[id],parts=profile(id);
  const count=funOwn(id),left=Math.max(0,13-st.round),budget=st.gold+futureGold()*.8;
  // About one targeted souvenir augment every three shops. After four,
  // or when there isn't time, favor the skill that actually sets it off.
  const stack=top?.role==='stack'&&count<4&&count+Math.ceil(left/3)>=4;
  const via=top?.via?.[0];
  const items=[],upgrades=[],available=pool();
  const rank=(list,key)=>list.includes(key)?Math.max(1,6-list.indexOf(key)):0;
  for(const [k,p] of parts){
    if(p.v<=0)continue;
    const shared=score(k).sources.some(x=>x.s!==id&&pair0(id,x.s).v>=0);
    let v=p.v+(shared?3:0);
    if(k.startsWith('i:')){
      const x=k.slice(2);
      if(!available.includes(x)||exampleOwn(x)||teamHas(x)||st.round>13)continue;
      if(BOOTS.includes(x)&&st.owned.some(y=>BOOTS.includes(y)&&!contains(x,y)))continue;
      const n=need(x,st.owned);
      if(!n.cost||n.cost>budget)continue;
      v+=rank(book[7],x)+(top?.items.includes(x)?3:0)+(p.gate?5:0)+Math.min(4,n.used/700);
      items.push({x,v})
    }else if(k.startsWith('s:')||k.split(':').length===4){
      const a=aug(k);
      if(a.souv){
        if(funGrowth(id)&&st.round>=9||top?.role==='stack'&&count>=4)continue;
        // On setup and team picks, get the effect online and then feed it.
        v+=stack?20:top?.role==='stack'?-4:count===0?8:count===1?4:0;
        v-=Math.min(5,exampleCount(k)*2);
        if(id==='gatling_core'&&count>=3)continue
      }else{
        if(a.ab===via)v+=top.role==='skill'?14:6;
        if(top?.augs.includes(k))v+=3
      }
      v+=2*rank(book[8],k);
      upgrades.push({k,v})
    }
  }
  const gear=[];
  for(const {x} of items.sort((a,b)=>b.v-a.v)){
    if(gear.some(y=>contains(x,y)||contains(y,x)||BOOTS.includes(x)&&BOOTS.includes(y)))continue;
    gear.push(x);
    if(gear.length===3)break
  }
  const picks=upgrades.sort((a,b)=>b.v-a.v).slice(0,3).map(p=>p.k);
  return {id,items:gear,upgrades:picks,count,stack,
    via:via&&picks.some(k=>aug(k).ab===via)?via:null}
}

// Pull a few specific pieces ahead of generic high grades. The caller still
// applies shop price, sockets, drawbacks and the normal purchase constraints.
function funRating(k,v,r){
  const plan=funPlan();
  if(!plan)return v;
  const item=k[0]==='i',list=item?plan.items:plan.upgrades;
  const pos=list.indexOf(item?k.slice(2):k);
  if(k[0]==='s'){
    const id=k.split(':')[1];
    if(funGrowth(id)&&st.round>=9)return Math.min(v,40);
    if(id===plan.id&&!plan.stack&&D.pb.top?.[id]?.role==='stack'){
      // A single useful upgrade can still help late. Don't chase four.
      return plan.count>=4?Math.min(v,70):Math.min(82,Math.max(v,62+5*r))
    }
  }
  if(!list.length||k[0]==='g')return v;
  // Leave room above strong generic picks without lowering cheap early parts.
  const base=v>70?70+(v-70)*.6:v;
  if(pos<0)return base;
  const target=(item?78:66+6*r)-pos*6;
  return clamp(Math.max(base,target+v*.18),4,99)
}

function funWant(){
  const p=funPlan();
  if(!p)return null;
  const target=p.id==='shopkeepers_favor'?st.plan?.find(t=>!exampleOwn(t)):p.items[0];
  const k=p.upgrades[0];
  if(target){
    const part=need(target,st.owned).miss[0];
    return {id:part||target,name:part&&part!==target?I[part].n+' for '+I[target].n:I[target].n}
  }
  return k&&p.id!=='shopkeepers_favor'?{name:funUpgradeName(k)}:null
}

const funShort=id=>funPlay(id).match(/^.*?[.!?](?=\s|$)/)?.[0]||funPlay(id);

function funOffer(id){
  const book=pbOf(id),top=D.pb.top?.[id],{ids,fun}=comboState();
  const pairs=ids.map(s=>({s,...funPair(s,id)})).filter(p=>p.v)
    .sort((a,b)=>(b.v<0)-(a.v<0)||b.v-a.v);
  const clash=pairs.some(p=>p.v<0);
  const reasons=pairs.map(p=>why((p.v<0?'Clashes with ':'With ')+S[p.s].n+'. '+p.t,'tip'));
  if(clash)return {v:22,why:reasons,set:pairs};
  const offer=comboOffer(id);
  const seen=ids.find(s=>D.pb.top?.[s]?.partners.includes(id)||top?.partners.includes(s));
  if(seen)reasons.push(why('Often paired with '+S[seen].n+' in the playbook’s top damage runs.','stats'));
  // Reward immediately usable pieces and real interactions more than a
  // souvenir's standalone upside. A later growth pick has fewer chances.
  const fit=pairs.reduce((sum,p)=>{
    const points=p.v*6+(pbLink(id,p.s)?5:0);
    const weight=p.s===st.sg?.5:ids.length>1&&p.s===fun?.id?1.3:1;
    return sum+points*weight
  },0);
  const build=book[0]==='C'||top?.role==='drive';
  const timing=funGrowth(id)?st.round>=8?-20:ids.length?-5:5:0;
  const v=58+Number(build)*5+Number(book[6].includes(st.hero))*4
    +Number(top?.role==='stack'&&st.round<=3)*3+timing+fit+Number(!!seen)*3+offer.v;
  return {v:comboRating(v,0,false),set:pairs,why:[...reasons,...offer.why,why(funPlay(id),'tip'),why(book[4],'tip')]}
}

function funUpgradeName(k){
  const a=aug(k),first=RN.findIndex((_,r)=>a.l.some(x=>nz(x[1][r])));
  return a.n+(first>0?' ('+RN[first].toLowerCase()+(first===3?' only':'+')+')':'')
}

function funProgress(p){
  const top=D.pb.top?.[p.id];
  if(p.stack)return 'Stack its own augments. You have '+p.count+' of 4.';
  if(top?.role==='stack'){
    return p.count>=4?'Four augments in place. Add ways to trigger it more often.':
      'Take useful upgrades as they come. A full stack may be out of reach.'
  }
  if(p.via&&aug(p.upgrades[0]).ab===p.via){
    const copies=st.augs.filter(a=>a.k.startsWith('a:'+st.hero+':')&&aug(a.k).ab===p.via).length;
    return 'Focus upgrades on '+p.via+'. '+(copies>=3?copies+' upgrades in place.':'You have '+copies+' of 3.')
  }
  return ''
}

function funEvidence(id){
  const top=D.pb.top?.[id];
  if(top?.stack){
    const [n,lift]=top.stack;
    return 'In the playbook, '+n+' players had at least four of its augments. They reached the top tenth for damage '+lift+' times as often as usual.'
  }
  if(top?.via){
    const [skill,withIt,without,n]=top.via;
    return 'The playbook compared three or more upgrades on '+skill+' with the usual damage. With this souvenir, '+n+' players averaged +'+withIt+'%. Without it, the change was '+(without>0?'+':'')+without+'%.'
  }
  return ''
}
