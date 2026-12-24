// Deterministic render-clock and ordered stream checks. No external services.
const assert=require('node:assert/strict')
const fs=require('node:fs')
const vm=require('node:vm')
const {createSnapshotEncoder,unpackSnapshot,createGuestMotion}=vm.runInThisContext(
  fs.readFileSync('netplay.js','utf8')+'\n;({createSnapshotEncoder,unpackSnapshot,createGuestMotion})'
)
const sample=(t,x=Math.floor(t/95),y=0,d=0)=>({
  serial:1,t,ready:0,deaths:[],p:[{i:0,x,y,d,live:true,next:95*(1+Math.floor(t/95)),period:95}]
})
function motionTest(gaps){
  const m=createGuestMotion()
  let index=0,next=0,state,old=-1,last=-1,stale=0,smoothed=0,maxDelay=0
  for(let i=0;i<600;i++){
    const now=i*1000/60
    while(now>=next){
      state=sample(next)
      m.push(state,'run',next)
      next+=gaps[index++%gaps.length]
    }
    const packet=JSON.stringify(state)
    const own=m.sample(state.p[0],state,true,now)
    const frame=m.sample(state.p[0],state,false,now)
    const t=frame?.t??state.t
    assert(t<=state.t&&t>=last)
    assert(Number.isFinite(own.x)&&Number.isFinite(own.y)&&own.t<=state.t+3*state.p[0].period)
    maxDelay=Math.max(maxDelay,state.t-t)
    if(state.t===old)stale++
    if(t===last)smoothed++
    old=state.t
    last=t
    assert.equal(JSON.stringify(state),packet)
    assert(m.size<=8)
  }
  assert(smoothed<stale&&maxDelay<=125)
  console.log({gaps,frames:600,unchangedBefore:stale,unchangedAfter:smoothed,maxOpponentDelay:maxDelay})
}
motionTest([50])
motionTest([20,35,140,25,65,40,25,50])
const m=createGuestMotion()
const push=(s,now=s.t)=>m.push(s,'run',now)
push(sample(80))
const corner=sample(110,1,0,1)
push(corner)
assert.equal(m.sample(corner.p[0],corner,false,115).d,0)
assert.equal(m.sample(corner.p[0],corner,false,130).p.d,1)
push(sample(110))
assert.equal(m.size,2)
push(sample(90))
assert.equal(m.size,1)
for(const x of [3,70]){
  const jump=sample(135,x)
  push(jump)
  assert.equal(m.sample(jump.p[0],jump,false,135),null)
}
push(sample(635))
assert.equal(m.size,1)
push({...sample(640),serial:2})
assert.equal(m.size,1)
m.push(sample(655),'pause',655)
assert.equal(m.size,0)
push({...sample(665),ready:5})
assert.equal(m.size,0)
m.clear()
// Ordered transport can bunch packets behind a late one. Keep host tick times
// independent of arrival times so this tests real jitter, not just slow ticks.
function jitterTest(){
  const m=createGuestMotion()
  const delays=[25,27,53,29,22,70,24,22,47,35,118,36,35,26,29,20]
  let arrival=0,n=0,state,last=-1,stuck=0,back=0,large=0,peak=0
  for(let i=0;i<600;i++){
    const now=i*1000/60
    for(;;){
      const t=Math.round(n*1000/30/5)*5
      const at=Math.max(arrival,t+delays[n%delays.length])
      if(at>now)break
      state=sample(t)
      m.push(state,'run',at)
      arrival=at
      n++
    }
    if(!state)continue
    const time=m.sample(state.p[0],state,false,now)?.t??state.t
    if(i>30){
      if(time===last)stuck++
      if(time<last)back++
      if(time-last>32)large++
      peak=Math.max(peak,Math.round(state.t-time))
    }
    last=time
  }
  console.log({frames:600,stuck,back,large,peak})
  return {stuck,back,large,peak}
}

const jitter=jitterTest()
assert(jitter.back===0&&jitter.stuck<60&&jitter.large<10&&jitter.peak<=125)

// While packets are in flight, preview only the first legal input.
const preview=createGuestMotion()
function local(t,props={}){
  const s=sample(t)
  Object.assign(s.p[0],{q:[],reverse:0},props)
  preview.push(s,'run',t)
  return s
}
function heading(s,t){return preview.sample(s.p[0],s,true,t).d}
let self=local(10)
preview.turn(self.p[0],2,11) // Illegal reverse
preview.turn(self.p[0],1,12)
preview.turn(self.p[0],2,13)
assert.equal(heading(self,14),1)
assert.deepEqual(self.p[0].q,[])
self=local(45,{turnAck:2,q:[1]})
assert.equal(heading(self,46),1)
assert.equal(preview.ackMs,33)
self=local(100,{turnAck:3,d:1,q:[2]})
assert.equal(heading(self,100),2)
self=local(120,{turnAck:3,d:1,reverse:200})
preview.turn(self.p[0],2,121)
assert.equal(heading(self,122),0)
self=local(150,{turnAck:4,d:1})
assert.equal(heading(self,150),undefined)
preview.turn(self.p[0],0,151)
assert.equal(heading(self,380),undefined)
preview.clear()
assert.equal(preview.sample(self.p[0],self,true,400),null)
console.log('PASS local preview, turn order, reverse, expiry and host override')

