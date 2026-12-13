/* X: Born to Rocket · Episode 2 "Secret Training" (path A): cutscene for a vertical Reel (1080x1920, 24 fps, 26 s).
   Same contract as ep1.js (EP.init / EP.render(t) / EP.DUR), injected into the tester page by film.py. */
(function(){
var T=THREE,DUR=26,FREEZE=24.0;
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

/* ================= EPISODE 2: "Secret Training" (path A) =================
   Night. Blaze and Shifter sleep. X wakes, the printer prints him a booster, he trains in secret:
   cough, jolt, FULL ROCKET, spin-stop. The noise wakes the rivals; they roll up to him. Freeze. */
/* each shot: [t0, t1, camFrom, camTo, lookFrom, lookTo, follow]  follow: positions are offsets from X */
var SHOTS=[
 [0,1.6,   [18,9.5,25],[17,9,23.5],      [4,2,2],[4,2,2]],
 [1.6,3.2, [1.8,3.9,6.5],[1.4,3.7,5.8],  [0,2.8,-2],[0,2.8,-2]],
 [3.2,4.8, [-3.6,5.6,-8.5],[-3.3,5.4,-7.8],[9,1.2,6],[9,1.2,6]],
 [4.8,6.4, [8,7.5,10],[7,7,9],           [0,4,-2.6],[0,4,-3.2]],
 [6.4,8.0, [5.5,4.8,-2.2],[5,4.6,-2.6],[0,3.0,-4.4],[0,3.0,-4.5]],
 [8.0,9.6, [5.5,4.5,-10.5],[4.8,4.2,-9.8],[0,2.8,-4],[0,2.8,-4]],
 [9.6,11.0,[6,5.5,22],[5,5,21],          [0,2,4],[0,2,5]],
 [11.0,12.4,[-7,2.4,13.5],[-6.6,2.3,13], [0,1.3,8.5],[0,1.3,8.5]],
 [12.4,13.8,[7.8,3.1,12.4],[7.2,3,11.8],   [-4,1.2,8.5],[-4,1.2,8.5]],
 [13.8,15.4,[-9,1.9,12.5],[-8.4,1.8,12],[-2.5,1.2,8.5],[-2.5,1.2,8.5]],
 [15.4,17.0,[5.5,3.2,21],[5.5,3.2,21],[1.8,1.0,0],[1.2,1.0,0],1],
 [17.0,18.4,[-21,3.2,14],[-20.6,3,13.5], [-14.8,1.2,8.5],[-14.8,1.2,8.5]],
 [18.4,19.8,[-9.5,3,13.5],[-10,2.9,13.2],[-15,1.4,8.5],[-15,1.4,8.5]],
 [19.8,21.0,[3,3.6,12.8],[3.4,3.5,12.3], [10,1,6],[10,1,6]],
 [21.0,22.4,[-9.6,2.5,9.2],[-9.9,2.4,9.2],[-15.2,1.4,8.5],[-15.2,1.4,8.5]],
 [22.4,26, [-21.5,5.6,9.6],[-20.9,5.3,9.5],[-8,1.3,8],[-8.4,1.3,8]]];
var LANE=8.5;
function shotAt(t){for(var i=0;i<SHOTS.length;i++)if(t<SHOTS[i][1]||i===SHOTS.length-1)return SHOTS[i]}

/* X's motion: position, heading (rig yaw), squash, pitch, roll, lift, flame level, spool glow, wheel distance */
function xState(t){
  var o={x:0,y:1.9,z:-2,yaw:PI,ay:0,s:0,p:0,r:0,lift:0,fl:0,big:0,spool:0,dist:0};
  if(t<9.6){
    o.ay=.42*sm(seg(t,2.5,2.8))*(1-sm(seg(t,2.9,3.2)))-.3*sm(seg(t,2.9,3.1))*(1-sm(seg(t,3.15,3.3)))+.62*sm(seg(t,3.3,3.7))*(1-sm(seg(t,4.5,4.9)));
    o.s=-.06*sm(seg(t,4.9,5.3))*(1-sm(seg(t,7.9,8.1)));          /* holds still while printed */
    var pop=t>8.05&&t<8.6?Math.sin(PI*seg(t,8.05,8.6)):0;o.s+=.22*pop;o.lift+=.35*pop;
    if(t>8.6&&t<9.6){var w=Math.sin((t-8.6)*2*PI*3)*sm(seg(t,8.6,8.8))*(1-seg(t,9.2,9.6));o.r=.09*w;o.ay+=.1*w}
  }else if(t<11.0){
    var k=seg(t,10.0,10.8),e=sm(k);
    o.x=0;o.z=mix(-2,LANE,e);o.y=mix(1.9,0,e)+Math.sin(PI*k)*3.2;o.p=-.25*Math.sin(PI*k);
    if(t<10.0)o.s=-.14*sm(seg(t,9.65,10.0));
    if(t>10.8&&t<11.0)o.s=-.18*Math.sin(PI*seg(t,10.8,11.0));
    if(t>10.8)o.yaw=mix(PI,PI/2,sm(seg(t,10.8,11.0)));
    o.dist=Math.abs(o.z+2);
  }else{
    o.z=LANE;o.y=0;o.yaw=PI/2;
    /* test 1: cough */
    var c1=t>11.6&&t<11.85?Math.sin(PI*seg(t,11.6,11.85)):0;o.fl=.35*c1*(h1(Math.floor(t*40))>.4?1:.3);o.s+=.08*c1;
    o.s-=.08*sm(seg(t,11.2,11.55))*(1-sm(seg(t,11.55,11.65)));
    /* test 2: medium burn, jolts forward */
    var b2=t>12.7&&t<13.3?1:0;o.fl+=b2*(.7+.3*h1(Math.floor(t*48)));var x2=-2.5*sm(seg(t,12.7,13.5));
    o.p+=-.05*b2;o.s+=b2*.06;
    /* brace + spool */
    var br=sm(seg(t,13.9,15.4));o.s-=.16*br;o.spool=br*(.6+.4*Math.sin(t*30));o.r+=.02*Math.sin(t*60)*br;
    /* FULL ROCKET */
    var bl=t>=15.45&&t<16.62?1:0,ka=seg(t,15.45,16.62);
    var x3=t<15.45?0:-11.5*(t<16.62?ka*ka*.55+ka*.45:1);
    o.big=bl*(.85+.15*h1(Math.floor(t*50)));if(t>=15.45&&t<15.55)o.big*=1.6;
    if(bl){o.s=.1;o.p=-.07;o.spool=0}
    /* brake, slide and spin */
    var ks=seg(t,16.62,17.8),es=1-(1-ks)*(1-ks);var xs=t>16.62?-1.2*es:0;
    if(t>16.62){o.yaw=PI/2+3*PI*es;o.p=.06*Math.sin(PI*ks);o.r=-.12*Math.sin(PI*ks)}
    if(t>17.8&&t<18.2){o.s+=-.12*Math.sin(PI*seg(t,17.8,18.2));o.r+=.05*Math.sin((t-17.8)*30)*(1-seg(t,17.8,18.2))}
    o.x=x2+x3+xs;
    /* celebrate: three happy hops */
    var ce=t>18.45&&t<19.75?seg(t,18.45,19.75):-1;if(ce>=0){var hp=Math.abs(Math.sin(ce*3*PI));o.lift+=hp*.9;o.s+=(hp>.5?.12:-.1);o.ay+=.12*Math.sin(ce*6*PI)}
    /* hears them: freeze, shiver, back off */
    if(t>21.2){o.s-=.06*sm(seg(t,21.2,21.5));o.r+=.025*Math.sin(t*70)*sm(seg(t,21.3,21.6))}
    o.x-=.8*sm(seg(t,22.9,23.6));
    o.dist=Math.abs(o.x);
  }
  return o}

var X2={};
function buildBooster(){
  var sq=cars.x.sq,g=new T.Group();g.position.set(0,1.35,2.35);sq.add(g);X2.boost=g;
  var org=std(0xff5a1f,{r:.35,e:0xff4a10,ei:.35}),dk=std(0x2a2c33,{r:.4,m:.5}),gold=std(0xd8a24a,{r:.3,m:.8});
  var b=cyl(g,.92,.98,.9,org,0,0,.45,28);b.rotation.x=PI/2;
  var rim=cyl(g,1.02,1.02,.18,dk,0,0,.92,28);rim.rotation.x=PI/2;
  var bell=new T.Mesh(new T.CylinderGeometry(.55,.78,.42,28,1,true),gold);bell.rotation.x=-PI/2;bell.position.z=1.18;bell.material.side=T.DoubleSide;g.add(bell);
  [-1,1].forEach(function(sd){var f=box(g,.12,.62,.7,org,sd*1.06,.18,.45);f.rotation.z=sd*.5});
  var tf=box(g,.12,.7,.62,org,0,1.0,.4);
  outline(g,.04);
  X2.exh=new T.Object3D();X2.exh.position.set(0,0,1.45);g.add(X2.exh);
  X2.flame=new T.Mesh(new T.ConeGeometry(.42,1.6,18,1,true),new T.MeshBasicMaterial({color:0xff5a12,transparent:true,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide}));X2.flame.rotation.x=PI/2;X2.flame.position.z=.8;X2.exh.add(X2.flame);
  X2.core=new T.Mesh(new T.ConeGeometry(.22,1,14,1,true),new T.MeshBasicMaterial({color:0xfff0a0,transparent:true,blending:T.AdditiveBlending,depthWrite:false}));X2.core.rotation.x=PI/2;X2.core.position.z=.5;X2.exh.add(X2.core);
  X2.glow=glow(X2.exh,0xff7a20,3,0,0,.2);L.x2=new T.PointLight(0xff8a30,0,14,2);L.x2.position.z=.6;X2.exh.add(L.x2);
  X2.sheen=glow(g,0xfff0c0,2.2,0,.5,.4);   /* "new part" sparkle */
}
function buildTrail(){
  X2.trail=[];var r=rng(41);
  for(var i=0;i<46;i++){var s=new T.Sprite(new T.SpriteMaterial({map:smokeTex,color:0xc9ced8,transparent:true,depthWrite:false}));s.visible=false;S.add(s);
    X2.trail.push({s:s,u:r(),jx:(r()-.5)*.8,jy:r()*.8,jz:(r()-.5)*.9,sz:.9+r()*1.2,rot:r()*6})}
  X2.fire=[];for(var j=0;j<26;j++){var g=glow(S,j%2?0xff8a2a:0xffc04a,1,0,0,0);g.visible=false;X2.fire.push({g:g,u:r(),jy:(r()-.5)*.3,jz:(r()-.5)*.4})}
  X2.cough=[];for(var k=0;k<10;k++){var c=new T.Sprite(new T.SpriteMaterial({map:smokeTex,color:0x9aa0ac,transparent:true,depthWrite:false}));c.visible=false;S.add(c);X2.cough.push({s:c,t0:(k<4?11.62:12.72)+r()*.15,v:new T.Vector3(.8+r()*1.2,.4+r()*.8,(r()-.5)*.8),sz:.7+r()*.7})}
  X2.zz=[];  /* sleeping breath glow on the rivals' grilles */
}
function xPosAt(t){var o=xState(t);return new T.Vector3(o.x,o.y+o.lift,o.z)}

function init2(){
  var info=init0();
  /* the EP1-only effects stay hidden */
  if(X.life)X.life.visible=false;
  buildBooster();buildTrail();
  /* clear the two bricks that sit in X's test lane */
  S.children.forEach(function(g){if(!g.isGroup)return;var p=g.position;if(Math.abs(p.x+13)<.1&&Math.abs(p.z-9)<.1)p.set(-13,0,-3);if(Math.abs(p.x+5.8)<.1&&Math.abs(p.z-10.4)<.1)p.set(-19,0,-6);if(Math.abs(p.x-6.3)<.1&&Math.abs(p.z-10.6)<.1)p.set(1.5,0,17)});
  /* a soft warm work light from the printer while it prints */
  L.print=new T.PointLight(0xffb070,0,16,2);L.print.position.set(2.5,5,-5);S.add(L.print);
  return info}

function render2(tr){
  var t=Math.min(tr,FREEZE),frozen=tr>=FREEZE;
  var o=xState(t),cx=cars.x;
  /* camera: hard cuts between shots, slow drift inside each */
  var sh=shotAt(Math.min(tr,DUR-.001)),k=sm(seg(Math.min(tr,FREEZE),sh[0],Math.min(sh[1],FREEZE+.001))),pc,lc;
  pc=new T.Vector3().fromArray(sh[2]).lerp(new T.Vector3().fromArray(sh[3]),k);lc=new T.Vector3().fromArray(sh[4]).lerp(new T.Vector3().fromArray(sh[5]),k);
  if(sh[6]){var xp=xPosAt(t);pc.x+=xp.x*.6;lc.add(xp)}
  var shake=0;if(t>13.9&&t<15.4)shake=.05*sm(seg(t,13.9,15.4));if(t>15.45&&t<16.62)shake=.16;if(t>15.45&&t<15.8)shake+=.3*Math.exp(-(t-15.45)*8);if(t>16.62&&t<17.8)shake=.06;
  if(frozen)shake=0;
  CAM.position.copy(pc).add(new T.Vector3((vn(t*23)-.5)*shake,(vn(t*27+9)-.5)*shake,0));CAM.lookAt(lc);CAM.rotation.z+=(vn(t*21+2)-.5)*shake*.08;
  CAM.fov=42;if(sh[0]===15.4)CAM.fov=42+6*o.big;CAM.updateProjectionMatrix();
  /* printer: parked and dark, revives 4.8-8.0 to print the booster */
  var pon=t>4.8&&t<8.3?sm(seg(t,4.8,5.2))*(1-sm(seg(t,8.0,8.3))):0,noz=t>5.6&&t<7.95?1:0;
  X.screen.material.color.setRGB(.28*pon,.78*pon,pon);X.screenGlow.material.opacity=pon*.7;
  X.nozGlow.material.opacity=noz*(.85+.15*Math.sin(t*9));L.noz.intensity=2.4*noz;X.nozTip.material.color.setHex(noz?0xffa040:0x3a2a20);
  var mv=sm(seg(t,4.9,5.7))*(1-sm(seg(t,8.0,8.8))),pk=seg(t,6.4,7.9);
  X.gantry.position.set(0,mix(10.5,4.65+.5*pk,mv),mix(-4.6,-2.5,mv));X.head.position.x=mix(3.6,(t>6.4&&t<7.9?.5*Math.sin(t*13):0),mv);
  X.bulb.material.emissiveIntensity=0;L.bulb.intensity=0;L.print.intensity=2.2*pon;
  /* booster grows layer by layer */
  var gk=seg(t,6.4,7.9);X2.boost.visible=t>6.4;X2.boost.scale.set(1,1,Math.max(.02,gk));
  X2.sheen.material.opacity=t>7.85&&t<9.2?Math.sin(PI*seg(t,7.85,9.2))*.9:0;X2.sheen.position.x=mix(-.6,.6,seg(t,7.9,9.0));
  /* FX: sparks (booster finish + skid), dust, beam */
  FX.flash.material.opacity=0;FX.surge.material.opacity=0;L.surge.intensity=t>15.45&&t<15.7?Math.exp(-(t-15.45)*10)*6:0;
  FX.sp.forEach(function(s){var a=t-s.t0;var on=a>0&&a<s.life;s.m.visible=s.g.visible=on;if(!on)return;
    var p=s.p.clone(),v=s.v.clone(),dt=1/120;for(var x=0;x<a;x+=dt){v.y-=26*dt;p.addScaledVector(v,dt);var floor=(Math.abs(p.x)<4.3&&Math.abs(p.z+2)<4.3)?1.9:0;if(p.y<floor){p.y=floor;v.y*=-.35;v.x*=.6;v.z*=.6}}
    s.m.position.copy(p);s.m.lookAt(p.clone().add(v));s.m.scale.set(1,1,cl(v.length()/10)*1.4+.2);var kk=1-a/s.life;s.m.material.opacity=kk;s.g.position.copy(p);s.g.material.opacity=kk*.7});
  FX.dust.forEach(function(d){var u=d.userData;d.position.set(u.b.x+Math.sin(t*u.sp+u.ph)*.6,u.b.y+Math.sin(t*u.sp*.7+u.ph*2)*.5,u.b.z+Math.cos(t*u.sp*.8+u.ph)*.5);d.material.opacity=.35+.25*Math.sin(t*1.3+u.ph)});
  FX.beam.material.opacity=.07+.015*Math.sin(t*.8);
  /* ---- X ---- */
  cx.rig.position.set(o.x,o.y,o.z);cx.rig.rotation.set(0,o.yaw,0);
  squash(cx,o.s);cx.sq.position.y=Math.max(-.05,o.lift);cx.sq.rotation.set(o.p,o.ay,o.r);spinWheels(cx,o.dist*1.0);
  var hl=t<1.9?0:t<2.0?1:t<2.1?0:sm(seg(t,2.1,2.3)),hr=t<2.2?0:t<2.28?1:t<2.36?0:sm(seg(t,2.36,2.55));
  var happy=t>18.45&&t<19.75&&h1(Math.floor(t*8))>.7?.3:1,scared=t>21.3&&t<24&&h1(Math.floor(t*12))>.8?.4:1;
  setHead(cx,0,hl*happy*scared);setHead(cx,1,hr*happy*scared);
  var fl=Math.max(o.fl,o.big*2.6);
  X2.flame.visible=X2.core.visible=fl>.02;X2.flame.scale.set(.5+.5*Math.min(1,fl),.25+fl,.5+.5*Math.min(1,fl));X2.core.scale.set(1,.25+fl*.9,1);
  X2.flame.position.z=.8*(.25+fl);X2.core.position.z=.5*(.25+fl*.9);
  X2.flame.material.opacity=Math.min(1,fl);X2.core.material.opacity=Math.min(1,fl);
  X2.glow.material.opacity=cl(o.spool*.9+fl*.6);X2.glow.scale.setScalar(1.5+2*(o.spool+Math.min(fl,2)));L.x2.intensity=4*(o.spool*.5+Math.min(fl,1.6));
  /* smoke: coughs + the rocket trail along the lane */
  cx.sq.updateMatrixWorld(true);var eo=new T.Vector3();X2.exh.getWorldPosition(eo);
  X2.cough.forEach(function(c){var a=t-c.t0,on=a>0&&a<1.8;c.s.visible=on;if(!on)return;var kk=a/1.8,dr=1-Math.exp(-a*2.4);
    c.s.position.set(eo.x+c.v.x*dr*1.6,eo.y+c.v.y*dr*1.2,eo.z+c.v.z*dr);c.s.scale.setScalar(c.sz*(.5+kk*2));c.s.material.opacity=.8*(1-kk)*cl(a*10)});
  X2.trail.forEach(function(p){var tb=15.45+p.u*1.17,a=t-tb,on=a>0&&a<2.6;p.s.visible=on;if(!on)return;var src=xPosAt(tb),kk=a/2.6;
    p.s.position.set(src.x+2.9+p.jx+a*.4,1.0+p.jy+a*.5,LANE+p.jz);p.s.scale.setScalar(p.sz*(.6+kk*2.4));p.s.material.opacity=.7*(1-kk)*cl(a*6);p.s.material.rotation=p.rot+a*.5});
  X2.fire.forEach(function(f){var tb=15.45+f.u*1.17,a=t-tb,on=a>0&&a<.35;f.g.visible=on;if(!on)return;var src=xPosAt(tb);f.g.position.set(src.x+3+a*2,1.0+f.jy,LANE+f.jz);f.g.scale.setScalar(1.6*(1-a/.35)+.3);f.g.material.opacity=.9*(1-a/.35)});
  /* ---- Blaze and Shifter: asleep, wake up, roll over to X ---- */
  [['blaze',[8,6],[-8.6,6.7],1.82,20.0,0],['shifter',[12.6,6.4],[-7.1,10.2],1.37,20.45,.4]].forEach(function(e){var cc=cars[e[0]],a=e[1],b=e[2],face=e[3],wk=e[4],ph=e[5];
    var mk=sm(seg(t,21.0+ph*.3,23.1+ph*.3)),x=mix(a[0],b[0],mk),z=mix(a[1],b[1],mk);
    var yaw=mix(.25,PI/2,sm(seg(t,20.9+ph*.3,21.3+ph*.3)));yaw=mix(yaw,face,sm(seg(t,22.6+ph*.3,23.2+ph*.3)));
    cc.rig.visible=true;cc.rig.position.set(x,0,z);cc.rig.rotation.set(0,yaw,0);spinWheels(cc,Math.abs(x-a[0])+Math.abs(z-a[1]));
    var asleep=t<wk,ss=asleep?.035*Math.sin(t*2.1+ph*3):0,pp=0;
    if(t>wk&&t<wk+.3)ss+=.14*Math.sin(PI*seg(t,wk,wk+.3));
    if(t>23.3){var rv=Math.sin((t-23.3+ph)*2*PI*3)*sm(seg(t,23.3,23.5));ss+=.05*rv;pp=-.03*Math.abs(rv)}
    squash(cc,ss);cc.sq.position.y=0;cc.sq.rotation.set(pp,0,0);
    var on=t<wk?0:t<wk+.06?1:t<wk+.12?0:sm(seg(t,wk+.12,wk+.2));setHead(cc,0,on);setHead(cc,1,on)});
  FX.dark.material.opacity=frozen?.3*sm(seg(tr,FREEZE,FREEZE+.25)):0;
  R.render(S,CAM);
}
var init0=init;
window.EP={DUR:DUR,init:init2,render:render2};
})();
