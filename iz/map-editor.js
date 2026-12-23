'use strict'

// Apply the same start lanes and random obstacles to the preview and the match.
// Work with a fresh block list so editing never changes the current round.
function installMap(state, design, reserved) {
  const {walls, gates, name} = design
  state.mapName = name
  state.gates = []
  state.gateIds = []
  for (let i = 0; i < gates.length; i += 2) {
    const pair = gates.slice(i, i+2)
    if (pair.some(point => reserved.has(key(...point)))) continue
    state.gates.push(...pair)
    state.gateIds.push(i/2)
  }
  state.blocks = state.blocks.filter(b => !state.gates.some(([x,y]) =>
    x >= b.x && x < b.x+b.w && y >= b.y && y < b.y+b.h))
  state.randomCount = state.blocks.length
  // Merge adjacent tiles on one row. Dense maps otherwise cost hundreds of
  // collision checks per step and repeat all of them in every network packet.
  let run
  for (const k of walls) {
    if (protectedTile(k,reserved)) continue
    const x = k%cols, y = Math.floor(k/cols)
    if (run && run.y === y && run.x+run.w === x) run.w += 2
    else {
      run = {x,y,w:2,h:2,v:0}
      state.blocks.push(run)
    }
  }
}

function protectedTile(k,reserved) {
  return reserved.has(k) || reserved.has(k+1) || reserved.has(k+cols) || reserved.has(k+cols+1)
}

// Use the existing arena generator without advancing the match underneath.
function mapPreview(index) {
  const saved = G, previous = O.map
  try {
    O.map = index
    return setup(true)
  } finally {
    G = saved
    O.map = previous
  }
}

// An editable example with two portal pairs and rotational symmetry.
function orbitMap() {
  const walls = new Set()
  const cx = cols/2, cy = rows/2
  function tile(x,y) {
    for (const u of [x,cols-2-x]) for (const v of [y,rows-2-y]) walls.add(key(u,v))
  }
  for (let i=0;i<6;i++) {
    tile(8+2*i,6)
    tile(cx-16,cy-12+2*i)
    tile(cx-16+2*i,cy-14)
  }
  for (let i=0;i<4;i++) {
    tile(8,8+2*i)
    tile(cx-6+2*i,cy-4)
    if (i<3) tile(cx-24,cy-10+2*i)
  }
  const gates = [[15,cy-8],[cols-16,cy+7],[15,cy+7],[cols-16,cy-8]]
  return {name:'Yörünge',walls:[...walls].sort((a,b)=>a-b),gates}
}

