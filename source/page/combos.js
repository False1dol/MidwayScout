/* Shared souvenir ratings. The display can show just a few pathways, but every
   trigger and every held souvenir participates in the comparison. */
const comboHeld=()=>[...new Set(st.souvs)].filter(s=>S[s]&&(!S[s].h||S[s].h===st.hero)).sort();
const comboFits=s=>comboHeld().every(x=>pair0(x,s).v>=0);
function comboKey(){
  const b=st.bd?.[st.hero];
  return [st.hero,st.round,st.souvs,st.sg,st.owned,st.augs.map(a=>[a.k,a.r,a.on].join('/')),
    b?.s,b?.f,b?.route,st.diff,st.gold,st.lives,cfg.dmg,cfg.fun,cfg.aim,cfg.fun&&st.team.map(a=>a.it)].join('|')
}

// Resolve conflicting advice once. A clash trumps shared stats, skills and named partners.
function pair0(a,b){
  if(a===b||!S[a]||!S[b])return {v:0};
  const k=[a,b].sort().join('|');
  if(prMemo[k])return prMemo[k];
  const clash=pbClash(a,b);
  if(clash)return prMemo[k]={v:-2,t:clash};
  const rule=SETS.find(([x,y])=>x.includes(a)&&y.includes(b)||x.includes(b)&&y.includes(a));
  if(rule)return prMemo[k]={v:rule[2],t:rule[3]};
  const link=a<b?pbLink(a,b):pbLink(b,a);
  if(link)return prMemo[k]={v:2,t:pbCap(link)};
  for(const [s,other] of [[a,b],[b,a]]){
    const trigger=PWO[PWS[s]]?.find(x=>x.id===other);
    if(trigger)return prMemo[k]={v:trigger.v===3?2:1,t:S[other].n+' helps trigger '+S[s].n+'.'};
  }
  const skill=S[a].ab?.find(n=>S[b].ab?.includes(n)),group=pbEng(a,b);
  if(skill)return prMemo[k]={v:1,t:'Both change '+skill+'.'};
  // A shared timing window isn't a synergy. Heals need a way to convert them to damage.
  if(group&&!group[3].includes('shopkeepers_favor')&&
      (!group[3].includes('purification')||[a,b].some(x=>x==='purification'||x==='pyrebrand')))
    return prMemo[k]={v:1,t:group[1]};
  return prMemo[k]={v:0}
}

// Each result has the number of finals, wins, and expected wins from players
// on that hero at the same difficulty and similar net worth going into the finale.
// Prefer the most specific observed subset. Never credit an unobserved third piece.
function comboSamples(ids,required){
  const table=D.results?.h[st.hero],out=[];
  if(!table||cfg.dmg||cfg.fun)return out;
  const list=[...new Set(ids)].sort();
  function visit(start,group){
    if(group.length&&(!required||group.includes(required))){
      const data=table[group.join('+')];
      if(data)out.push({ids:group,data})
    }
    if(group.length<3)for(let i=start;i<list.length;i++)visit(i+1,[...group,list[i]])
  }
  visit(0,[]);
  return out.sort((a,b)=>b.ids.length-a.ids.length||b.data[''][0]-a.data[''][0])
}
function comboGear(){
  const counts=new Map();
  for(const a of st.augs)if(a.k.startsWith('a:'+st.hero+':')){
    const tag='a:'+a.k.split(':')[2];
    counts.set(tag,(counts.get(tag)||0)+1)
  }
  return [...new Set(st.owned.map(x=>'i:'+x)),...[...counts].filter(([,n])=>n>=2).map(([tag])=>tag)]
}
function comboResult(groups,extra='',gear=[]){
  const best=groups.find(g=>g.data[extra]);
  if(!best)return null;
  // An item paired with a skill needs two actual upgrades on that skill.
  // For a prospective upgrade, only condition on items already owned.
  const candidates=extra?[extra]:gear.filter(x=>best.data[x]);
  // When describing a current build, prefer an observed joint result and
  // otherwise the most common matching item or skill, regardless of win rate.
  let key=extra||candidates.sort((a,b)=>best.data[b][0]-best.data[a][0])[0]||'';
  for(const a of candidates)for(const b of gear){
    if(a[0]===b[0])continue;
    const both=a[0]==='i'?a+'+'+b:b+'+'+a;
    if(best.data[both]&&(!key.includes('+')||best.data[both][0]>best.data[key][0]))key=both
  }
  const [n,w,e]=best.data[key];
  // An item or skill gets only the difference above the souvenirs' own result.
  // Pull small samples toward zero and cap their influence on the rating.
  const tags=key?key.split('+'):[];
  const baseline=tags.find(t=>t!==extra)||'';
  const [count,wins,expected]=best.data[baseline];
  const change=(w-e)-(extra?n*(wins-expected)/count:0);
  return {ids:best.ids,tags,n,w,e,points:clamp(100*change/(n+80),-7,7)}
}
function comboRecord(q){
  if(!q)return '';
  const tags=q.tags.map(t=>t[0]==='i'?I[t.slice(2)].n:'2+ augments on '+hero().ab[t.slice(2)].n);
  const names=q.ids.map(s=>S[s].n).concat(tags).join(' + ');
  return 'Players with '+names+' won '+q.w+' of '+q.n+' public finales ('+Math.round(100*q.w/q.n)+'%). Similar '+hero().n+' runs won '+Math.round(100*q.e/q.n)+'%.'
}

