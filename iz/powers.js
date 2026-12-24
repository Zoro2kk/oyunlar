'use strict'

// Stable IDs are used by the host, bots, saved power pools and replay frames.
const catalog = [
  ['Turbo',       '⚡', '#ffce62', '3 sn hızlan.'],
  ['Hayalet',     '◌', '#b8afff', '2 sn boyunca izlerden geç.'],
  ['Kalkan',      '⬡', '#52edff', 'Bir çarpışmayı veya mayını savuştur.'],
  ['Buz',         '❄', '#9addff', 'Rakipleri 3 sn yavaşlat.'],
  ['Patlama',     '✹', '#ff9999', '10 kare içindeki izleri sil.'],
  ['Portal',      '◎', '#8af5cb', 'Boş bir kareye ışınlan.'],
  ['Makas',       '✂', '#f5baff', 'Kendi izlerini sil.'],
  ['Mıknatıs',    '∩', '#63dbff', '5 sn boyunca 6 kareden güç topla.'],
  ['Ters kontrol','⇄', '#ffac8b', 'Rakiplerin yönlerini 3 sn tersine çevir.'],
  ['Zaman bükme', '↶', '#bc97ff', '2 sn geri dön ve son izini sil.'],
  ['Mayın',       '✸', '#ff8d98', 'Arkanda 8 sn kalan bir tuzak bırak.'],
  ['Duvar',       '▦', '#fabb65', 'Arkanda 5 sn süren bir engel kur.'],
  ['Klon',        '◈', '#7aeacc', '5 sn boyunca bir kopyan rakipleri şaşırtsın.'],
  ['EMP',         'ϟ', '#fd90e7', '3 sn boyunca rakiplerin atlamasını ve güç kullanımını engelle.']
]
const powers = catalog.map(a=>a[0]), icons = catalog.map(a=>a[1])
const powerColors = catalog.map(a=>a[2]), powerInfo = catalog.map(a=>a[3])
const intervals = [5,10,15,20,30]
const allPowers = powers.map((_,i)=>i)
function selectedPowers() {
  if (!Array.isArray(O.pool)) return allPowers
  const active = allPowers.filter(id=>O.pool.includes(id))
  return active.length ? active : allPowers
}

// Position history is local to the host. A rewind never restores score,
// checkpoints, cooldowns, lives or inventory from an earlier state.
const tracks = new WeakMap()
function recordPosition(p) {
  let path = tracks.get(p)
  if (!path) {
    path = []
    tracks.set(p,path)
  }
  const last = path.at(-1)
  if (last?.x!==p.x || last.y!==p.y || last.d!==p.d)
    path.push({t:G.t,x:p.x,y:p.y,d:p.d})
  while (path.length>1 && path[1].t<=G.t-2000) path.shift()
}
function rewindPoint(p) {
  const pos = tracks.get(p)?.findLast(a=>a.t<=G.t-2000)
  if (!pos || solid(pos.x,pos.y)) return null
  const trail = G.trail[key(pos.x,pos.y)]
  if (trail && trail[0]!==p.i) return null
  if (G.p.some(a=>a!==p && a.live && a.x===pos.x && a.y===pos.y)) return null
  if (G.mines.some(m=>m.x===pos.x && m.y===pos.y)) return null
  return pos
}
function canRewind(p) { return !!rewindPoint(p) }
function clearLoadout(p) {
  p.inventory = O.singleSlot ? [null] : [null,null]
  p.magnet = p.reverse = p.emp = 0
  tracks.delete(p)
}
function power(p,id) {
  const t = G.t
  switch (id) {
    case 0: p.turbo=t+3000; break
    case 1: p.ghost=t+2000; break
    case 2: p.shield=true; break
    case 3: case 8: case 13:
      for (const a of G.p) {
        if (!a.live || a===p || (O.game==='teams' && a.i%2===p.i%2)) continue
        if (id===3) a.ice=t+3000
        if (id===8) a.reverse=t+3000
        if (id===13) { a.emp=t+3000; a.jump=false }
      }
      break
    case 4: remove((i,x,y)=>(x-p.x)**2+(y-p.y)**2<=100); break
    case 5: {
      const target = place()
      if (!target) return false
      Object.assign(p,target)
      mark(p)
      break
    }
    case 6: remove(i=>i===p.i); break
    case 7: p.magnet=t+5000; break
    case 9: {
      const pos=rewindPoint(p)
      if (!pos) return false
      for (const [k,entry] of Object.entries(G.trail))
        if (entry[0]===p.i && entry[1]>t-2000) writeTrail(G.trail,k)
      Object.assign(p,{x:pos.x,y:pos.y,d:pos.d,q:[],jump:false})
      mark(p)
      break
    }
    case 10: case 11: case 12:
      if (!deployables.activate(p,id)) return false
      break
    default: return false
  }
  cache=''
  note(p.name+' · '+powers[id])
  tone(820)
  return true
}
function useSlot(p,slot) {
  if (!O.power || !O.inventory || p.emp>G.t) return false
  const id=p.inventory[slot]
  if (id==null) return false
  if (!power(p,id)) {
    if (!p.bot) note(id===9 ? 'Geri dönebileceğin güvenli bir konum yok.' : 'Yeterli boş alan yok.')
    return false
  }
  p.inventory[slot]=null
  return true
}
function collectPowers() {
  if (!G.items.length) return
  // Decide simultaneous pickups before applying EMP, magnet or teleport.
  const instant=[]
  for (let j=G.items.length-1;j>=0;j--) {
    const item=G.items[j]
    let best=Infinity, tied=[]
    for (const p of G.p) {
      if (!p.live || (O.inventory ? !p.inventory.includes(null) : p.emp>G.t)) continue
      const dist=(p.x-item.x)**2+(p.y-item.y)**2
      if (dist>(p.magnet>G.t?36:2) || dist>best) continue
      if (dist<best) {best=dist; tied=[]}
      tied.push(p)
    }
    if (!tied.length) continue
    const p=tied[rand(tied.length)]
    if (O.inventory) {
      const slot=p.inventory.indexOf(null)
      p.inventory[slot]=item.type
      note(p.name+' · '+powers[item.type]+' · '+(slot+1)+'. yuva')
      tone(640)
      p.pickups++
    } else {
      instant.push({p,item})
    }
    G.items.splice(j,1)
    cache=''
  }
  for (const {p,item} of instant) {
    if (power(p,item.type)) p.pickups++
    else G.items.push(item)
  }
}
function effectTimers(p,t) {
  const left = until=>Math.ceil((until-t)/1000)+' sn'
  return (p.magnet>t?' · ∩ '+left(p.magnet):'')+
    (p.reverse>t?' · Ters '+left(p.reverse):'')+
    (p.emp>t?' · EMP '+left(p.emp):'')
}
function paintEffects(p,ctx,t) {
  if (p.magnet>t) {
    ctx.save()
    ctx.strokeStyle='#63dbff88'
    ctx.lineWidth=1.5
    ctx.setLineDash([5,6])
    ctx.lineDashOffset=-t/60
    ctx.beginPath()
    ctx.arc(0,0,60,0,Math.PI*2)
    ctx.stroke()
    ctx.restore()
  }
  if (p.emp>t || p.reverse>t) {
    ctx.save()
    ctx.font='bold 16px system-ui'
    ctx.textAlign='center'
    ctx.fillStyle=p.emp>t?'#fd90e7':'#ffac8b'
    ctx.fillText(p.emp>t?'ϟ':'⇄',0,25)
    ctx.restore()
  }
}
function renderSlots(card,p) {
  const row=document.createElement('div')
  row.className='slots'
  const local = guest ? guest===p.i : !peers[p.i] && !p.bot
  const hotkeys = p.inventory.length===1 ? [bindingName(keys[guest?0:p.i][4])] : inventoryKeys(guest?0:p.i)
  p.inventory.forEach((id,slot)=>{
    const el=document.createElement('div')
    const label=local ? hotkeys[slot] : String(slot+1)
    el.className='powerSlot'
    const keyLabel=document.createElement('kbd')
    keyLabel.textContent=label
    const name=document.createElement('span')
    name.textContent=id==null?'Boş':icons[id]+' '+powers[id]
    if (id!=null) {
      el.style.color=powerColors[id]
      el.title=powers[id]+' · '+powerInfo[id]
    }
    el.append(keyLabel,name)
    row.append(el)
  })
  if (p.emp>G.t || !p.live) row.classList.add('locked')
  card.append(row)
}