function editorMarkup() {
  const icon = path => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+path+'"/></svg>'
  const button = (id,title,path) => '<button id="'+id+'" title="'+title+'" aria-label="'+title+'">'+icon(path)+'</button>'
  const tools = [
    ['wall','Duvar','M3 19l1-5L16 2l5 5-12 12-6 1Zm10-14 5 5M4 14l5 5'],
    ['line','Çizgi','M6 18 18 6M3 17h4v4H3zM17 3h4v4h-4z'],
    ['box','Kutu','M4 4h16v16H4z'],
    ['erase','Silgi','M9 19 3 13 14 2l7 7-10 10zm-1-11 8 8m-6 3h11'],
    ['gate','Portal','M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0Zm-5 0a4 4 0 1 1-8 0 4 4 0 1 1 8 0Z']
  ]
  return `<div id="studio">
    <div id="workbench">
      <nav id="mapTools" aria-label="Çizim araçları">
        ${tools.map(([id,name,path])=>'<button data-tool="'+id+'">'+icon(path)+name+'</button>').join('')}
        ${button('undo','Geri al (Ctrl+Z)','M8 5l-5 5 5 5m-5-5h11a6 6 0 0 1 6 6v3')}
        ${button('redo','Yinele (Ctrl+Y)','M16 5l5 5-5 5m5-5H10a6 6 0 0 0-6 6v3')}
        ${button('clear','Temizle','M4 6h16M9 6V3h6v3m-9 0 1 15h10l1-15m-8 4v7m4-7v7')}
      </nav>
      <div id="mapPreview"><strong></strong><span></span></div>
      <canvas id="board" aria-label="Harita çizim alanı"></canvas>
      <div class="boardBar"><span id="mapPos"></span><span id="mapStats"></span></div>
    </div>
    <div id="mapSide">
      <div id="mapSettings">
        <div class="mapLabel"><label for="map">Harita</label><small id="mapSize"></small></div>
        <select id="map"></select>
        <nav class="mapRow">
          <button id="newMap">${icon('M5 12h14M12 5v14')}Yeni harita</button>
          ${button('duplicateMap','Kopyasını oluştur','M9 9h12v12H9zM5 15H3V3h12v2')}
          ${button('deleteMap','Haritayı sil','M4 6h16M9 6V3h6v3m-9 0 1 15h10l1-15m-8 4v7m4-7v7')}
        </nav>
        <div id="customSettings">
          <label for="mapName">Harita adı</label>
          <input id="mapName" maxlength="28" autocomplete="off">
          <label for="symmetry">Duvar simetrisi</label>
          <select id="symmetry"><option value="none">Kapalı</option><option value="x">Sağ ↔ Sol</option><option value="y">Üst ↕ Alt</option><option value="xy">Dört yön</option></select>
          <p id="drawTip"></p>
        </div>
        <div id="presetSettings">
          <button id="openCustom">Haritalarım</button>
          <p>Kendi oyun alanını çiz veya iki portal çiftli örnekle başla.</p>
        </div>
        <button id="sampleMap">${icon('M3 12a9 4 30 1 0 18 0 9 4 30 1 0-18 0M3 12a9 4-30 1 0 18 0 9 4-30 1 0-18 0')}Yörünge örneğini ekle</button>
        <button id="shareMap">${icon('M12 15V3m-5 5 5-5 5 5M4 13v7h16v-7')}Harita paylaş / içe aktar</button>
      </div>
      <div id="mapSharing" hidden>
        <button id="backMap">‹ Düzenlemeye dön</button>
        <div id="exportPanel">
          <label for="mapCode">Paylaşım kodun</label>
          <textarea id="mapCode" readonly></textarea>
          <button id="copyMap">Kodu kopyala</button>
        </div>
        <label for="importCode">Arkadaşının harita kodu</label>
        <textarea id="importCode" placeholder="IZ1-…" maxlength="1024" spellcheck="false"></textarea>
        <button id="importMap">Yeni harita olarak ekle</button>
      </div>
    </div>
    <nav id="mapFooter">
      <div id="mapMessage" role="status"></div>
      <button id="ok" class="hot">Kaydet ve seç</button>
    </nav>
  </div>`
}

