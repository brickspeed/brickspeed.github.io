/* X: Born to Rocket · Episode 9 "Nobody Left Behind": cutscene for a vertical Reel (1080x1920, 24 fps).
   Same contract as ep1.js (EP.init / EP.render(t) / EP.DUR), injected into the tester page by film.py. */
(function(){
var T=THREE,DUR=33,FREEZE=32.0;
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

var TK={"x": [0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.03, 0.1, 0.13, 0.42, 0.58, 0.59, 0.59, 0.52, 0.7, 0.65, 0.57, 0.42, 0.3, 0.24, 0.77, 0.72, 0.64, 0.46, 0.38, 0.39, 0.46, 0.39, 0.32, 0.29, 0.21, 0.14, 0.09, 0.06, 0.04, 0.03, 0.02, 0.1, 0.71, 0.98, 0.96, 0.86, 0.79, 0.64, 0.48, 0.34, 0.23, 0.18, 0.15, 0.11, 0.07, 0.04, 0.03, 0.02, 0.01, 0.01, 0.01, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.09, 0.27, 0.66, 0.67, 0.65, 0.64, 0.62, 0.77, 0.91, 0.97, 0.92, 0.85, 0.79, 0.62, 0.52, 0.79, 0.98, 0.95, 0.89, 0.79, 0.93, 0.86, 0.79, 0.76, 0.68, 0.49, 0.35, 0.23, 0.15, 0.1, 0.06, 0.04, 0.03, 0.02, 0.01, 0.01, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.01, 0.13, 0.34, 0.47, 0.59, 0.56, 0.48, 0.35, 0.37, 0.35, 0.28, 0.23, 0.17, 0.12, 0.16, 0.16, 0.12, 0.25, 0.26, 0.24, 0.26, 0.23, 0.19, 0.13, 0.09, 0.17, 0.22, 0.19, 0.23, 0.22, 0.21, 0.18, 0.14, 0.11, 0.1, 0.09, 0.08, 0.07, 0.04, 0.03, 0.02, 0.01, 0.01, 0.01, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.04, 0.12, 0.44, 0.43, 0.5, 0.42, 0.4, 0.92, 0.93, 0.85, 0.74, 0.56, 0.52, 0.59, 0.52, 0.39, 0.3, 0.21, 0.14, 0.1, 0.08, 0.06, 0.05, 0.05, 0.05, 0.06, 0.09, 0.47, 0.35, 0.26, 0.2, 0.13, 0.09, 0.09, 0.34, 0.79, 0.85, 0.85, 0.91, 0.86, 0.86, 0.93, 0.93, 1.06, 1.06, 1.04, 1.08, 1.11, 1.1, 1.05, 0.93, 0.78, 0.6, 0.43, 0.29, 0.2, 0.13, 0.08, 0.05, 0.03, 0.02, 0.01, 0.01, 0.01, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0], "b": [0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.04, 0.07, 0.12, 0.68, 0.62, 0.45, 0.34, 0.24, 0.16, 0.14, 0.14, 0.13, 0.12, 0.1, 0.43, 0.75, 0.81, 0.91, 0.91, 0.84, 0.81, 0.62, 0.48, 0.32, 0.21, 0.19, 0.24, 0.42, 0.74, 0.8, 0.72, 0.64, 0.51, 0.42, 0.88, 0.97, 0.96, 0.95, 0.86, 0.81, 0.72, 0.58, 0.43, 0.34, 0.27, 0.18, 0.12, 0.09, 0.07, 0.05, 0.04, 0.15, 0.22, 0.6, 0.68, 0.66, 0.46, 0.37, 0.32, 0.31, 0.62, 0.69, 0.91, 0.71, 0.48, 0.42, 0.68, 0.52, 0.38, 0.29, 0.46, 0.98, 1.09, 1.06, 1.02, 0.93, 0.9, 0.87, 0.84, 0.73, 0.6, 0.52, 0.34, 0.22, 0.14, 0.09, 0.06, 0.04, 0.03, 0.02, 0.01, 0.01, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.02, 0.05, 0.26, 0.76, 0.84, 0.91, 0.89, 0.61, 0.43, 0.48, 0.76, 0.77, 0.76, 0.75, 0.76, 0.74, 0.75, 0.67, 0.56, 0.51, 0.37, 0.24, 0.16, 0.1, 0.07, 0.04, 0.03, 0.02, 0.01, 0.01, 0.01, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0], "s": [0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.01, 0.04, 0.09, 0.17, 0.25, 0.36, 0.4, 0.45, 0.45, 0.49, 0.51, 0.45, 0.41, 0.35, 0.28, 0.22, 0.15, 0.1, 0.07, 0.05, 0.04, 0.03, 0.03, 0.02, 0.01, 0.01, 0.01, 0.21, 0.43, 0.35, 0.37, 0.38, 0.33, 0.24, 0.17, 0.45, 0.69, 0.63, 0.61, 0.6, 0.75, 0.75, 0.74, 0.71, 0.81, 0.79, 0.82, 0.95, 0.94, 0.94, 1.12, 1.04, 0.97, 0.77, 0.6, 0.42, 0.28, 0.18, 0.12, 0.08, 0.05, 0.03, 0.02, 0.01, 0.01, 0.01, 0.06, 0.16, 0.18, 0.21, 0.21, 0.63, 0.61, 0.49, 0.4, 0.27, 0.17, 0.12, 0.11, 0.1, 0.08, 0.14, 0.27, 0.39, 0.91, 0.98, 0.89, 0.74, 0.63, 0.42, 0.27, 0.18, 0.12, 0.08, 0.07, 0.16, 0.21, 0.22, 0.2, 0.16, 0.3, 0.79, 1.08, 1.16, 0.99, 0.86, 0.67, 0.46, 0.3, 0.24, 0.22, 0.15, 0.1, 0.06, 0.04, 0.03, 0.02, 0.01, 0.01, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0], "h": [0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.16, 0.18, 0.23, 0.61, 0.74, 0.66, 0.54, 0.62, 0.54, 0.41, 0.37, 0.57, 0.95, 0.93, 0.84, 0.64, 0.47, 0.39, 0.33, 0.29, 0.27, 0.25, 0.23, 0.19, 0.13, 0.09, 0.06, 0.04, 0.03, 0.02, 0.02, 0.01, 0.18, 0.53, 0.82, 0.85, 0.84, 0.8, 0.6, 0.41, 0.3, 0.91, 0.98, 0.88, 0.74, 0.58, 0.47, 0.37, 0.29, 0.2, 0.19, 0.16, 0.1, 0.07, 0.04, 0.03, 0.02, 0.01, 0.01, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.1, 0.31, 0.69, 0.81, 0.7, 0.54, 0.35, 0.35, 0.94, 0.89, 0.76, 0.59, 0.45, 0.33, 0.23, 0.2, 0.17, 0.12, 0.08, 0.05, 0.03, 0.02, 0.01, 0.01, 0.01, 0.83, 0.82, 0.64, 0.66, 0.88, 0.67, 0.45, 0.37, 0.65, 0.75, 0.7, 0.56, 0.42, 0.28, 0.22, 0.26, 0.24, 0.2, 0.14, 0.09, 0.06, 0.04, 0.02, 0.02, 0.01, 0.01, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.06, 0.33, 0.64, 0.88, 0.81, 0.85, 0.93, 0.8, 0.62, 0.57, 0.66, 0.6, 0.55, 0.93, 1.05, 1.0, 0.81, 0.67, 0.61, 0.43, 0.3, 0.27, 0.29, 0.4, 0.38, 0.28, 0.2, 0.13, 0.08, 0.05, 0.04, 0.02, 0.01, 0.01, 0.01, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0], "c": [0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.02, 0.15, 0.44, 0.78, 0.91, 0.9, 0.74, 0.54, 0.41, 0.96, 1.07, 0.77, 0.53, 0.53, 0.84, 0.61, 0.41, 0.32, 0.26, 0.21, 0.14, 0.1, 0.11, 0.18, 0.22, 0.21, 0.19, 0.17, 0.16, 0.14, 0.11, 0.08, 0.05, 0.04, 0.17, 0.27, 0.39, 0.55, 0.66, 0.75, 0.63, 0.42, 0.3, 0.5, 0.41, 0.56, 0.58, 0.55, 0.59, 0.6, 0.52, 0.39, 0.3, 0.3, 0.55, 0.44, 0.42, 0.77, 0.58, 0.44, 0.38, 0.5, 0.59, 0.64, 0.62, 0.62, 0.59, 0.58, 0.65, 0.68, 0.67, 0.6, 0.54, 0.48, 0.43, 0.35, 0.28, 0.22, 0.19, 0.12, 0.08, 0.05, 0.03, 0.02, 0.01, 0.01, 0.01, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.01, 0.02, 0.29, 0.51, 0.63, 0.67, 0.65, 0.45, 0.31, 0.47, 0.58, 0.58, 0.52, 0.43, 0.31, 0.2, 0.18, 0.16, 0.14, 0.11, 0.08, 0.07, 0.18, 0.31, 0.37, 0.37, 0.3, 0.2, 0.23, 0.23, 0.33, 0.46, 0.51, 0.48, 0.4, 0.3, 0.3, 0.29, 0.29, 0.27, 0.27, 0.5, 0.69, 0.7, 0.66, 0.52, 0.35, 0.23, 0.15, 0.1, 0.06, 0.04, 0.03, 0.02, 0.01, 0.01, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.03, 0.35, 0.57, 0.38, 0.26, 0.19, 0.35, 0.23, 0.15, 0.1, 0.07, 0.08, 0.2, 0.25, 0.26, 0.27, 0.26, 0.22, 0.16, 0.1, 0.07, 0.17, 0.28, 0.92, 1.12, 1.18, 1.19, 1.2, 1.19, 1.12, 1.08, 0.95, 0.85, 0.76, 0.66, 0.51, 0.36, 0.24, 0.16, 0.1, 0.07, 0.04, 0.03, 0.02, 0.02, 0.1, 0.23, 0.31, 0.76, 1.07, 1.16, 1.15, 1.07, 0.87, 0.74, 0.71, 0.62, 0.5, 0.41, 0.3, 0.23, 0.15, 0.1, 0.06, 0.04, 0.03, 0.02, 0.01, 0.01, 0.37, 0.82, 0.76, 0.53, 0.36, 0.68, 0.84, 0.79, 0.73, 0.69, 0.69, 0.68, 0.65, 0.64, 0.64, 0.64, 0.62, 0.57, 0.51, 0.49, 0.44, 0.35, 0.3, 0.21, 0.14, 0.09, 0.06, 0.04, 0.03, 0.02, 0.01, 0.01, 0.01, 0.37, 0.6, 0.82, 0.77, 0.66, 0.55, 0.48, 0.39, 0.31, 0.25, 0.2, 0.16, 0.12, 0.08, 0.05, 0.03, 0.02, 0.01, 0.01, 0.01, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0], "r": [0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.01, 0.01, 0.03, 0.13, 0.33, 0.31, 0.26, 0.18, 0.12, 0.08, 0.05, 0.04, 0.02, 0.02, 0.01, 0.01, 0.01, 0.01, 0.1, 0.09, 0.09, 0.12, 0.34, 0.37, 0.29, 0.23, 0.24, 0.27, 0.24, 0.19, 0.14, 0.13, 0.13, 0.12, 0.31, 0.4, 0.31, 0.43, 0.4, 0.28, 0.2, 0.14, 0.1, 0.07, 0.05, 0.03, 0.02, 0.01, 0.01, 0.01, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.07, 0.13, 0.18, 0.17, 0.38, 0.95, 0.91, 0.65, 0.52, 0.97, 0.9, 0.73, 0.68, 0.65, 0.55, 0.4, 0.27, 0.18, 0.12, 0.09, 0.07, 0.07, 0.06, 0.04, 0.26, 0.52, 0.9, 0.97, 0.76, 0.56, 0.46, 0.86, 0.79, 0.79, 1.06, 1.0, 0.91, 0.9, 0.72, 0.56, 0.42, 0.3, 0.24, 0.65, 0.7, 0.58, 0.44, 0.33, 0.25, 0.16, 0.11, 0.09, 0.08, 0.05, 0.03, 0.02, 0.01, 0.01, 0.01, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0]};
/* ---- shared EP4 builders (lair, garden, board, portraits) ----
   Same night. X climbs out of the box, drives up a ruler to the window, jumps off the ledge with his
   booster, follows Hunter's red tracks through the garden to an upside-down flowerpot: Hunter's lair.
   Inside: a pin board with photos of every car with an ability (some crossed out), X's photo circled,
   and in the middle a shadowy truck: THE COLLECTOR. Hunter appears in the doorway. The cars TALK
   (TK envelopes drive squash/nod/lights). FREEZE 44.6.
   All car models face -z; yaw: forward = (-sin(yaw), -cos(yaw)). */
CH.hunter={id:'hunter',name:'HUNTER',ab:'LOCK ON',col:'#3cc864',body:0x2fa857,set:'Base'};
var PNPCS=['police','rally','chrono','glider','skydrive','techno'];
PNPCS.forEach(function(id){CH[id]={id:id,name:id.toUpperCase(),ab:'',col:'#888888',body:0x888888,set:'Base'}});
var E={},BOXX=-19.7,LANE=8.5,OX=300,GY=-40;
var POT=new T.Vector3(OX+6,GY,-62);
function tk(w,t){var a=TK[w],i=t*24,i0=Math.floor(i);if(i0<0||i0>=a.length-1)return 0;return mix(a[i0],a[i0+1],i-i0)}
function V(x,y,z){return new T.Vector3(x,y,z)}

/* ---------------- textures ---------------- */
function noiseTex(w,h,base,spots,seed,a){return canvasTex(w,h,function(c){c.fillStyle=base;c.fillRect(0,0,w,h);var r=rng(seed);for(var i=0;i<spots;i++){c.fillStyle='rgba('+(r()<.5?'0,0,0':'255,255,255')+','+(r()*a)+')';var s=1+r()*4;c.fillRect(r()*w,r()*h,s,s)}})}
function brickTex(){var t=canvasTex(512,512,function(c,w,h){c.fillStyle='#4a2a24';c.fillRect(0,0,w,h);var r=rng(9);
  for(var y=0;y<h;y+=32)for(var x=-64;x<w;x+=64){var ox=((y/32)%2)*32,v=r();c.fillStyle='rgb('+(118+v*40|0)+','+(58+v*20|0)+','+(44+v*14|0)+')';c.fillRect(x+ox+3,y+3,58,26);
    for(var k=0;k<6;k++){c.fillStyle='rgba(0,0,0,'+(r()*.18)+')';c.fillRect(x+ox+3+r()*56,y+3+r()*24,2+r()*6,2+r()*4)}}});
  t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(10,14);return t}
function corkTex(){return canvasTex(512,384,function(c,w,h){c.fillStyle='#b07a45';c.fillRect(0,0,w,h);var r=rng(4);for(var i=0;i<9000;i++){var v=r();c.fillStyle='rgba('+(v<.5?'60,30,10':'230,190,140')+','+(r()*.35)+')';c.fillRect(r()*w,r()*h,1+r()*3,1+r()*2)}
  c.strokeStyle='#6b4524';c.lineWidth=14;c.strokeRect(7,7,w-14,h-14)})}
function labelTex(txt,col,bg){return canvasTex(256,64,function(c,w,h){c.fillStyle=bg||'#f4efe2';c.fillRect(0,0,w,h);c.fillStyle=col||'#222';var fs=34;c.font='bold '+fs+'px Arial';while(c.measureText(txt).width>w-16&&fs>14){fs--;c.font='bold '+fs+'px Arial'}c.textAlign='center';c.textBaseline='middle';c.fillText(txt,w/2,h/2+2)})}
function markTex(kind){return canvasTex(256,256,function(c,w,h){c.lineCap='round';
  if(kind==='x'){c.strokeStyle='rgba(220,20,20,.92)';c.lineWidth=18;c.beginPath();c.moveTo(40,40);c.lineTo(216,216);c.moveTo(216,40);c.lineTo(40,216);c.stroke();
    c.save();c.translate(128,190);c.rotate(-.18);c.strokeStyle='rgba(200,20,20,.95)';c.lineWidth=6;c.strokeRect(-80,-22,160,44);c.fillStyle='rgba(200,20,20,.95)';c.font='bold 34px Arial';c.textAlign='center';c.textBaseline='middle';c.fillText('MISSING',0,2);c.restore()}
  else{c.strokeStyle='rgba(235,25,25,.95)';c.lineWidth=12;c.beginPath();c.ellipse(128,124,108,98,-.15,0,7);c.stroke();}})}
function collectorTex(){return canvasTex(320,400,function(c,w,h){var g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#1d2230');g.addColorStop(1,'#07080c');c.fillStyle=g;c.fillRect(0,0,w,h);
  var r=rng(2);for(var i=0;i<1600;i++){c.fillStyle='rgba(255,255,255,'+(r()*.06)+')';c.fillRect(r()*w,r()*h,2,2)}
  /* a huge truck silhouette in fog: cab, grille, stacks, claw arm */
  c.fillStyle='#020203';c.beginPath();c.moveTo(20,330);c.lineTo(20,210);c.lineTo(70,200);c.lineTo(95,120);c.lineTo(230,112);c.lineTo(260,190);c.lineTo(300,200);c.lineTo(300,330);c.closePath();c.fill();
  c.fillRect(110,70,14,60);c.fillRect(200,62,14,66);c.beginPath();c.moveTo(230,150);c.lineTo(290,70);c.lineTo(310,82);c.lineTo(296,92);c.lineTo(250,150);c.fill();
  c.beginPath();c.arc(70,330,34,0,7);c.arc(250,330,34,0,7);c.fill();
  [[120,248],[200,248]].forEach(function(p){var gg=c.createRadialGradient(p[0],p[1],0,p[0],p[1],30);gg.addColorStop(0,'rgba(255,230,120,1)');gg.addColorStop(.25,'rgba(255,180,40,.8)');gg.addColorStop(1,'rgba(255,150,0,0)');c.fillStyle=gg;c.fillRect(p[0]-30,p[1]-30,60,60)});
  c.fillStyle='rgba(255,255,255,.9)';c.font='bold 120px Arial';c.textAlign='center';c.fillText('?',160,180)})}
function skyTex(){return canvasTex(1024,512,function(c,w,h){var g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#040818');g.addColorStop(.45,'#0c1a4a');g.addColorStop(.62,'#24357a');g.addColorStop(.7,'#2a2f62');g.addColorStop(1,'#0a0c1a');c.fillStyle=g;c.fillRect(0,0,w,h);
  var r=rng(31);for(var i=0;i<900;i++){var y=r()*h*.62,s=r()<.06?2.2:1;c.fillStyle='rgba(255,255,255,'+(.25+r()*.75)*(1-y/(h*.7))+')';c.fillRect(r()*w,y,s,s)}
  /* far tree line + rooftops */
  c.fillStyle='#05070f';c.beginPath();c.moveTo(0,h);for(var x=0;x<=w;x+=8)c.lineTo(x,h*.68-18*Math.abs(Math.sin(x*.031))-10*Math.sin(x*.11)-(x%256<60?26:0));c.lineTo(w,h);c.fill()})}

/* ---------------- workshop extras ---------------- */
function buildBox(){
  var g=new T.Group(),card=std(0xb98a55,{r:.85}),card2=std(0xa47744,{r:.9}),tape=std(0xd9c08a,{r:.5});
  var L=3.6,Wd=3.9,Hh=3.2;
  box(g,L,Hh,.12,card,0,Hh/2,-Wd/2);box(g,L,Hh,.12,card,0,Hh/2,Wd/2);box(g,.12,Hh,Wd,card2,-L/2,Hh/2,0);
  box(g,L,.12,Wd,card,0,Hh,0);box(g,.5,.02,Wd+.02,tape,0,Hh+.07,0);
  var fl=box(g,.1,1.2,Wd,card2,L/2+.5,Hh-.55,0);fl.rotation.z=-.9;
  outline(g,.03);g.position.set(BOXX,0,LANE);S.add(g);E.box=g;
  var hole=new T.Mesh(new T.CircleGeometry(.6,24),new T.MeshBasicMaterial({color:0x1a0d06}));hole.rotation.x=-PI/2;hole.position.set(BOXX-.6,Hh+.08,LANE);S.add(hole);
  /* scorch mark around the hole */
  var sc=new T.Mesh(new T.CircleGeometry(1.1,24),new T.MeshBasicMaterial({color:0x2a1a0e,transparent:true,opacity:.6,depthWrite:false}));sc.rotation.x=-PI/2;sc.position.set(BOXX-.6,Hh+.075,LANE);S.add(sc);
}
function buildWorkshopExtras(){
  /* the ruler ramp from the bench up to the window sill */
  var rl=new T.Group(),len=12.3,ang=Math.atan2(8.07,9.1);
  var rt=canvasTex(64,512,function(c,w,h){c.fillStyle='#f2c418';c.fillRect(0,0,w,h);c.fillStyle='#222';for(var i=0;i<64;i++){var y=i*8;c.fillRect(0,y,i%5?10:22,2)}c.font='bold 11px Arial';for(var i=0;i<13;i++)c.fillText(i,26,i*40+6)});
  var rm=new T.Mesh(new T.BoxGeometry(3.8,.28,len),[std(0xd8a810),std(0xd8a810),std(0xffffff,{map:rt,r:.45}),std(0xd8a810),std(0xd8a810),std(0xd8a810)]);rm.castShadow=rm.receiveShadow=true;rl.add(rm);
  rl.position.set(6,8.07/2-.1,(-1.5-10.6)/2);rl.rotation.x=ang;S.add(rl);outline(rl,.03);E.ruler=rl;E.rAng=ang;
  /* clutter near the box and the window: mug, phone, screws, cable, sticky notes */
  var mug=new T.Group();cyl(mug,1.2,1.1,2.6,std(0x2a74ff,{r:.35}),0,1.3,0,28);var hnd=new T.Mesh(new T.TorusGeometry(.7,.18,10,20),std(0x2a74ff,{r:.35}));hnd.position.set(1.25,1.4,0);mug.add(hnd);
  var cof=new T.Mesh(new T.CircleGeometry(1.05,24),std(0x2a1408,{r:.2}));cof.rotation.x=-PI/2;cof.position.y=2.45;mug.add(cof);mug.position.set(-22,0,2.6);S.add(mug);outline(mug,.03);
  var ph=new T.Group();box(ph,3.2,.25,6,std(0x15171c,{r:.3,m:.4}),0,.13,0);var scr=new T.Mesh(new T.PlaneGeometry(2.9,5.6),new T.MeshBasicMaterial({color:0x0e1a33}));scr.rotation.x=-PI/2;scr.position.y=.27;ph.add(scr);ph.position.set(-6,0,4);ph.rotation.y=.4;S.add(ph);E.phone=scr;
  var r=rng(41),scm=std(0x9aa3b0,{r:.3,m:.9});for(var i=0;i<16;i++){var s=cyl(S,.12,.12,.9,scm,-14+r()*14,.15,-6+r()*18,8);s.rotation.z=PI/2;s.rotation.y=r()*6}
  var pts=[];for(var i=0;i<9;i++)pts.push(V(-24+i*2.6,.2,-9+Math.sin(i*.9)*1.6+i*.4));var cab=new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts),60,.18,8),std(0x111317,{r:.5}));cab.castShadow=true;S.add(cab);
  [[-6.5,12.5,0xffe066],[-4.2,10.8,0x7ee0a0],[-2.6,13.4,0xff9ec2]].forEach(function(n,i){var p=new T.Mesh(new T.PlaneGeometry(1.7,1.7),std(n[2],{r:.9}));p.position.set(n[0],n[1],-11.85);p.rotation.z=(i-1)*.12;S.add(p)});
}

