/* Home -> wait -> open a session, cache ON, throttled like perf.js. Shows what the idle warm-up on the home page saves.
   Usage: NODE_PATH=/tmp/ytt/node_modules node tools/perf-warm.js <baseUrl> <sessionPage> [waitMsOnHome] */
const {chromium,devices}=require('playwright-core');
(async()=>{const base=process.argv[2],sess=process.argv[3]||'lesson-34.html',wait=+(process.argv[4]||14000);
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome'});const c=await b.newContext({...devices['iPhone 13'],viewport:{width:390,height:844},serviceWorkers:'block'});
let total=0;const att=async(t)=>{const s=await c.newCDPSession(t);await s.send('Network.enable');await s.send('Network.emulateNetworkConditions',{offline:false,latency:150,downloadThroughput:1.6*1024*1024/8,uploadThroughput:94000});s.on('Network.loadingFinished',e=>{total+=e.encodedDataLength});return s};
const p=await c.newPage();const m=await att(p);p.on('framenavigated',async f=>{if(f!==p.mainFrame()){try{await att(f)}catch(e){}}});
await p.goto(base+'index.html');await p.waitForSelector('.today');const homeKB=Math.round(total/1024);await p.waitForTimeout(wait);const afterWarm=Math.round(total/1024);
total=0;const t0=Date.now();await p.goto(base+sess,{waitUntil:'commit'});
const tTap=await p.waitForFunction(()=>{const b=document.querySelector('.actions .ab.pri');return b&&!b.disabled&&/Play the line|Start/.test(b.textContent)},null,{timeout:60000}).then(()=>Date.now()-t0).catch(()=>-1);
await p.waitForTimeout(800);
console.log('home KB until content',homeKB,'| home KB incl. idle warm-up',afterWarm,'| then',sess,': can tap play after',tTap,'ms, session KB',Math.round(total/1024));await b.close()})()