function openMapEditor() {
  if (guest) return
  const library = mapStore.load(count)
  const initial = JSON.stringify(library.maps)
  const previews = []
  const descriptions = ['Açık arena','Geçitlerle dolu sabit duvarlar','Turuncu duvarlar hareket eder','Merkez açık, kenarlar engelli','Aynı numaralı halkalar birbirine bağlı']
  let selected = O.map===5 ? 5+library.active : O.map
  let design, preview
  show('Harita editörü',editorMarkup())
  const select = by('map'), name = by('mapName')
  const board = createEditorBoard(()=>message(''),message)
  const dirty = () => JSON.stringify(library.maps)!==initial
  function message(value) {
    let hint = 'Kesikli alanlar başlangıç için açık kalır.'
    if (design) {
      const zone = startZone(preview.p.map(p=>[p.x,p.y,p.d]))
      const state = {...preview}
      installMap(state,design,zone)
      const players = O.game==='tournament' ? state.p.slice(0,2) : state.p
      const grid = objectives.reachable(state,players.slice(0,1))
      if (grid && players.some(p=>grid[key(p.x,p.y)]!==2))
        hint = 'Başlangıçlar birbirinden kopuk. Bir geçit aç veya portal ekle.'
      else if (state.gates.length!==design.gates.length || design.walls.some(k=>protectedTile(k,zone)))
        hint = 'Başlangıç yolundaki soluk duvarlar ve portal çiftleri bu turda devre dışı.'
    }
    text('mapMessage',value || hint)
    by('mapMessage').classList.toggle('notice',!!value)
  }
  function sharing(open) {
    by('mapSettings').hidden = open
    by('mapSharing').hidden = !open
    by('workbench').inert = open
    if (!open) return
    by('exportPanel').hidden = !design
    by('mapCode').value = design ? mapStore.encode(count,design) : ''
    by('importCode').value = ''
    by('backMap').focus()
    message('Yalnızca harita adı, oyuncu sayısı, duvarlar ve portallar paylaşılır.')
  }
  function choose(index) {
    selected = index
    design = library.maps[index-5]
    if (design) library.active = index-5
    // Start with a classic layout so newly drawn walls never accumulate on
    // the preview. The same starts and random blocks seed the first round.
    const base = design ? 0 : index
    preview = previews[base] ||= mapPreview(base)
    select.replaceChildren()
    function group(label,items,offset) {
      const group = document.createElement('optgroup')
      group.label = label
      items.forEach((v,i)=>group.append(new Option(v,i+offset)))
      select.append(group)
    }
    group('Hazır arenalar',maps.slice(0,5),0)
    group('Haritalarım · '+library.maps.length+'/24',library.maps.map(m=>m.name),5)
    select.value = index
    text('mapSize',count+' KİŞİ · '+cols+' × '+rows)
    for (const id of ['customSettings','mapTools','duplicateMap','deleteMap']) by(id).hidden = !design
    by('deleteMap').disabled = library.maps.length===1
    by('presetSettings').hidden = by('mapPreview').hidden = !!design
    if (design) name.value = design.name
    else {
      $('#mapPreview strong').textContent = maps[index]
      $('#mapPreview span').textContent = descriptions[index]
      text('openCustom','Haritalarım ('+library.maps.length+')')
    }
    sharing(false)
    board.select(design,preview)
    message('')
  }
  function add(map) {
    if (library.maps.length>=24) return message('24 haritan var. Yeni bir tane eklemek için önce yer aç.')
    const taken = title => library.maps.some(m=>m.name===title)
    const base = map.name
    for (let i=2;taken(map.name);i++) {
      const suffix = ' '+i
      map.name = base.slice(0,28-suffix.length).replace(/[\ud800-\udbff]$/,'')+suffix
    }
    library.maps.push(map)
    choose(4+library.maps.length)
    name.select()
  }
  select.onchange = ()=>choose(+select.value)
  name.oninput = ()=>{
    design.name = name.value.trim()
    select.selectedOptions[0].textContent = design.name || 'Adsız'
    message(design.name ? '' : 'Haritana bir ad ver.')
  }
  name.onchange = ()=>{
    if (!design.name) name.value = design.name = 'Adsız'
    select.selectedOptions[0].textContent = design.name
  }
  click('newMap',()=>add({name:'Yeni harita',walls:[],gates:[]}))
  click('sampleMap',()=>add(orbitMap()))
  click('openCustom',()=>choose(5+library.active))
  click('duplicateMap',()=>add({...design}))
  click('deleteMap',()=>{
    if (!confirm('“'+design.name+'” silinsin mi? Değişiklik kaydedince uygulanır.')) return
    library.maps.splice(library.active,1)
    choose(Math.min(selected,4+library.maps.length))
  })
  click('backMap',()=>{sharing(false);by('shareMap').focus();message('')})
  click('shareMap',()=>{
    if (board.unfinished) return message('Önce çizimi bitir veya Esc ile iptal et.')
    try {sharing(true)} catch (err) {sharing(false);message(err.message)}
  })
  click('copyMap',async()=>{
    const field = by('mapCode')
    field.select()
    let ok = false
    try {
      if (navigator.clipboard) {await navigator.clipboard.writeText(field.value);ok=true}
      else ok = document.execCommand('copy')
    } catch { /* Keep the selected text ready for manual copying. */ }
    if (field.isConnected) message(ok ? 'Kod kopyalandı.' : 'Kodu kopyalamak için Ctrl+C veya ⌘C kullan.')
  })
  click('importMap',()=>{
    try {add(mapStore.decode(count,by('importCode').value))}
    catch (err) {message(err.message)}
  })
  click('ok',()=>{
    if (board.unfinished) return message('Önce çizimi bitir veya Esc ile iptal et.')
    if (dirty() || design) {
      try {mapStore.save(count,library)}
      catch (err) {message(err.message);return}
    }
    O.map = design ? 5 : selected
    apply(preview)
  })
  const events = new AbortController()
  const options = {signal:events.signal}
  function beforeClose(e) {
    if (dirty() && !confirm('Kaydedilmemiş harita değişikliklerinden vazgeçilsin mi?')) {
      e.preventDefault()
      e.stopImmediatePropagation()
    }
  }
  document.addEventListener('keydown',e=>{
    if (!dialog.open || !select.isConnected) return
    if (by('mapSharing').hidden) board.shortcut(e)
    else if (e.code==='Escape') {e.preventDefault();by('backMap').click()}
  },options)
  dialog.addEventListener('cancel',beforeClose,options)
  by('close').addEventListener('click',beforeClose,{...options,capture:true})
  dialog.addEventListener('close',()=>events.abort(),{once:true})
  choose(selected)
}
