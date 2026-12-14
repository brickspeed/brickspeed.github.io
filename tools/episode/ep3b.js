/* X: Born to Rocket · Episode 3 "The Cover-Up" (path B): cutscene for a vertical Reel (1080x1920, 24 fps).
   Same contract as ep1.js (EP.init / EP.render(t) / EP.DUR), injected into the tester page by film.py. */
(function(){
var T=THREE,DUR=26,FREEZE=24.6;
var W=540,H=960,PI=Math.PI;
function cl(x){return x<0?0:x>1?1:x}
function sm(x){x=cl(x);return x*x*x*(x*(x*6-15)+10)}
function seg(t,a,b){return cl((t-a)/(b-a))}
function mix(a,b,k){return a+(b-a)*k}
function h1(n){var s=Math.sin(n*127.1+311.7)*43758.5453;return s-Math.floor(s)}
function vn(x){var i=Math.floor(x),f=x-i;f=f*f*(3-2*f);return mix(h1(i),h1(i+1),f)}
function rng(seed){var s=seed>>>0;return function(){s=(s*1664525+1013904223)>>>0;return s/4294967296}}

var R,S,CAM,X={},cars={},L={},FX={},glowTex,smokeTex,starTex;

function canvasTex(w,h,draw){var c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);var t=new T.CanvasTexture(c);t.encoding=T.sRGBEncoding;return t}
function std(col,o){o=o||{};return new T.MeshStandardMaterial({color:col,roughness:o.r!=null?o.r:.6,metalness:o.m||0,emissive:o.e||0,emissiveIntensity:o.ei!=null?o.ei:1,map:o.map||null})}
function box(par,sx,sy,sz,mat,x,y,z,o){var b=new T.Mesh(new T.BoxGeometry(sx,sy,sz),mat);b.position.set(x,y,z);o=o||{};b.castShadow=o.cast!==false;b.receiveShadow=true;par.add(b);return b}
function cyl(par,rt,rb,hh,mat,x,y,z,seg_){var b=new T.Mesh(new T.CylinderGeometry(rt,rb,hh,seg_||24),mat);b.position.set(x,y,z);b.castShadow=b.receiveShadow=true;par.add(b);return b}
function glow(par,col,size,x,y,z){var s=new T.Sprite(new T.SpriteMaterial({map:glowTex,color:col,transparent:true,blending:T.AdditiveBlending,depthWrite:false}));s.scale.set(size,size,1);s.position.set(x||0,y||0,z||0);par.add(s);return s}

/* black cartoon outlines: an inflated back-face shell around every car part (stands in for Freestyle) */
var OUTM=null;
function outline(g,th){
  if(!OUTM){OUTM=new T.MeshBasicMaterial({color:0x07080c,side:T.BackSide});OUTM.onBeforeCompile=function(s){s.uniforms.OT={value:th};s.vertexShader='uniform float OT;\n'+s.vertexShader.replace('#include <begin_vertex>','vec3 transformed = vec3(position) + normalize(normal) * OT;')}}
  var list=[];g.traverse(function(o){if(o.isMesh&&!o.userData.noOutline&&o.material&&!o.material.transparent)list.push(o)});
  list.forEach(function(o){var m=new T.Mesh(o.geometry,OUTM);m.userData.noOutline=true;m.castShadow=false;m.renderOrder=-1;o.add(m)})}

function buildTextures(){
  glowTex=canvasTex(128,128,function(c,w){var g=c.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.18,'rgba(255,255,255,.75)');g.addColorStop(.45,'rgba(255,255,255,.18)');g.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=g;c.fillRect(0,0,128,128)});
  smokeTex=canvasTex(128,128,function(c){var r=rng(7);for(var i=0;i<14;i++){var x=40+r()*48,y=40+r()*48,rad=18+r()*26,g=c.createRadialGradient(x,y,0,x,y,rad);g.addColorStop(0,'rgba(255,255,255,.55)');g.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=g;c.fillRect(0,0,128,128)}});
}

