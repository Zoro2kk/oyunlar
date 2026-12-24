'use strict'

const portals = (() => {
  const colors = ['#55ffe4', '#ff92d8', '#ffd565', '#a1adff']

  // Keep the original pair indices as the arena shrinks. A replay uses its
  // recorded border, which may differ from the current round's border.
  function active(state, i) {
    const a = state.gates[i], b = state.gates[i + 1]
    return a && b && inside(a[0], a[1], state.r) && inside(b[0], b[1], state.r)
  }

  // An occupied entrance is a regular collision cell, never a shortcut.
  function occupied(state,x,y) {
    return !!state.trail[key(x,y)] || state.p.some(p=>p.live && p.x===x && p.y===y)
  }

  function exit(x, y) {
    const i = G.gates.findIndex(([u, v]) => x === u && y === v)
    if (i < 0 || !active(G, i - i % 2) || occupied(G,x,y)) return [x, y]
    return G.gates[i ^ 1]
  }

  // Pathfinding queries many cells per move. Build the two-way lookup once.
  function routes(state, checkOccupancy=false) {
    if (!state.gates.length) return null
    const links = new Map()
    for (let i = 0; i < state.gates.length; i += 2) {
      if (!active(state, i)) continue
      const a = key(...state.gates[i]), b = key(...state.gates[i + 1])
      if (!checkOccupancy || !occupied(state,...state.gates[i])) links.set(a, b)
      if (!checkOccupancy || !occupied(state,...state.gates[i+1])) links.set(b, a)
    }
    return links
  }

  function paint(state, ctx) {
    if (!state.gates.length) return
    ctx.save()
    ctx.font = 'bold 13px system-ui'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.lineWidth = 3
    for (let i = 0; i < state.gates.length; i += 2) {
      if (!active(state, i)) continue
      const number = state.gateIds?.[i / 2] ?? i / 2
      const color = colors[number]
      for (const [x, y] of [state.gates[i], state.gates[i + 1]]) {
        const cx = x * 10 + 5, cy = y * 10 + 5
        ctx.strokeStyle = color
        ctx.beginPath()
        ctx.arc(cx, cy, 14, 0, Math.PI * 2)
        ctx.stroke()
        ctx.strokeStyle = '#101128'
        ctx.fillStyle = color
        const label = String(number + 1)
        ctx.strokeText(label, cx, cy)
        ctx.fillText(label, cx, cy)
      }
    }
    ctx.restore()
  }

  return { colors, exit, routes, paint }
})()
