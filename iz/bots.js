'use strict'

// Keep pathfinding scratch space out of G: it belongs to the host, not the replay or network.
const brain = (() => {
  const levels = [
    { area: 8,   noise: 7,   pursuit: 0, reach: 3  }, // Kolay
    { area: 40,  noise: 3,   pursuit: 0, reach: 10 }, // Normal
    { area: 96,  noise: 1.6, pursuit: 4, reach: 16 }, // Zor
    { area: 180, noise: 1.2, pursuit: 8, reach: 24 }  // Usta
  ]
  let walls, seen, queue, distance, route

  function prepare() {
    const n = cols * rows
    if (!walls || walls.length !== n) {
      walls = new Uint8Array(n)
      seen = new Uint8Array(n)
      queue = new Uint16Array(n)
      distance = new Uint16Array(n)
      route = new Int16Array(n)
    }
    walls.fill(0)
    for (const b of G.blocks) {
      for (let y = b.y; y < b.y + b.h; ++y)
        walls.fill(1, key(b.x, y), key(b.x + b.w, y))
    }
    for (const p of G.p) if (p.live) walls[key(p.x, p.y)] = 1
  }

  return function brain(p) {
    const skill = levels[p.level] || levels[1]
    prepare()
    const gates = G.gates.every(([x, y]) => inside(x, y))
      ? G.gates.map(([x, y]) => key(x, y)) : []
    const exit = k => k === gates[0] ? gates[1] : k === gates[1] ? gates[0] : k
    const land = G.obj?.kind === 'territory'
    const target = land ? territory.target(p)
      : ['king', 'race', 'bomb'].includes(G.obj?.kind) ? objectives.target(p)
      : typeof modeTarget === 'function' ? modeTarget(p) : null
    const crossed = k => G.trail[k] && !(land && territory.canCross(p, k % cols, Math.floor(k / cols)))
    const free = k => !walls[k] && !crossed(k)
    const rivals = G.p.filter(a => a !== p && a.live)
    const canJump = O.jump && p.cd <= G.t
    const ghost = p.ghost > G.t
    const period = p.period || 95
    const shrink = O.shrink && G.r < rows / 2 - 10 && 15000 - G.t % 15000 <= period * 4
    const items = target ? [] : O.dark ? G.items.filter(a =>
      G.p.some(b => b.live && Math.hypot(a.x - b.x, a.y - b.y) <= 12)) : G.items

    // Work backwards from the scoring zone. Each legal first move can now
    // compare the same route around a bend, including a portal's remote exit.
    if (target && !target.avoid && !land) {
      route.fill(-1)
      let count = 0
      for (let x = target.x - 2; x <= target.x + 2; ++x) {
        for (let y = target.y - 2; y <= target.y + 2; ++y) {
          if (!inside(x, y) || (x - target.x) ** 2 + (y - target.y) ** 2 > 4) continue
          const k = key(x, y)
          if (!free(k)) continue
          queue[count++] = k
          route[k] = 0
        }
      }
      const start = key(p.x, p.y)
      for (let head = 0; head < count; ++head) {
        const k = queue[head], entry = exit(k)
        const x = entry % cols, y = Math.floor(entry / cols)
        if (route[start] >= 0 && route[k] > route[start] + 4) break
        for (let d = 0; d < 4; ++d) {
          const a = x + dx[d], b = y + dy[d], next = key(a, b)
          if (!inside(a, b) || route[next] >= 0 || (next !== start && !free(next))) continue
          route[next] = route[k] + 1
          if (next !== start) queue[count++] = next
        }
      }
    }
    function guidance(x, y) {
      const old = Math.hypot(p.x - target.x, p.y - target.y)
      const next = Math.hypot(x - target.x, y - target.y)
      if (target.avoid) return 6 * (Math.min(15, next) - Math.min(15, old))
      if (land) return 22 * Math.sign(old - next)
      const from = route[key(p.x, p.y)], to = route[key(x, y)]
      if (to < 0 && from >= 0) return -22
      if (to >= 0 && from < 0) return 18
      const delta = to < 0 ? old - next : from - to
      return 7 * Math.max(-3, Math.min(3, delta)) + (to === 0 ? 12 : 0)
    }

    // A long clear lane can still be a trap. Count distinct reachable cells,
    // stopping once there is enough room for this difficulty.
    function space(start) {
      seen.fill(0)
      seen[start] = 1
      queue[0] = start
      distance[start] = 0
      let length = 1, reward = 0
      for (let head = 0; head < length && length < skill.area; ++head) {
        const k = queue[head], x = k % cols, y = Math.floor(k / cols)
        for (const item of items) {
          if (Math.abs(item.x - x) <= 1 && Math.abs(item.y - y) <= 1)
            reward = Math.max(reward, 14 - 2 * distance[k])
        }
        for (let d = 0; d < 4; ++d) {
          const a = x + dx[d], b = y + dy[d]
          if (!inside(a, b)) continue
          const next = exit(key(a, b))
          if (seen[next] || !free(next)) continue
          seen[next] = 1
          queue[length++] = next
          distance[next] = distance[k] + 1
        }
      }
      return Math.min(1, length / skill.area) * 32 + reward - (length < 3 ? 60 : 0)
    }

    // Estimate interception points from the visible heading. Never read queued inputs.
    const threats = new Set(), cuts = []
    for (const a of rivals) {
      for (const d of [a.d, (a.d + 1) % 4, (a.d + 3) % 4]) {
        const x = a.x + dx[d], y = a.y + dy[d]
        if (inside(x, y)) threats.add(exit(key(x, y)))
      }
      for (let i = 1; i <= skill.pursuit; ++i) {
        const x = a.x + dx[a.d] * i, y = a.y + dy[a.d] * i
        if (!inside(x, y) || !free(key(x, y)) || exit(key(x, y)) !== key(x, y)) break
        if (i >= 2) cuts.push({ x, y, arrival: (i - 1) * (a.period || 95) })
      }
    }

    function tactics(x, y) {
      const dist = a => Math.abs(x - a.x) + Math.abs(y - a.y)
      let target = 0, cut = 0
      for (const item of items) target = Math.max(target, skill.reach - dist(item))
      for (const a of cuts) {
        const n = dist(a)
        if (n * period < a.arrival) cut = Math.max(cut, 11 - n)
      }
      return target + cut
    }

    let best = -Infinity, direction = p.d, jump = false
    function consider(d, k, leap) {
      const end = exit(k)
      if (walls[end] || (crossed(end) && !ghost && !p.shield)) return
      const x = end % cols, y = Math.floor(end / cols)
      let score = space(end) + (target ? guidance(x, y) : tactics(x, y)) + Math.random() * skill.noise
      if (threats.has(end)) score -= 160
      if (shrink && !inside(x, y, G.r + 2)) score -= 80
      if (leap) score -= 5
      if (crossed(end) && !ghost) score -= 8
      if (skill === levels[3]) {
        // Keep room to turn when approaching the edge of the arena.
        const margin = Math.min(x, y, cols - 1 - x, rows - 1 - y) - G.r
        score += Math.min(margin, 5) * 0.7
      }
      if (d === p.d) score += 0.65
      if (score > best) {
        best = score
        direction = d
        jump = leap
      }
    }

    for (const d of [p.d, (p.d + 1) % 4, (p.d + 3) % 4]) {
      const x = p.x + dx[d], y = p.y + dy[d], k = key(x, y)
      if (!inside(x, y)) continue
      consider(d, k, false)
      // A turn and a jump can be made on the same tick, including at a portal.
      if (canJump && crossed(k) && !walls[k] && inside(x + dx[d], y + dy[d])) {
        const landing = key(x + dx[d], y + dy[d])
        if (free(landing)) consider(d, landing, true)
      }
    }
    p.d = direction
    p.jump = jump
  }
})()
