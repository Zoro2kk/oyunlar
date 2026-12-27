(() => {
'use strict';
const $=id=>document.getElementById(id), repo='https://github.com/Zoro2kk/oyunlar/tree/main/';
const {oyunlar,yapimcilar,yenilikler,denemeler}=window.KERKENEZ;
const games=['ralli','iz','garaj','snow','kasa','hotel'].map(id=>oyunlar.find(o=>o.id===id)).filter(Boolean);
games.push(...oyunlar.filter(o=>!games.includes(o)&&!o.gizli));
const tones={
 ralli:['#d2ff64','#faad62','#215254'],iz:['#78ffed','#ef4bc7','#391379'],
 garaj:['#ffae75','#ff884a','#6c2a45'],snow:['#c4fbff','#97dbfb','#245184'],
 kasa:['#72fbdc','#b571ff','#433494'],hotel:['#ffe390','#f47b93','#513255']};
const links={ralli:'Sisli-Gecit-Unity.zip',iz:repo+'iz',garaj:repo+'garaj-kafe',kasa:repo+'kasa-arkasi'};
const names=id=>yapimcilar.filter(p=>p.oyunlar.includes(id)).map(p=>p.ad).join(' & ');
const game=id=>games.find(g=>g.id===id);
const theme=id=>{const [accent,light,sky]=tones[id]||tones.iz;return '--accent:'+accent+';--light:'+light+';--sky:'+sky};
const action=o=>o.dugme?'<a class="primary" href="'+o.dugme.adres+'">'+(o.dugme.indirme?'↓':'▶')+' &nbsp; '+o.dugme.yazi+'</a>':'';
const source=o=>links[o.id]?'<a class="secondary" href="'+links[o.id]+'">&lt;/&gt; &nbsp;'+(o.id==='ralli'?'Unity kaynağı (ZIP)':'Kaynak kodu ↗')+'</a>':'<span class="muted">Kaynak kodu henüz yayımlanmadı.</span>';
const filters={'Hepsi':()=>true,'Oynanabilir':g=>!!g.dugme,'Geliştiriliyor':g=>g.durum==='Geliştiriliyor','Prototip':g=>g.durum==='Prototip'};
let chosen=0,filter='Hepsi',detail=false,world=null,photo=0;
function shelf(){
 const visible=games.filter(filters[filter]);
 $('filters').innerHTML=Object.keys(filters).map(f=>'<button aria-pressed="'+(filter===f)+'">'+f+'</button>').join('');
 document.querySelector('#oyunlar sup').textContent=String(visible.length).padStart(2,'0');
 $('games').innerHTML=visible.map(o=>`<a class="card" href="#${o.id}" style="${theme(o.id)}">
 <div class="art"><img loading="lazy" src="${o.kapak}" alt=""><canvas data-game="${o.id}" width="640" height="340" aria-hidden="true"></canvas><span class="tag"><i></i>${o.dugme?'Oynanabilir':o.durum}</span></div>
 <div class="cardinfo"><div><small>${o.tur} &nbsp; / &nbsp; ${names(o.id)}</small><h3>${o.ad}</h3></div><span>↗</span></div></a>`).join('');
 world?.cards();
}
$('filters').onclick=e=>{
 if(!e.target.matches('button'))return;
 filter=e.target.textContent;shelf();
 [...$('filters').children].find(b=>b.textContent===filter)?.focus({preventScroll:true});
};
function show(){
 const o=games[chosen];
 document.title=detail?o.ad+' | Kerkenez Arcade':'Kerkenez Arcade';
 $('hero').style.cssText=theme(o.id);$('hero').dataset.game=o.id;
 $('fallback').src=o.kapak;$('fallback').hidden=false;
 $('copy').innerHTML=`<div class="eyebrow">${detail?'<a href="#oyunlar">← &nbsp; TÜM OYUNLAR</a>':'<i></i> ÖNE ÇIKAN'} <em></em> ${o.tur}</div>
 <h1>${o.ad}</h1><p>${o.kisa}</p>
 <div class="actions">${detail?action(o)+source(o):'<a class="primary" href="#'+o.id+'">Oyunu incele &nbsp; ↗</a>'+(o.dugme?'<a class="secondary" href="'+o.dugme.adres+'">'+(o.dugme.indirme?'↓ &nbsp; İndir':'▶ &nbsp; Oyna')+'</a>':'')}</div>`;
 $('dots').innerHTML=games.map((g,i)=>`<button aria-label="${g.ad}" aria-pressed="${i===chosen}" data-i="${i}"></button>`).join('');
 $('detail').hidden=!detail;
 if(detail){
 $('detail').style.cssText=theme(o.id);
 $('detail').innerHTML=`<div class="specs"><div><h2>${o.altAd||o.ad}</h2><p>${o.uzun}</p><div class="chips">${o.ozellik.map(t=>'<span>'+t+'</span>').join('')}</div></div>
 <aside><div class="meta">${[o.yer,o.durum,o.surum].filter(Boolean).join(' &nbsp; · &nbsp; ')}</div>
 <a href="#yapimcilar">Yapımcı &nbsp; <strong>${names(o.id)}</strong> ↘</a>
 <h3>Kontroller</h3><p>${o.kontrol||'Kontroller henüz paylaşılmadı.'}</p>${o.not&&!o.not.includes('Windows uyarı')?'<p class="note">'+o.not+'</p>':''}</aside></div>
 <h2>Oyun içinden</h2><div id="gallery">${o.resimler.map(([img,label],i)=>`<button data-p="${i}"><img loading="lazy" src="${img}" alt="${label}"><span>${label} ↗</span></button>`).join('')}</div>`;
 }
 world?.select(o.id);
}
function go(i){
 chosen=(i+games.length)%games.length;
 if(detail)location.hash=games[chosen].id;else show();
}
$('prev').onclick=()=>go(chosen-1);$('next').onclick=()=>go(chosen+1);
$('dots').onclick=e=>{if(e.target.dataset.i!==undefined)go(+e.target.dataset.i)};
const viewer=$('viewer');
function view(n){
 const shots=games[chosen].resimler;photo=(n+shots.length)%shots.length;
 const [src,alt]=shots[photo];Object.assign(viewer.querySelector('img'),{src,alt});
 viewer.querySelector('span').textContent=(photo+1)+' / '+shots.length+'   '+alt;
 if(!viewer.open)viewer.showModal();
}
$('detail').onclick=e=>{const b=e.target.closest('[data-p]');if(b)view(+b.dataset.p)};
viewer.querySelector('.close').onclick=()=>viewer.close();
viewer.querySelector('div button').onclick=()=>view(photo-1);
viewer.querySelector('button:last-child').onclick=()=>view(photo+1);
viewer.onclick=e=>{if(e.target===viewer)viewer.close()};
document.addEventListener('keydown',e=>{
 if(e.altKey||e.ctrlKey||e.metaKey)return;
 const dir=e.key==='ArrowLeft'?-1:e.key==='ArrowRight'?1:0;
 if(dir&&viewer.open)view(photo+dir);else if(dir&&$('hero').getBoundingClientRect().bottom>140)go(chosen+dir);
});
$('people').innerHTML=yapimcilar.map(p=>`<article><a class="person" href="${p.github}"><b>${p.ad[0]}</b>${p.ad}<span>GitHub ↗</span></a>
<div class="chips">${p.oyunlar.filter(game).map(id=>'<a href="#'+id+'">'+game(id).ad+'</a>').join('')||'<span>Kerkenez ekibi</span>'}</div></article>`).join('');
$('news').innerHTML=yenilikler.filter(y=>game(y.oyun)).map(y=>`<a href="#${y.oyun}"><time>${y.tarih}</time><div><h3>${y.baslik}</h3><p>${y.metin}</p></div><b>↗</b></a>`).join('');
$('experiments').hidden=!denemeler.length;
$('labs').innerHTML=denemeler.map(d=>`<article><img loading="lazy" src="${d.resim}" alt="${d.alt}"><div><h3>${d.ad}</h3><p>${d.metin}</p><div class="actions"><a class="secondary" href="${d.adres}">İndir (${d.boyut})</a><a href="${d.kod}">Kaynak kodu ↗</a></div></div></article>`).join('');
function route(){
 if(viewer.open)viewer.close();
 const hash=location.hash.slice(1),idx=games.findIndex(o=>o.id===hash);
 detail=idx>=0;if(detail)chosen=idx;
 show();
 if(['oyunlar','yapimcilar','yenilikler','experiments'].includes(hash))$(hash).scrollIntoView();else window.scrollTo(0,0);
}
window.onhashchange=route;shelf();route();
import('./sahneler.js?v=1').then(m=>{world=m.start();world.select(games[chosen].id);world.cards()}).catch(()=>{$('model').hidden=true;$('rotate').hidden=true;});
})();
