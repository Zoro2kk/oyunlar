'use strict'

function setupTouchControls(){
 const pad=by('touchPad'), jump=by('jumpTouch'), slots=[by('slotOne'),by('slotTwo')]
 const coarse=matchMedia('(any-pointer: coarse)')
 let swipe=null
 const clear=()=>{swipe=null}
 const active=()=>!pad.hidden && !dialog.open && mode==='run' && !G.ready &&
   G.p[guest||0]?.live && !G.p[guest||0].bot
 canvas.addEventListener('pointerdown',e=>{
   if(!active() || e.pointerType!=='touch' || swipe)return
   swipe={x:e.clientX,y:e.clientY,id:e.pointerId}
   if(e.isTrusted)canvas.setPointerCapture(e.pointerId)
 })
 const move=e=>{
   if(!swipe || swipe.id!==e.pointerId)return
   const x=e.clientX-swipe.x,y=e.clientY-swipe.y
   if(Math.max(Math.abs(x),Math.abs(y))<14)return
   clear()
   if(active())sendAction(0,Math.abs(x)>Math.abs(y)?(x>0?0:2):(y>0?1:3))
 }
 canvas.addEventListener('pointermove',move)
 for(const name of ['pointerup','pointercancel','lostpointercapture']){
   canvas.addEventListener(name,e=>{
     if(name==='pointerup')move(e)
     if(swipe?.id===e.pointerId)clear()
   })
 }
 for(const name of ['blur','resize','orientationchange'])window.addEventListener(name,clear)
 document.addEventListener('visibilitychange',clear)
 ;[jump,...slots].forEach((button,i)=>{
   // Secondary fingers may not produce a compatibility click.
   button.onpointerdown=e=>{
     if(e.pointerType==='touch'&&!button.disabled&&active())sendAction(0,4+i)
   }
   button.onclick=e=>{if(e.pointerType!=='touch'&&active())sendAction(0,4+i)}
 })
 by('pauseTouch').onclick=()=>{if(!guest && mode==='run')pause()}
 by('guestRoom').onclick=()=>by('online').click()
 function refresh(){
   const p=G.p[guest||0]
   const touch=coarse.matches||navigator.maxTouchPoints>0
   by('solo').hidden=lobbyRoom.active||mode!=='menu'||!!guest||!!Object.keys(peers).length
   pad.hidden=mode!=='run'||!touch
   canvas.classList.toggle('swipe',!pad.hidden)
   if(!active())clear()
   if(pad.hidden||!p)return
   const locked=!active()||p.emp>G.t
   const inventory=O.power&&O.inventory
   const single=inventory&&O.singleSlot
   const label=(el,value)=>{if(el.textContent!==value)el.textContent=value}
   const hint=O.fps&&guest&&by('fps').textContent||'Yön için sahada kaydır'
   label(by('swipeHint'),p.reverse>G.t?'Ters yön':p.emp>G.t?'EMP · '+Math.ceil((p.emp-G.t)/1000)+' sn':hint)
   const id=single?p.inventory[0]:null
   jump.hidden=!O.jump&&id==null
   jump.disabled=locked||(id==null&&p.cd>G.t)
   label(jump,id!=null?icons[id]+' '+powers[id]:p.cd>G.t?'Atla '+Math.ceil((p.cd-G.t)/1000)+' sn':'Atla')
   slots.forEach((button,i)=>{
     const power=p.inventory[i]
     button.hidden=!inventory||!!single
     button.disabled=locked||power==null
     label(button,power==null?'Boş '+(i+1):icons[power]+' '+powers[power])
   })
   by('pauseTouch').hidden=!!guest
   by('guestRoom').hidden=!guest
   const target=modeHint().split(' · ')[0]
   label(by('touchGoal'),[modeStatus(p),O.game==='king'?'':target].filter(Boolean).join(' · '))
 }
 coarse.addEventListener('change',refresh)
 return refresh
}

const keyNames={
 ArrowUp:'↑',ArrowLeft:'←',ArrowDown:'↓',ArrowRight:'→',
 ShiftLeft:'Sol Shift',ShiftRight:'Sağ Shift',Comma:',',Period:'.'
}
function bindingName(code){
 return keyNames[code]||code.replace(/^(Key|Digit)/,'').replace('Numpad','Num ')
}
function inventoryKeys(i){
 return keys[i].slice(5,7).map(bindingName)
}

