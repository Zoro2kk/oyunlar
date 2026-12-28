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
function shadow(p,x,z,w,d,tint='#515979'){const b=cyl(p,x,.022,z,1,1,.018,tint,18);b.scale.set(w,1,d)}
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
 base(p,'#e3f0fc','#6686a4','!#f4a64b');
 for(const [x,z,s] of [[-3,1,1.04],[-3.4,-.45,1.23],[-2.4,-2,1.05],[-1.4,-3,1.26],[.25,-3.5,1.08],[2.1,-2.7,.79],[3.5,-.7,.66]])tree(p,x,z,s,true);
 for(let i=0;i<31;i++){
 const a=i*2.4,s=.13+.26*(.5+.5*cos(i*4)),r=3.4+.48*sin(i*7);
 const b=gem(p,r*cos(a),.055,r*sin(a),s,['#eef9ff','#7591a7','#c4d8ea','#95afc9'][i%4]);b.scale.y*=.85;b.rotation.x=i;
 }
 for(let i=-2;i<=2;i+=4){
 box(p,i*.52,.019,0,.42,.022,7.46,'#a6c4da');
 for(let j=0;j<16;j++)box(p,i*.52,.035,j*.47-3.55,.36,.025,.11,'#7396b3').rotation.y=i*.12;
 }
 shadow(p,0,0,1.66,2.57);
 const car=group(p,0,0,.04);car.rotation.y=-.36;
 const dark='#f1f6fb',black='#10141c',steel='#6b7680',amber='!#ffab38';
 box(car,0,.87,0,2.34,.65,4.12,dark);
 box(car,0,1.28,0,2.44,.48,4.05,'#d4e1ec');
 box(car,0,1.54,1.22,2.35,.16,1.56,dark);
 box(car,0,1.61,1.24,1.58,.09,1.1,'#ffffff');
 box(car,0,1.97,-.58,2.13,1.04,2.68,'#1c3543');
 box(car,0,2,.762,1.97,.79,.045,'#507989');
 box(car,0,2.5,-.57,2.31,.18,2.94,dark);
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
 box(car,s*1.085,1.98,-1.2,.055,.68,1.03,'#314b63');
 box(car,s*1.085,1.98,.1,.055,.68,1.06,'#42647b');
 for(let z of [-1.68,-.31])box(car,s*1.23,1.38,z,.07,.063,.24,black);
 box(car,s*.96,1.16,-2.085,.28,.41,.13,'!#f14934');
 box(car,s*1.2,1.88,.62,.37,.24,.16,black);
 box(car,s*.84,2.69,-.55,.08,.18,2.79,steel);
 box(car,s*.91,1.23,2.087,.53,.32,.142,'!#ffefbb');
 box(car,s*.92,1.02,2.09,.47,.078,.11,amber);
 box(car,s*.99,.74,2.18,.26,.14,.09,'!#fff4c2');
 }
 for(const x of [-.44,.44])box(car,x,1.72,.82,.66,.038,.046,black).rotation.z=.2;
 cyl(car,0,1.24,-2.18,.59,.59,.34,black,20).rotation.x=pi/2;
 cyl(car,0,1.24,-2.362,.375,.375,.05,steel,12).rotation.x=pi/2;
 box(car,0,.75,2.08,2.58,.33,.24,black);
 box(car,0,1.21,2.06,1.23,.47,.082,black);
 for(let i=-3;i<=3;i++)box(car,i*.166,1.21,2.111,.065,.35,.04,steel);
 for(let i=0;i<5;i++)box(car,0,2.65,-1.72+i*.56,1.83,.095,.09,black);
 box(car,0,2.77,.55,1.85,.18,.17,black);
 for(let i=-3;i<=3;i++)box(car,i*.24,2.77,.646,.18,.115,.046,'!#ffe6a0');
 box(car,0,.59,2.15,1.27,.22,.18,steel);
 box(car,0,.72,2.24,.88,.19,.17,steel);
 box(car,0,.72,2.34,.64,.07,.02,black);
 box(car,.07,.51,2.37,.09,.41,.075,'!#f04430').rotation.z=-.18;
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
 for(let i=0;i<9;i++){
 const x=(i-4)*.78, z=-3.52+.156*x*x, h=.68+1.17*(1+cos(i*5));
 box(p,x,h/2,z,.6,h,.6,'#261a50');
 const c=i%3?'!#41d8ff':'!#ff6ecd';
 for(let b=.26;b<h;b+=.4)box(p,x,b,z+.304,.42,.047,.024,c);
 box(p,x,h+.018,z,.63,.036,.63,c);
 }
 // Paired ships leave right-angle streaks behind them.
 for(const s of [-1,1]){
 const c=s===1?'!#55ffff':'!#ff53c4',a=group(p);a.rotation.y=s===1?.22:pi+.22;
 const x=1.25;
 box(a,x,.1,-.42,.26,.09,3.38,c);
 box(a,x+.8,.1,-2.05,1.86,.09,.25,c);
 for(let j=0;j<4;j++)box(a,x,.26,.8-j*.39,.045,.04,.22,c);
 const ship=group(a,x,.64,1.45);
 shadow(a,x,1.45,.65,.84,'#1c123e');
 box(ship,0,0,.12,.55,.34,1.46,'#564391');
 box(ship,0,.18,.16,.33,.17,.73,c).rotation.x=.2;
 box(ship,0,-.02,.94,.36,.22,.49,c).rotation.x=-.13;
 for(const side of [-1,1]){
 const pod=group(ship,side*.44,0,-.12);
 pod.rotation.y=-side*.43;
 box(pod,0,0,0,.38,.21,1.5,'#37296a');
 box(pod,side*.14,.12,0,.1,.055,1.48,c);
 box(pod,0,0,-.79,.38,.2,.19,c);
 }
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
 // A marked entrance and low path lighting on both approaches.
 for(const s of [-1,1]){
 const x=s*.9;
 for(const d of [2.33,3.26]){
 cyl(p,x,.3,d,.042,.07,.59,'#283045',8);
 cyl(p,x,.65,d,.1,.1,.21,'!#ffd982',8);
 cyl(p,x,.79,d,.02,.16,.1,'#4c3746',8);
 }
 for(let k=0;k<2;k++)box(p,x*1.83,.3+k*.04,2.52-k*.42,.88,.48,.41,hotel?'#35715d':'#d1e9f8');
 }
 if(hotel){
 for(let s of [-1,1]){
 for(let i=0;i<2;i++)box(p,s*2.52,.7+i,.03,.12,.5,.5,'!#ffbe63');
 for(let i=0;i<3;i++)box(p,s*(.22+i*.23),1.72,1.68,.2,.11,1.25,i%2?'#e95c51':'#ffe1ba');
 }
 box(p,0,.58,1.77,.05,1.13,.06,'#e5a242');
 box(p,0,.18,2.93,1,.038,1.96,'#a12054');
 }else{
 for(let i=0;i<2;i++)box(p,-1.24-i*.18,1.02,1.43,.13,2.05,.13,i?'#e74931':'#3477be').rotation.z=-.24;
 for(let s of [-1,1]){
 box(p,3,1.63,s*1.97,.123,3.2,.123,'#293946');
 box(p,3,3.25,s*1.97,.97,.11,.13,'#435574');
 }
 for(let x of [2.71,3.29])box(p,x,3.33,0,.039,.043,4.19,'#16202e');
 for(const s of [-1,1]){
 const lift=group(p,3+s*.29,0,-s*.85);
 box(lift,0,3,0,.06,.64,.06,'#2b3445');
 box(lift,0,2.43,0,.72,.56,.75,'#315570');
 box(lift,0,2.09,0,.76,.28,.81,'#e3482d');
 box(lift,0,2.74,0,.8,.09,.85,'#ecfcff');
 }
 }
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
 // Power LEDs, PC towers and a different screen for each desk.
 for(let j=-1;j<=1;j++){
 const a=group(p,j*1.75,0,-.85);
 box(a,-.49,.48,0,.34,.89,.62,'#12152a');
 for(let k=0;k<2;k++){
 const fan=cyl(a,-.49,.31+k*.32,.32,.114,.114,.037,c,10);fan.rotation.x=pi/2;
 }
 box(a,.64,1.13,.55,.15,.09,.22,'#9aa4b8');
 box(a,0,1.85,.1,1.23,.7,.02,'#17223e');
 for(let k=0;k<6;k++){
 const h=.09+(1+sin(j+k*4))*.19;
 box(a,k*.17-.43,1.59+h/2,.13,.12,h,.02,k%3?c:pink);
 }
 box(a,0,1.13,1.58,.45,.38,.28,'#353558');
 for(let x of [-.42,.42])box(a,x,.93,1.24,.1,.14,.56,'#0e1427');
 }
 if(kasa){
 box(p,-.36,.61,2.6,3.66,1.22,.88,'#44325b');box(p,-.36,1.23,2.6,3.84,.13,1.02,'#e8c9b1');
 box(p,-.36,.35,3.052,3.62,.058,.024,c);
 box(p,-.36,1.06,3.052,3.62,.058,.024,pink);
 box(p,-.93,1.58,2.6,.92,.57,.22,'#17162b');box(p,-.93,1.6,2.718,.72,.32,.02,c);
 for(let i=0;i<3;i++)cyl(p,.42+i*.23,1.46,2.81,.083,.08,.31,i%2?pink:c);
 for(let j=0;j<3;j++)box(p,2.59,.43+.85*(j%2),1.65+Math.floor(j/2),.83,.82,.8,'#b97b5a');
 }else{
 for(let j=0;j<3;j++){
 const a=group(p,2.7,0,.45+j*.78);cyl(a,0,.36,0,.38,.38,.72,'#cb3526');cyl(a,0,.4,0,.39,.39,.15,pink);
 for(let h of [.06,.7])cyl(a,0,h,0,.386,.386,.046,'#352b39');
 }
 for(let i=0;i<3;i++){
 box(p,-2.73,1.33+i*.59,-.23,.17,.09,3.83,'#535068');
 box(p,-2.64,1.33+i*.59,-.22,.04,.04,3.38,c);
 }
 for(let j=0;j<5;j++)box(p,1.8-j*.93,.04,2.48,.55,.035,.19,pink).rotation.y=-.62;
 }
}
const designs={ralli:trail};
export function start(icon){
 const holder=document.querySelector('#model'),stage=holder.parentElement,reset=document.querySelector('#rotate');
 const renderer=new T.WebGLRenderer({alpha:true,antialias:true,powerPreference:'low-power'});
 const scene=new T.Scene(),camera=new T.OrthographicCamera(-6,6,4,-4,.1,80);
 camera.position.set(6.7,6.8,11);camera.lookAt(0,1.2,0);
 scene.add(new T.HemisphereLight(0xfff9ff,0x8288ba,1.85));
 const sun=new T.DirectionalLight(0xffe8c5,2.35);sun.position.set(-6,10,6);scene.add(sun);
 const rim=new T.DirectionalLight(0xfff0cf,2.1);rim.position.set(2,5,-6);scene.add(rim);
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
 const aspect=w/h,half=Math.max(mini?4.7:4.44,5.25/aspect);
 Object.assign(camera,{left:-half*aspect,right:half*aspect,top:half,bottom:-half});
 camera.updateProjectionMatrix();
 renderer.setSize(w,h,false);renderer.render(scene,camera);
 }
 const reduce=matchMedia('(prefers-reduced-motion: reduce)');
 let lost=false, tween=null;
 const frameAngle=now=>{
   if(!tween)return angle;
   const t=Math.max(0,Math.min(1,(now-tween.start)/420));
   const a=tween.from+(tween.to-tween.from)*(1-(1-t)**3);
   if(t===1)tween=null;
   return a;
 };
 function render(now=performance.now()){
   if(lost||!active)return;
   angle=frameAngle(now);
   const ratio=Math.min(devicePixelRatio,1.65);
   draw(active,Math.round(holder.clientWidth*ratio),Math.round(holder.clientHeight*ratio),angle);
   if(tween)schedule();
 }
 function schedule(){
   if(!frame)frame=requestAnimationFrame(now=>{frame=0;render(now)});
 }
 function label(){
   const next=Math.abs(tween?.to??angle)<.01?'3B çevir':'Açıyı sıfırla';
   if(reset.textContent!==next)reset.innerHTML=icon+next;
 }
 function turn(to,animate=false){
   if(animate&&!reduce.matches)tween={from:angle,to,start:performance.now()};
   else{tween=null;angle=to}
   label();schedule();
 }
 new ResizeObserver(schedule).observe(holder);
 stage.onpointerdown=e=>{
   if(e.button!==0||!e.isPrimary||lost||!active)return;
   tween=null;drag=[e.clientX,angle];stage.setPointerCapture(e.pointerId);
 };
 stage.onpointermove=e=>{if(drag&&e.isPrimary)turn(drag[1]+(e.clientX-drag[0])*.012)};
 stage.onlostpointercapture=()=>{drag=null};
 reset.onclick=()=>turn(Math.abs(tween?.to??angle)<.01?1.48:0,true);
 stage.onkeydown=e=>{
   if(['ArrowLeft','ArrowRight'].includes(e.key)&&!lost&&active){
     e.stopPropagation();e.preventDefault();turn(angle+(e.key==='ArrowLeft'?-.28:.28));
   }
 };
 function fallback(visible){
   holder.hidden=reset.hidden=visible;
   if(visible){
     stage.removeAttribute('tabindex');stage.removeAttribute('role');stage.removeAttribute('aria-label');
   }else{
     stage.tabIndex=0;stage.setAttribute('role','group');
     stage.setAttribute('aria-label','3B oyun modeli. Sürükle veya sağ ve sol ok tuşlarıyla çevir.');
   }
   document.querySelector('#fallback').hidden=!visible;
 }
 function cards(){
   for(const c of document.querySelectorAll('.art canvas[data-game]')){
     const id=c.dataset.game;
     const useImage=lost||!designs[id];
     c.hidden=useImage;c.previousElementSibling.hidden=!useImage;
     if(useImage)continue;
     if(!previews[id]){
       draw(id,c.width,c.height,0,true);
       const pic=document.createElement('canvas');pic.width=c.width;pic.height=c.height;
       pic.getContext('2d').drawImage(renderer.domElement,0,0);previews[id]=pic;
     }
     c.getContext('2d').drawImage(previews[id],0,0);
   }
   render();
 }
 renderer.domElement.addEventListener('webglcontextlost',e=>{
   e.preventDefault();lost=true;drag=tween=null;fallback(true);cards();
 });
 renderer.domElement.addEventListener('webglcontextrestored',()=>{
   lost=false;fallback(!active);cards();label();schedule();
 });
 return {
   select(id){
     active=designs[id]?id:null;angle=0;drag=tween=null;
     fallback(lost||!active);label();render();
   },
   cards
 };
}
