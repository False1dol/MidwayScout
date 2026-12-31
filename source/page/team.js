/* ---------- the team: who fits whom, and what that means for every item ---------- */
// D.pair: how much more often two heroes win together than their separate strength says, in fifths of a point (letter, m is 0), from
// 317,000 replays (dc-build-brain, December 2026, Jester and harder). Pairs with few games are pulled towards what heroes of that kind do.
const pairMemo={};
function pairFit(a,b){const p=D.pair;if(!p||a===b)return 0;return pairMemo[a+b]??=(()=>{const n=p.h.length,i=p.h.indexOf(a),j=p.h.indexOf(b);if(i<0||j<0)return 0;const x=Math.min(i,j),y=Math.max(i,j);return(p.p.charCodeAt(x*n-x*(x+1)/2+y-x-1)-109)/5})()}
const strength=h=>{const p=D.pair,i=p?p.h.indexOf(h):-1;return i<0?0:p.s[i]};
// clearing waves, hurting bosses, 1 to 3. Judgement from the skills
const WB=Object.fromEntries('arc_warden 23,axe 31,bex 22,crystal_maiden 31,dark_seer 31,dawnbreaker 22,dazzle 21,gyrocopter 32,hoodwink 32,invoker 22,keeper_of_the_light 31,kez 23,kunkka 32,largo 21,legion_commander 23,lina 23,marci 13,mars 22,mirana 23,muerta 23,oracle 11,shredder 32,snapfire 23,sniper 23,spirit_breaker 21,techies 32,troll_warlord 23,ursa 13,venomancer 32,void_spirit 31,windrunner 13'.split(',').map(x=>{const[k,v]=x.split(' ');return[k,[+v[0],+v[1]]]}));
const trMemo={};
// what a hero is to a team: lives on attacks, lives on spells, stands in front, stands behind, heals, helps allies, gathers enemies
function trait(id){return trMemo[id]??=(()=>{const h=H[id],g=bare(h).g,w=bare(h).w,p=h.dt==='p',m=h.atk==='melee',q=WB[id]||[2,2];const phys=p?1:Math.min(.6,(w.dmg||0)*.25+(w.hit||0)*.25);
  return{phys,spell:p?Math.min(.5,(w.spell||0)*.3):1,front:m?soak(id)??(h.attr==='str'?1:.6):0,ranged:m?0:1,heal:HEAL[id]||0,ally:Math.min(1,g.ally||0),group:Math.min(1,g.group||0),wave:q[0],boss:q[1]}})()}
let avgT=null;
const avgTrait=()=>avgT??=(()=>{const l=Object.keys(H).map(trait),o={};for(const k in l[0])o[k]=l.reduce((s,x)=>s+x[k],0)/l.length;return o})();
// which allies gain from an item you carry, read from the item texts: auras, shields, and enemies that take more damage
const AID=Object.fromEntries(`assault phys 1,vladmir phys 1,ristuls_devotion phys .9 spell .5,desolator phys .7,watchers_gaze phys .9,veil_of_discord spell 1,bloodstone spell .8,devastator spell .8,dc_telescope ranged .8,solar_crest phys .9,dc_trickster_cloak phys .8,dc_boots_of_bearing phys .7 front .3,ancient_janggo phys .6 front .3,arcane_boots spell .5,guardian_greaves spell .3 front .5,mekansm front .6,crimson_guard front .8,dc_vermillion_robe front .8,dc_arcanists_armor front .6,shivas_guard front .6,pipe front .3,pavise front .4,glimmer_cape ranged .4,wand_of_the_brine front .5,dc_princes_knife front .3,mage_slayer front .3,necronomicon_4 phys .3`.split(',').map(x=>{const i=x.indexOf(' ');return[x.slice(0,i),tags(x.slice(i+1))]}));
const dotT=(w,t)=>{let s=0;for(const k in w)s+=w[k]*(t[k]||0);return s};
const mates=()=>st.team.map(a=>a.h).filter(h=>H[h]&&h!==st.hero).slice(0,3);
// a pair that is proven to work gets more of the attention, one that does not gets less
const mateW=h=>clamp(1+pairFit(st.hero,h)/4,.6,1.6);
let tcKey='',tc_=null;
// what your three allies bring together, and what is missing
function teamCtx(){const m=mates(),k=st.hero+m;if(k===tcKey)return tc_;tcKey=k;if(!m.length)return tc_=null;const A=avgTrait(),t=m.map(trait),me=trait(st.hero),q=m.length/3,sum=f=>t.reduce((s,x)=>s+x[f],0);
  const cov=f=>(sum(f)+me[f])/(m.length+1)-A[f];return tc_={m,t,q,front:sum('front'),group:sum('group')-A.group*m.length,noFront:m.length===3&&sum('front')+me.front<.5,wave:-cov('wave')*q,boss:-cov('boss')*q}}
const names=l=>l.map(h=>H[h].n).join(' and ');
/* What the team changes about something, as [points, reason] parts: r is its role (waves, bosses, team), g what it brings (healing, a pulled
   group, ...), aid which allies gain from it. A team of average heroes changes nothing. The replays back the direction: healers and
   helpers do better next to heroes that attack, a front line does better with ranged allies, and four ranged heroes do worse. */
