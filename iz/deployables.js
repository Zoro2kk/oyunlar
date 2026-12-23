'use strict'

const deployables = (() => {
  const mineLife = 8000, wallLife = 5000, cloneLife = 5000, step = 95
  const distance = (a,x,y) => Math.hypot(a.x-x, a.y-y)
  const behind = (p,back,offset) => ({
    x:p.x-back*dx[p.d]-offset*dy[p.d],
    y:p.y-back*dy[p.d]+offset*dx[p.d]
  })

  function available(p,{x,y},wall) {
    if (solid(x,y)) return false
    const trace = G.trail[key(x,y)]
    if (trace && (!wall || trace[0] !== p.i)) return false
    if (G.p.some(a => a.live && a !== p && distance(a,x,y) < 4)) return false
    if (G.mines.some(m => distance(m,x,y) < 2) ||
        G.items.some(a => distance(a,x,y) < 2) ||
        G.gates.some(([u,v]) => Math.hypot(u-x,v-y) < 3)) return false
    const obj = G.obj
    if (challenges.protectedPoint(x,y)) return false
    if (obj?.kind === 'king' && obj.holder < 0 && distance(obj.crown,x,y) < 3) return false
    if (obj?.kind === 'race' && obj.points.some(point => distance(point,x,y) < 3)) return false
    return true
  }

  function mine(p) {
    // Plant beside the trail, never on a cell that already kills the pursuer.
    for (const back of [2,1,3]) {
      for (const side of [1,-1,0]) {
        const cell = behind(p,back,side)
        if (!available(p,cell,false)) continue
        G.mines.push({...cell,owner:p.i,until:G.t+mineLife})
        return true
      }
    }
    return false
  }

  function wall(p) {
    for (const radius of [2,1]) {
      const a = behind(p,3,-radius), b = behind(p,3,radius)
      // Leave at least one end open in tight corridors.
      if ([-radius-1,radius+1].every(side => {
        const {x,y} = behind(p,3,side)
        return solid(x,y)
      })) continue
      const cells = Array.from({length:2*radius+1},(_,i) => behind(p,3,i-radius))
      if (!cells.every(cell => available(p,cell,true))) continue
      const barrier = {
        x:Math.min(a.x,b.x), y:Math.min(a.y,b.y),
        w:Math.abs(a.x-b.x)+1, h:Math.abs(a.y-b.y)+1,
        v:0, owner:p.i, until:G.t+wallLife
      }
      // Static maps share their block array with replay frames.
      G.blocks = [...G.blocks,barrier]
      return true
    }
    return false
  }

  // Decoys have no occupancy or real trail. Route deterministically so they
  // cannot change random pickups, objectives, or any other simulation state.
  function direction(x,y,choices,tail) {
    return choices.find(d => {
      const a = x+dx[d], b = y+dy[d]
      return !solid(a,b) && !G.trail[key(a,b)] && !tail.includes(key(a,b)) &&
        !G.gates.some(([u,v]) => u === a && v === b)
    })
  }

  function clone(p) {
    const choices = [(p.d+1)%4,(p.d+3)%4,p.d].filter(d =>
      !G.clones.some(c => c.owner === p.i && c.x === p.x && c.y === p.y && c.d === d))
    const d = direction(p.x,p.y,choices,[])
    if (d == null) return false
    G.clones.push({owner:p.i,x:p.x,y:p.y,d,next:G.t+step,until:G.t+cloneLife,tail:[]})
    return true
  }

  function advance(c) {
    const x = c.x+dx[c.d], y = c.y+dy[c.d]
    if (solid(x,y) || G.trail[key(x,y)]) return null
    const tail = [...c.tail.slice(-9),key(c.x,c.y)]
    const n = Math.round((G.t-c.until+cloneLife)/step)
    const left = (c.d+3)%4, right = (c.d+1)%4
    let choices = [c.d,left,right]
    if (n%11 === 0) choices = n%22 ? [left,c.d,right] : [right,c.d,left]
    const d = direction(x,y,choices,tail)
    return d == null ? null : {...c,x,y,d,next:G.t+step,tail}
  }

  function activate(p,n) {
    if (!p.live) return false
    if (n === 10) return mine(p)
    if (n === 11) return wall(p)
    if (n === 12) return clone(p)
    return false
  }

  function tick() {
    // Permanent map blocks precede any temporary barriers.
    if (G.blocks.at(-1)?.until && G.blocks.some(b => b.until <= G.t))
      G.blocks = G.blocks.filter(b => !b.until || b.until > G.t)
    for (let i = G.mines.length-1; i >= 0; i--) {
      const m = G.mines[i]
      if (G.t >= m.until || !inside(m.x,m.y) || (G.t%320 === 0 && solid(m.x,m.y)))
        G.mines.splice(i,1)
    }
    for (let i = G.clones.length-1; i >= 0; i--) {
      const c = G.clones[i]
      const gone = G.t >= c.until || !G.p[c.owner].live || !inside(c.x,c.y)
      const next = gone ? null : G.t >= c.next ? advance(c) : c
      if (!next) G.clones.splice(i,1)
      else G.clones[i] = next
    }
  }

  function paint(state,ctx) {
    if (!state.blocks.at(-1)?.until && !state.mines?.length && !state.clones?.length) return
    const inset = state.r*10
    if (inset) {
      ctx.save()
      ctx.beginPath()
      ctx.rect(inset,inset,ctx.canvas.width-2*inset,ctx.canvas.height-2*inset)
      ctx.clip()
    }
    // The last blocks are temporary. Draw a striped barrier and lifetime bar.
    for (let i = state.blocks.length-1; i >= 0; i--) {
      const b = state.blocks[i]
      if (!b.until) break
      const w = b.w*10, h = b.h*10
      ctx.save()
      ctx.translate(b.x*10+w/2,b.y*10+h/2)
      if (h > w) ctx.rotate(Math.PI/2)
      const length = Math.max(w,h)
      ctx.translate(-length/2,-5)
      ctx.fillStyle = '#301937'
      ctx.fillRect(0,0,length,10)
      ctx.strokeStyle = state.p[b.owner].color
      ctx.lineWidth = 3
      ctx.beginPath()
      for (let x = 2; x < length; x += 10) {
        ctx.moveTo(x,8)
        ctx.lineTo(x+6,2)
      }
      ctx.stroke()
      ctx.fillStyle = '#fff4bb'
      ctx.fillRect(0,0,length*(b.until-state.t)/wallLife,2)
      ctx.restore()
    }
    for (const m of state.mines || []) {
      ctx.save()
      ctx.translate(m.x*10+5,m.y*10+5)
      ctx.fillStyle = '#290f27'
      ctx.strokeStyle = '#ff5579'
      ctx.lineWidth = 2
      ctx.beginPath()
      ctx.arc(0,0,6,0,Math.PI*2)
      ctx.fill()
      ctx.stroke()
      ctx.strokeStyle = state.p[m.owner].color
      ctx.beginPath()
      ctx.arc(0,0,9,-Math.PI/2,-Math.PI/2+Math.PI*2*(m.until-state.t)/mineLife)
      ctx.stroke()
      ctx.rotate(Math.PI/4)
      ctx.fillStyle = '#fff7e8'
      ctx.fillRect(-4,-1,8,2)
      ctx.fillRect(-1,-4,2,8)
      ctx.restore()
    }
    for (const c of state.clones || []) {
      const owner = state.p[c.owner]
      if (!owner?.live) continue
      const fade = Math.min(1,(c.until-state.t)/500)
      const f = Math.max(0,Math.min(1,1-(c.next-state.t)/step))
      const x = (c.x+f*dx[c.d])*10+5, y = (c.y+f*dy[c.d])*10+5
      const width = ctx.canvas.width/10
      ctx.save()
      ctx.strokeStyle = ctx.fillStyle = owner.color
      ctx.lineCap = 'round'
      ctx.lineWidth = 5
      let u = x, v = y
      for (let i = c.tail.length; i >= 0; i--) {
        const k = c.tail[i]
        ctx.globalAlpha = fade*(i+1)*0.072
        ctx.beginPath()
        ctx.moveTo(u,v)
        u = i === c.tail.length ? c.x*10+5 : k%width*10+5
        v = i === c.tail.length ? c.y*10+5 : Math.floor(k/width)*10+5
        ctx.lineTo(u,v)
        ctx.stroke()
      }
      ctx.translate(x,y)
      ctx.globalAlpha = fade*0.8
      ctx.textAlign = 'center'
      ctx.font = '600 13px Arial'
      const labelX = Math.min(ctx.canvas.width-55,Math.max(55,x))
      ctx.fillText(owner.name,labelX-x,y<26 ? 23 : -15,102)
      ctx.rotate(c.d*Math.PI/2)
      ctx.beginPath()
      ctx.moveTo(10,0); ctx.lineTo(-8,-8); ctx.lineTo(-5,0); ctx.lineTo(-8,8)
      ctx.closePath()
      ctx.fill()
      ctx.fillStyle = '#ffffff'
      ctx.fillRect(-2,-2,4,4)
      ctx.restore()
    }
    if (inset) ctx.restore()
  }

  return {activate,tick,paint}
})()
