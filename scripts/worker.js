const prefix='bike4city-bikefit-'
const name=prefix+version

self.addEventListener('install',event=>{
 event.waitUntil((async()=>{
  const cache=await caches.open(name)
  // Una versione può essere attivata solo se ogni file corrisponde alla build.
  const requests=Object.entries(assets).map(([path,integrity])=>
   new Request(path,{integrity,cache:'no-cache',credentials:'same-origin'}))
  try{await cache.addAll(requests)}
  catch(error){await caches.delete(name);throw error}
 })())
})

self.addEventListener('activate',event=>{
 event.waitUntil((async()=>{
  for(const key of await caches.keys()){
   if(key.startsWith(prefix)&&key!==name) await caches.delete(key)
  }
  await self.clients.claim()
 })())
})

self.addEventListener('message',event=>{
 if(event.data==='apply'){
  event.waitUntil((async()=>{
   const pages=await self.clients.matchAll({type:'window',includeUncontrolled:true})
   if(pages.some(page=>page.id!==event.source.id)){
    event.source.postMessage('other-pages')
    return
   }
   await self.skipWaiting()
  })())
 }
})

self.addEventListener('fetch',event=>{
 const req=event.request
 const url=new URL(req.url)
 if(req.method!=='GET'||url.origin!==self.location.origin||req.headers.has('range')) return
 const path=url.pathname==='/'?'/index.html':url.pathname
 if(!Object.hasOwn(assets,path)) return
 event.respondWith((async()=>{
  const cache=await caches.open(name)
  const hit=await cache.match(path)
  if(hit) return hit
  const response=await fetch(path,{integrity:assets[path]})
  if(response.ok) await cache.put(path,response.clone())
  return response
 })())
})
