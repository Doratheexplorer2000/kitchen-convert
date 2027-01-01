const CACHE='kitchen-convert-v1-release-3';
const ASSETS=['./','./index.html','./manifest.json','./icon-192.png','./icon-512.png'];
const scopedURL=path=>new URL(path,self.registration.scope);
function freshURL(url){const u=new URL(url);u.searchParams.set('_kc',CACHE);return u.href;}
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const cache=await caches.open(CACHE);
 await Promise.all(ASSETS.map(async path=>{
  const url=scopedURL(path).href;
  const response=await fetch(freshURL(url),{cache:'no-store',credentials:'same-origin'});
  if(!response.ok)throw Error('Unable to cache '+path);
  await cache.put(url,response);
 }));
 await self.skipWaiting();
})()));
self.addEventListener('activate',event=>event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('kitchen-convert-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',event=>{
 const request=event.request,url=new URL(request.url);
 if(request.method!=='GET'||url.origin!==self.location.origin||!url.href.startsWith(self.registration.scope))return;
 const navigation=request.mode==='navigate';
 event.respondWith((async()=>{
  try{
   const response=navigation
    ?await fetch(freshURL(url.href),{cache:'no-store',credentials:'same-origin'})
    :await fetch(request,{cache:'no-cache'});
   if(response.ok){const cache=await caches.open(CACHE);await cache.put(navigation?scopedURL('./index.html').href:request,response.clone()).catch(()=>{});}
   return response;
  }catch(e){const cache=await caches.open(CACHE);return (await cache.match(request))||(navigation?await cache.match(scopedURL('./index.html').href):null)||Response.error();}
 })());
});
