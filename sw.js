const CACHE='bernaunotes-v10';
const FILES=['./','index.html','app.js','x.js','y.js','z.js','w.js','inter.woff2','nunito.woff2','lora.woff2','merriweather.woff2','playfair-display.woff2','oswald.woff2','roboto-mono.woff2','comic-neue.woff2','patrick-hand.woff2','kalam.woff2','indie-flower.woff2','shadows-into-light.woff2','architects-daughter.woff2','dancing-script.woff2','great-vibes.woff2','permanent-marker.woff2','pacifico-latin-400-normal.woff2','caveat-latin-700-normal.woff2','amatic-sc-latin-700-normal.woff2','fredoka-latin-700-normal.woff2','firebase-app-compat.js','firebase-auth-compat.js','firebase-database-compat.js','pdf.min.mjs','pdf.worker.min.mjs','manifest.webmanifest','icon-192.png','icon-512.png','apple-touch-icon.png'];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'})))))});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n!==CACHE).map(n=>caches.delete(n)))).then(()=>clients.claim())));
// Erst Netz (damit Updates ankommen), offline aus dem Cache
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET'||!e.request.url.startsWith(self.location.origin))return;
  e.respondWith(fetch(e.request,{cache:'no-cache'}).then(r=>{if(r.ok){const copy=r.clone();caches.open(CACHE).then(c=>c.put(e.request,copy))}return r}).catch(()=>caches.match(e.request,{ignoreSearch:true})));
});
