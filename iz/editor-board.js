'use strict'

// The editor snaps walls to 2×2 tiles, but portal centers to individual cells.
function createEditorBoard(changed, message) {
  const board = by('board'), ctx = board.getContext('2d')
  board.width = cols*10
  board.height = rows*10
  const mirror = by('symmetry'), tools = by('mapTools').querySelectorAll('[data-tool]')
  const histories = new WeakMap()
  const tips = {
    wall:'Sürükleyerek çiz. Duvarın üstünden başlarsan silersin.',
    line:'İki nokta arasında düz bir duvar çizmek için sürükle.',
    box:'Dikdörtgenin iki köşesi arasında sürükle.',
    erase:'Duvarları silmek için sürükle. Bir halkayı silersen çifti de silinir.',
    gate:'İlk halkayı yerleştir. Her çift için iki ayrı noktaya tıkla.'
  }
  let map, layout, reserved, history, walls, gates
  let tool = 'wall', stroke, pending, hover

  function select(design, base) {
    map = design
    layout = base
    reserved = startZone(base.p.map(p => [p.x,p.y,p.d]))
    if (map) {
      if (!histories.has(map)) histories.set(map,{past:[],future:[]})
      history = histories.get(map)
    }
    hover = null
    reset()
  }
  function reset() {
    pending = stroke = null
    walls = new Set(map?.walls)
    gates = map ? map.gates.slice() : layout.gates
    refresh()
  }
  function refresh() {
    for (const button of tools) button.setAttribute('aria-pressed',button.dataset.tool===tool)
    by('undo').disabled = !pending && !history?.past.length
    by('redo').disabled = !!pending || !history?.future.length
    by('clear').disabled = !pending && !walls.size && !gates.length
    mirror.disabled = tool==='gate'
    board.classList.toggle('drawing',!!map)
    text('drawTip',pending ? 'Şimdi ikinci halkayı yerleştir. İptal için Esc.' : tips[tool])
    text('mapStats',(map ? walls.size+' duvar' : layout.blocks.length+' engel')+'   ·   '+gates.length/2+' portal çifti')
    paint()
  }
  // A complete drag, shape or pair is one history step. Snapshots only
  // reference immutable arrays so a long drawing session stays bounded.
  const snapshot = () => ({walls:map.walls,gates:map.gates})
  function commit() {
    stroke = null
    if (walls.size===map.walls.length && map.walls.every(k=>walls.has(k)) &&
        gates.length===map.gates.length && gates.every((p,i)=>p===map.gates[i])) {
      reset()
      return
    }
    history.past.push(snapshot())
    if (history.past.length>60) history.past.shift()
    history.future.length=0
    map.walls = [...walls].sort((a,b)=>a-b)
    map.gates = gates
    reset()
    changed()
  }
  function travel(redo) {
    if (!map) return
    if (stroke || pending) return reset()
    const {past,future} = history
    const next = (redo ? future : past).pop()
    if (!next) return
    ;(redo ? past : future).push(snapshot())
    Object.assign(map,next)
    reset()
    changed()
  }
  click('undo',()=>travel(false))
  click('redo',()=>travel(true))
  click('clear',()=>{
    walls.clear()
    gates = []
    commit()
  })
  for (const button of tools) button.onclick = () => {
    tool = button.dataset.tool
    message('')
    reset()
  }
  mirror.onchange = paint

  const tile = ([x,y]) => key(x-x%2,y-y%2)
  function eachTile(point, visit) {
    const [x,y] = point
    const horizontal = ['x','xy'].includes(mirror.value)
    const vertical = ['y','xy'].includes(mirror.value)
    for (const a of horizontal ? [x,cols-1-x] : [x])
      for (const b of vertical ? [y,rows-1-y] : [y]) visit(tile([a,b]))
  }
  function stamp(point) {
    eachTile(point,k=>{
      const gate = gates.findIndex(p=>tile(p)===k)
      if (stroke.erase) {
        walls.delete(k)
        if (gate>=0) gates.splice(gate-gate%2,2)
      } else if (gate<0) walls.add(k)
    })
  }
  function segment([x,y],[u,v]) {
    x -= x%2
    y -= y%2
    u -= u%2
    v -= v%2
    const steps = Math.max(1,Math.abs(u-x)/2,Math.abs(v-y)/2)
    for (let i=0;i<=steps;i++)
      stamp([x+2*Math.round((u-x)*i/(2*steps)),y+2*Math.round((v-y)*i/(2*steps))])
  }
  function draw(point) {
    if (tool==='line' || tool==='box') {
      walls = new Set(map.walls)
      const [x,y] = stroke.start, [u,v] = point
      if (tool==='line') segment(stroke.start,point)
      else {
        segment([x,y],[u,y])
        segment([u,y],[u,v])
        segment([u,v],[x,v])
        segment([x,v],[x,y])
      }
    } else segment(stroke.last,point)
    stroke.last = point
    paint()
  }
  function addGate(point) {
    if (gates.length>=8) return message('Dört çift dolu. Önce silgiyle bir çifti kaldır.')
    if (walls.has(tile(point))) return message('Portal için duvarsız bir kare seç.')
    if (reserved.has(key(...point))) return message('Başlangıç yolu açık kalmalı. Başka bir kare seç.')
    const nearby = ([a,b]) => Math.hypot(a-point[0],b-point[1])<4
    if (gates.some(nearby) || pending && nearby(pending))
      return message('Halkalar arasında en az 4 kare bırak.')
    if (!pending) {
      pending = point
      refresh()
    } else {
      gates.push(pending,point)
      commit()
    }
  }
  function cell(e) {
    const r = board.getBoundingClientRect()
    const index = (value,max) => Math.min(max-1,Math.max(0,Math.floor(value*max)))
    return [index((e.clientX-r.left)/r.width,cols),index((e.clientY-r.top)/r.height,rows)]
  }
  board.onpointerdown = e=>{
    if (!map || e.button!==0 || !e.isPrimary || stroke) return
    const point = cell(e)
    message('')
    hover = point
    if (tool==='gate') return addGate(point)
    board.setPointerCapture(e.pointerId)
    stroke = {id:e.pointerId,start:point,last:point,erase:tool==='erase' || tool==='wall' && walls.has(tile(point))}
    draw(point)
  }
  board.onpointermove = e=>{
    if (!e.isPrimary) return
    hover = cell(e)
    if (stroke?.id===e.pointerId) draw(hover)
    else paint()
  }
  board.onpointerleave = ()=>{hover=null;paint()}
  board.onpointerup = e=>{
    if (stroke?.id!==e.pointerId) return
    draw(cell(e))
    commit()
  }
  board.onpointercancel = board.onlostpointercapture = e=>{
    if (stroke?.id===e.pointerId) reset()
  }

  function paint() {
    paintEditorGrid(ctx,layout,map,walls,gates,reserved,mirror.disabled?'none':mirror.value)
    text('mapPos',hover ? 'X '+hover[0]+'   Y '+hover[1] : cols+' × '+rows)
    if (!map) return
    if (pending) ring(ctx,pending,gates.length/2)
    if (!hover) return
    if (tool==='gate') {
      ctx.strokeStyle = '#fff'
      ctx.lineWidth = 2
      ctx.strokeRect(hover[0]*10,hover[1]*10,10,10)
    } else {
      ctx.fillStyle = tool==='erase' || stroke?.erase ? '#ff7083ad' : '#cbff5b9c'
      eachTile(hover,k=>ctx.fillRect(k%cols*10,Math.floor(k/cols)*10,20,20))
    }
  }
  function shortcut(e) {
    if (e.code==='Escape' && (stroke || pending)) {
      e.preventDefault()
      reset()
      return true
    }
    if (!map || !(e.ctrlKey || e.metaKey) || e.altKey || /INPUT|TEXTAREA/.test(e.target.tagName)) return
    if (e.code==='KeyZ' || e.code==='KeyY') {
      e.preventDefault()
      travel(e.shiftKey || e.code==='KeyY')
      return true
    }
  }
  return {select,shortcut,get unfinished(){return !!pending || !!stroke}}
}

