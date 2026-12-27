import * as T from './vendor/three.module.min.js';
const pi=Math.PI, sin=Math.sin,cos=Math.cos;
const geo=new Map(), mats=new Map();
function shape(type,args){
 const key=type.name+':'+args.join(',');
 if(!geo.has(key))geo.set(key,new type(...args));
 return geo.get(key);
}
function put(parent,geometry,color,x,y,z){
 if(!mats.has(color))mats.set(color,color[0]==='!'?new T.MeshBasicMaterial({color:color.slice(1)}):new T.MeshStandardMaterial({color,roughness:.77,flatShading:true}));
 const o=new T.Mesh(geometry,mats.get(color));o.position.set(x,y,z);parent.add(o);return o;
}
function group(p,x=0,y=0,z=0){const g=new T.Group();p.add(g);g.position.set(x,y,z);return g}
function box(p,x,y,z,w,h,d,c){const b=put(p,shape(T.BoxGeometry,[1,1,1]),c,x,y,z);b.scale.set(w,h,d);return b}
function cyl(p,x,y,z,r,b,h,c,n=12){return put(p,shape(T.CylinderGeometry,[r,b,h,n]),c,x,y,z)}
function gem(p,x,y,z,r,c){const b=put(p,shape(T.DodecahedronGeometry,[1]),c,x,y,z);b.scale.setScalar(r);return b}
function shadow(p,x,z,w,d){const b=cyl(p,x,.026,z,1,1,.018,'#242731',18);b.scale.set(w,1,d)}
function tree(p,x,z,s,snow=false){
 const a=group(p,x,0,z);a.scale.setScalar(s);cyl(a,0,.53,0,.074,.14,1.07,'#624439',6);
 for(let i=0;i<3;i++){
 const radius=.79-i*.14;
 cyl(a,0,1.18+i*.56,0,.015,radius,1.43,['#154541','#1c6253','#328269'][i],8);
 if(snow)cyl(a,0,1.31+i*.56,0,.012,radius*.9,1.23,'#f3fbff',8);
 }
}
function base(p,top,edge,glow){
 cyl(p,0,-.12,0,4.48,4.5,.24,top,12);
 cyl(p,0,-.29,0,4.53,4.48,.1,glow);
 cyl(p,0,-.58,0,4.49,4.15,.49,edge);
 cyl(p,0,-.99,0,4.13,3.36,.38,'#202539');
}
function trail(p){
 base(p,'#84614a','#594339','!#f4a64b');
 for(const [x,z,s] of [[-3,1,1.04],[-3.4,-.45,1.42],[-2.4,-2,1.05],[-1.4,-3,1.46],[.25,-3.5,1.08],[2.1,-2.7,.79],[3.5,-.7,.66]])tree(p,x,z,s);
 for(let i=0;i<31;i++){
 const a=i*2.4,s=.13+.26*(.5+.5*cos(i*4)),r=3.4+.48*sin(i*7);
 const b=gem(p,r*cos(a),.055,r*sin(a),s,['#807565','#4c554b','#a6805f','#566045'][i%4]);b.scale.y*=.85;b.rotation.x=i;
 }
 for(let i=-2;i<=2;i+=4){
 box(p,i*.52,.013,0,.38,.022,7.46,'#664738');
 for(let j=0;j<16;j++)box(p,i*.52,.035,j*.47-3.55,.36,.025,.11,'#563929').rotation.y=i*.12;
 }
 shadow(p,0,0,1.66,2.57);
 const car=group(p,0,0,.04);car.rotation.y=-.36;
 const dark='#181f2a',black='#10141c',steel='#6b7680',amber='!#ffab38';
 box(car,0,.87,0,2.34,.65,4.12,dark);
 box(car,0,1.28,0,2.44,.48,4.05,'#303940');
 box(car,0,1.54,1.22,2.35,.16,1.56,dark);
 box(car,0,1.61,1.24,1.58,.09,1.1,'#414d51');
 box(car,0,1.97,-.58,2.13,1.04,2.68,'#1c3543');
 box(car,0,2,.762,1.97,.79,.045,'#507989');
 box(car,0,2.5,-.57,2.31,.18,2.94,black);
 for(const s of [-1,1]){
 for(const z of [-1.4,1.39]){
 cyl(car,s*1.17,.68,z,.674,.674,.54,black,20).rotation.z=pi/2;
 cyl(car,s*1.46,.68,z,.42,.42,.06,'#53616b',12).rotation.z=pi/2;
 cyl(car,s*1.51,.68,z,.27,.27,.06,'#161821',8).rotation.z=pi/2;
 cyl(car,s*1.55,.68,z,.11,.11,.07,amber,6).rotation.z=pi/2;
 for(let j=0;j<16;j++){const a=j*pi/8;box(car,s*1.17,.68+.676*cos(a),z+.676*sin(a),.58,.078,.146,'#22252b').rotation.x=a}
 box(car,s*1.16,1.43,z,.51,.14,1.48,black);
 }
 box(car,s*1.225,1.32,0,.04,.085,1.42,amber);
 box(car,s*1.24,.68,0,.26,.12,1.52,steel);
 for(const z of [-1.89,-.56,.74])box(car,s*1.06,2,z,.129,.94,.12,dark);
 box(car,s*1.2,1.88,.62,.37,.24,.16,black);
 box(car,s*.84,2.69,-.55,.08,.18,2.79,steel);
 box(car,s*.91,1.23,2.087,.53,.32,.142,'!#ffefbb');
 box(car,s*.92,1.02,2.09,.47,.078,.11,amber);
 box(car,s*.99,.74,2.18,.26,.14,.09,'!#fff4c2');
 }
 box(car,0,.75,2.08,2.58,.33,.24,black);
 box(car,0,1.21,2.06,1.23,.47,.082,black);
 for(let i=-3;i<=3;i++)box(car,i*.166,1.21,2.111,.065,.35,.04,steel);
 for(let i=0;i<5;i++)box(car,0,2.65,-1.72+i*.56,1.83,.095,.09,black);
 box(car,0,2.77,.55,1.85,.18,.17,black);
 for(let i=-3;i<=3;i++)box(car,i*.24,2.77,.646,.18,.115,.046,'!#ffe6a0');
 box(car,0,.59,2.15,1.27,.22,.18,steel);
 for(let i=0;i<2;i++){
 const sign=group(p,2.88,0,1.2-i*.96);
 box(sign,0,.68,0,.09,1.36,.09,'#dee0d1');box(sign,0,1.36,0,.74,.74,.1,black);
 for(let j of [-1,1])box(sign,0,1.36+j*.12,.07,.42,.12,.07,amber).rotation.z=-j*.67;
 }
}
function neon(p){
 base(p,'#231849','#371547','!#fa4be6');
 for(let i=-4;i<=4;i++){
 const d=2*Math.sqrt(18-i*i);
 box(p,i,.016,0,.018,.02,d,'!#7053be');box(p,0,.016,i,d,.02,.018,'!#7053be');
 }
 for(const s of [-1,1]){
 const c=s===1?'!#46ffff':'!#ff4dc4';
 const a=group(p);a.rotation.y=s===1?0:pi;
 for(let i=0;i<7;i++){
 const h=(s===1?1:.38)*(.64+1.5*(1+cos(i*5)));
 const x=i*.85-2.45,z=-3.36+.19*x*x;
 box(a,x,h/2,z,.64,h,.66,'#221444');
 for(let b=.32;b<h;b+=.47)box(a,x,b,z+.34,.46,.065,.03,c);
 }
 box(a,1,.4,-.37,.16,.74,2.8,c);box(a,1.95,.4,-1.69,2,.74,.16,c);
 const bike=group(a,1,.51,1.16);
 for(const j of [-1,1]){
 cyl(bike,0,0,j*.72,.48,.48,.39,'#171335').rotation.z=pi/2;
 for(const k of [-1,1])put(bike,shape(T.TorusGeometry,[.32,.068,6,20]),c,.2*k,0,j*.72).rotation.y=pi/2;
 }
 box(bike,0,.39,0,.59,.42,1.47,'#423784').rotation.x=.27;
 box(bike,0,.56,.19,.62,.06,1.58,c).rotation.x=.27;
 gem(bike,0,.96,.12,.31,c);
 }
}
function lodge(p,hotel){
 base(p,hotel?'#a9ac86':'#daf3ff','#485475',hotel?'!#ffb38c':'!#74e7ff');
 const wall=hotel?'#f5b284':'#924c2c',roof=hotel?'#932f4e':'#f8fbff';
 for(let i=0;i<6;i++){const a=.66+i*.66;tree(p,3.78*cos(a),-3.7*sin(a),.68+.27*cos(i*9),!hotel)}
 for(let j=-1;j<=1;j++){
 const h=j===0?(hotel?4.6:3.08):2.38,w=1.67;
 const a=group(p,j*w,0,j===0?0:-.47);
 box(a,0,h/2,0,w,h,2.48,wall);
 if(hotel){box(a,0,h,0,1.84,.21,2.72,roof);box(a,0,h+.16,0,1.58,.16,2.4,'#da6c55')}
 else for(let s of [-1,1])box(a,s*.48,h+.21,0,1.3,.24,2.91,roof).rotation.z=-s*.59;
 for(let k=0;k<Math.floor(h);k++){
 for(let s of [-1,1]){
 box(a,s*.36,.61+k,1.25,.52,.68,.11,'#352f42');
 box(a,s*.36,.63+k,1.32,.39,.51,.04,'!#ffcc77');
 box(a,.84,.61+k,s*.57,.06,.55,.55,'#3b4252');
 }
 box(a,0,.22+k,1.34,1.72,.11,.34,roof);
 }
 }
 box(p,0,.71,1.54,1,1.4,.35,'#272739');box(p,0,1.57,1.67,1.71,.17,1.24,roof);
 for(let i=0;i<4;i++)box(p,0,.1,2.15+i*.52,1.25,.2,.46,'#998e80');
 if(!hotel){
 for(let i=0;i<3;i++)gem(p,1.44,3.1+i*.41,-.53,.16+i*.08,'#d4ecf4');
 box(p,1.44,2.68,-.53,.31,.86,.33,'#482f32');
 }else for(let i=-2;i<=2;i++)gem(p,i*.25,4.52,1.37,.117,'!#fff891');
}
function cafe(p,kasa){
 const c=kasa?'!#4af5d4':'!#ff7834',pink=kasa?'!#eb6fff':'!#ffde77';
 base(p,kasa?'#47436f':'#453841','#312a3b',c);
 box(p,0,1.77,-2.31,5.87,3.55,.24,'#27223b');
 box(p,-2.82,1.75,-.22,.22,3.52,4.28,'#35294d');
 for(let k=0;k<3;k++)box(p,0,3.43-k*.18,-2.16,5.7,.08,.08,k===1?pink:c);
 box(p,-2.67,3.46,-.21,.09,.12,4.3,c);
 for(let j=-1;j<=1;j++){
 const a=group(p,j*1.75,0,-.85);
 box(a,0,1,0,1.7,.13,1.15,'#1f2034');
 for(let s of [-1,1])box(a,s*.73,.5,0,.09,1,.83,'#45455d');
 box(a,0,1.5,0,.11,.94,.1,'#171522');
 box(a,0,1.85,0,1.46,.9,.13,'#11121d');
 box(a,0,1.85,.074,1.32,.77,.02,j===0?pink:c);
 for(let i=0;i<3;i++)box(a,0,1.1,.4+i*.09,1,.05,.04,i===2?c:'#6e6796');
 box(a,0,.7,1.19,.83,.18,.83,'#17182c');
 box(a,0,1.17,1.58,.86,1.02,.19,'#211c36').rotation.x=.14;
 box(a,0,1.55,1.74,.62,.1,.04,c);
 cyl(a,0,.35,1.18,.1,.11,.7,'#717089');
 cyl(a,0,.05,1.18,.42,.45,.1,'#161323');
 }
 if(kasa){box(p,-.37,.62,2.63,3.66,1.22,.83,'#553d75');box(p,-.37,1.21,2.63,3.8,.11,.94,c);box(p,-.73,1.54,2.62,.8,.6,.22,'#1a1834')}
 else for(let j=0;j<3;j++){const a=group(p,2.66,0,.46+j*.73);cyl(a,0,.36,0,.38,.38,.72,'#d84023');cyl(a,0,.4,0,.39,.39,.15,pink)}
}
const designs={ralli:trail,iz:neon,hotel:p=>lodge(p,true),snow:p=>lodge(p,false),kasa:p=>cafe(p,true),garaj:p=>cafe(p,false)};
export function start(){
 const holder=document.querySelector('#model'),stage=holder.parentElement,reset=document.querySelector('#rotate');
 const renderer=new T.WebGLRenderer({alpha:true,antialias:true,powerPreference:'low-power'});
 const scene=new T.Scene(),camera=new T.OrthographicCamera(-6,6,4,-4,.1,80);
 camera.position.set(6.7,6.8,11);camera.lookAt(0,1.2,0);
 scene.add(new T.HemisphereLight(0xfff9ff,0x8288ba,1.85));
 const sun=new T.DirectionalLight(0xffdfaf,2.7);sun.position.set(-6,10,6);scene.add(sun);
 const rim=new T.DirectionalLight(0xffedbe,2.55);rim.position.set(2,5,-6);scene.add(rim);
 holder.append(renderer.domElement);
 const worlds={},previews={};
 let angle=0,drag=null,active,frame;
 function load(id){
 if(!worlds[id]){
 const g=group(scene);designs[id](g);
 // Batch repeated primitives on each island into instanced meshes.
 g.updateMatrixWorld(true);
 const batches=new Map();
 g.traverse(o=>{if(!o.isMesh)return;const key=o.geometry.uuid+o.material.uuid;if(!batches.has(key))batches.set(key,[]);batches.get(key).push(o)});
 g.clear();
 for(const list of batches.values()){
 const obj=new T.InstancedMesh(list[0].geometry,list[0].material,list.length);
 list.forEach((m,i)=>obj.setMatrixAt(i,m.matrixWorld));g.add(obj);
 }
 worlds[id]=g;
 }
 for(const [name,g] of Object.entries(worlds))g.visible=name===id;
 return worlds[id];
 }
 function draw(id,w,h,a,mini=false){
 if(!id||!w||!h)return;
 const g=load(id);g.rotation.y=a;
 const aspect=w/h,half=Math.max(mini?4.28:4.05,5.06/aspect);
 Object.assign(camera,{left:-half*aspect,right:half*aspect,top:half,bottom:-half});
 camera.updateProjectionMatrix();
 renderer.setSize(w,h,false);renderer.render(scene,camera);
 }
 function render(){label();
 const ratio=Math.min(devicePixelRatio,1.65);
 draw(active,Math.round(holder.clientWidth*ratio),Math.round(holder.clientHeight*ratio),angle);
 }
 function schedule(){cancelAnimationFrame(frame);frame=requestAnimationFrame(render)}
 new ResizeObserver(schedule).observe(holder);
 stage.onpointerdown=e=>{if(e.button!==0)return;drag=[e.clientX,angle];stage.setPointerCapture(e.pointerId)};
 stage.onpointermove=e=>{if(drag){angle=drag[1]+(e.clientX-drag[0])*.012;schedule()}};
 stage.onlostpointercapture=()=>drag=null;
  function label(){reset.textContent=angle===0?'⟳  3D çevir':'⟳  Görünümü sıfırla'}
 reset.onclick=()=>{angle=angle===0?1.48:0;schedule()};
 stage.tabIndex=0;stage.setAttribute('aria-label','3D sahne. Sürükleyerek veya ok tuşlarıyla döndür.');
 stage.onkeydown=e=>{if(['ArrowLeft','ArrowRight'].includes(e.key)){e.stopPropagation();e.preventDefault();angle+=e.key==='ArrowLeft'?-.28:.28;schedule()}};
 renderer.domElement.addEventListener('webglcontextlost',()=>{holder.hidden=reset.hidden=true;document.querySelector('#fallback').hidden=false});
 return {
 select(id){active=id;angle=0;render();document.querySelector('#fallback').hidden=true;reset.hidden=false},
 cards(){
 for(const c of document.querySelectorAll('.art canvas[data-game]')){
 const id=c.dataset.game;
 if(!previews[id]){
 draw(id,c.width,c.height,0,true);
 const pic=document.createElement('canvas');pic.width=c.width;pic.height=c.height;
 pic.getContext('2d').drawImage(renderer.domElement,0,0);previews[id]=pic;
 }
 c.getContext('2d').drawImage(previews[id],0,0);c.previousElementSibling.hidden=true;
 }
 render();
 }
 };
}