/* ---------------- the workshop ---------------- */
function buildRoom(){
  var wall=std(0x2c4777,{r:.9}),wood=std(0x8c4a26,{r:.75}),woodD=std(0x7a4325,{r:.8});
  /* workbench (top surface at y=0) */
  box(S,64,1.4,26,wood,0,-.7,0);box(S,64,.5,.6,woodD,0,-.25,13.05);
  /* back wall z=-12 with a window opening x -0.5..8.5, y 8..18 */
  var wx0=-.5,wx1=8.5,wy0=8,wy1=18,wz=-12.4;
  box(S,80,wy0,1,wall,0,wy0/2,wz);box(S,80,30,1,wall,0,wy1+15,wz);
  box(S,wx0+40,wy1-wy0,1,wall,(wx0-40)/2,(wy0+wy1)/2,wz);box(S,40-wx1,wy1-wy0,1,wall,(wx1+40)/2,(wy0+wy1)/2,wz);
  var fr=std(0xe9e1cf,{r:.6});var cx=(wx0+wx1)/2,cy=(wy0+wy1)/2;
  box(S,wx1-wx0+.8,.5,1.4,fr,cx,wy0,wz+.3);box(S,wx1-wx0+.8,.5,1.4,fr,cx,wy1,wz+.3);box(S,.5,wy1-wy0,1.4,fr,wx0,cy,wz+.3);box(S,.5,wy1-wy0,1.4,fr,wx1,cy,wz+.3);
  box(S,.3,wy1-wy0,.6,fr,cx,cy,wz+.2);box(S,wx1-wx0,.3,.6,fr,cx,cy,wz+.2);
  box(S,wx1-wx0+1.6,.35,2.2,fr,cx,wy0-.1,wz+1);   /* sill */
  /* left side wall, deep in shadow */
  box(S,1,40,40,wall,-24,10,4);
  /* night sky + moon behind the window */
  var sky=canvasTex(512,512,function(c,w,h){var g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#0b1640');g.addColorStop(.6,'#1d2f78');g.addColorStop(1,'#3a3f8f');c.fillStyle=g;c.fillRect(0,0,w,h);var r=rng(3);for(var i=0;i<220;i++){var s=r()*1.8+.3;c.fillStyle='rgba(255,255,255,'+(.35+r()*.65)+')';c.beginPath();c.arc(r()*w,r()*h*.85,s,0,7);c.fill()}
    c.fillStyle='#0a1030';c.beginPath();c.moveTo(0,h);for(var x=0;x<=w;x+=16)c.lineTo(x,h-60-40*Math.sin(x*.02)-25*Math.sin(x*.07));c.lineTo(w,h);c.fill()});
  var sp=new T.Mesh(new T.PlaneGeometry(46,30),new T.MeshBasicMaterial({map:sky}));sp.position.set(cx,cy+2,-30);S.add(sp);
  var moon=new T.Mesh(new T.CircleGeometry(1.9,40),new T.MeshBasicMaterial({color:0xf3f6ff}));moon.position.set(cx+2.2,cy+3.4,-29.8);S.add(moon);
  glow(S,0x9fbaff,10,cx+2.2,cy+3.4,-29.6).material.opacity=.8;
  /* moonbeam: a faint light shaft from the window down across the bench */
  var d=new T.Vector3(-10,-26,40).normalize(),Lb=34,P=[[wx0,wy0],[wx1,wy0],[wx1,wy1],[wx0,wy1]],pos=[];
  P.forEach(function(p){pos.push(p[0],p[1],wz+.6)});P.forEach(function(p){pos.push(p[0]+d.x*Lb,p[1]+d.y*Lb,wz+.6+d.z*Lb)});
  var gb=new T.BufferGeometry();gb.setAttribute('position',new T.Float32BufferAttribute(pos,3));gb.setIndex([0,1,5,0,5,4,1,2,6,1,6,5,2,3,7,2,7,6,3,0,4,3,4,7]);
  FX.beam=new T.Mesh(gb,new T.MeshBasicMaterial({color:0x5f86ff,transparent:true,opacity:.07,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide}));S.add(FX.beam);
  /* dust motes floating in the beam */
  FX.dust=[];var r=rng(11);for(var i=0;i<70;i++){var k=r(),u=r(),v=r(),base=new T.Vector3(mix(wx0,wx1,u),mix(wy0,wy1,v),wz+.6).addScaledVector(d,6+k*24);
    var s=glow(S,0xc9d8ff,.18+r()*.2,base.x,base.y,base.z);s.material.opacity=.5;s.userData={b:base,ph:r()*10,sp:.2+r()*.4};FX.dust.push(s)}
  /* pegboard with tools */
  var peg=canvasTex(256,192,function(c,w,h){c.fillStyle='#c98f4a';c.fillRect(0,0,w,h);c.fillStyle='rgba(60,30,10,.55)';for(var y=8;y<h;y+=16)for(var x=8;x<w;x+=16){c.beginPath();c.arc(x,y,2.4,0,7);c.fill()}});
  box(S,11,8,.3,std(0xffffff,{map:peg,r:.85}),-10,9.5,-11.7);
  var red=std(0xe23b2e,{r:.4}),steel=std(0xb8c2d0,{r:.3,m:.8}),yel=std(0xffc21a,{r:.4}),blu=std(0x2a74ff,{r:.4});
  box(S,.45,4.2,.3,steel,-13.4,9.6,-11.4);box(S,1.3,.9,.3,steel,-13.4,11.8,-11.4);                 /* wrench */
  box(S,.5,2,.5,red,-11.8,10.6,-11.3);box(S,.16,2.2,.16,steel,-11.8,8.6,-11.3);                    /* screwdriver */
  box(S,.5,2,.5,yel,-10.6,10.6,-11.3);box(S,.16,2.2,.16,steel,-10.6,8.6,-11.3);
  box(S,.5,2,.5,blu,-9.4,10.6,-11.3);box(S,.16,2.2,.16,steel,-9.4,8.6,-11.3);
  box(S,2.8,.6,.3,red,-7,11.6,-11.4);box(S,.5,3,.3,steel,-7.6,9.8,-11.4);box(S,.5,3,.3,steel,-6.4,9.8,-11.4); /* pliers */
  /* shelf with filament spools */
  box(S,12,.4,3,woodD,-10,15.6,-10.6);
  [[0xe8262a,-14],[0x18c9e6,-11.6],[0xffc21a,-9.2],[0x37c24a,-6.8]].forEach(function(s){var sp_=cyl(S,1.15,1.15,.9,std(s[0],{r:.45}),s[1],17,-10.6);sp_.rotation.x=PI/2;var hub=cyl(S,.45,.45,.95,std(0x202226),s[1],17,-10.6);hub.rotation.x=PI/2});
  /* bricks scattered on the bench */
  var bc=[0xe8262a,0xffc21a,0x2a74ff,0x37c24a,0xff6e14,0xf4f4f4];
  [[-9,1.5,.4],[-11.5,-2,1.1],[-7.2,-6,2.6],[9.4,1.2,.2],[11.8,-3.5,4],[8.2,-7.5,5],[-13,9,.7],[12.5,9.5,3],[-5.8,10.4,1.9],[6.3,10.6,0]].forEach(function(b,i){
    var gg=new T.Group(),m=std(bc[i%bc.length],{r:.35});box(gg,2,1.2,1,m,0,.6,0);for(var a=0;a<4;a++)for(var c2=0;c2<2;c2++){cyl(gg,.17,.17,.22,m,-.75+a*.5,1.31,-.25+c2*.5,14)}
    gg.position.set(b[0],0,b[1]);gg.rotation.y=b[2];S.add(gg)});
  /* desk lamp (off) at the back left and a toolbox on the right */
  var lampM=std(0x1fa2ff,{r:.35});cyl(S,1.3,1.5,.4,lampM,-8.5,.2,-8);var arm=box(S,.35,6,.35,lampM,-8.5,3.2,-8);arm.rotation.z=.25;
  var hd=cyl(S,.6,1.4,1.4,lampM,-9.6,6.2,-7.4);hd.rotation.z=-.9;
  box(S,6,3.4,3.4,std(0xd8262a,{r:.45}),13,1.7,-8.5);box(S,6.2,.5,3.6,std(0x9a1a1d),13,3.5,-8.5);box(S,2.4,.4,.5,steel,13,4,-8.5);
  /* ceiling bulb: dark until the power surge */
  X.bulb=new T.Mesh(new T.SphereGeometry(.7,20,14),new T.MeshStandardMaterial({color:0x332a20,emissive:0xffc070,emissiveIntensity:0}));X.bulb.position.set(-5,21,-1);S.add(X.bulb);
  box(S,.08,12,.08,std(0x111111),-5,27.6,-1,{cast:false});
}

