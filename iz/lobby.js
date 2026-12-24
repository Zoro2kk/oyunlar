'use strict'

// One socket per browser. Only the host simulates the match.
const lobbyRoom=(()=>{
  let current=null
  const errors={
    kicked:'Ev sahibi seni odadan çıkardı.',
    replaced:'Bu koltuk başka bir bağlantıda açıldı.',
    closed:'Ev sahibi odayı kapattı.',
    library:'İnternet bağlantı modülü yüklenemedi. Bağlantını kontrol et veya yerel sunucuyu seç.',
    network:'İnternet odasına bağlanılamadı. Ağını kontrol et veya yerel sunucuyu seç.',
    full:'Oda dolu. Ev sahibinden boş yer açmasını iste.',
    missing:'Bu kodla açık oda bulunamadı. Kodu ve sunucuyu kontrol et.',
    limit:'Çok fazla deneme yapıldı. Bir dakika sonra tekrar dene.',
    invalid:'Kod ve oyuncu adını kontrol et.',
    version:'Oyun sürümleri farklı. Sunucudaki güncel oyunu aç.',
    busy:'Sunucu dolu. Biraz sonra tekrar dene.'
  }
  const serverDefault=()=>location.protocol==='file:'?'http://127.0.0.1:8765':location.origin
  function serverURL(value){
    const url=new URL(value)
    if(url.username||url.password||!['http:','https:','ws:','wss:'].includes(url.protocol))throw Error()
    const secure=['https:','wss:'].includes(url.protocol)
    if(!secure&&location.protocol==='https:')throw Error()
    if(!secure&&url.origin!==location.origin&&!['localhost','127.0.0.1','[::1]'].includes(url.hostname))throw Error()
    return new URL((secure?'wss://':'ws://')+url.host+'/lobby')
  }
  function cleanup(room,message){
    if(room!==current)return
    clearTimeout(room.timer)
    clearTimeout(room.retryTimer)
    clearInterval(room.pinger)
    current=null
    room.ws.close()
    if(room.seat){
      if(message)try{sessionStorage.setItem('iz.roomNotice',message)}catch{}
      location.reload()
      return
    }
    for(const id of Object.keys(peers))if(peers[id].room===room)remove(+id)
    if(room.host){
      delete G.social
      for(const key of Object.keys(room.bots))if(G.p[key])G.p[key].bot=!!profiles[key].bot
    }
    setRoster()
    text('online','Online')
    hud=''
    render()
    if(dialog.open&&by('shortRoom'))onlineView(message,message?room.form:null)
    else if(message)notice(message)
  }
  function notice(message){
    const el=by('roomNotice')
    el.hidden=false
    el.textContent=message
    setTimeout(()=>{if(el.textContent===message)el.hidden=true},8000)
  }
  function remove(i){
    const peer=peers[i]
    if(!peer)return
    const p=G.p[i]
    roomTools.forget(peer.room,i)
    delete p.remote
    delete p.roomReady
    p.name=profiles[i].name
    p.bot=peer.room.bots[i]??!!profiles[i].bot
    p.ship=profiles[i].ship
    p.trail=profiles[i].trail
    p.q=[]
    p.jump=false
    peer.onclose()
  }
  function clearReady(){
    if(!current?.host)return
    for(const [i,peer] of Object.entries(peers)){
      if(peer.room!==current)continue
      peer.ready=false
      G.p[i].roomReady=false
    }
  }
  function canStart(){
    if(!current)return true
    const members=Object.values(peers).filter(peer=>peer.room===current)
    return !!(current.host&&current.code&&members.length&&members.every(peer=>peer.ready))
  }

  function promptRound(){
    const room=current
    if(!room?.code||!['round','end'].includes(mode)||room.prompted===G.serial)return
    room.prompted=G.serial
    if(dialog.open&&by('roomMembers'))refresh()
    else onlineView()
  }
  function refresh(){
    const room=current
    if(!room?.code)return
    text('online','Oda · '+room.code)
    if(!dialog.open||!by('shortRoom'))return
    if(!by('roomMembers'))return onlineView()
    text('roomGame',games[O.game][0]+' · '+maps[O.map])

    const result=mode==='round'||mode==='end'
    text('roomPrompt',mode==='pause'?'Oyun duraklatıldı':mode==='run'?'Oyun sürüyor':'Hazır mısınız?')
    text('roomResult',result?(mode==='end'?'Maç sonu':'Tur sonu')+'   '+score.join(' – '):room.internet?'İnternet':'Yerel sunucu')
    const list=by('roomMembers')
    list.replaceChildren()
    let joined=0,ready=0
    for(let i=0;i<count;i++){
      const row=document.createElement('li')
      const connected=!i||G.p[i].remote||peers[i]
      const name=document.createElement('span')
      name.textContent=(i+1)+'  ·  '+(connected?G.p[i].name:'Boş koltuk')
      row.append(name)
      if(connected)row.style.color=G.p[i].color
      if(i===room.seat)name.append('  ·  Sen')
      if(connected){
        const badge=document.createElement('span')
        const yes=!!G.p[i].roomReady
        if(i){joined++;if(yes)ready++}
        badge.className='roomBadge '+(!i?'owner':yes?'ready':'waiting')
        badge.textContent=!i?'Ev sahibi':yes?'✓ Hazır':'Hazır değil'
        row.append(badge)
      }
      roomTools.member(room,i,row,connected,refresh)
      list.append(row)
    }
    const summary=(joined+1)+' / '+count+' oyuncu bağlı'
    text('roomStatus',summary+(joined?' · '+ready+' / '+joined+' konuk hazır':' · Konuk bekleniyor')+
      (room.seat&&joined&&ready===joined?' · Ev sahibi bekleniyor.':''))
    if(room.host){
      by('roomPlay').disabled=!canStart()
      text('roomPlay',mode==='pause'?'Devam et':mode==='round'?'Sonraki tur':mode==='end'?'Rövanşı başlat':'Maçı başlat')
    }else{
      const p=G.p[room.seat],yes=!!p?.roomReady
      const button=by('roomReady')
      button.hidden=mode==='run'
      button.disabled=!room.synced||!p?.remote||mode==='run'
      button.setAttribute('aria-pressed',String(yes))
      text('roomReady',yes?'Hazırlığı geri al':'Hazırım')
    }
    roomTools.draw(room)
  }
  function receive(room,msg){
    if(room!==current)return
    const ws=room.ws
    if(msg==='error network'&&room.seat)return retry(room)
    if(msg.startsWith('error '))return cleanup(room,errors[msg.slice(6)]||errors.invalid)
    if(room.host){
      if(/^code [0-9]{6}$/.test(msg)){
        clearTimeout(room.timer)
        room.code=msg.slice(5)
        roomTools.setup(room)
        hud=''
        render()
        refresh()
        return
      }
      const [,action,slot,value]=/^(add|key|left|ready|social) ([123])(?: (.*))?$/.exec(msg)||[]
      const i=Number(slot)
      if(!room.code||!G.p[i])return
      if(action==='social'){
        if(value&&roomTools.receive(room,i,value)){
          refresh()
          if(mode!=='run')broadcast()
        }
        return
      }
      if(action==='key')return peers[i]?.onmessage({data:value})
      if(action==='ready'){
        const peer=peers[i]
        if(mode==='run'||peer?.room!==room||!['0','1'].includes(value))return
        peer.ready=G.p[i].roomReady=value==='1'
        refresh()
        broadcast()
        return
      }
      if(action==='left')remove(i)
      if(action==='add'){
        if(peers[i]?.room===room)remove(i)
        if(mode==='run')pause()
        const name=G.p.some(p=>p.i!==i&&p.name===value)?value+' ('+(i+1)+')':value
        const ch={room,name,ready:false,readyState:'open',close:()=>cleanup(room)}
        G.p[i].name=name
        G.p[i].remote=true
        G.p[i].roomReady=false
        G.p[i].q=[]
        G.p[i].jump=false
        connect(null,ch,i,true)
        ch.onopen()
        broadcast()
      }
      refresh()
    }else if(/^seat [123]$/.test(msg)){
      clearTimeout(room.timer)
      room.timer=setTimeout(()=>retry(room),10000)
      room.seat=+msg.slice(-1)
      room.code=room.request.code
      const ch={room,send:v=>ws.send(v),close:()=>cleanup(room),
        get readyState(){return ws.readyState===1?'open':'closed'}}
      connect(null,ch,room.seat,false)
      ch.onopen()
      if(typeof career29!=='undefined'){
        const {ship,trail}=career29.equipped()
        ws.send('social '+JSON.stringify(['style',ship,trail]))
      }
      const probe=()=>{
        if(room===current&&ws===room.ws&&ws.readyState===1){
          if(room.sent&&Date.now()-room.sent>11000)return retry(room)
          if(room.sent)return
          room.sent=Date.now()
          room.probeAt=performance.now()
          ws.send('ping '+room.sent)
        }
      }
      clearInterval(room.pinger)
      room.pinger=setInterval(probe,3500)
      probe()
      refresh()
    }else if(room.seat&&room.sent&&msg==='pong '+room.sent){
      const ms=Math.max(0,Math.round(performance.now()-room.probeAt))
      room.pingMs=ms
      room.sent=0
      ws.send('social '+JSON.stringify(['ping',ms]))
    }else if(room.seat&&msg.startsWith('!')){
      const wasPlaying=mode==='run'
      channel.onmessage({data:msg})
      if(current!==room)return
      // A relay may already be forwarding an older frame before the host
      // has processed "add". Wait for the new, unconfirmed seat first.
      if(!room.synced){
        const self=G.p[room.seat]
        if(!self?.remote||self.roomReady||mode==='run')return
        clearTimeout(room.timer)
      }
      room.synced=true
      room.retries=0
      promptRound()
      if(!wasPlaying&&mode==='run'&&dialog.open&&by('shortRoom'))dialog.close()
      if(dialog.open&&by('roomMembers')){
        const names=JSON.stringify([mode,O.game,O.map,G.social?.revision,G.p.map(p=>[p.name,p.remote,p.roomReady,p.bot])])
        if(names!==room.members){room.members=names;refresh()}
      }
    }
  }
  function begin(host){
    if(current||guest||Object.keys(peers).length)return
    const code=by('roomInput').value.trim()
    if(!host&&!/^[0-9]{6}$/.test(code)){
      text('roomStatus','Altı haneli oda kodunu gir.')
      by('roomInput').focus()
      return
    }
    const internet=by('roomRoute').value==='internet'
    let ws
    try{
      const value=by('roomServer').value.trim()
      ws=internet?internetRoom():new WebSocket(serverURL(value))
      if(!internet)save('iz.lobbyServer',value)
    }catch{
      text('roomStatus','Sunucu adresini kontrol et. Uzak bağlantı için HTTPS kullan.')
      return
    }
    if(pending){pending.close();pending=null}
    if(host&&count!==+by('roomSize').value){
      by('count').value=by('roomSize').value
      reset()
    }
    const request=host?{action:'create',count}:{action:'join',code,name:profiles[0].name,clientId:roomTools.clientId()}
    request.version=document.querySelector('.version').textContent.slice(1)
    const form={internet,code,size:by('roomSize').value,server:by('roomServer').value}
    const room=current={ws,host,request,internet,form,social:roomTools.initial(),bots:{},limits:{},retries:0}
    setRoster()
    by('roomCreate').disabled=by('roomJoin').disabled=true
    by('net').hidden=true
    by('roomRoute').disabled=by('roomServer').disabled=by('roomSize').disabled=true
    text('roomStatus',internet?(host?'İnternet odası açılıyor…':'Oda aranıyor…'):'Sunucuya bağlanılıyor…')
    bind(room,ws)
  }
  function bind(room,ws){
    room.ws=ws
    const live=()=>current===room&&room.ws===ws&&!room.retrying
    room.timer=setTimeout(()=>{
      if(!live())return
      if(room.seat)retry(room)
      else cleanup(room,room.internet?errors.network:'Sunucu yanıt vermedi.')
    },room.seat?9000:room.internet?25000:12000)
    ws.onopen=()=>{if(live())ws.send(JSON.stringify(room.request))}
    ws.onmessage=e=>{if(live())receive(room,e.data)}
    ws.onclose=e=>{
      if(!live())return
      if(e.code===4001)return cleanup(room,errors.closed)
      if(e.code===4002)return cleanup(room,errors.replaced)
      if(e.code===4003)return cleanup(room,errors.kicked)
      if(room.seat)return retry(room)
      cleanup(room,room.code?'Oda bağlantısı kesildi.':room.internet?errors.network:'Sunucuya ulaşılamadı. İZ oda sunucusunu başlat veya sunucu adresini değiştir.')
    }
  }
  function retry(room){
    if(current!==room||room.retrying)return
    if(room.retries>=3)return cleanup(room,'Bağlantı yenilenemedi. Oda koduyla tekrar katıl.')
    room.retrying=true
    room.synced=false
    room.sent=0
    room.pingMs=undefined
    room.members=null
    clearTimeout(room.timer)
    clearInterval(room.pinger)
    room.ws.close()
    if(mode==='run')pause()
    onlineView()
    text('roomStatus','Bağlantı yenileniyor… '+(room.retries+1)+' / 3')
    room.retryTimer=setTimeout(()=>{
      if(current!==room)return
      room.retrying=false
      try{bind(room,room.internet?internetRoom():new WebSocket(serverURL(room.form.server)))}
      catch{retry(room)}
    },[500,1300,3000][room.retries++])
  }
  function onlineView(message='',retry=null){
    const room=current
    const connected=room?.code
    const local=!!document.querySelector('meta[name=iz-relay]')
    const markup=connected?

      '<div id="roomDesk"><div id="roomMain"><div class="roomContext"><span id="roomGame"></span><span id="roomResult"></span></div>'+
      '<div id="roomPrompt" role="status">Hazır mısınız?</div>'+
      '<div class="codeRow"><span class="codeLabel">Oda kodu</span><strong id="roomCode">'+room.code+'</strong><button id="roomCopy">Kopyala</button></div>'+

      '<nav><button id="roomPlay" class="hot" '+(room.seat?'hidden':'')+'>Maçı başlat</button>'+
      '<button id="roomReady" class="hot" disabled '+(room.host?'hidden':'')+'>Hazırım</button>'+
      '<button id="roomExit">'+(room.seat?'Odadan ayrıl':'Odayı kapat')+'</button></nav><ol id="roomMembers"></ol>':
      '<p>'+games[O.game][0]+' · Ev sahibi maçı yönetir. Tüm arkadaşların aynı kodla katılabilir.</p>'+
      '<div class="codeRow"><select id="roomSize" aria-label="Oda kapasitesi"></select><button class="hot" id="roomCreate">Oda kur</button></div>'+
      '<div class="codeRow"><input id="roomInput" inputmode="numeric" maxlength="6" placeholder="000000" aria-label="Altı haneli oda kodu" autocomplete="off"><button id="roomJoin">Kodla katıl</button></div>'+
      '<label class="roomUrl">Bağlantı<select id="roomRoute"><option value="internet">İnternet · Otomatik</option><option value="relay">Yerel veya özel sunucu</option></select></label>'+
      '<p id="roomPrivacy">Oda kurarken veya katılırken PeerJS Cloud ile eşleştirilirsin. WebRTC bağlantısında ağ adresin diğer oyuncuya görünebilir.</p>'+
      '<label id="serverField" class="roomUrl">Oda sunucusu<input id="roomServer" type="url" spellcheck="false"></label>'
    const ui='<div id="shortRoom">'+markup+'<p id="roomStatus" role="status"></p>'+(connected?'</div></div>':'')+'</div>'
    const title=connected?'Arkadaş odası':'Online · Arkadaş odası'
    if(dialog.open){body.onchange=null;body.innerHTML=ui;$('h3').textContent=title}
    else show(title,ui)
    if(connected){
      room.members=null
      roomTools.mount(room,refresh)
      click('roomExit',()=>cleanup(room))
      click('roomPlay',()=>{if(canStart()){dialog.close();play()}})
      click('roomReady',()=>{
        if(room!==current||!room.seat||!room.synced||mode==='run')return
        const p=G.p[room.seat]
        if(p?.remote)room.ws.send(p.roomReady?'ready 0':'ready 1')
      })
      click('roomCopy',async()=>{
        try{await navigator.clipboard.writeText(room.code);text('roomCopy','Kopyalandı')}
        catch{
          const range=document.createRange()
          range.selectNodeContents(by('roomCode'))
          getSelection().removeAllRanges()
          getSelection().addRange(range)
          text('roomCopy','Kod seçildi')
        }
      })
      refresh()
      return
    }
    for(let n=minPlayers(O.game);n<=4;n++)by('roomSize').add(new Option(n+' kişilik',n))
    by('roomSize').value=retry?.size??count
    by('roomInput').value=retry?.code??''
    by('roomServer').value=retry?.server??(local?location.origin:read('iz.lobbyServer',serverDefault()))
    const route=by('roomRoute')
    route.value=(retry?.internet??!local)?'internet':'relay'
    route.onchange=()=>{
      by('serverField').hidden=route.value==='internet'
      by('roomPrivacy').hidden=route.value!=='internet'
    }
    route.onchange()
    click('roomCreate',()=>begin(true))
    click('roomJoin',()=>begin(false))
    by('roomInput').onkeydown=e=>{if(e.key==='Enter')begin(false)}
    text('roomStatus',message)
    legacyOnline(true)
  }
  function open(){
    if(!current&&(guest||Object.keys(peers).length))return legacyOnline(false)
    onlineView()
  }
  function enter(host,value,internet=true,server=location.origin,preview=false){
    if(current||guest||Object.keys(peers).length)return false
    onlineView('',{internet,code:host?'':String(value),size:host?value:count,server})
    by('roomRoute').onchange()
    if(!preview)begin(host)
    return !!current||preview
  }
  function init(){
    dialog.addEventListener('close',()=>{
      if(!dialog.open&&current&&!current.code)cleanup(current)
    })
    try{
      const message=sessionStorage.getItem('iz.roomNotice')
      if(message){sessionStorage.removeItem('iz.roomNotice');notice(message)}
    }catch{}
    const invite=new URLSearchParams(location.hash.slice(1))
    const code=invite.get('oda'),route=invite.get('ag')
    if(/^[0-9]{6}$/.test(code)&&['internet','yerel'].includes(route)){
      queueMicrotask(()=>{
        if(!enter(false,code,route==='internet',location.origin,true))return
        text('roomStatus','Oda daveti · Katılmak için Kodla katıl düğmesine bas.')
        by('roomJoin').focus()
        try{history.replaceState(history.state,'',location.href.split('#')[0])}catch{}
      })
    }
  }
  return {open,init,promptRound,clearReady,canStart,setup:()=>roomTools.setup(current),
    create:(n=2,internet=true,server)=>enter(true,n,internet,server),
    join:(code,internet=true,server)=>enter(false,code,internet,server),
    get code(){return current?.code},get active(){return !!current},
    get ping(){return current?.pingMs},
    get socket(){return current?.host?current.ws:null}}
})()
