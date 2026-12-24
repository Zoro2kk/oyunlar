'use strict'

// Local host boards keep changed cell IDs outside serialized game state.
// Only an active incremental encoder needs to collect writes.
const trailChanges=new WeakMap()
function createTrail(){
  const board={}
  trailChanges.set(board,null)
  return board
}
function writeTrail(board,key,value){
  if(value)board[key]=value
  else delete board[key]
  trailChanges.get(board)?.add(+key)
}

// Each ordered PeerJS stream starts with a complete state. Keep signatures,
// not references: the host mutates players, queues and objectives in place.
function createSnapshotEncoder(){
  const dirty=new Set()
  let sequence=0, serial, trail, board, actors, settings, seats
  function diff(obj,last,skip){
    const keys=Object.create(null), put={}, drop=[]
    for(const k of Object.keys(obj)){
      if(skip?.has(k)||obj[k]===undefined)continue
      const v=obj[k]
      keys[k]=typeof v==='object'?JSON.stringify(v):v
      if(last&&last[k]!==keys[k])put[k]=v
    }
    if(last)for(const k in last)if(!(k in keys))drop.push(k)
    return {keys,put,drop}
  }
  const excluded=new Set(['p','trail','serial'])
  return state=>{
    const {G,count}=state
    const base=sequence++
    const same=serial===G.serial&&seats===count&&!!trail&&actors.length===G.p.length
    const tracked=trailChanges.has(G.trail)
    const incremental=tracked&&trail===G.trail&&trailChanges.get(G.trail)===dirty
    const fields=diff(G,board,excluded)
    const players=G.p.map((p,i)=>diff(p,actors?.[i]))
    const meta=diff({score:state.score,mode:state.mode,O:state.O},settings)
    let full,patch
    if(same&&(incremental||!tracked&&!trailChanges.has(trail))){
      const put={},drop=[],changes=[]
      if(incremental){
        for(const k of dirty){
          if(G.trail[k])put[k]=G.trail[k]
          else drop.push(k)
        }
      }else{
        // Plain snapshots and replacement boards have no write history.
        for(const k in G.trail)if(G.trail[k]!==trail[k])put[k]=G.trail[k]
        for(const k in trail)if(!G.trail[k])drop.push(+k)
      }
      players.forEach(({put,drop},i)=>{
        if(drop.length||Object.keys(put).length)changes.push(drop.length?[i,put,drop]:[i,put])
      })
      patch=JSON.stringify({sequence,base,G:{serial,...fields.put},...meta.put,
        unset:fields.drop.length?fields.drop:undefined,actors:changes,
        put:Object.keys(put).length?put:undefined,drop:drop.length?drop:undefined})
    }
    actors=players.map(a=>a.keys)
    board=fields.keys
    settings=meta.keys
    seats=count
    if(trail&&trail!==G.trail&&trailChanges.get(trail)===dirty)trailChanges.set(trail,null)
    dirty.clear()
    if(tracked)trailChanges.set(G.trail,dirty)
    trail=tracked?G.trail:{...G.trail}
    serial=G.serial
    return {sequence,forLink:previous=>previous===base&&patch?patch:(full??=JSON.stringify({...state,sequence}))}
  }
}

function unpackSnapshot(data,previous){
  if(data.base==null)return data
  if(!previous||previous.sequence!==data.base||previous.G.serial!==data.G.serial)
    throw Error('Eksik oyun güncellemesi')
  const old=previous.G
  const G={...old,...data.G}
  for(const k of data.unset||[])delete G[k]
  if(data.actors?.length){
    G.p=old.p.slice()
    for(const [i,values,unset] of data.actors){
      const p=G.p[i]={...old.p[i],...values}
      for(const k of unset||[])delete p[k]
    }
  }
  if(data.drop?.length||data.put&&Object.keys(data.put).length){
    G.trail={...old.trail,...data.put}
    for(const k of data.drop||[])delete G.trail[k]
  }
  return {G,sequence:data.sequence,score:data.score??previous.score,O:data.O??previous.O,
    count:data.count??previous.count,mode:data.mode??previous.mode}
}

