'use strict'

function setupControls(){
 const storage='iz.keys.v1', defaults=keys, defaultLabels=labels
 // Order in the editor differs from the direction codes used by steer().
 const actions=['Sağ','Aşağı','Sol','Yukarı','Atla'], order=[3,2,1,0,4]
 const names={ArrowUp:'↑',ArrowLeft:'←',ArrowDown:'↓',ArrowRight:'→',ShiftLeft:'Sol Shift',ShiftRight:'Sağ Shift'}
 const allowed=code=>typeof code==='string'&&
  (Object.hasOwn(names,code)||/^(Key[A-Z]|Digit[0-9]|Numpad[0-9])$/.test(code))
 const pretty=code=>names[code]||code.replace(/^(Key|Digit)/,'').replace('Numpad','Num ')
 const copy=rows=>rows.map(row=>row.slice())

 function use(rows){
  keys=rows
  labels=rows.map((row,i)=>{
   if(row.every((code,d)=>code===defaults[i][d]))return defaultLabels[i]
   const directions=order.slice(0,4).map(d=>pretty(row[d])).join(' ')
   return directions+' · '+pretty(row[4])
  })
 }
 const saved=read(storage,null)
 if(Array.isArray(saved)&&[3,4].includes(saved.length)&&
    saved.every(row=>Array.isArray(row)&&row.length===actions.length&&row.every(allowed))&&
    new Set(saved.flat()).size===saved.length*actions.length){
  if(saved.length===3){
   // v2.0 players may already have claimed one or more numpad keys.
   const taken=new Set(saved.flat())
   const spare=Array.from({length:20},(_,i)=>(i<10?'Numpad':'Digit')+(i%10))
    .filter(code=>!taken.has(code)&&!defaults[3].includes(code))
   saved.push(defaults[3].map(code=>taken.has(code)?spare.shift():code))
  }
  use(saved)
 }

 click('controls',()=>{
  let draft=copy(keys)
  show('Tuş ayarları',
   '<p>Bir tuş seç, ardından harf, rakam, yön veya Shift tuşuna bas. Boşluk oyunu başlatır ve duraklatır. Çevrim içi konuklar 1. oyuncunun tuşlarını kullanır.</p>'+
   '<div id="bindings" style="display:grid;grid-template-columns:auto repeat(5,1fr);align-items:center;text-align:center;gap:7px"></div>'+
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
     button.setAttribute('aria-label',player.textContent+' '+actions[d])
     function listen(active){
      button.classList.toggle('hot',active)
      button.setAttribute('aria-pressed',String(active))
      button.textContent=active?'…':pretty(row[d])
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
       hint(e.code==='Space'?'Boşluk oyun için ayrıldı.':'Bir harf, rakam, yön veya Shift tuşu seç.')
       return
      }
      const other=draft.findIndex(r=>r.includes(e.code))
      if(other!==-1&&row[d]!==e.code){
       hint(pretty(e.code)+' zaten '+(other+1)+'. oyuncunun '+actions[draft[other].indexOf(e.code)]+' tuşu.')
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