// Strength 1..3 and the kinds of upgrades that help the trigger. Include both
// signature skills and general triggers, e.g. Pocket Mirror uses Wall AND cheap casts.
function comboSkills(id,h=hero()){
  const ch=PWS[id],out=[],tags=skillTags(h);
  // Blood Rite is tied to the first ability, not every cast. Sun Beam needs
  // a unit target. Counter Helix counts attacks both dealt and received.
  if(id==='strygwyrs_tooth'&&h.id!=='invoker'){
    const q=['bex','dawnbreaker','dazzle','hoodwink','keeper_of_the_light','kez','legion_commander','marci','mars','muerta','spirit_breaker','techies','venomancer'].includes(h.id)?0:1;
    const f=PWH[h.id]?.find(x=>x.i===q);
    if(f)out.push({f,v:2.5,L:'cnr',ch:'first'})
  }
  for(const f of PWH[h.id]||[]){
    if(id==='sun_beam'){
      if(tags[f.i]?.g.utarget)out.push({f,v:2.5,L:'cnl',ch:'target'});
      continue
    }
    if(id==='counter_helix'&&f.c.g)out.push({f,v:f.c.g.v,L:PWA.g,ch:'g'});
    if(id==='tether'&&f.c.h)out.push({f,v:f.c.h.v,L:PWA.h,ch:'h',g:f.c.h.g});
    const c=f.c,x=ch==='t'?c.t||c.n||c.s:c[ch];
    if(!x)continue;
    const type=ch==='t'?(c.t?'t':c.n?'n':'s'):ch;
    let v=ch!=='t'?x.v:c.t?(x.v>=4?3:x.v>=2?2.5:2):c.n?2.5:c.c?1.5:1;
    if(c.u&&ch!=='u'&&f.cd>=45)v--;
    if(v>0)out.push({f,v,g:x.g,L:PWA[type],ch})
  }
  for(const [n,[i,L]] of (SB[id]?.l||[]).entries()){
    const f=PWH[h.id]?.find(x=>x.i===i)||{i,c:{},cd:0,dur:0};
    if(h.ab[i])out.push({f,v:n?2:3,L,ch:'x'})
  }
  return out.sort((a,b)=>b.v-a.v)
}

// Fill gaps in the hero's regular pool. Stat matches already get a small
// bonus in live synergy(), so only name the best fits and avoid double counting.
function comboAlternatives(id,parts,options,add){
  if(options.some(x=>parts.get('i:'+x)?.v>0))return;
  const needs=sNeed(id),offers=flow(sGive(id));
  const army=['chaotic_sacrifice','bone_guard','holy_persuasion'].includes(id);
  const fits=options.map(x=>{
    const g=flow(gives(x));
    let v=dot(needs,g)+dot(tags(IW[x]),offers);
    if(army&&['assault','ristuls_devotion','dc_boots_of_bearing','vladmir','watchers_gaze'].includes(x))v+=1;
    if(id==='healing_ward')v+=g.heal||0;
    if(id==='unicycle')v+=x==='dc_giants_ring'?1:g.spell||0;
    if(id==='kraken_shell'||id==='clasureme_cloak')v+=(g.hp||0)+(g.armor||0)*.5;
    return {x,v}
  }).filter(x=>x.v>.25&&!parts.has('i:'+x.x)).sort((a,b)=>b.v-a.v);
  for(const {x,v} of fits.slice(0,3))add(x,clamp(v*6,3,7),{stats:true})
}
const comboGate=g=>g==='S'?'aghanims_shard':'ultimate_scepter';
const comboRank=(lines,L)=>Math.min(...lines.map(l=>{
  const q=L.indexOf(lineK(l[0].toLowerCase()));
  return q<0?99:q
}));