/* ---------------- the 3D printer ---------------- */
function buildPrinter(){
  var P=new T.Group();P.position.set(0,0,-2);S.add(P);X.printer=P;
  var dark=std(0x26282e,{r:.5,m:.3}),orange=std(0xff5a1f,{r:.4}),alu=std(0x9aa3b0,{r:.35,m:.8});
  box(P,11.4,1.6,11.4,dark,0,.8,0);box(P,11.6,.25,.6,orange,0,1.55,5.55);
  X.plate=box(P,8.6,.3,8.6,std(0x2e3038,{r:.8,m:.1}),0,1.75,0);                 /* black textured build plate, top at y=1.9 */
  box(P,8.9,.22,8.9,std(0xd2a64c,{r:.4,m:.6}),0,1.68,0);
  [[-5.4,-5.4],[5.4,-5.4],[-5.4,5.4],[5.4,5.4]].forEach(function(c){box(P,.5,13,.5,dark,c[0],7.5,c[1])});
  box(P,11.3,.5,.5,dark,0,14,-5.4);box(P,11.3,.5,.5,dark,0,14,5.4);box(P,.5,.5,11.3,dark,-5.4,14,0);box(P,.5,.5,11.3,dark,5.4,14,0);
  box(P,11.3,.6,.6,orange,0,14.5,5.4);
  /* gantry (moves in z) with the toolhead (moves in x) */
  X.gantry=new T.Group();P.add(X.gantry);box(X.gantry,10.6,.45,.7,alu,0,0,0);
  X.head=new T.Group();X.gantry.add(X.head);box(X.head,1.7,2,1.5,dark,0,.2,.2);box(X.head,1.72,.4,1.52,orange,0,1,.2);
  var noz=new T.Mesh(new T.ConeGeometry(.28,.6,14),std(0xd4a65a,{r:.3,m:.9}));noz.rotation.x=PI;noz.position.set(0,-1.1,.2);X.head.add(noz);
  X.nozTip=new T.Mesh(new T.SphereGeometry(.12,10,8),new T.MeshBasicMaterial({color:0xffa040}));X.nozTip.position.set(0,-1.42,.2);X.head.add(X.nozTip);
  X.nozGlow=glow(X.head,0xff7a1a,2.4,0,-1.45,.2);
  L.noz=new T.PointLight(0xff7a2a,2.2,9,2);L.noz.position.set(0,-1.6,.2);X.head.add(L.noz);
  /* status screen on the front of the base */
  X.screen=new T.Mesh(new T.PlaneGeometry(2.2,.9),new T.MeshBasicMaterial({color:0x47c8ff}));X.screen.position.set(3.4,.85,5.72);P.add(X.screen);
  X.screenGlow=glow(P,0x47c8ff,2.6,3.4,.85,5.9);
  /* spool on the back */
  var sp=cyl(P,1.5,1.5,1,std(0xeef1f6,{r:.4}),3,15.6,-4.6);sp.rotation.x=PI/2;
  outline(P,.035);
}

/* ---------------- cars ---------------- */
var CH={x:{id:'x',name:'X',ab:'ROCKET',col:'#ff5a1f',body:0xeef1f6,set:'Legendary'},
        blaze:{id:'blaze',name:'BLAZE',ab:'TURBO',col:'#ff6e14',body:0xff6e14,set:'Base'},
        shifter:{id:'shifter',name:'SHIFTER',ab:'GEARS',col:'#ffb020',body:0xffb020,set:'Base'}};
function buildCar(id,headCol){
  var rig=new T.Group(),sq=new T.Group(),m=window.BSMakeCar(CH[id]);rig.add(sq);sq.add(m);S.add(rig);
  m.traverse(function(o){if(o.isMesh){o.castShadow=true;o.receiveShadow=true}});
  outline(m,.075);
  var c={rig:rig,sq:sq,m:m,heads:[]};
  /* the car's front is -z: headlights there */
  [-.85,.85].forEach(function(x){var disc=new T.Mesh(new T.CircleGeometry(.3,18),new T.MeshBasicMaterial({color:0x222630}));disc.position.set(x,.78,-2.52);disc.rotation.y=PI;disc.userData.noOutline=true;sq.add(disc);
    var g=glow(sq,headCol,3.2,x,.78,-2.7);var sl=new T.SpotLight(headCol,0,22,.55,.7,1.5);sl.position.set(x,.8,-2.4);var tg=new T.Object3D();tg.position.set(x*1.6,-.6,-12);sq.add(tg);sl.target=tg;sq.add(sl);
    c.heads.push({disc:disc,g:g,sl:sl})});
  return c}
