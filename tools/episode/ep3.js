/* X: Born to Rocket · Episode 3 "Midnight Race" (path A): cutscene for a vertical Reel (1080x1920, 24 fps).
   Same contract as ep1.js (EP.init / EP.render(t) / EP.DUR), injected into the tester page by film.py. */
(function(){
var T=THREE,DUR=38,FREEZE=36.0;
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


/* ================= EPISODE 3: "Midnight Race" (path A: race them right now) =================
   0-5.6 workshop: X revs his booster at Blaze and Shifter, they flash "follow us" and drive off.
   5.6-14.6 Midnight Drift (the game's night track, built by window.BSTRACK): 7 NPC cars at the start,
   grid, countdown.  14.6-36 one lap: Blaze leads, X alongside Shifter, Shifter drifts hairpin 1,
   X runs wide, Blaze TURBO, Shifter vs Blaze door to door in hairpin 2, X: FULL ROCKET, dives inside
   Shifter in hairpin 3, hunts Blaze down the long straight (Blaze turbos again), booster overheats,
   side by side to the line. FREEZE 36 just before the finish.
   Cars (all models): front is -z.  Track: s = distance along the centerline (0 = start/finish line),
   u = sideways offset along the game's normal (NX,NZ). */
CH.techno={id:'techno',name:'TECHNO',ab:'FLIP',col:'#00dcc8',body:0x00b8a8,set:'Base'};
CH.glider={id:'glider',name:'GLIDER',ab:'SMOOTH',col:'#8cc8ff',body:0x8cc8ff,set:'Base'};
CH.rally={id:'rally',name:'RALLY',ab:'RALLY',col:'#ff4fa3',body:0xff4fa3,set:'Base'};
CH.starter={id:'starter',name:'STARTER',ab:'LAUNCH',col:'#b6f22e',body:0x1c1d22,set:'Base'};
CH.bomber={id:'bomber',name:'BOMBER',ab:'TRAP',col:'#e11d2e',body:0xc8141f,set:'Base'};
CH.chrono={id:'chrono',name:'CHRONO',ab:'SLOW TIME',col:'#a46bff',body:0x5a2aa8,set:'Secret'};
CH.hunter={id:'hunter',name:'HUNTER',ab:'LOCK ON',col:'#3cc864',body:0x2fa857,set:'Base'};
var S1,S2,TR,LEN,KS,RC={},NPC={},E3={},T0RACE=14.6,WS=5.6;
function inScene(sc,fn){var o=S;S=sc;try{return fn()}finally{S=o}}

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
/* a short flame at the back of Blaze for his TURBO */
function addTurbo(c){var e=new T.Object3D();e.position.set(0,.75,2.55);c.sq.add(e);var f=[];
  [-.55,.55].forEach(function(x){var m=new T.Mesh(new T.ConeGeometry(.24,1.2,14,1,true),new T.MeshBasicMaterial({color:0x48a8ff,transparent:true,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide}));m.rotation.x=PI/2;m.position.set(x,0,.6);e.add(m);f.push(m)});
  var g=glow(e,0x58b0ff,2.6,0,0,.3);var l=new T.PointLight(0x58b0ff,0,12,2);e.add(l);
  return {set:function(k,t){f.forEach(function(m,i){m.visible=k>.02;m.scale.set(1,.3+1.6*k*(.85+.15*Math.sin(t*50+i)),1);m.position.z=.6*(.3+1.6*k);m.material.opacity=Math.min(1,k)});g.material.opacity=cl(k*.8);l.intensity=3*k}}}

/* ---------- track helpers ---------- */
function tk(s){var f=(((s%LEN)+LEN)%LEN)/TR.DS,k0=Math.floor(f),u=f-k0;k0=k0%TR.N;return [k0,(k0+1)%TR.N,u]}
function lerpA(a,k){return a[k[0]]*(1-k[2])+a[k[1]]*k[2]}
function trk(s,u){var k=tk(s),p0=TR.P[k[0]],p1=TR.P[k[1]],x=p0.x*(1-k[2])+p1.x*k[2],z=p0.z*(1-k[2])+p1.z*k[2];
  var tx=lerpA(TR.TX,k),tz=lerpA(TR.TZ,k),l=Math.hypot(tx,tz);tx/=l;tz/=l;var nx=tz,nz=-tx,e=lerpA(TR.E,k);
  u=u||0;return {x:x+nx*u,y:lerpA(TR.H,k),z:z+nz*u,tx:tx,tz:tz,nx:nx,nz:nz,e:e,ks:lerpA(KS,k),rl:lerpA(TR.RL,k),gr:(lerpA(TR.H,tk(s+1))-lerpA(TR.H,tk(s-1)))/2}}
function V3(p,dy){return new T.Vector3(p.x,p.y+(dy||0),p.z)}
function key(ts,vs,t,s){var i=0;while(i<ts.length-2&&t>ts[i+1])i++;var k=sm(seg(t,ts[i],ts[i+1])),a=vs[i],b=vs[i+1];
  function val(v){if(typeof v==='number')return v;var p=trk(s,0);return v.in*(p.ks>0?1:-1)}
  return mix(val(a),val(b),k)}
/* leader reference distance: slower through the hairpins, rescaled so it ends just before the line at FREEZE */
var SREF=[];function buildSref(){
  var s=-5,t=T0RACE,dt=1/240,raw=[];while(t<=FREEZE+.01){raw.push(s);var p=trk(s,0),v=(42-19*Math.min(1,Math.abs(p.ks)/.05))*sm(seg(t,T0RACE,T0RACE+1.8));s+=v*dt;t+=dt}
  var goal=LEN-3.6+5,sc=goal/(raw[raw.length-1]+5);for(var i=0;i<raw.length;i++)SREF.push(-5+(raw[i]+5)*sc)}
function sref(t){if(t<=T0RACE)return -5;var f=(Math.min(t,FREEZE)-T0RACE)*240,i=Math.floor(f);if(i>=SREF.length-1)return SREF[SREF.length-1];return mix(SREF[i],SREF[i+1],f-i)}

/* ---------- race plan: gaps to the reference (m) and lanes (m, {in:x} = x toward the inside of the corner) ---------- */
var OT=[14.6,16,17.6,19.6,21.6,22.6,23.6,24.6,25.6,26.6,27.6,29.5,31,33,36];
var OFF={blaze:[0,5,7,9,12,11,10,10,10,9.5,11,8,4.5,2.2,.6],
         shifter:[0,1,0,3,6,9,10,9,7,4,-1.5,-3,-5,-7,-10],
         x:[-.5,-1,0,-6,-7,-8,-8,-9,-4,3.5,4,2.5,2.5,2,.6]};
var LTT=[14.6,16,17.6,18.6,19.6,21.6,22.6,23.6,24.6,25.6,26.6,27.6,29.5,31,33,36];
var LANE={blaze:[-2.6,-1,0,0,0,0,-1.6,-1.8,-1,0,0,0,-1,-1.9,-2,-2],
          shifter:[2.6,2,2,1.8,.5,0,1.6,1.8,1,.8,{in:-1.6},.8,.5,.5,0,0],
          x:[0,-1.5,-1.8,{in:-3.2},-1,0,0,-.5,0,{in:1.2},{in:2.6},-1,1.2,1.9,2,2]};
var GRID={blaze:-2.6,shifter:2.6,x:0},ARR={blaze:0,shifter:-4,x:-8};
function racer(n,t){
  var s,u,yo=0,lift=0;
  if(t<T0RACE){s=mix(-78+ARR[n],-5,sm(seg(t,WS,10.8)));u=GRID[n]*sm(seg(t,7,10.8))}
  else{s=sref(t)+key(OT,OFF[n],t,sref(t));var p0=trk(s,0);u=key(LTT,LANE[n],t,s)+p0.rl*.45}
  var p=trk(s,0);u=Math.max(-(p.e-1.7),Math.min(p.e-1.7,u));
  /* drift + wobble moments */
  var ins=p.ks>0?1:-1;
  if(n==='shifter')yo+=.5*ins*Math.sin(PI*seg(t,18.3,19.8));
  if(n==='x'){yo+=-.25*ins*Math.sin(PI*seg(t,18.7,19.9))*(1+.3*Math.sin(t*30));yo+=.18*ins*Math.sin(PI*seg(t,26.0,27.3))}
  if(n==='blaze'&&t>22.6&&t<23.5)yo+=.05*Math.sin(t*40);
  if(n==='shifter'&&t>22.6&&t<23.5)yo-=.05*Math.sin(t*40);
  return {s:s,u:u,yo:yo,lift:lift}}
function place(c,s,u,yo,lift,roll){var p=trk(s,u);c.rig.position.set(p.x,p.y+(lift||0),p.z);c.rig.rotation.set(0,Math.atan2(-p.tx,-p.tz)+(yo||0),0);
  c.sq.rotation.set(Math.atan(p.gr),0,roll||0);return p}
function carPos(n,t){var r=racer(n,t),p=trk(r.s,r.u);return V3(p,1)}

/* ---------- NPCs at the start/finish ---------- */
var NPCS=[['starter',5,-1],['chrono',-15,-1],['hunter',17,-1],['techno',-19,1],['glider',-6.5,1],['rally',-.5,1],['bomber',11,1]];
function npcPose(id,t){var e=NPCS.filter(function(a){return a[0]===id})[0],s=e[1],sd=e[2],p=trk(s,0),u=sd*(p.e+3.4),q=trk(s,u);
  return {p:q,yaw:Math.atan2(-(-sd*q.nx),-(-sd*q.nz))}}

function init3(){
  var info=init0();
  /* workshop (scene 1) = EP2's final state */
  S1=S;[X.flame,X.flameCore,X.exGlow].forEach(function(o){if(o)o.visible=false});if(X.life)X.life.visible=false;
  E3.wB=addBooster(cars.x);
  S1.children.forEach(function(g){if(!g.isGroup)return;var p=g.position;if(Math.abs(p.x+13)<.1&&Math.abs(p.z-9)<.1)p.set(-13,0,-3);if(Math.abs(p.x+5.8)<.1&&Math.abs(p.z-10.4)<.1)p.set(-19,0,-6);if(Math.abs(p.x-6.3)<.1&&Math.abs(p.z-10.6)<.1)p.set(1.5,0,17)});
  /* track (scene 2): the game builds Midnight Drift and hands it over */
  S2=new T.Scene();TR=BSTRACK.build('drift');S2.add(TR.G);LEN=TR.N*TR.DS;
  S2.background=new T.Color(0x070b22);S2.fog=new T.Fog(0x0a1030,40,230);
  TR.lights.forEach(function(l){var c=l.clone();if(l.isDirectionalLight){c.castShadow=false;c.intensity*=.85}S2.add(c)});
  S2.add(new T.HemisphereLight(0x4058b0,0x10081a,.35));
  /* smoothed curvature (positive = turning toward +normal) */
  KS=new Float32Array(TR.N);var kn=new Float32Array(TR.N);
  for(var j=0;j<TR.N;j++){var a=(j+6)%TR.N,b=(j-6+TR.N)%TR.N;kn[j]=((TR.TX[a]-TR.TX[b])*TR.NX[j]+(TR.TZ[a]-TR.TZ[b])*TR.NZ[j])/(12*TR.DS)}
  for(j=0;j<TR.N;j++){var acc=0;for(var q=-20;q<=20;q++)acc+=kn[(j+q+TR.N)%TR.N];KS[j]=acc/41}
  buildSref();
  inScene(S2,function(){
    RC.x=buildCar('x',0xfff4d6);RC.blaze=buildCar('blaze',0xfff1c4);RC.shifter=buildCar('shifter',0xfff1c4);
    E3.B=addBooster(RC.x);E3.turbo=addTurbo(RC.blaze);
    NPCS.forEach(function(e){var c=buildCar(e[0],0xfff1c4);c.heads.forEach(function(h){h.sl.visible=false});NPC[e[0]]=c});
    /* countdown lamps on a pole next to Starter */
    var np=npcPose('starter',0).p;E3.pole=new T.Group();E3.pole.position.set(np.x-np.nx*1.8,0,np.z-np.nz*1.8);S2.add(E3.pole);
    cyl(E3.pole,.08,.08,5.2,std(0x23262e,{r:.5,m:.6}),0,2.6,0,10);var hb=box(E3.pole,.5,2.2,.5,std(0x15171c,{r:.6}),0,5.6,0);
    E3.lamps=[0,1,2].map(function(i){var m=new T.Mesh(new T.SphereGeometry(.2,16,12),new T.MeshBasicMaterial({color:0x2a0808}));m.position.set(0,6.3-i*.62,.26);E3.pole.add(m);var g=glow(E3.pole,0xff2a20,1.6,0,6.3-i*.62,.4);g.material.opacity=0;return {m:m,g:g}});
    E3.pole.lookAt(trk(5,0).x,0,trk(5,0).z);
    /* Hunter's lock-on: red eye + laser */
    var hs=NPC.hunter.sq;E3.eye=glow(hs,0xff2020,2.2,0,.9,-2.6);E3.eye.material.opacity=0;
    E3.laser=new T.Mesh(new T.CylinderGeometry(.03,.03,1,6,1,true),new T.MeshBasicMaterial({color:0xff2a2a,transparent:true,opacity:0,blending:T.AdditiveBlending,depthWrite:false}));S2.add(E3.laser);
    /* particles: smoke + sparks pools */
    E3.puffs=[];for(var i=0;i<150;i++){var sp=new T.Sprite(new T.SpriteMaterial({map:smokeTex,color:0xbfc4d0,transparent:true,depthWrite:false}));sp.visible=false;S2.add(sp);E3.puffs.push(sp)}
    E3.sparks=[];for(i=0;i<40;i++){var g2=glow(S2,i%2?0xffd070:0xffa040,.5,0,0,0);g2.visible=false;E3.sparks.push(g2)}
  });
  /* a few NPCs' headlights are always on */
  return info}

/* ---------- particles (deterministic: every puff is a function of t) ---------- */
var EMIT=[
  {n:'shifter',t0:18.2,t1:20.2,rate:60,life:1.3,col:0xc8ccd6,size:1.4,from:'tyres'},            /* GEARS drift smoke */
  {n:'x',t0:18.8,t1:20.0,rate:40,life:1.1,col:0xa8aab0,size:1.1,from:'tyres'},                  /* X runs wide */
  {n:'x',t0:24.85,t1:25.3,rate:60,life:1.6,col:0x9ea2ac,size:1.8,from:'boost'},                 /* ignition */
  {n:'x',t0:30.2,t1:36.0,rate:34,life:1.5,col:0x707070,size:1.5,from:'boost'},                  /* overheating */
  {n:'blaze',t0:14.6,t1:15.2,rate:18,life:.8,col:0xb0b4be,size:.7,from:'tyres'},{n:'x',t0:14.6,t1:15.2,rate:18,life:.8,col:0xb0b4be,size:.7,from:'tyres'},{n:'shifter',t0:14.6,t1:15.2,rate:18,life:.8,col:0xb0b4be,size:.7,from:'tyres'}];
function emitPos(e,tb,i){var r=racer(e.n,tb),p=trk(r.s,r.u),back=e.from==='boost'?4.0:2.0,side=e.from==='tyres'?(i%2?1.2:-1.2):0;
  return new T.Vector3(p.x-p.tx*back+p.nx*side,p.y+(e.from==='boost'?1.4:.3),p.z-p.tz*back+p.nz*side)}
function drawPuffs(t){var used=0;
  EMIT.forEach(function(e,ei){if(t<e.t0)return;var i0=Math.max(0,Math.floor((t-e.life-e.t0)*e.rate)),i1=Math.floor((Math.min(t,e.t1)-e.t0)*e.rate);
    for(var i=i0;i<=i1&&used<E3.puffs.length;i++){var tb=e.t0+i/e.rate,a=t-tb;if(a<0||a>e.life)continue;var sp=E3.puffs[used++],p=emitPos(e,tb,i),k=a/e.life,hh=h1(i*7.1+ei);
      sp.visible=true;sp.position.set(p.x+(hh-.5)*1.2*a,p.y+a*(.8+hh),p.z+(h1(i*3.3+ei)-.5)*1.2*a);sp.scale.setScalar(e.size*(.6+2.2*k));sp.material.color.setHex(e.col);sp.material.opacity=.55*(1-k)*cl(a*8);sp.material.rotation=hh*6+a}});
  for(var j=used;j<E3.puffs.length;j++)E3.puffs[j].visible=false}
function drawSparks(t){var on=[];
  if(t>22.75&&t<23.45){var a=carPos('blaze',t),b=carPos('shifter',t);on.push([a.clone().lerp(b,.5),22.75])}
  if(t>33.2&&t<33.8){var c=carPos('x',t),d=carPos('blaze',t);on.push([c.clone().lerp(d,.5),33.2])}
  var n=0;on.forEach(function(o){for(var i=0;i<20;i++){var g=E3.sparks[n++],hh=h1(i*5.3+Math.floor(t*30)),ph=(t*6+hh)%1;g.visible=true;
    g.position.set(o[0].x+(hh-.5)*1.2,o[0].y-.6+ph*.9,o[0].z+(h1(i*1.7+Math.floor(t*30))-.5)*2.2-ph*1.5);g.material.opacity=.95*(1-ph);g.scale.setScalar(.35+.4*(1-ph))}});
  for(;n<E3.sparks.length;n++)E3.sparks[n].visible=false}

/* ---------- cameras: [t0,t1,type,params] ---------- */
function stCam(p0,p1,l0,l1){return function(t,k){return [new T.Vector3().fromArray(p0).lerp(new T.Vector3().fromArray(p1),k),new T.Vector3().fromArray(l0).lerp(new T.Vector3().fromArray(l1),k)]}}
function onTrack(s,u,y){var p=trk(s,u);return new T.Vector3(p.x,p.y+y,p.z)}
function follow(n,back,side,up,lookAhead,lookUp){return function(t){var r=racer(n,t),p=trk(r.s,r.u);
  return [new T.Vector3(p.x-p.tx*back+p.nx*side,p.y+up,p.z-p.tz*back+p.nz*side),new T.Vector3(p.x+p.tx*lookAhead,p.y+(lookUp||1),p.z+p.tz*lookAhead)]}}
function between(a,b,back,side,up){return function(t){var A=racer(a,t),B=racer(b,t),s=(A.s+B.s)/2,u=(A.u+B.u)/2,p=trk(s,u);
  return [new T.Vector3(p.x-p.tx*back+p.nx*side,p.y+up,p.z-p.tz*back+p.nz*side),new T.Vector3(p.x,p.y+1,p.z)]}}
function fixedLook(s,u,y,n,dy){return function(t){return [onTrack(s,u,y),carPos(n,t).add(new T.Vector3(0,dy||0,0))]}}
function npcCam(id,d,side,up){return function(t,k){var np=npcPose(id,t),p=np.p,fx=-Math.sin(np.yaw),fz=-Math.cos(np.yaw);
  return [new T.Vector3(p.x+fx*d-fz*side,p.y+up,p.z+fz*d+fx*side),new T.Vector3(p.x,p.y+1.1,p.z)]}}
var SH=[
 /* workshop */
 [0,1.5,'w',stCam([-11.4,2.3,12.2],[-11.9,2.2,11.9],[-15.6,1.3,8.5],[-15.6,1.3,8.5])],
 [1.5,2.9,'w',stCam([-22,4.6,9.6],[-21.4,4.4,9.5],[-8,1.3,8.3],[-8,1.3,8.3])],
 [2.9,4.1,'w',stCam([-14.6,2.1,8.6],[-14.1,2.0,8.6],[-7.8,1.2,8.4],[-7.8,1.2,8.4])],
 [4.1,5.6,'w',stCam([8,6,22],[7,5.5,21],[-5,1,7],[2,1,7.5])],
 /* track: arrival, crowd, grid, countdown */
 [5.6,7.2,'t',function(t,k){var s=mix(-100,-70,k);return [onTrack(s,0,24-6*k),onTrack(s+60,0,0)]}],
 [7.2,8.0,'t',npcCam('techno',8,-3,3)],
 [8.0,8.8,'t',function(t,k){var a=npcPose('glider',t).p,b=npcPose('rally',t).p;return [new T.Vector3(b.x+b.tx*(7.5-k)-b.nx*2.2,2.3,b.z+b.tz*(7.5-k)-b.nz*2.2),new T.Vector3((a.x+b.x)/2,1.0,(a.z+b.z)/2)]}],
 [8.8,9.8,'t',npcCam('bomber',7,2,2.2)],
 [9.8,11.0,'t',function(t,k){var np=npcPose('hunter',t),p=np.p,fx=-Math.sin(np.yaw),fz=-Math.cos(np.yaw);return [new T.Vector3(p.x+fx*(5.2-.6*k)-fz*2.4,p.y+1.5,p.z+fz*(5.2-.6*k)+fx*2.4),new T.Vector3(p.x,p.y+1.0,p.z)]}],
 [11.0,12.4,'t',function(t,k){return [onTrack(9-k,0,.9),onTrack(-5,0,1.2)]}],
 [12.4,13.5,'t',function(t,k){var c=E3.pole.position,p=trk(5,0);return [new T.Vector3(c.x+p.tx*3+p.nx*2,5.2,c.z+p.tz*3+p.nz*2),new T.Vector3(c.x,5.7,c.z)]}],
 [13.5,14.6,'t',function(t,k){return [onTrack(.6,0,1.2+.1*k),onTrack(-5,0,1.3)]}],
 /* the race */
 [14.6,16.0,'t',function(t,k){return [onTrack(-15,0,.8),onTrack(30,0,1.2)]}],
 [16.0,17.6,'t',function(t,k){var s=sref(t);return [onTrack(s-10,0,15),onTrack(s+12,0,0)]}],
 [17.6,18.6,'t',between('x','shifter',2,9,2.2)],
 [18.6,19.6,'t',function(t,k){var s=128,p=trk(s,0),ins=p.ks>0?1:-1;return [onTrack(s,ins*(p.e+6.5),2.2),carPos('shifter',t)]}],
 [19.6,20.6,'t',function(t,k){var r=racer('x',t),p=trk(r.s+7.5,r.u*.5);return [new T.Vector3(p.x,p.y+3.0,p.z),carPos('x',t)]}],
 [20.6,21.6,'t',follow('blaze',8,1.5,2.2,10,1)],
 [21.6,22.8,'t',function(t,k){var a=racer('blaze',t),s=a.s;return [onTrack(s-6,0,14),onTrack(s+4,0,0)]}],
 [22.8,23.6,'t',between('blaze','shifter',-5,-.2,1.0)],
 [23.6,24.8,'t',function(t,k){var r=racer('x',t),p=trk(r.s+6.5,r.u+1.2);return [new T.Vector3(p.x,p.y+1.2,p.z),carPos('x',t)]}],
 [24.8,25.6,'t',function(t,k){var r=racer('x',t),p=trk(r.s-7.5,r.u+2.6);return [new T.Vector3(p.x,p.y+2.2,p.z),onTrack(r.s-1.5,r.u,1.3)]}],
 [25.6,26.8,'t',function(t,k){var s=sref(t);return [onTrack(s-12,0,16),onTrack(s+6,0,0)]}],
 [26.8,27.8,'t',function(t,k){var r=racer('x',t),p=trk(r.s+3,0),ins=p.ks>0?1:-1;return [onTrack(r.s+3,ins*(p.e+3.5),1.3),carPos('x',t)]}],
 [27.8,29.2,'t',function(t,k){var r=racer('blaze',t),p=trk(r.s+11,r.u+2.8);return [new T.Vector3(p.x,p.y+3.2,p.z),carPos('x',t).lerp(carPos('blaze',t),.4)]}],
 [29.2,30.4,'t',between('x','blaze',1.5,-9,2.0)],
 [30.4,31.6,'t',function(t,k){var r=racer('x',t),p=trk(r.s-6.5,r.u+3.2);return [new T.Vector3(p.x,p.y+2.6,p.z),onTrack(r.s-1.8,r.u,1.4)]}],
 [31.6,32.8,'t',between('x','blaze',11,0,3.2)],
 [32.8,34.0,'t',function(t,k){var a=racer('x',t),b=racer('blaze',t),s=(a.s+b.s)/2+8;return [onTrack(s,0,1.1),onTrack(s-8,0,1.1)]}],
 [34.0,35.0,'t',function(t,k){var np=npcPose('bomber',t).p;return [new T.Vector3(np.x+np.nx*3.2-np.tx*3,2.6,np.z+np.nz*3.2-np.tz*3),onTrack(mix(-20,-8,k),-2,1)]}],
 [35.0,38.0,'t',function(t,k){return [onTrack(LEN+5.5,7.5,1.2),onTrack(LEN-4.5,0,1.4)]}]];
function shotAt(t){for(var i=0;i<SH.length;i++)if(t<SH[i][1]||i===SH.length-1)return SH[i]}

/* ---------- workshop part ---------- */
function renderWorkshop(t){
  var cx=cars.x,cb=cars.blaze,cs=cars.shifter;
  /* X: revs his booster at them */
  var xr=0;[[.25,.55],[.75,1.05],[1.15,1.6]].forEach(function(w){if(t>w[0]&&t<w[1])xr=Math.max(xr,Math.sin(PI*seg(t,w[0],w[1])))});
  var xgo=sm(seg(t,4.6,5.6)),xx=mix(-15.8,8,xgo*xgo);
  cx.rig.position.set(xx,0,8.5);cx.rig.rotation.set(0,-PI/2,0);squash(cx,-.06*xr+(t<1.6?.02*Math.sin(t*40)*xr:0));cx.sq.position.y=0;cx.sq.rotation.set(-.03*xr,0,0);spinWheels(cx,xx);
  setHead(cx,0,1);setHead(cx,1,1);setFlame(E3.wB,xr*1.1,0,t);
  /* Blaze and Shifter look at each other, grin, flash twice, turn and drive off */
  [[cb,[-8.6,6.7],1.82,1,0],[cs,[-7.1,10.2],1.37,-1,.15]].forEach(function(e){var c=e[0],p=e[1],face=e[2],sd=e[3],ph=e[4];
    var look=sm(seg(t,1.6,2.0))*(1-sm(seg(t,2.6,2.9))),grin=t>2.0&&t<2.6?Math.abs(Math.sin((t-2)*PI*5)):0;
    var turn=sm(seg(t,4.1+ph,4.6+ph)),go=sm(seg(t,4.4+ph,5.6)),x=mix(p[0],30,go*go),z=mix(p[1],p[1]+(sd>0?.4:-.6),go);
    var yaw=mix(face+sd*.7*look,-PI/2,turn);
    c.rig.position.set(x,0,z);c.rig.rotation.set(0,yaw,0);squash(c,.07*grin);c.sq.position.y=0;c.sq.rotation.set(0,0,0);spinWheels(c,x-p[0]);
    var fl=(t>3.0&&t<3.2)||(t>3.4&&t<3.6)?0:1;setHead(c,0,fl);setHead(c,1,fl);c.heads.forEach(function(h){h.g.scale.multiplyScalar(.45)})});
  var sh=shotAt(t),k=sm(seg(t,sh[0],sh[1])),pc=sh[3](t,k);
  CAM.position.copy(pc[0]);CAM.lookAt(pc[1]);CAM.fov=42;CAM.updateProjectionMatrix();
  var wh=t>5.25?sm(seg(t,5.25,5.6)):0;FX.flash.material.opacity=wh;FX.dark.material.opacity=0;FX.surge.material.opacity=0;
  FX.dust.forEach(function(d){var u=d.userData;d.position.set(u.b.x+Math.sin(t*u.sp+u.ph)*.6,u.b.y+Math.sin(t*u.sp*.7+u.ph*2)*.5,u.b.z+Math.cos(t*u.sp*.8+u.ph)*.5)});
  R.render(S1,CAM)}

/* ---------- track part ---------- */
function renderTrack(tr){
  var t=Math.min(tr,FREEZE),frozen=tr>=FREEZE;
  ['x','blaze','shifter'].forEach(function(n){var c=RC[n],r=racer(n,t);place(c,r.s,r.u,r.yo,r.lift,0);spinWheels(c,r.s+80);
    var rev=t>11&&t<T0RACE?.04*Math.sin(t*(n==='x'?38:31))*sm(seg(t,11,11.6)):0;squash(c,rev);setHead(c,0,1);setHead(c,1,1);c.heads.forEach(function(h){h.g.scale.multiplyScalar(.3)})});
  /* X's booster: spool, ignition, full rocket, heat */
  var spool=t>23.6&&t<24.85?sm(seg(t,23.6,24.85)):0,full=t>=24.85?1:0,heat=sm(seg(t,29.8,32.2));
  var fl=full*(2.3+.3*h1(Math.floor(t*50)))+(t>=24.85&&t<25.05?1.4:0)+spool*.25*(.6+.4*Math.sin(t*35));
  setFlame(E3.B,fl,heat,t);
  E3.turbo.set((t>20.0&&t<21.5?sm(seg(t,20.0,20.15))*(1-sm(seg(t,21.3,21.5))):0)+(t>29.6&&t<31.0?sm(seg(t,29.6,29.75))*(1-sm(seg(t,30.8,31.0))):0),t);
  /* NPCs: placed facing the track, with their little moments */
  NPCS.forEach(function(e){var id=e[0],c=NPC[id],np=npcPose(id,t),p=np.p;c.rig.position.set(p.x,p.y,p.z);c.rig.rotation.set(0,np.yaw,0);
    var s=0,lift=0,roll=0,hd=1,pit=0;
    if(id==='techno'&&t>7.35&&t<8.35){var k=seg(t,7.35,8.35);lift=2.2*Math.sin(PI*k);roll=2*PI*sm(k)}
    if((id==='glider'||id==='rally')&&t>8.0&&t<8.9){hd=((t*8)|0)%2;s=.06*Math.sin(t*30)}
    if(id==='bomber'&&t>8.8&&t<9.9){s=.12*Math.abs(Math.sin((t-8.8)*PI*5.4));pit=-.05*Math.abs(Math.sin((t-8.8)*PI*5.4))}
    if(t>34&&id!=='hunter'&&id!=='chrono'){s=.1*Math.abs(Math.sin((t+e[1])*PI*4));hd=((t*6+e[1])|0)%2}
    if(t>14.6&&t<15.4){hd=((t*10)|0)%2}
    squash(c,s);c.sq.position.y=lift;c.sq.rotation.set(pit,0,roll);setHead(c,0,hd);setHead(c,1,hd);c.heads.forEach(function(h){h.g.scale.multiplyScalar(.3)})});
  /* Hunter's lock-on (pre-race and at the end) */
  var lk=(t>9.9&&t<11.0?sm(seg(t,9.9,10.2)):0)+(t>34.0?sm(seg(t,34,34.3)):0);lk=Math.min(1,lk);
  E3.eye.material.opacity=lk*(.75+.25*Math.sin(t*20));
  if(lk>0){var hp=NPC.hunter.sq.localToWorld(new T.Vector3(0,.9,-2.7)),xp=carPos('x',t);var d=xp.clone().sub(hp),L2=d.length();
    E3.laser.position.copy(hp).addScaledVector(d,.5);E3.laser.scale.set(1,L2,1);E3.laser.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d.normalize());E3.laser.material.opacity=.55*lk*(.7+.3*Math.sin(t*33))}
  else E3.laser.material.opacity=0;
  /* countdown: three reds 12.6 / 13.3 / 14.0, all green at 14.6 */
  E3.lamps.forEach(function(L3,i){var on=t>=12.6+i*.7,go=t>=T0RACE&&t<16;L3.m.material.color.setHex(go?0x30ff60:on?0xff2a20:0x2a0808);L3.g.material.color.setHex(go?0x40ff70:0xff2a20);L3.g.material.opacity=(on||go)?.9:0});
  drawPuffs(t);drawSparks(t);
  var sh=shotAt(Math.min(tr,DUR-.001)),k=sm(seg(t,sh[0],Math.min(sh[1],FREEZE+.001))),pc=sh[3](t,k);
  var shake=(t>24.85&&t<25.3?.25*Math.exp(-(t-24.85)*6):0)+(full&&!frozen?.05:0)+(t>14.6&&t<15.2?.08:0);
  if(frozen)shake=0;
  CAM.position.copy(pc[0]).add(new T.Vector3((vn(t*23)-.5)*shake,(vn(t*27+9)-.5)*shake,0));CAM.lookAt(pc[1]);
  CAM.fov=(sh[0]===16.0||sh[0]===21.6||sh[0]===25.6||sh[0]===5.6)?50:42;CAM.updateProjectionMatrix();
  var fin=t<WS+.25?1-sm(seg(t,WS,WS+.25)):0;FX.flash.material.opacity=fin+(t>24.85&&t<25.0?.35:0);
  FX.dark.material.opacity=frozen?.25*sm(seg(tr,FREEZE,FREEZE+.25)):0;
  /* FX.flash/dark live on the camera, which is shared, so they show in either scene */
  R.render(S2,CAM)}

function render3(tr){if(tr<WS){if(CAM.parent!==S1)S1.add(CAM);CAM.far=200;renderWorkshop(tr)}else{if(CAM.parent!==S2)S2.add(CAM);CAM.far=420;renderTrack(tr)}}
var init0=init;
window.EP={DUR:DUR,init:init3,render:render3};
})();
