/* ---------- staying alive: which allies and items went with fewer deaths ---------- */
// D.safe comes from the replays that umidsodikov/midway-of-madness-plus reads (MIT licence, see README): 4,886 finished runs, 19,544 players, December 2026,
// with each player's deaths. Compared at the same hero, difficulty and gold in items. c kind of hero (a ranged attacker, s ranged caster, m melee),
// i per kind and item [deaths more or less, damage in percent, 1 when it is clearly not chance], m what an ally of that kind does to your deaths,
// k damage taken by a hero in thousands (who really stands in front), d usual deaths of a hero,
// a how many of 100 players of a hero ended with a lifesteal aura. It is a link in finished runs, not proof.
const LSA=['vladmir','ristuls_devotion'],SKIND={a:'ranged attackers',s:'ranged casters',m:'melee heroes'};
const safeOf=id=>D.safe?.i[D.safe.c[st.hero]]?.[id];
// who stands in front: melee, by the damage that hero really takes. Spirit Breaker takes a third less than Dawnbreaker or Legion Commander
const soak=id=>{const k=D.safe?.k[id];return k?clamp((k-60)/65,0,1):null};
// the lifesteal aura: who is known to have it. The feed does not announce every purchase, so nobody seen does not mean nobody has it
const lsWho=()=>st.owned.some(x=>LSA.includes(x))?st.hero:st.team.find(a=>(a.it||[]).some(x=>LSA.includes(x)))?.h||null;
// your deaths so far from the game feed, against the usual number at this stage (a guess: later stages kill more)
const myDeaths=()=>{const n=live.watch?null:net.s?.gsi?.player?.deaths;return typeof n==='number'?n:null};
const usualDeaths=()=>(D.safe?.d[st.hero]||7.5)*Math.pow(clamp(st.round,0,15)/15,1.3);
// how much staying alive should count now, 0 to 1: the allies, no lifesteal aura seen from act 2 on, and more deaths than usual
function safeNeed(){const F=D.safe,m=mates();if(!F)return 0;let v=0;if(m.length===3)v=clamp((m.reduce((s,h)=>s+(F.m[h]||0),0)+(lsWho()?-.1:st.round>=5?.15:0))/.5,0,1)*.6;
  const d=myDeaths();if(d!=null)v+=clamp((d-usualDeaths()-1.5)/3,0,1)*.6;return Math.min(1,v)}
// in points for the rating. Max damage leaves it out: the damage measured there already contains the time lost to deaths
function safeVal(id){if(cfg.dmg)return 0;const q=safeOf(id);let v=q?clamp(-q[0]*5*safeNeed(),-5,5):0;
  // casters who carried the aura themselves dealt 7% less, attackers lost nothing that could be measured
  if(LSA.includes(id)&&st.team.length===3&&!lsWho()&&st.round>=3&&st.round<13&&D.safe?.c[st.hero]!=='s')v+=4;return v}
const safeKey=()=>safeNeed().toFixed(1)+(lsWho()||'');
const safeSay=q=>`Measured: ${SKIND[D.safe.c[st.hero]]} with it died about ${Math.abs(q[0]).toFixed(1)} times ${q[0]<0?'less':'more'} per run.`;
const safeWhy=id=>{const q=safeOf(id);return q&&q[2]&&Math.abs(q[0])>=.3?safeSay(q):null};
function safeHtml(){const F=D.safe,m=mates();if(!F||m.length<3)return'';const h=hero(),n=safeNeed(),w=lsWho(),row=(i,t,tt='')=>`<div class="gain"${tt?` title="${tip('',[tt])}"`:''}><div>${i}</div><span>${t}</span></div>`,o=[];
  const c=F.c[st.hero],by=c==='m'&&F.a[st.hero]>=20?st.hero:m.filter(x=>F.a[x]>=20).sort((a,b)=>F.a[b]-F.a[a])[0],ls=w===st.hero?'You carry the lifesteal aura':w?`${esc(H[w].n)} carries the lifesteal aura`:`No ally seen with a lifesteal aura${by===st.hero?'. It suits you':by?`. Ask ${esc(H[by].n)}`:''}`;
  o.push(row(iP('ristuls_devotion'),ls,'Measured: players dealt about 3% more damage and ranged attackers about 5% more when an ally had it, with about 0.3 deaths less. Dota does not announce every purchase, so an ally may have it unseen.'+(c==='a'?' Ranged attackers who bought it themselves when no ally had it died less and lost no clear damage.':'')));
  const f=m.filter(x=>H[x].atk==='melee').sort((a,b)=>F.k[b]-F.k[a])[0],s=f?soak(f):0;if(h.atk!=='melee')o.push(row(f?img('h_'+f,H[f].n):'',!f?'No melee ally, which cost no extra deaths in recorded runs':s>=.8?`${esc(H[f].n)} takes the hits`:`${esc(H[f].n)} is only a light front line`,f?`Measured: ${H[f].n} takes about ${F.k[f]},000 damage in a run, a real front line 120,000 to 135,000.`:''));
  const l=pool(h).filter(x=>I[x].p&&!st.owned.includes(x)&&!twice(x)).map(x=>({x,q:safeOf(x)})).filter(o=>o.q?.[2]&&o.q[0]<=-.3&&o.q[1]>=-2).map(o=>({...o,v:finVal(o.x,h)})).filter(o=>o.v>=45).sort((a,b)=>(b.v-b.q[0]*12)-(a.v-a.q[0]*12)).slice(0,4);
  const bad=[...new Set([...st.owned,...(st.plan||[])])].map(x=>({x,q:safeOf(x)})).filter(o=>o.q?.[2]&&o.q[0]>=.4).sort((a,b)=>b.q[0]-a.q[0]).slice(0,3),R=(t,l,nl)=>l.length?`<h2 style="margin-top:16px">${t}</h2><div class="row">${l.map(o=>small(o.x,{has:st.owned.includes(o.x),t:nl?'':tierL(finVal(o.x,h)),why:[safeSay(o.q),Math.abs(o.q[1])>=2?`They dealt about ${Math.abs(o.q[1])}% ${o.q[1]>0?'more':'less'} damage.`:'']})).join('')}</div>`:'';
  return card(`Staying alive${n>=.45?', <b>harder than usual</b>':''}`,o.join('')+R('Fewer deaths with',l)+R('More deaths with',bad,1),'safe')}