function setHead(c,i,k){var hd=c.heads[i];k=Math.max(0,k);hd.disc.material.color.setRGB(mix(.13,1,k),mix(.15,.97,k),mix(.19,.85,k));hd.g.material.opacity=k;hd.g.scale.setScalar(3.2*(.6+.4*k));hd.sl.intensity=3.2*k}
function squash(c,s){var y=1+s,xz=1/Math.sqrt(Math.max(.2,y));c.sq.scale.set(xz,y,xz)}
function spinWheels(c,dist){(c.m.wheels||[]).forEach(function(w){var o=w.userData.spin||w;if(o.rotation)o.rotation.x=-dist/0.5})}

/* ---------------- effects ---------------- */
function buildFX(){
  /* sparks: thin streaks that fly, fall and bounce */
  FX.sp=[];var r=rng(21),geo=new T.BoxGeometry(.05,.05,.5);
  function burst(n,t0,ox,oy,oz,sp){for(var i=0;i<n;i++){var th=r()*PI*2,ph=r()*PI*.55,v=sp*(.5+r()*.8);
    var mm=new T.Mesh(geo,new T.MeshBasicMaterial({color:r()<.5?0xffe08a:0xffb347,transparent:true,blending:T.AdditiveBlending,depthWrite:false}));mm.visible=false;S.add(mm);
    var gl=glow(S,0xffa040,.6,0,0,0);gl.visible=false;
    FX.sp.push({m:mm,g:gl,t0:t0+r()*.12,life:.6+r()*.7,p:new T.Vector3(ox,oy,oz),v:new T.Vector3(Math.cos(th)*Math.sin(ph)*v,Math.cos(ph)*v*1.1,Math.sin(th)*Math.sin(ph)*v)})}}
  burst(26,7.85,0,3.5,-4.6,5);burst(40,16.62,-14,.35,8.5,9);burst(24,17.1,-14.6,.35,8.5,7);burst(16,17.55,-15.2,.35,8.5,5);
  /* electric arcs: jagged chains of thin boxes */
  FX.arcs=[];var am=new T.MeshBasicMaterial({color:0xaee4ff,transparent:true,blending:T.AdditiveBlending,depthWrite:false});
  [[[-5.4,14,3.4],[0,3.2,-2]],[[5.4,14,3.4],[0,3.2,-2]],[[-5.4,14,-7.4],[0,4.2,-2]],[[5.4,9,-7.4],[0,2.6,-2]],[[0,4.6,-2],[0,2.5,-2]]].forEach(function(e,ai){
    var segs=[];for(var i=0;i<14;i++){var b=new T.Mesh(new T.BoxGeometry(.07,.07,1),am);b.visible=false;S.add(b);segs.push(b)}
    FX.arcs.push({a:new T.Vector3().fromArray(e[0]),b:new T.Vector3().fromArray(e[1]),segs:segs,id:ai})});
  FX.surge=glow(S,0x9fdcff,30,0,4,-2);FX.surge.material.opacity=0;
  L.surge=new T.PointLight(0xbfe6ff,0,60,1.5);L.surge.position.set(0,6,1);S.add(L.surge);
  /* smoke (printer after the surge, X's failed rocket) */
  FX.smoke=[];var r2=rng(5);
  function puff(n,t0,o,dir,spread,size,life,col){for(var i=0;i<n;i++){var s=new T.Sprite(new T.SpriteMaterial({map:smokeTex,color:col,transparent:true,depthWrite:false}));s.visible=false;S.add(s);
    FX.smoke.push({s:s,t0:t0+r2()*.25*n/6,life:life*(.8+r2()*.4),o:o.clone(),v:dir.clone().add(new T.Vector3((r2()-.5)*spread,(r2()-.2)*spread,(r2()-.5)*spread)),sz:size*(.7+r2()*.6),rot:r2()*6})}}
  
  FX.puffAt=FX.smoke.length;
  FX.xPuff=[];  /* X's puff is placed relative to his exhaust each frame */
  for(var i=0;i<40;i++){var s=new T.Sprite(new T.SpriteMaterial({map:smokeTex,color:0xb7bcc8,transparent:true,depthWrite:false}));s.visible=false;S.add(s);FX.xPuff.push({s:s,d:i*.05,v:new T.Vector3((r2()-.5)*.8,.6+r2()*.9,1.4+r2()*1.2),sz:.9+r2()*.9,rot:r2()*6})}
  FX.dark=new T.Mesh(new T.PlaneGeometry(10,10),new T.MeshBasicMaterial({color:0x000000,transparent:true,opacity:0,depthTest:false,depthWrite:false}));FX.dark.position.z=-1.2;FX.dark.renderOrder=998;CAM.add(FX.dark);
  FX.flash=new T.Mesh(new T.PlaneGeometry(10,10),new T.MeshBasicMaterial({color:0xeaf6ff,transparent:true,opacity:0,depthTest:false,depthWrite:false}));FX.flash.position.z=-1.1;FX.flash.renderOrder=999;CAM.add(FX.flash);
}
/* ---------------- setup ---------------- */
function init(){
  window.requestAnimationFrame=function(){return 0};                 /* stop the game loop: we draw ourselves */
  document.body.innerHTML='';document.body.style.cssText='margin:0;background:#000;overflow:hidden';
  R=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});R.setPixelRatio(window.devicePixelRatio||1);R.setSize(W,H);
  R.domElement.style.cssText='position:fixed;left:0;top:0;width:'+W+'px;height:'+H+'px';document.body.appendChild(R.domElement);
  R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;R.outputEncoding=T.sRGBEncoding;R.toneMapping=T.ACESFilmicToneMapping;R.toneMappingExposure=.92;R.physicallyCorrectLights=false;
  S=new T.Scene();S.background=new T.Color(0x05070f);S.fog=new T.Fog(0x0a1230,40,95);
  CAM=new T.PerspectiveCamera(42,W/H,.1,200);S.add(CAM);
  buildTextures();buildRoom();buildPrinter();
  /* light rig: moonlight through the window (the key), a cool rim from behind, soft blue ambience */
  L.hemi=new T.HemisphereLight(0x2c4796,0x120a10,.42);S.add(L.hemi);
  L.moon=new T.DirectionalLight(0x6f98ff,1.45);L.moon.position.set(10,26,-40);L.moon.castShadow=true;L.moon.shadow.mapSize.set(2048,2048);
  var sc=L.moon.shadow.camera;sc.left=-26;sc.right=26;sc.top=26;sc.bottom=-26;sc.near=1;sc.far=110;L.moon.shadow.bias=-.0006;L.moon.shadow.radius=4;S.add(L.moon);
  L.rim=new T.DirectionalLight(0x6fd0ff,1.35);L.rim.position.set(-14,12,-20);S.add(L.rim);
  L.fill=new T.DirectionalLight(0x5060b8,.22);L.fill.position.set(6,8,30);S.add(L.fill);
  L.bulb=new T.PointLight(0xffc27a,0,70,1.6);L.bulb.position.set(-5,20,-1);S.add(L.bulb);
  cars.x=buildCar('x',0xfff4d6);cars.blaze=buildCar('blaze',0xfff1c4);cars.shifter=buildCar('shifter',0xfff1c4);
  /* X's rocket: glow, flame and spool-up light at the back */
  var xs=cars.x.sq;X.exh=new T.Object3D();X.exh.position.set(0,.95,2.65);xs.add(X.exh);
  X.flame=new T.Mesh(new T.ConeGeometry(.32,1.4,16,1,true),new T.MeshBasicMaterial({color:0xff5a12,transparent:true,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide}));X.flame.rotation.x=-PI/2;X.flame.position.z=.7;X.exh.add(X.flame);
  X.flameCore=new T.Mesh(new T.ConeGeometry(.16,.8,12,1,true),new T.MeshBasicMaterial({color:0xffc04a,transparent:true,blending:T.AdditiveBlending,depthWrite:false}));X.flameCore.rotation.x=-PI/2;X.flameCore.position.z=.4;X.exh.add(X.flameCore);
  X.exGlow=glow(X.exh,0xff7a20,2.8,0,0,.2);L.exh=new T.PointLight(0xff8a30,0,8,2);X.exh.add(L.exh);
  X.life=glow(S,0x8fd8ff,9,0,2.8,-2);
  buildFX();
  return {ok:true,wheels:(cars.x.m.wheels||[]).length}
}