function showPowers() {
  if (guest) return
  show('Güçler ve envanter',
    '<nav id="usage"><button data-use="off">Kapalı</button><button data-use="instant">Anında kullan</button><button data-use="single">Tek yuva</button><button data-use="inventory">Envanter · 2 yuva</button></nav>'+
    '<p id="usageHint"></p><nav id="poolBar"><strong id="powerCount"></strong><button id="allPowers">Tümü</button><button id="newPowers">Sadece yeniler</button></nav>'+
    '<div id="pool"></div><nav class="pick"><label>Güç aralığı <select id="powerInterval"></select></label>'+
    '<button class="hot" id="savePowers">Kaydet ve yeni maç</button></nav>')
  let usage=!O.power?'off':O.inventory?(O.singleSlot?'single':'inventory'):'instant'
  let selected=new Set(selectedPowers())
  for (const n of intervals) by('powerInterval').add(new Option(n+' sn',n))
  by('powerInterval').value=O.interval
  function draw() {
    for (const button of by('usage').children)
      button.setAttribute('aria-pressed',String(button.dataset.use===usage))
    const [a,b]=inventoryKeys(0)
    text('usageHint',usage==='off'?'Haritada güç çıkmaz. Kaos etkileri Ayarlar’dan yönetilir.':
      usage==='instant'?'Üzerinden veya yanından geçtiğin gücü hemen kullanırsın.':
      usage==='single'?'Yuva doluyken atlama tuşu gücü kullanır. Yeni güç haritada kalır. Yuva boşsa atlayabilirsin.':
      'İlk oyuncu için '+a+' ve '+b+' tuşları. İki yuva da doluysa yeni güç haritada kalır.')
    for (const card of by('pool').children)
      card.setAttribute('aria-pressed',String(selected.has(Number(card.dataset.power))))
    text('powerCount',selected.size+' / '+powers.length+' güç seçili')
    by('savePowers').disabled=usage!=='off'&&!selected.size
  }
  for (const button of by('usage').children) button.onclick=()=>{usage=button.dataset.use; draw()}
  catalog.forEach(([name,icon,color,info],id)=>{
    const card=document.createElement('button')
    card.dataset.power=id
    card.style.setProperty('--tone',color)
    card.innerHTML='<i>'+icon+'</i><span>'+name+'<small>'+info+'</small></span>'
    card.onclick=()=>{
      if (selected.has(id)) selected.delete(id)
      else selected.add(id)
      draw()
    }
    by('pool').append(card)
  })
  click('allPowers',()=>{selected=new Set(allPowers);draw()})
  click('newPowers',()=>{selected=new Set(allPowers.slice(7));draw()})
  click('savePowers',()=>{
    O.power=usage!=='off'
    O.singleSlot=usage==='single'
    O.inventory=O.singleSlot || usage==='inventory'
    O.pool=selected.size?[...selected]:allPowers
    O.interval=+by('powerInterval').value
    apply()
  })
  draw()
}
