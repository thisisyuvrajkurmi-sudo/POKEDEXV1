const C='dex-v4',SHELL=['./','index.html','style.css','app.js','scan.js','worker.js','manifest.json','offline.html','icon-192.png'];
self.oninstall=e=>e.waitUntil(caches.open(C).then(c=>c.addAll(SHELL)).then(()=>skipWaiting()));
self.onfetch=e=>{const r=e.request;if(r.method!='GET')return;const u=new URL(r.url);
 const fixed=['pokeapi.co','raw.githubusercontent.com','cdn.jsdelivr.net'].includes(u.hostname);
 if(!fixed&&u.origin!=location.origin)return;
 e.respondWith((async()=>{const c=await caches.open(C),hit=await c.match(r);if(fixed&&hit)return hit;
  try{const res=await fetch(r);if(res.ok)c.put(r,res.clone());return res}catch{return hit||(r.mode=='navigate'?c.match('offline.html'):Response.error())}})())};
