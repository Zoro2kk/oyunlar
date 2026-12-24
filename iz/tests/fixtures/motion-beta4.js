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
