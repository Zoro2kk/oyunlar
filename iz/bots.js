'use strict'

function botOpponent(p, owner) {
  return owner !== p.i && (O.game !== 'teams' || owner % 2 !== p.i % 2)
}

// Both slots compete for one action per move. Reserve escapes for real danger,
// and use the same input handler as a player so cooldowns and failures apply.
function useBotInventory(p) {
  if (!O.power || !O.inventory || !p.live || !p.bot || p.emp > G.t || !p.inventory?.some(id => id != null)) return
  const rivals = G.p.filter(a => a.live && botOpponent(p, a.i))
  const distance = a => Math.hypot(a.x - p.x, a.y - p.y)
  const close = rivals.some(a => distance(a) <= 15)
  const chasing = rivals.some(a => distance(a) <= 12 &&
    (a.x - p.x) * dx[p.d] + (a.y - p.y) * dy[p.d] < 0)
  const mined = (x, y) => G.mines?.some(m => m.until > G.t && m.x === x && m.y === y && botOpponent(p, m.owner))
  let clear = 0, trails = 0, own = 0
  for (const d of [p.d, (p.d + 1) % 4, (p.d + 3) % 4]) {
    const entryX = p.x + dx[d], entryY = p.y + dy[d]
    const [x, y] = portals.exit(entryX, entryY)
    if (solid(x, y) || mined(x, y) || G.p.some(a => a.live && a.x === x && a.y === y)) continue
    const trail = G.trail[key(x, y)]
    if (!trail || p.ghost > G.t || (O.game === 'territory' && trail[0] === p.i)) clear++
    else {
      trails++
      if (trail[0] === p.i) own++
      const u = entryX + dx[d], v = entryY + dy[d]
      if (O.jump && !O.singleSlot && p.cd <= G.t && G.trail[key(entryX, entryY)] && freePath(u, v)) {
        const [a, b] = portals.exit(u, v)
        if (freePath(a, b) && !mined(a, b)) clear++
      }
    }
  }
  const trapped = !clear && !p.shield
  const threatened = clear <= 1 && trails > 0 && !p.shield
  function priority(id) {
    switch (id) {
      case 0: return clear >= 2 && !(p.turbo > G.t) ? 2 : 0
      case 1: return threatened ? 9 : 0 // Ghost
      case 2: return !p.shield ? 7 : 0
      case 3: return close && rivals.some(a => !(a.ice > G.t)) ? 4 : 0
      case 4: return threatened ? 10 : 0 // Blast
      case 5: return trapped ? 8 : 0 // Portal
      case 6: return threatened && own ? 11 : 0 // Scissors
      case 7: return !(p.magnet > G.t) && G.items.some(a => distance(a) <= 6) ? 6 : 0
      case 8: return close && rivals.some(a => !(a.reverse > G.t)) ? 4 : 0
      case 9: return trapped && canRewind(p) ? 9 : 0
      case 10: case 11: return chasing ? 5 : 0
      case 12: return close && !G.clones.some(a => a.owner === p.i) ? 3 : 0
      case 13: return close && rivals.some(a => !(a.emp > G.t)) ? 5 : 0
      default: return 0
    }
  }
  const first = priority(p.inventory[0]), second = priority(p.inventory[1])
  if (first || second) steer(p, second > first ? 6 : 5)
}

