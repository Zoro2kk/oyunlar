'use strict'

const games = {
  classic:['Klasik','Son kalan kazanır','İzlerden ve duvarlardan kaç. Rakiplerini sıkıştır ve hayatta kal.','#47e8ff','M3 17h7V7h9m-4-4 4 4-4 4'],
  king:['Kral','Tacı elinde tut','Taca veya taşıyana 2 kare yaklaş. Tacı toplam 60 saniye taşıyan ilk oyuncu kazanır. Taç el değiştirince biriken süre korunur.','#ffd762','M3 6l5 5 4-8 4 8 5-5-2 11H5L3 6Zm3 15h12'],
  race:['Yarış','5 kontrol noktası','1’den 5’e sırayla ilerle. Her tur yeni parkur. Yalnızca sıradaki hedefin kendi renginde görünür. İlk bitiren kazanır. 90 saniye dolarsa en fazla hedefe ulaşan kazanır.','#8effbb','M5 21V3l7 2 7-2v11l-7 2-7-2m7-9v11M5 9l7 2 7-2'],
  territory:['Alan Kapmaca','En geniş alanı kapla','Kendi izine dönüp kapalı bir şekil çiz. İçeride kalan kareleri kazan. Rakibin kuyruğunu kes, tüm alanını al. 60 saniye sonunda en çok kareyi kaplayan kazanır.','#b69aff','M4 4h16v16H4zM4 11l7-7m-7 14L18 4m-5 16 7-7'],
  teams:['Takım Savaşı','2’ye 2 mücadele','Takım A (1 ve 3), Takım B’ye (2 ve 4) karşı. Tüm izler tehlikeli. Rakiplerin elenince ikiniz de puan alırsınız.','#75baff','M3 5l8-2v10l-4 5-4-5V5Zm10 4 8-2v10l-4 5-4-5V9Z'],
  lives:['Üç Can','Üç şansın var','Çarpınca bir can kaybedersin. Canın varsa tekrar arenaya dönersin. Son canını koruyan kazanır.','#ff7da3','M12 21 3 12C-2 5 7 0 12 7c5-7 14-2 9 5Z'],
  crystals:['Kristal Avı','7 kristal topla','Kristallere 2 kare yaklaş. İlk 7 kristali toplayan veya 60 saniye sonunda en çok kristali olan kazanır. Çarpınca 1,2 saniye sonra dönersin.','#6ff6ff','M12 2 3 9l9 13 9-13-9-7ZM3 9h18M12 2 8 9l4 13 4-13-4-7'],
  zone:['Sıcak Bölge','Çemberi tek başına tut','Çemberin içinde yalnızken süre kazanırsın. Bölge 9 saniyede bir taşınır. 45 saniyede en uzun süreyi toplayan kazanır. Çarpınca geri dönersin.','#ffad67','M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0ZM12 1v5m0 12v5M1 12h5m12 0h5M15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0'],
  knockout:['Eleme Ligi','5 rakip ele','Rakibini izine, mayınına veya duvarına çarptır. 5 elemeye ulaşan veya 60 saniyede en çok eleme yapan kazanır. Çarpınca geri dönersin.','#fc88bb','M3 3l5 1 12 12-4 4L4 8 3 3Zm11 17 6-6m-2 4 3 3M14 7l3-3 4-1-1 5-3 3M3 21l6-6m-5-1 6 6'],
  tournament:['Turnuva','Yarı finaller ve final','Dört oyuncu sırayla düello yapar. Kazananlar finale çıkar. Beraberlikte aynı eşleşme tekrarlanır. Finali kazanan şampiyon olur.','#ffc16a','M4 3v7m0 4v7M4 6h7v12H4m7-6h9m-3-3 3 3-3 3']
}

function gameIcon(id) {
  return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+games[id][4]+'"/></svg>'
}
function minPlayers(id) {
  return id==='teams'||id==='tournament' ? 4 : 2
}
function setRoster() {
  const select = by('count'), min = minPlayers(O.game)
  for (const option of select.options) option.disabled = +option.value < min
  if (+select.value < min) select.value = min
  select.disabled = lobbyRoom.active || !!guest || min===4 || Object.keys(peers).length>0
}
function chooseGame() {
  if (guest) return
  let selection = O.game
  show('Oyun modu','<div id="gameGrid"></div><div id="gameInfo" role="status"></div>'+
    '<nav class="pick"><span id="requirements"></span><button class="hot" id="chooseGame">Seç ve yeni maç</button></nav>')
  function preview(id) {
    selection = id
    for (const tile of by('gameGrid').children)
      tile.setAttribute('aria-pressed',String(tile.dataset.game===id))
    const min = minPlayers(id)
    text('gameInfo',games[id][2])
    text('requirements',min===4?'4 oyuncu · '+(id==='teams'?'2 takım':'3 eşleşme'):min+'–4 oyuncu')
    if (min>count) by('requirements').append(' · '+min+' kişiye geçilir')
  }
  for (const [id,[name,tag,,color]] of Object.entries(games)) {
    const tile = document.createElement('button')
    tile.dataset.game = id
    if (challenges.has(id)) tile.className = 'newMode'
    tile.style.setProperty('--accent',color)
    tile.innerHTML = gameIcon(id)+'<span>'+name+'</span><small>'+tag+'</small>'
    tile.onclick = ()=>preview(id)
    by('gameGrid').append(tile)
  }
  preview(selection)
  click('chooseGame',()=>{
    O.game = selection
    apply()
  })
}