/* ---------- X's booster (as printed in EP2), on any X instance ---------- */
function addBooster(c){
  var B={},g=new T.Group();g.position.set(0,1.35,2.35);c.sq.add(g);B.g=g;
  B.org=std(0xff5a1f,{r:.35,e:0xff4a10,ei:.35});var dk=std(0x2a2c33,{r:.4,m:.5}),gold=std(0xd8a24a,{r:.3,m:.8});
  var b=cyl(g,.92,.98,.9,B.org,0,0,.45,28);b.rotation.x=PI/2;
  var rim=cyl(g,1.02,1.02,.18,dk,0,0,.92,28);rim.rotation.x=PI/2;
  var bell=new T.Mesh(new T.CylinderGeometry(.55,.78,.42,28,1,true),gold);bell.rotation.x=-PI/2;bell.position.z=1.18;bell.material.side=T.DoubleSide;g.add(bell);B.bell=bell;
  [-1,1].forEach(function(sd){var f=box(g,.12,.62,.7,B.org,sd*1.06,.18,.45);f.rotation.z=sd*.5});box(g,.12,.7,.62,B.org,0,1.0,.4);
  outline(g,.04);
  B.exh=new T.Object3D();B.exh.position.set(0,0,1.45);g.add(B.exh);
  B.flame=new T.Mesh(new T.ConeGeometry(.42,1.6,18,1,true),new T.MeshBasicMaterial({color:0xff5a12,transparent:true,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide}));B.flame.rotation.x=PI/2;B.exh.add(B.flame);
  B.core=new T.Mesh(new T.ConeGeometry(.22,1,14,1,true),new T.MeshBasicMaterial({color:0xfff0a0,transparent:true,blending:T.AdditiveBlending,depthWrite:false}));B.core.rotation.x=PI/2;B.exh.add(B.core);
  B.glow=glow(B.exh,0xff7a20,3,0,0,.2);B.light=new T.PointLight(0xff8a30,0,16,2);B.light.position.z=.6;B.exh.add(B.light);
  B.heat=glow(g,0xff2a10,3.2,0,0,.5);B.heat.material.opacity=0;
  return B}
function setFlame(B,fl,heat,t){
  fl=Math.max(0,fl);B.flame.visible=B.core.visible=fl>.02;
  B.flame.scale.set(.5+.5*Math.min(1,fl),.25+fl,.5+.5*Math.min(1,fl));B.core.scale.set(1,.25+fl*.9,1);
  B.flame.position.z=.8*(.25+fl);B.core.position.z=.5*(.25+fl*.9);
  B.flame.material.opacity=B.core.material.opacity=Math.min(1,fl);
  B.glow.material.opacity=cl(fl*.6);B.glow.scale.setScalar(1.5+2*Math.min(fl,2));B.light.intensity=4*Math.min(fl,1.6);
  heat=heat||0;var fk=heat*(.8+.2*Math.sin((t||0)*40));
  B.org.emissive.setRGB(1,mix(.29,.05,heat),mix(.06,0,heat));B.org.emissiveIntensity=.35+1.6*fk;
  B.heat.material.opacity=.85*fk;B.heat.scale.setScalar(2.4+1.6*heat);
  B.flame.material.color.setRGB(1,mix(.35,.18,heat),mix(.07,.02,heat))}

