/* ---------- max damage to one boss ---------- */
// The run data knows the damage in all boss rounds together, not for each boss. Two thirds or more of that falls on Cogliacci (13 public runs with
// every hit, read by qianhaoq/dota2.ai: about 20,000 for an act 1 boss, 45,000 in act 2, 250,000 for him). So the measured part stands for a mix of them,
// and the difference to one boss is calculated: how much of a hero's hits, magic and pure damage gets through its armor and magic resistance.
const AF=a=>1-.06*a/(1+.06*Math.abs(a));
// Cogliacci: with 65 armor 20% of hits would get through, in those runs it was nearer 28%, because teams strip his armor and attackers have grown by then
const bsThru=b=>[b.ar>40?.28:AF(b.ar),1-b.mr/100,1];
const bsArmor=b=>b.ar>40?43:b.ar;
const bsAll=()=>[["Maelrawn's Fabrication",20/3],['Mechanical Messiah',20/3],['Teethy & Toothy',20/3],['Construct of Ethreain',15],['Rogue Replica',15],['Elemental Mimictron',15],['Smashy',30],['Cogliacci',250]].map(([n,w])=>[D.bosses.find(b=>b.n===n),w]);
// longer fights give damage over time in percent of health more of a share
const bsLong=b=>b.act===4?1:b.act===1?.5:.7;
// who is aimed at: the chosen boss, or on automatic the ones that can come next, only when a boss is next
function dmAim(){if(!cfg.dmg)return null;if(cfg.aim){const b=D.bosses?.find(b=>b.n===cfg.aim);if(b)return{k:b.n,l:[b],all:1}}const n=dmW0()>.5&&nextBoss();return n&&n.k===0?{k:n.l.map(b=>b.n).join(),l:n.l,all:0}:null}
// what an item adds: hits, magic, pure, then armor taken off, magic resistance taken off (or more spell damage taken), and a second target
const BX={mjollnir:'.35 .8',maelstrom:'.2 .5',gungir:'.3 .7',hydras_breath:'.35 .9 0 0 0 0 1',dc_ballista:'.4 .6',dc_enchanted_quiver:'.2 .5',dc_khanda:'.4 .8',monkey_king_bar:'.5 .6',dc_giants_ring:'.2 1',dc_havoc_hammer:'.2 .9',dc_vermillion_robe:'0 .8',radiance:'.2 .8',shivas_guard:'0 .6',dc_princes_knife:'.4 .4',dc_devils_will:'.1 1',dagon_5:'0 1',dagon_4:'0 .9',dagon_3:'0 .8',dagon_2:'0 .7',dagon:'0 .6',ethereal_blade:'.2 .9',caduceus:'.1 .5',phylactery:'0 .5',dc_minotaur_horn:'.2 .3',meteor_hammer:'0 .5',starforge:'.2 .5',bloodthorn:'.6 .4',orchid:'.3 .3',arcane_blink:'0 .5',
 desolator:'.7 0 0 6',watchers_gaze:'.7 0 0 9',assault:'.5 0 0 5',devastator:'.4 .4 0 0 15',veil_of_discord:'0 .2 0 0 8',bloodstone:'0 .6 0 0 8',bfury:'.8 0 0 0 0 .5',necronomicon_4:'.7 .1',necronomicon_3:'.6 .1',manta:'.8',greater_crit:'1.1',dc_penta_edged_sword:'1',butterfly:'1',moon_shard:'1',satanic:'.7',ultimate_scepter:'.3 .5',octarine_core:'0 .8',dc_spell_prism:'.1 .9',refresher:'.1 .8',kaya:'0 .5',kaya_and_sange:'.2 .6',yasha_and_kaya:'.3 .6',dc_timeless_relic:'0 .7'};
const SX={spread_shooter:'1',tag_team:'.6 0 0 1.5',healing_hammer:'0 0 .7',counter_helix:'0 0 .8',whirling_death:'0 0 .8',death_ward:'0 0 .9',moon_glaive:'.2 0 0 0 0 .6',fatal_bonds:'0 .1 0 0 0 .6',lightning_hands:'0 .8 0 0 0 .3',mark:'1',kazurai_katana:'1',side_gunner:'1',gatling_core:'1',blade_dance:'1',juxtapose:'.8',gummy_vitamin:'.7',bone_guard:'.4',bristleback:'.6',wild_raptors:'.7',admirals_cutlass:'.7 0 0 0 0 .3',overload:'0 .7',trample_hooves:'.7',old_pebble:'.8',eldwurms_heart:'.7',wisp_spirits:'0 .7',deploy_turrets:'0 .8',proximity_mine:'0 .8',executioners_whetstone:'0 0 1',barbed_plate:'0 0 .9',warped_saw:'0 0 1',hexbloom_orchid:'.9',squirrel_scope:'0 1'};
const bsV=s=>{const a=s.split(' ').map(Number);return[0,1,2,3,4,5,6].map(i=>a[i]||0)};
const bxMemo={};
function bsItem(id,h){return bxMemo[id+h.id]??=(()=>{if(BX[id])return bsV(BX[id]);const g=gives(id),m=h.attr==='uni'?.45:0,main=a=>h.attr===a?.9:m;
  const p=(g.dmg||0)+(g.as||0)*.8+(g.crit||0)+(g.hit||0)*.5+['str','agi','int'].reduce((s,a)=>s+(g[a]||0)*main(a),0)*.6+(g.agi||0)*.25,q=(g.spell||0)+(g.cdr||0)*.8+(g.int||0)*.35+(g.mana||0)*.1;
  const k=Math.min(1,1.1/Math.max(.01,p+q));return[p*k,q*k,0,0,0,0,0]})()}
