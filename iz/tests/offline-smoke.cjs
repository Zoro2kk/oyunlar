// Run after node pack.js. Uses a disposable Chrome profile and only the local build.
const fs=require('node:fs'),path=require('node:path'),os=require('node:os')
const {pathToFileURL}=require('node:url')
const {spawnSync}=require('node:child_process')
const chrome=process.env.CHROMIUM_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe'
const root=fs.mkdtempSync(path.join(os.tmpdir(),'iz-smoke-'))
const html=fs.readFileSync('dist/iz-'+require('../package.json').version+'.html','utf8')
const bench=fs.readFileSync('tests/bot-benchmark.js','utf8').split('page.evaluate(() => {')[1].split('return pairs')[0]
function smoke(){
 const verify=(ok,name)=>{if(!ok)throw Error(name)}
 const report={}
 let seed=117
 Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 Object.assign(O,{countdown:false,sound:false,music:false,fx:false,power:true,inventory:true})
 verify(Object.keys(games).length===10&&!games.bomb&&!games.infection,'mode list')
 verify(by('poster').offsetWidth>0&&by('play').offsetWidth>0,'lobby')
 const artSeed=seed,originalCount=by('count').value,covers=new Set()
 for(const game of Object.keys(games)){
   const poster=by('poster'),art=poster.querySelector('.scene')
   verify(O.game===game&&poster.dataset.game===game&&art.querySelectorAll('path').length>4,'cover '+game)
   covers.add(art.outerHTML)
   render()
   verify(art===poster.querySelector('.scene'),'unnecessary cover rebuild')
   by('nextMode').click()
 }
 verify(covers.size===10&&O.game==='classic','distinct covers')
 by('count').value=originalCount
 seed=artSeed
 reset()
 by('skinPicker').click()
 verify(dialog.open&&by('skinPreview')&&document.querySelectorAll('#crContent [data-kind]').length===12,'skin chooser')
 for(const kind of ['ship','trail']){
   const choice=id=>document.querySelector('[data-kind="'+kind+'"][data-id="'+id+'"]')
   verify(choice(5).disabled&&!choice(4).disabled,'skin levels')
   choice(4).click()
   verify(career29.equipped()[kind]===4&&G.p[0][kind]===4,'equip '+kind)
   choice(0).click()
 }
 dialog.close()
 report.covers=covers.size
 by('nick').value='Ada'
 by('nick').dispatchEvent(new Event('change'))
 verify(G.p[0].name==='Ada'&&profiles[0].name==='Ada','nickname')
 by('nextMode').click()
 verify(O.game==='king'&&by('modeTitle').textContent==='Kral','carousel')
 G.t=60000
 verify(objectives.tick()===null,'empty crown')
 G.obj.holder=0
 G.t=90000
 objectives.tick()
 G.obj.holder=1
 G.t=100000
 objectives.tick()
 G.obj.holder=0
 G.t=129995
 verify(objectives.tick()===null,'crown before threshold')
 G.t=130000
 verify(objectives.tick()?.[0]===0&&G.obj.held[0]===60000,'cumulative crown')
 by('nextMode').click()
 const old=G.obj.points.slice()
 const numbers=()=>{
   const ctx=document.createElement('canvas').getContext('2d'),shown=[]
   ctx.fillText=n=>shown.push(n)
   objectives.paint(G,ctx)
   return shown.join()
 }
 verify(numbers()==='1','first gate')
 Object.assign(G.p[0],old[0])
 objectives.tick()
 verify(numbers()==='1,2','split-screen gates')
 guest=1
 verify(numbers()==='1','guest gate')
 guest=null
 Object.assign(G.p[1],{x:old[0].x+1,y:old[0].y})
 objectives.tick()
 verify(numbers()==='2'&&G.obj.progress.join()==='1,1'&&old.every((p,i)=>G.obj.points[i]===p),'race')
 reset()
 verify(JSON.stringify(G.obj.points)!==JSON.stringify(old),'new course')
 by('nextMode').click()
 verify(O.game==='territory','territory')
 mode='run'
 G.trail={}
 Object.assign(G.p[0],{x:10,y:10,d:0,next:5})
 Object.assign(G.p[1],{x:20,y:20,next:95})
 G.p.forEach(p=>mark(p))
 territory.start()
 const victim=G.p[1]
 for(const d of [0,1,2,3])for(let step=0;step<4;step++){
   victim.x+=dx[d]
   victim.y+=dy[d]
   mark(victim)
   territory.tick()
 }
 const before=territory.snapshot(G)
 verify(before.counts.join()==='0,9','territory loop')
 G.trail[key(11,10)]=[1,0,-1]
 update()
 verify(G.p[0].live&&G.p[0].kills===1&&G.p[0].x===11&&!G.p[1].live&&G.p[1].returnAt===1205,'tail cut')
 verify(G.obj.counts.join()==='9,0'&&G.obj.spans.every(row=>row[3]===0)&&before.counts.join()==='0,9','territory transfer')
 for(const game of ['bomb','infection']){
   O.game=game
   reset()
   verify(O.game==='classic','old save')
 }
 report.rules='OK'
 const originalOptions=O,initialSeed=seed
 O={...O,game:'classic',power:false,inventory:false,jump:true}
 reset()
 by('modes').click()
 verify(!by('obotJump').checked&&by('ojump').checked,'default bot jump setting')
 by('ojump').click()
 by('obotJump').click()
 verify(by('ojump').checked,'bot jump enables jumping')
 by('ojump').click()
 verify(!by('obotJump').checked,'global switch clears bot jump')
 dialog.close()
 function trailCase({level=1,bot=true,own=false,gate=false,turn=false,shield=false,ghost=0,cd=0,manual=false}={}){
   reset()
   mode='run'
   Object.assign(G,{t:90,ready:0,trail:{},items:[],gates:gate?[[21,20],[45,25]]:[],
     blocks:turn?[]:[{x:20,y:19,w:1,h:1},{x:20,y:21,w:1,h:1}]})
   const [owner,mover]=G.p
   Object.assign(owner,{x:24,y:20,next:500,bot:false})
   Object.assign(mover,{x:20,y:20,d:0,next:95,bot,level,cd,ghost,shield})
   G.p.forEach(p=>mark(p))
   G.trail[key(21,20)]=[own?1:0,0,-1]
   if(manual)steer(mover,4)
   update()
   return mover
 }
 for(let level=0;level<4;level++){
   const bot=trailCase({level})
   verify(!bot.live&&G.p[0].kills===1&&!bot.jumps&&G.deaths[0].killer===0,'bot vs trail level '+level+' x='+bot.x+' jumps='+bot.jumps)
   const free=trailCase({level,turn:true})
   verify(free.live&&free.x===20&&free.y!==20,'avoid trail '+level)
 }
 for(const bot of [false,true])verify(!trailCase({bot,gate:true}).live&&G.p[0].kills===1,'portal entrance trail')
 verify(trailCase({bot:false,manual:true}).jumps===1,'manual jump')
 verify(trailCase({own:true}).jumps===1,'own trail jump')
 verify(trailCase({shield:true}).live&&!G.p[1].shield&&G.p[1].x===21&&G.p[1].pass[1]==='Kalkan','shield consumed')
 verify(trailCase({ghost:200}).live&&G.trail[key(21,20)][0]===0&&G.p[1].pass[1]==='Hayalet','ghost pass')
 verify(!trailCase({ghost:95}).live,'expired ghost')
 O.botJump=true
 verify(trailCase().jumps===1&&G.p[1].cd===15095&&G.p[1].pass[1]==='Atladı','optional bot jump')
 verify(!trailCase({cd:100}).live,'cooldown')
 O.jump=false
 verify(!trailCase().live,'global jump switch')
 report.trails='OK'
 O=originalOptions
 seed=initialSeed
 O.game='king'
 reset()
 mode='run'
 G.blocks=[{x:0,y:0,w:cols,h:rows}]
 for(let i=0;i<1100&&mode==='run';i++)update()
 verify(mode==='round'&&!G.winners.length&&score.every(n=>!n),'blocked king draw')
 let cases=0,peak=0,syncChecks=0
 const sync=createSnapshotEncoder()
 let copy
 for(const game of Object.keys(games))for(const map of [0,1,2,3,4,5]){
   Object.assign(O,{game,map})
   by('count').value=4
   reset()
   mode='run'
   G.p.forEach(p=>Object.assign(p,{bot:true,level:p.i}))
   for(let i=0;i<1000&&mode==='run';i++){
     update()
     if(i%20===0||mode!=='run'){
       const frame=sync({G,score,O,mode,count})
       copy=unpackSnapshot(JSON.parse(frame.forLink(copy?.sequence)),copy)
       for(const k of new Set([...Object.keys(G),...Object.keys(copy.G)]))
         verify(JSON.stringify(G[k])===JSON.stringify(copy.G[k]),game+' map '+map+' field '+k+' at '+i)
       verify(copy.mode===mode&&copy.count===count&&JSON.stringify(copy.score)===JSON.stringify(score)&&
         JSON.stringify(copy.O)===JSON.stringify(O),game+' room metadata')
       syncChecks++
     }
   }
   render()
   verify(G.t>0&&G.p.every(p=>Number.isFinite(p.x+p.y)),game+map)
   peak=Math.max(peak,new Blob([JSON.stringify({G,score,O,mode,count})]).size)
   cases++
 }
 Object.assign(report,{cases,peak,syncChecks})
 // Same 30 seconds of simulation, at 20 full snapshots/s vs 30 delta updates/s.
 const encoder=createSnapshotEncoder(),utf8=new TextEncoder()
 const traffic={oldBytes:0,newBytes:0,updates:0}
 let prev
 const savedSeed=seed
 Object.assign(O,{game:'zone',map:1})
 by('count').value=4
 reset()
 mode='run'
 G.p.forEach(p=>Object.assign(p,{bot:true,level:2}))
 for(let n=0;n<6000;n++){
   const state={G,score,O,mode,count}
   if(n%10===0)traffic.oldBytes+=utf8.encode(JSON.stringify(state)).length
   if([0,7,14].includes(n%20)){
     const frame=encoder(state)
     const packet=frame.forLink(prev?.sequence)
     traffic.newBytes+=utf8.encode(packet).length
     traffic.updates++
     prev=unpackSnapshot(JSON.parse(packet),prev)
     for(const field of Object.keys(G))
       verify(JSON.stringify(prev.G[field])===JSON.stringify(G[field]),'network field '+field)
     verify(JSON.stringify(prev.score)===JSON.stringify(score)&&JSON.stringify(prev.O)===JSON.stringify(O),'network settings')
   }
   update()
 }
 verify(traffic.newBytes<traffic.oldBytes&&traffic.updates===900,'snapshot compression')
 verify(traffic.newBytes<900000,'compact peer packets below half the beta.4 baseline')
 report.traffic=traffic
 seed=savedSeed
 Object.assign(O,{game:'classic',map:0})
 by('count').value=2
 reset()
 mode='run'
 render()
 report.viewport=[innerWidth,innerHeight,document.documentElement.scrollWidth,canvas.offsetWidth]
 const p=G.p[0]
 verify(by('touchPad').hidden,'desktop')
 Object.defineProperty(navigator,'maxTouchPoints',{value:5,configurable:true})
 render()
 verify(!by('touchPad').hidden,'touch')
 report.touch=getComputedStyle(canvas).touchAction
 verify(report.touch==='none','swipe surface')
 const bounds=by('touchPad').getBoundingClientRect()
 report.pad=[bounds.right,bounds.bottom]
 verify(bounds.right<=innerWidth && bounds.bottom<=innerHeight,'pad fits '+JSON.stringify(report))
 const pointer=(type,x,y,target=canvas,id=1)=>target.dispatchEvent(new PointerEvent(type,{pointerType:'touch',pointerId:id,clientX:x,clientY:y}))
 p.d=0
 pointer('pointerdown',50,50)
 pointer('pointermove',50,10)
 pointer('pointermove',95,10)
 pointer('pointerup',95,10)
 verify(p.q.length===1&&p.q.pop()===3,'swipe')
 pointer('pointerdown',0,0)
 pointer('pointercancel',0,0)
 pointer('pointerup',0,60)
 verify(!p.q.length,'cancel')
 G.ready=1000
 pointer('pointerdown',0,0)
 G.ready=0
 pointer('pointerup',0,60)
 verify(!p.q.length,'countdown')
 p.inventory=[2,0]
 render()
 pointer('pointerdown',0,0)
 pointer('pointerdown',0,0,by('slotOne'),2)
 pointer('pointerup',0,60)
 verify(p.shield&&p.q.pop()===1&&p.inventory[0]===null,'power and turn')
 p.emp=100
 render()
 verify(by('slotTwo').disabled&&by('jumpTouch').disabled,'EMP')
 p.emp=0
 O.singleSlot=true
 p.inventory=[0]
 render()
 by('jumpTouch').click()
 verify(p.turbo>0&&by('slotTwo').hidden,'single slot')
 O.singleSlot=false
 const sent=[]
 guest=1
 channel={readyState:'open',send:v=>sent.push(v)}
 render()
 pointer('pointerdown',0,0)
 pointer('pointerup',60,0)
 verify(sent.join()==='0'&&by('pauseTouch').hidden,'guest')
 verify(!by('guestRoom').hidden&&by('guestRoom').offsetWidth>=44,'guest room button')
 by('guestRoom').click()
 verify(dialog.open&&by('leave'),'guest exit')
 dialog.close()
 O.game='territory'
 territory.start()
 render()
 verify(by('touchGoal').textContent.includes('kare')&&by('touchGoal').textContent.includes('60'),'touch objective')
 O.game='classic'
 guest=null
 channel=null
 reset()
 const saved=JSON.stringify(profiles)
 by('solo').click()
 verify(mode==='run'&&G.p[1].bot&&!G.p[0].bot,'solo')
 setup()
 verify(G.p[1].bot,'second round')
 mode='end'
 play()
 verify(mode==='run'&&G.p[1].bot,'solo rematch')
 reset()
 verify(!G.p[1].bot&&saved===JSON.stringify(profiles),'profiles')
 profiles[1].bot=true
 peers[1]={}
 by('profile').click()
 by('ok').click()
 verify(profiles[1].bot&&!G.p[1].bot,'guest profile')
 delete peers[1]
 profiles[1].bot=false
 reset()
 delete navigator.maxTouchPoints
 mode='run'
 render()
 G.p[0].d=0
 sendAction(0,3)
 verify(G.p[0].q.pop()===3,'keyboard path')
 // Replay two seconds of drawing with four full-length trails and no network.
 const beforePerf=O
 O={...O,game:'classic',map:0,inventory:false,power:false,lite:false}
 by('count').value=4
 reset()
 mode='run'
 G.trail={}
 G.ready=0
 guest=1
 const strokes=g.stroke,rotate=c.rotate
 let calls=0,angles=[],sentTurns=0
 g.stroke=function(){calls++;return strokes.call(this)}
 c.rotate=function(a){angles.push(a);return rotate.call(this,a)}
 for(const p of G.p){
   Object.assign(p,{d:0,pattern:0,glow:8,next:95,q:[],live:true,bot:false})
   for(let j=0;j<300;j++){
     const k=key(5+j%100,5+p.i*10+Math.floor(j/100))
     G.trail[k]=[p.i,0,j%100?k-1:-1]
   }
 }
 channel={readyState:'open',send:()=>sentTurns++}
 G.t=45
 guestMotion.push(G,mode,performance.now())
 sendAction(0,1)
 paint(G,c,mode)
 const predicted=angles[1]===Math.PI/2
 verify(sentTurns===1&&!G.p[1].q.length&&G.p[1].d===0,'preview is render only')
 guestMotion.clear()
 {
   const seat=G.p[1],before=JSON.stringify(G),translate=c.translate
   const expected=Math.min(canvas.width-5,(seat.x+3+45/95)*10+5)
   let rendered=false
   c.translate=function(x,y){
     if(Math.abs(x-expected)<.01&&Math.abs(y-(seat.y*10+5))<.01)rendered=true
     return translate.call(this,x,y)
   }
   guestMotion.push(G,mode,performance.now()-250,100)
   paint(G,c,mode)
   c.translate=translate
   verify(rendered&&JSON.stringify(G)===before,'predicted ship reaches canvas without simulation writes')
   report.projected=rendered
 }
 guestMotion.clear()
 calls=0
 cache=''
 const start=performance.now()
 for(let j=0;j<120;j++){
   G.t=Math.floor(j*1000/60)
   for(const p of G.p)p.next=95*(1+Math.floor(G.t/95))
   render()
 }
 report.draw={calls,ms:Math.round(performance.now()-start),predicted}
 verify(calls<1000&&predicted,'batched strokes and immediate turn preview')
 g.stroke=strokes
 c.rotate=rotate
 guest=channel=null
 O=beforePerf
 by('count').value=2
 reset()
 Object.assign(O,{inventory:false})
 return report
}
try{
 const test=path.join(root,'test.html')
 const script=`try{const result=(${smoke})();if(innerWidth===390){
 result.bots=(()=>{${bench}return pairs})()
 }parent.document.body.textContent='RESULT'+JSON.stringify(result)+'ENDRESULT'}
 catch(err){parent.document.body.textContent='RESULT'+JSON.stringify({error:err.stack})+'ENDRESULT'}`
 const src=html.replace('</html>',()=>'<script>'+script+'</script></html>').replaceAll('&','&amp;').replaceAll('"','&quot;')
 for(const size of ['390,844','844,390']){
   const [w,h]=size.split(',')
   fs.writeFileSync(test,'<!doctype html><meta charset="utf-8"><body><script>localStorage.clear()</script><iframe width="'+w+'" height="'+h+'" srcdoc="'+src+'"></iframe>')
   const out=spawnSync(chrome,['--headless','--no-first-run','--disable-background-networking','--disable-extensions','--user-data-dir='+path.join(root,'profile'),'--window-size='+size,'--dump-dom',pathToFileURL(test).href+(size.startsWith('390')?'#bench':'')],{windowsHide:true,encoding:'utf8',timeout:120000,maxBuffer:2000000})
   const data=out.stdout?.match(/RESULT(\{.*?\})ENDRESULT/)
   if(!data)throw out.error||Error('Chrome failed '+out.status)
   const result=JSON.parse(data[1])
   console.log(result)
   if(result.error||result.bots?.some(row=>row.higher<=row.lower))process.exitCode=1
 }
}finally{
 if(path.dirname(root)===os.tmpdir()&&path.basename(root).startsWith('iz-smoke-'))
   fs.rmSync(root,{recursive:true,force:true,maxRetries:5})
}