/* ================= EPISODE 3: "The Cover-Up" (path B: hide the rocket) =================
   Same night, same workshop. X panics, backs into a big cardboard box so it covers his booster.
   Shifter circles for a closer look, X plays innocent, a booster hiccup burns a smoking hole in the box.
   Blaze and Shifter laugh it off and roll back to sleep. X sighs... then a red dot lands on the box:
   outside the window, Hunter saw everything (red lock-on eye + laser). FREEZE 24.6.
   All car models face -z; X's booster sits on his rear (+z). */
CH.hunter={id:'hunter',name:'HUNTER',ab:'LOCK ON',col:'#3cc864',body:0x2fa857,set:'Base'};
var E={},XB=-17.0,BOXX=-19.7,LANE=8.5;
SHOTS_B=[
 [0,1.5,   [-10.2,2.3,10.4],[-10.6,2.2,10.2], [-15.8,1.3,8.5],[-15.8,1.3,8.5]],
 [1.5,3.0, [-1.5,3.8,8.8],[-2.1,3.7,8.8],     [-14,1.2,8.5],[-14,1.2,8.5]],
 [3.0,4.4, [-8,12,22],[-8.6,11.6,21.4],       [-15,0,7],[-16,0,7]],
 [4.4,6.0, [-13.2,3.2,15],[-13.7,3.1,14.6],   [-18.6,1.5,8.5],[-18.6,1.5,8.5]],
 [6.0,7.6, [-17.6,3.7,8.5],[-17.1,3.6,8.5],   [-9.5,1.1,8.6],[-9.5,1.1,8.6]],
 [7.6,9.2, [-12,11.5,16],[-12.6,11.1,15.6],   [-17,0,9.5],[-17,0,9.5]],
 [9.2,10.8,[-11,2.1,10.2],[-11.3,2.0,10.0],   [-17,1.3,8.5],[-17,1.3,8.5]],
 [10.8,12.2,[-11.2,4.6,15.0],[-11.6,4.5,14.7],[-19.6,2.6,8.5],[-19.6,2.6,8.5]],
 [12.2,13.6,[-17.3,3.4,8.0],[-16.9,3.3,8.0],  [-9.6,1.1,8.8],[-9.6,1.1,8.8]],
 [13.6,15.2,[-11.2,1.8,7.0],[-11.5,1.8,7.2],  [-17,1.3,8.5],[-17,1.3,8.5]],
 [15.2,17.0,[-23,5,10],[-22.6,4.8,9.9],       [-6,1,7],[-3,1,7]],
 [17.0,18.6,[-11.4,2.6,11.4],[-11.8,2.5,11.2],[-17,1.2,8.5],[-17,1.2,8.5]],
 [18.6,20.2,[2.5,6.5,-3],[2.7,6.8,-3.6],      [4,10.4,-13],[4,10.4,-13]],
 [20.2,21.8,[6.0,11.6,-9.4],[5.8,11.6,-10.0], [4.4,10.2,-15],[4.4,10.2,-15]],
 [21.8,23.2,[-12.0,3.6,15.6],[-12.4,3.5,15.2],[-18.4,1.9,10.0],[-18.4,1.9,10.0]],
 [23.2,26,  [-22.8,6.0,16.2],[-22.4,5.8,15.7],[0,7,-9],[0,7,-9]]];
function shotB(t){for(var i=0;i<SHOTS_B.length;i++)if(t<SHOTS_B[i][1]||i===SHOTS_B.length-1)return SHOTS_B[i]}
var SHOTS_B;

function buildBox(){
  var g=new T.Group(),card=std(0xb98a55,{r:.85}),card2=std(0xa47744,{r:.9}),tape=std(0xd9c08a,{r:.5});
  var L=3.6,Wd=3.9,Hh=3.2;
  box(g,L,Hh,.12,card,0,Hh/2,-Wd/2);box(g,L,Hh,.12,card,0,Hh/2,Wd/2);           /* sides */
  box(g,.12,Hh,Wd,card2,-L/2,Hh/2,0);                                          /* back (toward the wall) */
  box(g,L,.12,Wd,card,0,Hh,0);box(g,.5,.02,Wd+.02,tape,0,Hh+.07,0);              /* lid + tape */
  var fl=box(g,.1,1.2,Wd,card2,L/2+.5,Hh-.55,0);fl.rotation.z=-.9;               /* a flap hanging open at the front */
  outline(g,.03);
  g.position.set(BOXX,0,LANE);S.add(g);E.box=g;
  /* burn hole on the back face + its glow */
  E.hole=new T.Mesh(new T.CircleGeometry(.6,24),new T.MeshBasicMaterial({color:0x1a0d06}));E.hole.rotation.x=-PI/2;E.hole.position.set(BOXX-.6,Hh+.08,LANE);E.hole.visible=false;S.add(E.hole);
  E.holeGlow=glow(S,0xff7a20,1.8,BOXX-.6,Hh+.25,LANE);E.holeGlow.material.opacity=0;
  /* red dot */
  E.dot=glow(S,0xff1a1a,.55,0,0,0);E.dot.material.opacity=0;
  /* the hiccup jet that bursts out of the burn hole */
  E.jet=new T.Mesh(new T.ConeGeometry(.5,1.6,16,1,true),new T.MeshBasicMaterial({color:0xff7a20,transparent:true,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide}));E.jet.position.set(BOXX-.6,3.2+.8,LANE);E.jet.visible=false;S.add(E.jet);
  E.jetG=glow(S,0xffa040,3.6,BOXX-.6,4.2,LANE);E.jetL=new T.PointLight(0xffa040,0,14,2);E.jetL.position.set(BOXX-.6,4.4,LANE);S.add(E.jetL);E.jetG.material.opacity=0;
}
function buildHunter(){
  var led=box(S,10,.6,4.4,std(0x3a3f4a,{r:.8}),4,8.3,-15.2);
  var hc=buildCar('hunter',0xfff1c4);hc.rig.position.set(4,8.6,-15.0);hc.rig.rotation.set(0,PI,0);hc.heads.forEach(function(h){h.sl.visible=false});E.hunter=hc;
  E.eye=glow(hc.sq,0xff2020,2.4,0,.9,-2.7);E.eye.material.opacity=0;
  E.hl=new T.PointLight(0xff2a2a,0,10,2);E.hl.position.set(4,10.6,-12.8);S.add(E.hl);
  E.laser=new T.Mesh(new T.CylinderGeometry(.035,.035,1,6,1,true),new T.MeshBasicMaterial({color:0xff2a2a,transparent:true,opacity:0,blending:T.AdditiveBlending,depthWrite:false}));S.add(E.laser);
}
function buildSmoke(){E.puffs=[];var r=rng(77);for(var i=0;i<60;i++){var s=new T.Sprite(new T.SpriteMaterial({map:smokeTex,color:0x9aa0ac,transparent:true,depthWrite:false}));s.visible=false;S.add(s);E.puffs.push({s:s,t0:10.95+r()*2.2,v:new T.Vector3(-.4-r()*.6,.5+r()*.9,(r()-.5)*.8),sz:.8+r()*1.0})}}