/* ---------------- the outside: facade, ledge, garden, flowerpot lair ---------------- */
function buildOutside(){
  var G=new T.Group();S.add(G);E.out=G;
  /* sky dome */
  var sky=new T.Mesh(new T.SphereGeometry(420,32,16),new T.MeshBasicMaterial({map:skyTex(),side:T.BackSide,fog:false}));sky.position.set(OX,-20,-60);sky.rotation.y=PI*.9;G.add(sky);
  var moon=new T.Mesh(new T.CircleGeometry(11,48),new T.MeshBasicMaterial({color:0xf4f7ff,fog:false}));moon.position.set(OX+70,95,-380);moon.lookAt(OX,0,-40);G.add(moon);
  var mg=glow(G,0x9fbaff,80,OX+70,95,-379);mg.material.fog=false;mg.material.opacity=.75;
  /* facade with the workshop window (warm glow), other windows, drainpipe, gutter, ivy */
  var bm=std(0xffffff,{map:brickTex(),r:.92});var wx0=-4.5,wx1=4.5,wy0=8,wy1=18;
  box(G,120,wy0+60,1,bm,OX,wy0-30,.5);box(G,120,40,1,bm,OX,wy1+20,.5);box(G,wx0+60,wy1-wy0,1,bm,OX+(wx0-60)/2,(wy0+wy1)/2,.5);box(G,60-wx1,wy1-wy0,1,bm,OX+(wx1+60)/2,(wy0+wy1)/2,.5);
  var fr=std(0xe9e1cf,{r:.6});box(G,wx1-wx0+.8,.5,1.2,fr,OX,wy1,-.1);box(G,.5,wy1-wy0,1.2,fr,OX+wx0,13,-.1);box(G,.5,wy1-wy0,1.2,fr,OX+wx1,13,-.1);box(G,wx1-wx0,.3,.5,fr,OX,13,-.1);box(G,.3,wy1-wy0,.5,fr,OX+2.2,13,-.1);
  var inside=new T.Mesh(new T.PlaneGeometry(wx1-wx0,wy1-wy0),new T.MeshBasicMaterial({color:0x2a3a6a}));inside.position.set(OX,13,1.2);inside.rotation.y=PI;G.add(inside);
  E.winGlow=glow(G,0x8fb0ff,16,OX,13,-.4);E.winGlow.material.opacity=.35;
  /* ledge (top at y=8) */
  box(G,14,.7,6,std(0x8b8f99,{r:.85}),OX,7.65,-3);box(G,14.4,.3,.3,std(0x6c707a,{r:.9}),OX,7.25,-6.1);
  [[-26,-6],[-26,22],[24,22],[24,-6],[52,8]].forEach(function(p){if(Math.abs(p[1]-13)<2&&Math.abs(p[0])<8)return;box(G,7,9,.6,std(0x0b0f1c,{r:.3,m:.4}),OX+p[0],p[1],-.1);box(G,7.6,.5,1.2,fr,OX+p[0],p[1]-4.6,-.3);box(G,.3,9,.7,fr,OX+p[0],p[1],-.3)});
  var pipe=std(0x5a6068,{r:.4,m:.6});cyl(G,.6,.6,70,pipe,OX-11,-6,-.9,14);cyl(G,.8,.8,.6,pipe,OX-11,14,-.9,14);cyl(G,.8,.8,.6,pipe,OX-11,-2,-.9,14);cyl(G,.8,.8,.6,pipe,OX-11,-20,-.9,14);
  var ivy=new T.InstancedMesh(new T.PlaneGeometry(1.1,.9),std(0x1f5a2a,{r:.7}),900),m4=new T.Matrix4(),q=new T.Quaternion(),r=rng(13),cc=new T.Color();ivy.material.side=T.DoubleSide;
  for(var i=0;i<900;i++){var x=OX-14-r()*12*(1-r()*.3),y=GY+r()*44,z=-.3-r()*.4;if(y>-5)x=OX-11+(r()-.5)*5;q.setFromEuler(new T.Euler(r()*.8-.4,r()*.8-.4,r()*6));m4.compose(V(x,y,z),q,V(1,1,1).multiplyScalar(.6+r()*.8));ivy.setMatrixAt(i,m4);ivy.setColorAt(i,cc.setHSL(.3+r()*.06,.55,.18+r()*.16))}
  G.add(ivy);
  /* ground + path */
  var dirt=noiseTex(512,512,'#2b2118',9000,5,.35);dirt.wrapS=dirt.wrapT=T.RepeatWrapping;dirt.repeat.set(16,16);
  var gnd=new T.Mesh(new T.PlaneGeometry(400,400),std(0x2a3a1e,{r:.95}));gnd.rotation.x=-PI/2;gnd.position.set(OX,GY,-60);gnd.receiveShadow=true;G.add(gnd);
  E.pathPts=[V(OX+1.5,GY,-14),V(OX+2.2,GY,-24),V(OX+4.0,GY,-34),V(OX+5.6,GY,-42),V(OX+6,GY,-50),V(POT.x-2,GY,POT.z+2.5)];
  var pc=new T.CatmullRomCurve3(E.pathPts);E.path=pc;
  var pg=new T.Mesh(new T.TubeGeometry(pc,80,3.3,8),std(0xffffff,{map:dirt,r:.95}));pg.scale.y=.02;pg.position.y=GY*(1-.02)+.01;pg.receiveShadow=true;G.add(pg);
  /* grass: instanced bent blades that sway */
  var bl=new T.PlaneGeometry(.45,1,1,4);bl.translate(0,.5,0);var bp=bl.attributes.position;for(var i=0;i<bp.count;i++){var y=bp.getY(i);bp.setX(i,bp.getX(i)*(1-y*.92));bp.setZ(i,y*y*.35)}bl.computeVertexNormals();
  var gm=new T.MeshStandardMaterial({color:0xffffff,roughness:.8,side:T.DoubleSide});E.gU={value:0};
  gm.onBeforeCompile=function(s){s.uniforms.uT=E.gU;s.vertexShader='uniform float uT;\n'+s.vertexShader.replace('#include <begin_vertex>','vec3 transformed=vec3(position);float hh=position.y*position.y;transformed.x+=sin(uT*1.6+instanceMatrix[3].x*.35+instanceMatrix[3].z*.21)*.22*hh;transformed.z+=cos(uT*1.3+instanceMatrix[3].x*.17)*.12*hh;')};
  var NB=7500,gr=new T.InstancedMesh(bl,gm,NB),k=0;r=rng(17);
  function near(x,z){var best=1e9;for(var i=0;i<=60;i++){var p=pc.getPoint(i/60);var d=(p.x-x)*(p.x-x)+(p.z-z)*(p.z-z);if(d<best)best=d}return Math.sqrt(best)}
  while(k<NB){var x=OX-34+r()*72,z=-6-r()*86;var dp=near(x,z),dpot=Math.hypot(x-POT.x,z-POT.z);if(dp<3.4||dpot<17.2){continue}
    var hgt=(1.6+r()*3.6)*(dp<6?.75:1);q.setFromEuler(new T.Euler((r()-.5)*.3,r()*6.28,(r()-.5)*.3));m4.compose(V(x,GY,z),q,V(1+r()*.8,hgt,1));gr.setMatrixAt(k,m4);gr.setColorAt(k,cc.setHSL(.24+r()*.1,.55+r()*.2,.12+r()*.17));k++}
  gr.receiveShadow=true;G.add(gr);E.grass=gr;
  /* pebbles, toadstools, a leaf, a puddle with the moon in it */
  var pm=std(0x7d7f86,{r:.7});r=rng(23);for(var i=0;i<46;i++){var p=pc.getPoint(r());var s=new T.Mesh(new T.IcosahedronGeometry(.18+r()*.38,1),pm);s.position.set(p.x+(r()-.5)*7,GY+.1,p.z+(r()-.5)*7);s.scale.y=.55;s.castShadow=s.receiveShadow=true;s.material=std(new T.Color().setHSL(.6,.05,.12+r()*.12).getHex(),{r:.8});G.add(s)}
  [[OX+16,-40,1.4],[OX+18.5,-43,1],[OX-6,-50,1.2],[OX-3.5,-53,.8],[OX+26,-58,1.6]].forEach(function(m){var t=new T.Group();cyl(t,.35*m[2],.45*m[2],2.4*m[2],std(0xf1e8d6,{r:.7}),0,1.2*m[2],0,12);
    var cap=new T.Mesh(new T.SphereGeometry(1.3*m[2],20,10,0,PI*2,0,PI/2),std(0xd8302a,{r:.45}));cap.position.y=2.3*m[2];cap.scale.y=.7;cap.castShadow=true;t.add(cap);
    for(var j=0;j<5;j++){var d=new T.Mesh(new T.SphereGeometry(.16*m[2],8,6),std(0xfff6ea));var a=j*1.3;d.position.set(Math.cos(a)*.8*m[2],2.3*m[2]+.65*m[2],Math.sin(a)*.8*m[2]);t.add(d)}
    t.position.set(m[0],GY,m[1]);G.add(t);outline(t,.04)});
  var pud=new T.Mesh(new T.CircleGeometry(3.2,40),std(0x0a1430,{r:.05,m:.9}));pud.rotation.x=-PI/2;pud.scale.set(1.5,1,1);pud.position.set(OX-3.2,GY+.03,-31);G.add(pud);
  var pg2=glow(G,0xbcd0ff,2.6,OX-3.4,GY+.1,-31.4);pg2.material.opacity=.7;
  /* red tracks: two glowing dashed tyre lines to the pot */
  E.tracks=[];var tm=new T.MeshBasicMaterial({color:0xff2a2a});
  for(var i=0;i<70;i++){var u=i/70,p=pc.getPoint(u),tg=pc.getTangent(u),nx=-tg.z,nz=tg.x;[-1,1].forEach(function(sd){var d=new T.Mesh(new T.BoxGeometry(.45,.05,1),tm.clone());d.material.transparent=true;d.position.set(p.x+nx*1.3*sd,GY+.06,p.z+nz*1.3*sd);d.rotation.y=Math.atan2(tg.x,tg.z);G.add(d);
    var gl=i%3===0?glow(G,0xff2020,1.5,d.position.x,GY+.3,d.position.z):null;E.tracks.push({m:d,g:gl,u:u})})}
  /* fireflies */
  E.flies=[];r=rng(29);for(var i=0;i<34;i++){var f=glow(G,0xd8ff6a,.7,0,0,0);f.userData={b:V(OX-20+r()*44,GY+2+r()*9,-10-r()*70),ph:r()*10,sp:.4+r()*.6};E.flies.push(f)}
  /* ---- the upside-down flowerpot: Hunter's lair ---- */
  var tc=canvasTex(512,256,function(c,w,h){c.fillStyle='#b4562e';c.fillRect(0,0,w,h);var r=rng(8);for(var i=0;i<5000;i++){c.fillStyle='rgba('+(r()<.5?'40,10,0':'255,200,160')+','+(r()*.1)+')';c.fillRect(r()*w,r()*h,1+r()*3,1+r()*3)}for(var y=0;y<h;y+=32){c.fillStyle='rgba(60,20,5,.18)';c.fillRect(0,y,w,3)}});tc.wrapS=T.RepeatWrapping;tc.repeat.set(3,1);
  var potM=std(0xffffff,{map:tc,r:.85});potM.side=T.DoubleSide;
  var gap=.56,ring=new T.Mesh(new T.CylinderGeometry(12,16,21,72,1,true,gap/2,PI*2-gap),potM);ring.position.set(POT.x,GY+10.5,POT.z);ring.castShadow=ring.receiveShadow=true;G.add(ring);
  var lint=new T.Mesh(new T.CylinderGeometry(12,14.1,11,16,1,true,-gap/2-.02,gap+.04),potM);lint.position.set(POT.x,GY+15.5,POT.z);lint.castShadow=lint.receiveShadow=true;G.add(lint);
  var lip=new T.Mesh(new T.CylinderGeometry(16.5,16.5,3,72,1,true,gap/2+.05,PI*2-gap-.1),potM);lip.position.set(POT.x,GY+1.5,POT.z);lip.castShadow=true;G.add(lip);
  var top=new T.Mesh(new T.RingGeometry(1.8,12,56),potM);top.rotation.x=-PI/2;top.position.set(POT.x,GY+21,POT.z);top.castShadow=top.receiveShadow=true;G.add(top);
  /* crack lines on the outside */
  var crm=new T.MeshBasicMaterial({color:0x2a0e06});[[.9,3],[1.2,6],[-1.1,4]].forEach(function(c){var a=c[0],rr=16-c[1]*.2;var cr=new T.Mesh(new T.BoxGeometry(.12,c[1],.12),crm);cr.position.set(POT.x+Math.sin(a)*rr,GY+c[1]/2+2,POT.z+Math.cos(a)*rr);cr.rotation.z=.3;G.add(cr)});
  /* red glow spilling from the doorway */
  E.doorGlow=glow(G,0xff2a1a,18,POT.x,GY+4.5,POT.z+16.2);E.doorGlow.material.opacity=.55;
  /* moonbeam through the drainage hole */
  var bg=new T.CylinderGeometry(1.75,3.4,21,24,1,true);E.shaft=new T.Mesh(bg,new T.MeshBasicMaterial({color:0x7f9cff,transparent:true,opacity:.09,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide}));E.shaft.position.set(POT.x,GY+10.5,POT.z);G.add(E.shaft);
  var spot=new T.Mesh(new T.CircleGeometry(3.4,32),new T.MeshBasicMaterial({color:0x6f8cff,transparent:true,opacity:.22,blending:T.AdditiveBlending,depthWrite:false}));spot.rotation.x=-PI/2;spot.position.set(POT.x,GY+.05,POT.z);G.add(spot);
  /* lair props: brick stack with a phone radar, bolts, a hanging red lamp */
  var lp=new T.Group();cyl(lp,.08,.08,5,std(0x111111),0,2.5,0,6);var sh=new T.Mesh(new T.ConeGeometry(1.4,1.4,20,1,true),std(0x2a2c33,{r:.4,m:.6}));sh.material.side=T.DoubleSide;sh.position.y=-.2;lp.add(sh);
  var bulb=new T.Mesh(new T.SphereGeometry(.45,14,10),new T.MeshBasicMaterial({color:0xff4a3a}));bulb.position.y=-.6;lp.add(bulb);lp.position.set(POT.x-1,GY+17,POT.z-1);G.add(lp);E.lamp=lp;
  E.lampG=glow(G,0xff3020,6,POT.x-1,GY+16.3,POT.z-1);L.red=new T.PointLight(0xff3a28,2.2,46,1.5);L.red.position.set(POT.x-1,GY+15.9,POT.z-1);L.red.castShadow=true;L.red.shadow.mapSize.set(512,512);L.red.shadow.bias=-.003;S.add(L.red);
  var bst=new T.Group(),brk=[0xe8262a,0xffc21a,0x2a74ff];for(var i=0;i<3;i++){var b=box(bst,2,1.2,4,std(brk[i],{r:.35}),0,.6+i*1.2,0);for(var a=0;a<2;a++)for(var c2=0;c2<4;c2++)if(i===2)cyl(bst,.17,.17,.22,std(brk[i],{r:.35}),-.5+a*1,3.71,-1.5+c2,12)}
  bst.position.set(POT.x-9.5,GY,POT.z-4.5);bst.rotation.y=.5;G.add(bst);outline(bst,.03);
  var rad=canvasTex(256,256,function(c,w,h){c.fillStyle='#03140a';c.fillRect(0,0,w,h);c.strokeStyle='rgba(60,255,120,.55)';c.lineWidth=2;for(var i=1;i<5;i++){c.beginPath();c.arc(128,128,i*28,0,7);c.stroke()}c.beginPath();c.moveTo(128,0);c.lineTo(128,256);c.moveTo(0,128);c.lineTo(256,128);c.stroke();
    c.fillStyle='#ff3030';[[90,70],[170,100],[150,180],[60,160]].forEach(function(p){c.beginPath();c.arc(p[0],p[1],7,0,7);c.fill()})});
  var phn=new T.Group();box(phn,2.2,4,.25,std(0x15171c,{r:.3,m:.4}),0,2,0);var ps=new T.Mesh(new T.PlaneGeometry(1.9,3.6),new T.MeshBasicMaterial({map:rad}));ps.position.set(0,2,.14);phn.add(ps);
  E.radar=new T.Mesh(new T.PlaneGeometry(.06,1.6),new T.MeshBasicMaterial({color:0x7dff9a,transparent:true,opacity:.8}));E.radar.position.set(0,2,.15);E.radar.geometry.translate(0,.8,0);phn.add(E.radar);
  phn.position.set(POT.x-9.3,GY+3.6,POT.z-4.2);phn.rotation.set(-.25,.55,0);G.add(phn);var pgl=glow(G,0x4dff88,4,POT.x-9,GY+5.6,POT.z-3.5);pgl.material.opacity=.35;
  r=rng(51);for(var i=0;i<14;i++){var b=cyl(G,.18,.18,.7,std(0x9aa3b0,{r:.3,m:.9}),POT.x-10+r()*20,GY+.12,POT.z-6+r()*14,8);b.rotation.z=PI/2;b.rotation.y=r()*6}
  buildBoard();
}

/* ---------------- the pin board ---------------- */
function portrait(id,bgTop,bgBot){
  var ps=new T.Scene(),c=window.BSMakeCar(CH[id]);ps.add(c);
  var bgt=canvasTex(64,128,function(cx,w,h){var g=cx.createLinearGradient(0,0,0,h);g.addColorStop(0,bgTop);g.addColorStop(1,bgBot);cx.fillStyle=g;cx.fillRect(0,0,w,h)});ps.background=bgt;
  ps.add(new T.HemisphereLight(0xdde6ff,0x332222,.75));var k=new T.DirectionalLight(0xffffff,1.6);k.position.set(5,8,-6);ps.add(k);var rr=new T.DirectionalLight(0x99ccff,.9);rr.position.set(-6,4,6);ps.add(rr);
  var pc=new T.PerspectiveCamera(34,1,.1,100);pc.position.set(5.6,3.4,-7.4);pc.lookAt(0,.9,0);
  var rt=new T.WebGLRenderTarget(320,320);rt.texture.encoding=T.sRGBEncoding;R.setRenderTarget(rt);R.render(ps,pc);R.setRenderTarget(null);return rt.texture}
function buildBoard(){
  var B=new T.Group(),bw=14.4,bh=9.6;B.position.set(POT.x,GY+7.5,POT.z-9.5);S.add(B);E.board=B;
  box(B,bw+.8,bh+.8,.4,std(0x6b4524,{r:.7}),0,0,-.25);var cork=new T.Mesh(new T.PlaneGeometry(bw,bh),std(0xffffff,{map:corkTex(),r:.95}));cork.receiveShadow=true;B.add(cork);
  /* legs leaning on the pot wall */
  box(B,.5,8,.5,std(0x6b4524),-bw/2+1,-6.5,.5);box(B,.5,8,.5,std(0x6b4524),bw/2-1,-6.5,.5);
  var photos=[['blaze',-5.6,2.4,.08,'BLAZE',null],['shifter',-2.3,2.7,-.06,'SHIFTER',null],['police',4.2,2.6,.07,'SIREN','x'],['rally',6.2,-.2,-.1,'RALLY','x'],
              ['chrono',-6.0,-1.6,-.05,'SLOW TIME','x'],['glider',-3.4,-2.9,.1,'GLIDE','x'],['techno',3.4,-3.0,-.08,'FLIP',null],['x',5.5,-2.2+5.0,0,'X - ROCKET','o']];
  /* repositioned: X top right, collector centre */
  photos[7][1]=5.4;photos[7][2]=2.9;photos[3][1]=5.6;photos[3][2]=-1.6;photos[2][1]=3.1;photos[2][2]=-0.4;photos[6][1]=3.6;photos[6][2]=-2.9;
  E.ph={};var pinM=std(0xd8261e,{r:.3});
  photos.forEach(function(p){var g=new T.Group();g.position.set(p[1],p[2],.06);g.rotation.z=p[3];B.add(g);
    box(g,2.7,3.25,.04,std(0xf6f2e8,{r:.8}),0,-.18,0,{cast:false});
    var img=new T.Mesh(new T.PlaneGeometry(2.4,2.4),new T.MeshBasicMaterial({map:portrait(p[0],p[0]==='x'?'#3a4c78':'#5b6478',p[0]==='x'?'#c9c2b4':'#b8b0a2')}));img.position.set(0,.04,.03);g.add(img);
    var lb=new T.Mesh(new T.PlaneGeometry(2.4,.6),new T.MeshBasicMaterial({map:labelTex(p[4],'#1a1a1a','#f6f2e8')}));lb.position.set(0,-1.5,.03);g.add(lb);
    if(p[5]){var mk=new T.Mesh(new T.PlaneGeometry(p[5]==='o'?3.4:2.6,p[5]==='o'?3.4:2.6),new T.MeshBasicMaterial({map:markTex(p[5]),transparent:true,depthWrite:false}));mk.position.set(0,p[5]==='o'?-.15:0,.06);g.add(mk)}
    var pin=new T.Mesh(new T.SphereGeometry(.17,10,8),pinM);pin.position.set(0,1.32,.18);g.add(pin);
    E.ph[p[0]]=g});
  /* the collector, centre, bigger */
  var cg=new T.Group();cg.position.set(0,.2,.1);B.add(cg);E.col=cg;
  box(cg,3.7,4.6,.04,std(0xf6f2e8,{r:.8}),0,-.2,0,{cast:false});var ci=new T.Mesh(new T.PlaneGeometry(3.3,3.7),new T.MeshBasicMaterial({map:collectorTex()}));ci.position.set(0,.1,.03);cg.add(ci);
  var cl_=new T.Mesh(new T.PlaneGeometry(3.3,.62),new T.MeshBasicMaterial({map:labelTex('THE COLLECTOR','#d01818','#f6f2e8')}));cl_.position.set(0,-2.15,.03);cg.add(cl_);
  var pin=new T.Mesh(new T.SphereGeometry(.2,10,8),pinM);pin.position.set(0,1.95,.18);cg.add(pin);
  /* red strings from the collector to every photo */
  var sm_=new T.MeshBasicMaterial({color:0xc8141a});
  Object.keys(E.ph).forEach(function(k){var g=E.ph[k],a=V(0,2.15,.2),b=V(g.position.x,g.position.y+1.32,.2);var d=b.clone().sub(a),L_=d.length();
    var s=new T.Mesh(new T.CylinderGeometry(.035,.035,L_,5),sm_);s.position.copy(a).addScaledVector(d,.5);s.quaternion.setFromUnitVectors(V(0,1,0),d.normalize());B.add(s)});
  /* sticky notes and a warm clip light on the board */
  [[-1.2,4.2,'#ffe066'],[1.6,4.1,'#7ee0a0'],[-7.0,4.0,'#ff9ec2']].forEach(function(n){var p=new T.Mesh(new T.PlaneGeometry(1.1,1.1),std(new T.Color(n[2]).getHex(),{r:.9}));p.position.set(n[0],n[1],.05);p.rotation.z=(n[0]>0?.1:-.1);B.add(p)});
  L.board=new T.SpotLight(0xffd8a8,0,30,.75,.6,1.4);L.board.position.set(POT.x,GY+18,POT.z+2);L.board.target=B;S.add(L.board);
  L.colRim=new T.PointLight(0xff2020,0,8,2);L.colRim.position.set(POT.x,GY+7.7,POT.z-7.6);S.add(L.colRim);
  outline(B,.025);
}

