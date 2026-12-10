'use strict';
const CACHE='moushiokuri-discord-shell-v3';
const ASSETS=['./','./index.html','./manifest.webmanifest','./apple-touch-icon.png'];
self.addEventListener('install',event=>{
 event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(ASSETS)).then(()=>self.skipWaiting()));
});
self.addEventListener('activate',event=>{
 event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(key=>key.startsWith('moushiokuri-discord-shell-')&&key!==CACHE).map(key=>caches.delete(key)))).then(()=>self.clients.claim()));
});
self.addEventListener('fetch',event=>{
 const url=new URL(event.request.url);
 if(event.request.method!=='GET'||url.origin!==self.location.origin||!ASSETS.some(path=>new URL(path,self.registration.scope).pathname===url.pathname))return;
 event.respondWith((async()=>{
  const cache=await caches.open(CACHE);
  try{
   const response=await fetch(event.request,{cache:'no-cache'});
   if(!response.ok)throw Error('読み込み失敗');
   await cache.put(event.request,response.clone()).catch(()=>{});
   if(event.request.mode==='navigate')await cache.put('./index.html',response.clone()).catch(()=>{});
   return response;
  }catch(error){
   const cached=event.request.mode==='navigate'?await cache.match('./index.html'):await cache.match(event.request);
   if(cached)return cached;
   throw error;
  }
 })());
});
