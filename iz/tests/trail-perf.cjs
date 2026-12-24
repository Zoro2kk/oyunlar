// Compare equivalent public snapshot encodings with and without write tracking.
const fs=require('node:fs'),assert=require('node:assert/strict')
const {createSnapshotEncoder,createTrail,writeTrail}=require('node:vm').runInThisContext(
  fs.readFileSync('netplay.js','utf8')+'\n;({createSnapshotEncoder,createTrail,writeTrail})')
function encodeRun(tracked){
  const trail=tracked?createTrail():{}
  const count=4,frames=[]
  const G={p:Array.from({length:count},(_,i)=>({i,x:i,y:0,live:true})),serial:1,t:0,trail}
  const state={G,score:[0,0,0,0],mode:'run',count,O:{game:'classic'}}
  for(let k=0;k<1200;k++)writeTrail(trail,k,[k%4,k,-1])
  const encode=createSnapshotEncoder()
  let previous=encode(state).sequence
  const start=performance.now()
  for(let n=0;n<900;n++){
    G.t+=34
    if(n%3===0)for(const p of G.p){
      const k=(n/3*4+p.i)%1200
      writeTrail(trail,k,[p.i,G.t,k-1])
      p.x++
    }
    const frame=encode(state)
    frames.push(frame.forLink(previous))
    previous=frame.sequence
  }
  return {frames,ms:performance.now()-start}
}
const tracked=[],plain=[]
for(let i=0;i<6;i++){
  const a=encodeRun(false),b=encodeRun(true)
  assert.deepEqual(a.frames,b.frames)
  if(i){plain.push(a.ms);tracked.push(b.ms)}
}
const median=values=>values.sort((a,b)=>a-b)[2].toFixed(1)
console.log('900 frames, 1200 cells, median ms, identical packets',{scan:median(plain),tracked:median(tracked)})