// Keep pathfinding scratch space out of G: it belongs to the host, not the replay or network.
const brain = (() => {
  const levels = [
    { area: 8,   noise: 7,   pursuit: 0, reach: 3  }, // Kolay
    { area: 40,  noise: 3,   pursuit: 0, reach: 10 }, // Normal
    { area: 96,  noise: 1.6, pursuit: 4, reach: 16 }, // Zor
    { area: 180, noise: 1.2, pursuit: 8, reach: 24 }  // Usta
  ]
  let walls, seen, queue, distance, route

  function prepare(bot) {
    const n = cols * rows
    if (!walls || walls.length !== n) {
      walls = new Uint8Array(n)
      seen = new Uint8Array(n)
      queue = new Uint16Array(n)
      distance = new Uint16Array(n)
      route = new Int16Array(n)
    }
    // 1 is impassable. 2 is a mine that can be crossed once with a shield.
    walls.fill(0)
    for (const b of G.blocks) {
      if (b.until != null && b.until <= G.t) continue
      for (let y = b.y; y < b.y + b.h; ++y)
        walls.fill(1, key(b.x, y), key(b.x + b.w, y))
    }
    for (const p of G.p) if (p.live) walls[key(p.x, p.y)] = 1
    for (const m of G.mines || []) {
      const k = key(m.x, m.y)
      if (m.until > G.t && botOpponent(bot, m.owner) && !walls[k]) walls[k] = 2
    }
  }

  return function brain(p) {
    // Reversed controls reduce foresight and delay turning even for an expert.
    const confused = p.reverse > G.t
    const skill = confused ? levels[0] : levels[p.level] || levels[1]
    prepare(p)
    const gates = portals.routes(G)
    const exit = k => gates?.get(k) ?? k
    const land = G.obj?.kind === 'territory'
    const target = confused ? null : land ? territory.target(p)
      : challenges.has(G.obj?.kind) ? challenges.target(p,skill.pursuit)
      : ['king', 'race', 'bomb'].includes(G.obj?.kind) ? objectives.target(p)
      : typeof modeTarget === 'function' ? modeTarget(p) : null
    const crossed = k => G.trail[k] && !(land && territory.canCross(p, k % cols, Math.floor(k / cols)))
    const free = k => !walls[k] && !crossed(k)
    const rivals = G.p.filter(a => a !== p && a.live)
    // Decoys look like rivals for interception, but never obstruct a free cell.
    for (const clone of G.clones || []) {
      if (clone.until > G.t && botOpponent(p, clone.owner)) rivals.push(clone)
    }
    const holding = O.power && O.inventory && O.singleSlot && p.inventory[0] != null
    const canJump = O.jump && !holding && p.cd <= G.t && !(p.emp > G.t)
    const ghost = p.ghost > G.t
    const period = p.period || 95
    // Avoid a cell that will be swept before this bot can move again.
    const nextWall = Math.max(2240,(Math.floor(G.t/320)+1)*320)
    const swept = []
    if (skill.pursuit && O.map===2 && nextWall-G.t<=period) {
      for (const b of G.blocks) if (b.v) {
        const {y} = wallStep(b)
        if (y!==b.y) swept.push({x:b.x,y:y>b.y?y+b.h-1:y,w:b.w})
      }
    }
    const shrink = O.shrink && G.r < rows / 2 - 10 && 15000 - G.t % 15000 <= period * 4
    const full = O.inventory && p.inventory?.every(id => id != null)
    const items = target || full || confused || (!O.inventory && p.emp > G.t) ? [] : O.dark ? G.items.filter(a =>
      G.p.some(b => b.live && Math.hypot(a.x - b.x, a.y - b.y) <= 12)) : G.items

    // Work backwards from the scoring zone. Each legal first move can now
    // compare the same route around a bend, including a portal's remote exit.
    const localOnly = skill === levels[0] && challenges.has(G.obj?.kind)
    if (target && !target.avoid && !land && !localOnly) {
      route.fill(-1)
      let count = 0
      // Seed every scoring tile so a nearby but sealed gem cannot win
      // over a reachable one on the other side of the arena.
      for (const goal of target.goals || [target]) {
        for (let x = goal.x - 2; x <= goal.x + 2; ++x) {
          for (let y = goal.y - 2; y <= goal.y + 2; ++y) {
            if (!inside(x, y) || (x - goal.x) ** 2 + (y - goal.y) ** 2 > 4) continue
            const k = key(x, y)
            if (!free(k) || route[k]===0) continue
            queue[count++] = k
            route[k] = 0
          }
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
      if (localOnly) return 5 * Math.sign(old-next)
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
      // Teammates are collision hazards but never interception targets.
      if (!botOpponent(p,a.i ?? a.owner)) continue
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
      const mine = walls[end] === 2
      if (walls[end] === 1 || (mine && !p.shield)) return
      if (crossed(end) && !ghost && (!p.shield || mine)) return
      const x = end % cols, y = Math.floor(end / cols)
      let score = space(end) + (target ? guidance(x, y) : tactics(x, y)) + Math.random() * skill.noise
      if (threats.has(end)) score -= 160
      if (swept.some(b=>y===b.y && x>=b.x && x<b.x+b.w)) score -= 200
      if (G.obj?.kind==='zone' && G.obj.points.length && !confused) {
        const center=G.obj.points[0]
        if (challenges.inZone(center,{x,y})) score+=12
      }
      if (shrink && !inside(x, y, G.r + 2)) score -= 80
      if (mine) score -= 45
      if (leap) score -= 5
      if (crossed(end) && !ghost) score -= 8
      if (skill === levels[3]) {
        // Keep room to turn when approaching the edge of the arena.
        const margin = Math.min(x, y, cols - 1 - x, rows - 1 - y) - G.r
        score += Math.min(margin, 5) * 0.7
      }
      if (d === p.d) score += confused ? 7 : 0.65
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
      if (canJump && crossed(k) && walls[k] !== 1 && inside(x + dx[d], y + dy[d])) {
        const landing = key(x + dx[d], y + dy[d])
        if (free(landing)) consider(d, landing, true)
      }
    }
    p.d = direction
    p.jump = jump
  }
})()
