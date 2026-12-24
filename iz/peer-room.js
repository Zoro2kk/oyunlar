'use strict'

// Loaded only after a player chooses an internet room, never for offline play.
let peerLoader
function loadPeer(){
  if(window.Peer)return Promise.resolve(window.Peer)
  if(!peerLoader)peerLoader=new Promise((resolve,reject)=>{
    const script=document.createElement('script')
    script.src='https://cdnjs.cloudflare.com/ajax/libs/peerjs/1.5.5/peerjs.min.js'
    script.integrity='sha384-x0YgkOr/3UOZP2CRDxGW9e0Q+2Qjyr3uJrm4xU32Y7ZCNAo7Cc7bjhrZMi/dwczu'
    script.crossOrigin='anonymous'
    script.referrerPolicy='no-referrer'
    script.onload=()=>window.Peer?resolve(window.Peer):reject()
    script.onerror=()=>{script.remove();reject()}
    document.head.append(script)
  }).catch(()=>{peerLoader=null;throw Error('peer-load')})
  return peerLoader
}

// Translate direct data channels into the same room events as the local relay.
function internetRoom(){
  let peer,request,upstream,closed=false,retries=0,joined=false,registered=false
  const members=new Map()
  const owners=new Map()
  const encode=createSnapshotEncoder()
  const address=code=>'iz-neonarena-v26-'+code
  const emit=data=>{if(!closed)socket.onmessage({data})}
  const fail=reason=>emit('error '+reason)
  const socket={
    readyState:0,bufferedAmount:0,
    get peerConnection(){return upstream?.peerConnection},
    close(){
      if(closed)return
      closed=true
      socket.readyState=3
      if(members.size){
        for(const link of members.values())if(link.open)link.send('error closed')
        setTimeout(()=>peer?.destroy(),250)
      }else peer?.destroy()
      members.clear()
    },
    send(data){
      if(closed)return
      if(!request){
        request=JSON.parse(data)
        start()
      }else if(upstream){
        if(upstream.open)upstream.send(data)
      }else if(/^kick [123]$/.test(data)){
        const seat=Number(data.at(-1)),link=members.get(seat)
        if(!link)return
        owners.delete(seat)
        members.delete(seat)
        emit('left '+seat)
        link.send('error kicked')
        setTimeout(()=>link.close(),250)
      }
    },
    sendState(state){
      if(closed||!members.size)return
      const ready=[...members.values()].filter(link=>
        link.open && (link.dataChannel?.bufferedAmount||0)<16384 && !link.bufferSize)
      if(!ready.length)return
      const frame=encode(state)
      for(const link of ready){
        const packet=frame.forLink(link.metadata?.trailDelta?link.lastFrame:null)
        for(let i=0;i<packet.length;i+=12000)
          link.send((i+12000>=packet.length?'!':'+')+packet.slice(i,i+12000))
        link.lastFrame=frame.sequence
      }
    }
  }
  function accept(link){
    let seat
    const leave=()=>{
      if(members.get(seat)!==link)return
      members.delete(seat)
      emit('left '+seat)
    }
    link.on('error',leave)
    link.on('close',leave)
    link.on('data',data=>{
      if(members.get(seat)!==link||typeof data!=='string')return
      if(/^[0-6]$/.test(data))emit('key '+seat+' '+data)
      else if(/^ready [01]$/.test(data))emit('ready '+seat+' '+data.at(-1))
      else if(data.length<=487&&data.startsWith('social '))emit('social '+seat+' '+data.slice(7))
      else if(/^ping [0-9]{1,16}$/.test(data))link.send('pong '+data.slice(5))
    })
    link.on('open',()=>{
      const {name,version,clientId}=link.metadata||{}
      const reject=why=>{
        link.send('error '+why)
        setTimeout(()=>link.close(),1000)
      }
      if(version!==request.version)return reject('version')
      if(typeof name!=='string'||!name.trim()||name.length>14||/[\r\n]/.test(name))return reject('invalid')
      const id=typeof clientId==='string'&&/^[0-9a-f]{32}$/.test(clientId)?clientId:null
      const seats=[1,2,3].filter(i=>i<request.count)
      seat=(id&&seats.find(i=>owners.get(i)===id))||seats.find(i=>!members.has(i))
      if(!seat)return reject('full')
      const old=members.get(seat)
      if(old){
        members.delete(seat)
        emit('left '+seat)
        old.send('error replaced')
        setTimeout(()=>old.close(),250)
      }
      owners.set(seat,id)
      members.set(seat,link)
      link.send('seat '+seat)
      emit('add '+seat+' '+name.trim())
    })
  }
  function join(){
    let partial=''
    const link=upstream=peer.connect(address(request.code),{
      reliable:true,serialization:'raw',metadata:{name:request.name,version:request.version,clientId:request.clientId,trailDelta:true}
    })
    link.on('data',data=>{
      if(typeof data!=='string')return
      if(!joined){
        if(/^seat [123]$/.test(data))joined=true
        else if(!/^error (full|version|invalid)$/.test(data))return
        emit(data)
      }else if(/^(error (kicked|closed|replaced)|pong [0-9]{1,16})$/.test(data))emit(data)
      else if(data[0]==='!'||data[0]==='+'){
        partial+=data.slice(1)
        if(partial.length>2000000)return fail('invalid')
        if(data[0]==='!'){emit('!'+partial);partial=''}
      }
    })
    link.on('error',()=>fail('network'))
    link.on('close',()=>{if(!closed)socket.onclose({code:1006})})
  }
  async function start(){
    let Peer
    try{Peer=await loadPeer()}catch{return fail('library')}
    if(closed)return
    const host=request.action==='create'
    const code=String(crypto.getRandomValues(new Uint32Array(1))[0]%1000000).padStart(6,'0')
    const id=host?address(code):'iz-guest-'+crypto.getRandomValues(new Uint32Array(4)).join('-')
    const instance=peer=new Peer(id,{secure:true,debug:0})
    instance.on('open',()=>{
      if(instance!==peer||closed||registered)return
      registered=true
      if(host)emit('code '+code)
      else join()
    })
    instance.on('connection',link=>{
      if(host&&!closed&&peer===instance)accept(link)
      else link.close()
    })
    instance.on('error',err=>{
      if(closed||instance!==peer)return
      if(host&&!registered&&err.type==='unavailable-id'&&retries++<4){
        peer=null
        instance.destroy()
        start()
      }else if(err.type==='peer-unavailable'&&!host)fail('missing')
      else if(!registered||instance.destroyed||!host&&!joined)fail('network')
    })
    instance.on('disconnected',()=>{
      if(closed||peer!==instance||!registered)return
      if(!instance.destroyed)instance.reconnect()
    })
    instance.on('close',()=>{if(!closed&&peer===instance)fail('network')})
  }
  queueMicrotask(()=>{if(!closed){socket.readyState=1;socket.onopen()}})
  return socket
}
