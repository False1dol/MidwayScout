/* ---------- souvenirs: build around one, or stay with the usual build ---------- */
// D.sv: h per hero and souvenir [change of the win rating, extra damage in percent with it in the usual build (all, boss rounds), extra damage in percent when
// you go all in instead of putting the same augments on your best skills (all, boss), 2 measured on this hero / 1 partly / 0 worked out, runs, items
// that the all-in build takes instead]. s per souvenir [items that go with it, how it works, percent of its owners who got three of its augments].
// u per hero [items of the usual damage build, best skills]. All in means four of the souvenir's own augments.
// Source: 5,001 recorded runs (umidsodikov/midway-of-madness-plus, MIT) and the damage calculated from the souvenirs' texts.
// D.sv is stored short: per hero one row for each souvenir of its pool, in order, the items as letters of the list i
let svU=null;
function svAll(){if(svU)return svU;const o={h:{},s:{}},v=D.sv;if(!v)return o;const L='abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789',I_=v.i.split(' '),un=t=>[...t].map(c=>I_[L.indexOf(c)]).join(' ');
  for(const h in v.h){const l=[...new Set([...H[h].so,...H[h].fx])];o.h[h]={};v.h[h].split(';').forEach((r,i)=>{const m=/^(-?\d+),(-?\d+),(-?\d+),(-?\d+),(-?\d+),(\d)(\w*)$/.exec(r);if(m)o.h[h][l[i]]=[...m.slice(1,7).map(Number),0,un(m[7])]})}
  for(const k in v.s)o.s[k]=[un(v.s[k][0]),v.s[k][1]];return svU=o}
const svRow=(id,h)=>svAll().h[h.id]?.[id],svLog=x=>Math.log(1+x/100),svOwn=id=>st.augs.filter(a=>a.k.startsWith('s:'+id+':')).length;
// shops still to come, and how many of the four augments that leaves room for: what you have, plus one in about six shops, or one in three if you look for them
const svLeft=()=>Math.max(0,13-st.round),svHope=(id,go)=>Math.min(4,svOwn(id)+svLeft()*(go?.22:.155))/4,svCan=id=>svOwn(id)+svLeft()*.3>=3;
let svKey='',svT=null;
// rating by damage: what it does in the usual build plus the part of the all-in gain you can still expect, against the others of this hero
function svDmg(id,h){const aim=dmAim(),k=h.id+dmW()+st.round+(aim?.k||'')+st.augs.filter(a=>a.k[0]==='s').map(a=>a.k);if(k!==svKey){svKey=k;svT={};const W=dmW(),r=svAll().h[h.id]||{},l=Object.keys(r).map(s=>{const x=r[s],m=(a,b)=>svLog(a)*(1-W)+svLog(b)*W;
    return[s,m(x[1],x[2])+svHope(s,m(x[3],x[4])>.122&&svCan(s))*Math.max(0,m(x[3],x[4]))+bsShift('s',s,h,aim)*W]});const a=l.reduce((t,x)=>t+x[1],0)/(l.length||1),d=Math.sqrt(l.reduce((t,x)=>t+(x[1]-a)**2,0)/(l.length||1))||1;for(const[s,v]of l)svT[s]=53+14*(v-a)/d}
  return svT[id]??null}
const svWin=(id,h)=>svRow(id,h)?.[0]||0;
// 2 build around it, 1 a few augments are worth it, 0 stay with the usual build. g is the gain in percent
function svRoad(id,h=hero()){const x=svRow(id,h);if(!x)return null;const W=dmW(),g=Math.round((Math.exp(svLog(x[3])*(1-W)+svLog(x[4])*W)-1)*100),n=svOwn(id),can=svCan(id);
  return{v:g>=13&&can?2:g>=5&&(can||n)?1:0,g,all:x[3],boss:x[4],n,late:g>=13&&!can,c:x[5],runs:x[6],swap:x[7]?x[7].split(' ').filter(i=>I[i]):[],items:(svAll().s[id]?.[0]||'').split(' ').filter(i=>I[i]),how:svAll().s[id]?.[1]||''}}
