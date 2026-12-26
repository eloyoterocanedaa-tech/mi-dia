/* Mi día: la página se pide primero a la red (saltándose la caché de 10 min de GitHub Pages);
   sin conexión se usa la copia guardada. Iconos y letras salen de la copia y se refrescan por detrás. */
const C='mi-dia-v3';
const PAGE='index.html';
const FILES=[PAGE,'manifest.webmanifest','logo-180.png','logo-192.png','logo-512.png'];
self.addEventListener('install',e=>e.waitUntil(
  caches.open(C).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(
  caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('mi-dia-')&&k!==C).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
const keep=(key,res)=>{if(res.ok||res.type==='opaque'){const copy=res.clone();caches.open(C).then(c=>c.put(key,copy))}return res};
self.addEventListener('fetch',e=>{
  const req=e.request,url=new URL(req.url);
  if(req.method!=='GET')return;
  /* El juego de juego/ lleva su propia copia: no debe pisar la página guardada del calendario */
  if(url.pathname.startsWith(new URL('juego/',self.registration.scope).pathname))return;
  if(req.mode==='navigate'){
    /* Con mala cobertura, a los 4 s se abre la copia guardada */
    const net=fetch(req.url,{cache:'no-cache'}).then(r=>{if(!r.ok)throw r;return/html/.test(r.headers.get('content-type'))?keep(PAGE,r):r});
    const saved=()=>caches.match(PAGE);
    e.respondWith(Promise.race([net,new Promise((_,no)=>setTimeout(no,4000))]).catch(()=>saved().then(c=>c||net)));
    e.waitUntil(net.catch(()=>{}));
    return;
  }
  const font=/^fonts\.(googleapis|gstatic)\.com$/.test(url.hostname);
  if(url.origin!==location.origin&&!font)return;
  const fresh=fetch(req).then(r=>keep(req,r));
  e.respondWith(caches.match(req).then(c=>c||fresh));
  e.waitUntil(fresh.catch(()=>{}));
});
