'use strict'

const territory = (() => {
  // The host keeps path history and the dense board out of network packets.
  // Unchanged spans are shared across replay frames.
  let board, paths, routes, border

  function start() {
    board = new Uint8Array(cols * rows)
    border = G.r
    paths = G.p.map(p => {
      const k = key(p.x,p.y)
      return [{ k, entry:G.trail[k] }]
    })
    routes = []
    G.obj = { kind:'territory', end:60000, counts:G.p.map(() => 0), spans:[] }
  }

  function publish() {
    const counts = G.p.map(() => 0), spans = []
    for (let y = 0; y < rows; y++) {
      for (let x = 0; x < cols;) {
        const k = key(x,y), owner = board[k]
        if (!inside(x,y)) board[k] = 0
        if (!board[k]) { x++; continue }
        const from = x++
        while (x < cols-border && board[key(x,y)] === owner) x++
        counts[owner-1] += x-from
        spans.push([from,y,x-from,owner-1])
      }
    }
    G.obj = { ...G.obj, counts, spans }
  }

  // The path is a simple orthogonal polygon. Pair vertical edges on each
  // scanline, excluding the perimeter itself and any walls inside the loop.
  function interior(path) {
    const edges = new Map(), boundary = new Set(path.map(v => v.k))
    let previous = path.at(-1).k
    for (const {k} of path) {
      if (Math.abs(k-previous) === cols) {
        const y = Math.floor(Math.min(k,previous)/cols)
        if (!edges.has(y)) edges.set(y,[])
        edges.get(y).push(k % cols)
      }
      previous = k
    }
    const cells = []
    for (const [y,xs] of edges) {
      xs.sort((a,b) => a-b)
      for (let i = 0; i < xs.length; i += 2) {
        for (let x = xs[i]+1; x < xs[i+1]; x++) {
          if (!boundary.has(key(x,y)) && !solid(x,y)) cells.push(key(x,y))
        }
      }
    }
    return cells
  }

  function trace(p) {
    const path = paths[p.i], k = key(p.x,p.y), entry = G.trail[k]
    const last = path.at(-1)
    if (!p.live || entry?.[0] !== p.i) {
      path.length = 0
      routes[p.i] = null
      return
    }
    if (last?.k === k && last.entry === entry) return
    // A jump, portal or missing trail cannot serve as an invisible edge.
    if (last && Math.abs(last.k % cols-p.x)+Math.abs(Math.floor(last.k/cols)-p.y) !== 1) {
      path.length = 0
      routes[p.i] = null
    }
    const gap = path.findLastIndex(v => G.trail[v.k] !== v.entry)
    if (gap >= 0) path.splice(0,gap+1)
    const index = path.findIndex(v => v.k === k)
    if (index < 0) {
      path.push({k,entry})
      return
    }
    const cells = interior(path.slice(index))
    path.length = index+1
    routes[p.i] = null
    if (cells.length) {
      // A completed border becomes traversable so opponents can take it back.
      remove(owner => owner === p.i)
      mark(p)
      paths[p.i] = [{k,entry:G.trail[k]}]
      return { p, cells }
    }
  }

  // Remap the original owners in one pass so simultaneous cuts never cascade.
  function transfer(cuts) {
    if (!cuts.size) return
    const owners = G.p.map(p => (cuts.get(p.i) ?? p.i) + 1)
    for (let k=0;k<board.length;k++) if(board[k]) board[k]=owners[board[k]-1]
    publish()
  }

  function tick() {
    const claims = []
    for (const p of G.p) {
      const claim = trace(p)
      if (claim) claims.push(claim)
    }
    // If both loops close on the same tick, the inner one keeps its cells.
    for (const {p,cells} of claims.sort((a,b) => b.cells.length-a.cells.length)) {
      let gained = 0
      for (const k of cells) {
        if (board[k] !== p.i+1) gained++
        board[k] = p.i+1
      }
      if (gained) note(p.name+' · +'+gained+' kare')
    }
    if (claims.length || border !== G.r) {
      border = G.r
      publish()
    }
    if (G.t < G.obj.end) return null
    const best = Math.max(...G.obj.counts)
    const winners = G.p.filter(p => G.obj.counts[p.i] === best)
    return winners.length === 1 ? [winners[0].i] : []
  }

  function paint(state,ctx) {
    ctx.save()
    ctx.globalAlpha = 0.29
    for (const [x,y,n,i] of state.obj.spans) {
      ctx.fillStyle = state.p[i].color
      ctx.fillRect(x*10,y*10,n*10,10)
    }
    ctx.restore()
  }

  // Plan a circuit through clear corners. Prefer unclaimed land over retracing
  // a captured box, and replan if the bot steers around a hazard.
  function plan(p) {
    const length = 7+3*(p.level ?? 1)
    let best = 0, result = []
    for (const n of [length,Math.floor(length/2),3]) {
      for (const d of [p.d,(p.d+1)%4,(p.d+3)%4]) {
        for (const turn of [1,3]) {
          const points = []
          let x = p.x, y = p.y
          for (let side = 0; side < 4; side++) {
            const dir = (d+turn*side)%4
            for (let step = 0; step < n; step++) {
              x += dx[dir]
              y += dy[dir]
              if (solid(x,y) || G.gates.some(([u,v]) => x === u && y === v) ||
                  (G.trail[key(x,y)] && (x !== p.x || y !== p.y))) break
              if (step === n-1) points.push({x,y})
            }
            if (points.length !== side+1) break
          }
          if (points.length !== 4) continue
          const left = Math.min(p.x,points[1].x), top = Math.min(p.y,points[1].y)
          let value = 0
          for (let u = left+1; u < left+n; u++)
            for (let v = top+1; v < top+n; v++)
              if (board[key(u,v)] !== p.i+1) value++
          if (value > best) { best = value; result = points }
        }
      }
      if (best) break
    }
    return result
  }

  function target(p) {
    const route = routes[p.i]
    if (route?.[0]?.x === p.x && route[0].y === p.y) route.shift()
    if (!route?.length || (route[0].x !== p.x && route[0].y !== p.y)) routes[p.i] = plan(p)
    return routes[p.i][0] || null
  }

  return {
    start, tick, paint, target, transfer,
    canCross(p,x,y) {
      const owner=G.trail[key(x,y)]?.[0]
      if(owner==null)return false
      return owner===p.i || G.p[owner].x!==x || G.p[owner].y!==y
    },
    snapshot: state => state.obj,
    status: p => G.obj.counts[p.i]+' kare',
    hint: () => Math.max(0,Math.ceil((G.obj.end-G.t)/1000))+' sn · Kendi izine dön, alanı kap'
  }
})()