// Per souvenir keep the strongest reason for each piece. Keys are i:item,
// a:skill index for a level, and full augment keys for specific upgrades.
function comboProfile(id){
  const h=hero(),book=pbOf(id),combo=cmAll(h).find(c=>c.id===id),parts=new Map();
  const put=(key,v,info={})=>{
    if(!parts.has(key)||v>parts.get(key).v)parts.set(key,{s:id,v,...info})
  };
  const item=(x,v,info)=>{if(I[x])put('i:'+x,v,info)};
  const skill=(i,v)=>{if(h.ab[i])put('a:'+i,v)};
  const own=x=>st.owned.includes(x),unlocked=u=>!u.p||own(u.p==='Shard'?'aghanims_shard':'ultimate_scepter');
  const speedCap=id==='drum_magazine'||id==='gatling_core'||st.souvs.some(s=>s==='drum_magazine'||s==='gatling_core');
  for(const {id:x,v,at} of PWI[PWS[id]]||[]){
    if(at&&h.dt!=='p'&&st.bd?.[h.id]?.s!==-1)continue;
    if(PWS[id]==='a'&&speedCap)continue;
    item(x,2+2*v,{trigger:true})
  }
  const skills=comboSkills(id,h);
  for(const {f,v,g,L} of skills){
    const a=h.ab[f.i],gate=g&&comboGate(g);
    if(!a)continue;
    if(gate)item(gate,8+v,{gate:true,ab:a.n,strength:v});
    if(gate&&!own(gate)||v<1.5&&skills[0].v>=2)continue;
    skill(f.i,v*3);
    a.g.forEach((u,j)=>{
      if(!unlocked(u))return;
      const rank=comboRank(u.l,L);
      if(rank<99)put('a:'+h.id+':'+f.i+':'+j,Math.max(2,10-1.5*rank)*Math.min(1,v/2.5),{ab:a.n,gateItem:gate})
    });
    if(f.cd&&L.slice(0,3).includes('c')&&f.dur<f.cd){
      for(const x of ['dc_quickening_charm','dc_spell_prism','octarine_core'])item(x,5,{ab:a.n})
    }
  }
  const addAug=(k,v)=>{
    const [kind,owner,i,j]=k.split(':');
    if(kind==='s'&&owner===id&&S[id].g?.[i])put(k,v);
    if(kind==='a'&&owner===h.id&&h.ab[i]?.g[j]){
      if(!unlocked(h.ab[i].g[j]))return;
      put(k,v,{ab:h.ab[i].n});
      skill(i,v*.7)
    }
  };
  if(id!=='shopkeepers_favor')book?.[7].forEach((x,i)=>item(x,7-i*.6));
  book?.[8].forEach((k,i)=>addAug(k,(k[0]==='s'?5:9)-i*.7));
  if(cfg.fun){
    // Include observed upgrades only on skills that help trigger this souvenir.
    for(const k of D.pb?.top?.[id]?.augs||[]){
      if(parts.has('a:'+k.split(':')[2]))addAug(k,6)
    }
  }else if(combo){
    const confidence=combo.runs/(combo.runs+35);
    for(const [x,n] of combo.it)item(x,4+clamp(n*confidence,0,7));
    for(const [k,n] of combo.au)addAug(k,4+clamp(n*confidence,0,7));
    for(const x of combo.low)parts.set('i:'+x,{s:id,v:-4*confidence})
  }
  if(id!=='shopkeepers_favor')comboAlternatives(id,parts,pool(h).filter(x=>I[x].p),item);
  return parts
}

// Shared pieces get a diminishing bonus. A second mention of the same effect
// within a single souvenir, or two incompatible souvenirs, cannot stack.
let comboCacheKey='',comboCache;
function comboState(){
  const key=comboKey();
  if(comboCacheKey===key)return comboCache;
  const ids=comboHeld(),groups=comboSamples(ids),gear=comboGear(),profiles=new Map(),support=new Map();
  const profile=s=>{
    if(!profiles.has(s))profiles.set(s,comboProfile(s));
    return profiles.get(s)
  };
  const chosen=st.bd?.[st.hero]?.f;
  const focus=chosen?.startsWith('s:')&&!ids.includes(chosen.slice(2))?null:chosen;
  for(const s of ids){
    const preferred=focus==='s:'+s;
    const weight=(s===st.sg?.6:1)*(preferred?1.3:focus?.65:1);
    for(const [k,x] of profile(s)){
      if(!support.has(k))support.set(k,[]);
      support.get(k).push({...x,v:x.v*weight})
    }
  }
  const scores=new Map();
  const score=k=>{
    if(scores.has(k))return scores.get(k);
    const parts=(support.get(k)||[]).sort((a,b)=>b.v-a.v||a.s.localeCompare(b.s));
    const sources=[];
    for(const x of parts)if(x.v>0&&sources.every(y=>pair0(x.s,y.s).v>=0))sources.push(x);
    const first=sources[0],more=sources.slice(1);
    const penalty=parts.filter(x=>x.v<0).reduce((n,x)=>n+x.v,0);
    const v=(first?.v||0)+Math.min(7,more.reduce((n,x)=>n+x.v*.55,0))+Math.max(-6,penalty);
    const tag=k.startsWith('a:'+st.hero+':')?'a:'+k.split(':')[2]:k;
    const result=groups.length&&/^[ia]:/.test(tag)?comboResult(groups,tag,gear):null;
    const value={sources,first,v,result};
    scores.set(k,value);
    return value
  };
  const fun=cfg.fun?funBuild(ids,profile,score,focus):null;
  comboCacheKey=key;
  return comboCache={ids,groups,gear,profile,score,fun}
}
function comboReason(k){
  const {first,sources}=comboState().score(k);
  if(!first)return exampleWhy(k);
  const names=sources.slice(0,3).map(x=>S[x.s].n).join(' + ');
  const gate=sources.find(x=>x.gate);
  if(gate)return 'Opens '+gate.ab+' for '+S[gate.s].n;
  if(first.ab&&k[0]==='a')return first.ab+' supports '+names;
  if(first.ab&&sources.length===1)return 'More '+first.ab+' for '+names;
  return 'Supports '+names
}
function comboEvidence(k){
  if(exampleBoost(k)){
    const path=examples().active;
    if(k===path.x.k||k==='i:'+path.item)
      return exampleWhy(k)+'. '+I[path.item].n+' + '+path.skill.n+'. '+exampleCheck(path)
  }
  return comboRecord(comboState().score(k).result)
}

