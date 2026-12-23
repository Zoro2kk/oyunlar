'use strict'

// Only the host advances objectives. Rendering and replays use the snapshot.
const challenges = (() => {
  const duration = {crystals:60000, zone:45000, knockout:60000}
  const has = kind => Object.hasOwn(duration,kind)
  const cycle = 9000, radius = 7, gems = 7, kills = 5
  const stops = [[.5,.5],[.25,.25],[.75,.75],[.75,.25],[.25,.75]]
  const dist = (a,b) => Math.hypot(a.x-b.x,a.y-b.y)
  const inZone = (center,p) => dist(p,center)<=radius
  const seconds = t => Math.max(0,Math.ceil(t/1000))
  const clock = t => (t/1000).toFixed(1).replace('.',',')

  function protectedPoint(x,y) {
    return has(G.obj?.kind) && G.obj.points.some(point=>dist(point,{x,y})<3)
  }

  // Use the same wall, gate and reachability checks as the race. On dense
  // custom maps retry later instead of putting a collectible inside a wall.
  function replenish(obj) {
    const grid = objectives.reachable(G,G.p.filter(p=>p.live))
    const excluded = [...obj.points,...G.p.filter(p=>p.live),...G.items]
    while (obj.points.length<3) {
      const x = G.r+3+rand(cols-2*G.r-6), y = G.r+3+rand(rows-2*G.r-6)
      const point = objectives.marker(x,y,excluded,grid,true)
      if (!point) break
      obj.points.push(point)
      excluded.push(point)
    }
    obj.refill = G.t+800
  }

  function relocate(obj,stage) {
    const [u,v] = stops[stage]
    const x = Math.round(cols*u), y = Math.round(rows*v)
    const grid = objectives.reachable(G,G.p.filter(p=>p.live))
    const center = objectives.marker(x,y,[],grid,true)
    obj.points = center ? [center] : []
    obj.stage = stage
    obj.retry = G.t+500
    obj.owner = -1
  }

  function start() {
    const kind = O.game
    const obj = G.obj = {kind,end:duration[kind],points:[],scores:G.p.map(()=>0)}
    if (kind==='crystals') replenish(obj)
    if (kind==='zone') {
      obj.last = 0
      relocate(obj,0)
    }
  }

  function collect(obj) {
    for (let i=obj.points.length-1;i>=0;i--) {
      const point=obj.points[i]
      const player = inside(point.x,point.y) && objectives.contact(point,G.p)
      if (!player && inside(point.x,point.y,G.r+2)) continue
      if (obj.points.length===3) obj.refill=G.t+800
      obj.points.splice(i,1)
      if (player) {
        const total = ++obj.scores[player.i]
        note(player.name+' · '+total+'/'+gems+' kristal')
        tone(560+total*55)
      }
    }
    if (G.t>=obj.end || obj.scores.some(n=>n>=gems)) return objectives.winner(obj.scores)
    if (obj.points.length<3 && G.t>=obj.refill) replenish(obj)
    return null
  }

  function hold(obj) {
    // Credit the elapsed interval to its previous sole occupant. Entering on
    // the last frame (or during relocation) never grants retroactive time.
    if (obj.owner>=0) obj.scores[obj.owner]+=Math.min(G.t,obj.end)-obj.last
    obj.last=G.t
    if (G.t>=obj.end) return objectives.winner(obj.scores)
    const stage = Math.floor(G.t/cycle)
    if (stage!==obj.stage || (!obj.points.length && G.t>=obj.retry)) {
      relocate(obj,stage)
      if (obj.points.length) note('Bölge taşındı')
    }
    const center=obj.points[0]
    const insideZone=center ? G.p.filter(p=>p.live && inZone(center,p)) : []
    obj.owner=insideZone.length>1 ? -2 : insideZone[0]?.i ?? -1
    return null
  }

  function tick() {
    const obj=G.obj
    if (obj.kind==='crystals') return collect(obj)
    if (obj.kind==='zone') return hold(obj)
    // Use the collision resolver's credited kills. Count all simultaneous
    // hits before choosing the winner, including kills by a fallen player.
    if (G.t>=obj.end || G.p.some(p=>p.kills>=kills))
      return objectives.winner(G.p.map(p=>p.kills))
    return null
  }

  function status(p) {
    const obj=G.obj
    if (obj.kind==='crystals') return obj.scores[p.i]+'/'+gems+' kristal'
    if (obj.kind==='zone') return (obj.owner===p.i?'Bölge · ':'')+clock(obj.scores[p.i])+' sn'
    return p.kills+'/'+kills+' eleme'
  }

  function hint() {
    const obj=G.obj
    const left=seconds(obj.end-G.t)+' sn · '
    if (obj.kind==='crystals') return left+gems+' kristale ulaş'
    if (obj.kind==='knockout') return left+kills+' elemeye ulaş'
    const owner=obj.owner===-2 ? 'Çekişmeli' : G.p[obj.owner]?.name || 'Bölge boş'
    const next=(obj.stage+1)*cycle
    return left+owner+(next<obj.end ? ' · Taşınma '+seconds(next-G.t)+' sn' : ' · Son bölge')
  }

  function target(p,lookahead) {
    const obj=G.obj
    if (obj.kind==='crystals') {
      if (!obj.points.length) return null
      const nearest=obj.points.reduce((a,b)=>dist(p,a)<=dist(p,b)?a:b)
      return lookahead ? {...nearest,goals:obj.points} : nearest
    }
    if (obj.kind==='zone') {
      const center=obj.points[0]
      if (!center || !lookahead || !inZone(center,p)) return center
      // Orbit the center rather than circling a single tile until trapped.
      const angle=Math.atan2(p.y-center.y,p.x-center.x)+Math.PI/2
      return {x:center.x+Math.round(5*Math.cos(angle)),y:center.y+Math.round(5*Math.sin(angle))}
    }
    const rivals=G.p.filter(a=>a.live && a!==p)
    if (!rivals.length) return null
    const cost=a=>dist(p,a)-a.kills*lookahead
    const enemy=rivals.reduce((a,b)=>cost(a)<=cost(b)?a:b)
    let {x,y}=enemy
    for (let i=0;i<Math.min(lookahead,Math.ceil(dist(p,enemy)/2));i++) {
      const u=x+dx[enemy.d], v=y+dy[enemy.d]
      if (!freePath(u,v) || G.gates.some(([a,b])=>a===u && b===v)) break
      x=u
      y=v
    }
    return {x,y}
  }

  function paint(state,ctx) {
    const obj=state.obj
    ctx.save()
    ctx.lineWidth=2
    const ring=(p,r,end=2*Math.PI)=>{
      ctx.beginPath()
      ctx.arc(p.x*10+5,p.y*10+5,r,-Math.PI/2,end-Math.PI/2)
      ctx.stroke()
    }
    if (obj.kind==='crystals') {
      for (const p of obj.points) {
        ctx.strokeStyle='#6ff6ff80'
        ring(p,20)
        ctx.save()
        ctx.translate(p.x*10+5,p.y*10+5)
        ctx.fillStyle='#2abedb'
        ctx.strokeStyle='#caffff'
        ctx.beginPath()
        ctx.moveTo(0,-13)
        ctx.lineTo(10,-2)
        ctx.lineTo(0,13)
        ctx.lineTo(-10,-2)
        ctx.closePath()
        ctx.fill()
        ctx.stroke()
        ctx.beginPath()
        ctx.moveTo(-9,-2)
        ctx.lineTo(9,-2)
        ctx.moveTo(0,-12)
        ctx.lineTo(0,12)
        ctx.stroke()
        ctx.restore()
      }
    } else if (obj.kind==='zone' && obj.points.length) {
      const center=obj.points[0]
      const color=state.p[obj.owner]?.color || (obj.owner===-2?'#ff657e':'#ffad67')
      ctx.strokeStyle=color
      if (obj.owner===-2) ctx.setLineDash([6,5])
      ring(center,radius*10)
      ctx.fillStyle=color+'24'
      ctx.fill()
      ctx.setLineDash([])
      ctx.lineWidth=4
      ring(center,radius*10+6,2*Math.PI*((obj.stage+1)*cycle-state.t)/cycle)
      ctx.lineWidth=2
      ring(center,5)
    } else if (obj.kind==='knockout') {
      const best=Math.max(...state.p.map(p=>p.kills))
      if (best) for (const p of state.p) if (p.live && p.kills===best) {
        ctx.strokeStyle='#ff88bb'
        ctx.setLineDash([6,4])
        ring(p,21)
      }
    }
    ctx.restore()
  }
  return {has,inZone,start,tick,target,status,hint,paint,protectedPoint}
})()
