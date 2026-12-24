const {shell,bundle,integrity}={"shell":"<!doctype html><html lang=\"tr\"><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width,initial-scale=1\"><title>İZ • Neon Arena · v3.0.0-beta.4</title>\n<link rel=\"icon\" href=\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Crect width='32' height='32' rx='7' fill='%23171831'/%3E%3Cpath stroke='%2343faff' stroke-width='4' d='M0 21H15V11H22' fill='none'/%3E%3Cpath d='M20 5V17L30 11Z' fill='%23ccff5b'/%3E%3C/svg%3E\">\n\n\n\n\n\n\n<style>\n#izBoot{position:fixed;z-index:10000;inset:0;display:grid;place-content:center;justify-items:center;background:radial-gradient(ellipse at center,#171d3c,#080914 74%);color:white;font:14px system-ui;text-align:center}\n#izBoot svg{width:min(94vw,460px);height:auto;filter:drop-shadow(0 0 7px #49ffe368)}\n#izBoot path{stroke-dasharray:65 35;animation:izTrace 2.2s linear infinite}\n#izBoot b{font:italic 1000 64px Arial;color:#ccff5b;letter-spacing:-.09em;margin-right:13px}\n#izBoot strong{font:900 16px system-ui;letter-spacing:.16em}\n#izBoot p{margin:0 12px;color:#c9ceee}\n#izBoot button{background:#ccff5b;color:#111326;padding:10px 20px;border-radius:9px;font:bold 14px system-ui;cursor:pointer;margin-top:16px}\n@keyframes izTrace{to{stroke-dashoffset:-100}}\n@media(prefers-reduced-motion:reduce){#izBoot path{animation:none}}\n</style>\n<div id=\"izBoot\">\n <div><b>İZ</b><strong>// NEON ARENA</strong></div>\n <svg viewBox=\"0 0 460 85\" fill=\"none\" stroke-width=\"4\" stroke-linejoin=\"round\" aria-hidden=\"true\">\n  <path pathLength=\"100\" d=\"M12 26h112l32 32h84l30-30h178\" stroke=\"#42ffe1\"/>\n  <path pathLength=\"100\" d=\"M448 60H300l-40-40h-70l-40 40H12\" stroke=\"#ccff5b\"/>\n </svg>\n <p role=\"status\">Arena yükleniyor…</p>\n <button hidden type=\"button\" onclick=\"location.reload()\">Tekrar dene</button>\n <noscript>Oyunu açmak için JavaScript’i etkinleştir.</noscript>\n</div>\n<script>\n(()=>{\n const screen=document.getElementById('izBoot')\n const message=screen.querySelector('p')\n const again=screen.querySelector('button')\n const slow=setTimeout(()=>{\n   message.textContent='Yükleme sürüyor. Bağlantını kontrol edebilirsin.'\n   again.hidden=false\n },12000)\n function fail(){\n   clearTimeout(slow)\n   message.textContent='Oyun açılamadı. Bağlantını kontrol edip tekrar dene.'\n   again.hidden=false\n }\n window.addEventListener('load',()=>{\n   if(screen.isConnected)return fail()\n   if('serviceWorker' in navigator)\n     navigator.serviceWorker.register('./iz-sw.js',{scope:'./',updateViaCache:'none'}).catch(()=>{})\n },{once:true})\n window.addEventListener('iz-mounted',()=>{\n   clearTimeout(slow)\n   screen.remove()\n   document.querySelector('main').inert=false\n },{once:true})\n})()\n</script>\n\n<div hidden role=\"status\" id=\"roomNotice\"></div>\n<main inert><header><h1>İZ <small>// NEON ARENA</small> <span class=\"version\">v3.0.0-beta.4</span></h1><nav>\n<select id=\"count\"><option value=\"2\">2 kişi</option><option value=\"3\">3 kişi</option><option value=\"4\">4 kişi</option></select>\n<button id=\"games\">Oyun modu</button><button id=\"profile\">Profiller</button><button id=\"career\">Kariyer</button><button id=\"modes\">Ayarlar</button><button id=\"loadout\">Güçler</button><button id=\"maps\">Haritalar</button><button id=\"rank\">Liderlik</button><button id=\"online\">Online</button><button id=\"arenaOnline\">Arena</button><button id=\"full\" title=\"Tam ekran\">⛶</button></nav></header>\n<div id=\"scores\"></div>\n<section>\n <div id=\"poster\">\n  <svg class=\"scene\" aria-hidden=\"true\"></svg>\n  <div id=\"posterBar\"><span id=\"modeNumber\"></span><div><button id=\"prevMode\" aria-label=\"Önceki mod\">←</button> <button id=\"nextMode\" aria-label=\"Sonraki mod\">→</button></div></div>\n  <div id=\"caption\"><div id=\"modeTitle\"></div><p id=\"rule\"></p></div>\n </div>\n <canvas id=\"game\"></canvas>\n <div id=\"feed\" aria-live=\"polite\"></div>\n <aside><div id=\"panel\">\n  <div id=\"cup\" hidden>🏆</div><small id=\"stage\"></small><h2></h2><p id=\"hint\"></p>\n  <div id=\"identity\"><header><label for=\"nick\">Oyuncu adı</label><button type=\"button\" id=\"skinPicker\">Görünüm</button></header><div><span id=\"emblem\"></span><input id=\"nick\" maxlength=\"14\" autocomplete=\"off\" spellcheck=\"false\"></div></div>\n  <div id=\"bracket\" hidden></div><div id=\"result\" hidden></div>\n  <nav class=\"actions\">\n   <button id=\"switchGame\">Mod değiştir</button>\n   <button id=\"replay\" hidden>↶ Tekrar izle</button>\n   <button class=\"hot\" id=\"play\">Oyna ▸</button>\n   <button class=\"hot\" id=\"arenaBack\" hidden>Arenaya dön</button>\n   <button class=\"hot\" id=\"roomReturn\" hidden>Odaya dön</button>\n   <button id=\"solo\" hidden>Botlara karşı oyna</button>\n   <button id=\"details\" hidden>İstatistikler</button>\n  </nav>\n </div></aside>\n</section>\n<nav id=\"touchPad\" hidden aria-label=\"Dokunmatik kontroller\">\n <span id=\"swipeHint\">Yön için sahada kaydır</span>\n <span id=\"touchGoal\"></span>\n <button id=\"jumpTouch\">Atla</button>\n <button id=\"slotOne\">Güç 1</button>\n <button id=\"slotTwo\">Güç 2</button>\n <button id=\"pauseTouch\">Mola</button>\n <button id=\"guestRoom\" hidden>Oda</button>\n</nav>\n<footer><span id=\"clock\"></span><span id=\"msg\"></span><span id=\"fps\"></span><nav><button id=\"controls\">Tuşlar</button><button id=\"help\">Nasıl oynanır?</button><button id=\"reset\">↻ Yeni maç</button></nav></footer></main>\n<dialog><header><h3></h3><button id=\"close\">Kapat</button></header><div id=\"body\"></div></dialog>\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n<script src=\"./iz-e640ce111c69237e2160.js\" integrity=\"sha384-5kDOERxpI34hYFSTCuW7Ij/+XnTqr6skQMEC1OYbAT9y4GQ8dlkqRBfTGBRYK39V\"></script>\n</html>\n","bundle":"iz-e640ce111c69237e2160.js","integrity":"sha384-5kDOERxpI34hYFSTCuW7Ij/+XnTqr6skQMEC1OYbAT9y4GQ8dlkqRBfTGBRYK39V"}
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
