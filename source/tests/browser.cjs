// The browser for all tests: Microsoft Edge, which the app itself uses and which every Windows PC has, so nothing is downloaded.
// Without Edge: "npx playwright install chromium", then set MIDWAY_SCOUT_BROWSER=chromium.
const {chromium}=require('playwright'),w=process.env.MIDWAY_SCOUT_BROWSER||process.env.MADSIGHT_BROWSER||'msedge';
module.exports=()=>chromium.launch(w==='chromium'?{}:{channel:w});
