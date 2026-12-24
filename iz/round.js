'use strict'

function setupPresets() {
  const presets = [
    ['Klasik', 'Sabit hız · Güç yok', ['jump'], 15],
    ['Yıldırım', 'Hızlanma · Daralan alan', ['jump', 'fast', 'shrink'], 15],
    ['Kaos', 'Güçler · Rastgele engeller', ['jump', 'power', 'chaos', 'blocks', 'shuffle'], 10]
  ]
  const group = document.createElement('div')
  group.className = 'group presets'
  body.querySelector('p').after(group)
  for (const [name, description, enabled, interval] of presets) {
    const button = document.createElement('button')
    button.innerHTML = name+'<small>'+description+'</small>'
    button.onclick = () => {
      for (const key of ['jump','botJump','power','chaos','shuffle','blocks','dark','endless','shrink','fast'])
        by('o'+key).checked = enabled.includes(key)
      if (!enabled.includes('power')) by('oinventory').checked=false
      by('interval').value = interval
      for (const item of group.children) item.setAttribute('aria-pressed', String(item === button))
    }
    group.append(button)
  }
  body.onchange = () => {
    for (const item of group.children) item.setAttribute('aria-pressed', 'false')
  }
}

// Resolve every collision against the same board before removing anyone's trail.
function resolveDeaths(moves) {
  const events = [], triggered = new Set()
  for (const m of moves) {
    const {p,x,y} = m
    const clash = moves.some(a => a !== m && a.x === x && a.y === y)
    const mine = G.mines.find(a => a.x===x && a.y===y && p.i!==a.owner &&
      (O.game!=='teams' || p.i%2!==a.owner%2))
    if (mine) triggered.add(mine)
    if (!m.dead && !clash) {
      if (!mine) continue
      if (p.shield) {
        p.shield=false
        note(p.name+' · Kalkan mayını durdurdu')
        continue
      }
    }
    let reason, killer
    if (!inside(x,y)) reason = inside(x,y,0) ? 'Daralan alan' : 'Arena sınırı'
    else if (solid(x,y)) {
      const wall=G.blocks.find(b=>b.until&&x>=b.x&&x<b.x+b.w&&y>=b.y&&y<b.y+b.h)
      reason=wall?'Geçici duvar':'Duvar'
      if (wall && wall.owner!==p.i && (O.game!=='teams'||wall.owner%2!==p.i%2)) {
        killer=wall.owner
        G.p[killer].kills++
      }
    }
    else if (clash || moves.some(a => a.p.x === x && a.p.y === y && a.x === p.x && a.y === p.y))
      reason = 'Kafa kafaya çarpışma'
    else if (mine) {
      reason='Mayın'
      killer=mine.owner
      G.p[killer].kills++
    }
    else {
      const rival = G.p.find(a => a.live && a !== p && a.x === x && a.y === y)
      const owner = rival?.i ?? G.trail[key(x,y)]?.[0]
      if (owner === p.i) reason = 'Kendi izi'
      else if (O.game==='teams' && owner!=null && owner%2===p.i%2) reason='Takım arkadaşı'
      else if (owner != null) {
        killer = owner
        G.p[owner].kills++
        reason = rival ? 'Çarpışma' : 'Rakip izi'
      } else reason = 'Çarpışma'
    }
    events.push({t:G.t, victim:p.i, killer, reason, x, y})
  }
  if(O.game==='territory'){
    const down=new Set(events.map(e=>e.victim)),cut=new Map()
    for(const {p,x,y} of moves){
      if(down.has(p.i))continue
      const owner=G.trail[key(x,y)]?.[0]
      if(owner==null||owner===p.i||down.has(owner)||cut.has(owner))continue
      const victim=G.p[owner]
      if(!victim.live||(victim.x===x&&victim.y===y))continue
      cut.set(owner,p.i)
      const gained=G.obj.counts[owner]
      if(gained)note(p.name+' · +'+gained+' kare')
      events.push({t:G.t,victim:owner,killer:p.i,reason:'Kuyruk kesildi',x:victim.x,y:victim.y})
      p.kills++
    }
    territory.transfer(cut)
  }
  if (events.length) {
    G.deaths.push(...events)
    replay.capture(G, events, moves)
  }
  if (triggered.size) G.mines=G.mines.filter(m=>!triggered.has(m))
  for (const event of events) die(G.p[event.victim])
}