const svSrc=r=>r.c===2?'Measured':r.c===1?'Partly measured':'Worked out',svSrcS=r=>r.c?'stats':'game';
const svHead=r=>r.v===2?'Build around it':r.v===1?'A few augments':'Usual build';
// grade is the rating it gets now: with a C or D the verdict may not sound like a recommendation
const svGood=v=>v==null||/[SAB]/.test(tierL(v));
// the same sentence again when other souvenirs or a drawback moved the grade afterwards
const svYes='Build around it.',svNo='Only for a run built around it, others start better.',svSay=(l,v)=>l.map(x=>{const a=svGood(v)?svNo:svYes,b=svGood(v)?svYes:svNo;return x.t?.startsWith(a)?{...x,t:b+x.t.slice(a.length)}:x});
function svLine(id,r=svRoad(id),grade){const n=S[id].n,h=hero().n;if(!r)return'';if(r.v===2)return`${svGood(grade)?svYes:svNo} ${svSrc(r)}: with four of its augments ${h} deals about ${dmPct(r.all)} damage and ${dmPct(r.boss)} in boss rounds than with the same number of augments on the best skills.`;
  if(r.late)return'Shops are running out. Favor items and skills that support it now over trying to collect four of its augments.';
  const source=r.c===2?'Recorded runs show':r.c===1?'Runs and estimates suggest':'The game numbers suggest';
  if(r.v===1)return`Take its augments when they come. ${source} about ${dmPct(r.g)} damage with four of them.`;
  return r.g<=-3?`Favor skill augments. ${source} less damage for ${h} with four augments on ${n} than with four on the best skills.`:'Its own augments give about as much damage as augments on your best skills.'}
const svWhy=(id,grade)=>{const r=svRoad(id);return r?[why(svLine(id,r,grade),svSrcS(r)),...(r.how?[why(r.how,'tip')]:[])]:[]};
// the souvenir you hold that is most worth building around, or null
let sbKey='',sb_=null;
function svBest(){const k=st.hero+'|'+st.souvs+'|'+st.round+'|'+dmW()+'|'+st.augs.map(a=>a.k)+(mine().f||'');if(k===sbKey)return sb_;sbKey=k;const bf=bdFocus();if(bf)return sb_=bf.id?{s:bf.id,...(svRoad(bf.id)||{g:0,n:svOwn(bf.id),swap:[],items:[],how:'',all:0,boss:0}),v:2}:null;return sb_=comboHeld().map(s=>({s,...svRoad(s)})).filter(r=>r.v===2).sort((a,b)=>b.g+b.n*6-a.g-a.n*6)[0]||null}
// points for an augment: more on the souvenir that carries the build and on the skills it changes, less on one that does not pay
function svAug(a){if(a.gen)return 0;const q=cfg.dmg?1:.6,b=svBest();if(a.souv){if(!st.souvs.includes(a.souv))return 0;const r=svRoad(a.souv);return!r?0:q*(b?.s===a.souv?clamp(4+r.g*.18,5,13):r.v===2?4:r.v===1?2:clamp(r.g*.4,-9,-2))}
  return b&&S[b.s].ab?.includes(a.ab)?3*q:0}
// points for a finished item: more when it feeds that souvenir
function svItem(id){const b=svBest();if(!b)return 0;const i=b.items.indexOf(id);return(cfg.dmg?1:.6)*((b.swap.includes(id)?4:0)+(i>=0?4-i*.5:0))}
// for the side window: each souvenir you hold, with the verdict
function svHtml(){if(bdFocus()||cmBest()?.id&&cmBest().id===svBest()?.s)return'';const b=svBest(),l=st.souvs.filter(s=>S[s]&&svRow(s,hero())).map(s=>({s,...svRoad(s)})).filter(r=>r.s===b?.s||r.v||r.g<=-3).sort((x,y)=>(y.s===b?.s)-(x.s===b?.s)||y.v-x.v||y.g-x.g);if(!l.length)return'';
  const it=b?[...new Set([...b.swap,...b.items])].filter(i=>pool().includes(i)).slice(0,5):[];
  return card(b?`Build around ${esc(S[b.s].n)}`:'Souvenir augments',(b?`<p class="sm">${esc(b.how.split(/(?<=\.) /)[0])}</p><p class="sm">${b.n} of 4 augments. ${esc(svSrc(b))}: about ${dmPct(b.all)} damage, ${dmPct(b.boss)} in boss rounds.</p>${it.length?`<div class="row">${it.map(i=>small(i,{has:st.owned.includes(i)})).join('')}</div>`:''}`:'')
    +l.filter(r=>r.s!==b?.s).map(r=>`<div class="set">${svP(r.s,{has:1,why:svWhy(r.s).map(w=>w.t)})}<p class="sm">${b&&r.v===2?'Second choice. Do not split your augments.':r.v?'Take its augments when they come.':'Skip its augments, your skills gain more.'}</p></div>`).join(''),'svs')}
