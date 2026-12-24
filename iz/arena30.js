'use strict'

// Arena accounts belong to one server. Credentials never enter game snapshots.
const arenaOnline=(()=>{
  let socket,endpoint='',me=null,queued=false,duel=null,notice='',tab='match'
  const visible=()=>dialog.open&&by('arenaPanel')
  function tell(op,data={}){
    if(socket?.readyState===1)socket.send(JSON.stringify({op,...data}))
  }
  function url(value){
    const u=new URL(value)
    if(!['https:','wss:','http:','ws:'].includes(u.protocol)||u.username||u.password)throw Error()
    const secure=['https:','wss:'].includes(u.protocol)
    if(!secure&&(!['localhost','127.0.0.1','[::1]'].includes(u.hostname)||location.protocol==='https:'))throw Error()
    return (secure?'wss://':'ws://')+u.host+'/arena'
  }
  function leaveBoard(){
    if(!duel)return
    const saved=duel
    duel=null
    guest=channel=null
    guestMotion.clear()
    O=saved.options
    by('count').value=saved.count
    for(const id of ['profile','maps','modes','loadout','reset','career'])by(id).disabled=false
    text('online','Online')
    by('arenaBack').hidden=true
    hud=cache=''
    reset()
  }
  function leaveAccount(){
    if(socket)socket.close()
    socket=null
    me=null
    queued=false
    notice=''
    tab='match'
    leaveBoard()
    if(mode==='menu')render()
  }
  function board(s){
    if(!duel){
      if(!queued||guest||lobbyRoom.active||mode!=='menu'||Object.keys(peers).length){
        tell('leave')
        return
      }
      const seat=s.p.findIndex(p=>p.name===me.name)
      if(seat<0)throw Error()
      duel={options:O,count,seat,ranked:s.ranked}
      queued=false
      dialog.close()
      O={...O,game:'classic',goal:1,map:0,power:false,inventory:false,jump:true,shrink:true,endless:false,fast:false,dark:false,chaos:false}
      size(2)
      by('count').value=2
      for(const id of ['count','profile','maps','modes','loadout','reset','career'])by(id).disabled=true
      guest=1
      channel={readyState:'open',send:d=>tell('move',{d:Number(d)})}
      text('online','Düello')
      guestLink.reset(null,'Arena')
      guestMotion.clear()
      particles=[]
      replay.start(null)
      cache=hud=''
    }
    const seat=duel.seat, id=i=>i===seat?1:0
    const p=[s.p[1-seat],s.p[seat]].map((a,i)=>({...a,i,
      color:i?'#befe54':'#ff689f',avatar:i?'◆':'◇',bot:false,pattern:0,glow:7,
      ghost:0,emp:0,shield:false,reverse:0,ice:0,turbo:0,magnet:0,pickups:0,inventory:[null,null],time:s.t}))
    const first=G.serial!==s.serial
    let trail=first?{}:G.trail
    if(s.drop.length||s.put.length){
      trail={...trail}
      for(const k of s.drop)delete trail[k]
      for(const [k,[i,t,prev]] of s.put)trail[k]=[id(i),t,prev]
    }
    const end=s.winner!=null,winner=end&&s.winner>=0?id(s.winner):-1
    const winners=winner<0?[]:[winner]
    score=p.map(a=>Number(a.i===winner))
    G={serial:s.serial,trail,p,t:s.t,ready:s.ready,r:s.r,winner,winners,champions:winners,
      blocks:[],gates:[],items:[],mines:[],clones:[],totals:p.map(a=>({...a})),
      deaths:p.filter(a=>!a.live).map(a=>({t:s.t,victim:a.i,x:a.x,y:a.y,reason:s.reason})),
      notice:s.reason||'',until:s.t+2000}
    mode=end?'end':'run'
    replay.receive(G)
    guestMotion.push(G,mode,performance.now())
    if(first||end){
      by('arenaBack').hidden=!end
      if(end&&visible())dialog.close()
      render()
    }
  }
  function login(create){
    let address
    try{address=url(by('arenaServer').value.trim())}
    catch{return text('arenaNote','Geçerli bir HTTPS adresi veya bu cihazdaki yerel sunucuyu gir.')}
    const name=by('arenaName').value.trim(),password=by('arenaPassword').value
    if(!/^[A-Za-z0-9_ÇĞİÖŞÜçğıöşü]{3,14}$/.test(name)||password.length<10||password.length>128)
      return text('arenaNote','Adın 3–14 harf, rakam veya alt çizgi içersin. Parolan 10–128 karakter olsun.')
    if(socket)return
    endpoint=address
    notice=''
    text('arenaNote','Bağlanılıyor…')
    const ws=socket=new WebSocket(address)
    by('arenaPassword').value=''
    const timer=setTimeout(()=>{if(!me&&socket===ws)ws.close()},12000)
    ws.onopen=()=>{
      if(ws===socket)tell(create?'register':'login',{version:byVersion(),name,password})
      ws.onopen=null
    }
    ws.onmessage=e=>{
      if(ws!==socket)return
      try{
        const data=JSON.parse(e.data)
        if(data.kind==='duel')return board(data)
        if(data.kind==='error')notice=data.message
        if(data.kind==='profile'){
          clearTimeout(timer)
          me=data
          save('iz.arenaHost',address)
          if(mode==='menu')render()
        }
        if(data.kind==='queue')queued=true
        if(visible())open()
      }catch{ws.close()}
    }
    ws.onclose=()=>{
      clearTimeout(timer)
      if(socket!==ws)return
      const message=notice||'Bağlantı kesildi. Arena sunucusunu ve adresini kontrol et.'
      const showError=visible()||duel
      leaveAccount()
      notice=message
      if(showError)open()
    }
  }
  function byVersion(){return document.querySelector('.version').textContent.slice(1)}
  function button(el,title,fn){
    const b=document.createElement('button')
    b.textContent=title;b.onclick=fn;el.append(b)
    return b
  }
  function row(label,detail){
    const line=document.createElement('div')
    line.className='arenaLine'
    const who=document.createElement('strong'),value=document.createElement('span')
    who.textContent=label
    value.textContent=detail
    line.append(who,value)
    by('arenaList').append(line)
    return line
  }
  function open(){
    if(!duel&&(mode!=='menu'||guest||Object.keys(peers).length||lobbyRoom.active)){
      if(!dialog.open)show('Arena','<p>Önce maçı bitirip ana menüye dön veya arkadaş odasından ayrıl.</p>')
      return
    }
    const markup='<div id="arenaPanel"><div id="arenaHead"></div><nav id="arenaTabs"></nav><div id="arenaList"></div><p role="status" id="arenaNote"></p></div>'
    if(visible())body.innerHTML=markup
    else show('Arena · 1’e 1',markup)
    const head=by('arenaHead'),nav=by('arenaTabs'),list=by('arenaList')
    text('arenaNote',notice)
    if(!me){
      head.textContent='Hesabın ve sıralaman seçtiğin sunucuya bağlıdır. Yalnızca güvendiğin bir sunucu kullan. Arkadaş odaları hesap gerektirmez.'
      list.innerHTML='<label>Sunucu<input id="arenaServer" type="url" placeholder="https://…" autocomplete="off"></label><label>Oyuncu adı<input id="arenaName" maxlength="14" autocomplete="username" placeholder="3–14 karakter"></label><label>Parola<input id="arenaPassword" type="password" maxlength="128" autocomplete="current-password" placeholder="En az 10 karakter"></label><nav><button class="hot" id="arenaLogin">Giriş yap</button><button id="arenaRegister">Hesap aç</button></nav>'
      const local=document.querySelector('meta[name="iz-relay"]')
      by('arenaServer').value=endpoint||read('iz.arenaHost',local?location.origin:'')
      click('arenaLogin',()=>login(false))
      click('arenaRegister',()=>login(true))
      by('arenaPassword').onkeydown=e=>{if(e.key==='Enter')login(false)}
      return
    }
    head.textContent=me.name+'   ·   '+me.elo+' puan   ·   '+me.wins+' galibiyet / '+me.total+' dereceli maç'
    if(duel){
      if(mode==='end'){
        button(nav,'Ana menü',()=>{dialog.close();leaveBoard()})
      }else{
        list.textContent='Ayrılırsan maçı rakibin kazanır. Düello bu pencere açıkken devam eder.'
        button(nav,'Devam et',()=>dialog.close()).className='hot'
        button(nav,'Maçtan çekil',()=>{tell('leave');dialog.close()})
      }
      return
    }
    if(queued){
      list.textContent='Rakip aranıyor… Diğer oyuncu aynı sunucuda aynı maç türünü seçtiğinde düello başlar.'
      button(nav,'Aramayı iptal et',cancel)
      return
    }
    for(const [id,title] of [['match','Oyna'],['friends','Arkadaşlar'],['top','Sıralama']]){
      const b=button(nav,title,()=>{tab=id;notice='';open();tell('profile')})
      b.setAttribute('aria-pressed',String(tab===id))
    }
    button(nav,'Çıkış',()=>{leaveAccount();open()})
    if(tab==='match'){
      list.innerHTML='<h4>Klasik düello</h4><p>90 saniye · Daralan alan · İz atlama</p><p>İlk elenen kaybeder. Süre dolarsa maç berabere biter. Dereceli maçta sonuç sıralama puanını etkiler. Bağlantın koparsa maçı kaybedersin.</p><nav><button id="quickMatch">Rastgele rakip</button><button class="hot" id="ratedMatch">Dereceli maç</button></nav>'
      for(const id of ['quickMatch','ratedMatch'])click(id,()=>{
        notice=''
        queued=true
        tell('queue',{ranked:id==='ratedMatch'})
        open()
      })
    }else if(tab==='friends'){
      list.innerHTML='<nav><input id="friendName" placeholder="Oyuncu adı" aria-label="Oyuncu adı" maxlength="14"><button id="addFriend">İstek gönder</button></nav>'
      click('addFriend',()=>{notice='';tell('friend',{name:by('friendName').value.trim()})})
      if(!me.people.length)row('Henüz arkadaş yok','İstekleri burada göreceksin.')
      for(const [name,sent,received] of me.people){
        const line=row(name,!sent?'Gelen istek':received?'Arkadaş':'Yanıt bekleniyor')
        if(!sent)button(line,'Kabul et',()=>tell('friend',{name}))
        button(line,!sent?'Reddet':received?'Kaldır':'Geri al',()=>tell('remove',{name}))
      }
    }else{
      if(!me.top.length)row('Sıralama boş','İlk dereceli maçını tamamla.')
      me.top.forEach(([name,points,total,wins],i)=>row((i+1)+'. '+name,points+' puan · '+wins+'/'+total+' galibiyet'))
    }
  }
  function cancel(){
    queued=false
    tell('cancel')
    if(visible())open()
  }
  function init(){
    click('arenaOnline',open)
    click('arenaBack',()=>{notice='';leaveBoard();open()})
    dialog.addEventListener('close',()=>{
      if(!dialog.open&&!duel&&queued)cancel()
      if(!dialog.open&&!duel&&!me&&socket)leaveAccount()
    })
  }
  return {init,open,get userId(){return me?endpoint+'/'+me.id:null},get playing(){return !!duel}}
})()

