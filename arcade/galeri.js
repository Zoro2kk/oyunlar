(() => {
'use strict';
const $ = id => document.getElementById(id);
const {oyunlar,yapimcilar,yenilikler,denemeler=[]} = window.KERKENEZ;
const order = ['ralli','iz','garaj','snow','kasa','hotel'];
const rank = id => order.includes(id) ? order.indexOf(id) : order.length;
const games = oyunlar.filter(g=>!g.gizli).sort((a,b)=>rank(a.id)-rank(b.id));
const game = id => games.find(g=>g.id===id);
const names = id => yapimcilar.filter(p=>p.oyunlar.includes(id)).map(p=>p.ad).join(' & ');
const themes = {
  ralli:['#ffbf4a','#b5d6e9','#274359'], iz:['#6cfff3','#fc50c9','#331575'],
  garaj:['#ffb66a','#ff8d47','#743238'], snow:['#b1f3ff','#91dafa','#1d527d'],
  kasa:['#71ffdc','#b573ff','#462789'], hotel:['#ffe28f','#ff8a94','#603145']
};
const theme=id=>{
  const [a,b,c]=themes[id]||themes.iz;
  return '--accent:'+a+';--light:'+b+';--sky:'+c;
};
const symbols={
  left:'M20 12H4m7-7-7 7 7 7', right:'M4 12h16m-7-7 7 7-7 7', up:'M12 20V4m-7 7 7-7 7 7',
  open:'M5 19 19 5M6 5h13v13', close:'M6 6l12 12M6 18 18 6',
  download:'M12 3v12M7 10l5 5 5-5M4 15v5h16v-5', code:'M7 6l-5 6 5 6m10-12 5 6-5 6M14 3l-4 18',
  play:'M6 4l13 8-13 8Z', copy:'M9 9h11v12H9zM5 16H3V3h11v2',
  photo:'M3 4h18v16H3zM3 16l5-5 5 5 3-3 5 5M15 9a1 1 0 1 0 2 0 1 1 0 1 0-2 0',
  screen:'M2 4h20v13H2zM12 17v4m-5 0h10',
  web:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M3 12h18m-9-9c-5 5-5 13 0 18 5-5 5-13 0-18',
  rotate:'M3 12c0-4 18-4 18 0 0 3-6 4-13 3M6 11l-3 2-1-4M8 5l4-2 4 2M8 19l4 2 4-2',
  check:'M4 12l5 5L20 6'
};
const svg = id => '<svg viewBox="0 0 24 24" class="icon" aria-hidden="true"><path d="'+symbols[id]+'"/></svg>';
document.querySelectorAll('[data-icon]').forEach(el=>el.insertAdjacentHTML('afterbegin',svg(el.dataset.icon)));
const digits=n=>String(n).padStart(2,'0');
const status=g=>g.durum==='Prototip'?'Prototip':g.dugme?'Oynanabilir':g.durum;
const filters={
  Hepsi:()=>true, Oynanabilir:g=>status(g)==='Oynanabilir', 'Geliştiriliyor':g=>g.durum==='Geliştiriliyor', Prototip:g=>g.durum==='Prototip'
};
const address=url=>location.protocol==='file:'&&url.startsWith('../')?new URL(url,'https://zoro2kk.github.io/oyunlar/arcade/').href:url;
const link=(d,cls,icon)=>'<a class="'+cls+'" href="'+address(d.adres)+'"'+(d.indirme&&!/^https?:/.test(d.adres)?' download':'')+'>'+svg(icon)+d.yazi+'</a>';
const source=g=>g.kaynak?link(g.kaynak,'secondary','code'):g.kod?'<a class="secondary" target="_blank" rel="noopener" href="'+g.kod+'">'+svg('code')+'Kaynak kodu'+svg('open')+'</a>':'';
const viewer=$('viewer'), photoImage=viewer.querySelector('img');
let chosen=0, detail=false, world=null, filter='Hepsi', photo=0, closeTarget, clipboardTimer;
const active=()=>games[chosen];
const setButtons=()=>{
  [...$('dots').children].forEach((b,i)=>b.setAttribute('aria-pressed',String(i===chosen)));
  $('position').innerHTML='<strong>'+digits(chosen+1)+'</strong> / '+digits(games.length);
};
function artwork(g){
  const cover=$('fallback');
  cover.src=g.kapak;
  cover.alt=g.ad+' oyun kapağı';
  cover.hidden=false;
  $('hero').style.cssText=theme(g.id);
  $('hero').dataset.game=g.id;
  world?.select(g.id);
}
function shelf(){
  const visible=games.filter(filters[filter]);
  document.querySelector('#oyunlar sup').textContent=digits(visible.length);
  $('games').innerHTML=visible.map(g=>`<a class="card" href="#${g.id}" style="${theme(g.id)}" aria-label="${g.ad} · ${status(g)} · Ayrıntıları aç">
    <div class="art"><img loading="lazy" src="${g.id==='ralli'?g.kapak:(g.resimler[g.rafResmi||0]?.[0]||g.kapak)}" alt="">${g.id==='ralli'?'<canvas data-game="ralli" width="720" height="388" aria-hidden="true"></canvas>':''}
    <span class="tag"><i></i>${status(g)}</span>${g.dugme?'<span class="platform" aria-hidden="true">'+svg(g.dugme.indirme?'screen':'web')+'</span>':''}</div>
    <div class="cardinfo"><div><h3>${g.ad}</h3><small>${g.tur} <span>·</span> ${names(g.id)}</small></div>${svg('open')}</div></a>`).join('');
  world?.cards();
}
function setFilter(key){
  if(!Object.hasOwn(filters,key))return;
  filter=key;
  for(const btn of $('filters').children)btn.setAttribute('aria-pressed',String(btn.textContent===key));
  shelf();
}
$('filters').innerHTML=Object.keys(filters).map(n=>'<button>'+n+'</button>').join('');
$('filters').onclick=e=>{
  const button=e.target.closest('button');
  if(button)setFilter(button.textContent);
};
const comparisonHash='ralli-karsilastir', previewHash='ralli-onizleme';
const isRallyPanel=hash=>hash===comparisonHash||hash===previewHash;
function preview(g){
  const p=g.onizleme;
  if(!p)return '';
  return `<div id="${previewHash}" class="preview" role="region" aria-labelledby="preview-title">
    <div class="row">
      <div><div class="eyebrow">${p.etiket}</div><h2 tabindex="-1" id="preview-title">${p.baslik}</h2></div>
      <p class="preview-note">${p.motor} · 44 sn<br>Sessiz motor tanıtımı</p>
    </div>
    <div class="preview-frame">
      <button type="button" class="preview-cover" aria-label="${p.baslik} tanıtımını oynat, 44 saniye">
        <img src="${p.poster}" width="1920" height="1080" alt="">
        <span>${svg('play')}</span>
      </button>
      <video id="preview-video" hidden controls playsinline preload="none" poster="${p.poster}" src="${p.video}"
        aria-labelledby="preview-title" aria-describedby="preview-route"></video>
    </div>
    <div class="preview-foot">
      <div class="preview-scenes" id="preview-route" role="group" aria-label="Sahneye atla">
        <button type="button" data-saniye="8.4">Biniş</button>
        <button type="button" data-saniye="19">Üç zemin</button>
        <button type="button" data-saniye="23.1">Patika</button>
        <button type="button" data-saniye="33.3">İniş</button>
      </div>
      <a href="${p.video}" target="_blank" rel="noopener">MP4’ü aç ${svg('open')}</a>
    </div>
    <p class="preview-error" role="alert" hidden>Video oynatılamadı. MP4 bağlantısını deneyebilirsin.</p>
  </div>`;
}
function wirePreview(){
  const panel=$(previewHash),video=$('preview-video');
  const cover=panel.querySelector('.preview-cover'),error=panel.querySelector('.preview-error');
  video.onerror=()=>{error.hidden=false};
  async function playAt(seconds){
    video.hidden=false;
    cover.hidden=true;
    video.focus({preventScroll:true});
    try{video.currentTime=seconds;await video.play()}
    catch(e){if(e.name!=='AbortError')error.hidden=false}
  };
  cover.onclick=()=>playAt(0);
  panel.querySelectorAll('[data-saniye]').forEach(button=>{
    button.onclick=()=>playAt(Number(button.dataset.saniye));
  });
  video.onplaying=()=>{error.hidden=true};
}
function pausePreview(){
  const video=$('preview-video');
  if(video&&!video.paused)video.pause();
}
window.addEventListener('pagehide',pausePreview);
const compareIcon='<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2v20M8 5H3v14h5M16 5h5v14h-5"/></svg>';
function comparison(g){
  if(!g.karsilastirma)return '';
  const buttons=g.karsilastirma.map((pair,i)=>`<button type="button" data-scene="${i}" aria-pressed="${i===0}">${pair.ad} <small>${pair.nokta}</small></button>`).join('');
  return `<div id="${comparisonHash}" class="compare" role="region" aria-labelledby="compare-title">
    <div class="row">
      <div><div class="eyebrow">Sisli Geçit <em></em> 29 Aralık 2026</div>
        <h2 id="compare-title" tabindex="-1">İlk hâlinden bugüne</h2></div>
      <div class="pair-scenes" role="group" aria-label="Karşılaştırılacak yer">${buttons}</div>
    </div>
    <div class="pair-frame" style="--split:50%">
      <img class="pair-after" width="1920" height="1080" alt="" draggable="false">
      <img class="pair-before" width="1920" height="1080" alt="" draggable="false">
      <div class="pair-line" aria-hidden="true"><span>${svg('left')}${svg('right')}</span></div>
      <input type="range" min="0" max="100" value="50" step="1" aria-label="İlk sürümün görünen payı" aria-describedby="pair-help">
    </div>
    <div class="pair-toolbar" role="group" aria-label="Görünüm">
      <button type="button" data-split="100">İlk hâli</button>
      <button type="button" data-split="50">${compareIcon} İkisi</button>
      <button type="button" data-split="0">Akış v1.1.0</button>
    </div>
    <p id="pair-help">Çizgiyi sürükle veya bir görünüm seç.</p>
    <p class="pair-story" aria-live="polite"></p>
    <p class="pair-error" role="alert" hidden>Görüntü yüklenemedi. Başka bir kare seçip tekrar dene.</p>
  </div>`;
}
function wireComparison(g){
  const panel=$(comparisonHash);
  if(!panel)return;
  const frame=panel.querySelector('.pair-frame'),slider=frame.querySelector('input');
  const modes=panel.querySelectorAll('[data-split]'),scenes=panel.querySelectorAll('[data-scene]');
  const before=frame.querySelector('.pair-before'),after=frame.querySelector('.pair-after');
  const error=panel.querySelector('.pair-error');
  let adlar=['İlk hâli','Akış v1.1.0'];
  function setSplit(n){
    frame.style.setProperty('--split',n+'%');
    slider.value=String(n);
    slider.setAttribute('aria-valuetext',adlar[0]+' %'+n+', '+adlar[1]+' %'+(100-n));
    for(const b of modes)b.setAttribute('aria-pressed',String(+b.dataset.split===n));
    frame.classList.toggle('single',n===100||n===0);
  }
  function loadScene(i){
    const pair=g.karsilastirma[i];
    for(const b of scenes)b.setAttribute('aria-pressed',String(+b.dataset.scene===i));
    error.hidden=true;
    frame.setAttribute('aria-busy','true');
    before.alt=pair.eski;after.alt=pair.yeni;
    const prefix='sisli-gecit/karsilastir/'+pair.kare;
    const ekler=pair.ekler||['-ilk','-akis'];
    adlar=pair.adlar||['İlk hâli','Akış v1.1.0'];
    panel.querySelector('[data-split="100"]').textContent=adlar[0];
    panel.querySelector('[data-split="0"]').textContent=adlar[1];
    slider.setAttribute('aria-label',adlar[0]+' görüntüsünün görünen payı');
    before.src=prefix+ekler[0]+'.jpg';after.src=prefix+ekler[1]+'.jpg';
    panel.querySelector('.pair-story').textContent=pair.metin;
    setSplit(50);
    ready();
  }
  function ready(){
    if(!before.complete||!after.complete)return;
    error.hidden=Boolean(before.naturalWidth&&after.naturalWidth);
    frame.setAttribute('aria-busy','false');
  }
  before.onload=after.onload=before.onerror=after.onerror=ready;
  slider.oninput=()=>setSplit(slider.valueAsNumber);
  for(const button of modes)button.onclick=()=>setSplit(+button.dataset.split);
  for(const button of scenes)button.onclick=()=>loadScene(+button.dataset.scene);
  loadScene(0);
}
function more(g){
  pausePreview();
  $('detail').hidden=!detail;
  if(!detail){$('detail').replaceChildren();return}
  $('detail').style.cssText=theme(g.id);
  const version=g.surum?'v'+g.surum.replace(/^v/,''):'';
  const makers=yapimcilar.filter(p=>p.oyunlar.includes(g.id)).map(p=>'<a href="#yapimcilar">'+p.ad+'</a>').join(' &amp; ');
  const values=[g.yer,status(g),version].filter(Boolean).join(' · ');
  const extra=g.kontrol?'<h3>Kontroller</h3><p>'+g.kontrol+'</p>':'';
  const shareLabel=location.hash==='#'+previewHash?'Önizleme bağlantısını kopyala':'Oyun bağlantısını kopyala';
  $('detail').innerHTML=`${preview(g)}<div class="specs">
    <div><span class="meta">${values}</span><h2>${g.altAd||g.ad}</h2><p>${g.uzun}</p>
    <div class="chips">${g.ozellik.map(t=>'<span>'+t+'</span>').join('')}</div></div>
    <aside><div class="credit">Yapımcı${makers.includes('&amp;')?'lar':''} <strong>${makers}</strong></div>${extra}
    ${g.not?'<p class="note">'+g.not+'</p>':''}
    <button id="share">${svg('copy')}<span aria-live="polite">${shareLabel}</span></button>
    <input id="shareUrl" readonly hidden aria-label="Oyun bağlantısı"></aside></div>
    ${comparison(g)}
    <div class="row"><h2>Oyun içinden <sup>${digits(g.resimler.length)}</sup></h2></div>
    <div id="gallery">${g.resimler.map(([img,label],i)=>`<button data-p="${i}" aria-haspopup="dialog"><img loading="lazy" decoding="async" src="${img}" alt=""><span>${label}${svg('open')}</span></button>`).join('')}</div>`;
  $('share').onclick=share;
  if(g.onizleme)wirePreview();
  if(g.karsilastirma)wireComparison(g);
}
async function share(){
  const button=$('share'),label=button.querySelector('span'),input=$('shareUrl');
  const hash=location.hash.slice(1);
  const target=isRallyPanel(hash)?hash:active().id;
  const url=location.protocol==='file:'?'https://zoro2kk.github.io/oyunlar/arcade/#'+target:location.origin+location.pathname+'#'+target;
  try{
    await navigator.clipboard.writeText(url);
    clearTimeout(clipboardTimer);label.textContent='Bağlantı kopyalandı';
    clipboardTimer=setTimeout(()=>label.textContent=target===previewHash?'Önizleme bağlantısını kopyala':'Oyun bağlantısını kopyala',2300);
  }catch{
    input.value=url;input.hidden=false;input.select();
    label.textContent='Bağlantıyı seçip kopyala';
  }
}
function show(){
  const g=active();
  document.title=detail?g.ad+' | Kerkenez Arcade':'Kerkenez Arcade';
  artwork(g);
  const first=g.dugme?link(g.dugme,'primary',g.dugme.indirme?'download':'play'):
    '<button class="primary" data-p="0" aria-haspopup="dialog">'+svg('photo')+'Görüntülere bak</button>';
  const extra=detail?source(g):'<a class="secondary" href="#'+g.id+'">Oyunu incele'+svg('open')+'</a>';
  const intro=detail?'<a href="#oyunlar">'+svg('left')+'Tüm oyunlar</a>':'<i></i>Öne çıkan';
  $('copy').innerHTML=`<div class="eyebrow">${intro}<em></em>${g.tur}</div>
    <h1>${g.ad}</h1><p>${g.kisa}</p>
    ${g.onizleme?`<a class="preview-link" href="#${previewHash}">${svg('play')}Motor tanıtımını izle <span>44 sn</span></a>`:''}
    <div class="actions">${first}${g.hafif?link(g.hafif,'secondary','download'):''}${extra}</div>
    ${g.kaynak?'<div class="install">'+g.surum+' &nbsp; · &nbsp; '+g.yer+' &nbsp; · &nbsp; ZIP’i çıkar, Ralli.exe’yi aç.'+(g.hafif?'<br>'+g.hafif.not:'')+'</div>':!g.dugme?'<div class="install">'+g.durum+' · Henüz oynanabilir sürümü yok.</div>':''}`;
  if(g.karsilastirma)$('copy').insertAdjacentHTML('beforeend','<a class="compare-link" href="#'+comparisonHash+'">'+compareIcon+'İlk hâliyle karşılaştır</a>');
  setButtons();more(g);
}
function move(i){
  const target=(i+games.length)%games.length;
  if(target===chosen)return;
  if(detail)location.hash=games[target].id;
  else{chosen=target;show()}
}
$('prev').onclick=()=>move(chosen-1);
$('next').onclick=()=>move(chosen+1);
$('dots').innerHTML=games.map((g,i)=>'<button aria-label="'+g.ad+'" data-i="'+i+'"></button>').join('');
$('dots').onclick=e=>{const b=e.target.closest('button');if(b)move(+b.dataset.i)};
function view(n,trigger){
  pausePreview();
  const g=active(),size=g.resimler.length;
  photo=(n+size)%size;
  const [src,alt]=g.resimler[photo];
  $('photoTitle').textContent=g.ad;
  $('photoCount').textContent=digits(photo+1)+' / '+digits(size);
  $('photoLabel').textContent=alt;
  viewer.querySelector('.viewerFrame p').hidden=true;
  photoImage.hidden=false;photoImage.alt=alt;photoImage.src=src;
  $('photoNext').disabled=$('photoPrev').disabled=size===1;
  if(!viewer.open){
    closeTarget=trigger;
    viewer.showModal();
  }
}
photoImage.onerror=()=>{photoImage.hidden=true;viewer.querySelector('.viewerFrame p').hidden=false};
for(const block of [$('detail'),$('copy')])block.addEventListener('click',e=>{
  const button=e.target.closest('button[data-p]');
  if(button)view(+button.dataset.p,button);
});
viewer.querySelector('.close').onclick=()=>viewer.close();
$('photoPrev').onclick=()=>view(photo-1);
$('photoNext').onclick=()=>view(photo+1);
viewer.addEventListener('close',()=>{if(closeTarget?.isConnected)closeTarget.focus({preventScroll:true})});
viewer.onclick=e=>{
  if(e.target!==viewer)return;
  const box=viewer.getBoundingClientRect();
  if(e.clientX<box.x||e.clientX>box.right||e.clientY<box.y||e.clientY>box.bottom)viewer.close();
};
let touch;
photoImage.onpointerdown=e=>{if(e.isPrimary){touch=[e.clientX,e.clientY];photoImage.setPointerCapture(e.pointerId)}};
photoImage.onpointercancel=()=>{touch=null};
photoImage.onpointerup=e=>{
  if(!touch||!e.isPrimary)return;
  const [x,y]=touch;touch=null;
  if(Math.abs(e.clientX-x)>42&&Math.abs(e.clientX-x)>1.5*Math.abs(e.clientY-y))view(photo+(e.clientX<x?1:-1));
};
document.addEventListener('keydown',e=>{
  if(e.altKey||e.ctrlKey||e.metaKey||e.target.matches('input,textarea,video,[contenteditable]'))return;
  const dir=e.key==='ArrowLeft'?-1:e.key==='ArrowRight'?1:0;
  if(!dir)return;
  if(viewer.open){e.preventDefault();view(photo+dir);return}
  if(e.target.closest('#filters')){
    const keys=Object.keys(filters),x=(keys.indexOf(filter)+dir+keys.length)%keys.length;
    e.preventDefault();setFilter(keys[x]);$('filters').children[x].focus();return;
  }
  if(e.target.closest('#hero')||e.target===document.body&&$('hero').getBoundingClientRect().bottom>160){
    e.preventDefault();move(chosen+dir);
  }
});
$('people').innerHTML=yapimcilar.map(p=>`<article><a class="person" href="${p.github}" target="_blank" rel="noopener"><b>${p.ad[0]}</b>${p.ad}<span>GitHub ${svg('open')}</span></a>
  <div class="chips">${p.oyunlar.filter(game).map(id=>'<a href="#'+id+'">'+game(id).ad+'</a>').join('')||'<span>Kerkenez ekibi</span>'}</div></article>`).join('');
const updates=yenilikler.filter(y=>game(y.oyun));
$('news').innerHTML=updates.map(y=>{
  const g=game(y.oyun);
  return `<a href="#${y.hedef||g.id}" style="${theme(g.id)}"><img loading="lazy" alt="" src="${y.resim||g.kapak}"><div><time>${y.tarih}</time><h3>${y.baslik}</h3><p>${y.metin}</p></div>${svg('open')}</a>`;
}).join('');
$('yenilikler').hidden=!updates.length;
$('experiments').hidden=!denemeler.length;
document.querySelector('nav a[href="#experiments"]').hidden=!denemeler.length;
$('labs').innerHTML=denemeler.map(d=>`<article><a href="${d.adres}"><img loading="lazy" src="${d.resim}" alt="${d.alt}"></a><div><h3>${d.ad}</h3><p>${d.metin}</p>
  <div class="actions"><a class="primary" href="${d.adres}">${svg('open')}Haritayı aç</a><a href="${d.paket}" class="secondary" download>${svg('download')}ZIP indir</a><a class="secondary" href="${d.kod}" target="_blank" rel="noopener">${svg('code')}Kaynak kodu</a></div></div></article>`).join('');
const destinations=['oyunlar','yapimcilar','yenilikler','experiments'];
const nav=[...document.querySelectorAll('nav a')];
let ticking=false;
function highlight(){
  ticking=false;
  const section=destinations.filter(id=>!$(id).hidden&&$(id).getBoundingClientRect().top<innerHeight*.34).pop();
  const last=window.scrollY+innerHeight>=document.documentElement.scrollHeight-4;
  const id=last&&!$('experiments').hidden?'experiments':section;
  for(const a of nav){
    if(a.hash==='#'+id)a.setAttribute('aria-current','location');
    else a.removeAttribute('aria-current');
  }
}
window.addEventListener('scroll',()=>{if(!ticking){ticking=true;requestAnimationFrame(highlight)}},{passive:true});
// Remember the game shelf before navigating to an individual title.
document.addEventListener('click',event=>{
  const a=event.target.closest('a[href^="#"]');
  if(!a||event.defaultPrevented||event.ctrlKey||event.metaKey||event.shiftKey||event.altKey)return;
  if(location.hash!==a.hash&&(game(a.hash.slice(1))||isRallyPanel(a.hash.slice(1)))){
    history.replaceState({arcade:{id:active().id,filter,y:window.scrollY}},'');
  }
});
function route(){
  if(viewer.open)viewer.close();
  const hash=location.hash.slice(1);
  const idx=games.findIndex(g=>g.id===(isRallyPanel(hash)?'ralli':hash));
  detail=idx>=0;
  if(detail)chosen=idx;
  if(hash==='anasayfa')chosen=0;
  const previous=history.state?.arcade;
  if(previous)history.replaceState(null,'');
  if(previous){
    const index=games.findIndex(g=>g.id===previous.id);
    if(!detail&&index>=0)chosen=index;
    if(previous.filter!==filter)setFilter(previous.filter);
  }
  show();
  if(previous)window.scrollTo(0,previous.y);
  else if(isRallyPanel(hash)&&$(hash)){
    $(hash).scrollIntoView({block:'start'});
    $(hash===previewHash?'preview-title':'compare-title').focus({preventScroll:true});
  }
  else if(destinations.includes(hash))$(hash).scrollIntoView({block:'start'});
  else window.scrollTo(0,0);
  highlight();
}
window.addEventListener('hashchange',route);
document.querySelector('.logo').addEventListener('click',()=>{if(location.hash==='#anasayfa'){history.replaceState(null,'');route()}});
setFilter('Hepsi');route();
import('./sahneler.js?v=arcade250').then(m=>{
  world=m.start(svg('rotate'));
  world.select(active().id);
  world.cards();
}).catch(()=>{
  world=null;
  $('stage').removeAttribute('tabindex');
  $('model').hidden=$('rotate').hidden=true;
  $('fallback').hidden=false;
  document.querySelectorAll('.art img').forEach(img=>{img.hidden=false});
  document.querySelectorAll('.art canvas').forEach(c=>{c.hidden=true});
});
})();
