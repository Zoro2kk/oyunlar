import {adaKur,CAPA} from './ada.js?v=etap2';
const K=window.KERKENEZ;
const root=location.protocol==='file:'?'https://zoro2kk.github.io/oyunlar/arcade/':'../';
document.querySelector('header a').href=root+'#oyunlar';
const games=K.oyunlar.filter(g=>!g.gizli&&CAPA[g.id]);
const metin=Object.fromEntries(games.map(g=>[g.id,g.ad]));
metin.yapimcilar=K.yapimcilar.map(k=>k.ad);
const wait=document.querySelector('#wait'), footer=document.querySelector('footer'), pins=document.querySelector('#pins');
let scene, selected='';
const locations=[...games.map(g=>[g.id,g.ad]),['yapimcilar','Yapımcılar'],['yenilikler','Yenilikler']];
const tabelalar=locations.map(([ad,name])=>{
 const el=document.createElement('div'),a=document.createElement('a');
 el.className='pin';el.hidden=true;a.href=root+'#'+ad;a.textContent=name;
 if(ad==='ralli')a.onclick=e=>{if(!scene||selected===ad||e.ctrlKey||e.metaKey)return;e.preventDefault();a.blur();choose(ad);};
 el.append(a);pins.append(el);return {ad,el,a};
});
function choose(id){
 if(!scene)return;
 selected=id;scene.sec(id,id==='ralli');
 for(const b of footer.querySelectorAll('button'))b.setAttribute('aria-pressed',String(b.value===id));
 openLink.hidden=!id;openLink.href=root+'#'+id;openLink.textContent=metin[id]+' ↗';
}
for(const [id,name] of [['','Tüm ada'],...games.map(g=>[g.id,g.ad])]){
 const b=document.createElement('button');b.value=id;b.textContent=name;b.onclick=()=>choose(id);
 b.onmouseenter=()=>scene?.bakin(id);b.onmouseleave=()=>scene?.bakin('');
 footer.append(b);
}
const openLink=document.createElement('a');openLink.id='open';openLink.hidden=true;footer.append(openLink);
window.addEventListener('keydown',e=>{if(e.key==='Escape')choose('')});
const dar=()=>innerWidth<760;
const ilk=new URLSearchParams(location.search).get('oyun')==='ralli'?'ralli':'';
adaKur({ilk,tuval:document.querySelector('canvas'),metin,tabelalar,bosluk:()=>({sol:0,sag:0,ust:dar()?72:30,alt:dar()?95:55}),dar,hafif:true}).then(map=>{
 scene=map;scene.calis(true);if(ilk)choose(ilk);wait.hidden=true;document.body.dataset.ready='true';
}).catch(err=>{
 console.error(err);wait.textContent='3B harita yüklenemedi. Aşağıdan bir oyun seçebilirsin.';
 footer.replaceChildren(...tabelalar.map(({a})=>a));
});