function initB(){
  var info=init0();
  [X.flame,X.flameCore,X.exGlow].forEach(function(o){if(o)o.visible=false});if(X.life)X.life.visible=false;
  E.B=addBooster(cars.x);
  S.children.forEach(function(g){if(!g.isGroup)return;var p=g.position;if(Math.abs(p.x+13)<.1&&Math.abs(p.z-9)<.1)p.set(-13,0,-3);if(Math.abs(p.x+5.8)<.1&&Math.abs(p.z-10.4)<.1)p.set(-6.5,0,16);if(Math.abs(p.x-6.3)<.1&&Math.abs(p.z-10.6)<.1)p.set(1.5,0,17)});
  buildBox();buildHunter();buildSmoke();
  return info}

/* ---------- motion ---------- */
function xB(t){var o={x:-15.8,s:0,ay:0,r:0,lift:0,hl:1,fl:0};
  /* panic shiver + glance back at the booster */
  if(t<1.5){o.r=.03*Math.sin(t*55)*sm(seg(t,.1,.3));o.s=-.05*sm(seg(t,0,.3))}
  o.ay+=-.45*sm(seg(t,1.6,2.0))*(1-sm(seg(t,2.5,2.9)));
  /* reverse into the box */
  var k=sm(seg(t,3.0,4.3));o.x=mix(-15.8,XB,k);o.s+=-.05*Math.sin(PI*seg(t,3.0,4.3));
  if(t>4.3&&t<4.7)o.s+=-.1*Math.sin(PI*seg(t,4.3,4.7));
  /* follows Shifter with his eyes while he circles */
  o.ay+=.35*sm(seg(t,7.7,8.3))*(1-sm(seg(t,9.0,9.4)));
  /* act normal: little bops + blinking */
  if(t>9.3&&t<10.8){var b=Math.abs(Math.sin((t-9.3)*PI*2.6));o.lift+=.12*b;o.s+=.04*b;o.hl=((t*5)|0)%2?1:.25}
  /* hiccup! */
  if(t>10.85&&t<11.2){o.fl=Math.sin(PI*seg(t,10.85,11.2))*1.0;o.s+=.12*Math.sin(PI*seg(t,10.85,11.2));o.lift+=.25*Math.sin(PI*seg(t,10.85,11.2))}
  /* nervous grin */
  if(t>13.6&&t<15.2){o.r+=.02*Math.sin(t*60);o.s+=.03}
  /* relief: deflate and back up */
  if(t>17.1&&t<18.6){o.s+=-.14*Math.sin(PI*seg(t,17.1,18.6))}
  /* freeze in fear when the dot appears */
  if(t>21.9){o.r+=.025*Math.sin(t*70)*sm(seg(t,21.9,22.2));o.hl=t>22.0&&t<22.4?(((t*14)|0)%2?1:.2):1}
  return o}
function rivalB(i,t){/* i 0 = Blaze, 1 = Shifter */
  var a=i?[-7.1,10.2]:[-8.6,6.7],face=i?1.37:1.82,c=i?[-9.2,10.6]:[-9.8,7.3],x,z,yaw,dist=0,ss=0,pp=0,hd=1;
  var ck=sm(seg(t,1.5,4.2));x=mix(a[0],c[0],ck);z=mix(a[1],c[1],ck);yaw=face;dist=ck*3;
  /* suspicious lean in */
  if(t>6.0&&t<7.6){pp=.05*sm(seg(t,6.0,6.4));hd=.45}
  /* Shifter circles for a closer look */
  if(i===1&&t>7.6&&t<10.4){var k=seg(t,7.6,10.4),ang=mix(.15,2.6,sm(Math.min(1,k*1.6)))*(k<.62?1:mix(1,0,sm((k-.62)/.38)));
    var cx=-16.4,cz=8.5,rr=6.4,px=cx+rr*Math.cos(ang),pz=cz+rr*Math.sin(ang);x=mix(c[0],px,sm(Math.min(1,k*4)));z=mix(c[1],pz,sm(Math.min(1,k*4)));
    if(k>.85){x=mix(x,c[0],sm((k-.85)/.15));z=mix(z,c[1],sm((k-.85)/.15))}
    yaw=Math.atan2(-(cx-x),-(cz-z));dist=3+k*14}
  /* stare after the hiccup */
  if(t>12.2&&t<13.6){hd=1;pp=-.03}
  /* laugh, then roll back to sleep */
  if(t>14.0&&t<15.6){var lb=Math.abs(Math.sin((t-14)*PI*5.4+i));ss=.12*lb;pp=-.04*lb}
  var home=i?[12.6,6.4]:[8,6],gk=sm(seg(t,15.4+i*.2,17.4+i*.2));
  if(t>15.4){var turn=sm(seg(t,15.4+i*.2,15.9+i*.2));yaw=mix(yaw,-PI/2,turn);x=mix(x,home[0],gk);z=mix(z,home[1],gk);dist+=gk*22;if(gk>.98)yaw=mix(-PI/2,.25,sm(seg(t,17.4,18.0)))}
  if(t>17.6)hd=Math.max(0,1-seg(t,18.0,18.6));
  return {x:x,z:z,yaw:yaw,dist:dist,s:ss,p:pp,hd:hd}}