// Only the renderer uses this clock. New packets adjust its rate gently instead
// of restarting a timer on every arrival. Never interpolate deaths or jumps.
function createGuestMotion(){
  let history=[],latest,received,interval=0,jitter=0,spacing=0,clock=0,rate=1
  let pending=[],selfTime=0,ackMs=0,cuts=[]
  function clear(){
    latest=null
    history=[]
    cuts=[]
    pending=[]
    selfTime=ackMs=interval=jitter=spacing=0
    rate=1
  }
  function time(now){
    return Math.min(latest.t,clock+Math.max(0,now-received)*rate)
  }
  function turn(p,d,now){
    if(!latest||latest.p[p.i]!==p||!p.live||p.bot||d>3)return
    const n=Math.max(p.turnAck||0,pending.at(-1)?.n||0)+1
    pending.push({i:p.i,n,d,now})
    if(pending.length>16)pending.shift()
  }
  function push(state,mode,now){
    if(mode!=='run'||state.ready){clear();return}
    if(latest&&(latest.serial!==state.serial||now-received>250||state.t-latest.t>200||state.t<latest.t))clear()
    if(pending.length){
      pending=pending.filter(a=>{
        const p=state.p[a.i]
        if(!p?.live||p.bot||now-a.now>400)return false
        if((p.turnAck||0)<a.n)return true
        ackMs=Math.round(now-a.now)
        return false
      })
    }
    if(latest&&state.t===latest.t){
      history[history.length-1]=latest=state
      return
    }
    if(latest){
      for(const p of state.p){
        const prev=latest.p[p.i]
        const dist=prev?Math.abs(prev.x-p.x)+Math.abs(prev.y-p.y):Infinity
        if(!prev?.live||!p.live||prev.absent!==p.absent||dist>1||
           (dist===1?p.next-p.period!==prev.next:p.next!==prev.next))cuts[p.i]=state.t
      }
      const gap=Math.max(0,now-received),step=state.t-latest.t
      interval=interval?interval*.85+gap*.15:gap
      spacing=spacing?spacing*.85+step*.15:step
      jitter=jitter*.84+Math.abs(gap-step)*.16
      const delay=Math.min(90,Math.max(34,spacing+6+jitter*1.8))
      clock=Math.max(time(now),state.t-125)
      rate=1+Math.max(-.15,Math.min(.2,(state.t-clock-delay)/150))
    }else clock=state.t
    latest=state
    received=now
    history.push(state)
    while(history.length>8||history.length>2&&history[1].t<state.t-150)history.shift()
  }
  function sample(p,state,self,now){
    if(latest!==state)return null
    if(self){
      // A turn is visual until acknowledged. The host owns every grid step,
      // collision and pickup. A second turn never replaces a queued first one.
      let d=p.q?.[0]
      if(d==null)for(const a of pending){
        if(a.i!==p.i||now-a.now>220)continue
        const heading=p.reverse>state.t?(a.d+2)%4:a.d
        if(heading%2!==p.d%2){d=heading;break}
      }
      selfTime=Math.min(p.next,Math.max(selfTime,state.t+Math.max(0,Math.min(now-received,80))))
      return {p,t:selfTime,d}
    }
    if(history.length<2)return null
    if(cuts[p.i]===state.t)return null
    const t=Math.max(time(now),cuts[p.i]||0)
    let k=history.length-1
    while(k>1&&history[k-1].t>t)k--
    const a=history[k-1],b=history[k]
    const prev=a.p[p.i],actor=b.p[p.i]
    if(!prev?.live||!actor?.live||!p.live||prev.absent!==p.absent)return null
    if(prev.x===actor.x&&prev.y===actor.y)return prev.next===actor.next?{p:actor,t}:null
    const step=actor.next-actor.period
    if(step!==prev.next)return null
    if(t>=step)return {p:actor,t}
    const d=actor.x>prev.x?0:actor.y>prev.y?1:actor.x<prev.x?2:3
    return {p:prev,t,d}
  }
  return {clear,turn,push,sample,get interval(){return Math.round(interval)},get ackMs(){return ackMs},get size(){return history.length}}
}
const guestMotion=createGuestMotion()

