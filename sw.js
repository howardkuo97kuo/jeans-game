/* offline cache: cache-first for large static clips.json, network-first for app shell so updates arrive */
const CACHE='blockpals-v11',CORE=['block-pals.html','content.js','activities.js','rewards.js','extras.js','zhuyin.js','clips.json','icon.svg','art/elsa.svg','art/elsa-head.svg','art/princess.png','art/princess-head.png','manifest.json','art/icon-180.png','art/icon-192.png','art/icon-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(CORE)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET')return;
  if(new URL(e.request.url).pathname.endsWith('/clips.json')){
    e.respondWith(caches.match(e.request,{ignoreSearch:true}).then(hit=>hit||fetch(e.request).then(r=>{const cp=r.clone();if(r.ok)caches.open(CACHE).then(c=>c.put(e.request,cp));return r})));
    return;
  }
  e.respondWith(fetch(e.request).then(r=>{const cp=r.clone();if(r.ok)caches.open(CACHE).then(c=>c.put(e.request,cp));return r}).catch(()=>caches.match(e.request,{ignoreSearch:true})));
});
