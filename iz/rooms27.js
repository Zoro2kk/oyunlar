'use strict'

// Room-only state. Network identities and transport details stay out of G.
const roomTools=(()=>{
  function clientId(){
    return [...crypto.getRandomValues(new Uint8Array(16))].map(n=>n.toString(16).padStart(2,'0')).join('')
  }
  function initial(){
    return {votes:{},lines:[],ping:{},revision:0}
  }
  function legal(game,map){
    return typeof game==='string'&&Object.hasOwn(games,game)&&minPlayers(game)<=count&&
      Number.isInteger(map)&&map>=0&&map<maps.length
  }
  function setup(room){
    if(!room?.host)return
    for(const p of G.p){
      if(p.remote){
        const style=peers[p.i]?.style
        if(style)[p.ship,p.trail]=style
      }else if(p.i&&Object.hasOwn(room.bots,p.i))p.bot=room.bots[p.i]
    }
    G.social=room.social
  }
  function forget(room,i){
    if(!room?.host)return
    delete room.social.ping[i]
    delete room.social.votes[i]
    for(const type of ['ping','say','vote'])delete room.limits[type+'-'+i]
    room.social.revision++
  }
  function receive(room,i,raw){
    if(!room.host||raw.length>480||i&&peers[i]?.room!==room)return false
    let item
    try{item=JSON.parse(raw)}catch{return false}
    if(!Array.isArray(item))return false
    const [type,a,b]=item
    const s=room.social,now=performance.now()
    const key=type+'-'+i
    if(type==='style'&&i&&[a,b].every(v=>Number.isInteger(v)&&v>=0&&v<=5)){
      if(peers[i].style)return false
      peers[i].style=[a,b]
      peers[i].ship=a
      peers[i].trail=b
      G.p[i].ship=a
      G.p[i].trail=b
      return true
    }
    if(type==='ping'&&i&&Number.isInteger(a)&&a>=0&&a<30000){
      if(now-(room.limits[key]??-Infinity)<1000)return false
      s.ping[i]=a
    }else if(mode==='run')return false
    else if(type==='say'&&typeof a==='string'){
      if(now-(room.limits[key]??-Infinity)<850)return false
      const line=clean(a)
      if(!line)return false
      s.lines.push([i,G.p[i].name,line])
      if(s.lines.length>12)s.lines.shift()
    }else if(type==='vote'&&legal(a,b)){
      if(now-(room.limits[key]??-Infinity)<300)return false
      // The first vote shares a proposal, following votes update the same card.
      if(!s.lines.some(line=>line[3]===a&&line[4]===b)){
        s.lines.push([i,G.p[i].name,'',a,b])
        if(s.lines.length>12)s.lines.shift()
      }
      s.votes[i]=[a,b]
    }else return false
    room.limits[key]=now
    s.revision++
    return true
  }
  function clean(message){
    return message.replace(/[\u0000-\u001f\u007f-\u009f\u202a-\u202e\u2066-\u2069]/g,' ').trim().slice(0,120)
  }
  function choice(votes){
    const options=Object.values(votes).filter(pair=>legal(...pair))
    if(!options.length)return
    // Vote on a whole pairing. Host vote breaks ties, then lowest seat.
    const rank=([game,map])=>options.filter(([a,b])=>a===game&&b===map).length
    return [...options].sort((a,b)=>rank(b)-rank(a))[0]
  }
  function button(label,handler){
    const el=document.createElement('button')
    el.type='button'
    el.textContent=label
    el.onclick=handler
    return el
  }
  function member(room,i,row,connected,refresh){
    if(!i)return
    const s=room.host?room.social:G.social
    if(connected){
      const ping=s?.ping?.[i]
      if(Number.isInteger(ping)){
        const label=document.createElement('small')
        label.className='roomPing'
        label.textContent=ping+' ms'
        label.title=room.internet?'Ev sahibine gidiş dönüş':'Oda sunucusuna gidiş dönüş'
        row.firstChild.append(label)
      }
    }else if(G.p[i].bot){
      row.firstChild.textContent=(i+1)+' · '+G.p[i].name+' · Bot'
    }
    if(!room.host)return
    if(connected){
      const kick=button('Çıkar',()=>{
        if(!peers[i]||peers[i]!==target)return
        if(kick.dataset.confirm!=='1'){
          kick.dataset.confirm='1'
          kick.textContent='Onayla'
          setTimeout(()=>{kick.dataset.confirm='0';kick.textContent='Çıkar'},3000)
          return
        }
        room.ws.send('kick '+i)
      })
      const target=peers[i]
      kick.className='kickSeat'
      kick.setAttribute('aria-label',target.name+' oyuncusunu çıkar')
      row.append(kick)
    }else{
      const toggle=button(G.p[i].bot?'Botu kaldır':'Bot ekle',()=>{
        if(peers[i]||mode==='run')return
        G.p[i].bot=room.bots[i]=!G.p[i].bot
        lobbyRoom.clearReady()
        hud=''
        render()
        refresh()
        broadcast()
      })
      toggle.className='botSeat'
      row.append(toggle)
    }
  }
  function invite(room){
    const url=new URL(location.href)
    if(!room.internet){
      const server=new URL(room.form.server)
      if(server.host!==url.host||url.protocol==='file:')return null
    }
    if(url.protocol==='file:')return null
    url.search=''
    url.hash='oda='+room.code+'&ag='+(room.internet?'internet':'yerel')
    return url.href
  }
  function mount(room,refresh){
    const link=invite(room)
    if(link){
      const copy=button('Davet linki',async()=>{
        try{
          await navigator.clipboard.writeText(link)
          copy.textContent='Kopyalandı'
        }catch{
          const field=document.createElement('input')
          field.readOnly=true
          field.value=link
          field.setAttribute('aria-label','Davet bağlantısı')
          copy.closest('.codeRow').after(field)
          field.select()
          copy.disabled=true
        }
      })
      copy.id='roomInvite'
      copy.dataset.link=link
      by('roomCopy').after(copy)
    }
    by('roomMain').insertAdjacentHTML('beforeend',
      '<div id="roomBallot"><div class="roomHeading">Mod ve harita<button id="jumpChat">Sohbet ↓</button></div>'+
      '<div class="roomChoices"><select id="voteMode" aria-label="Oyun modu"></select><select id="voteMap" aria-label="Harita"></select>'+
      '<button id="roomVote">Sohbette öner</button></div><div id="roomDecision"><div id="roomVotes"></div>'+
      '<button id="applyVote" '+(room.host?'':'hidden')+'>Sonucu uygula</button></div></div>')
    by('roomDesk').insertAdjacentHTML('beforeend',
      '<div id="roomExtras"><div id="roomChat" class="roomHeading"><svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true"><path d="M4 4h16v13H10l-6 4zM8 9h8M8 12h5"/></svg>Oda sohbeti <span id="roomChatCount"></span><button id="jumpRoom">Oda ↑</button></div>'+
      '<div id="roomLines" role="log" aria-label="Oda sohbeti"></div><div class="roomChoices"><input id="roomMessage" aria-label="Oda mesajı" maxlength="120" placeholder="Mesaj yaz…" autocomplete="off">'+
      '<button id="roomSend">Gönder</button></div></div>')
    click('jumpRoom',()=>by('roomPrompt').scrollIntoView({block:'center'}))
    click('jumpChat',()=>by('roomExtras').scrollIntoView({block:'center'}))
    maps.forEach((map,i)=>by('voteMap').add(new Option(map,i)))
    by('voteMap').value=O.map
    function send(item){
      if(mode==='run'||!room.synced&&!room.host||room.ws.readyState!==1)return false
      const raw=JSON.stringify(item)
      if(room.host){
        if(!receive(room,0,raw))return false
        refresh()
        broadcast()
      }else room.ws.send('social '+raw)
      return true
    }
    const sendButton=by('roomSend'),input=by('roomMessage')
    sendButton.onclick=()=>{
      const line=clean(input.value)
      if(!line||sendButton.disabled||!send(['say',line]))return
      input.value=''
      sendButton.disabled=true
      setTimeout(()=>{sendButton.disabled=false},1000)
      input.focus()
    }
    input.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing)sendButton.click()}
    const vote=by('roomVote')
    vote.onclick=()=>{
      if(!send(['vote',by('voteMode').value,+by('voteMap').value]))return
      vote.disabled=true
      setTimeout(()=>{vote.disabled=false},450)
    }
    if(room.host)click('applyVote',()=>{
      const win=choice(room.social.votes)
      if(!win||mode!=='menu'&&mode!=='end')return
      O.game=win[0]
      O.map=win[1]
      room.social.votes={}
      room.social.lines=room.social.lines.filter(line=>line.length===3)
      room.social.revision++
      reset()
      refresh()
      broadcast()
    })
  }
  function draw(room){
    if(!by('roomExtras'))return
    const select=by('voteMode'),stamp=count+' '+O.game+' '+O.map
    if(select.dataset.stamp!==stamp){
      select.dataset.stamp=stamp
      select.replaceChildren()
      for(const [id,game] of Object.entries(games))if(minPlayers(id)<=count)select.add(new Option(game[0],id))
      select.value=O.game
      by('voteMap').value=O.map
    }
    by('roomBallot').hidden=by('roomExtras').hidden=mode==='run'||!room.host&&!room.synced
    const s=room.host?room.social:G.social
    if(!s?.votes||!Array.isArray(s.lines))return
    const votes=by('roomVotes'),lines=by('roomLines')
    const ballot=JSON.stringify([s.votes,mode])
    if(votes.dataset.value!==ballot){
      votes.dataset.value=ballot
      votes.replaceChildren()
      const winner=choice(s.votes)
      const available=mode==='menu'||mode==='end'
      votes.textContent=winner?'Önde · '+games[winner[0]][0]+' / '+maps[winner[1]]:'Önerini paylaş, herkes sohbetten oy versin.'
      if(winner&&!available)votes.append(' · Maç bitince uygulanabilir.')
      by('applyVote').disabled=!winner||!available
      by('applyVote').hidden=!room.host||!winner
    }
    const chat=JSON.stringify([s.lines,s.votes])
    if(lines.dataset.value!==chat){
      const atBottom=lines.scrollHeight-lines.scrollTop-lines.clientHeight<30
      lines.dataset.value=chat
      lines.replaceChildren()
      if(!s.lines.length){
        const hint=document.createElement('div')
        hint.className='roomHint'
        hint.textContent='İlk mesajı yaz veya bir mod öner.'
        lines.append(hint)
      }
      for(const [i,name,line,game,map] of s.lines){
        const item=document.createElement('div'),who=document.createElement('strong')
        who.textContent=name
        who.style.color=G.p[i]?.color||'#7ffbe7'
        item.append(who)
        if(legal(game,map)){
          item.className='proposal'
          who.append(' önerdi')
          const card=document.createElement('div'),title=document.createElement('span')
          card.style.setProperty('--accent',games[game][3])
          card.innerHTML=gameIcon(game)
          const same=pair=>pair?.[0]===game&&pair[1]===map
          const total=Object.values(s.votes).filter(same).length
          const chosen=same(s.votes[room.seat||0])
          title.textContent=games[game][0]+' · '+maps[map]
          const count=document.createElement('small')
          count.textContent=total+' oy'
          title.append(count)
          const vote=button(chosen?'✓ Oyum':'Oy ver',()=>{
            by('voteMode').value=game
            by('voteMap').value=map
            by('roomVote').click()
          })
          vote.setAttribute('aria-pressed',String(chosen))
          vote.disabled=chosen
          card.append(title,vote)
          item.append(card)
        }else item.append(line)
        lines.append(item)
      }
      text('roomChatCount',s.lines.length||'')
      if(atBottom)lines.scrollTop=lines.scrollHeight
    }
  }
  return {initial,setup,forget,clientId,receive,member,mount,draw}
})()