/* ---------- X's booster ---------- */
function addBooster(c){
  var B={},g=new T.Group();g.position.set(0,1.35,2.35);c.sq.add(g);B.g=g;
  B.org=std(0xff5a1f,{r:.35,e:0xff4a10,ei:.35});var dk=std(0x2a2c33,{r:.4,m:.5}),gold=std(0xd8a24a,{r:.3,m:.8});
  var b=cyl(g,.92,.98,.9,B.org,0,0,.45,28);b.rotation.x=PI/2;var rim=cyl(g,1.02,1.02,.18,dk,0,0,.92,28);rim.rotation.x=PI/2;
  var bell=new T.Mesh(new T.CylinderGeometry(.55,.78,.42,28,1,true),gold);bell.rotation.x=-PI/2;bell.position.z=1.18;bell.material.side=T.DoubleSide;g.add(bell);
  [-1,1].forEach(function(sd){var f=box(g,.12,.62,.7,B.org,sd*1.06,.18,.45);f.rotation.z=sd*.5});box(g,.12,.7,.62,B.org,0,1.0,.4);outline(g,.04);
  B.exh=new T.Object3D();B.exh.position.set(0,0,1.45);g.add(B.exh);
  B.flame=new T.Mesh(new T.ConeGeometry(.42,1.6,18,1,true),new T.MeshBasicMaterial({color:0xff5a12,transparent:true,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide}));B.flame.rotation.x=PI/2;B.exh.add(B.flame);
  B.core=new T.Mesh(new T.ConeGeometry(.22,1,14,1,true),new T.MeshBasicMaterial({color:0xfff0a0,transparent:true,blending:T.AdditiveBlending,depthWrite:false}));B.core.rotation.x=PI/2;B.exh.add(B.core);
  B.glow=glow(B.exh,0xff7a20,3,0,0,.2);B.light=new T.PointLight(0xff8a30,0,16,2);B.light.position.z=.6;B.exh.add(B.light);
  B.heat=glow(g,0xff2a10,3.2,0,0,.5);B.heat.material.opacity=0;return B}
function setFlame(B,fl,heat,t){
  fl=Math.max(0,fl);B.flame.visible=B.core.visible=fl>.02;
  B.flame.scale.set(.5+.5*Math.min(1,fl),.25+fl,.5+.5*Math.min(1,fl));B.core.scale.set(1,.25+fl*.9,1);
  B.flame.position.z=.8*(.25+fl);B.core.position.z=.5*(.25+fl*.9);B.flame.material.opacity=B.core.material.opacity=Math.min(1,fl);
  B.glow.material.opacity=cl(fl*.6);B.glow.scale.setScalar(1.5+2*Math.min(fl,2));B.light.intensity=4*Math.min(fl,1.6);
  heat=heat||0;B.org.emissiveIntensity=.35+1.6*heat;B.heat.material.opacity=.85*heat}

/* ---- THE COLLECTOR'S CLAW v2 (from EP7 on; owner: "the gripper is really bad, add detail") ----
   Paste/concatenate into an episode script after the helpers (T, S, std, box, cyl, glow, canvasTex, outline, V, PI, mix, rng).
   CL2build() -> claw object.  CL2pose(C, {anchor, head, open, yaw, t, on, alarm}) every frame.
     anchor: where the boom comes in (outside the window / off-screen), head: wrist position (fingers hang below it, -y),
     open: 1 = fingers spread wide, 0 = closed fist, yaw: head turn (radians), alarm: 0..1 red beacons flash harder.
   Look: weathered gunmetal + scratches + rust, yellow/black hazard bands, rivets and hex bolts on every plate,
   two sagging hydraulic hoses + a chrome piston along the boom, a turntable wrist with gear teeth,
   a hexagonal armoured palm with glowing vents, red beacons, a big camera-lens EYE (bezel, glass, amber iris
   blades, pupil) and FOUR jointed fingers (3 phalanges, chrome knuckle pins, rubber grip pads, hooked steel talons,
   a mini piston on every finger). Serial plate "C-01". Scale: palm about 2.6 wide, fingers about 3 long. */
function cl2Metal(seed,base){return canvasTex(512,512,function(c,w,h){var r=rng(seed);c.fillStyle=base;c.fillRect(0,0,w,h);
  for(var i=0;i<14000;i++){var v=r();c.fillStyle='rgba('+(v<.5?'0,0,0':'255,255,255')+','+(r()*.07)+')';c.fillRect(r()*w,r()*h,1+r()*2,1+r()*2)}
  for(var i=0;i<26;i++){var x=r()*w,y=r()*h,rad=10+r()*46,g=c.createRadialGradient(x,y,0,x,y,rad);g.addColorStop(0,'rgba(120,58,22,'+(.25+r()*.35)+')');g.addColorStop(1,'rgba(120,58,22,0)');c.fillStyle=g;c.fillRect(x-rad,y-rad,rad*2,rad*2)}
  for(var i=0;i<12;i++){var x=r()*w,y=r()*h*.6;var g=c.createLinearGradient(x,y,x,y+80+r()*160);g.addColorStop(0,'rgba(140,70,25,.4)');g.addColorStop(1,'rgba(140,70,25,0)');c.fillStyle=g;c.fillRect(x,y,2+r()*5,240)}
  c.lineCap='round';for(var i=0;i<90;i++){c.strokeStyle='rgba(230,232,240,'+(.08+r()*.22)+')';c.lineWidth=.6+r()*1.4;var x=r()*w,y=r()*h,a=r()*PI,L=8+r()*60;c.beginPath();c.moveTo(x,y);c.lineTo(x+Math.cos(a)*L,y+Math.sin(a)*L);c.stroke()}
  for(var i=0;i<8;i++){c.fillStyle='rgba(10,10,12,'+(.2+r()*.3)+')';var x=r()*w,y=r()*h;c.beginPath();c.ellipse(x,y,6+r()*30,3+r()*14,r()*PI,0,PI*2);c.fill()}
  for(var y=0;y<h;y+=128){c.fillStyle='rgba(0,0,0,.35)';c.fillRect(0,y,w,3);c.fillStyle='rgba(255,255,255,.08)';c.fillRect(0,y+3,w,1)}})}
function cl2Hazard(){var t=canvasTex(512,64,function(c,w,h){c.fillStyle='#e8b712';c.fillRect(0,0,w,h);c.fillStyle='#101012';for(var x=-64;x<w+64;x+=48){c.beginPath();c.moveTo(x,0);c.lineTo(x+24,0);c.lineTo(x-8,h);c.lineTo(x-32,h);c.fill()}
  var r=rng(5);for(var i=0;i<900;i++){c.fillStyle='rgba(60,40,20,'+(r()*.35)+')';c.fillRect(r()*w,r()*h,1+r()*3,1+r()*2)}c.fillStyle='rgba(0,0,0,.4)';c.fillRect(0,0,w,3);c.fillRect(0,h-3,w,3)});t.wrapS=T.RepeatWrapping;return t}
function cl2Plate(){return canvasTex(256,96,function(c,w,h){c.fillStyle='#c9ccd2';c.fillRect(0,0,w,h);c.strokeStyle='#2a2c31';c.lineWidth=5;c.strokeRect(6,6,w-12,h-12);
  c.fillStyle='#16171b';c.font='bold 46px Arial';c.textAlign='center';c.textBaseline='middle';c.fillText('C-01',w/2,h/2+2);[[18,18],[w-18,18],[18,h-18],[w-18,h-18]].forEach(function(p){c.beginPath();c.arc(p[0],p[1],5,0,PI*2);c.fill()});
  var r=rng(3);for(var i=0;i<500;i++){c.fillStyle='rgba(90,50,20,'+(r()*.3)+')';c.fillRect(r()*w,r()*h,1+r()*3,1+r()*3)}})}
function cl2Iris(){return canvasTex(256,256,function(c,w,h){var g=c.createRadialGradient(128,128,10,128,128,128);g.addColorStop(0,'#fff6c8');g.addColorStop(.3,'#ffd84a');g.addColorStop(.72,'#ff8a10');g.addColorStop(.93,'#8a3400');g.addColorStop(1,'#1a0800');c.fillStyle=g;c.fillRect(0,0,w,h);
  c.strokeStyle='rgba(40,12,0,.8)';c.lineWidth=3;for(var i=0;i<12;i++){var a=i*PI/6;c.beginPath();c.moveTo(128+Math.cos(a)*30,128+Math.sin(a)*30);c.quadraticCurveTo(128+Math.cos(a+.4)*80,128+Math.sin(a+.4)*80,128+Math.cos(a+.25)*124,128+Math.sin(a+.25)*124);c.stroke()}
  c.fillStyle='#080200';c.beginPath();c.arc(128,128,17,0,PI*2);c.fill();c.strokeStyle='rgba(255,250,210,.9)';c.lineWidth=4;c.beginPath();c.arc(128,128,24,0,PI*2);c.stroke();c.fillStyle='rgba(255,255,255,.9)';c.beginPath();c.ellipse(104,100,12,7,-.6,0,PI*2);c.fill()})}
function cl2Bolt(par,mat,x,y,z,rx,rz,s){var b=new T.Mesh(new T.CylinderGeometry(.07*(s||1),.07*(s||1),.06,6),mat);b.position.set(x,y,z);b.rotation.set(rx||0,0,rz||0);par.add(b);return b}

function CL2build(){
  var C={},S_=S,tm=cl2Metal(17,'#41454e'),tm2=cl2Metal(29,'#2c2f36');tm.wrapS=tm.wrapT=tm2.wrapS=tm2.wrapT=T.RepeatWrapping;
  var M=std(0xffffff,{map:tm,r:.5,m:.65}),Md=std(0xffffff,{map:tm2,r:.55,m:.6}),chrome=std(0xdfe3ea,{r:.16,m:1}),
      steel=std(0x9ea4ad,{r:.3,m:.95}),rub=std(0x141416,{r:.95}),haz=std(0xffffff,{map:cl2Hazard(),r:.6,m:.2}),
      bolt=std(0x8d929b,{r:.35,m:.9}),hose=std(0x1a1b1f,{r:.7,m:.1}),vent=std(0x1a0800,{e:0xff5a10,ei:1.4,r:.6});
  C.mats={vent:vent};
  /* boom: three octagonal telescoping tubes + collars with bolts + hazard band */
  C.segs=[];[.78,.62,.48].forEach(function(r_,i){var g=new T.Group(),m=new T.Mesh(new T.CylinderGeometry(r_,r_,1,8),i===1?Md:M);m.castShadow=true;g.add(m);
    var col=new T.Mesh(new T.CylinderGeometry(r_+.12,r_+.12,.09,8),steel);col.castShadow=true;g.add(col);col.userData.collar=true;
    for(var k=0;k<8;k++){var a=k*PI/4+PI/8;cl2Bolt(col,bolt,Math.cos(a)*(r_+.13),0,Math.sin(a)*(r_+.13),0,PI/2).rotation.y=-a}
    S_.add(g);C.segs.push({g:g,tube:m,col:col,r:r_})});
  C.band=new T.Mesh(new T.CylinderGeometry(.81,.81,1,8,1,true),haz);S_.add(C.band);
  /* main piston along the first section */
  C.pBody=new T.Mesh(new T.CylinderGeometry(.2,.2,1,12),Md);C.pRod=new T.Mesh(new T.CylinderGeometry(.09,.09,1,10),chrome);S_.add(C.pBody);S_.add(C.pRod);
  /* hoses (rebuilt every frame as tubes) */
  C.hoses=[0,1].map(function(i){var m=new T.Mesh(new T.BufferGeometry(),hose);m.castShadow=true;S_.add(m);return m});
  /* head */
  var head=new T.Group();S_.add(head);C.head=head;
  var wrist=new T.Group();head.add(wrist);C.wrist=wrist;
  cyl(wrist,.55,.62,.7,Md,0,1.55,0,16);cyl(wrist,.9,.9,.28,steel,0,1.12,0,32);
  for(var k=0;k<24;k++){var a=k*PI/12;var tth=box(wrist,.12,.26,.16,M,Math.cos(a)*.93,1.12,Math.sin(a)*.93);tth.rotation.y=-a}
  var hous=new T.Mesh(new T.CylinderGeometry(1.25,1.42,1.25,6),M);hous.position.y=.35;hous.rotation.y=PI/6;hous.castShadow=true;head.add(hous);
  var cap=new T.Mesh(new T.CylinderGeometry(.95,1.25,.32,6),Md);cap.position.y=1.12;cap.rotation.y=PI/6;head.add(cap);
  var skirt=new T.Mesh(new T.CylinderGeometry(1.42,1.2,.34,6),Md);skirt.position.y=-.45;skirt.rotation.y=PI/6;head.add(skirt);
  var bandH=new T.Mesh(new T.CylinderGeometry(1.36,1.36,.2,6,1,true),haz);bandH.position.y=-.16;bandH.rotation.y=PI/6;head.add(bandH);
  /* armour plates with rivets + glowing vents on each side face */
  C.vents=[];for(var f=0;f<6;f++){var a=f*PI/3,nx=Math.sin(a),nz=Math.cos(a);var pl=new T.Group();pl.position.set(nx*1.17,.42,nz*1.17);pl.rotation.y=a;head.add(pl);
    if(f===0)continue;  /* front face holds the eye */
    box(pl,1.05,.8,.08,Md,0,0,.04);[[-.42,.32],[.42,.32],[-.42,-.32],[.42,-.32]].forEach(function(p){cl2Bolt(pl,bolt,p[0],p[1],.1,PI/2,0,.8)});
    for(var v=0;v<3;v++){var vs=box(pl,.62,.07,.04,vent,0,-.18+v*.15,.1,{cast:false});C.vents.push(vs)}}
  /* serial plate on the back face */
  var plate=new T.Mesh(new T.PlaneGeometry(.9,.34),new T.MeshStandardMaterial({map:cl2Plate(),roughness:.5,metalness:.6}));plate.position.set(0,.88,-1.12);plate.rotation.y=PI;head.add(plate);
  /* beacons */
  C.beac=[];[[-1,1],[1,1]].forEach(function(s){var a=s[0]*PI/3;var b=new T.Group();b.position.set(Math.sin(a)*.9,1.33,Math.cos(a)*.9);head.add(b);
    cyl(b,.13,.16,.1,steel,0,0,0,12);var dome=new T.Mesh(new T.SphereGeometry(.14,16,10,0,PI*2,0,PI/2),new T.MeshStandardMaterial({color:0x550000,emissive:0xff1010,emissiveIntensity:1,roughness:.3}));dome.position.y=.05;b.add(dome);
    var g=glow(b,0xff2018,1.4,0,.15,0);C.beac.push({dome:dome,g:g})});
  /* the EYE: bezel ring, bolts, dark glass, iris, pupil glint, lens hood */
  var eye=new T.Group();eye.position.set(0,.36,1.2);head.add(eye);C.eye=eye;
  var bez=new T.Mesh(new T.TorusGeometry(.58,.11,12,32),steel);bez.position.z=.08;eye.add(bez);
  var hood=new T.Mesh(new T.CylinderGeometry(.66,.62,.32,24,1,true),Md);hood.rotation.x=PI/2;hood.position.z=.1;hood.material=Md;eye.add(hood);
  for(var k=0;k<8;k++){var a=k*PI/4;cl2Bolt(eye,bolt,Math.cos(a)*.58,Math.sin(a)*.58,.2,PI/2,0,.75)}
  var iris=new T.Mesh(new T.CircleGeometry(.5,40),new T.MeshBasicMaterial({map:cl2Iris()}));iris.position.z=.02;eye.add(iris);C.iris=iris;
  C.blades=[];for(var k=0;k<8;k++){var bl=new T.Mesh(new T.RingGeometry(.43,.53,6,1,0,PI/4+.05),std(0x15161a,{r:.4,m:.8}));bl.rotation.z=k*PI/4;bl.position.z=.04;eye.add(bl);C.blades.push(bl)}
  var glass=new T.Mesh(new T.SphereGeometry(.52,24,12,0,PI*2,0,PI/2.6),new T.MeshStandardMaterial({color:0x8090a0,roughness:.05,metalness:.2,transparent:true,opacity:.12}));glass.rotation.x=PI/2;glass.position.z=-.05;eye.add(glass);
  C.eyeG=glow(eye,0xffa818,2.8,0,0,.4);C.eyeL=new T.PointLight(0xffb030,2.2,14,1.6);C.eyeL.position.set(0,-.4,.8);eye.add(C.eyeL);
  C.spot=new T.SpotLight(0xffe0a0,2.6,24,.55,.5,1.3);C.spot.position.set(0,-.6,0);head.add(C.spot);C.spotT=new T.Object3D();C.spotT.position.set(0,-10,.6);head.add(C.spotT);C.spot.target=C.spotT;
  /* palm underside: hub + 4 finger mounts */
  cyl(head,.55,.72,.3,steel,0,-.72,0,20);cyl(head,.22,.22,.2,chrome,0,-.92,0,16);
  C.fing=[];for(var i=0;i<4;i++){var root=new T.Group();root.rotation.y=i*PI/2+PI/4;head.add(root);
    var mount=new T.Group();mount.position.set(0,-.62,1.02);root.add(mount);
    box(mount,.56,.4,.5,Md,0,0,-.05);cyl(mount,.17,.17,.66,chrome,0,0,0,12).rotation.z=PI/2;
    var segs=[],par=mount,L=[1.15,.95,.7],Wd=[.42,.36,.3];
    for(var s=0;s<3;s++){var j=new T.Group();if(s>0)j.position.y=-L[s-1];par.add(j);
      var bone=box(j,Wd[s],L[s],Wd[s]*.95,s%2?M:Md,0,-L[s]/2,0);
      box(j,Wd[s]*.7,L[s]*.72,.07,rub,0,-L[s]/2,-Wd[s]*.5,{cast:false});                     /* grip pad on the inside */
      box(j,Wd[s]+.04,.1,Wd[s]+.02,haz,0,-L[s]*.18,0,{cast:false});                            /* hazard ring */
      cl2Bolt(j,bolt,0,-L[s]*.55,Wd[s]*.49,PI/2,0,.8);
      if(s>0){var pin=cyl(j,.13,.13,Wd[s]+.14,chrome,0,0,0,12);pin.rotation.z=PI/2;[-1,1].forEach(function(sd){cyl(j,.15,.15,.04,steel,sd*(Wd[s]/2+.08),0,0,6).rotation.z=PI/2})}
      if(s===2){var tal=new T.Group();tal.position.y=-L[s];j.add(tal);var cone=new T.Mesh(new T.ConeGeometry(.15,.62,8),steel);cone.rotation.x=PI-.55;cone.position.set(0,-.24,-.12);cone.castShadow=true;tal.add(cone)}
      segs.push(j);par=j}
    /* mini piston on the back of every finger */
    var pb=new T.Mesh(new T.CylinderGeometry(.07,.07,.5,8),Md),pr=new T.Mesh(new T.CylinderGeometry(.04,.04,.5,8),chrome);S_.add(pb);S_.add(pr);
    C.fing.push({root:root,mount:mount,segs:segs,pb:pb,pr:pr,L:L})}
  C.cables=[];
  outline(head,.04);C.segs.forEach(function(s){outline(s.g,.04)});
  return C}

function cl2Seg(m,a,b,scaleR){var d=b.clone().sub(a),L=d.length();m.position.copy(a).addScaledVector(d,.5);m.scale.set(scaleR||1,Math.max(.01,L),scaleR||1);m.quaternion.setFromUnitVectors(V(0,1,0),d.normalize())}
function cl2Tube(m,pts,r){m.geometry.dispose();m.geometry=new T.TubeGeometry(new T.CatmullRomCurve3(pts),40,r,8,false)}

