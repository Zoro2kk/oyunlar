'use strict'

const objectives = (() => {
  const duration = { king: 60000, race: 90000, bomb: 15000 }
  const distance = (a, b) => (a.x - b.x) ** 2 + (a.y - b.y) ** 2
  const near = (a, b) => distance(a, b) <= 4

  // Custom walls can leave empty cells inside a sealed room. Place initial
  // objectives only in regions reachable from an actual starting position.
  function reachable(state=G, starts=state.p) {
    if (!state.blocks.length) return null
    const grid = new Uint8Array(cols * rows)
    for (const b of state.blocks) {
      if (b.v) continue
      for (let y = b.y; y < b.y + b.h; ++y) grid.fill(1, key(b.x, y), key(b.x + b.w, y))
    }
    const links = portals.routes(state)
    const queue = starts.map(p => key(p.x, p.y))
    for (const k of queue) grid[k] = 2
    for (let head = 0; head < queue.length; ++head) {
      const k = queue[head], x = k % cols, y = Math.floor(k / cols)
      for (let d = 0; d < 4; ++d) {
        const a = x + dx[d], b = y + dy[d], cell = key(a, b)
        if (!inside(a, b, state.r) || grid[cell]===1) continue
        const exit = links?.get(cell) ?? cell
        if (grid[exit]) continue
        grid[exit] = 2
        queue.push(exit)
      }
    }
    return grid
  }

  // Search from the intended position outwards, preserving a gap between markers.
  function marker(x, y, others = [], grid = null, strict = false) {
    const r = G.r + 2
    x = Math.max(r, Math.min(cols - 1 - r, x))
    y = Math.max(r, Math.min(rows - 1 - r, y))
    for (let radius = 0; radius < Math.max(cols, rows); ++radius) {
      for (let i = -radius; i <= radius; ++i) {
        const j = radius - Math.abs(i)
        for (const v of j ? [j, -j] : [0]) {
          const a = x + i, b = y + v
          if (!inside(a, b, r) || (grid && grid[key(a, b)] !== 2)) continue
          if (others.some(m => distance(m, { x:a, y:b }) < 64)) continue
          if (G.blocks.some(block => block.v && a >= block.x && a < block.x + block.w)) continue
          if (free(a, b) && !G.gates.some(([u, w]) => a === u && b === w)) return { x:a, y:b }
        }
      }
    }
    return strict ? null : { x, y }
  }

  function start() {
    const kind = O.game
    const blank = () => G.p.map(() => 0)
    if (kind === 'king') {
      G.obj = { kind, holder:-1, crown:marker(cols / 2, rows / 2, [], reachable()), held:blank(), lock:0, last:0 }
    } else if (kind === 'race') {
      const points = [], grid = reachable()
      for (const [u, v] of [[.5,.25], [.78,.28], [.75,.72], [.25,.72], [.22,.28]])
        points.push(marker(Math.round(cols * u), Math.round(rows * v), points, grid))
      G.obj = { kind, points, progress:blank() }
    } else if (kind === 'bomb') {
      G.obj = { kind, holder:rand(G.p.length), deadline:duration.bomb, lock:0, passer:null }
    }
  }

  // Equal distances give each eligible player a chance, independent of player order.
  function contact(point, players) {
    let best = 4, tied = []
    for (const p of players) {
      if (!p.live || p === point) continue
      const d = distance(point, p)
      if (d > best) continue
      if (d < best) { best = d; tied = [] }
      tied.push(p)
    }
    return tied.length > 1 ? tied[rand(tied.length)] : tied[0]
  }

  function winner(values) {
    const best = Math.max(...values)
    return values.indexOf(best) === values.lastIndexOf(best) ? [values.indexOf(best)] : []
  }

  function tick() {
    const obj = G.obj
    if (!obj) return null
    const holder = G.p[obj.holder]
    if (obj.kind === 'king') {
      if (holder) obj.held[holder.i] += Math.min(G.t, duration.king) - obj.last
      obj.last = G.t
      if (G.t >= duration.king) return winner(obj.held)
      if (holder && !holder.live) {
        obj.crown = marker(holder.x, holder.y)
        obj.holder = -1
        obj.lock = 0
      }
      if (obj.holder < 0 && !inside(obj.crown.x, obj.crown.y, G.r + 2))
        obj.crown = marker(obj.crown.x, obj.crown.y)
      if (G.t >= obj.lock) {
        const next = contact(G.p[obj.holder] || obj.crown, G.p)
        if (next) {
          obj.holder = next.i
          obj.lock = G.t + 1500
          note(next.name + ' tacı aldı')
          tone(880)
        }
      }
    } else if (obj.kind === 'race') {
      if (G.t % 15000 === 0) {
        obj.points.forEach((point, i) => {
          if (!inside(point.x, point.y, G.r + 2))
            obj.points[i] = marker(point.x, point.y, obj.points.filter(p => p !== point))
        })
      }
      for (const p of G.p) {
        if (!p.live || !near(p, obj.points[obj.progress[p.i]])) continue
        const n = ++obj.progress[p.i]
        note(p.name + ' · ' + n + '/' + obj.points.length)
        tone(440 + n * 80)
      }
      if (G.t >= duration.race || obj.progress.includes(obj.points.length)) return winner(obj.progress)
    } else if (obj.kind === 'bomb') {
      if (holder.live && G.t >= obj.deadline) crash(holder, 'Bomba', obj.passer)
      const live = G.p.filter(p => p.live)
      if (live.length <= 1) {
        obj.holder = -1
        return live.map(p => p.i)
      }
      if (!holder.live) {
        obj.holder = live[rand(live.length)].i
        obj.passer = null
        obj.deadline = G.t + duration.bomb
        obj.lock = G.t + 1500
        note('Yeni bomba · ' + G.p[obj.holder].name)
      } else if (G.t >= obj.lock) {
        const next = contact(holder, live)
        if (next) {
          obj.passer = holder.i
          obj.holder = next.i
          obj.lock = G.t + 1500
          note(holder.name + ' → ' + next.name + ' · Bomba')
          tone(280)
        }
      }
    }
    return null
  }

  function target(p) {
    const obj = G.obj
    if (obj.kind === 'race') return obj.points[obj.progress[p.i]]
    const holder = G.p[obj.holder]
    if (!holder) return obj.crown
    if (p !== holder) return { x:holder.x, y:holder.y, avoid:obj.kind === 'bomb' }
    const nearest = G.p.filter(a => a.live && a !== p).sort((a, b) => distance(p, a) - distance(p, b))[0]
    return nearest && { x:nearest.x, y:nearest.y, avoid:obj.kind === 'king' }
  }

  function status(p) {
    const obj = G.obj
    if (obj?.kind === 'king')
      return (p.i === obj.holder ? 'Taç · ' : '') + (obj.held[p.i] / 1000).toFixed(1).replace('.', ',') + ' sn'
    if (obj?.kind === 'race') return obj.progress[p.i] + '/' + obj.points.length + ' kapı'
    if (obj?.kind === 'bomb' && obj.holder === p.i) return 'Bomba'
    return ''
  }

  function hint() {
    const obj = G.obj
    if (!obj) return ''
    const left = Math.max(0, Math.ceil(((obj.deadline || duration[obj.kind]) - G.t) / 1000))
    const name = G.p[obj.holder]?.name
    if (obj.kind === 'king') return left + ' sn · ' + (name ? 'Taç · ' + name : 'Tacı kap')
    if (obj.kind === 'race') return left + ' sn · Kapıları sırayla geç'
    if (obj.kind === 'bomb' && name) return left + ' sn · Bomba · ' + name
    return ''
  }

  function paint(state, ctx) {
    const obj = state.obj
    if (!obj) return
    ctx.save()
    ctx.lineWidth = 2
    ctx.font = 'bold 16px system-ui'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    const arc = (point, r, color, start = 0, end = Math.PI * 2) => {
      ctx.strokeStyle = color
      ctx.beginPath()
      ctx.arc(point.x * 10 + 5, point.y * 10 + 5, r, start, end)
      ctx.stroke()
    }
    if (obj.kind === 'race') {
      obj.points.forEach((point, i) => {
        const active = state.p.filter(p => obj.progress[p.i] === i)
        arc(point, 17, active.length ? '#fff6bb' : '#9096be')
        ctx.fillStyle = '#141529cc'
        ctx.fill()
        ctx.fillStyle = active.length ? '#fff6bb' : '#bdc2e8'
        ctx.fillText(i + 1, point.x * 10 + 5, point.y * 10 + 5)
        ctx.lineWidth = 4
        const angle = Math.PI * 2 / Math.max(1, active.length)
        active.forEach((p, j) => arc(point, 22, p.color, j * angle, (j + 1) * angle - 0.06))
        ctx.lineWidth = 2
      })
    } else if (obj.kind === 'king' || (obj.kind === 'bomb' && obj.holder >= 0)) {
      const king = obj.kind === 'king', holder = state.p[obj.holder], point = holder || obj.crown
      const color = king ? '#ffdc56' : '#ff606a'
      arc(point, 20, color)
      const x = Math.max(14, Math.min(ctx.canvas.width - 14, point.x * 10 + 5))
      const y = point.y * 10 + 5
      ctx.translate(x, y + (holder ? (y > ctx.canvas.height - 44 ? -32 : 29) : 0))
      ctx.strokeStyle = '#191629'
      ctx.fillStyle = color
      ctx.lineWidth = 3
      ctx.beginPath()
      if (king) {
        ctx.moveTo(-10, 8); ctx.lineTo(-13, -7); ctx.lineTo(-5, 0)
        ctx.lineTo(0, -10); ctx.lineTo(5, 0); ctx.lineTo(13, -7); ctx.lineTo(10, 8)
      } else {
        ctx.arc(0, 0, 13, 0, Math.PI * 2)
      }
      ctx.closePath()
      ctx.stroke()
      ctx.fill()
      if (!king) {
        ctx.fillStyle = '#210b17'
        ctx.fillText(Math.max(0, Math.ceil((obj.deadline - state.t) / 1000)), 0, 0)
      }
    }
    ctx.restore()
  }

  return { start, tick, target, status, hint, paint, reachable, marker, contact, winner }
})()