function renderB(tr){
  var t=Math.min(tr,FREEZE),frozen=tr>=FREEZE,cx=cars.x,o=xB(t);
  cx.rig.position.set(o.x,0,LANE);cx.rig.rotation.set(0,-PI/2,0);squash(cx,o.s);cx.sq.position.y=o.lift;cx.sq.rotation.set(0,o.ay,o.r);spinWheels(cx,o.x);
  setHead(cx,0,o.hl);setHead(cx,1,o.hl);cx.heads.forEach(function(h){h.g.visible=false;h.disc.visible=false});
  setFlame(E.B,o.fl,0,t);
  [cars.blaze,cars.shifter].forEach(function(c,i){var r=rivalB(i,t);c.rig.position.set(r.x,0,r.z);c.rig.rotation.set(0,r.yaw,0);squash(c,r.s);c.sq.position.y=0;c.sq.rotation.set(r.p,0,0);spinWheels(c,r.dist);
    setHead(c,0,r.hd);setHead(c,1,r.hd);c.heads.forEach(function(h){h.g.visible=false;h.disc.visible=false})});
  /* box: the burn hole + smoke */
  var jk=t>10.9&&t<11.35?Math.sin(PI*seg(t,10.9,11.35)):0;E.jet.visible=jk>.02;E.jet.scale.set(1,.4+jk,1);E.jet.position.y=3.2+.8*(.4+jk);E.jet.material.opacity=jk;E.jetG.material.opacity=jk*.9;E.jetL.intensity=5*jk;
  E.hole.visible=t>10.95;E.holeGlow.material.opacity=t>10.95?(.9*Math.exp(-(t-10.95)*1.2)+.15)*(.8+.2*Math.sin(t*20)):0;
  E.puffs.forEach(function(p){var a=t-p.t0,on=a>0&&a<2.6;p.s.visible=on;if(!on)return;var kk=a/2.6;
    p.s.position.set(BOXX-.6+p.v.x*a*.4,3.4+p.v.y*a*1.4,LANE+p.v.z*a);p.s.scale.setScalar(p.sz*(.5+kk*2.4));p.s.material.opacity=.6*(1-kk)*cl(a*6)});
  /* Hunter: eye wakes up 18.9, lock-on dot 21.0 onward */
  var hc=E.hunter;squash(hc,0);hc.sq.position.y=0;setHead(hc,0,0);setHead(hc,1,0);
  var eye=t>18.9?sm(seg(t,18.9,19.4)):0;E.eye.material.opacity=eye*(.8+.2*Math.sin(t*18));E.hl.intensity=1.8*eye;
  var lz=t>20.9?sm(seg(t,20.9,21.3)):0,tgt=new T.Vector3(BOXX+.6,1.9,LANE+1.95);
  var hp=hc.sq.localToWorld(new T.Vector3(0,.9,-2.8));
  if(lz>0){var d=tgt.clone().sub(hp),Ld=d.length();E.laser.position.copy(hp).addScaledVector(d,.5);E.laser.scale.set(1,Ld,1);E.laser.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d.normalize());E.laser.material.opacity=.5*lz*(.75+.25*Math.sin(t*31))}
  else E.laser.material.opacity=0;
  E.dot.position.copy(tgt).add(new T.Vector3(.02*Math.sin(t*9),.02*Math.cos(t*7),.03));E.dot.material.opacity=lz*(.85+.15*Math.sin(t*25));E.dot.scale.setScalar(1.5+.3*Math.sin(t*12));
  /* camera */
  var sh=shotB(Math.min(tr,DUR-.001)),k=sm(seg(t,sh[0],Math.min(sh[1],FREEZE+.001)));
  var pc=new T.Vector3().fromArray(sh[2]).lerp(new T.Vector3().fromArray(sh[3]),k),lc=new T.Vector3().fromArray(sh[4]).lerp(new T.Vector3().fromArray(sh[5]),k);
  var shake=(t>10.85&&t<11.3?.08:0)+(t>0&&t<1.2?.03:0);if(frozen)shake=0;
  CAM.position.copy(pc).add(new T.Vector3((vn(t*23)-.5)*shake,(vn(t*27+9)-.5)*shake,0));CAM.lookAt(lc);CAM.fov=42;CAM.updateProjectionMatrix();
  /* workshop FX */
  FX.flash.material.opacity=0;FX.surge.material.opacity=0;L.surge.intensity=0;
  X.screen.material.color.setRGB(0,0,0);X.screenGlow.material.opacity=0;X.nozGlow.material.opacity=0;L.noz.intensity=0;X.bulb.material.emissiveIntensity=0;L.bulb.intensity=0;
  X.gantry.position.set(0,10.5,-4.6);X.head.position.x=3.6;
  FX.dust.forEach(function(d){var u=d.userData;d.position.set(u.b.x+Math.sin(t*u.sp+u.ph)*.6,u.b.y+Math.sin(t*u.sp*.7+u.ph*2)*.5,u.b.z+Math.cos(t*u.sp*.8+u.ph)*.5);d.material.opacity=.35+.25*Math.sin(t*1.3+u.ph)});
  FX.beam.material.opacity=.07+.015*Math.sin(t*.8);
  FX.dark.material.opacity=frozen?.3*sm(seg(tr,FREEZE,FREEZE+.25)):0;
  R.render(S,CAM)}
var init0=init;
window.EP={DUR:DUR,init:initB,render:renderB};
})();
