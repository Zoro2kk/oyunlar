// Deterministic comparison of the displayed local ship, not opponent interpolation.
// 60 s, 60 Hz display, 30 snapshots/s. Both directions have the same base delay.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
const load=source=>vm.runInNewContext(source+'\n;createGuestMotion')
const current=load(fs.readFileSync('netplay.js','utf8'))
const original=load(fs.readFileSync('tests/fixtures/motion-beta4.js','utf8'))
const dx=[1,0,-1,0],dy=[0,1,0,-1],period=95
const clamp=v=>Math.max(0,Math.min(1,v))
function position(p,t,d=p.q[0]??p.d){
  const f=clamp(1-(p.next-t)/period)
  return {x:p.x+dx[d]*f,y:p.y+dy[d]*f,d}
}
function simulation(delay,seed,turns){
  function random(){return (seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296}
  const lag=()=>delay+60*random()-30
  const dropped=new Set()
  while(dropped.size<36)dropped.add(1+Math.floor(random()*1799))
  const inputs=[],packets=[],truth=[]
  for(let now=1120,i=0;turns&&now<59500;now+=1580,i++){
    inputs.push({now,at:now+lag(),d:[1,2,3,0][i%4]})
  }
  const p={i:1,x:44,y:18,d:0,q:[],period,next:period,turnAck:0,live:true}
  let n=0,k=0,last=0
  for(let t=0;t<=60000;t+=5){
    while(inputs[k]?.at<=t){
      const d=inputs[k++].d
      if(d%2!==(p.q.at(-1)??p.d)%2&&p.q.length<2)p.q.push(d)
      p.turnAck++
    }
    if(p.next===t){
      p.d=p.q.shift()??p.d
      p.x+=dx[p.d];p.y+=dy[p.d];p.next+=period
    }
    if(turns)assert(p.x>3&&p.x<92&&p.y>3&&p.y<52)
    truth.push(position(p,t))
    if(n<1800&&Math.round(n*1000/30/5)*5===t){
      const at=t+lag()
      if(dropped.has(n++))continue
      // Ordered arrival: late messages can release a batch at the same instant.
      last=Math.max(at,last)
      const actor=Object.freeze({...p,q:Object.freeze([...p.q])})
      packets.push({at:last,state:Object.freeze({serial:1,t,p:Object.freeze([null,actor].map(a=>a||{i:0,live:false,x:0,y:0}))})})
    }
  }
  assert.equal(packets.length,1764)
  // Ping samples have their own jitter. Never pass the true one-way delay
  // or the instantaneous delivery time of a given packet to the predictor.
  const probes=[]
  for(let now=0;now<60000;now+=3500)probes.push(Math.round(lag()+lag()))
  for(const packet of packets)packet.ping=probes[Math.floor(packet.at/3500)]
  return {inputs,packets,truth}
}
function run(factory,{inputs,packets,truth}){
  const m=factory()
  let state,last,n=0,k=0,stops=0,back=0,jumps=0,frames=0,error=0,peak=0
  for(let i=0;i<3600;i++){
    const now=i*1000/60
    while(packets[n]?.at<=now||inputs[k]?.now<=now){
      if((packets[n]?.at??Infinity)<=(inputs[k]?.now??Infinity)){
        const packet=packets[n++]
        state=packet.state
        m.push(state,'run',packet.at,packet.ping)
      }else{
        const a=inputs[k++]
        m.turn(state.p[1],a.d,a.now)
      }
    }
    if(!state)continue
    const f=m.sample(state.p[1],state,true,now)
    const pos=f.x==null?position(f.p,f.t,f.d):{x:f.x,y:f.y,d:f.d??f.p.d}
    if(i>=60){
      const x=pos.x-last.x,y=pos.y-last.y,v=Math.hypot(x,y)
      if(v<.01)stops++
      const forward=x*dx[last.d]+y*dy[last.d]
      if(forward<-.01)back++
      if(forward<=-.25)jumps++
      peak=Math.max(peak,v)
      const ref=truth[Math.floor(now/5)]
      error+=Math.hypot(ref.x-pos.x,ref.y-pos.y)
      frames++
    }
    last=pos
  }
  return {stops,back,jumps,frames,error,peak}
}
console.log('path, delay, frames, [stops, reverse frames, jumps >=0.25, mean error, max step]')
for(const turns of [false,true])for(const delay of [50,120,200]){
  const totals=[original,current].map(()=>({frames:0,stops:0,back:0,jumps:0,error:0,peak:0}))
  for(const seed of [17,37,91,113,229]){
    const trace=simulation(delay,seed,turns)
    for(const [j,factory] of [original,current].entries()){
      const a=run(factory,trace)
      for(const key of Object.keys(a))totals[j][key]=key==='peak'?Math.max(totals[j][key],a[key]):totals[j][key]+a[key]
    }
  }
  const [a,b]=totals
  const brief=x=>[x.stops,x.back,x.jumps,+(x.error/x.frames).toFixed(3),+x.peak.toFixed(3)]
  console.log(turns?'turns':'straight',delay,a.frames,brief(a),'->',brief(b))
  if(!process.argv.includes('--report')){
    assert(b.stops<a.stops&&b.back<=a.back&&b.error<a.error,'regression at '+delay)
    if(turns)assert(b.jumps<a.jumps&&b.back<a.back,'turn correction at '+delay)
    assert(b.peak<0.5,'large visual jump')
  }
}