function elimination(event) {
  const name = G.p[event.victim].name
  const returns=challenges.has(O.game)||['king','race','territory','lives'].includes(O.game)
  return event.killer == null ? name+(returns?' · ':' elendi · ')+event.reason
    : G.p[event.killer].name+' → '+name+' · '+event.reason
}

function roundPanel() {
  const ended = mode === 'round' || mode === 'end'
  const recent = G.deaths || []
  by('details').hidden = !ended || !G.totals
  by('result').hidden = !ended || (!recent.length && !G.obj)
  by('replay').hidden = !ended || !replay.clips.length
  const summary = ended && G.obj
    ? G.p.map(p=>p.name+' · '+modeStatus(p)).join('   /   ') : ''
  text('result',summary || recent.slice(-3).map(elimination).join('\n'))
  text('feed', recent.filter(e => G.t-e.t < 3200).map(elimination).join('\n'))
}
function showStats() {
  show('İstatistikler', '<nav><button id="thisRound">Bu tur</button><button id="allRounds">Maç toplamı</button></nav>'+
    '<div class="scroll"><table><thead><tr><th>Oyuncu</th><th>Süre</th><th>Eleme</th><th>Güç</th><th>Atlama</th><th>Puan</th></tr></thead><tbody></tbody></table></div>'+
    '<h4>Bu turdaki elemeler</h4><div id="events"></div>')
  function fill(all) {
    by('thisRound').setAttribute('aria-pressed',String(!all))
    by('allRounds').setAttribute('aria-pressed',String(all))
    const table = $('tbody')
    table.replaceChildren()
    for (const p of G.p) {
      const row = table.insertRow(), s = all ? G.totals[p.i] : p
      const time = all ? s.time : p.time ?? p.out ?? G.t
      const points = all ? score[p.i] : Number(G.winners?.includes(p.i) ?? (p.i === G.winner))
      for (const value of [p.name, (time/1000).toFixed(2)+' sn', s.kills, s.pickups, s.jumps, points])
        row.insertCell().textContent = value
      row.cells[0].style.color = p.color
    }
  }
  click('thisRound',()=>fill(false))
  click('allRounds',()=>fill(true))
  fill(mode === 'end')
  text('events', G.deaths.map(e => (e.t/1000).toFixed(2)+' sn   '+elimination(e)).join('\n') || 'Bu turda kimse elenmedi.')
}

