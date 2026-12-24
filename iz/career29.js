'use strict'

// Stored separately from the legacy high score table. A remote player owns
// profile 0 on their own device, regardless of their seat on the host.
const career29=(()=>{
  const cosmetics={
    ship:[['Ok',1],['Kanat',2],['Yörünge',4],['Delta',7],['Şahin',1],['Pulsar',5]],
    trail:[['Klasik',1],['Kıvılcım',2],['İkiz',3],['Foton',6],['Şerit',1],['Yıldız',5]]
  }
  const missions=[
    ['rounds',3,20,'3 tur oyna'],['roundWins',1,25,'Bir tur kazan'],
    ['kills',2,30,'2 rakip ele'],['seconds',60,20,'60 saniye hayatta kal'],
    ['matches',1,25,'Bir maç tamamla'],['modes',2,30,'2 farklı mod oyna']
  ]
  const badges=[
    ['rounds',1,15,'İlk iz','Bir tur tamamla'],
    ['wins',1,30,'Podyum','Bir maç kazan'],
    ['kills',10,40,'Avcı','10 rakip ele'],
    ['modes',5,40,'Kâşif','5 farklı modda oyna'],
    ['pickups',15,40,'Koleksiyoncu','15 güç topla'],
    ['jumps',5,50,'Akrobat','5 kez iz atla'],
    ['best',3,75,'Seri','Üst üste 3 maç kazan'],
    ['wins',25,120,'Efsane','25 maç kazan']
  ]
  const counts=['rounds','roundWins','wins','matches','kills','ms','jumps','pickups','streak','best','xp']
  const int=n=>Number.isSafeInteger(n)&&n>=0?n:0
  const level=s=>1+Math.floor(s.xp/100)
  const price=(kind,id)=>cosmetics[kind][id]?.[1]??Infinity
  const today=(now=new Date())=>Date.UTC(now.getFullYear(),now.getMonth(),now.getDate())/86400000
  const daily=day=>[missions[day%2],missions[2+(day>>1)%2],missions[4+(day>>2)%2]]
  const value=(s,k)=>k==='modes'?s.modes.length:k==='seconds'?Math.floor(s.ms/1000):s[k]
  const done=(s,[k,n])=>value(s,k)>=n
  const normalize=source=>{
    const s={modes:Array.isArray(source?.modes)?[...new Set(source.modes.filter(id=>Object.hasOwn(games,id)))]:[]}
    for(const k of counts)s[k]=int(source?.[k])
    return s
  }
  function parse(source,day){
    const s=normalize(source)
    s.day=day
    s.daily=normalize(source?.day===day?source.daily:null)
    for(const k of ['ship','trail']){
      const id=int(source?.[k])
      s[k]=level(s)>=price(k,id)?id:0
    }
    return s
  }
  function earn(s,summary){
    const {p,game,won,champion,ended}=summary
    const tasks=daily(s.day)
    const pending=tasks.filter(task=>!done(s.daily,task))
    const locked=badges.filter(task=>!done(s,task))
    const initial=level(s)
    const active=!p.waiting
    // A tournament contestant can sit out the final and still finish the match.
    for(const group of [s,s.daily]){
      if(active){
        group.rounds++
        if(won)group.roundWins++
        group.ms+=int(p.time)
        for(const k of ['kills','pickups','jumps'])group[k]+=int(p[k])
        if(!group.modes.includes(game))group.modes.push(game)
      }
      if(ended){
        group.matches++
        if(champion){group.wins++;group.streak++}
        else group.streak=0
        group.best=Math.max(group.best,group.streak)
      }
    }
    const rewards=[...pending.filter(task=>done(s.daily,task)),...locked.filter(task=>done(s,task))]
    const xp=(active?5+Math.floor(int(p.time)/5000)+(won?20:0):0)+
      (champion?50:0)+rewards.reduce((n,task)=>n+task[2],0)
    s.xp+=xp
    return {xp,rewards,leveled:level(s)>initial}
  }

  const session=new Map()
  const identity=()=>typeof arenaOnline!=='undefined'?arenaOnline.userId:null
  const keyFor=i=>'iz.career.v1.'+(!i&&identity()!=null?'account.'+identity():'local.'+i)
  function load(i){
    const k=keyFor(i)
    const value=session.get(k)??read(k,null)
    return parse(value,today())
  }
  function store(i,s){
    const k=keyFor(i)
    try{localStorage.setItem(k,JSON.stringify(s));session.delete(k)}
    catch{session.set(k,s)}
  }
  const equipped=()=>{
    const {ship,trail}=load(0)
    return {ship,trail}
  }
  let mine={ship:0,trail:0},lastSeat,lastSerial,account,lastMode,seenRun=false,settled=false
  const latest=new Map()
  const local=p=>!p.bot&&!p.remote&&!peers[p.i]
  function style(p,k){
    if(guest&&p.i===guest)return mine[k]
    const id=int(p[k])
    return id<cosmetics[k].length?id:0
  }
  function dress(){
    const owner=load(0)
    mine={ship:owner.ship,trail:owner.trail}
    text('career','Kariyer · '+level(owner))
    if(guest)return
    for(const p of G.p){
      const source=local(p)?(p.i?load(p.i):owner):peers[p.i]
      if(!source)continue
      for(const k of ['ship','trail'])if(source[k]!=null)p[k]=source[k]
    }
  }
  function resetContext(){
    lastSerial=G.serial
    lastSeat=guest
    account=identity()
    settled=seenRun=false
    dress()
  }
  function award(){
    if(!G?.serial||!['round','end'].includes(mode)||!Array.isArray(G.winners))return
    if(G.serial!==lastSerial||guest!==lastSeat)resetContext()
    if(settled||guest&&!seenRun||account!==identity())return
    settled=true
    for(const p of G.p){
      if(guest?p.i!==guest||p.bot:!local(p))continue
      if(p.waiting&&mode!=='end')continue
      const i=guest?0:p.i
      const s=load(i)
      const result=earn(s,{p,game:O.game,ended:mode==='end',won:G.winners.includes(p.i),
        champion:mode==='end'&&G.champions?.includes(p.i)})
      store(i,s)
      latest.set(keyFor(i),result)
      if(!i)text('career','Kariyer · '+level(s)+(result.xp?'  +'+result.xp+' XP':''))
    }
  }
  function sync(){
    if(G.serial!==lastSerial||guest!==lastSeat)resetContext()
    else if((mode==='menu'||lastMode==='menu')&&identity()!==account)resetContext()
    else if(lastMode!==mode&&mode==='run')dress()
    if(mode==='run')seenRun=true
    if(guest&&(mode==='round'||mode==='end'))award()
    lastMode=mode
  }

  const symbols={
    ship:[
      '<path d="M47 16L8 2l9 14-9 14z"/>',
      '<path d="M48 16L5 1l8 12 13 3-13 3-8 12z"/>',
      '<path d="M42 11L5 1l10 9zm0 10L5 31l10-9z"/><circle cx="27" cy="16" r="8"/>',
      '<path fill-rule="evenodd" d="M48 16L6 0v32zM33 16L12 9v14z"/>',
      '<path d="M48 16 29 9 7 0 15 11 5 16 15 21 7 32 29 23Z"/>',
      '<path d="M48 16 32 11 25 0 9 0 18 11 6 16 18 21 9 32 25 32 32 21Z"/>'
    ],
    trail:[
      '<path d="M3 14h42v5H3z"/>',
      '<path d="M18 14h28v5H18zm-9-4h6v4H9zM2 19h5v5H2z"/>',
      '<path d="M2 10h44v4H2zm0 9h44v4H2z"/>',
      '<path d="M2 15h40v2H2z"/><circle cx="13" cy="16" r="4"/><circle cx="36" cy="16" r="7"/>',
      '<path d="M2 16H48" stroke="currentColor" stroke-width="5" stroke-dasharray="8 5"/>',
      '<path d="M2 16H48" stroke="currentColor" stroke-width="2"/><circle cx="9" cy="16" r="4"/><circle cx="25" cy="16" r="4"/><circle cx="41" cy="16" r="4"/>'
    ]
  }
  function tasks(list,s){
    return list.map(task=>{
      const [k,n,xp,title,detail]=task
      const completed=done(s,task),achieved=Math.min(n,value(s,k))
      return '<div class="crTask '+(completed?'isDone':'')+'"><div><strong>'+title+'</strong>'+
        (detail?'<span>'+detail+'</span>':'')+'</div><em>'+(completed?'✓ ':achieved+'/'+n+' · ')+'+'+xp+' XP</em>'+
        '<progress value="'+achieved+'" max="'+n+'" aria-label="'+title+'"></progress></div>'
    }).join('')
  }
  function wardrobe(kind,s){
    return '<div class="crGrid">'+cosmetics[kind].map(([title,min],id)=>{
      const selected=s[kind]===id,locked=level(s)<min
      return '<button type="button" data-kind="'+kind+'" data-id="'+id+'" aria-pressed="'+selected+'" '+(locked?'disabled':'')+
        '><svg viewBox="0 0 50 32" aria-hidden="true" fill="currentColor">'+symbols[kind][id]+'</svg><strong>'+title+'</strong>'+
        '<span>'+(locked?'Seviye '+min:selected?'✓ Seçili':'Kullan')+'</span></button>'
    }).join('')+'</div>'
  }
  function open(initial=0){
    sync()
    show('Kariyer','<div id="careerView"><div class="crHead"><div><small id="crOwner"></small>'+
      '<h4 id="crLevel"></h4></div><select aria-label="Yerel profil" id="crProfile"></select></div>'+
      '<progress max="100" id="crBar" aria-label="Seviye ilerlemesi"></progress><p id="crResult" role="status"></p>'+
      '<nav aria-label="Kariyer bölümleri" id="crTabs"></nav><div id="crContent"></div><p id="crNote"></p></div>')
    const names=['Görevler','Başarımlar','Görünüm','İstatistik']
    let tab=initial
    const select=by('crProfile')
    for(const p of G.p){
      if(guest?p.i!==guest:!local(p))continue
      select.add(new Option(p.name,guest?0:p.i))
    }
    if(!select.options.length)select.add(new Option(profiles[0].name,0))
    select.hidden=select.options.length<2
    const tabs=by('crTabs'),content=by('crContent')
    names.forEach((title,id)=>{
      const button=document.createElement('button')
      button.textContent=title
      button.onclick=()=>{tab=id;refresh()}
      tabs.append(button)
    })
    function refresh(){
      const i=Number(select.value),s=load(i),last=latest.get(keyFor(i))
      text('crOwner',select.selectedOptions[0].textContent+' · '+s.xp+' XP')
      text('crLevel','Seviye '+level(s))
      by('crBar').value=s.xp%100
      const badgesWon=last?.rewards.filter(r=>r[4]).map(r=>r[3])||[]
      text('crResult',(last?.xp?'Son tur +'+last.xp+' XP'+(last.leveled?' · Seviye atladın':'')+' · ':'')+
        'Sonraki seviyeye '+(100-s.xp%100)+' XP'+(badgesWon.length?' · Yeni rozetler · '+badgesWon.join(', '):''))
      ;[...tabs.children].forEach((el,id)=>el.setAttribute('aria-pressed',String(tab===id)))
      text('crNote',session.has(keyFor(i))?'Kalıcı kayıt yapılamadı. İlerlemen bu sekmede tutuluyor.':
        'İlerlemen bu tarayıcıda '+(!i&&identity()!=null?'hesabına':'yerel oyuncu yuvasına')+' kaydedilir.')
      if(tab===0){
        content.innerHTML='<h4>Günlük görevler</h4>'+tasks(daily(s.day),s.daily)+
          '<p>Görevler yerel saatle gece yarısında yenilenir. Ödüller tur sonunda otomatik eklenir.</p>'
      }else if(tab===1){
        content.innerHTML='<h4>Kazanılan rozetler · '+badges.filter(task=>done(s,task)).length+' / '+badges.length+
          '</h4>'+tasks(badges,s)
      }else if(tab===2){
        content.innerHTML='<canvas id="skinPreview" width="530" height="94" aria-label="Seçili araç ve iz"></canvas><h4>Araç</h4>'+wardrobe('ship',s)+'<h4>İz</h4>'+wardrobe('trail',s)+
          '<p>Seçimler sadece görünümü değiştirir. Hız ve çarpışma kuralları aynı kalır.'+
          (guest?' Odaya girdikten sonra yaptığın değişiklikleri diğer oyuncular bir sonraki katılımında görür.':'')+'</p>'
        visual28.preview(by('skinPreview'),G.p[guest||i].color,s)
      }else{
        const stats=[['Maç',s.matches],['Galibiyet',s.wins],['Kazanma oranı',s.matches?'%'+Math.round(100*s.wins/s.matches):'—'],
          ['Tur',s.rounds],['Kazanılan tur',s.roundWins],['En iyi seri',s.best],['Eleme',s.kills],
          ['Toplanan güç',s.pickups],['Atlayış',s.jumps],['Oynanan mod',s.modes.length],
          ['Hayatta kalma',Math.floor(s.ms/60000)+' dk '+Math.floor(s.ms%60000/1000)+' sn']]
        content.innerHTML='<h4>Kariyer özeti</h4><div class="crStats">'+stats.map(([title,value])=>
          '<div><span>'+title+'</span><strong>'+value+'</strong></div>').join('')+'</div>'+
          '<p>Tur bitirince 5 XP, her 5 saniye için 1 XP, tur galibiyetine 20 XP ve maç galibiyetine 50 XP kazanırsın. '+
          'Görevler ve rozetler dahil her 100 XP bir seviye kazandırır. Yerel liderlik puanı ayrı hesaplanır.</p>'
      }
    }
    content.onclick=e=>{
      const button=e.target.closest('button[data-kind]')
      if(!button||button.disabled)return
      const k=button.dataset.kind,id=Number(button.dataset.id),i=Number(select.value),s=load(i)
      if(!Object.hasOwn(cosmetics,k)||price(k,id)>level(s))return
      s[k]=id
      store(i,s)
      dress()
      cache=''
      refresh()
      content.querySelector('[data-kind="'+k+'"][data-id="'+id+'"]')?.focus({preventScroll:true})
    }
    select.onchange=refresh
    refresh()
  }
  function init(){click('career',()=>open());click('skinPicker',()=>open(2))}
  return {init,sync,award,style,equipped}
})()
