/* Retro Arcade offline cache. Bump VERSION whenever you add or change a game. */
const VERSION='arcade-v30';
const FILES=['./','index.html','phone.js','manifest.webmanifest',
  'icons/icon-192.png','icons/icon-512.png','icons/icon-maskable-512.png','icons/apple-touch-icon.png',
  'games/midnight-at-mumblemoor.html','games/chrysalis-iv-grand-eclipse.html','games/crash-test-goat.html','games/oath-of-the-nine.html','games/chrysalis-v.html','games/chrysalis-iv.html','games/moth-court.html','games/hollowlight.html','games/chrysalis-iii.html','games/chrysalis-ii.html','games/ashgrind.html','games/scooterboy.html','games/hidden-hand.html','games/hidden-hand-undercroft.html',
  'covers/midnight-at-mumblemoor.jpg','covers/chrysalis-iv-grand-eclipse.jpg','covers/crash-test-goat.jpg','covers/oath-of-the-nine.jpg','covers/chrysalis-v.jpg','covers/chrysalis-iv.jpg','covers/moth-court.jpg','covers/hollowlight.jpg','covers/chrysalis-iii.jpg','covers/chrysalis-ii.jpg','covers/ashgrind.jpg','covers/scooterboy.jpg','covers/hidden-hand.jpg','covers/hidden-hand-undercroft.jpg'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(VERSION).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==VERSION).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  const r=e.request;if(r.method!=='GET')return;
  const u=new URL(r.url),font=/(^fonts\.(googleapis|gstatic)\.com|^cdn\.jsdelivr\.net)$/.test(u.hostname);
  if(u.origin!==location.origin&&!font)return;
  const page=r.mode==='navigate'||/\.(html|webmanifest|js)$/.test(u.pathname)||u.pathname.endsWith('/');
  e.respondWith(caches.open(VERSION).then(async c=>{
    const opts={ignoreSearch:u.origin===location.origin};
    if(page){
      /* pages: always try the newest copy first, fall back to the saved one when offline */
      try{const res=await fetch(r,{cache:'no-cache'});if(res&&res.ok){c.put(r,res.clone());return res}}catch(err){}
      return (await c.match(r,opts))||(r.mode==='navigate'?c.match('index.html'):Response.error());
    }
    /* images and fonts: saved copy at once, refreshed in the background */
    const hit=await c.match(r,opts);
    const net=fetch(r).then(res=>{if(res&&(res.ok||res.type==='opaque'))c.put(r,res.clone());return res}).catch(()=>null);
    if(hit){e.waitUntil(net);return hit}
    return (await net)||Response.error();
  }));
});