// History is local to each browser. Never attach frames to G or send them over the network.
const replay = {
  frames: [], clips: [],
  start(state) {
    this.frames = []
    this.clips = []
    this.state = state
    if (dialog.open && (by('film') || by('events'))) dialog.close()
  },
  capture(state, events = [], moves = [], received = false) {
    if (state !== this.state) return
    // Trail entries, items and gates are immutable. Only the collections change.
    const frame = {
      obj:state.obj?.kind==='territory' ? territory.snapshot(state) : structuredClone(state.obj),
      mines:state.mines?.slice(), clones:state.clones?.slice(),
      t:state.t, r:state.r, gates:state.gates, gateIds:state.gateIds, items:state.items.slice(),
      blocks:O.map === 2 ? state.blocks.map(b=>({...b})) : state.blocks,
      // Guest snapshots use copy-on-write. Only the host mutates its trail.
      trail:received?state.trail:{...state.trail}, p:state.p.map(p=>({...p, q:p.q.slice(), inventory:p.inventory?.slice()}))
    }
    // At impact the live positions still belong to the previous step.
    for (const {p,x,y} of moves) {
      const actor = frame.p[p.i]
      actor.x = Math.max(0, Math.min(cols-1, x))
      actor.y = Math.max(0, Math.min(rows-1, y))
    }
    if (this.frames.at(-1)?.t === frame.t) this.frames.pop()
    this.frames.push(frame)
    while (this.frames.length > 1 && this.frames[1].t <= frame.t-5000) this.frames.shift()
    if (events.length) {
      this.clips.push({frames:this.frames.slice(), events})
      if (this.clips.length>6) this.clips.shift()
    }
  },
  receive(state) {
    // Guests only have the snapshots actually received from the host.
    if (!this.state || this.state.serial !== state.serial || this.state.t > state.t) this.start(state)
    const old = this.state.deaths.length
    this.state = state
    if (state.t !== this.frames.at(-1)?.t) this.capture(state, state.deaths.slice(old),[],true)
  }
}

function showReplay() {
  const clips = replay.clips
  if (!clips.length) return
  show('Eleme tekrarı', '<select id="clip" aria-label="Eleme"></select><canvas id="film"></canvas>'+
    '<nav class="transport"><button id="toggle"></button><input type="range" id="seek" aria-label="Tekrar zamanı" min="0" step="1">'+
    '<output id="elapsed"></output><select id="speed" aria-label="Oynatma hızı"><option value="0.5">0,5×</option><option value="1" selected>1×</option></select></nav>')
  const film = by('film'), ctx = film.getContext('2d'), select = by('clip'), seek = by('seek')
  film.width = canvas.width
  film.height = canvas.height
  clips.forEach(({events}, i) => select.add(new Option(events.map(elimination).join(' / '), i)))
  let frames, events, duration, position, last, raf, drawn
  function draw() {
    const stamp = frames.at(-1).t-duration+position
    const snap = frames.findLast(f => f.t <= stamp) || frames[0]
    if (snap !== drawn) {
      drawn = snap
      cache = ''
      paint(snap, ctx, 'run')
      cache = ''
    }
    if (position >= duration) {
      for (const e of events) {
        const x = Math.max(10,Math.min(film.width-10,e.x*10+5))
        const y = Math.max(10,Math.min(film.height-10,e.y*10+5))
        ctx.beginPath()
        ctx.arc(x,y,15,0,Math.PI*2)
        ctx.strokeStyle = '#ff557a'
        ctx.lineWidth = 5
        ctx.stroke()
      }
    }
    seek.value = position
    text('elapsed', (position/1000).toFixed(1)+' / '+(duration/1000).toFixed(1)+' sn')
  }
  function stop() {
    cancelAnimationFrame(raf)
    raf = null
    if (film.isConnected) text('toggle',position >= duration ? 'Yeniden' : 'Oynat')
  }
  function tick(now) {
    if (!film.isConnected || !dialog.open) return
    position = Math.min(duration, position + Math.max(0,now-last)*Number(by('speed').value))
    last = now
    draw()
    if (position >= duration) stop()
    else raf = requestAnimationFrame(tick)
  }
  function run() {
    if (position >= duration) position = 0
    last = performance.now()
    text('toggle','Duraklat')
    raf = requestAnimationFrame(tick)
  }
  select.onchange = () => {
    stop()
    const clip = clips[select.selectedIndex]
    drawn = null
    frames = clip.frames
    events = clip.events
    duration = Math.min(5000, frames.at(-1).t-frames[0].t)
    seek.max = duration
    position = 0
    draw()
    run()
  }
  seek.oninput = () => { position = Number(seek.value); stop(); draw() }
  click('toggle', () => raf == null ? run() : stop())
  dialog.addEventListener('close',stop,{once:true})
  select.selectedIndex = clips.length-1
  select.onchange()
}