function teamParts(r,g,aid){const c=teamCtx(),o=[];if(!c)return o;const A=avgTrait(),me=trait(st.hero);
  if(aid){let v=0;const who=[];c.m.forEach((h,i)=>{const d=(dotT(aid,c.t[i])-dotT(aid,A))*mateW(h);v+=d;if(d>.15)who.push([d,h])});const s={phys:'hit harder',spell:'cast harder',front:'stay alive'}[Object.keys(aid).sort((a,b)=>aid[b]-aid[a])[0]]||'';
    o.push([v*3.4,v>0?`Helps ${names(who.sort((x,y)=>y[0]-x[0]).slice(0,2).map(x=>x[1]))}${s?' '+s:''}`:'Few of your allies gain from it'])}
  // healing and buffs on allies: worth more next to attackers and front liners
  const al=Math.min(1.2,(g.ally||0)+(g.heal||0)*.4)*(aid?.4:1);if(al>.2){const i=c.m.map((h,i)=>[(c.t[i].phys*.7+c.t[i].front*.5-A.phys*.7-A.front*.5)*mateW(h),h]),v=i.reduce((s,x)=>s+x[0],0);o.push([v*al*3,v>0?`Strong on ${H[i.sort((a,b)=>b[0]-a[0])[0][1]].n}`:'Your allies make less of it'])}
  // somebody has to stand in front
  const tough=Math.min(1.3,(g.hp||0)*.5+(g.armor||0)*.6+(g.tank||0)*.7+(g.str||0)*.25);if(tough>.25){const n=me.front>=.6&&c.front<.5?1:me.front>=.6&&c.front>=2?-.5:0;if(n)o.push([n*c.q*tough*5,n<0?'Others already stand in front':'Makes you tougher, you stand in front alone'])}
  // allies that hold the enemies together make area damage better
  if(r[0]>=2&&Math.abs(c.group)>.2){const w=c.m.map((h,i)=>[c.t[i].group,h]).sort((a,b)=>b[0]-a[0])[0];o.push([clamp(c.group,-.6,1.4)*(r[0]-1)*1.6,c.group>0?`${H[w[1]].n} gathers enemies for it`:'Nobody gathers enemies'])}
  // what the four of you cannot do yet
  if(r[0]&&c.wave>.1)o.push([c.wave*r[0]*2.6,'Clears waves, which your team lacks']);if(r[1]&&c.boss>.1)o.push([c.boss*r[1]*2.6,'Boss damage, which your team lacks']);
  if(r[0]&&!r[1]&&c.wave<-.25)o.push([c.wave*r[0]*1.6,'Your team clears waves already']);if(r[1]&&!r[0]&&c.boss<-.25)o.push([c.boss*r[1]*1.6,'Your team has the boss damage']);
  return o}
const teamSum=(p,lim)=>clamp(p.reduce((s,x)=>s+x[0],0),-lim,lim);
const itemTeam=id=>teamParts(RI[id]||[0,0,0],flow(gives(id)),AID[id]);
// measured from the middle of the hero's items, so that a team moves items up and down but not all of them up
let tvKey='',tvMid=0;
function teamVal(id){const c=teamCtx();if(!c)return 0;if(tvKey!==tcKey){tvKey=tcKey;const l=pool().filter(x=>I[x].p).map(x=>teamSum(itemTeam(x),10));tvMid=l.reduce((a,b)=>a+b,0)/(l.length||1)}return teamSum(itemTeam(id),10)-tvMid}
const souvTeam=id=>{const p=teamParts(souvInfo(id).r,sGive(id),null);return{v:teamSum(p,8),p}};
function augTeam(k,r){const a=aug(k),s=a.ab?skills(hero()).find(x=>x.n===a.ab):null,g=s?.g||(a.souv?sGive(a.souv):null);if(!g)return{v:0,p:[]};const p=teamParts([(g.multi||0)>.5?2:0,0,0],{ally:g.ally,heal:g.heal,tank:g.tank},null);return{v:teamSum(p,8)*(.35+.15*r),p}}
// the best reason, when it matters enough
const teamWhy=(p,min=2.2)=>{const b=p.filter(x=>x[0]>=min).sort((x,y)=>y[0]-x[0])[0];return b?b[1]:null};
// all six pairs of the four
function teamFit(l=[st.hero,...mates()]){let v=0;l.forEach((a,i)=>l.slice(i+1).forEach(b=>v+=pairFit(a,b)));return v}
// the hero that would go best with these allies
function bestPicks(m,n=5){const A=avgTrait(),t=m.map(trait),s=f=>t.reduce((q,x)=>q+x[f],0);return Object.keys(H).filter(h=>!m.includes(h)).map(h=>{const x=trait(h);let v=strength(h)*.6+m.reduce((q,a)=>q+pairFit(a,h),0);const w=[];
    if(m.length>=2){if(s('front')<.5&&x.front)v+=x.front*1.2,w.push('Stands in front');if(s('heal')<.5&&x.heal>=.5)v+=1,w.push('Brings healing');for(const[f,n]of[['wave','Clears waves'],['boss','Strong against bosses']]){const d=A[f]-s(f)/m.length;if(d>.2&&x[f]===3)v+=d*1.5,w.push(n)}}
    const b=m.map(a=>[pairFit(a,h),a]).sort((p,q)=>q[0]-p[0])[0];if(b&&b[0]>=1)w.unshift('Does well with '+H[b[1]].n);if(strength(h)>=3)w.push('Strong on their own');for(const[f,n]of[['ally','Helps allies'],['group','Gathers enemies'],['front','Stands in front'],['ranged','Fights from afar']])if(x[f]>=.6&&!w.includes(n)){w.push(n);break};return{h,v,w}}).sort((a,b)=>b.v-a.v).slice(0,n)}
