// pack.js supplies a matching shell, bundle URL and integrity value.
// Only this game's document and immutable code belong in its offline cache.
const root=self.registration.scope
const file=new URL(bundle,root).href
const prefix='iz-pages:'+root+':'
const key=prefix+bundle
self.addEventListener('install',event=>event.waitUntil((async()=>{
  // Registration follows script load. Reuse the HTTP cache on first install.
  const response=await fetch(file,{cache:'force-cache',integrity,credentials:'same-origin'})
  if(!response.ok||response.redirected)throw Error('İZ paketi alınamadı')
  const cache=await caches.open(key)
  await cache.put(file,response)
  await cache.put(root,new Response(shell,{headers:{'Content-Type':'text/html; charset=utf-8'}}))
  await self.skipWaiting()
})()))
self.addEventListener('activate',event=>event.waitUntil((async()=>{
  for(const name of await caches.keys())
    if(name.startsWith(prefix)&&name!==key)await caches.delete(name)
  await self.clients.claim()
})()))
async function navigation(request){
  // Check for a new release on every visit, never reload an ongoing game.
  const controller=new AbortController()
  const timer=setTimeout(()=>controller.abort(),2000)
  try{
    const response=await fetch(request,{cache:'no-cache',signal:controller.signal})
    if(response.ok||response.status<500)return response
    return await caches.match(root,{cacheName:key}).catch(()=>null)||response
  }catch(error){
    const saved=await caches.match(root,{cacheName:key}).catch(()=>null)
    if(saved)return saved
    throw error
  }finally{clearTimeout(timer)}
}
self.addEventListener('fetch',event=>{
  const req=event.request
  if(req.method!=='GET')return
  if(req.url===file){
    event.respondWith(caches.match(file,{cacheName:key}).catch(()=>null).then(hit=>hit||fetch(req)))
    return
  }
  const url=new URL(req.url)
  if(req.mode==='navigate'&&(url.origin+url.pathname===root||url.origin+url.pathname===root+'index.html'))
    event.respondWith(navigation(req))
})
