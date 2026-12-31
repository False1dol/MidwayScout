
/* ---------- plan, boss prep, voice and the look back ---------- */
const stage=r=>(D.rounds[Math.min(r,14)]?.n||'').replace(/^(\d-\d) .*/,'$1');
const fitW=v=>v>=2.5?'Your team fits very well':v>=.8?'Your team fits well':v>-1.2?'Your team':'Your heroes help each other little';
// the items that gain most from these allies, and for whom
function teamBest(){const h=hero(),B=builds();return pool(h).filter(x=>I[x].p&&!st.owned.includes(x)).map(x=>({x,p:itemTeam(x)})).map(o=>({...o,v:teamSum(o.p,10),f:finVal(o.x,h),t:teamWhy(o.p,1.2),b:B.find(y=>y.t===o.x)?.v??0})).filter(o=>o.v>=2&&o.f>=50&&o.t).sort((a,b)=>b.v+b.f*.15-a.v-a.f*.15).slice(0,4)}
// what to say aloud: a few words, once
let vcN=0,vcT='',vcAt=0,vcSaid=new Set(),vcPage='';
function voiceRow(){
  if(!cfg.voice){vcAt=0;return ''}
  let k='',t='';const p=adv.plan;
  if(adv.mode==='shop'&&p&&live.rawN>=2){const pg='s'+st.round+live.page;if(pg!==vcPage){vcPage=pg;vcSaid=new Set()}
    const b=p.buys[0];if(b){k=pg+b.id+b.key.slice(0,1);t='Buy '+(b.key==='life'?'a life':b.n.split(':')[0])}else if(p.pin){k=pg+'pin'+p.pin.id;t='Pin '+p.pin.n}else if(p.roll){k=pg+'roll';t='Reroll'}else{k=pg+'save';t=p.save?'Save for '+p.save.n:'Save your gold'}}
  else if(adv.mode==='choice'&&adv.say2){k='c'+st.round+adv.say2;t=adv.say2}
  else if(adv.mode==='fight'&&live.boss){k='b'+st.round+live.boss.n;t=live.boss.n+'. '+(live.boss.do[0]||'').split('. ')[0]}
  if(k&&!vcSaid.has(k)&&now()-vcAt>3500){vcSaid.add(k);vcT=t.replace(/[\t\n]/g,' ');vcAt=now();vcN=vcN%9999+1}
  return vcN&&now()-vcAt<4000?`S\t${vcN}\t${cfg.voice}\t${vcT}`:''}
// the look back after a run. It only reports: no rating ever reads st.log
function logAdvice(p){if(live.watch)return;const e=(st.log??={})[st.round]??={a:[],g:[]};for(const b of p.buys){const n=live.shop?.cols[b.ci]?.id||b.id;if(!b.gain?.length)continue;let q=e.a.find(q=>q.n===n);if(!q)e.a.push(q={n,x:[]});for(const x of b.gain)if(!q.x.includes(x))q.x.push(x)}}
function logBuy(id){if(live.watch||now()-live.shopAt>15000)return;const e=(st.log??={})[st.round]??={a:[],g:[]};if(leaf(id)||e.a.some(q=>q.x.includes(id)))e.g.push(id)}
