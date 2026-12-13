/* Load-time probe on a throttled iPhone profile (Slow 4G: 1.6 Mbps, 150 ms RTT, 4x CPU slowdown), incl. the YouTube iframe.
   Usage: NODE_PATH=/tmp/ytt/node_modules node tools/perf.js <baseUrl> [page ...]   (default pages: index, lesson-34, song-4, track fauda) */
const {chromium,devices}=require('playwright-core');
(async()=>{const base=process.argv[2]||'https://elliotsp.github.io/hebrew-game/';const pages=process.argv.slice(3);if(!pages.length)pages.push('index.html','lesson-34.html','song-4.html','track.html?t=fauda');
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome'});
for(const u of pages){const c=await b.newContext({...devices['iPhone 13'],viewport:{width:390,height:844},serviceWorkers:'block'});const p=await c.newPage();
 const reqs=[];const bytes={};let total=0;const t0=Date.now();
 const att=async(target,label)=>{const s=await c.newCDPSession(target);await s.send('Network.enable');
  await s.send('Network.emulateNetworkConditions',{offline:false,latency:150,downloadThroughput:1.6*1024*1024/8,uploadThroughput:750*1024/8});await s.send('Network.setCacheDisabled',{cacheDisabled:true});
  const m={};s.on('Network.requestWillBeSent',e=>{m[e.requestId]=new URL(e.request.url).host;reqs.push(m[e.requestId])});
  s.on('Network.loadingFinished',e=>{const h=m[e.requestId]||'?';bytes[h]=(bytes[h]||0)+e.encodedDataLength;total+=e.encodedDataLength});return s};
 const main=await att(p);await main.send('Emulation.setCPUThrottlingRate',{rate:4});
 p.on('framenavigated',async f=>{if(f!==p.mainFrame()){try{await att(f)}catch(e){}}});
 await p.addInitScript(()=>{window.__m={}});
 await p.goto(base+u,{waitUntil:'commit'});
 const tUseful=await p.waitForSelector('.today .ttitle, .scr h1, .scr h2, .row',{timeout:60000}).then(()=>Date.now()-t0).catch(()=>-1);
 const tLoad=await p.waitForLoadState('load',{timeout:60000}).then(()=>Date.now()-t0).catch(()=>-1);
 const isS=/lesson|song|speech/.test(u);
 const tPlayer=!isS?null:await p.waitForFunction(()=>window.IVX&&IVX._player&&IVX._player.ready,null,{timeout:60000}).then(()=>Date.now()-t0).catch(()=>-1);
 const tTap=!isS?null:await p.waitForFunction(()=>{const b=document.querySelector('.actions .ab.pri');return b&&!b.disabled&&/Play the line|Start/.test(b.textContent)},null,{timeout:60000}).then(()=>Date.now()-t0).catch(()=>-1);
 await p.waitForTimeout(1500);
 const fcp=await p.evaluate(()=>{const e=performance.getEntriesByName('first-contentful-paint')[0];return e?Math.round(e.startTime):null});
 const mb=Object.entries(bytes).map(([h,v])=>h.replace('www.','')+' '+Math.round(v/1024)+'KB').join(', ');
 console.log(u.padEnd(20),'FCP',fcp,'| content',tUseful,'| load',tLoad,'| player ready',tPlayer,'| can tap play',tTap,'| requests',reqs.length,'| total KB',Math.round(total/1024),'|',mb);
 await c.close()}
await b.close()})()
