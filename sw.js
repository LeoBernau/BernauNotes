const CACHE='bernaunotes-v7';
const FILES=['./','index.html','app.js','x.js','y.js','z.js','w.js','pacifico-latin-400-normal.woff2','caveat-latin-700-normal.woff2','amatic-sc-latin-700-normal.woff2','fredoka-latin-700-normal.woff2','firebase-app-compat.js','firebase-auth-compat.js','firebase-database-compat.js','pdf.min.mjs','pdf.worker.min.mjs','manifest.webmanifest','icon-192.png','icon-512.png','apple-touch-icon.png'];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'})))))});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n!==CACHE).map(n=>caches.delete(n)))).then(()=>clients.claim())));
// Erst Netz (damit Updates ankommen), offline aus dem Cache
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET'||!e.request.url.startsWith(self.location.origin))return;
  e.respondWith(fetch(e.request,{cache:'no-cache'}).then(r=>{if(r.ok){const copy=r.clone();caches.open(CACHE).then(c=>c.put(e.request,copy))}return r}).catch(()=>caches.match(e.request,{ignoreSearch:true})));
});
