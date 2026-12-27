const CACHE='bernaunotes-v3';
const FILES=['./','index.html','style.css','app.js','x.js','firebase-app-compat.js','firebase-auth-compat.js','firebase-database-compat.js','pdf.min.mjs','pdf.worker.min.mjs','manifest.webmanifest','icon-192.png','icon-512.png','apple-touch-icon.png'];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)))});
self.addEventListener('activate',e=>e.waitUntil(clients.claim()));
// Erst Netz (damit Updates ankommen), offline aus dem Cache
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET'||!e.request.url.startsWith(self.location.origin))return;
  e.respondWith(fetch(e.request).then(r=>{if(r.ok){const copy=r.clone();caches.open(CACHE).then(c=>c.put(e.request,copy))}return r}).catch(()=>caches.match(e.request,{ignoreSearch:true})));
});