function setupMode(previousResults) {
  if (O.game==='tournament') tournament.start(previousResults)
  if (O.game==='lives') for (const p of G.p) p.lives = 3
  if (O.game==='territory') territory.start()
  if (['king','race'].includes(O.game)) objectives.start()
  if (challenges.has(O.game)) challenges.start()
}

function modeTarget(p) {
  if (O.game!=='teams') return null
  const distance = a => Math.abs(p.x-a.x)+Math.abs(p.y-a.y)
  const rivals = G.p.filter(a=>a.live && a.i%2!==p.i%2)
  const rival = rivals.sort((a,b)=>distance(a)-distance(b))[0]
  if (!rival) return null
  return {x:rival.x,y:rival.y}
}

function crash(p,reason,killer) {
  if (!p.live) return
  if (killer!=null) G.p[killer].kills++
  const event = {t:G.t,victim:p.i,killer,reason,x:p.x,y:p.y}
  G.deaths.push(event)
  replay.capture(G,[event])
  die(p)
}

function afterCrash(p) {
  if (O.game==='lives') p.lives--
  if (p.lives>0 || challenges.has(O.game) || ['king','race','territory'].includes(O.game)) p.returnAt = G.t+1200
}

// Prefer a clear runway away from other players. Never spawn on a trail or a wall.
function revive(p) {
  for (let i=0;i<96;i++) {
    const x=G.r+rand(cols-2*G.r), y=G.r+rand(rows-2*G.r), d=rand(4)
    if (!free(x,y) || G.p.some(a=>a.live&&Math.hypot(a.x-x,a.y-y)<7)) continue
    let length=0
    for (;length<8;length++) {
      const u=x+dx[d]*length, v=y+dy[d]*length
      if (!free(u,v)||G.gates.some(([gx,gy])=>gx===u&&gy===v)) break
    }
    if (length < (i<75?8:3)) continue
    p.absent=(p.absent||0)+G.t-p.out
    Object.assign(p,{x,y,d,live:true,q:[],jump:false,shield:false,ice:0,turbo:0,ghost:0,
      returnAt:0,out:0,period:95,next:G.t+95})
    mark(p)
    return
  }
  p.returnAt = G.t+200
}

function modeTick() {
  for (const p of G.p) if (p.returnAt && p.returnAt<=G.t) revive(p)
  let winners = null
  switch (O.game) {
    case 'crystals': case 'zone': case 'knockout':
      winners = challenges.tick()
      break
    case 'king': case 'race':
      winners = objectives.tick()
      if(O.game==='king' && winners===null && G.p.every(p=>!p.live && G.t-p.out>=5000)){
        note('Dönüş için boş yol kalmadı.')
        winners=[]
      }
      break
    case 'territory':
      winners = territory.tick()
      break
    case 'teams': {
      const teams = new Set(G.p.filter(p=>p.live).map(p=>p.i%2))
      if (teams.size<=1) winners = G.p.filter(p=>teams.has(p.i%2)).map(p=>p.i)
      break
    }
    default: {
      const remaining = G.p.filter(p=>p.live || p.lives>0)
      if (remaining.length<=1) winners=remaining.map(p=>p.i)
      // A dense custom map can lose all remaining runways after shrinking.
      else if (O.game==='lives' && remaining.every(p=>!p.live && G.t-p.out>=5000)) {
        note('Dönüş için boş yol kalmadı.')
        winners=[]
      }
    }
  }
  if (winners!==null) finish(winners)
}

function modeStatus(p) {
  if (p.waiting) {
    if (G.bracket.results.includes(p.i)) return 'Finalist'
    return G.bracket.round===0?'Sırada':'Seyirci'
  }
  if (G.obj?.kind==='territory') return territory.status(p)
  if (challenges.has(G.obj?.kind)) return challenges.status(p)
  if (G.obj) return objectives.status(p)
  if (O.game==='lives') return '♥ '+p.lives
  if (O.game==='teams') return p.i%2?'Takım B':'Takım A'
  return ''
}
function modeHint() {
  if (G.obj?.kind==='territory') return territory.hint()
  if (challenges.has(G.obj?.kind)) return challenges.hint()
  if (G.obj) return objectives.hint()
  if (G.bracket) return tournament.hint()
  if (O.game==='teams') return 'Takım A  '+score[0]+' – '+score[1]+'  Takım B'
  if (O.game==='lives') return 'Son canını koru'
  return ''
}
function winnerLabel() {
  const ids = mode==='end' ? G.champions : G.winners
  if (!ids?.length) return G.winner>=0?G.p[G.winner].name+' kazandı!':'Berabere!'
  const names = O.game==='teams' ? (ids[0]%2?'Takım B':'Takım A') : ids.map(i=>G.p[i].name).join(' + ')
  return names+(mode==='end'?' şampiyon!':' kazandı!')
}