// which kind of damage a skill deals: p hits, m magic, u pure, a goes with the attacks or none of its own
const abTy=(h,n)=>D.dmg?.y?.[h.id]?.[h.ab.findIndex(a=>a.n===n)]||'a';
const tyV=t=>t==='m'?[0,1,0,0,0,0,0]:t==='u'?[0,0,1,0,0,0,0]:[1,0,0,0,0,0,0];
function bsSouv(id,h){return bxMemo['v'+id+h.id]??=(()=>{if(SX[id])return bsV(SX[id]);const v=S[id],d=(v.d||'').toLowerCase(),o=[0,0,0,0,0,0,0];
  if(v.ab?.length)for(const n of v.ab){const t=tyV(abTy(h,n));t.forEach((x,i)=>o[i]+=x/v.ab.length)}
  else if(/pure damage/.test(d))o[2]=.8;else if(/magic(al)? damage|spell/.test(d))o[1]=.8;else if(/attack|physical|critical/.test(d))o[0]=.7;else if(/abilit/.test(d))o[1]=.4;return o})()}
// what the hero's own damage is made of now: from the runs, moved by the finished items at hand
let bmKey='',bm_=null;
function bsMix(h){const own=h===hero()?st.owned.filter(x=>I[x]?.p):[],k=h.id+own;if(k===bmKey)return bm_;bmKey=k;const m=(D.dmg?.k?.[h.id]||[50,45,5]).map(x=>x/100);for(const x of own)bsItem(x,h).slice(0,3).forEach((v,i)=>m[i]+=v*.12);const s=m[0]+m[1]+m[2];return bm_=m.map(x=>x/s)}
// how much more a thing adds against this boss than against the average of them, as a share of all damage
function bsOn(v,b,h,size){const t=bsThru(b),m=bsMix(h),F=m[0]*t[0]+m[1]*t[1]+m[2],hit=m[0]*t[0]/F,mag=m[1]*t[1]/F,a=bsArmor(b),two=/Teethy/.test(b.n)?1:/Smashy|Bashy/.test(b.n)?.5:0,far=/Messiah/.test(b.n)?.8:1;
  let g=size*(v[0]*t[0]*far+v[1]*t[1]*(v[6]?bsLong(b):1)+v[2])/F;if(v[3])g+=.8*(v[3]===1.5?.1*hit:hit*(AF(a-v[3])/AF(a)-1));if(v[4])g+=.8*v[4]/100*mag/(v[4]>10?t[1]:1);return g+v[5]*two*.12}
function bsMove(v,h,aim,size){const all=bsAll(),W=all.reduce((s,x)=>s+x[1],0);let n=0;for(const b of aim.l)n+=bsOn(v,b,h,size)/aim.l.length;return clamp(.8*(n-all.reduce((s,[b,w])=>s+bsOn(v,b,h,size)*w,0)/W),-.3,.3)}
const bsSize={i:.13,s:.12,a:.05};
const bsShift=(kind,id,h,aim)=>aim?bsMove(kind==='i'?bsItem(id,h):kind==='s'?bsSouv(id,h):id,h,aim,bsSize[kind]):0;
const aimName=a=>a.l.length>1?`the act ${a.l[0].act} bosses`:a.l[0].n;
// one line on what gets through
function bsLine(b){const p=Math.round(AF(b.ar)*100),m=100-b.mr;return`${b.ar>40?p+' to 28':p}% of physical and ${m}% of magic damage gets through`}
// the best of everything against the chosen boss
function aimHtml(){const a=cfg.dmg&&cfg.aim?dmAim():null;if(!a)return'';const h=hero(),b=a.l[0],T=dmTable('i',h),i=pool(h).filter(x=>T[x]).map(x=>({x,v:finVal(x,h)})).sort((p,q)=>q.v-p.v).slice(0,7),s=[...new Set([...h.so,...h.fx])].map(x=>({x,v:souvScore(x).v})).sort((p,q)=>q.v-p.v).slice(0,6),g=augBest().slice(0,5);
  return card(`Best against ${esc(b.n)}`,`<p class="sm">${bsLine(b)}. Rated from measured boss rounds, then worked out for this boss.</p><div class="row">${i.map(q=>small(q.x,{t:tierL(q.v),has:st.owned.includes(q.x)})).join('')}</div><div class="row" style="margin-top:12px">${s.map(q=>svP(q.x,{t:souvT(q.v),has:st.souvs.includes(q.x)})).join('')}</div><div class="row au" style="margin-top:12px">${g.map(augT).join('')}</div>`)}
function aimUi(){const e=$('#aim');if(!e||!D.bosses)return;if(e.options.length<2){const o=(l)=>l.map(n=>`<option>${esc(n)}</option>`).join('');e.innerHTML=`<option value="">Waves and next boss</option>`+[['Finale',['Cogliacci','Aghanim']],['Act 1',D.bosses.filter(b=>b.act===1).map(b=>b.n)],['Act 2',D.bosses.filter(b=>b.act===2).map(b=>b.n)],['Act 3 captains',D.bosses.filter(b=>b.act===3).map(b=>b.n)]].map(([t,l])=>`<optgroup label="${t}">${o(l)}</optgroup>`).join('')}
  e.hidden=!cfg.dmg;e.value=cfg.aim||''}
document.addEventListener('change',e=>{if(e.target.id==='aim'){cfg.aim=e.target.value;applyCfg();dmReset();e.target.blur()}});
