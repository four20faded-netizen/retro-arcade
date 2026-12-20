/* Retro Arcade offline cache. Bump VERSION whenever you add or change a game. */
const VERSION='arcade-v5';
const FILES=['./','index.html','manifest.webmanifest',
  'icons/icon-192.png','icons/icon-512.png','icons/icon-maskable-512.png','icons/apple-touch-icon.png',
  'games/chrysalis-iv.html','games/moth-court.html','games/hollowlight.html','games/chrysalis-iii.html','games/chrysalis-ii.html','games/ashgrind.html','games/scooterboy.html','games/hidden-hand.html','games/hidden-hand-undercroft.html',
  'covers/chrysalis-iv.jpg','covers/moth-court.jpg','covers/hollowlight.jpg','covers/chrysalis-iii.jpg','covers/chrysalis-ii.jpg','covers/ashgrind.jpg','covers/scooterboy.jpg','covers/hidden-hand.jpg','covers/hidden-hand-undercroft.jpg'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(VERSION).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==VERSION).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  const r=e.request;if(r.method!=='GET')return;
  const u=new URL(r.url),font=/(^fonts\.(googleapis|gstatic)\.com|^cdn\.jsdelivr\.net)$/.test(u.hostname);
  if(u.origin!==location.origin&&!font)return;
  /* serve from cache at once, refresh the copy in the background */
  e.respondWith(caches.open(VERSION).then(async c=>{
    const hit=await c.match(r,{ignoreSearch:u.origin===location.origin});
    const net=fetch(r).then(res=>{if(res&&(res.ok||res.type==='opaque'))c.put(r,res.clone());return res}).catch(()=>null);
    if(hit){e.waitUntil(net);return hit}
    const res=await net;return res||(r.mode==='navigate'?c.match('index.html'):Response.error());
  }));
});
