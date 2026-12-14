/* Ivrit service worker (v9): repeat visits open instantly.
   - assets/* and data/lesson|speech|song-N.js (versioned with ?v=N): cache first, refresh in the background
   - everything else on this site (pages, data/catalog.js): network first, cache only when offline or the network fails
   - YouTube and other sites are never touched. Bump V with the ?v= number. */
const V='ivrit-v9';
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==V).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const r=e.request,u=new URL(r.url);
  if(r.method!=='GET'||u.origin!==self.location.origin||r.headers.has('range'))return;
  const stat=/\/(assets\/|data\/(lesson|speech|song)-)/.test(u.pathname);
  if(stat)e.respondWith(caches.open(V).then(c=>c.match(r).then(hit=>{
    const net=fetch(r).then(res=>{if(res.ok&&res.headers.get('content-length')!=='0')c.put(r,res.clone());return res}).catch(()=>hit);
    if(hit){e.waitUntil(net.catch(()=>{}));return hit}return net})));
  else e.respondWith(fetch(r).then(res=>{if(res.ok&&res.headers.get('content-length')!=='0'){const cp=res.clone();caches.open(V).then(c=>c.put(r,cp))}return res}).catch(()=>caches.match(r).then(h=>h||Response.error())))});
