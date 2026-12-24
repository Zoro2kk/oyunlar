'use strict'

const visual28=(()=>{
  // The illustration is deterministic and never consumes the game RNG.
  function landscape(){
    let seed=28
    const r=n=>(seed=seed*16807%2147483647)%n
    let stars='',skyline='',road=''
    for(let i=0;i<91;i++){
      const x=r(700),y=r(136)
      stars+='<circle cx="'+x+'" cy="'+y+'" r="'+(.3+r(8)/10)+'" opacity="'+(.3+r(7)/10)+'"/>'
    }
    for(let x=-4;x<710;){
      const w=7+r(19),h=8+r(24)+Math.round(Math.abs(x-391)/6*r(9)/10)
      skyline+='<path d="M'+x+' 158v-'+h+'h'+w+'v'+h+'" fill="#242251" stroke="#6c4c96" stroke-width=".6"/>'
      if(r(4)===0)skyline+='<path d="M'+(x+3)+' '+(158-h)+'v-13" stroke="#db85d2"/>'
      for(let n=0;n<4;n++)skyline+='<path d="M'+(x+2)+' '+(161-h+r(h-5))+'h'+(w/3)+'" stroke="#dbabff" opacity=".47"/>'
      x+=w+r(3)
    }
    for(let i=-20;i<=20;i++)road+='M'+(350+i*12)+' 156L'+(350+i*157)+' 450'
    for(let i=0;i<13;i++)road+='M0 '+(157+Math.floor(6*1.39**i))+'H700'
    return `<svg class="scene" viewBox="0 0 700 450" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs>
        <linearGradient id="izNight" x2="0" y2="1">
          <stop stop-color="#111034"/><stop offset=".5" stop-color="#39286b"/><stop offset="1" stop-color="#e854a6"/>
        </linearGradient>
        <linearGradient id="izFloor" x2="0" y2="1">
          <stop stop-color="#503072"/><stop offset=".26" stop-color="#1b1946"/><stop offset="1" stop-color="#0b0d25"/>
        </linearGradient>
        <linearGradient id="izSolar" x2="0" y2="1">
          <stop stop-color="#ffe981"/><stop offset=".5" stop-color="#ff9065"/><stop offset="1" stop-color="#fc4589"/>
        </linearGradient>
        <radialGradient id="izGlow"><stop stop-color="#ff7650" stop-opacity=".95"/><stop offset="1" stop-color="#ff488a" stop-opacity="0"/></radialGradient>
        <filter id="izBlur" x="-40%" y="-100%" width="180%" height="300%"><feGaussianBlur stdDeviation="5"/></filter>
        <clipPath id="izBands"><path d="M298 20h190v69H298zM298 91h190v9H298zM298 103h190v8H298zM298 115h190v7H298zM298 127h190v6H298zM298 139h190v4H298z"/></clipPath>
        <g id="izCraft">
          <path d="M48 0-36-26-28-5-45 0-28 5-36 26Z" fill="#080a21" stroke="currentColor" stroke-width="2"/>
          <path d="M48 0-36-26-4-5Z" fill="currentColor"/>
          <path d="M48 0-36 26-4 5Z" fill="currentColor" opacity=".7"/>
          <path d="M48 0-9-4-26 0-9 4Z" fill="white"/>
          <path d="M-33-21-26-8-14-9M-33 21-26 8-14 9" stroke="#fff" fill="none"/>
          <path d="M-29-4-72 0-29 4-22 0Z" fill="currentColor"/><path d="M-31-2-56 0-31 2Z" fill="#fff"/>
          <path d="M-35-17-47-17M-35 17-47 17" stroke="currentColor" stroke-width="3"/>
        </g>
        <g id="izFly" fill="none" stroke-linejoin="round">
          <path d="M118 156 228 179 46 218 347 261 455 224" stroke="#0af9ff"/>
          <path d="M465 156 529 171 376 194 604 237 750 185" stroke="#ff4791"/>
          <path d="M198 155 315 166 241 184 302 195" stroke="#ccff5b"/>
        </g>
      </defs>
      <path fill="url(#izNight)" d="M0 0h700v160H0z"/>
      <g fill="#fff">${stars}</g>
      <circle cx="391" cy="106" r="168" fill="url(#izGlow)"/>
      <circle cx="391" cy="106" r="75" fill="url(#izSolar)" clip-path="url(#izBands)"/>
      <path d="M0 135 87 73 154 114 211 94 335 150 402 137 456 146 563 82 607 104 646 78 700 110V159H0Z" fill="#4d337e" stroke="#a55fbc"/>
      ${skyline}
      <path fill="url(#izFloor)" d="M0 156h700v294H0z"/>
      <path d="${road}" stroke="#9c7aff" opacity=".33" stroke-width=".8" fill="none"/>
      <use href="#izFly" stroke-width="13" opacity=".76" filter="url(#izBlur)"/>
      <use href="#izFly" stroke-width="5"/>
      <use class="izPulse" href="#izFly" stroke-width="2" stroke-dasharray="52 170" style="filter:brightness(2.6)"/>
      <use href="#izCraft" transform="translate(313 197) rotate(10) scale(.52)" color="#ccff5b"/>
      <use href="#izCraft" transform="translate(557 228) rotate(-169) scale(.86)" color="#ff4b90"/>
      <use href="#izCraft" transform="translate(450 226) rotate(-19) scale(1.26)" color="#4ff6ff"/>
    </svg>`
  }
  function cover(game){
    const cyan='#34efff',pink='#ff4487',lime='#caff52',gold='#ffc647'
    const accent=games[game][3]
    const many=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('')
    const xy=(x,y,a=0,s=1)=>`translate(${x} ${y}) rotate(${a}) scale(${s})`
    const trail=(color,d,w=6)=>`<g stroke="${color}" fill="none" stroke-linejoin="round"><path d="${d}" stroke-width="${w*2.5}" opacity=".72" filter="url(#soft)"/><path d="${d}" stroke-width="${w}"/><path class="izPulse" d="${d}" stroke="white" stroke-width="2" stroke-dasharray="32 179" opacity=".84"/></g>`
    const ship=(color,x,y,a,s=1)=>`<use href="#dart" color="${color}" transform="${xy(x,y,a,s)}"/>`
    const shine=(x,y,s=1)=>`<path transform="${xy(x,y,0,s)}" d="M0-14 2-2 12 0 2 2 0 14-2 2-12 0-2-2Z" fill="#fff"/>`
    const path=(d,fill,edge='none')=>`<path d="${d}" fill="${fill}" stroke="${edge}" stroke-width="1.6" stroke-linejoin="round"/>`
    const ring=(x,y,rx,ry,color,detail='')=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" stroke="${color}" fill="none" ${detail}/>`
    const flare=(color,x,y,w,h)=>`<ellipse cx="${x}" cy="${y}" rx="${w}" ry="${h}" fill="${color}" opacity=".4" filter="url(#bloom)"/>`
    const base=(x,y,color,w=120)=>flare(color,x,y,w,16)+ring(x,y,w,22,color,'stroke-width="2"')+ring(x,y,w+20,28,color,'stroke-dasharray="4 7" opacity=".7"')
    const bits=(color,x,y,n)=>many(n,i=>{
      const a=i*2.4,d=46+(i*41)%190
      return `<path transform="${xy(x+Math.cos(a)*d,y+Math.sin(a)*d*.5,a*57.3)}" d="M0 0h${i%5+2}" stroke="${color}" stroke-width="${1+i%3}" opacity="${.32+i%7*.1}"/>`
    })
    const gradient=(id,...colors)=>`<linearGradient id="${id}" x2=".25" y2="1">${colors.map((color,i)=>`<stop offset="${i/(colors.length-1)}" stop-color="${color}"/>`).join('')}</linearGradient>`
    const defs=`<defs>
      ${gradient('metal','#fffac1','#ffe056','#ff9520','#b43328')}
      ${gradient('ice','#ecffff','#5bfff2','#1586ff','#4f28b9')}
      ${gradient('ruby','#fff1f6','#ff668b','#f91467','#891965')}
      <radialGradient id="deep" cx="50%" cy="35%" r="75%"><stop stop-color="${accent}" stop-opacity=".32"/><stop offset=".62" stop-color="#17163c"/><stop offset="1" stop-color="#090d22"/></radialGradient>
      <filter id="soft" x="-40%" y="-80%" width="180%" height="260%" filterUnits="userSpaceOnUse"><feGaussianBlur stdDeviation="6"/></filter>
      <filter id="bloom" x="-150%" y="-300%" width="400%" height="700%"><feGaussianBlur stdDeviation="21"/></filter>
      <pattern id="mesh" width="72" height="40" patternUnits="userSpaceOnUse"><path d="M0 20 36 0 72 20 36 40Z" stroke="#c4bfff" opacity=".14" fill="none"/><path d="M32 0h8M36 0v3" stroke="#fff" opacity=".44"/></pattern>
      <g id="dart" stroke-linejoin="round">
        ${path('M34 0 -24 -20 -14 0 -24 20Z','currentColor','#fff')}
        ${path('M34 0 -14 0 -24 20Z','#08114890')}
        ${path('M18 0 -12 -6 -6 0 -12 6Z','#fff')}
        ${path('M-18 0 -44 -4 -32 0 -44 4Z','currentColor')}
      </g>
      <g id="box" stroke="#ac9bff" stroke-width="1.5" stroke-linejoin="round">
        <path d="M-32 0v28l32 18 32-18V0" fill="#191638"/><path d="M-32 0v28L0 46V18" fill="#443b84"/>
        <path d="M-32 0 0-18 32 0 0 18Z" fill="#5e5295"/><path d="M-32 8 0 26 32 8" fill="none" stroke="#d5d3ff"/>
      </g>
    </defs>`
    const stars=many(80,i=>`<circle cx="${(i*163)%700}" cy="${(i*i*19+37*i)%280}" r="${.4+i%4*.32}" fill="#fff" opacity="${.16+i%7*.08}"/>`)
    const grid='<rect width="700" height="450" fill="url(#mesh)"/>'
    let art=''
    switch(game){
      case 'classic':
        art=grid+[[120,165],[370,34],[552,88],[500,196]].map(([x,y])=>`<use href="#box" x="${x}" y="${y}"/>`).join('')+
          trail(lime,'M-20 36 156 134 264 74 412 156 312 212',8)+
          trail(pink,'M740 205 570 111 390 211 512 279 724 161',7)+
          trail(cyan,'M-45 298 169 179 296 250 481 147 402 103 620 -18',8)+
          ship(lime,312,212,151)+ship(pink,390,211,151)+ship(cyan,481,147,-29,1.2)
        break
      case 'king':
        art=bits(gold,350,150,64)+base(350,246,gold)+flare(gold,350,156,92,74)+
          trail(pink,'M-50 84 170 205 241 166')+trail(cyan,'M770 250 548 126 462 174')+
          ship(pink,228,173,-29,.85)+ship(cyan,476,166,151,.9)+
          `<g transform="translate(350 152) rotate(-8)">
            ${path('M-91-47 -40-7 0-77 40-7 91-47 69 42 -69 42Z','url(#metal)','#fff6a2')}
            ${path('M-91-47 -69 42 -32 25 -40-7Z M91-47 40-7 32 25 69 42Z','#ab4f1c')}
            ${path('M0-77 -40-7 0 32 40-7Z','#ffcb3d','#ffefa1')}
            ${path('M0-77 0 32 40-7Z','#ffe47b')}
            ${path('M0-31 -15-6 0 15 15-6Z','url(#ruby)','#fff')}
            ${path('M-72 34H72V58H-72Z','url(#metal)','#fff6b2')}
            ${[-91,0,91].map(x=>`<circle cx="${x}" cy="${x?-47:-77}" r="8" fill="#fff195"/>`).join('')}
          </g>`+shine(340,74,1.3)+shine(427,192)+shine(266,120,.9)
        break
      case 'territory':{
        const rows=['....vvv....','..vvvvvvv..','.vvvvaaaav.','vvvvvaaaaaa','vvvvvvaaaaa','.vvvvvaaaa.','..vvvvaaa..','....vaa....']
        art=grid+`<g transform="matrix(1 .45 -1 .45 293 5)">`+
          rows.map((row,y)=>[...row].map((k,x)=>k==='.'?'':`<rect x="${x*36}" y="${y*36}" width="34" height="34" rx="2" fill="${k==='v'?'#8b46fc':'#17bbbd'}" fill-opacity="${.48+((x+y)%4)*.1}" stroke="${k==='v'?'#daaaff':'#6affee'}"/>`).join('')).join('')+
          `</g>`+trail('#b783ff','M-40 128 126 203 292 128 400 177 327 210')+ship('#b783ff',327,210,156)+
          trail(cyan,'M730 202 545 119 437 167 329 119 400 87')+ship(cyan,400,87,-24)+shine(292,128)
        break
      }
      case 'teams':
        art=flare('#006bff',171,152,132,108)+flare('#ff245a',544,152,132,108)+
          many(8,i=>`<path d="M0 ${i*31+65}l289 -51M700 ${i*31+29}l-289 51" stroke="#fff" opacity=".13"/>`)+
          trail(cyan,'M-50 218 110 128 257 128')+trail('#559fff','M-10 251 157 205 207 205')+
          trail(pink,'M730 90 591 168 454 168')+trail('#ff7857','M720 280 580 219 495 219')+
          ship(cyan,250,128,0,1.32)+ship('#559fff',205,205,0,.95)+ship(pink,457,168,180,1.32)+ship('#ff7857',494,219,180,.95)+
          path('M389 40 304 166H347L315 270 401 135H359Z','#fff9ae','#fff')+shine(359,135,1.7)
        break
      case 'lives':{
        const heart='M0 57 -54 3C-91-42-35-83 0-40 35-83 91-42 54 3Z'
        art=grid+flare(pink,350,147,159,85)+
          trail(pink,'M-10 174H76L102 114 131 212 148 174H558L581 118 608 205 627 174H718')+
          [-1,1,0].map(i=>`<g transform="${xy(350+i*146,145+Math.abs(i)*15,i*15,i?.74:1.25)}">
            ${path(heart,'url(#ruby)','#ffd9f5')}${path('M0-40 0 57 -54 3Z','#bf1859')}${path('M54 3 0 57 29-12Z','#ff83b1')}
            <path d="M-49 -22Q-40 -46 -20 -34" stroke="white" stroke-linecap="round" stroke-width="6" fill="none"/></g>`).join('')+
          shine(392,78)+shine(175,148)+shine(489,193)+trail(cyan,'M94 300 205 239 284 282 375 232')+ship(cyan,375,232,-29,.86)
        break
      }
    }
  
    if(game==='crystals'){
      const gem=(x,y,a,s,color)=>`<g transform="${xy(x,y,a,s)}">
        ${path('M0-83 44-31 36 46 0 85 -36 46 -44-31Z',color,'#fff')}
        ${path('M0-83 -17-25 -44-31Z M0 85 15 26 36 46Z','#fff9')}
        ${path('M0-83 44-31 15-21Z M-36 46 0 85 -11 19 -44-31Z','#1e108e88')}
        ${path('M-17-25 15-21 15 26 -11 19Z','#efffff77','#fff9')}
        ${path('M15-21 44-31 36 46 15 26Z','#280d8133','#fff7')}
        ${shine(-17,-25,.96)}
      </g>`
      art=bits(cyan,350,150,56)+base(350,246,cyan)+flare(cyan,350,154,98,73)+
        gem(245,159,-30,.61,'url(#ruby)')+gem(451,166,25,.67,'url(#metal)')+gem(351,139,9,1.09,'url(#ice)')+
        gem(148,96,-35,.27,'url(#ice)')+gem(558,119,43,.3,'url(#ice)')+shine(365,50,1.45)+
        trail(lime,'M-30 114 104 187 52 216 172 282 266 230')+ship(lime,266,230,-29,.85)+
        trail(pink,'M745 228 607 151 501 210')+ship(pink,501,210,151,.95)
    }
    if(game==='zone'){
      art=grid+flare('#ff5617',350,186,161,81)+
        `<g transform="translate(350 177) scale(1 .46)">
          ${many(5,i=>ring(0,0,80+i*33,80+i*33,'#ffac59',`stroke-width="${i===2?8:2}" opacity=".8"`))}
          ${ring(0,0,185,185,'#fff5bb','stroke-width="10" stroke-dasharray="4 18"')}
          ${ring(0,0,150,150,'#ff7510','stroke-width="68" opacity=".24"')}
          ${many(4,i=>`<path d="M-235 0H-132" transform="rotate(${90*i})" stroke="#ffedc2" stroke-width="6"/>`)}
        </g>`+
        many(13,i=>`<path d="M${205+i*24} ${180-55*Math.sin(Math.PI*i/12)}v-${34+(i*43)%68}" stroke="#ffe599" opacity=".48" stroke-width="2"/>`)+
        trail(lime,'M-30 218 137 125 241 183 317 142 377 176')+ship(lime,377,176,29,1.16)+
        trail(pink,'M754 146 553 256 488 220')+ship(pink,488,220,-151,.8)+shine(202,177)
    }
    if(game==='knockout'){
      const shard=many(48,i=>{
        const d=45+i*31%135
        return `<path transform="${xy(350,155,i*137.5)}" d="M${d} 0l${9+i%7*5} -6 -8 10Z" fill="${[gold,pink,'#fff','#fe4f30'][i%4]}"/>`
      })
      art=grid+flare('#f31567',349,157,106,109)+bits(gold,351,152,96)+shard+
        path('M350 61 366 129 439 91 382 151 448 174 380 177 382 233 348 190 289 244 319 175 233 158 310 139 283 81 338 126Z','#ff7412','#ffce4b')+
        path('M351 95 362 146 413 129 368 163 390 193 348 175 310 207 328 164 264 156 343 151Z','#fff7cd')+
        trail(cyan,'M-30 197 129 109 247 174')+ship(cyan,247,174,29,1.18)+
        trail(pink,'M741 238 600 160 525 202 437 153')+ship(pink,437,153,-151,1.1)+shine(350,155,2)
    }
    if(game==='tournament'){
      art=base(350,245,gold)+flare(gold,350,142,88,80)+bits(gold,350,147,49)+
        [[0,cyan,lime],[700,pink,'#ba8cff']].map(([x,c,d])=>`<g transform="translate(${x} 0) scale(${x?-1:1} 1)">
          ${trail(c,'M-20 92H188V155H284',4)}${trail(d,'M-20 220H188V155',4)}
          ${ship(c,131,92,0,.72)}${ship(d,131,220,0,.72)}
          ${path('M178 155 188 145 198 155 188 165Z','#fff')}
        </g>`).join('')+
        `<g transform="translate(350 145)">
          <path d="M-52-42H-92Q-90 18-22 21M52-42H92Q90 18 22 21" stroke="#fbba42" stroke-width="11" fill="none"/>
          ${path('M-58-56H58Q56 24 9 31V64L38 75H-38L-9 64V31Q-56 24-58-56Z','url(#metal)','#ffed96')}
          ${path('M-51-50H-31L-20 11Q-40 4-51-50Z','#fff8bd')}
          ${path('M0-39 6-25 22-24 10-13 14 3 0-5 -14 3 -10-13 -22-24 -6-25Z','#bc5e11','#fff49b')}
          ${path('M-68-64H68V-51H-68Z M-43 73H43V90H-43Z','url(#metal)','#fff29c')}
          ${shine(56,-60,1.4)}${shine(-39,77)}
        </g>`
    }
    if(game==='race'){
      const marker=(x,y,n)=>`<g transform="translate(${x} ${y})"><path d="M0 12V45" stroke="#fff" stroke-width="2"/>
        <circle r="19" fill="#151633" stroke="#9dffd1" stroke-width="4"/><text text-anchor="middle" y="8" fill="white" font-size="23" font-weight="900">${n}</text></g>`
      return landscape().replace('</svg>',marker(229,127,1)+
        `<g transform="translate(514 146) rotate(7)"><path d="M0 42V-34" stroke="#fff" stroke-width="4"/>
         <path d="M0-34h60v36H0Z" fill="#fff"/>
         <path d="M0-34h12v12H0zM24-34h12v12H24zM48-34h12v12H48zM12-22h12v12H12zM36-22h12v12H36zM0-10h12V2H0zM24-10h12V2H24zM48-10h12V2H48z" fill="#151333"/></g></svg>`)
    }
    return `<svg class="scene" viewBox="0 0 700 450" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${defs}<rect width="700" height="450" fill="#100e29"/><rect width="700" height="450" fill="url(#deep)"/>${stars}${art}</svg>`
  }
  function menu(){
    const poster=by('poster')
    if(!poster.classList.contains('izPoster')){
      poster.classList.add('izPoster')
      const title=document.querySelector('main>header h1')
      if(title.firstChild?.nodeType===Node.TEXT_NODE){
        const wordmark=document.createElement('span')
        wordmark.className='izWordmark'
        wordmark.textContent=title.firstChild.textContent.trim()
        title.firstChild.replaceWith(wordmark)
      }
      const strip=document.createElement('div')
      strip.id='izPages'
      strip.setAttribute('aria-hidden','true')
      for(const game of Object.keys(games)){
        const item=document.createElement('i')
        item.dataset.mode=game
        strip.append(item)
      }
      by('caption').append(strip)
    }
    // Rebuild the scene only on a mode change, not on lobby refreshes.
    if(poster.dataset.game!==O.game){
      poster.querySelector('.scene').outerHTML=cover(O.game)
      poster.dataset.game=O.game
    }
    for(const item of by('izPages').children)item.classList.toggle('on',item.dataset.mode===O.game)
    by('modeTitle').classList.toggle('long',games[O.game][0].length>10)
  }

  const hulls=[
    'M11 0-9-8-5 0-9 8Z',
    'M11 0-3-4-9-10-8-2-4 0-8 2-9 10-3 4Z',
    'M10 0 1-5-5-5-10-8-8-1-5 0-8 1-10 8-5 5 1 5Z',
    'M11 0-7-9-4-3-10 0-4 3-7 9Z',
    'M12 0 2-4-9-9-5-3-10 0-5 3-9 9 2 4Z',
    'M12 0 4-3 0-9-8-9-3-3-9 0-3 3-8 9 0 9 4 3Z'
  ].map(path=>new Path2D(path))
  const facets=['M11 0-5 0-9 8Z','M11 0-4 0-8 2-9 10-3 4Z','M10 0-5 0-8 1-10 8-5 5 1 5Z','M11 0-10 0-4 3-7 9Z','M12 0-10 0-5 3-9 9 2 4Z','M12 0-9 0-3 3-8 9 0 9 4 3Z'].map(path=>new Path2D(path))
  const cockpit=new Path2D('M6 0-2-2-4 0-2 2Z')
  const engine=new Path2D('M-6-2-15 0-6 2Z')
  function style(p,kind){
    const id=typeof career29==='undefined'?p[kind]:career29.style(p,kind)
    return id>=1&&id<=5&&Number.isInteger(id)?id:0
  }
  function ship(c,p,t,id=style(p,'ship')){
    c.save()
    c.fillStyle=p.color
    if(!O.lite){
      c.fill(engine)
      c.shadowBlur=0
    }
    c.fill(hulls[id])
    c.fillStyle='#090b286b'
    c.fill(facets[id])
    c.fillStyle='#fff'
    if(id===2){
      c.beginPath()
      c.arc(0,0,3,0,Math.PI*2)
      c.fill()
    }else c.fill(cockpit)
    if(id===4||id===5){
      c.fillStyle=id===4?'#fff7bb':'#ff96ec'
      for(const y of [-1,1]){
        c.beginPath()
        c.moveTo(-6,6*y);c.lineTo(-14,7*y);c.lineTo(-5,8*y);c.fill()
      }
    }
    if(!O.lite&&O.fx&&style(p,'trail')===1){
      for(let i=0;i<4;i++){
        const a=(t/340+i*.25)%1
        c.fillStyle=i%2?'white':p.color
        c.fillRect(-9-a*17,(i%2?1:-1)*(i+a*2),2-a,2-a)
      }
    }
    c.restore()
  }
  function trail(c,p,path,id=style(p,'trail')){
    if(O.lite)return
    if(!id)return
    c.save()
    c.lineWidth=id===2?2.5:1.8
    c.strokeStyle=id===2?'#090e26':'#fff'
    c.globalAlpha*=id===1?.87:.61
    if(id===1)c.setLineDash([1,7])
    if(id===4){c.setLineDash([4,6]);c.lineWidth=2.4;c.lineCap='butt'}
    if(id===5){c.setLineDash([.5,9.5]);c.lineWidth=4;c.strokeStyle='#fff894'}
    c.stroke(path)
    c.restore()
  }
  function preview(canvas,color,skin){
    const ctx=canvas.getContext('2d'),p={color,...skin}
    const path=new Path2D('M-20 27H116L177 65H313L367 32H465')
    ctx.save()
    ctx.strokeStyle=color;ctx.lineWidth=6;ctx.lineCap='round';ctx.lineJoin='round'
    ctx.shadowColor=color;ctx.shadowBlur=14
    ctx.stroke(path)
    ctx.shadowBlur=0
    trail(ctx,p,path,skin.trail)
    ctx.translate(465,32);ctx.scale(3,3)
    ship(ctx,p,0,skin.ship)
    ctx.restore()
  }
  // Elimination locations and the game clock already travel with snapshots.
  function bursts(c,state,mode){
    if(!O.fx||O.lite||!state.deaths?.length||mode==='menu')return
    for(let i=state.deaths.length-1;i>=0&&i>=state.deaths.length-8;i--){
      const event=state.deaths[i],age=(state.t-event.t)/480
      if(age>=1)break
      if(age<0||!Number.isFinite(event.x+event.y))continue
      const f=Math.max(mode==='run'?0:.32,age),d=1-(1-f)**3
      c.save()
      c.translate(event.x*10+5,event.y*10+5)
      c.strokeStyle=state.p[event.victim]?.color||'#fff'
      c.globalAlpha=(1-f)*.9
      c.lineWidth=3*(1-f)+.5
      c.beginPath();c.arc(0,0,5+31*d,0,Math.PI*2);c.stroke()
      c.beginPath()
      for(let j=0;j<10;j++){
        const a=j*Math.PI/5+.22,x=Math.cos(a),y=Math.sin(a),r=6+d*(j%2?32:44)
        c.moveTo(x*r,y*r);c.lineTo(x*(r+7),y*(r+7))
      }
      c.stroke()
      c.restore()
    }
  }
  function panel(state,mode){
    let card=by('izMvp')
    if(mode!=='end'||!state.champions?.length||!state.totals){
      card?.remove()
      return
    }
    if(!card){
      card=document.createElement('div')
      card.id='izMvp'
      card.innerHTML='<span>MVP</span><strong></strong><small></small>'
      by('hint').after(card)
    }
    // Only champions qualify. Share the award if both teammates are tied.
    const leaders=state.champions.slice().sort((i,j)=>state.totals[j].kills-state.totals[i].kills||state.totals[j].time-state.totals[i].time)
    const best=state.totals[leaders[0]]
    const tied=leaders.filter(i=>state.totals[i].kills===best.kills&&state.totals[i].time===best.time)
    card.style.setProperty('--izWinner',tied.length===1?state.p[tied[0]].color:'#fff')
    card.children[1].textContent=tied.map(i=>state.p[i].name).join(' + ')
    card.children[2].textContent=best.kills+' eleme · '+(best.time/1000).toFixed(1).replace('.',',')+' sn hayatta'
  }
  return {menu,ship,trail,bursts,panel,preview}
})()