function CL2pose(C,o){
  var on=o.on!==false,t=o.t||0,A=o.anchor,hp=o.head,open=o.open==null?1:o.open;
  C.head.visible=on;C.band.visible=on;C.pBody.visible=C.pRod.visible=on;
  C.hoses.forEach(function(h){h.visible=on});C.cables.forEach(function(h){h.visible=on});C.segs.forEach(function(s){s.g.visible=on});
  C.fing.forEach(function(f){f.pb.visible=f.pr.visible=on});C.eyeL.intensity=on?2.4:0;C.spot.intensity=on?2.8:0;if(!on)return;
  C.head.position.copy(hp);C.head.rotation.set(0,o.yaw||0,0);
  /* boom: wrist top -> anchor, three sections overlap like a telescope */
  var top=hp.clone().add(V(0,1.85,0)),d=top.clone().sub(A);
  [0,1,2].forEach(function(i){var s=C.segs[i],a=A.clone().addScaledVector(d,i*.3),b=A.clone().addScaledVector(d,Math.min(1,(i+1)*.36));
    cl2Seg(s.tube,a,b);s.col.position.copy(b);s.col.quaternion.copy(s.tube.quaternion)});
  cl2Seg(C.band,A.clone().addScaledVector(d,.06),A.clone().addScaledVector(d,.2));
  /* main piston: offset to one side of the boom */
  var dn=d.clone().normalize(),side=V(0,1,0).cross(dn);if(side.lengthSq()<1e-4)side=V(1,0,0);side.normalize().multiplyScalar(.95);
  var pa=A.clone().addScaledVector(d,.04).add(side),pm=A.clone().addScaledVector(d,.28).add(side),pe=A.clone().addScaledVector(d,.5).add(side.clone().multiplyScalar(.75));
  cl2Seg(C.pBody,pa,pm);cl2Seg(C.pRod,pm,pe);
  /* hoses sag between anchor and wrist, swaying a little */
  [0,1].forEach(function(i){var sd=side.clone().multiplyScalar(i?-.7:.55),pts=[];for(var k=0;k<=6;k++){var u=k/6,p=A.clone().addScaledVector(d,u).add(sd.clone().multiplyScalar(Math.sin(PI*u)*.8+.3));
    p.y-=Math.sin(PI*u)*(1.1+.25*i)+.12*Math.sin(t*2.2+u*5+i);pts.push(p)}pts.push(top.clone().add(sd.clone().multiplyScalar(.35)).add(V(0,-.3,0)));cl2Tube(C.hoses[i],pts,.11-.02*i)});
  /* fingers: open = spread + straight, closed = curled */
  var curl=1-open;C.fing.forEach(function(f,i){var tw=.04*Math.sin(t*3+i*1.7);
    f.mount.rotation.x=mix(-.95,.32,curl)+tw;f.segs[1].rotation.x=mix(.12,.85,curl);f.segs[2].rotation.x=mix(.18,.95,curl)});
  /* piston from the palm to the first phalanx (world matrices must be fresh: frames are filmed out of order) */
  C.head.updateMatrixWorld(true);C.fing.forEach(function(f){var a=V(0,.22,.62).applyMatrix4(f.root.matrixWorld),b=V(0,-.55,.12).applyMatrix4(f.segs[0].matrixWorld),m=a.clone().lerp(b,.5);
    cl2Seg(f.pb,a,m);cl2Seg(f.pr,m,b)});
  /* eye: iris breathes, blades close when it focuses (small open), flicker */
  var foc=o.focus==null?0:o.focus;C.blades.forEach(function(bl,k){bl.rotation.z=k*PI/4+.25*foc;bl.scale.setScalar(1+.0)});C.iris.scale.setScalar(1-.28*foc+.03*Math.sin(t*5));
  C.eyeG.material.opacity=.7+.3*Math.sin(t*11)*(.6+.4*Math.sin(t*2.3));C.eyeG.scale.setScalar(2.4+1.2*foc);
  /* beacons rotate their flash, vents pulse */
  var al=o.alarm||0;C.beac.forEach(function(b,i){var f=Math.max(0,Math.sin(t*(5+5*al)+i*PI));b.dome.material.emissiveIntensity=.3+1.6*f;b.g.material.opacity=f*(.5+.5*al);b.g.scale.setScalar(1.1+1.2*f)});
  C.mats.vent.emissiveIntensity=1.0+.6*Math.sin(t*4)+.8*al}

/* ---- GRABBERS: the Collector's mini claw-bots (same look as the claw: gunmetal, hazard band, iris eye, jointed talons).
   CL2grabber() -> {g, legs, eye, eyeG}; CL2walk(G, t, speed, on) animates the legs (call after placing G.g). Size about 1.6 across. */
function CL2grabber(){
  if(!CL2grabber.M){var tm=cl2Metal(41,'#3c4048');tm.wrapS=tm.wrapT=T.RepeatWrapping;CL2grabber.M={b:std(0xffffff,{map:tm,r:.5,m:.65}),d:std(0x24272d,{r:.5,m:.6}),s:std(0x9ea4ad,{r:.3,m:.95}),
    h:std(0xffffff,{map:cl2Hazard(),r:.6}),iris:new T.MeshBasicMaterial({map:cl2Iris()}),bez:std(0xc8a050,{r:.25,m:1}),ant:new T.MeshStandardMaterial({color:0x550000,emissive:0xff1010,emissiveIntensity:1.4})}}
  var M=CL2grabber.M,G={},g=new T.Group();G.g=g;var body=new T.Group();g.add(body);G.body=body;
  var hb=new T.Mesh(new T.CylinderGeometry(.55,.66,.5,6),M.b);hb.rotation.y=PI/6;hb.position.y=.85;hb.castShadow=true;body.add(hb);
  var top=new T.Mesh(new T.CylinderGeometry(.36,.55,.2,6),M.d);top.rotation.y=PI/6;top.position.y=1.2;body.add(top);
  var band=new T.Mesh(new T.CylinderGeometry(.62,.62,.1,6,1,true),M.h);band.rotation.y=PI/6;band.position.y=.66;body.add(band);
  var eye=new T.Group();eye.position.set(0,.88,.52);body.add(eye);G.eye=eye;
  var bz=new T.Mesh(new T.TorusGeometry(.22,.05,8,20),M.bez);eye.add(bz);var ir=new T.Mesh(new T.CircleGeometry(.2,20),M.iris);ir.position.z=-.01;eye.add(ir);
  G.eyeG=glow(eye,0xffb020,1.1,0,0,.15);
  var an=new T.Mesh(new T.CylinderGeometry(.025,.025,.5,6),M.s);an.position.set(.25,1.5,-.1);body.add(an);var tip=new T.Mesh(new T.SphereGeometry(.07,8,6),M.ant);tip.position.set(.25,1.77,-.1);body.add(tip);G.tip=tip;
  G.legs=[];for(var i=0;i<4;i++){var root=new T.Group();root.rotation.y=i*PI/2+PI/4;root.position.y=.72;body.add(root);
    var hip=new T.Group();hip.position.z=.5;root.add(hip);var up=box(hip,.16,.16,.75,M.d,0,0,.37);var kn=new T.Group();kn.position.z=.74;hip.add(kn);
    cyl(kn,.09,.09,.22,M.s,0,0,0,8).rotation.z=PI/2;box(kn,.13,.8,.13,M.b,0,-.4,0);var cl=new T.Mesh(new T.ConeGeometry(.07,.3,6),M.s);cl.rotation.x=PI;cl.position.y=-.92;kn.add(cl);
    G.legs.push({hip:hip,kn:kn,ph:i%2?PI:0})}
  outline(body,.03);return G}
function CL2walk(G,t,speed,on){G.g.visible=on;if(!on)return;var w=t*9*(speed||1);
  G.legs.forEach(function(L){var s=Math.sin(w+L.ph);L.hip.rotation.x=-.35+.28*Math.max(0,s);L.hip.rotation.y=.25*Math.cos(w+L.ph);L.kn.rotation.x=.35-.2*s});
  G.body.position.y=.05*Math.abs(Math.sin(w));G.eyeG.material.opacity=.75+.25*Math.sin(t*13+G.g.id);G.tip.material.emissiveIntensity=.6+1.2*Math.max(0,Math.sin(t*6+G.g.id))}

/* ---- DETAIL PASS (owner 18 Dec: "add more detail to everything") ----
   DETAIL(root): every plain MeshStandardMaterial (no texture yet) under root gets a procedural surface:
   wood grain on wood-coloured parts, painted plaster on walls, brushed metal on metal, and grime + scratches + wear
   on everything else. The texture is greyscale-ish, so it multiplies the original colour (colours stay on model).
   Tiling follows each mesh's size so a 60-unit bench and a 1-unit screw both look right.
   Skips: meshes with userData.noDetail (set on cars), textured, transparent, emissive-glowing and basic materials.
   Needs T, canvasTex, rng, PI from the episode helpers. */