function ring(ctx,[x,y],index) {
  const cx = x*10+5, cy = y*10+5
  ctx.save()
  ctx.fillStyle = '#0b1028'
  ctx.strokeStyle = portals.colors[index]
  ctx.lineWidth = 3
  ctx.beginPath()
  ctx.arc(cx,cy,15,0,Math.PI*2)
  ctx.fill()
  ctx.stroke()
  ctx.fillStyle = ctx.strokeStyle
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.font = 'bold 17px system-ui'
  ctx.fillText(index+1,cx,cy)
  ctx.restore()
}

function paintEditorGrid(ctx,layout,map,walls,gates,reserved,mirror) {
  const w = ctx.canvas.width, h = ctx.canvas.height
  ctx.fillStyle = '#0d1026'
  ctx.fillRect(0,0,w,h)
  ctx.fillStyle = '#343953'
  for (let x=0;x<=w;x+=20) for (let y=0;y<=h;y+=20) ctx.fillRect(x-1,y-1,2,2)
  if (map && mirror!=='none') {
    ctx.save()
    ctx.setLineDash([6,6])
    ctx.lineWidth = 2
    ctx.strokeStyle = '#ccff5b70'
    ctx.beginPath()
    if (mirror.includes('x')) {ctx.moveTo(w/2,0);ctx.lineTo(w/2,h)}
    if (mirror.includes('y')) {ctx.moveTo(0,h/2);ctx.lineTo(w,h/2)}
    ctx.stroke()
    ctx.restore()
  }
  function block(x,y,width,height,color) {
    ctx.fillStyle = color
    ctx.fillRect(x*10+1,y*10+1,width*10-2,height*10-2)
    ctx.fillStyle = '#23154980'
    ctx.fillRect(x*10+4,y*10+4,width*10-8,height*10-8)
  }
  for (const b of layout.blocks) {
    if (map && gates.some(([x,y])=>x>=b.x && x<b.x+b.w && y>=b.y && y<b.y+b.h)) continue
    block(b.x,b.y,b.w,b.h,b.v || map?'#ff9c74':'#b599ff')
  }
  for (const k of walls) {
    ctx.globalAlpha = protectedTile(k,reserved) ? .22 : 1
    block(k%cols,Math.floor(k/cols),2,2,'#b599ff')
  }
  ctx.globalAlpha = 1
  for (let i=0;i<gates.length;i+=2) {
    const a = gates[i], b = gates[i+1]
    ctx.save()
    if (map && (reserved.has(key(...a)) || reserved.has(key(...b)))) ctx.globalAlpha = .28
    ctx.strokeStyle = portals.colors[i/2]+'99'
    ctx.lineWidth = 2
    ctx.setLineDash([5,7])
    ctx.beginPath()
    ctx.moveTo(a[0]*10+5,a[1]*10+5)
    ctx.lineTo(b[0]*10+5,b[1]*10+5)
    ctx.stroke()
    ctx.setLineDash([])
    ring(ctx,a,i/2)
    ring(ctx,b,i/2)
    ctx.restore()
  }
  for (const p of layout.p) {
    ctx.save()
    ctx.translate(p.x*10+5,p.y*10+5)
    ctx.rotate(p.d*Math.PI/2)
    ctx.fillStyle = p.color+'16'
    ctx.fillRect(-35,-25,240,50)
    ctx.strokeStyle = p.color+'69'
    ctx.setLineDash([5,6])
    ctx.lineWidth = 2
    ctx.strokeRect(-35,-25,240,50)
    ctx.fillStyle = p.color
    ctx.beginPath()
    ctx.moveTo(17,0)
    ctx.lineTo(-12,-13)
    ctx.lineTo(-6,0)
    ctx.lineTo(-12,13)
    ctx.fill()
    ctx.restore()
  }
}
