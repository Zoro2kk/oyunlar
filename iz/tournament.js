'use strict'

// Keep the bracket on the host's game state, so guests see the same fixtures.
const tournament = {
  stage: ['1. yarı final','2. yarı final','Final'],
  start(results) {
    const round = results.length
    const pair = round < 2 ? [2*round, 2*round+1] : results.slice()
    G.bracket = {round, pair, results}
    const slots = G.p.slice(0,2).map(({x,y,d}) => ({x,y,d}))
    G.trail = createTrail()
    for (const p of G.p) {
      const index = pair.indexOf(p.i)
      p.waiting = index < 0
      p.live = !p.waiting
      if (p.live) {
        Object.assign(p,slots[index])
        mark(p)
      }
    }
  },
  hint() {
    const {round,pair} = G.bracket
    return this.stage[round]+' · '+pair.map(i=>G.p[i].name).join(' – ')
  },
  next() {
    if (G.winner < 0) return 'Eşleşmeyi tekrarla'
    return this.stage[G.bracket.results.length]+' ▸'
  },
  draw() {
    const board = by('bracket')
    board.replaceChildren()
    board.hidden = !G.bracket || mode === 'run'
    if (board.hidden) return
    const {round,results} = G.bracket
    const fixtures = [[0,1],[2,3],[results[0],results[1]]]
    fixtures.forEach((pair,i)=>{
      const match = document.createElement('div')
      match.className = i===round ? 'now' : ''
      const heading = document.createElement('small')
      heading.textContent = this.stage[i]
      match.append(heading)
      for (const id of pair) {
        const name = document.createElement('span')
        const player = G.p[id]
        name.textContent = player ? (results[i]===id?'✓ ':'')+player.name : '—'
        if (player) name.style.color = player.color
        if (results[i]!=null && results[i]!==id) name.style.opacity = 0.55
        match.append(name)
      }
      board.append(match)
    })
  }
}