var DT={};
function dtGrime(){return canvasTex(256,256,function(c,w,h){var r=rng(71);c.fillStyle='#ececec';c.fillRect(0,0,w,h);
  for(var i=0;i<7000;i++){var v=r();c.fillStyle='rgba('+(v<.6?'40,32,26':'255,255,255')+','+(r()*.07)+')';c.fillRect(r()*w,r()*h,1+r()*2,1+r()*2)}
  for(var i=0;i<18;i++){var x=r()*w,y=r()*h,rad=8+r()*40,g=c.createRadialGradient(x,y,0,x,y,rad);g.addColorStop(0,'rgba(60,45,30,'+(.06+r()*.12)+')');g.addColorStop(1,'rgba(60,45,30,0)');c.fillStyle=g;c.fillRect(x-rad,y-rad,rad*2,rad*2)}
  c.lineCap='round';for(var i=0;i<40;i++){c.strokeStyle='rgba(255,255,255,'+(.08+r()*.18)+')';c.lineWidth=.5+r();var x=r()*w,y=r()*h,a=r()*PI,L=4+r()*26;c.beginPath();c.moveTo(x,y);c.lineTo(x+Math.cos(a)*L,y+Math.sin(a)*L);c.stroke()}
  var g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(.85,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(30,20,10,.18)');c.fillStyle=g;c.fillRect(0,0,w,h)})}
function dtWood(){return canvasTex(512,256,function(c,w,h){var r=rng(23);c.fillStyle='#f0e2cf';c.fillRect(0,0,w,h);
  for(var y=0;y<h;y+=1){var k=.5+.5*Math.sin(y*.18+Math.sin(y*.031)*6);c.fillStyle='rgba(110,60,25,'+(.05+.14*k*k)+')';c.fillRect(0,y,w,1)}
  for(var i=0;i<14;i++){var x=r()*w,y=r()*h;c.strokeStyle='rgba(90,45,15,.35)';c.lineWidth=1.2;c.beginPath();c.ellipse(x,y,10+r()*16,3+r()*4,0,0,PI*2);c.stroke();c.beginPath();c.ellipse(x,y,4+r()*5,1.5,0,0,PI*2);c.stroke()}
  for(var x=0;x<w;x+=128){c.fillStyle='rgba(40,20,5,.35)';c.fillRect(x,0,2,h)}
  for(var i=0;i<3000;i++){c.fillStyle='rgba(60,30,10,'+(r()*.08)+')';c.fillRect(r()*w,r()*h,1+r()*3,1)}
  for(var i=0;i<25;i++){c.strokeStyle='rgba(255,255,255,'+(.1+r()*.15)+')';c.lineWidth=.6;var x=r()*w,y=r()*h;c.beginPath();c.moveTo(x,y);c.lineTo(x+r()*30-15,y+r()*8-4);c.stroke()}})}
function dtPlaster(){return canvasTex(256,256,function(c,w,h){var r=rng(57);c.fillStyle='#e9e9ee';c.fillRect(0,0,w,h);
  for(var i=0;i<9000;i++){var v=r();c.fillStyle='rgba('+(v<.5?'30,30,40':'255,255,255')+','+(r()*.06)+')';c.fillRect(r()*w,r()*h,1+r()*2,1+r()*2)}
  for(var i=0;i<10;i++){var x=r()*w,y=r()*h;var g=c.createLinearGradient(x,y,x,y+60+r()*120);g.addColorStop(0,'rgba(40,40,50,.10)');g.addColorStop(1,'rgba(40,40,50,0)');c.fillStyle=g;c.fillRect(x,y,3+r()*10,200)}
  c.strokeStyle='rgba(40,40,50,.18)';c.lineWidth=1;for(var i=0;i<5;i++){var x=r()*w,y=r()*h;c.beginPath();c.moveTo(x,y);for(var k=0;k<6;k++){x+=r()*14-7;y+=r()*12;c.lineTo(x,y)}c.stroke()}})}
function dtMetal(){return canvasTex(256,256,function(c,w,h){var r=rng(13);c.fillStyle='#e8eaee';c.fillRect(0,0,w,h);
  for(var y=0;y<h;y++){c.fillStyle='rgba('+(r()<.5?'0,0,0':'255,255,255')+','+(r()*.06)+')';c.fillRect(0,y,w,1)}
  for(var i=0;i<30;i++){c.strokeStyle='rgba(255,255,255,'+(.1+r()*.2)+')';c.lineWidth=.6;var x=r()*w,y=r()*h,a=r()*PI;c.beginPath();c.moveTo(x,y);c.lineTo(x+Math.cos(a)*20,y+Math.sin(a)*20);c.stroke()}
  for(var i=0;i<6;i++){var x=r()*w,y=r()*h,g=c.createRadialGradient(x,y,0,x,y,20);g.addColorStop(0,'rgba(20,20,20,.12)');g.addColorStop(1,'rgba(20,20,20,0)');c.fillStyle=g;c.fillRect(x-20,y-20,40,40)}})}
function DETAIL(root){
  DT.g=DT.g||dtGrime();DT.w=DT.w||dtWood();DT.p=DT.p||dtPlaster();DT.m=DT.m||dtMetal();
  [DT.g,DT.w,DT.p,DT.m].forEach(function(t){t.wrapS=t.wrapT=T.RepeatWrapping});
  var hsl={},n=0,cache={};
  root.traverse(function(o){
    if(!o.isMesh||o.userData.noDetail)return;var p=o;while(p){if(p.userData&&p.userData.noDetail)return;p=p.parent}
    var m=o.material;if(!m||Array.isArray(m)||m.type!=='MeshStandardMaterial'||m.map||m.transparent)return;
    if(m.emissiveIntensity>.5&&(m.emissive.r+m.emissive.g+m.emissive.b)>.3)return;
    m.color.getHSL(hsl);var kind=m.metalness>.5?'m':(hsl.h>.03&&hsl.h<.12&&hsl.s>.3&&hsl.l<.5)?'w':(hsl.h>.55&&hsl.h<.7&&hsl.l<.35&&m.roughness>.8)?'p':'g';
    if(!o.geometry.boundingBox)o.geometry.computeBoundingBox();var b=o.geometry.boundingBox,sx=(b.max.x-b.min.x)*o.scale.x,sy=(b.max.y-b.min.y)*o.scale.y,sz=(b.max.z-b.min.z)*o.scale.z;
    var big=Math.max(sx,sy,sz),rep=Math.max(1,Math.round(big/(kind==='w'?14:kind==='p'?9:5)));
    var key=kind+rep,tex=cache[key];if(!tex){tex=DT[kind].clone();tex.needsUpdate=true;tex.repeat.set(rep,kind==='w'?Math.max(1,Math.round(rep/3)):rep);cache[key]=tex}
    var mm=m.clone();mm.map=tex;if(kind==='m')mm.roughness=Math.max(.25,m.roughness);o.material=mm;n++});
  return n}

/* ================= EPISODE 7: "The Trap" (path A: set a trap for the Collector) =================
   Cross-cut: LAIR (B-story: the Engine, stolen abilities in glass tubes, Rally drained grey, the Grabber rack, the Collector's
   eye in the dark) <-> WORKSHOP (A-story: tape-star trap under the desk lamp, Blaze as bait, Hunter's LOCK ON, X's rocket ram).
   Twist: the captured claw's eye wakes up: "Cute trap. But you didn't catch me... I caught YOU." Grabbers pour in. FREEZE 52.4.
   Storyboard: ep7/storyboard.md. Assembled by build_ep7.py: ep6 base (workshop, cars, outside) + ep7_talk.js + claw_v2.js + detail_pass.js + this. */
var E7={},LX=-300,B0=V(1,0,-2),FREEZE7=52.4;
var H_=-PI/2,W_=PI/2;
function kp(keys,t){var i=0;while(i<keys.length-2&&t>keys[i+1][0])i++;var a=keys[i],b=keys[i+1],k=sm(seg(t,a[0],b[0]));
  var dy=b[3]-a[3];while(dy>PI)dy-=2*PI;while(dy<-PI)dy+=2*PI;return {x:mix(a[1],b[1],k),z:mix(a[2],b[2],k),yaw:a[3]+dy*k,k:k,i:i}}
function yawTo(dx,dz){return Math.atan2(-dx,-dz)}
/* cast keyframes [t,x,z,yaw]   (forward = (-sin yaw, -cos yaw) for every car) */
var YXB=yawTo(7,-6),YB=yawTo(7,-8);
var XK=[[0,-6,4,YXB],[21.3,-6,4,YXB],[22.4,-4.6,3.2,YXB],[34.8,-4.6,3.2,YXB],[35.75,-.4,-.2,YXB],[36.1,-.2,-.4,YXB],[37.6,-1.0,5.6,yawTo(3.4,-8.6)],[49.6,-1.0,5.6,yawTo(3.4,-8.6)],[50.8,-.8,2.6,yawTo(0,-1)],[60,-.8,2.6,yawTo(0,-1)]];
var BK=[[0,-7,8,YB],[17.3,-7,8,YB],[18.9,B0.x,B0.z,YB],[19.4,B0.x,B0.z,PI],[21.0,B0.x,B0.z,PI],[22.2,B0.x+.8,B0.z+1.2,yawTo(-1.8,2.2)],[28.4,B0.x+.8,B0.z+1.2,yawTo(-1.8,2.2)],[29.3,B0.x,B0.z+.2,PI],[33.0,B0.x,B0.z+.2,PI],[33.35,-4.2,2.6,yawTo(-1,1)],[36.4,-4.2,2.6,yawTo(-1,1)],[37.0,-3.2,1.2,yawTo(4,-3)],[49.6,-3.2,1.2,yawTo(4,-3)],[50.8,-3.4,2.8,yawTo(.3,-1)],[60,-3.4,2.8,yawTo(.3,-1)]];
var SK=[[0,9,1,yawTo(-8,-3)],[33.0,9,1,yawTo(-8,-3)],[33.25,9.8,1.4,yawTo(-8,-3)],[36.6,9.8,1.4,yawTo(-8,-3)],[37.6,4.4,.4,yawTo(-3,-1)],[49.6,4.4,.4,yawTo(-3,-1)],[50.8,2.0,3.0,yawTo(-.4,-1)],[60,2.0,3.0,yawTo(-.4,-1)]];
var HP=V(13,3.75,-8.5),YH=yawTo(B0.x-13,B0.z+8.5);
function clawPos7(t){
  var P=[[0,4.5,17,-26],[29.4,4.5,16,-22],[30.6,3,11.5,-9.5],[32.0,1.3,6.2,-2.4],[33.0,1.3,6.0,-2.3],[33.5,1.3,3.4,-2.3],[35.8,1.3,3.4,-2.3],[36.05,2.4,1.55,-3.0],[60,2.4,1.55,-3.0]];
  var i=0;while(i<P.length-2&&t>P[i+1][0])i++;var a=P[i],b=P[i+1],k=sm(seg(t,a[0],b[0]));
  var p=V(mix(a[1],b[1],k),mix(a[2],b[2],k),mix(a[3],b[3],k));if(t>30.6&&t<33)p.y+=.15*Math.sin(t*3);if(t>33.5&&t<35.8)p.x+=.12*Math.sin(t*31)*(1-seg(t,33.5,35));return p}
var ANCH7=V(6,15,-24);

/* ---------------- LAIR (B-story set) ---------------- */
function corrTex(){return canvasTex(512,256,function(c,w,h){var r=rng(77);for(var x=0;x<w;x++){var k=.5+.5*Math.sin(x*.25);c.fillStyle='rgb('+Math.round(40+30*k)+','+Math.round(44+30*k)+','+Math.round(46+28*k)+')';c.fillRect(x,0,1,h)}
  for(var i=0;i<30;i++){var x=r()*w,y=r()*h*.5,g=c.createLinearGradient(x,y,x,y+120);g.addColorStop(0,'rgba(120,60,20,.5)');g.addColorStop(1,'rgba(120,60,20,0)');c.fillStyle=g;c.fillRect(x,y,3+r()*8,130)}
  c.fillStyle='rgba(0,0,0,.5)';for(var y=12;y<h;y+=120){for(var x=8;x<w;x+=32){c.beginPath();c.arc(x,y,2.5,0,7);c.fill()}}})}
function concreteTex(){return canvasTex(512,512,function(c,w,h){var r=rng(5);c.fillStyle='#4a4a48';c.fillRect(0,0,w,h);for(var i=0;i<16000;i++){var v=r();c.fillStyle='rgba('+(v<.5?'0,0,0':'255,255,255')+','+(r()*.09)+')';c.fillRect(r()*w,r()*h,1+r()*3,1+r()*3)}
  for(var i=0;i<14;i++){var x=r()*w,y=r()*h,rad=20+r()*70,g=c.createRadialGradient(x,y,0,x,y,rad);g.addColorStop(0,'rgba(10,10,8,.55)');g.addColorStop(1,'rgba(10,10,8,0)');c.fillStyle=g;c.fillRect(x-rad,y-rad,rad*2,rad*2)}
  c.strokeStyle='rgba(0,0,0,.45)';c.lineWidth=2;for(var x=0;x<=w;x+=128){c.beginPath();c.moveTo(x,0);c.lineTo(x,h);c.stroke();c.beginPath();c.moveTo(0,x);c.lineTo(w,x);c.stroke()}
  c.strokeStyle='rgba(0,0,0,.35)';c.lineWidth=1.2;for(var i=0;i<8;i++){var x=r()*w,y=r()*h;c.beginPath();c.moveTo(x,y);for(var k=0;k<7;k++){x+=r()*30-15;y+=r()*20;c.lineTo(x,y)}c.stroke()}})}
function treadTex(){var t=canvasTex(64,512,function(c,w,h){c.fillStyle='#141416';c.fillRect(0,0,w,h);c.fillStyle='#26272b';for(var y=0;y<h;y+=32){c.beginPath();c.moveTo(0,y);c.lineTo(w/2,y+14);c.lineTo(w,y);c.lineTo(w,y+10);c.lineTo(w/2,y+24);c.lineTo(0,y+10);c.fill()}});t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(1,6);return t}
function abilityLabel(txt,col){return canvasTex(256,80,function(c,w,h){c.fillStyle='#16171a';c.fillRect(0,0,w,h);c.strokeStyle=col;c.lineWidth=4;c.strokeRect(5,5,w-10,h-10);c.fillStyle=col;var fs=40;c.font='bold '+fs+'px Arial';while(c.measureText(txt).width>w-30&&fs>14){fs--;c.font='bold '+fs+'px Arial'}c.textAlign='center';c.textBaseline='middle';c.fillText(txt,w/2,h/2+2)})}
function buildLair(){
  var g=new T.Group();g.position.set(LX,0,0);S.add(g);E7.lair=g;
  var conc=concreteTex();conc.wrapS=conc.wrapT=T.RepeatWrapping;conc.repeat.set(4,4);
  var fl=new T.Mesh(new T.PlaneGeometry(110,110),new T.MeshStandardMaterial({map:conc,roughness:.85,metalness:.1}));fl.rotation.x=-PI/2;fl.receiveShadow=true;g.add(fl);
  var ct=corrTex();ct.wrapS=T.RepeatWrapping;ct.repeat.set(8,1);var cm=new T.MeshStandardMaterial({map:ct,roughness:.6,metalness:.6});
  [[0,16,-34,90,32,0],[-40,16,0,90,32,PI/2],[40,16,0,90,32,-PI/2]].forEach(function(w){var m=new T.Mesh(new T.PlaneGeometry(w[3],w[4]),cm);m.position.set(w[0],w[1],w[2]);m.rotation.y=w[5];m.receiveShadow=true;g.add(m)});
  /* steel beams overhead */
  var beam=std(0x2a2c30,{r:.5,m:.7});for(var i=0;i<5;i++){box(g,90,1.2,1,beam,0,24,-28+i*12);}
  /* THE ENGINE */
  var EN=new T.Group();EN.position.set(0,0,-14);g.add(EN);E7.engine=EN;
  var hz=std(0xffffff,{map:cl2Hazard(),r:.6});cyl(EN,6.6,7,1,std(0x2c2f35,{r:.5,m:.7}),0,.5,0,40);var hr=new T.Mesh(new T.CylinderGeometry(7.02,7.02,.4,40,1,true),hz);hr.position.y=.75;EN.add(hr);
  cyl(EN,3.2,3.6,1.6,std(0x3a3d44,{r:.4,m:.8}),0,1.8,0,32);cyl(EN,3.2,2.6,1.4,std(0x3a3d44,{r:.4,m:.8}),0,12.4,0,32);
  E7.core=new T.Mesh(new T.CylinderGeometry(1.5,1.5,9,32),new T.MeshStandardMaterial({color:0x111111,emissive:0xff8a20,emissiveIntensity:1.6}));E7.core.position.y=7;EN.add(E7.core);
  var gl=new T.Mesh(new T.CylinderGeometry(2.5,2.5,9.4,32,1,true),new T.MeshStandardMaterial({color:0x9fd8ff,roughness:.05,metalness:.1,transparent:true,opacity:.22,side:T.DoubleSide}));gl.position.y=7;EN.add(gl);
  for(var k=0;k<4;k++){var ring=new T.Mesh(new T.TorusGeometry(2.62,.16,10,40),std(0x8a8f99,{r:.3,m:.9}));ring.rotation.x=PI/2;ring.position.y=3+k*2.7;EN.add(ring)}
  for(var k=0;k<6;k++){var a=k*PI/3;cyl(EN,.22,.22,10,std(0x5a5e66,{r:.35,m:.85}),Math.cos(a)*3.1,7,Math.sin(a)*3.1,10)}
  E7.coreG=glow(EN,0xffa040,14,0,7,0);E7.coreL=new T.PointLight(0xff9a40,2.2,40,1.5);E7.coreL.position.set(0,7,4);EN.add(E7.coreL);
  /* the ability tubes in an arc, one EMPTY labelled ROCKET */
  var AB=[['RALLY','#ff8a20',0xff8a20],['SIREN','#4a8cff',0x4a8cff],['SLOW TIME','#b070ff',0xb070ff],['ROCKET','#ff3030',0],['SMOOTH','#40e0e0',0x40e0e0],['SKY LAUNCH','#8fd0ff',0x8fd0ff],['FLIP','#50e060',0x50e060]];
  E7.tubes=[];AB.forEach(function(ab,i){var a=-1.05+i*.35,tg=new T.Group();tg.position.set(Math.sin(a)*12,0,-14+Math.cos(a)*12);tg.rotation.y=a;g.add(tg);
    cyl(tg,1.4,1.6,.8,std(0x2c2f35,{r:.5,m:.7}),0,.4,0,20);cyl(tg,1.25,1.25,.35,std(0x8a8f99,{r:.3,m:.9}),0,5.3,0,20);
    var gt=new T.Mesh(new T.CylinderGeometry(1.1,1.1,4.3,24,1,true),new T.MeshStandardMaterial({color:0xcfe8ff,roughness:.05,transparent:true,opacity:.2,side:T.DoubleSide}));gt.position.y=3;tg.add(gt);
    for(var k=0;k<3;k++)cyl(tg,.05,.05,4.3,std(0x8a8f99,{r:.3,m:.9}),Math.cos(k*2.1)*1.12,3,Math.sin(k*2.1)*1.12,6);
    var pl=new T.Mesh(new T.PlaneGeometry(2.4,.75),new T.MeshBasicMaterial({map:abilityLabel(ab[0],ab[1])}));pl.position.set(0,.45,1.62);tg.add(pl);
    var tb={g:tg,col:ab[2],name:ab[0]};
    if(ab[2]){tb.orb=new T.Mesh(new T.SphereGeometry(.62,24,16),new T.MeshStandardMaterial({color:0x111111,emissive:ab[2],emissiveIntensity:.8}));tb.orb.position.y=3;tg.add(tb.orb);tb.og=glow(tg,ab[2],4,0,3,0);
      tb.l=new T.PointLight(ab[2],.9,10,2);tb.l.position.set(0,3,1.5);tg.add(tb.l)}
    else{tb.warn=glow(tg,0xff2020,2.2,0,.45,1.75)}
    /* pipe from the tube to the engine */
    var p0=V(Math.sin(a)*12,1,-14+Math.cos(a)*12),p2=V(Math.sin(a)*3.5,1.6,-14+Math.cos(a)*3.5),p1=p0.clone().lerp(p2,.5).add(V(0,-.6,0));
    var pipe=new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3([p0,p1,p2]),24,.3,10),std(0x3a3d44,{r:.4,m:.8}));pipe.castShadow=true;g.add(pipe);
    E7.tubes.push(tb)});
  /* Rally hanging grey from the hook */
  var hook=new T.Group();hook.position.set(6,24,-4);g.add(hook);E7.hook=hook;var chm=std(0x6a6e76,{r:.35,m:.9});
  for(var k=0;k<14;k++){var lk=new T.Mesh(new T.TorusGeometry(.32,.09,6,12),chm);lk.position.y=-k*.62;lk.rotation.y=k%2?PI/2:0;hook.add(lk)}
  var hk=new T.Mesh(new T.TorusGeometry(.7,.2,8,16,PI*1.4),chm);hk.position.y=-9.3;hk.rotation.z=PI*.8;hook.add(hk);
  E7.lamp=new T.SpotLight(0xdfe6ff,3.2,40,.42,.5,1.2);E7.lamp.position.set(6,23,2);E7.lamp.castShadow=true;E7.lamp.shadow.mapSize.set(1024,1024);g.add(E7.lamp);E7.lampT=new T.Object3D();E7.lampT.position.set(6,0,-4);g.add(E7.lampT);E7.lamp.target=E7.lampT;
  var shade=new T.Mesh(new T.ConeGeometry(1.4,1.2,20,1,true),std(0x2a2c30,{r:.5,m:.6}));shade.material.side=T.DoubleSide;shade.position.set(6,23.4,2);g.add(shade);glow(g,0xdfe6ff,3,6,22.8,2);
  /* monitor wall: live feed of the workshop (render target) */
  E7.rt=new T.WebGLRenderTarget(320,240);var scan=canvasTex(128,128,function(c,w,h){for(var y=0;y<h;y+=3){c.fillStyle='rgba(0,0,0,.35)';c.fillRect(0,y,w,1)}c.fillStyle='#ff2020';c.beginPath();c.arc(14,14,6,0,7);c.fill();c.fillStyle='#fff';c.font='bold 11px Arial';c.fillText('LIVE',24,18)});
  var MON=new T.Group();MON.position.set(-15,0,-6);MON.rotation.y=.75;g.add(MON);E7.mon=MON;var cas=std(0x1c1d21,{r:.6,m:.3});
  for(var r_=0;r_<2;r_++)for(var c_=0;c_<3;c_++){var x=(c_-1)*4.4,y=4.2+r_*3.4;box(MON,4.2,3.2,2.4,cas,x,y,-1.2);
    var sc=new T.Mesh(new T.PlaneGeometry(3.6,2.7),new T.MeshBasicMaterial({map:E7.rt.texture,color:r_===0&&c_===1?0xffffff:0x9fb0a0}));sc.position.set(x,y,.02);MON.add(sc);
    var ov=new T.Mesh(new T.PlaneGeometry(3.6,2.7),new T.MeshBasicMaterial({map:scan,transparent:true,depthWrite:false}));ov.position.set(x,y,.03);MON.add(ov)}
  box(MON,14,2.6,3,std(0x2a2c30,{r:.5,m:.6}),0,1.3,-1);E7.monL=new T.PointLight(0x9fd8c0,1.4,14,2);E7.monL.position.set(0,6,3);MON.add(E7.monL);
  /* the COLLECTOR in the dark: giant tyre, chrome grille, two big eyes (one lit) */
  var CO=new T.Group();CO.position.set(-6,0,-27);g.add(CO);E7.col=CO;var tm=std(0xffffff,{map:treadTex(),r:.9});
  var ty=new T.Mesh(new T.CylinderGeometry(6,6,4.5,40),tm);ty.rotation.z=PI/2;ty.position.set(-9,6,2);CO.add(ty);var hubm=std(0x8a8f99,{r:.3,m:.95});var hb=cyl(CO,2.6,2.6,4.7,hubm,-9,6,2,24);hb.rotation.z=PI/2;
  for(var k=0;k<8;k++){var a=k*PI/4;var bl=cyl(CO,.3,.3,4.9,std(0x2a2c30,{r:.4,m:.8}),-9,6+Math.sin(a)*1.8,2+Math.cos(a)*1.8,8);bl.rotation.z=PI/2}
  box(CO,22,14,6,std(0x14161a,{r:.6,m:.5}),3,13,-1);var chr=std(0xc8ccd4,{r:.2,m:1});for(var k=0;k<9;k++)box(CO,.5,7,.5,chr,-1+k*1.1,10,2.4);box(CO,11,.6,.6,chr,3.4,13.6,2.4);box(CO,11,.6,.6,chr,3.4,6.4,2.4);
  E7.ceye=new T.Group();E7.ceye.position.set(10.5,14,2.6);CO.add(E7.ceye);var bz=new T.Mesh(new T.TorusGeometry(1.7,.3,12,36),std(0xc8a050,{r:.25,m:1}));E7.ceye.add(bz);
  E7.ceyeI=new T.Mesh(new T.CircleGeometry(1.55,40),new T.MeshBasicMaterial({map:cl2Iris()}));E7.ceyeI.position.z=-.02;E7.ceye.add(E7.ceyeI);E7.ceyeG=glow(E7.ceye,0xffb020,9,0,0,.6);
  var de=new T.Mesh(new T.CircleGeometry(1.55,40),std(0x1a1a1c,{r:.3,m:.6}));de.position.set(-4,14,2.6);CO.add(de);var bz2=bz.clone();bz2.position.set(-4,14,2.6);CO.add(bz2);
  E7.colRim=new T.SpotLight(0x80ffb0,2.5,60,.6,.6,1.2);E7.colRim.position.set(14,26,12);g.add(E7.colRim);E7.colRim.target=CO;
  /* Grabber rack: 3 rows of 7, asleep */
  E7.rack=[];for(var r_=0;r_<3;r_++){box(g,24,.4,.6,std(0x3a3d44,{r:.4,m:.8}),24,3.2+r_*3.3,-14);
    for(var c_=0;c_<7;c_++){var G=CL2grabber();G.g.position.set(14+c_*3.2,3.2+r_*3.3-1.2,-13.4);G.g.rotation.y=-.5;g.add(G.g);G.wake=28.25+(2-r_)*.22+c_*.05;E7.rack.push(G)}}
  /* steam vents + floor glow */
  E7.lairDust=[];var r=rng(17);for(var i=0;i<60;i++){var s=glow(g,0xb0ffd0,.25+r()*.25,-30+r()*60,1+r()*18,-30+r()*40);s.userData={b:s.position.clone(),ph:r()*9,sp:.2+r()*.4};s.material.opacity=.3;E7.lairDust.push(s)}
  E7.amb=new T.HemisphereLight(0x2f5a48,0x080a08,.0);E7.rackL=new T.PointLight(0x9fe0ff,1.6,30,1.6);E7.rackL.position.set(23,8,-6);g.add(E7.rackL);S.add(E7.amb);
  g.traverse(function(o){if(o.isMesh)o.castShadow=o.castShadow||false})}

/* ---------------- WORKSHOP: the tape-star trap, string, rubber band, desk lamp on ---------------- */
function tapeTex(){return canvasTex(64,256,function(c,w,h){c.fillStyle='#ffd21a';c.fillRect(0,0,w,h);c.fillStyle='#141414';for(var y=-64;y<h+64;y+=36){c.beginPath();c.moveTo(0,y);c.lineTo(w,y+26);c.lineTo(w,y+44);c.lineTo(0,y+18);c.fill()}var r=rng(3);for(var i=0;i<300;i++){c.fillStyle='rgba(255,255,255,'+(r()*.3)+')';c.fillRect(r()*w,r()*h,2+r()*6,1)}c.fillStyle='rgba(0,0,0,.35)';c.fillRect(0,0,3,h);c.fillRect(w-3,0,3,h)})}
function stripPose(m,a,b){var y=b.clone().sub(a),L=y.length();y.normalize();var z=V(0,1,0).addScaledVector(y,-y.y);if(z.lengthSq()<1e-4)z=V(1,0,0);z.normalize();var x=y.clone().cross(z);
  m.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(x,y,z));m.position.copy(a).addScaledVector(y,L/2);m.scale.set(1,Math.max(.01,L),1)}
function buildTrap(){
  var tm=new T.MeshStandardMaterial({map:tapeTex(),roughness:.25,metalness:.05,transparent:true,opacity:.95,side:T.DoubleSide});
  E7.strips=[];for(var i=0;i<6;i++){var a=i*PI/3+.2,anc=V(B0.x+Math.cos(a)*3.4,.06,B0.z+Math.sin(a)*3.4);var m=new T.Mesh(new T.BoxGeometry(.95,1,.04),tm);m.castShadow=true;S.add(m);E7.strips.push({m:m,a:a,anc:anc})}
  /* tape roll + pencils with a stretched rubber band + the trigger string to Shifter */
  var roll=new T.Group();var rr=new T.Mesh(new T.TorusGeometry(1.0,.38,12,28),new T.MeshStandardMaterial({color:0xe9d6a2,roughness:.3}));roll.add(rr);var core=cyl(roll,.62,.62,.78,std(0xc79a5a,{r:.8}),0,0,0,20);core.rotation.x=PI/2;
  roll.position.set(5.6,1.38,-4.4);roll.rotation.y=.6;S.add(roll);E7.roll=roll;
  var pen=std(0xffc21a,{r:.45}),wood=std(0xe8c79a,{r:.7}),graph=std(0x2a2a2a,{r:.5});E7.pens=[];
  [[-.6,-5.4],[2.6,-5.4]].forEach(function(p){var pg=new T.Group();cyl(pg,.22,.22,4.4,pen,0,2.2,0,6);var tip=new T.Mesh(new T.ConeGeometry(.22,.6,6),wood);tip.position.y=4.7;pg.add(tip);var gr=new T.Mesh(new T.ConeGeometry(.07,.2,6),graph);gr.position.y=5.0;pg.add(gr);cyl(pg,.24,.24,.4,std(0xd0d0d0,{r:.3,m:.9}),0,.2,0,8);
    pg.position.set(p[0],0,p[1]);S.add(pg);E7.pens.push(pg)});
  E7.band=new T.Mesh(new T.BufferGeometry(),std(0xd23a2a,{r:.5}));S.add(E7.band);
  E7.string=new T.Mesh(new T.BufferGeometry(),std(0xf2f2f2,{r:.7}));S.add(E7.string);
  /* desk lamp ON: a warm stage light on the bait spot */
  E7.dl=new T.SpotLight(0xffd9a0,0,34,.42,.55,1.2);E7.dl.position.set(-9.4,6.1,-7.4);E7.dl.castShadow=true;E7.dl.shadow.mapSize.set(1024,1024);S.add(E7.dl);E7.dl.target.position.copy(B0);S.add(E7.dl.target);
  E7.dlG=glow(S,0xffd9a0,3.4,-9.2,5.8,-7.2);
  /* Hunter's LOCK ON beam + reticle */
  E7.laser=new T.Mesh(new T.CylinderGeometry(.04,.04,1,6),new T.MeshBasicMaterial({color:0xff2020,transparent:true,opacity:.9,blending:T.AdditiveBlending,depthWrite:false}));S.add(E7.laser);
  E7.ret=new T.Mesh(new T.RingGeometry(.9,1.1,32),new T.MeshBasicMaterial({color:0xff2a2a,transparent:true,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide}));S.add(E7.ret);
  E7.sparks=[];var r=rng(5);for(var i=0;i<26;i++){var s=glow(S,0xffd070,.5,0,0,0);s.visible=false;E7.sparks.push({s:s,a:r()*6.28,v:3+r()*6,up:2+r()*5})}
  /* Grabbers for the finale: 22 of them; eyes outside the window */
  E7.gr=[];var r2=rng(29);for(var i=0;i<22;i++){var G=CL2grabber();S.add(G.g);var ring=i/22*PI*2,rad=7+r2()*2.2;
    G.t0=48.0+i*.09+r2()*.3;G.path=i%3===0?'drop':'ruler';G.end=V(-1+Math.cos(ring)*rad,0,1.2+Math.sin(ring)*rad*.8);G.sx=r2()*2-1;E7.gr.push(G)}
  E7.weyes=[];for(var i=0;i<30;i++){var x=-.5+r2()*9,y=8.6+r2()*9,z=-14-r2()*12;var pr=[glow(S,0xffb020,.9,x-.3,y,z),glow(S,0xffb020,.9,x+.3,y,z)];pr.forEach(function(q){q.material.opacity=0});E7.weyes.push({p:pr,t:47.9+r2()*1.2})}}

function cf(c,off){var y=c.rig.rotation.y,f=V(-Math.sin(y),0,-Math.cos(y)),rt=V(-f.z,0,f.x);return c.rig.position.clone().addScaledVector(rt,off[0]).add(V(0,off[1],0)).addScaledVector(f,off[2])}
function lo(a,b,k){return [mix(a[0],b[0],k),mix(a[1],b[1],k),mix(a[2],b[2],k)]}
function onc(cn,o0,o1,l0,l1){return function(t,k){var c=cars[cn];return [cf(c,lo(o0,o1,k)),cf(c,lo(l0,l1,k))]}}
function W2(a,b,la,lb){return function(t,k){return [V().fromArray(lo(a,b,k)),V().fromArray(lo(la,lb,k))]}}
function LW(a,b,la,lb){return function(t,k){return [V().fromArray(lo(a,b,k)).add(V(LX,0,0)),V().fromArray(lo(la,lb,k)).add(V(LX,0,0))]}}
function orbit(ctr,r,h,a0,a1,lh){return function(t,k){var a=mix(a0,a1,k),c=typeof ctr==='function'?ctr():ctr;return [c.clone().add(V(Math.sin(a)*r,h,Math.cos(a)*r)),c.clone().add(V(0,lh,0))]}}
function headP(){return E7.C.head.position.clone()}
function eyeW(){var v=V();E7.C.eye.getWorldPosition(v);return v}
function eyeFront(d,up){var e=eyeW(),q=new T.Quaternion();E7.C.head.getWorldQuaternion(q);var f=V(0,0,1).applyQuaternion(q);f.y=0;f.normalize();return e.clone().addScaledVector(f,d).add(V(0,up||0,0))}
function envWorkshop(){S.fog.color.setHex(0x0a1230);S.fog.near=40;S.fog.far=95;S.background.setHex(0x05070f);
  L.moon.position.set(10,26,-40);L.moon.target.position.set(0,0,0);L.moon.intensity=1.25;L.hemi.intensity=.36;L.rim.intensity=1.3;L.fill.intensity=.22;L.gRim&&(L.gRim.intensity=0);
  if(L.red)L.red.intensity=0;if(L.board)L.board.intensity=0;if(L.colRim)L.colRim.intensity=0;E7.amb.intensity=0;E.out.visible=false;E.board&&(E.board.visible=false);E7.lair.visible=false;
  var sc=L.moon.shadow.camera;sc.left=-26;sc.right=26;sc.top=26;sc.bottom=-26;sc.updateProjectionMatrix()}
function envLair(){S.fog.color.setHex(0x040806);S.fog.near=18;S.fog.far=110;S.background.setHex(0x020403);
  L.moon.intensity=0;L.hemi.intensity=.06;L.rim.intensity=0;L.fill.intensity=0;if(L.red)L.red.intensity=0;if(L.board)L.board.intensity=0;if(L.colRim)L.colRim.intensity=0;E7.amb.intensity=.9;E.out.visible=false;E7.lair.visible=true}

/* ================= EPISODE 8: "The Hideout" (path A: rip out the tracker and follow it to the hideout) =================
   WORKSHOP: Grabbers close in; Hunter's LOCK ON finds the tracker on the trapped claw's wrist; X rams it out with FULL ROCKET,
   every Grabber powers down; the chip lands taped to X's bumper (gag). LAIR (cross-cut): the Collector watches the blip leave.
   OUTSIDE: off the ledge, through the grass, Blaze and X's quiet moment, the glowing drain grate. LAIR: the heroes roll out of a duct,
   see the Engine, grey Rally, the tubes, a dusty printer plate scratched "X-0" (clue); the ROCKET tube lights, the gate slams,
   the giant eye opens: "Welcome home." FREEZE 47.6. Storyboard: ep8/storyboard.md. Assembled by build_ep8.py. */
var E8={},FREEZE8=47.6;
var HCL=V(2.4,1.55,-3.0),YCL=Math.atan2(-.8-2.4,2.6+3.0);           /* the trapped claw's head (end of EP7) */
var YX0=yawTo(3.2,-5.6),YWIN=yawTo(2.6,-11.5);
var XK8=[[0,-.8,2.6,yawTo(.4,-1)],[7.0,-.8,2.6,yawTo(.4,-1)],[7.6,-.8,2.6,YX0],[8.9,1.25,-1.0,YX0],[9.5,.3,.5,YX0],[12.0,.3,.6,YX0],[12.9,.3,.6,yawTo(-.6,1)],[15.8,.3,.6,yawTo(-.6,1)],[16.6,.4,.3,YWIN],[30,.4,.3,YWIN]];
var BK8=[[0,-3.4,2.8,yawTo(.3,-1)],[10.0,-3.4,2.8,yawTo(.3,-1)],[10.6,-3.6,1.6,yawTo(-.4,-1)],[30,-3.6,1.6,yawTo(-.4,-1)]];
var SK8=[[0,2.0,3.0,yawTo(-.4,-1)],[30,2.0,3.0,yawTo(-.4,-1)]];
var HP8=V(13,3.75,-8.5),YH8=yawTo(HCL.x-13,HCL.z+8.5);
var FORM={x:[0,0],blaze:[-1.9,-2.2],shifter:[1.9,-2.4],hunter:[0,-4.6]};
var LAIRP={x:V(4,0,9),blaze:V(1,0,10.6),shifter:V(7.4,0,10.6),hunter:V(10.8,0,12.4)};
var UG=.53;                                                          /* path position of the drain grate */
function PP(u,lat,back){u=cl(u);var p=E.path.getPoint(u),tg=E.path.getTangent(u);tg.y=0;tg.normalize();var n=V(-tg.z,0,tg.x);return p.clone().addScaledVector(n,lat).addScaledVector(tg,back)}
function PY(u){var tg=E.path.getTangent(cl(u));return yawTo(tg.x,tg.z)}
function uRun(t){if(t<23.5)return 0;if(t<26.4)return mix(0,.36,sm(seg(t,23.5,26.4))*.85+seg(t,23.5,26.4)*.15);return mix(.36,.455,sm(seg(t,26.4,31.0)))}
function chipClaw(){return HCL.clone().add(V(0,1.42,0)).add(V(Math.sin(YCL)*.62,0,Math.cos(YCL)*.62))}
function chipX(){return cf(cars.x,[0,.62,2.05])}

/* ---------------- props ---------------- */
function chipTex(){return canvasTex(128,96,function(c,w,h){c.fillStyle='#16181c';c.fillRect(0,0,w,h);c.strokeStyle='#3a3f48';c.lineWidth=3;c.strokeRect(4,4,w-8,h-8);
  c.fillStyle='#c9a64a';for(var i=0;i<6;i++){c.fillRect(10+i*18,h-14,8,8);c.fillRect(10+i*18,6,8,8)}c.fillStyle='#8a8f99';c.font='bold 16px Arial';c.fillText('TRK-01',30,56)})}
function buildChip(){var g=new T.Group(),m=std(0xffffff,{map:chipTex(),r:.4,m:.5});box(g,.62,.2,.46,m,0,0,0);box(g,.66,.06,.5,std(0x2a2d33,{r:.5,m:.7}),0,-.12,0);
  var ant=cyl(g,.02,.02,.4,std(0x9ea4ad,{r:.3,m:.95}),.22,.28,-.14,6);E8.led=new T.Mesh(new T.SphereGeometry(.07,10,8),new T.MeshBasicMaterial({color:0xff2020}));E8.led.position.set(-.18,.13,.12);g.add(E8.led);
  E8.ledG=glow(g,0xff2020,1.2,-.18,.16,.12);E8.tapeOn=box(g,.22,.03,.9,std(0xffd21a,{r:.3}),0,.12,0);E8.tapeOn.visible=false;S.add(g);E8.chip=g;outline(g,.02)}
function grateTex(){return canvasTex(256,256,function(c,w,h){var r=rng(81);c.fillStyle='#3a3226';c.fillRect(0,0,w,h);for(var i=0;i<4000;i++){c.fillStyle='rgba('+(r()<.5?'120,60,20':'20,15,10')+','+(r()*.25)+')';c.fillRect(r()*w,r()*h,1+r()*4,1+r()*4)}})}
function buildGrate(){var G=new T.Group(),gp=PP(UG,0,0);G.position.copy(gp);G.rotation.y=PY(UG);E.out.add(G);E8.grate=G;E8.gp=gp;
  var rust=std(0xffffff,{map:grateTex(),r:.85,m:.5});
  var hole=new T.Mesh(new T.CircleGeometry(3.0,40),new T.MeshBasicMaterial({color:0x020604}));hole.rotation.x=-PI/2;hole.position.y=.04;G.add(hole);
  var rim=new T.Mesh(new T.TorusGeometry(3.15,.35,10,40),rust);rim.rotation.x=PI/2;rim.position.y=.12;rim.castShadow=true;G.add(rim);
  var sq=new T.Mesh(new T.RingGeometry(3.4,4.3,4,1),std(0x6a6458,{r:.9}));sq.rotation.x=-PI/2;sq.rotation.z=PI/4;sq.position.y=.05;G.add(sq);
  E8.bars=new T.Group();G.add(E8.bars);for(var i=-3;i<=3;i++){var L_=2*Math.sqrt(Math.max(.1,9.6-i*i*.75));box(E8.bars,.22,.2,L_,rust,i*.86,.2,0)}box(E8.bars,6,.2,.22,rust,0,.22,0);
  E8.gGlow=glow(G,0x9cff70,7,0,.6,0);E8.gGlow.material.opacity=.7;
  E8.shaft=new T.Mesh(new T.CylinderGeometry(3.0,2.2,9,24,1,true),new T.MeshBasicMaterial({color:0xa8ff80,transparent:true,opacity:.1,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide}));E8.shaft.position.y=4.5;G.add(E8.shaft);
  E8.gL=new T.PointLight(0x9cff70,0,22,1.6);E8.gL.position.set(0,1.5,0);G.add(E8.gL);
  /* a rusty sign stake: "KEEP OUT" */
  var st=new T.Group();cyl(st,.12,.12,4,std(0x5a4a3a,{r:.9}),0,2,0,6);var sg=new T.Mesh(new T.PlaneGeometry(2.6,1.1),std(0xffffff,{map:labelTex('KEEP OUT','#b02010','#e8e0c8'),r:.8}));sg.position.set(0,3.6,.14);st.add(sg);
  st.position.set(4.6,0,-1.5);st.rotation.y=-.5;st.rotation.z=.08;G.add(st);outline(st,.03)}
function plateTex(){return canvasTex(512,512,function(c,w,h){var r=rng(64);c.fillStyle='#2c2f35';c.fillRect(0,0,w,h);c.strokeStyle='rgba(160,170,185,.25)';c.lineWidth=1;
  for(var x=0;x<=w;x+=32){c.beginPath();c.moveTo(x,0);c.lineTo(x,h);c.stroke();c.beginPath();c.moveTo(0,x);c.lineTo(w,x);c.stroke()}
  for(var i=0;i<9000;i++){c.fillStyle='rgba(200,190,170,'+(r()*.18)+')';c.fillRect(r()*w,r()*h,1+r()*3,1+r()*3)}
  c.save();c.translate(256,250);c.rotate(-.08);c.strokeStyle='rgba(235,235,240,.85)';c.lineWidth=9;c.lineCap='round';c.font='bold 170px Arial';c.textAlign='center';c.textBaseline='middle';c.strokeText('X-0',0,0);
  c.lineWidth=2;for(var i=0;i<30;i++){c.beginPath();var x=-200+r()*400,y=-90+r()*180;c.moveTo(x,y);c.lineTo(x+r()*40-20,y+r()*20-10);c.stroke()}c.restore();
  c.fillStyle='rgba(120,90,60,.35)';for(var i=0;i<12;i++){var x=r()*w,y=r()*h,g=c.createRadialGradient(x,y,0,x,y,60);g.addColorStop(0,'rgba(80,60,40,.5)');g.addColorStop(1,'rgba(80,60,40,0)');c.fillStyle=g;c.fillRect(x-60,y-60,120,120)}})}
function buildLairExtras(){var g=E7.lair;
  /* the duct the heroes come out of, with a drop gate */
  var dm=std(0x4a4e56,{r:.45,m:.8}),D=new T.Group();D.position.set(5,0,0);g.add(D);
  var pipe=new T.Mesh(new T.CylinderGeometry(3.4,3.4,14,32,1,true),dm);pipe.material.side=T.DoubleSide;pipe.rotation.x=PI/2;pipe.position.set(0,3.4,29);D.add(pipe);
  var rim=new T.Mesh(new T.TorusGeometry(3.45,.4,10,32),std(0x6a6e76,{r:.35,m:.9}));rim.position.set(0,3.4,22);D.add(rim);
  for(var k=0;k<10;k++){var a=k*PI/5;cl2Bolt(D,std(0xb0b4bc,{r:.3,m:.95}),Math.cos(a)*3.45,3.4+Math.sin(a)*3.45,21.6,PI/2,0,1.6)}
  box(D,8,.4,2,std(0x2a2c30,{r:.5,m:.7}),0,.2,21);
  E8.gate=new T.Group();E8.gate.position.set(5,0,21.2);g.add(E8.gate);var gm=std(0x3a3d44,{r:.4,m:.85}),hz=std(0xffffff,{map:cl2Hazard(),r:.6});
  for(var i=-3;i<=3;i++)box(E8.gate,.35,7.6,.35,gm,i*1.05,3.8,0);box(E8.gate,7.8,.6,.5,hz,0,7.4,0);box(E8.gate,7.8,.5,.5,hz,0,.3,0);
  /* the clue: a dusty printer plate scratched X-0 with a broken red fin and a cracked white shell */
  var P=new T.Group();P.position.set(1.0,0,1.6);P.rotation.y=-1.16;g.add(P);E8.plate=P;
  box(P,4.2,.22,4.2,std(0xffffff,{map:plateTex(),r:.55,m:.6}),0,.11,0);
  var fin=box(P,.25,1.1,1.0,std(0xd8302a,{r:.45}),1.2,.55,-1.0);fin.rotation.set(.3,.4,1.1);
  var sh=new T.Mesh(new T.SphereGeometry(.9,16,10,0,PI*1.2,0,PI/2),std(0xe8e8ec,{r:.5}));sh.material.side=T.DoubleSide;sh.position.set(1.4,.22,1.4);sh.rotation.set(.4,1,0);sh.castShadow=true;P.add(sh);
  E8.pSpot=new T.SpotLight(0xf2f6ff,0,16,.35,.6,1.4);E8.pSpot.position.set(4,7,10);E8.pSpot.target=P;g.add(E8.pSpot);
  /* the ROCKET tube wakes */
  E7.tubes.forEach(function(tb){tb.g.traverse(function(o){if(o.isMesh&&o.material&&o.material.transparent)o.material.depthWrite=false})});
  var rt=E7.tubes[3];E8.rkG=glow(rt.g,0xff2a2a,6,0,3,0);E8.rkG.material.opacity=0;E8.rkL=new T.PointLight(0xff2a2a,0,22,1.6);E8.rkL.position.set(0,3,2);rt.g.add(E8.rkL);
  E8.rkOrb=new T.Mesh(new T.SphereGeometry(.62,24,16),new T.MeshStandardMaterial({color:0x111111,emissive:0xff2020,emissiveIntensity:0}));E8.rkOrb.position.y=3;rt.g.add(E8.rkOrb);
  /* a cool rim on the hero area */
  E8.hl=new T.SpotLight(0x9fd0ff,0,50,.6,.6,1.2);E8.hl.position.set(14,18,26);E8.hlT=new T.Object3D();E8.hlT.position.set(4,0,10);g.add(E8.hlT);E8.hl.target=E8.hlT;g.add(E8.hl);
  E8.hk=new T.PointLight(0xffb070,0,26,1.6);E8.hk.position.set(0,7,4);g.add(E8.hk);
  /* the monitor wall shows a map with the tracker's blip */
  E8.mapC=document.createElement('canvas');E8.mapC.width=320;E8.mapC.height=240;E8.mapT=new T.CanvasTexture(E8.mapC);
  E7.mon.traverse(function(o){if(o.isMesh&&o.material&&o.material.map===E7.rt.texture)o.material.map=E8.mapT})}
function drawMap(t){var c=E8.mapC.getContext('2d'),w=320,h=240;c.fillStyle='#03140a';c.fillRect(0,0,w,h);c.strokeStyle='rgba(60,255,120,.25)';c.lineWidth=1;
  for(var x=0;x<w;x+=20){c.beginPath();c.moveTo(x,0);c.lineTo(x,h);c.stroke()}for(var y=0;y<h;y+=20){c.beginPath();c.moveTo(0,y);c.lineTo(w,y);c.stroke()}
  c.strokeStyle='#4dff88';c.lineWidth=3;c.strokeRect(30,30,90,60);c.font='bold 12px Arial';c.fillStyle='#4dff88';c.fillText('WORKSHOP',38,64);
  c.setLineDash([6,6]);c.beginPath();c.moveTo(75,90);c.bezierCurveTo(90,150,170,140,250,190);c.stroke();c.setLineDash([]);
  c.strokeStyle='#ffb020';c.lineWidth=3;c.beginPath();c.arc(250,190,14,0,7);c.stroke();c.fillStyle='#ffb020';c.fillText('LAIR',236,222);
  var u=cl((t-17.5)/4.5)*.25,bx=75+(250-75)*u,by=90+(190-90)*u*u*0+u*60;if(Math.sin(t*12)>-.3){c.fillStyle='#ff2020';c.beginPath();c.arc(bx,by,7,0,7);c.fill();c.strokeStyle='rgba(255,40,40,.6)';c.beginPath();c.arc(bx,by,7+((t*30)%16),0,7);c.stroke()}
  c.fillStyle='rgba(0,0,0,.25)';for(var y=0;y<h;y+=3)c.fillRect(0,y,w,1);c.fillStyle='#ff3030';c.fillText('TRACKING...',220,20);E8.mapT.needsUpdate=true}

/* ---------------- init ---------------- */
function initC8(){
  var info=init0();
  [X.flame,X.flameCore,X.exGlow].forEach(function(o){if(o)o.visible=false});if(X.life)X.life.visible=false;
  X.printer.position.set(-14,0,-6);
  E7.B=addBooster(cars.x);
  cars.hunter=buildCar('hunter',0xfff1c4);cars.hunter.heads.forEach(function(h){h.g.visible=false;h.disc.visible=false;h.sl.visible=false});E7.hEye=glow(cars.hunter.sq,0xff2020,2.2,0,.9,-2.7);
  cars.rally=buildCar('rally',0xfff1c4);cars.rally.heads.forEach(function(h){h.g.visible=false;h.disc.visible=false;h.sl.visible=false});
  cars.rally.rig.traverse(function(o){if(o.isMesh&&o.material&&!o.material.isMeshBasicMaterial){o.userData.orig=o.material;var m=o.material.clone();if(m.color){var c=m.color,l=.3*c.r+.59*c.g+.11*c.b;m.color.setRGB(l*.32+.05,l*.32+.05,l*.34+.06)}if(m.map)m.map=null;if(m.emissive)m.emissive.setRGB(0,0,0);o.material=m}});
  [cars.x,cars.blaze,cars.shifter].forEach(function(c){c.heads.forEach(function(h){h.g.visible=false;h.disc.visible=false})});
  buildWorkshopExtras();buildOutside();
  E7.C=CL2build();buildTrap();buildLair();buildLairExtras();buildChip();buildGrate();
  E7.rack.forEach(function(G){G.g.visible=false});E7.string.visible=false;E7.weyes.forEach(function(e){e.p.forEach(function(q){q.visible=false})});
  L.gRim8=new T.SpotLight(0x9fc0ff,0,60,.6,.6,1.2);S.add(L.gRim8);S.add(L.gRim8.target);
  Object.keys(cars).forEach(function(k){cars[k].rig.userData.noDetail=true});
  E8.chip.userData.noDetail=true;
  info.detail=DETAIL(S);
  E7.streak=[];for(var i=0;i<14;i++){var s_=glow(S,0xffa040,1.6,0,0,0);s_.visible=false;E7.streak.push(s_)}
  return info}


function envOutside(){E.out.visible=true;E7.lair.visible=false;if(E.board)E.board.visible=true;
  S.fog.color.setHex(0x0b1433);S.fog.near=30;S.fog.far=110;S.background.setHex(0x060a18);
  var ctr=E8.gp.clone().lerp(V(OX,GY,-14),.4);L.moon.target.position.copy(ctr);L.moon.position.copy(ctr).add(V(70,95,-380).normalize().multiplyScalar(60));L.moon.intensity=1.4;L.moon.target.updateMatrixWorld();
  var sc=L.moon.shadow.camera;sc.left=-40;sc.right=40;sc.top=40;sc.bottom=-40;sc.near=1;sc.far=170;sc.updateProjectionMatrix();
  L.hemi.intensity=.5;L.rim.intensity=0;L.fill.intensity=.15;L.red.intensity=1.6;if(L.board)L.board.intensity=0;if(L.colRim)L.colRim.intensity=0;E7.amb.intensity=0;E7.dl.intensity=0;E7.dlG.material.opacity=0}


/* ================= EPISODE 9: "Nobody Left Behind" (path A: free Rally and the stolen cars) =================
   All in the Collector's lair (gate shut behind the heroes). The Collector wakes the Grabbers; Blaze's TURBO leads them
   round in a conga line, Shifter's GEARS spin bowls them over (gag). Hunter's LOCK ON finds the hook latch, X rockets up
   and knocks it open: Rally drops. LOCK ON on the RALLY tube, X smashes it, the orange orb flies home: Rally's colour
   comes back (heart: "You... came back for me?" / "Nobody gets left behind."). Clue: a blueprint "PROJECT X-0 - ROCKET: FAILED"
   behind the cages of the other stolen cars. Twist: the Collector let them ("I only need... ONE."): the ROCKET tube's red beam
   locks on X's booster and pulls his rocket flame out of him. FREEZE 47.0. Storyboard: ep9/storyboard.md. Built by build_ep9.py. */
var E9={},FREEZE9=47.0,DUR9=47.6;
function LV(x,y,z){return V(x+LX,y,z)}
var HOOKL=V(6,14.7,-4),RTUBE=V(-10.4,0,-7.9),KTUBE=V(0,0,-2);           /* lair-local */
var LOOPC=V(2,0,5.5),LOOPR=7,TH0=Math.atan2(-1,5.1),LOOPW=1.214;
var SHP=V(2+5.6*Math.sin(.81),0,5.5+5.6*Math.cos(.81));                 /* Shifter's spin spot, just inside Blaze's loop */
var XFIN=V(4.05,0,4.9),RFIN=V(7.6,0,10.9),YXF=yawTo(.506,.862),YRF=yawTo(-.506,-.862);
function blazeLoop(t){var tau=Math.max(0,t-11),th=TH0-LOOPW*(tau-.25*(1-Math.exp(-tau/.25))),r=mix(5.2,LOOPR,sm(cl(tau/.6)));
  return {p:V(LOOPC.x+r*Math.sin(th),0,LOOPC.z+r*Math.cos(th)),yaw:tau>0?yawTo(-Math.cos(th),Math.sin(th)):0,th:th}}
var XR1=new T.CatmullRomCurve3([V(2.0,0,3.0),V(-6,0,5.5),V(-13,0,2.5),V(-16.5,0,-4.4)]);
var XR2=new T.CatmullRomCurve3([V(-13.0,0,-6.4),V(-14,0,1),V(-6,0,6.5),V(-.5,0,4.6),XFIN.clone()]);
function curveAt(c,u){u=cl(u);var p=c.getPoint(u),tg=c.getTangent(u);return {p:p,yaw:yawTo(tg.x,tg.z)}}
var XJ0=V(4,0,7.2),XJ1=V(6,13.4,-2.9),XL=V(2.0,0,3.0),XRAM0=V(-16.5,0,-4.4),XRAM1=V(-12.05,0,-6.95),XBK=V(-13.0,0,-6.4);
var YRAM=yawTo(.867,-.498);
/* X's whole path, lair-local: {p, yaw, pitch} */
function xState(t){var s={p:XJ0.clone(),yaw:0,pitch:0};
  if(t<20.7)return s;
  if(t<22.0){var a=seg(t,20.7,22.0),e=a*a*(3-2*a)*.6+a*.4;s.p=XJ0.clone().lerp(XJ1,e);s.p.y=XJ1.y*(1-Math.pow(1-a,2.2));s.yaw=yawTo(XJ1.x-XJ0.x,XJ1.z-XJ0.z);s.pitch=.95*sm(seg(t,20.7,20.95));return s}
  if(t<23.1){var a=seg(t,22.0,23.1);s.p=XJ1.clone().lerp(XL,a);s.p.y=XJ1.y*(1-a*a)+1.2*Math.sin(PI*a)*(1-a);s.yaw=yawTo(XJ1.x-XJ0.x,XJ1.z-XJ0.z)+2.2*a;s.pitch=mix(.95,-.3,a)+(a>.9?.3*(a-.9)/.1:0);return s}
  if(t<23.3){s.p=XL.clone();s.yaw=yawTo(XJ1.x-XJ0.x,XJ1.z-XJ0.z)+2.2;return s}
  if(t<25.6){var c=curveAt(XR1,sm(seg(t,23.3,25.6))*.92+seg(t,23.3,25.6)*.08);s.p=c.p;s.yaw=c.yaw;if(t<23.6)s.yaw=mix(yawTo(XJ1.x-XJ0.x,XJ1.z-XJ0.z)+2.2-2*PI,c.yaw,sm(seg(t,23.3,23.6)));
    if(t>25.0)s.yaw=mix(c.yaw,YRAM,sm(seg(t,25.0,25.6)));return s}
  if(t<25.9){s.p=XRAM0.clone();s.yaw=YRAM;s.pitch=.06*Math.sin(t*60);return s}
  if(t<26.5){var a=seg(t,25.9,26.5);s.p=XRAM0.clone().lerp(XRAM1,a*a*.4+a*.6);s.yaw=YRAM;s.pitch=-.04;return s}
  if(t<26.95){var a=sm(seg(t,26.5,26.95));s.p=XRAM1.clone().lerp(XBK,a);s.p.y=.9*Math.sin(PI*seg(t,26.5,26.95));s.yaw=YRAM;s.pitch=-.25*Math.sin(PI*seg(t,26.5,26.95));return s}
  if(t<27.3){s.p=XBK.clone();s.yaw=YRAM;return s}
  if(t<29.9){var u=seg(t,27.3,29.9),c=curveAt(XR2,sm(u));s.p=c.p;s.yaw=c.yaw;if(t<27.7)s.yaw=mix(YRAM+(YRAM>c.yaw+PI?-2*PI:0),c.yaw,sm(seg(t,27.3,27.7)));
    if(t>29.3){var y0=c.yaw,y1=YXF;while(y1-y0>PI)y1-=2*PI;while(y0-y1>PI)y1+=2*PI;s.yaw=mix(y0,y1,sm(seg(t,29.3,29.9)))}return s}
  s.yaw=YXF;s.p=XFIN.clone();
  if(t>40.6){var d=sm(seg(t,40.8,47.0))*.85+seg(t,40.8,47.0)*.15,dir=KTUBE.clone().sub(XFIN).setY(0).normalize();s.p.addScaledVector(dir,1.5*d);s.pitch=.05*Math.sin(t*40)}
  return s}
function rallyState(t){var sw=.12*Math.sin(t*1.1),hang=V(6+Math.sin(sw)*2,14.2,-4),s={p:hang,rx:sw*.6,ry:.6+.1*Math.sin(t*.7),rz:sw,grey:1};
  if(t<22.0)return s;
  var a=seg(t,22.0,23.0);
  if(t<23.0){var h0=V(6+Math.sin(.12*Math.sin(22*1.1))*2,14.2,-4);s.p=h0.clone().lerp(RFIN,a);s.p.y=14.2*(1-a*a)+2.5*Math.sin(PI*a);s.rx=mix(s.rx,0,a);s.ry=mix(.6,YRF+2*PI,sm(a));s.rz=mix(s.rz,0,a)-1.2*Math.sin(PI*a);return s}
  s.p=RFIN.clone();s.rx=0;s.rz=0;s.ry=YRF;var b=t-23.0;if(b<.6)s.p.y=Math.abs(Math.sin(b*PI/.3))*.6*(1-b/.6);
  if(t>32.4&&t<34.2)s.p.y=.35*Math.abs(Math.sin((t-32.4)*9));
  s.grey=1-sm(seg(t,28.2,29.4));return s}

/* ---------------- props ---------------- */
function blueprintTex(){return canvasTex(768,512,function(c,w,h){var r=rng(91);c.fillStyle='#123a6e';c.fillRect(0,0,w,h);
  c.strokeStyle='rgba(180,215,255,.18)';c.lineWidth=1;for(var x=0;x<w;x+=24){c.beginPath();c.moveTo(x,0);c.lineTo(x,h);c.stroke()}for(var y=0;y<h;y+=24){c.beginPath();c.moveTo(0,y);c.lineTo(w,y);c.stroke()}
  c.strokeStyle='#dbeaff';c.lineWidth=4;c.lineJoin='round';
  /* side view of a small car with a rocket booster and two fins */
  c.beginPath();c.moveTo(140,330);c.lineTo(170,260);c.lineTo(300,240);c.lineTo(380,250);c.lineTo(470,300);c.lineTo(520,310);c.lineTo(520,350);c.lineTo(140,350);c.closePath();c.stroke();
  c.beginPath();c.arc(210,355,38,0,7);c.stroke();c.beginPath();c.arc(450,355,38,0,7);c.stroke();
  c.strokeRect(70,268,70,52);c.beginPath();c.moveTo(70,268);c.lineTo(40,250);c.lineTo(40,338);c.lineTo(70,320);c.stroke();
  c.beginPath();c.moveTo(160,262);c.lineTo(130,200);c.lineTo(190,252);c.stroke();
  c.setLineDash([8,6]);c.beginPath();c.moveTo(40,294);c.lineTo(10,294);c.stroke();c.setLineDash([]);
  c.fillStyle='#dbeaff';c.font='bold 46px Arial';c.fillText('PROJECT X-0',36,70);c.font='22px Arial';c.fillText('ROCKET UNIT  -  TEST 1..14',40,104);
  c.font='18px Arial';c.fillText('BOOSTER',50,250);c.fillText('FIN',170,196);
  for(var i=0;i<14;i++){c.fillText((i+1)+'',560+(i%7)*26,160+Math.floor(i/7)*26);c.strokeStyle='#ff6a5a';c.lineWidth=3;c.beginPath();c.moveTo(556+(i%7)*26,146+Math.floor(i/7)*26);c.lineTo(574+(i%7)*26,164+Math.floor(i/7)*26);c.stroke()}
  c.save();c.translate(560,400);c.rotate(-.18);c.strokeStyle='#ff3a2a';c.lineWidth=8;c.strokeRect(-150,-50,300,100);c.fillStyle='#ff3a2a';c.font='bold 40px Arial';c.textAlign='center';c.textBaseline='middle';c.fillText('ROCKET:',0,-16);c.fillText('FAILED',0,26);c.restore();
  for(var i=0;i<3000;i++){c.fillStyle='rgba(255,255,255,'+(r()*.07)+')';c.fillRect(r()*w,r()*h,1+r()*3,1+r()*3)}
  c.fillStyle='rgba(60,40,20,.35)';for(var i=0;i<6;i++){var x=r()*w,y=r()*h,g=c.createRadialGradient(x,y,0,x,y,90);g.addColorStop(0,'rgba(90,70,40,.45)');g.addColorStop(1,'rgba(90,70,40,0)');c.fillStyle=g;c.fillRect(x-90,y-90,180,180)}})}
function greyCar(c){c.rig.traverse(function(o){if(o.isMesh&&o.material&&!o.material.isMeshBasicMaterial){var m=o.material.clone();if(m.color){var l=.3*m.color.r+.59*m.color.g+.11*m.color.b;m.color.setRGB(l*.32+.05,l*.32+.05,l*.34+.06)}if(m.map)m.map=null;if(m.emissive)m.emissive.setRGB(0,0,0);o.material=m}});
  c.heads.forEach(function(h){h.g.visible=false;h.disc.visible=false;h.sl.visible=false})}
function buildCages(){var g=E7.lair;E9.cages=[];var met=std(0x3a3d44,{r:.45,m:.85}),bar=std(0x9ea4ad,{r:.3,m:.95}),hz=std(0xffffff,{map:cl2Hazard(),r:.6}),dk=std(0x22252b,{r:.6,m:.5});
  [['police','SIREN','#4a8cff',13],['glider','SMOOTH','#40e0e0',6.5],['techno','FLIP','#50e060',0]].forEach(function(cg,i){
    var G=new T.Group();G.position.set(-26,0,cg[3]);g.add(G);
    box(G,6,.45,4.4,met,0,.22,0);box(G,6.2,.25,4.6,hz,0,.52,0);box(G,6,.35,4.4,met,0,4.6,0);
    [[-3,-2.2],[3,-2.2],[-3,2.2],[3,2.2]].forEach(function(q){box(G,.32,4.4,.32,dk,q[0],2.4,q[1])});
    for(var k=-5;k<=5;k++){cyl(G,.07,.07,4,bar,3,2.5,k*.4,6);cyl(G,.07,.07,4,bar,-3,2.5,k*.4,6)}
    for(var k=-7;k<=7;k++){cyl(G,.07,.07,4,bar,k*.4,2.5,2.2,6);cyl(G,.07,.07,4,bar,k*.4,2.5,-2.2,6)}
    for(var k=0;k<8;k++)cl2Bolt(G,std(0xb0b4bc,{r:.3,m:.95}),-2.7+k*.77,4.8,2.21,0,0,1);
    var pl=new T.Mesh(new T.PlaneGeometry(2.6,.8),new T.MeshBasicMaterial({map:abilityLabel(cg[1],cg[2])}));pl.position.set(3.2,4.0,0);pl.rotation.y=PI/2;G.add(pl);
    var lk=box(G,.3,.7,.6,std(0x8a6a2a,{r:.35,m:.9}),3.25,2.2,1.3);var led=glow(G,0xff2020,.8,3.45,2.45,1.3);
    var car=buildCar(cg[0],0xfff1c4);greyCar(car);car.rig.position.set(LX-26,0,cg[3]);car.rig.rotation.set(0,yawTo(1,0),0);car.rig.scale.setScalar(.9);car.rig.userData.noDetail=true;
    E9.cages.push({g:G,car:car,led:led,ph:i*1.7})});
  /* the clue: an old blueprint on the wall behind the cages */
  var bp=new T.Mesh(new T.PlaneGeometry(10.5,7),std(0xffffff,{map:blueprintTex(),r:.85}));bp.position.set(-39.6,8.5,7);bp.rotation.y=PI/2;bp.rotation.z=.03;g.add(bp);E9.bp=bp;
  var fr=std(0x2a2c30,{r:.5,m:.6});box(g,.3,7.4,.3,fr,-39.5,8.5,1.6);box(g,.3,7.4,.3,fr,-39.5,8.5,12.4);box(g,.3,.3,11,fr,-39.5,12.1,7);box(g,.3,.3,11,fr,-39.5,4.9,7);
  for(var k=0;k<4;k++){var tp=box(g,.05,.5,1.2,std(0xd8c890,{r:.8}),-39.45,k<2?11.9:5.1,k%2?11.6:2.4);tp.rotation.x=.6*(k%2?1:-1)}
  E9.bpL=new T.SpotLight(0xff5040,0,30,.45,.6,1.3);E9.bpL.position.set(-30,16,7);E9.bpT=new T.Object3D();E9.bpT.position.set(-39.6,8.5,7);g.add(E9.bpT);E9.bpL.target=E9.bpT;g.add(E9.bpL)}
function buildFX9(){
  /* the RALLY tube's glass + shards */
  var tb=E7.tubes[0];tb.g.traverse(function(o){if(o.isMesh&&o.material&&o.material.transparent&&o.geometry&&o.geometry.type==='CylinderGeometry')E9.rGlass=o});
  E9.shards=[];var r=rng(99),sm_=new T.MeshStandardMaterial({color:0xcfe8ff,roughness:.05,metalness:.2,transparent:true,opacity:.55,side:T.DoubleSide,depthWrite:false});
  for(var i=0;i<34;i++){var s=new T.Mesh(new T.PlaneGeometry(.25+r()*.35,.35+r()*.6),sm_);s.visible=false;E7.lair.add(s);var a=r()*6.28;
    E9.shards.push({m:s,y0:1.2+r()*3.6,a:a,v:3+r()*6,up:1+r()*4,rx:r()*9,rz:r()*9})}
  /* the flying RALLY orb + trail */
  E9.orb=new T.Mesh(new T.SphereGeometry(.62,24,16),new T.MeshStandardMaterial({color:0x111111,emissive:0xff8a20,emissiveIntensity:2}));E7.lair.add(E9.orb);E9.orbG=glow(E9.orb,0xff8a20,5,0,0,0);
  E9.orbL=new T.PointLight(0xff9a40,0,18,1.6);E9.orb.add(E9.orbL);E9.trail=[];for(var i=0;i<10;i++){var g=glow(E7.lair,0xffa040,2.2-i*.15,0,0,0);g.visible=false;E9.trail.push(g)}
  E9.rGlow=glow(S,0xffa040,6,0,0,0);E9.rGlow.visible=false;
  /* Rally's RALLY sparks + Blaze's TURBO puffs + the beam */
  E9.rsp=[];for(var i=0;i<18;i++){var s=glow(S,0xffb050,.5,0,0,0);s.visible=false;E9.rsp.push({s:s,a:r()*6.28,v:2+r()*3,up:2+r()*3,d:r()*.6})}
  E9.puff=[];for(var i=0;i<12;i++){var s=glow(S,0xff7a20,1.4,0,0,0);s.visible=false;E9.puff.push(s)}
  E9.beam=new T.Mesh(new T.CylinderGeometry(.22,.22,1,10),new T.MeshBasicMaterial({color:0xff2a2a,transparent:true,blending:T.AdditiveBlending,depthWrite:false}));S.add(E9.beam);
  E9.beamO=new T.Mesh(new T.CylinderGeometry(.42,.42,1,14,1,true),new T.MeshBasicMaterial({color:0xff3030,transparent:true,opacity:.25,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide}));S.add(E9.beamO);
  E9.flow=[];for(var i=0;i<16;i++){var s=glow(S,i%2?0xff7a20:0xffd070,.7+(i%3)*.25,0,0,0);s.visible=false;E9.flow.push(s)}
  E9.tsp=[];for(var i=0;i<10;i++){var s=glow(S,0xffd070,.35,0,0,0);s.visible=false;E9.tsp.push({s:s,a:r()*6.28,ph:r()})}
  E9.hitG=glow(S,0xffffff,6,0,0,0);E9.hitG.material.opacity=0;
  /* red alarm */
  E9.alarm=new T.PointLight(0xff2020,0,90,1.2);E9.alarm.position.set(0,22,4);E7.lair.add(E9.alarm);
  E9.beacons=[];[[-39,18,-10],[39,18,-10],[-39,18,14],[0,22,-33]].forEach(function(q){var gg=glow(E7.lair,0xff2020,4,q[0],q[1],q[2]);gg.material.opacity=0;E9.beacons.push(gg)})}
/* Grabbers: E7.rack (21, lair-local) -> wake, hop down, chase Blaze in a conga line, bowled over by Shifter */
function setupGrabbers(){var r=rng(77);E7.rack.forEach(function(G,i){G.p0=G.g.position.clone();G.row=Math.floor(i/2);G.lat=i%2?.8:-.8;G.delay=.35+G.row*.1;
  G.wk=5.0+(Math.floor(i/7)===2?0:Math.floor(i/7)===1?.15:.3)+(i%7)*.04;G.hop=5.6+i*.03;G.drop=V(G.p0.x+(r()-.5)*1.5,0,-9.6+r()*1.2);
  G.th=15.6+G.delay+.25;G.kv=null;G.spin=r()*4-2;G.r=r()})}
function slotPos(G,t){var b=blazeLoop(Math.min(t-G.delay,16.2)),th=b.th,rr=LOOPR+G.lat;if(t-G.delay<11){var j=E7.rack.indexOf(G);return V(-7+(j%11)*1.6,0,1.2-Math.floor(j/11)*1.7)}
  return V(LOOPC.x+rr*Math.sin(th),0,LOOPC.z+rr*Math.cos(th))}
function grabberPos(G,t){
  if(t<G.hop)return G.p0.clone();
  var e=G.hop+.6;if(t<e){var a=seg(t,G.hop,e),p=G.p0.clone().lerp(G.drop,a);p.y=mix(G.p0.y,0,a*a)+1.6*Math.sin(PI*a);return p}
  if(t<G.th){var k=sm(seg(t,e,12.4));return G.drop.clone().lerp(slotPos(G,t),k)}
  if(!G.kv){var hp=slotPos(G,G.th),d=hp.clone().sub(SHP).setY(0);if(d.lengthSq()<.01)d.set(1,0,0);d.normalize();var tg=V(-d.z,0,d.x);G.hp=hp;G.kv=d.multiplyScalar(5+G.r*4).addScaledVector(tg,(G.r-.5)*4)}
  var a=Math.min(t-G.th,.75),p=G.hp.clone().addScaledVector(G.kv,a+Math.max(0,Math.min(t-G.th-.75,.4))*.5*(1-Math.max(0,Math.min(t-G.th-.75,.4))));p.y=Math.max(0,6*a-10.6*a*a);return p}

/* ---------------- init ---------------- */
function initC9(){var info=initC8();
  E8.chip.visible=false;E8.tapeOn.visible=false;
  E7.rack.forEach(function(G){G.g.visible=true});E7.gr.forEach(function(G){G.g.visible=false});
  setupGrabbers();buildCages();buildFX9();
  cars.x.rig.rotation.order='YXZ';cars.rally.rig.rotation.order='YXZ';
  E9.rOrig=[];cars.rally.rig.traverse(function(o){if(o.isMesh&&o.userData.orig)E9.rOrig.push({o:o,grey:o.material,orig:o.userData.orig,c0:o.material.color.clone()})});
  /* the monitor wall: ENGINE status */
  var c=E8.mapC.getContext('2d');c.fillStyle='#120404';c.fillRect(0,0,320,240);c.fillStyle='#ff4030';c.font='bold 26px Arial';c.fillText('THE ENGINE',70,48);
  c.font='bold 18px Arial';['RALLY','SIREN','SLOW TIME','ROCKET','SMOOTH','SKY LAUNCH','FLIP'].forEach(function(n,i){c.fillStyle=n==='ROCKET'?'#ff3030':'#ffb080';c.fillText((n==='ROCKET'?'[ ] ':'[x] ')+n,40,86+i*21)});
  c.fillStyle='rgba(0,0,0,.3)';for(var y=0;y<240;y+=3)c.fillRect(0,y,320,1);E8.mapT.needsUpdate=true;
  return info}

/* ---------------- shots: [a,b,fn(t,k)->[pos,look],fov|fn(k)] (all in the lair) ---------------- */
function cpL(n){return cars[n].rig.position.clone()}
var SH9=[
 [0,2.0,LW([2,26,34],[3,18,28],[3,4,-8],[3,3,-8]),56],                                                            /* 1 extreme wide establishing, crane down */
 [2.0,3.6,function(t,k){var e=V();E7.ceye.getWorldPosition(e);return [e.clone().add(V(-1.0,-.5,mix(9,6.5,k))),e]},28],  /* 2 ECU the eye */
 [3.6,4.8,function(t,k){var m=cpL('x').lerp(cpL('blaze'),.5);return [m.clone().add(V(mix(-10,-9.4,k),1.8,mix(-2.6,-2.0,k))),m.clone().add(V(0,1.0,0))]},40], /* 3 two-shot from the front */
 [4.8,6.4,LW([8,7,6],[9.5,6.5,4.5],[24,5,-14],[24,4.4,-14]),50],                                                   /* 4 wide: the rack wakes */
 [6.4,7.4,function(t,k){return [LV(mix(12,12.6,k),.6,mix(-2,-1.4,k)),LV(20,1,-9)]},40],                            /* 5 low kerb, Grabbers come at the lens (dutch) */
 [7.4,9.0,onc('hunter',[1.4,1.8,7.8],[1.1,1.7,7.0],[0,1.0,0],[0,1.1,0]),36],                                       /* 6 CU Hunter */
 [9.0,11.0,onc('x',[1.0,1.7,7.6],[.8,1.6,6.8],[0,1.2,0],[0,1.2,0]),34],                                            /* 7 CU X */
 [11.0,12.6,function(t,k){return [cf(cars.blaze,[.6,4.6,-8.4]),cf(cars.blaze,[0,1,5])]},48],                       /* 8 chase behind Blaze */
 [12.6,14.2,function(t,k){return [LV(2+mix(-3,3,k),27,15),LV(2,0,5)]},46],                                         /* 9 drone overhead: the conga */
 [14.2,15.6,onc('shifter',[1.4,1.7,7.6],[1.1,1.6,6.8],[0,1.1,0],[0,1.1,0]),36],                                    /* 10 CU Shifter */
 [15.6,16.8,function(t,k){var s=cpL('shifter');return [LV(mix(19,18,k),6.5,mix(2,2.6,k)),s.add(V(0,.9,0))]},44],   /* 11 low wide side: the spin */
 [16.8,18.4,orbit(function(){return cpL('shifter')},9.5,2.8,2.7,3.4,1.0),40],                                        /* 12 orbit Shifter */
 [18.4,20.0,function(t,k){var h=cpL('hunter'),hk=HOOKL.clone().add(V(LX,0,0));return [h.clone().add(V(mix(5.5,4.5,k),mix(9,10,k),mix(8,7,k))),h.clone().lerp(hk,.3).add(V(0,2,0))]},44], /* 13 high angle LOCK ON */
 [20.0,20.9,onc('x',[-1.0,1.6,7.4],[-.8,1.5,6.6],[0,1.1,0],[0,1.2,0]),34],                                         /* 14 CU X */
 [20.9,21.7,function(t,k){return [LV(mix(2.5,3,k),.6,mix(12.5,12,k)),cpL('x').add(V(0,.5,0))]},50],                /* 15 low angle up: rocket jump */
 [21.7,22.5,function(t,k){var h=HOOKL.clone().add(V(LX,0,0));return [h.clone().add(V(mix(8,7,k),.5,mix(3,2,k))),h.clone().add(V(0,-.5,1))]},42], /* 16 side medium: the hook */
 [22.5,24.0,LW([15,9,22],[14,8,21],[5,2,5],[5,1.5,6]),52],                                                         /* 17 wide: Rally drops */
 [24.0,25.4,onc('hunter',[3.6,2.6,8.4],[3.1,2.4,7.6],[0,1.0,0],[0,1.1,0]),40],                                    /* 18 medium Hunter */
 [25.4,26.2,function(t,k){return [cf(cars.x,lo([3.0,3.4,-6.8],[2.7,3.2,-6.0],k)),LV(-10.4,2.5,-7.9)]},44],          /* 19 over-the-bumper X */
 [26.2,27.0,function(t,k){var p=RTUBE.clone().add(V(LX,0,0));return [p.clone().add(V(mix(6.0,5.4,k),2.8,mix(9.6,9.0,k))),p.clone().add(V(-1.6,1.6,1.2))]},42], /* 20 side: SMASH */
 [27.0,28.6,function(t,k){var o=V();E9.orb.getWorldPosition(o);return [o.clone().add(V(mix(6.5,8,k),mix(3.5,3,k),mix(-4.8,-2.6,k))),o]},46],  /* 21 tracking the orb */
 [28.6,30.6,onc('rally',[3.5,1.8,6.2],[3.0,1.7,5.6],[0,.9,0],[0,1.0,0]),36],                                      /* 22 CU Rally */
 [30.6,32.4,function(t,k){return [cf(cars.rally,lo([2.8,3.4,-6.6],[2.5,3.2,-6.0],k)),cf(cars.x,[0,1.0,0])]},36],     /* 23 over-the-bumper: X */
 [32.4,34.2,LW([-6,5,19],[-5,5,17],[5,1,7],[5,1,7]),50],                                                            /* 24 wide group */
 [34.2,36.0,function(t,k){return [LV(-12,4.2,mix(17,5,k)),LV(mix(-28,-37,k),mix(3.5,7.5,k),mix(13,7,k))]},46],      /* 25 tracking past the cages: the clue */
 [36.0,37.6,function(t,k){var e=V();E7.ceye.getWorldPosition(e);return [e.clone().add(V(-.8,-.4,mix(8,5.5,k))),e]},26], /* 26 ECU the eye */
 [37.6,38.8,LW([6,3.2,20],[6,3.8,18.6],[1,9,-20],[1,9.5,-20]),48],                          /* 27 low wide: the Collector */
 [38.8,40.2,function(t,k){var tb=E7.tubes[3].g,p=V();tb.getWorldPosition(p);return [p.clone().add(V(-1.8,3.4,mix(12,10,k))),p.clone().add(V(0,2.9,0))]},36], /* 28 insert: ROCKET tube */
 [40.2,41.4,function(t,k){return [cf(cars.x,lo([-7.5,2.8,1.4],[-6.8,2.6,1.0],k)),LV(1.6,1.8,1.0)]},42],             /* 29 dutch: the beam hits */
 [41.4,43.2,onc('x',[-4.8,1.9,6.4],[-4.2,1.8,5.8],[0,1.0,.3],[0,1.0,.3]),34],                                     /* 30 CU X straining */
 [43.2,44.6,function(t,k){return [LV(mix(-10,-9,k),1.8,mix(9,8,k)),LV(2,1.6,1.4)]},46],                               /* 31 wide low: dragged */
 [44.6,45.8,onc('blaze',[1.4,1.8,7.6],[1.1,1.7,6.8],[0,1.2,0],[0,1.3,0]),36],                                      /* 32 CU Blaze */
 [45.8,47.6,LW([4,6,16],[4,22,12],[3,0,3],[3,0,2]),50]];                                                            /* 33 crane up overhead, FREEZE */
function shot9(t){for(var i=0;i<SH9.length;i++)if(t<SH9[i][1]||i===SH9.length-1)return SH9[i]}

/* ---------------- render ---------------- */
function setL(c,p,yaw,pitch){c.rig.position.set(p.x+LX,p.y||0,p.z);c.rig.rotation.set(pitch||0,yaw,0)}
function yawMix(a,b,k){while(b-a>PI)b-=2*PI;while(a-b>PI)b+=2*PI;return mix(a,b,k)}
function renderC9(tr){
  var t=Math.min(tr,FREEZE9),frozen=tr>=FREEZE9,cx=cars.x,cb=cars.blaze,cs=cars.shifter,ch=cars.hunter,cr=cars.rally;
  var sh=shot9(Math.min(tr,FREEZE9-.001)),k=sm(seg(t,sh[0],Math.min(sh[1],FREEZE9+.001)));
  var vx=tk('x',t),vb=tk('b',t),vs=tk('s',t),vh=tk('h',t),vc=tk('c',t),vr=tk('r',t);
  envLair();E7.lair.visible=true;E8.hl.intensity=1.8;E8.hk.intensity=1.4;
  /* ---- X ---- */
  var xs=xState(t);setL(cx,xs.p,xs.yaw,xs.pitch);
  /* ---- Blaze: TURBO loop, then joins the others ---- */
  var bl,byaw;if(t<11){bl=V(1,0,10.6);byaw=0;if(t>10.5)byaw=yawMix(0,blazeLoop(11.05).yaw,sm(seg(t,10.5,11)))}
  else if(t<16.2){var b=blazeLoop(t);bl=b.p;byaw=b.yaw}
  else{var b=blazeLoop(16.2),a=sm(seg(t,16.3,17.6));bl=b.p.clone().lerp(V(.5,0,9),a);byaw=yawMix(b.yaw,yawTo(.5-b.p.x,9-b.p.z),sm(seg(t,16.2,16.6)));if(t>17.4)byaw=yawMix(byaw,yawTo(XFIN.x-.5,XFIN.z-9),sm(seg(t,17.4,18.2)));
    if(t>40.6)byaw=yawTo(xs.p.x-.5,xs.p.z-9)}
  setL(cb,bl,byaw,0);
  /* ---- Shifter: steps in, spins ---- */
  var sp=V(7.4,0,10.6).lerp(SHP,sm(seg(t,12.6,13.8))),syaw=t<12.6?0:yawMix(0,yawTo(.69,-.72),sm(seg(t,12.6,13.8)));
  if(t>15.7)syaw+=4*PI*sm(seg(t,15.7,17.0))+(t>17.0?0:0);var SH2=V(11.5,0,6.2);if(t>18.6){sp=SHP.clone().lerp(SH2,sm(seg(t,18.6,20.2)));syaw=yawMix(syaw,yawTo(SH2.x-SHP.x,SH2.z-SHP.z),sm(seg(t,18.4,18.8)))}if(t>20.2)syaw=yawMix(syaw,yawTo(RFIN.x-SH2.x,RFIN.z-SH2.z),sm(seg(t,20.2,21.2)));if(t>40.6)syaw=yawTo(xs.p.x-sp.x,xs.p.z-sp.z);
  setL(cs,sp,syaw,0);
  /* ---- Hunter ---- */
  var hp=V(10.8,0,12.4),hyaw=-.1;
  if(t>18.2)hyaw=yawMix(-.1,yawTo(HOOKL.x-hp.x,HOOKL.z-hp.z),sm(seg(t,18.2,18.7)));
  if(t>23.6)hyaw=yawMix(yawTo(HOOKL.x-hp.x,HOOKL.z-hp.z),yawTo(RTUBE.x-hp.x,RTUBE.z-hp.z),sm(seg(t,23.6,24.1)));
  if(t>27.2)hyaw=yawMix(yawTo(RTUBE.x-hp.x,RTUBE.z-hp.z),yawTo(RFIN.x-hp.x,RFIN.z-hp.z),sm(seg(t,27.2,28.2)));
  if(t>40.6)hyaw=yawMix(hyaw,yawTo(xs.p.x-hp.x,xs.p.z-hp.z),sm(seg(t,40.6,41.2)));
  setL(ch,hp,hyaw,0);
  /* ---- Rally ---- */
  var rs=rallyState(t);cr.rig.position.set(rs.p.x+LX,rs.p.y,rs.p.z);cr.rig.rotation.set(rs.rx,rs.ry,rs.rz);E7.hook.rotation.z=t<22?.12*Math.sin(t*1.1)*.4:.12*Math.sin(22*1.1)*.4+(t<24?.5*Math.sin((t-22)*7)*Math.exp(-(t-22)*1.6):0);
  var gk=rs.grey;E9.rOrig.forEach(function(q){if(gk>.02){q.o.material=q.grey;q.grey.color.copy(q.c0).lerp(new T.Color(1,.55,.18),(1-gk)*.85)}else q.o.material=q.orig});
  cr.heads.forEach(function(h,i){var on=gk<.5;h.disc.visible=on;h.g.visible=on;h.sl.visible=on;if(on)setHead(cr,i,mix(.3,.75,seg(t,29.0,29.6))+.15*vr)});
  /* ---- acting ---- */
  var fear=t>40.8?.05*Math.sin(t*38):0,laugh=t>16.9&&t<18.9?.05*Math.abs(Math.sin(t*14)):0,cheer=t>32.4&&t<34.2?.06*Math.abs(Math.sin((t-32.4)*10)):0;
  squash(cx,.07*vx+(t>20.6&&t<20.75?-.12:0)+(t>23.1&&t<23.3?-.15:0)+cheer);cx.sq.position.y=.05*vx;cx.sq.rotation.set(-.03*vx+(t>30.8&&t<32.4?.05:0),0,fear+(t>3.6&&t<4.8?.04*Math.sin(t*30):0));
  squash(cb,.07*vb+cheer+(t>11&&t<11.3?-.1:0));cb.sq.position.y=.05*vb+cheer;cb.sq.rotation.set(-.03*vb+(t>11&&t<16.2?-.06:0),0,(t>11&&t<16.2?-.12:0)+(t>44.6?.04*Math.sin(t*30):0));
  squash(cs,.07*vs+laugh+cheer);cs.sq.position.y=.04*vs+laugh*2+cheer;cs.sq.rotation.set(-.03*vs,0,(t>14.2&&t<15.6?.04*Math.sin(t*34):0)+(t>15.7&&t<17?.12:0));
  squash(ch,.05*vh+cheer*.5);ch.sq.rotation.set(-.025*vh,0,0);setHead(ch,0,0);setHead(ch,1,0);E7.hEye.material.opacity=.7+.3*vh+(t>18.6&&t<22||t>24.1&&t<26.4?.3:0);
  squash(cr,.07*vr+(t>23&&t<23.25?-.18:0)+(t>32.4&&t<34.2?.1*Math.abs(Math.sin((t-32.4)*9)):0));cr.sq.rotation.set(-.03*vr,0,0);
  [cb,cs,ch,cr].forEach(function(c){var p=c.rig.position;spinWheels(c,p.x*.8+p.z*.8)});spinWheels(cx,t>40.6?t*14:cx.rig.position.x*.8+cx.rig.position.z*.8);
  var lit=function(c,on){setHead(c,0,on);setHead(c,1,on);c.heads.forEach(function(h){h.g.visible=false;h.disc.visible=false})};
  lit(cx,t>9&&t<11?1.0:t>40.6?mix(1,.25,seg(t,40.6,46))*(Math.sin(t*25)>-.6?1:.3):.8);lit(cb,t>44.6?1.1:.7);lit(cs,.65);
  /* ---- the booster ---- */
  var fl=.12,heat=0;if(t>20.6&&t<22.0)fl=1.6;if(t>22.0&&t<22.6)fl=1.6*(1-seg(t,22.0,22.6));if(t>23.3&&t<25.6)fl=.7;if(t>25.6&&t<25.9)fl=.4+.3*Math.sin(t*50);if(t>25.9&&t<26.5)fl=1.7;if(t>27.3&&t<29.9)fl=.6;
  if(t>40.6){var dr=seg(t,40.6,47);fl=(1.3-.9*dr)*(.75+.25*Math.sin(t*37));heat=.5+.4*Math.sin(t*9)}
  setFlame(E7.B,fl,heat,t);
  /* ---- Grabbers ---- */
  E7.rack.forEach(function(G,i){var p=grabberPos(G,t),p2=grabberPos(G,t+.05),d=p2.clone().sub(p);G.g.position.copy(p);G.g.rotation.order='YXZ';G.g.visible=true;
    var face=d.lengthSq()>1e-5?Math.atan2(d.x,d.z):(t<G.hop?-.5:Math.atan2(2-p.x,6-p.z));
    if(t<G.th){G.g.rotation.set(0,face,0);var awake=t>G.wk;
      if(t<G.hop){CL2walk(G,0,1,true);G.legs.forEach(function(L){L.hip.rotation.x=.5;L.kn.rotation.x=.8});G.body.position.y=-.2;G.eyeG.material.opacity=awake?Math.min(1,(t-G.wk)*4)*(.75+.25*Math.sin(t*13+i)):0;G.tip.material.emissiveIntensity=awake?1:0}
      else CL2walk(G,t+i*.37,t<12.4?1.6:2.4,true);
      G.body.rotation.set(0,0,0)}
    else{var a=t-G.th,ld=a>.75;G.g.rotation.set(ld?0:a*G.spin*6,face+(ld?0:a*8),ld?1.35*(G.spin>0?1:-1):a*G.spin*4);G.body.position.y=0;
      G.eyeG.material.opacity=a<1.4?Math.max(0,Math.sin(t*50+i))*(1-a/1.4):0;G.tip.material.emissiveIntensity=0;G.legs.forEach(function(L){L.hip.rotation.x=.9*Math.sin(t*20+i)*(ld?0:1)+(ld?.6:0);L.kn.rotation.x=ld?1:.4})}});
  /* ---- the claw is gone (it stayed in the workshop) ---- */
  if(E7.C&&E7.C.g)E7.C.g.visible=false;
  /* ---- Hunter's LOCK ON ---- */
  var la=null;if(t>18.8&&t<22.0)la=HOOKL.clone().add(V(LX,.2,.4));if(t>24.3&&t<26.4)la=RTUBE.clone().add(V(LX,3,0));E7.laser.visible=E7.ret.visible=!!la;
  if(la){var hs=ch.rig.position.clone().add(V(0,1.0,0)).add(V(-Math.sin(hyaw),0,-Math.cos(hyaw)).multiplyScalar(2.6));cl2Seg(E7.laser,hs,la);E7.laser.material.opacity=.6+.4*Math.sin(t*30);
    E7.ret.position.copy(la);E7.ret.lookAt(CAM.position);E7.ret.scale.setScalar(.6+.1*Math.sin(t*12))}
  /* ---- hits: hook latch 22.0, Rally lands 23.0, glass 26.5 ---- */
  var hitP=null,ha=0;[[22.0,HOOKL],[26.5,RTUBE.clone().add(V(0,1.6,0))]].forEach(function(h){var a=t-h[0];if(a>0&&a<.9){hitP=h[1];ha=a}});
  E7.sparks.forEach(function(sp,i){var on=!!hitP;sp.s.visible=on;if(!on)return;var o=hitP.clone().add(V(LX,0,0));sp.s.position.set(o.x+Math.cos(sp.a)*sp.v*ha,o.y+sp.up*ha-6*ha*ha,o.z+Math.sin(sp.a)*sp.v*ha);sp.s.material.opacity=1-ha/.9;sp.s.scale.setScalar(.5*(1-ha/.9)+.1)});
  E9.hitG.material.opacity=hitP&&ha<.25?(1-ha/.25)*.9:0;if(hitP)E9.hitG.position.copy(hitP.clone().add(V(LX,0,0)));
  /* ---- the RALLY tube: glass shatters, the orb flies home ---- */
  var smash=t>26.5;if(E9.rGlass)E9.rGlass.visible=!smash;var tb0=E7.tubes[0];tb0.orb.visible=!smash;tb0.og.visible=!smash;tb0.l.intensity=smash?0:.9;
  E9.shards.forEach(function(s){var a=t-26.5;s.m.visible=a>0;if(a<=0)return;var fl_=Math.min(a,1.2),y=Math.max(.03,s.y0+s.up*fl_-9*fl_*fl_),hor=s.v*Math.min(fl_,(y<=.03?fl_:fl_));
    s.m.position.set(RTUBE.x+Math.cos(s.a)*(1.1+hor),y,RTUBE.z+Math.sin(s.a)*(1.1+hor));s.m.rotation.set(y>.03?s.rx+a*9:-PI/2,s.rz,y>.03?a*7:s.rz)});
  var oa=seg(t,26.6,28.4),o0=RTUBE.clone().add(V(0,3,0)),o1=RFIN.clone().add(V(0,1.0,0));
  var orbP=function(a){var p=o0.clone().lerp(o1,sm(a)*.8+a*.2);p.y+=7*Math.sin(PI*a);return p};
  E9.orb.visible=t>26.5&&t<28.45;E9.orb.position.copy(orbP(oa));E9.orb.material.emissiveIntensity=2+Math.sin(t*20);E9.orbL.intensity=E9.orb.visible?2.5:0;E9.orbG.material.opacity=.8;
  E9.trail.forEach(function(g,i){var a=oa-(i+1)*.025;g.visible=E9.orb.visible&&a>0;if(g.visible){g.position.copy(orbP(a));g.material.opacity=.7*(1-i/10)}});
  var rg=t>28.3&&t<29.8?Math.sin(PI*seg(t,28.3,29.8)):0;E9.rGlow.visible=rg>0;E9.rGlow.position.copy(cr.rig.position).add(V(0,1,0));E9.rGlow.material.opacity=.45*rg;E9.rGlow.scale.setScalar(5+4*rg);
  /* RALLY sparks around Rally (32.4-34.2) */
  E9.rsp.forEach(function(q,i){var a=((t-32.4-q.d)%.9+.9)%.9,on=t>32.4+q.d&&t<34.2;q.s.visible=on;if(!on)return;var o=cr.rig.position;q.s.position.set(o.x+Math.cos(q.a)*q.v*a,o.y+.6+q.up*a-4*a*a,o.z+Math.sin(q.a)*q.v*a);q.s.material.opacity=1-a/.9});
  /* Blaze's TURBO puffs */
  E9.puff.forEach(function(s,i){var on=t>11&&t<16.4;s.visible=on;if(!on)return;var tt=t-i*.06,b=blazeLoop(Math.max(11,tt)),p=b.p.clone().add(V(LX,.7,0)).add(V(Math.sin(b.yaw),0,Math.cos(b.yaw)).multiplyScalar(2.3));s.position.copy(p);s.material.opacity=(1-i/12)*.8;s.scale.setScalar(1+i*.12)});
  /* ---- the twist: the ROCKET tube wakes, the beam drinks X's rocket ---- */
  var rk=sm(seg(t,39.0,39.6));E8.rkG.material.opacity=rk*(.4+.15*Math.sin(t*14));E8.rkL.intensity=rk*3.2;E8.rkOrb.visible=rk>.02;E8.rkOrb.material.emissiveIntensity=rk*(1.6+.8*Math.sin(t*14))+(t>40.6?seg(t,40.6,47)*1.5:0);
  E8.rkOrb.scale.setScalar(.5+.5*rk+(t>40.6?.4*seg(t,40.6,47):0));
  var bon=t>40.6;E9.beam.visible=E9.beamO.visible=bon;var boo=V();E7.B.exh.getWorldPosition(boo);var ko=KTUBE.clone().add(V(LX,3,0));
  if(bon){var bb=sm(seg(t,40.6,40.75)),end=ko.clone().lerp(boo,bb);cl2Seg(E9.beam,ko,end);cl2Seg(E9.beamO,ko,end,1+.25*Math.sin(t*30));E9.beam.material.opacity=.75+.25*Math.sin(t*41);E9.beamO.material.opacity=.22+.1*Math.sin(t*23)}
  E9.flow.forEach(function(s,i){var on=t>40.8;s.visible=on;if(!on)return;var u=((t*1.6+i/16)%1);s.position.copy(boo.clone().lerp(ko,u)).add(V(.25*Math.sin(t*9+i*2),.25*Math.cos(t*7+i),0));s.material.opacity=Math.sin(PI*u)})
  E9.tsp.forEach(function(q,i){var on=t>40.8;q.s.visible=on;if(!on)return;var a=((t*2.2+q.ph)%1),w=cf(cx,[i%2?1.0:-1.0,.2,1.4]);q.s.position.copy(w).add(V(Math.cos(q.a)*a*1.5,a*1.2-a*a*2,Math.sin(q.a)*a*1.5));q.s.material.opacity=1-a});
  /* ---- the lair: engine, tubes, alarm, cages ---- */
  var alarm=t>34.0?sm(seg(t,34.0,34.4)):0,ab=.5+.5*Math.sin(t*8);
  E7.core.material.emissive.setHSL(mix(.08+.04*Math.sin(t*.7),0,alarm),1,.5);E7.core.material.emissiveIntensity=.8+.3*Math.sin(t*5)+alarm*.6;E7.coreG.material.opacity=.6+.3*Math.sin(t*3);E7.coreL.intensity=2+.8*Math.sin(t*5)+alarm;
  E7.tubes.forEach(function(tb,i){if(tb.orb&&i>0){var p=.5+.5*Math.sin(t*3+i);tb.orb.material.emissiveIntensity=.55+.45*p;tb.og.material.opacity=.55+.4*p;tb.orb.position.y=3+.12*Math.sin(t*1.6+i);tb.orb.rotation.y=t*1.5}else if(tb.warn)tb.warn.material.opacity=t>39?1:(Math.sin(t*6)>0?.95:.1)});
  E9.alarm.intensity=alarm*(1.2+1.6*ab);E9.beacons.forEach(function(b,i){b.material.opacity=alarm*(.5+.5*Math.sin(t*8+i*1.6))});E9.bpL.intensity=1.2+alarm*2.5*ab;
  E9.cages.forEach(function(c){c.led.material.opacity=Math.sin(t*5+c.ph)>0?1:.2;c.car.sq.rotation.z=.015*Math.sin(t*1.3+c.ph)});
  var eyeOn=t<4.0?1:(t>34.0?sm(seg(t,34.0,34.8)):.35);E7.ceyeG.material.opacity=eyeOn*(.75+.25*Math.sin(t*9));E7.ceyeI.scale.set(1,Math.max(.02,eyeOn),1);E7.ceyeI.visible=eyeOn>.03;
  if(t>36&&t<37.6){var n_=mix(1,.65,sm(seg(t,36.3,37.0)));E7.ceyeI.scale.set(n_,n_,1)}
  E7.colRim.intensity=t>34?2.5+vc*2:(t<4?2.5+vc*2:1.0+vc*1.5);
  E8.gate.visible=true;E8.gate.position.y=0;E8.pSpot.intensity=0;
  E7.lairDust.forEach(function(d_){var u=d_.userData;d_.position.set(u.b.x+Math.sin(t*u.sp+u.ph)*.8,u.b.y+Math.sin(t*u.sp*.6+u.ph)*.6,u.b.z);d_.material.opacity=.2+.15*Math.sin(t*1.1+u.ph)});
  E7.lamp.position.x=6+Math.sin(t*1.1)*.6;
  E8.chip.visible=false;
  /* ---- camera ---- */
  var p=sh[2](t,k);
  var shake=.03+(t>22.0&&t<22.5?.35*(1-seg(t,22.0,22.5)):0)+(t>23.0&&t<23.3?.25:0)+(t>26.5&&t<27.0?.35*(1-seg(t,26.5,27.0)):0)+(t>15.9&&t<16.6?.12:0)+(t>40.6?.08+(t<41?.3:0):0)+(t>34&&t<36?.05:0);if(frozen)shake=0;
  CAM.position.copy(p[0]).add(V((vn(t*2.1)-.5)*shake*2,(vn(t*2.7+9)-.5)*shake*2,(vn(t*1.9+3)-.5)*shake));CAM.lookAt(p[1]);
  if(t>6.4&&t<7.4)CAM.rotateZ(-.12);if(t>40.2&&t<41.4)CAM.rotateZ(.13);if(t>36&&t<37.6)CAM.rotateZ(-.05);
  CAM.fov=typeof sh[3]==='function'?sh[3](k):sh[3];CAM.updateProjectionMatrix();
  /* ---- base FX off ---- */
  E.gU.value=t;E.tracks.forEach(function(tr_){tr_.m.material.opacity=0;if(tr_.g)tr_.g.material.opacity=0});
  E.flies.forEach(function(f){f.material.opacity=0});
  FX.flash.material.opacity=(t>22.0&&t<22.1?.35:0)+(t>26.5&&t<26.6?.4:0)+(t>40.6&&t<40.7?.3:0);FX.surge.material.opacity=0;L.surge.intensity=0;
  X.screen.material.color.setRGB(0,0,0);X.screenGlow.material.opacity=0;X.nozGlow.material.opacity=0;L.noz.intensity=0;X.bulb.material.emissiveIntensity=0;L.bulb.intensity=0;
  FX.dust.forEach(function(d_){d_.material.opacity=0});
  FX.beam.material.opacity=0;FX.dark.material.opacity=frozen?.25*sm(seg(tr,FREEZE9,FREEZE9+.25)):0;
  R.render(S,CAM)}
var init0=init;
window.EP={DUR:DUR9,init:initC9,render:renderC9};
})();