function setupControls(){
 const storage='iz.keys.v2', defaults=keys, defaultLabels=labels
 // Order in the editor differs from the direction codes used by steer().
 const actions=['Sağ','Aşağı','Sol','Yukarı','Atla','Güç 1','Güç 2'], order=[3,2,1,0,4,5,6]
 const allowed=code=>typeof code==='string'&&
  (Object.hasOwn(keyNames,code)||/^(Key[A-Z]|Digit[0-9]|Numpad[0-9])$/.test(code))
 const copy=rows=>rows.map(row=>row.slice())
 const valid=(rows,width)=>Array.isArray(rows)&&
  rows.every(row=>Array.isArray(row)&&row.length===width&&row.every(allowed))&&
  new Set(rows.flat()).size===rows.length*width

 function use(rows){
  keys=rows
  labels=rows.map((row,i)=>{
   if(row.slice(0,5).every((code,d)=>code===defaults[i][d]))return defaultLabels[i]
   const directions=order.slice(0,4).map(d=>bindingName(row[d])).join(' ')
   return directions+' · '+bindingName(row[4])
  })
 }
 const saved=read(storage,null)
 if(saved?.length===defaults.length&&valid(saved,actions.length))use(saved)
 else{
  const previous=read('iz.keys.v1',null)
  if([3,4].includes(previous?.length)&&valid(previous,5)){
   // Every new key taken by a legacy binding frees an old default for reuse.
   const taken=new Set(previous.flat())
   const spare=defaults.slice(0,previous.length).flatMap(row=>row.slice(0,5)).filter(code=>!taken.has(code))
   use(defaults.map((row,i)=>row.map((code,d)=>previous[i]?.[d]??(taken.has(code)?spare.shift():code))))
  }
 }

 click('controls',()=>{
  let draft=copy(keys)
  show('Tuş ayarları',
   '<p>Bir kutu seç ve yeni tuşa bas. Güç 1 ve Güç 2, envanterdeki güçleri kullanır. Boşluk oyunu başlatır ve duraklatır. Konuklar 1. oyuncunun tuşlarını kullanır.</p>'+
   '<div id="bindings" style="display:grid;grid-template-columns:auto repeat(7,minmax(0,1fr));align-items:center;text-align:center;gap:6px"></div>'+
   '<p id="keyHint" role="status"></p><nav><button id="defaultKeys">Varsayılana dön</button>'+
   '<button class="hot" id="saveKeys">Kaydet</button></nav>')
  const grid=by('bindings'),hint=msg=>text('keyHint',msg)
  const idle='Değişiklikler kaydedildiğinde bu cihazda geçerli olur.'
  function draw(){
   grid.replaceChildren()
   for(const title of ['',...order.map(d=>actions[d])]){
    const cell=document.createElement('small')
    cell.textContent=title
    grid.append(cell)
   }
   draft.forEach((row,i)=>{
    const player=document.createElement('strong')
    player.textContent=(i+1)+'. oyuncu'
    grid.append(player)
    for(const d of order){
     const button=document.createElement('button')
     button.style.paddingInline='4px'
     button.setAttribute('aria-label',player.textContent+' '+actions[d])
     function listen(active){
      button.classList.toggle('hot',active)
      button.setAttribute('aria-pressed',String(active))
      button.textContent=active?'…':bindingName(row[d])
      hint(active?'Yeni bir tuşa bas. Esc ile vazgeçebilirsin.':idle)
     }
     listen(false)
     button.onclick=()=>{button.focus();listen(!button.classList.contains('hot'))}
     button.onblur=()=>listen(false)
     button.onkeydown=e=>{
      if(!button.classList.contains('hot')||e.code==='Tab')return
      e.preventDefault()
      e.stopPropagation()
      if(e.repeat)return
      if(e.code==='Escape'){listen(false);return}
      if(e.ctrlKey||e.metaKey||e.altKey||!allowed(e.code)){
       hint(e.code==='Space'?'Boşluk oyun için ayrıldı.':'Harf, rakam, yön, Shift, virgül veya nokta tuşu seç.')
       return
      }
      const other=draft.findIndex(r=>r.includes(e.code))
      if(other!==-1&&row[d]!==e.code){
       hint(bindingName(e.code)+' zaten '+(other+1)+'. oyuncunun '+actions[draft[other].indexOf(e.code)]+' tuşu.')
       return
      }
      row[d]=e.code
      listen(false)
     }
     grid.append(button)
    }
   })
  }
  draw()
  click('defaultKeys',()=>{draft=copy(defaults);draw();hint('Varsayılan tuşlara dönmek için kaydet.')})
  click('saveKeys',()=>{
   use(draft)
   save(storage,keys)
   dialog.close()
   hud=''
   render()
  })
 })
}