// What a new souvenir adds right now. Distinguish items already in the bag,
// spell investments, and the ability to complete a recorded group of three.
function comboOffer(id){
  const {ids,profile,gear}=comboState(),why_=[];
  if(ids.includes(id))return {v:0,why:[]};
  const parts=profile(id),items=[...new Set(st.owned)].filter(x=>parts.get('i:'+x)?.v>0);
  const skills=new Set(),upgrades=st.augs.filter(a=>{
    if(!parts.has(a.k))return false;
    if(a.k[0]==='a')skills.add(aug(a.k).ab);
    return true
  });
  const ready=items.map(x=>I[x].n).concat([...skills]);
  if(ready.length)why_.push(why('Already supported by '+ready.slice(0,3).join(' and ')+'.','tip'));
  let v=Math.min(10,items.length*3+upgrades.length*2);
  const partner=exampleBoost('v:'+id);
  if(partner){
    v+=partner;
    why_.push(why(exampleWhy('v:'+id)+'.','stats'))
  }
  const recorded=exampleOffer(id);
  if(recorded){
    const {x}=recorded;
    v+=recorded.v;
    why_.push(why('A public '+exampleRoles[x.r].toLowerCase()+' build paired it with '+I[x.i[0]].n+' and '+aug(x.k).n+'.','stats'))
  }
  const shared=new Map(),available=new Set(pool());
  for(const s of ids){
    if(pair0(s,id).v<0)continue;
    for(const [k,x] of profile(s)){
      const strength=Math.min(x.v,parts.get(k)?.v||0);
      if(strength>=6&&(k.startsWith('a:')||k.startsWith('i:')&&available.has(k.slice(2))))
        shared.set(k,Math.max(shared.get(k)||0,strength))
    }
  }
  if(shared.size){
    const [k]=[...shared].sort((a,b)=>b[1]-a[1])[0],p=k.split(':');
    const name=p[0]==='i'?I[p[1]].n:hero().ab[p.length===2?p[1]:p[2]].n;
    v+=Math.min(6,2+shared.size);
    why_.push(why(name+' also supports a souvenir you hold.','tip'))
  }
  const together=[...ids,id],trio=D.pb?.trio?.[st.hero];
  if(trio&&trio[0].includes(id)&&trio[0].every(x=>together.includes(x))&&ids.every(x=>pair0(id,x).v>=0)){
    const [,text,n,change]=trio;
    v+=change==null?2:clamp(change*n/(n+30),-5,14);
    why_.push(why(text,'tip'));
    if(change!=null)why_.push(why(n+' players with at least two of '+trio[0].map(s=>S[s].n).join(', ')+' averaged '+(change>0?'+':'')+change+'% damage.','stats'))
  }
  const groups=comboSamples(together,id),q=comboResult(groups,'',gear);
  if(q){
    v+=q.points*(q.ids.length>1?1:.55);
    why_.push(why(comboRecord(q),'stats'))
  }
  return {v,why:why_}
}

// Let combination strength separate several excellent choices even when their
// normal hero ratings would all reach 99. A direct conflict cannot earn an A.
function comboRating(base,bonus,clash){
  const v=comboHeld().length?55+(base-55)*.8+bonus:base+bonus;
  if(clash)return clamp(v,4,54);
  return v>83?99-16*Math.exp((83-v)/16):Math.max(4,v)
}