const encode=createSnapshotEncoder()
let previous,slow,skips=0
const clone=v=>JSON.parse(JSON.stringify(v))
const state={G:{...sample(0),trail:{},blocks:[],gates:[],items:[]},O:{game:'classic'},score:[0,0],mode:'run',count:2}
for(let i=1;i<250;i++){
  const g=state.G
  g.t+=35
  g.trail[i]=[0,g.t,i-1]
  if(i>60)delete g.trail[i-60]
  g.p[0].x=i%40
  g.p[0].q=[i%4]
  if(i%7===0)g.p[0].pass=[g.t+700,'Kalkan']
  if(i%7===4)delete g.p[0].pass
  if(i===10)g.obj={kind:'king',held:[0,0]}
  if(i===20)g.obj.held[0]++
  if(i===30)delete g.obj
  if(i===40)g.trail[26]=[1,g.t,0]
  if(i===80)g.blocks.push({x:1,y:2})
  if(i===120)g.blocks[0].x++
  if(i===150){g.serial++;g.trail={};g.t=0;state.O.game='king'}
  const frame=encode(state)
  const receive=prior=>{
    const msg=JSON.parse(frame.forLink(prior?.sequence))
    const before=JSON.stringify(prior)
    const got=unpackSnapshot(msg,prior)
    assert.equal(JSON.stringify(prior),before)
    assert.deepEqual(got.score,clone(state.score))
    assert.equal(got.mode,state.mode)
    assert.equal(got.count,state.count)
    assert.deepEqual({G:got.G,O:got.O},clone({G:g,O:state.O}))
    return got
  }
  previous=receive(previous)
  if(i%6)slow=receive(slow)
  else skips++
}
console.log('PASS recovery after skipped updates:',skips)

// Repeat with the game's write journal, including erasure, re-use and late links.
const {createTrail,writeTrail}=vm.runInThisContext('({createTrail,writeTrail})')
const stream=createSnapshotEncoder(),other=createSnapshotEncoder()
const g=state.G
g.trail=createTrail()
let cursor
for(let n=0;n<600;n++){
  if(n===180||n===360)g.trail=createTrail()
  if(n===190)other(state)
  if(n===401)g.trail={}
  if(n===420)g.trail=createTrail()
  if(n%2)writeTrail(g.trail,n%90,[0,n,-1])
  if(n%3===0)writeTrail(g.trail,(n+1)%90)
  if(n%13===0){
    writeTrail(g.trail,42,[1,n,-1])
    writeTrail(g.trail,42)
    writeTrail(g.trail,42,[0,n,0])
  }
  const frame=stream(state)
  if(n%23===1)continue
  const copy=unpackSnapshot(JSON.parse(frame.forLink(cursor?.sequence)),cursor)
  assert.deepEqual(copy.G.trail,g.trail)
  cursor=copy
}
console.log('PASS trail changes, replacement boards, erasure and link resync')

// Rendering a late packet is never a simulation tick.
const network=vm.runInThisContext('({selectedLink,createGuestLink})')
const mOwn=createGuestMotion()
const initial=sample(0)
Object.assign(initial.p[0],{q:[],inventory:[null,null],jumps:0})
initial.trail={1:[1,0,-1]}
initial.items=[{x:2,y:0,type:1}]
const untouched=JSON.stringify(initial)
mOwn.push(initial,'run',0,0)
let view
for(let ms=0;ms<=600;ms+=10)view=mOwn.sample(initial.p[0],initial,true,ms)
assert(Math.abs(view.x-3)<.02&&view.y===0)
assert.equal(view.t,285)
assert.equal(JSON.stringify(initial),untouched)
const heal=createGuestMotion()
const start=sample(0)
heal.push(start,'run',0,200)
for(let t=0;t<=110;t+=10) view=heal.sample(start.p[0],start,true,t)
const correction=sample(95,0,1,1)
heal.push(correction,'run',115,200)
let fixed=heal.sample(correction.p[0],correction,true,120)
assert(fixed.x>0&&fixed.x<view.x&&fixed.y>0)
for(let t=130;t<=800;t+=10)fixed=heal.sample(correction.p[0],correction,true,t)
assert(Math.abs(fixed.x)<.01&&Math.abs(fixed.y-4)<.01)
const dead=sample(190)
dead.p[0].live=false
heal.push(dead,'run',200,200)
assert.equal(heal.sample(dead.p[0],dead,true,205),null)
const rejoin=sample(230,50,24)
heal.push(rejoin,'run',245,0)
assert(heal.sample(rejoin.p[0],rejoin,true,245).x>=50)
const portal=sample(250,2,5)
heal.push(portal,'run',260,0)
assert(heal.sample(portal.p[0],portal,true,260).x<3)
heal.push(sample(300),'pause',310)
assert.equal(heal.sample(portal.p[0],portal,true,320),null)
const report=(a,b)=>new Map([
  ['t',{type:'transport',selectedCandidatePairId:'selected'}],
  ['wrong',{type:'candidate-pair',state:'succeeded',nominated:true,localCandidateId:'relay'}],
  ['selected',{type:'candidate-pair',state:'succeeded',localCandidateId:'a',remoteCandidateId:'b',currentRoundTripTime:.052}],
  ['a',{candidateType:a}],['b',{candidateType:b}],['relay',{candidateType:'relay'}]
])
assert.deepEqual(network.selectedLink(report('srflx','host')),{route:'Doğrudan',ping:52})
assert.equal(network.selectedLink(report('relay','host')).route,'TURN')
assert.equal(network.selectedLink(report('host','relay')).route,'TURN')
assert.equal(network.selectedLink(report('host',undefined)).route,undefined)
assert.equal(network.selectedLink(new Map()).route,undefined)
console.log('PASS capped prediction, visual correction, unchanged powers/trails, death, respawn and ICE routes')
