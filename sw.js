'use strict';
const PREFIX='navidad-2026-shell-', CACHE=PREFIX+'v10';
const FILES=['./','./index.html','./styles.css?v=10','./data.js?v=10','./places.js?v=10','./app.js?v=10','./pwa.js?v=10','./forecast.js?v=10','./icon.svg','./manifest.webmanifest','./icons/icon-192.png','./icons/icon-512.png','./icons/icon-maskable-512.png','./icons/apple-touch-icon.png','./assets/strasbourg.webp','./assets/PHOTO-CREDIT.txt'];
const SCOPE=new URL(self.registration.scope);
self.addEventListener('install',event=>event.waitUntil(
  caches.open(CACHE).then(cache=>cache.addAll(FILES)).then(()=>self.skipWaiting())
));
self.addEventListener('activate',event=>event.waitUntil(
  caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith(PREFIX)&&k!==CACHE).map(k=>caches.delete(k))))
    .then(()=>self.clients.claim())
));
async function navigation(request){
  const cache=await caches.open(CACHE),controller=new AbortController();
  const timer=setTimeout(()=>controller.abort(),3500);
  try{
    const response=await fetch(request,{cache:'no-cache',signal:controller.signal});
    if(response.ok)return response;
    throw Error('Navigation unavailable');
  }catch{
    return await cache.match('./index.html')||new Response('Abre la guía con conexión una vez para descargarla.',{status:503,headers:{'Content-Type':'text/plain; charset=utf-8'}});
  }finally{clearTimeout(timer);}
}
async function localResource(request){
  const cache=await caches.open(CACHE);
  const hit=await cache.match(request);
  if(hit)return hit;
  // Fetch new versions before falling back to an older query string offline.
  try{
    const response=await fetch(request);
    if(!response.ok)throw Error('Resource unavailable');
    if(FILES.some(file=>new URL(file,SCOPE).pathname===new URL(request.url).pathname)){
      await cache.put(request,response.clone());
    }
    return response;
  }catch{return await cache.match(request,{ignoreSearch:true})||Response.error();}
}
self.addEventListener('fetch',event=>{
  const url=new URL(event.request.url);
  if(event.request.method!=='GET'||url.origin!==SCOPE.origin||!url.pathname.startsWith(SCOPE.pathname))return;
  event.respondWith(event.request.mode==='navigate'?navigation(event.request):localResource(event.request));
});
self.addEventListener('message',event=>{
  if(event.data?.type!=='PREPARE_OFFLINE'||!event.ports?.[0])return;
  event.waitUntil((async()=>{
    try{
      const cache=await caches.open(CACHE);
      const missing=[];
      for(const file of FILES)if(!await cache.match(file))missing.push(file);
      if(missing.length)await cache.addAll(missing);
      const ready=(await Promise.all(FILES.map(file=>cache.match(file)))).every(Boolean);
      event.ports[0].postMessage({ready,version:10,files:FILES.length});
    }catch{event.ports[0].postMessage({ready:false,version:10});}
  })());
});
