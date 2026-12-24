// Run after node pack.js. Isolated Chrome profile, loopback HTTP only.
const fs=require('node:fs'),os=require('node:os'),path=require('node:path'),http=require('node:http')
const {spawn}=require('node:child_process')
const {createHash}=require('node:crypto')
const chrome=process.env.CHROMIUM_PATH||'C:/Program Files/Google/Chrome/Application/chrome.exe'
const read=name=>fs.readFileSync(path.join('dist/pages',name),'utf8')
const shell=read('index.html'),worker=read('iz-sw.js')
const file=shell.match(/src="\.\/(iz-[a-f0-9]+\.js)"/)[1],code=read(file)
const integrity=data=>'sha384-'+createHash('sha384').update(data).digest('base64')
const next=code+'\nwindow.secondBuild=true;\n'
const updated=s=>s.replaceAll(file,'iz-next.js').replaceAll(integrity(code),integrity(next))
const counts={}
let stage='first'
async function exercise(){
  const must=(ok,msg)=>{if(!ok)throw Error(msg)}
  async function wait(fn,msg){
    for(let n=0;n<200;n++){
      if(fn())return
      await new Promise(r=>setTimeout(r,40))
    }
    throw Error(msg)
  }
  const frame=document.querySelector('iframe')
  const set=async name=>(await fetch('/stage/'+name)).json()
  const report={}
  const page=async (name,query='')=>{
    const t=performance.now()
    await new Promise(resolve=>{frame.onload=resolve;frame.src='/iz/'+query})
    const w=frame.contentWindow,d=w.document
    must(!d.querySelector('#izBoot')&&!d.querySelector('main')?.inert&&d.querySelector('#play')?.onclick,'menu '+name+' '+d.body?.innerText.slice(0,120))
    const res=w.performance.getEntriesByType('resource').find(e=>e.initiatorType==='script')
    report[name]={ms:Math.round(performance.now()-t),scriptBytes:res?.transferSize}
    must(d.querySelector('#poster').offsetWidth,'poster '+name)
    return w
  }
  // First visit with a failed script must leave an actionable loading screen.
  await set('error')
  await new Promise(resolve=>{frame.onload=resolve;frame.src='/iz/?fail'})
  must(frame.contentDocument.querySelector('#izBoot button')?.hidden===false,'retry after failed script')
  await set('first')
  const first=page('first','?v=test')
  await wait(()=>frame.contentDocument?.querySelector('#izBoot button')?.hidden&&frame.contentDocument?.querySelector('main')?.inert,'input blocked while loading')
  const w=await first
  await wait(()=>w.navigator.serviceWorker.controller,'worker did not activate')
  const counts=await set('repeat')
  must(counts.first.code===1,'duplicate first download '+JSON.stringify(counts))
  const repeat=await page('repeat','?v=again#oda=123456&ag=internet')
  must(repeat.document.getElementById('roomInput')?.value==='123456','invitation')
  const cached=await set('offline')
  must(!cached.repeat.code,'repeat downloaded bundle')
  const offline=await page('offline','?v=offline')
  offline.document.getElementById('solo').click()
  await wait(()=>offline.eval("mode==='run'"),'offline play')
  await set('update')
  const fresh=await page('update','?v=new')
  must(fresh.secondBuild,'stale code')
  const reg=await fresh.navigator.serviceWorker.getRegistration()
  await reg.update()
  for(let n=0;n<120;n++){
    if((await caches.keys()).some(k=>k.endsWith('iz-next.js'))&&(await caches.keys()).filter(k=>k.startsWith('iz-pages:')).length===1)break
    await new Promise(r=>setTimeout(r,50))
  }
  await set('offline')
  const newer=await page('offlineUpdated','index.html?check=2')
  must(newer.secondBuild,'new version offline')
  must((await caches.keys()).includes('other-game'),'removed unrelated cache')
  return report
}
const root=fs.mkdtempSync(path.join(os.tmpdir(),'iz-pages-'))
let browser,timer,finished=false
function finish(success,message){
 if(finished)return
 finished=true
 console.log(message,JSON.stringify(counts))
 process.exitCode=success?0:1
 clearTimeout(timer)
 browser?.kill()
 server.close()
 server.closeAllConnections()
}
const server=http.createServer((req,res)=>{
 const url=new URL(req.url,'http://localhost').pathname
 function send(body,type='text/html',status=200){
   res.writeHead(status,{'Content-Type':type+'; charset=utf-8','Cache-Control':url.startsWith('/iz/')&&status===200?'public,max-age=600':'no-store'})
   res.end(body)
 }
 if(url==='/')return send('<iframe width="390" height="760"></iframe><script>caches.open("other-game").then('+exercise.toString()+').then(data=>fetch("/pass",{method:"POST",body:JSON.stringify(data)})).catch(e=>fetch("/fail",{method:"POST",body:e.stack}))</script>')
 if(url.startsWith('/stage/')){
   stage=url.slice(7)
   counts[stage]??={code:0,html:0,worker:0}
   return send(JSON.stringify(counts),'application/json')
 }
 if(url==='/pass'||url==='/fail'){
   let body=''
   req.on('data',chunk=>body+=chunk)
   req.on('end',()=>{send('ok');finish(url==='/pass',url+' '+body)})
   return
 }
 if(!url.startsWith('/iz/'))return send('','text/plain',404)
 if(stage==='offline')return req.socket.destroy()
 if(url==='/iz/'||url==='/iz/index.html'){
   counts[stage].html++
   return send(stage==='update'?updated(shell):shell)
 }
 if(url==='/iz/iz-sw.js'){
   counts[stage].worker++
   return send(stage==='update'?updated(worker):worker,'text/javascript')
 }
 if(url==='/iz/'+file||url==='/iz/iz-next.js'){
   counts[stage].code++
   if(stage==='error')return send('','text/plain',503)
   return setTimeout(()=>send(url.endsWith('next.js')?next:code,'text/javascript'),220)
 }
 send('','text/plain',404)
})
server.listen(0,'127.0.0.1',()=>{
 timer=setTimeout(()=>finish(false,'timeout '+stage),40000)
 browser=spawn(chrome,['--headless','--no-first-run','--disable-extensions','--disable-background-networking','--user-data-dir='+root,'http://127.0.0.1:'+server.address().port+'/'],{stdio:'ignore',windowsHide:true})
 browser.once('error',e=>finish(false,e.message))
 browser.once('exit',()=>{
   finish(false,'Chrome exited early')
   try{fs.rmSync(root,{recursive:true,force:true,maxRetries:3})}catch{}
 })
})
