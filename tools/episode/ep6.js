/* X: Born to Rocket · Episode 6 "Wake Up, Blaze": cutscene for a vertical Reel (1080x1920, 24 fps).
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

var TK={"x": [0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.62, 0.88, 0.88, 0.8, 0.75, 0.71, 0.61, 0.47, 0.33, 0.24, 0.18, 0.12, 0.08, 0.06, 0.04, 0.03, 0.04, 0.17, 0.42, 0.97, 0.9, 0.8, 0.54, 0.38, 0.76, 0.85, 1.01, 0.97, 0.86, 0.58, 0.38, 0.27, 0.18, 0.12, 0.08, 0.05, 0.03, 0.02, 0.01, 0.01, 0.01, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.05, 0.06, 0.05, 0.04, 0.1, 0.07, 0.19, 0.76, 0.97, 0.76, 0.54, 0.67, 0.59, 0.58, 0.56, 0.44, 0.83, 0.77, 0.64, 0.46, 0.33, 0.25, 0.22, 0.18, 0.13, 0.09, 0.07, 0.06, 0.04, 0.44, 0.94, 0.99, 0.96, 0.99, 0.94, 0.79, 0.56, 0.39, 0.27, 0.18, 0.12, 0.08, 0.05, 0.03, 0.02, 0.01, 0.01, 0.01, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.08, 0.16, 0.24, 0.35, 0.33, 0.25, 0.18, 0.13, 0.18, 0.25, 0.25, 0.22, 0.17, 0.14, 0.11, 0.07, 0.05, 0.03, 0.02, 0.01, 0.01, 0.01, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.06, 0.13, 0.26, 0.28, 0.28, 0.28, 0.26, 0.23, 0.2, 0.17, 0.13, 0.1, 0.07, 0.06, 0.04, 0.03, 0.02, 0.02, 0.01, 0.01, 0.01, 0.0, 0.0, 0.0, 0.0, 0.04, 0.06, 0.24, 0.34, 0.26, 0.2, 0.23, 0.28, 0.27, 0.21, 0.16, 0.13, 0.1, 0.08, 0.05, 0.03, 0.02, 0.01, 0.01, 0.01, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0], "b": [0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.15, 0.17, 0.16, 0.13, 0.09, 0.06, 0.04, 0.02, 0.02, 0.01, 0.01, 0.04, 0.09, 0.24, 0.65, 0.9, 0.68, 0.5, 0.48, 0.44, 0.4, 0.39, 0.3, 0.22, 0.19, 0.28, 0.26, 0.24, 0.29, 0.25, 0.2, 0.45, 0.87, 0.97, 0.94, 0.93, 0.96, 0.91, 0.87, 0.89, 0.83, 0.81, 0.67, 0.6, 0.56, 0.74, 0.65, 0.45, 0.29, 0.19, 0.12, 0.08, 0.2, 0.57, 0.91, 0.83, 0.86, 0.86, 0.87, 0.88, 0.88, 0.93, 0.9, 0.98, 0.96, 0.87, 0.81, 0.74, 0.59, 0.45, 0.32, 0.21, 0.14, 0.09, 0.06, 0.04, 0.03, 0.02, 0.01, 0.01, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.02, 0.04, 0.05, 0.05, 0.05, 0.04, 0.03, 0.02, 0.02, 0.01, 0.01, 0.01, 0.01, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.02, 0.06, 0.13, 0.2, 0.21, 0.71, 0.93, 0.71, 0.56, 0.53, 0.84, 0.78, 0.66, 0.61, 0.5, 0.36, 0.25, 0.16, 0.11, 0.07, 0.05, 0.03, 0.02, 0.02, 0.01, 0.01, 0.01, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.09, 0.17, 0.22, 0.27, 0.29, 0.81, 0.86, 0.79, 0.6, 0.66, 0.97, 0.92, 0.82, 0.64, 0.45, 0.64, 0.85, 0.86, 0.74, 0.54, 0.49, 0.84, 0.79, 0.67, 0.64, 0.75, 0.61, 0.43, 0.36, 0.68, 0.65, 0.56, 0.49, 0.39, 0.28, 0.2, 0.13, 0.08, 0.05, 0.04, 0.02, 0.01, 0.01, 0.01, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.19, 0.39, 0.28, 0.85, 0.84, 0.85, 0.71, 0.48, 0.32, 0.25, 0.2, 0.63, 1.03, 0.84, 0.64, 0.53, 0.46, 0.37, 0.3, 0.23, 0.17, 0.14, 0.09, 0.06, 0.04, 0.03, 0.02, 0.01, 0.01, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0], "s": [0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.01, 0.01, 0.07, 0.31, 0.43, 0.48, 0.55, 0.56, 0.44, 0.32, 0.24, 0.18, 0.14, 0.11, 0.09, 0.07, 0.05, 0.04, 0.03, 0.02, 0.02, 0.15, 0.18, 0.17, 0.17, 0.16, 0.17, 0.12, 0.08, 0.06, 0.05, 0.04, 0.03, 0.07, 0.12, 0.15, 0.26, 0.25, 0.19, 0.14, 0.16, 0.17, 0.19, 0.19, 0.19, 0.19, 0.17, 0.15, 0.15, 0.15, 0.14, 0.13, 0.13, 0.14, 0.13, 0.1, 0.07, 0.09, 0.12, 0.15, 0.14, 0.13, 0.12, 0.09, 0.07, 0.05, 0.04, 0.03, 0.02, 0.01, 0.01, 0.01, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.07, 0.22, 0.31, 0.31, 0.28, 0.22, 0.18, 0.14, 0.11, 0.09, 0.07, 0.05, 0.04, 0.03, 0.08, 0.25, 0.31, 0.23, 0.19, 0.19, 0.35, 0.36, 0.25, 0.25, 0.23, 0.16, 0.2, 0.28, 0.27, 0.26, 0.28, 0.26, 0.19, 0.14, 0.23, 0.27, 0.25, 0.21, 0.15, 0.1, 0.06, 0.04, 0.03, 0.02, 0.01, 0.01, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.02, 0.06, 0.11, 0.15, 0.16, 0.14, 0.11, 0.08, 0.05, 0.03, 0.02, 0.02, 0.01, 0.01, 0.01, 0.02, 0.04, 0.18, 0.24, 0.22, 0.2, 0.16, 0.13, 0.11, 0.08, 0.06, 0.05, 0.04, 0.03, 0.02, 0.01, 0.01, 0.01, 0.01, 0.02, 0.02, 0.02, 0.01, 0.01, 0.01, 0.01, 0.01, 0.08, 0.14, 0.18, 0.19, 0.16, 0.13, 0.1, 0.08, 0.07, 0.05, 0.04, 0.03, 0.02, 0.01, 0.01, 0.02, 0.02, 0.02, 0.02, 0.02, 0.01, 0.01, 0.01, 0.05, 0.08, 0.14, 0.19, 0.29, 0.32, 0.26, 0.19, 0.14, 0.09, 0.07, 0.06, 0.06, 0.1, 0.14, 0.16, 0.14, 0.5, 0.97, 1.13, 1.18, 1.19, 0.98, 1.09, 1.17, 1.03, 1.11, 1.17, 1.04, 0.76, 0.5, 0.33, 0.21, 0.14, 0.09, 0.06, 0.04, 0.03, 0.02, 0.01, 0.01, 0.01, 0.34, 0.81, 1.08, 1.01, 0.67, 0.44, 0.4, 0.79, 1.08, 1.16, 1.19, 1.2, 1.06, 0.8, 0.62, 0.43, 0.29, 0.19, 0.12, 0.08, 0.05, 0.03, 0.02, 0.01, 0.01, 0.01, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.04, 0.08, 0.09, 0.1, 0.12, 0.12, 0.11, 0.16, 0.28, 0.34, 0.38, 0.38, 0.37, 0.35, 0.3, 0.27, 0.25, 0.25, 0.27, 0.25, 0.2, 0.15, 0.11, 0.08, 0.06, 0.04, 0.03, 0.02, 0.01, 0.01, 0.01, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0], "h": [0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.04, 0.12, 0.25, 0.92, 1.03, 0.76, 0.84, 1.01, 0.76, 0.53, 0.63, 0.93, 0.88, 0.79, 0.7, 0.52, 0.35, 0.34, 0.4, 0.33, 0.25, 0.19, 0.14, 0.1, 0.07, 0.06, 0.05, 0.04, 0.03, 0.03, 0.03, 0.03, 0.03, 0.03, 0.03, 0.05, 0.43, 0.39, 0.33, 0.31, 0.71, 0.69, 0.7, 0.67, 0.47, 0.39, 0.66, 0.71, 0.71, 0.68, 0.6, 0.53, 0.47, 0.44, 0.46, 0.53, 0.48, 0.39, 0.32, 0.26, 0.19, 0.14, 0.11, 0.1, 0.08, 0.06, 0.04, 0.03, 0.02, 0.01, 0.01, 0.01, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0]};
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

/* ================= EPISODE 6: "Wake Up, Blaze" (path B: get Blaze to safety) =================
   HOOK 0-1.2: Blaze asleep, the Collector's claw creeps down over him, X shouts "BLAZE! WAKE UP!".
   X rockets in, Blaze wakes ("it's the middle of the-" / "WHOA!") and TURBO-dashes as the claw slams.
   Shifter: "Five more minutes..." X: "Into the box! Now!" - all three reverse into a big cardboard box.
   Inside: "Ooh, is this THE box?" "Shh! Shifter!" The claw hovers... "Ah... ah... ah... ACHOO!"
   The claw grabs the box and flies off with it, leaving the three sitting there. "...Sorry."
   Blaze: "...Okay. You saved my bumper, rookie." X: "So... partners?" Blaze: "Don't push it."
   Hunter on the sill: "He'll be back. And he's not alone." - dozens of yellow eyes in the garden.
   FREEZE 32.0. Cars face -z; yaw: forward = (-sin, -cos); facing +x = -PI/2, facing -x = PI/2. */
var E6={},BXc=V(-17.5,0,7.5),BW=11,BL=8,BH=4.2,LZ=[4.3,7.5,10.7];
function kp(keys,t){var i=0;while(i<keys.length-2&&t>keys[i+1][0])i++;var a=keys[i],b=keys[i+1],k=sm(seg(t,a[0],b[0]));
  var dy=b[3]-a[3];while(dy>PI)dy-=2*PI;while(dy<-PI)dy+=2*PI;return {x:mix(a[1],b[1],k),z:mix(a[2],b[2],k),yaw:a[3]+dy*k,k:k,i:i}}
var H_=-PI/2,W_=PI/2;
/* X: offscreen -> rockets to Blaze -> backs off from the slam -> to Shifter -> race -> J-turn -> reverse into box */
var XK=[[0,-9,14,H_],[1.15,-9,14,H_],[2.0,4.2,8.6,H_],[4.45,4.2,8.6,H_],[5.0,3.0,10.2,H_],[8.0,3.0,10.2,H_],[8.7,9.2,9.0,H_],[9.1,9.2,9.0,W_],[10.2,-10,LZ[0],W_],[10.5,-10.6,LZ[0],H_],[11.0,-17.6,LZ[0],H_],[40,-17.6,LZ[0],H_]];
var BK=[[0,8,6,PI],[4.4,8,6,PI],[4.85,-2,7.6,W_],[9.0,-2,7.6,W_],[10.2,-10,LZ[1],W_],[10.5,-10.4,LZ[1],H_],[11.0,-17.6,LZ[1],H_],[40,-17.6,LZ[1],H_]];
var SK=[[0,12.6,6.4,PI],[8.6,12.6,6.4,PI],[9.0,11.6,7.4,PI-.4],[9.2,11.6,7.4,W_],[10.3,-10,LZ[2],W_],[10.6,-10.8,LZ[2],H_],[11.1,-17.6,LZ[2],H_],[40,-17.6,LZ[2],H_]];
function clawPos(t){
  var P=[[0,8,10,6],[1.2,8,5.4,6],[4.4,8,5.4,6],[4.6,8,3.1,6],[5.4,8,3.3,6],[6.8,12.6,6.2,6.4],[8.2,12.6,4.8,6.4],[8.8,11,6,7],[10.4,-8,6.5,7.5],[11.5,-12,8,9],[13.9,-16.5,8.5,7.5],
         [14.9,-17.5,7.6,7.5],[15.9,-17.5,7.0,7.5],[16.9,-17.5,6.5,7.5],[18.4,-17.5,6.2,7.5],[18.65,-17.5,7.6,7.5],[18.95,-17.5,BH+1.25,7.5],[19.15,-17.5,BH+1.25,7.5],[19.7,-16,10.5,6],[21.0,6,13.5,-13],[22,6,13.5,-20]];
  var i=0;while(i<P.length-2&&t>P[i+1][0])i++;var a=P[i],b=P[i+1],k=sm(seg(t,a[0],b[0]));
  var p=V(mix(a[1],b[1],k),mix(a[2],b[2],k),mix(a[3],b[3],k));if(t>1.2&&t<4.4)p.y+=.18*Math.sin(t*2.6);if(t>10.8&&t<13.9)p.x+=1.2*Math.sin(t*1.9);return p}
var ANCH=V(6,14,-19);

function buildClaw(){
  var M=std(0x2a2d34,{r:.55,m:.55}),M2=std(0x3a3e47,{r:.5,m:.6}),hub=std(0x8a8f99,{r:.3,m:.9});
  E6.segs=[];[.75,.6,.46].forEach(function(r,i){var m=new T.Mesh(new T.CylinderGeometry(r,r,1,14),i%2?M2:M);m.castShadow=true;S.add(m);E6.segs.push(m)});
  var stripe=new T.Mesh(new T.CylinderGeometry(.62,.62,1,14),std(0xffffff,{map:hazardTex6(),r:.6}));S.add(stripe);E6.stripe=stripe;
  var head=new T.Group();S.add(head);E6.head=head;box(head,2.2,1.6,2.2,M2,0,.2,0);cyl(head,.7,.7,.6,M,0,1.2,0,12);
  var eye=new T.Mesh(new T.CircleGeometry(.42,20),new T.MeshBasicMaterial({color:0xffd040}));eye.position.set(0,.1,1.12);head.add(eye);
  E6.eyeG=glow(head,0xffb020,2.6,0,.1,1.5);E6.eyeL=new T.PointLight(0xffc040,2.2,14,1.6);E6.eyeL.position.set(0,-.6,1.4);head.add(E6.eyeL);
  E6.spot=new T.SpotLight(0xffd070,2.6,22,.5,.6,1.4);E6.spot.position.set(0,-.4,0);head.add(E6.spot);E6.spotT=new T.Object3D();E6.spotT.position.set(0,-10,.5);head.add(E6.spotT);E6.spot.target=E6.spotT;
  E6.prongs=[];for(var i=0;i<3;i++){var pg=new T.Group();pg.rotation.y=i*2*PI/3;head.add(pg);var p1=new T.Group();p1.position.set(0,-.5,1.0);pg.add(p1);
    box(p1,.35,1.8,.35,M2,0,-.9,0);var p2=new T.Group();p2.position.y=-1.8;p1.add(p2);var tip=new T.Mesh(new T.ConeGeometry(.22,1.3,6),hub);tip.rotation.x=PI;tip.position.set(0,-.5,-.3);p2.add(tip);p2.rotation.x=-.9;E6.prongs.push(p1)}
  outline(head,.05)}
function hazardTex6(){var t=canvasTex(256,64,function(c,w,h){c.fillStyle='#f2c418';c.fillRect(0,0,w,h);c.fillStyle='#111';for(var x=-64;x<w+64;x+=40){c.beginPath();c.moveTo(x,0);c.lineTo(x+20,0);c.lineTo(x-12,h);c.lineTo(x-32,h);c.fill()}});return t}
function segTo(m,a,b){var d=b.clone().sub(a),L=d.length();m.position.copy(a).addScaledVector(d,.5);m.scale.set(1,Math.max(.01,L),1);m.quaternion.setFromUnitVectors(V(0,1,0),d.normalize())}

function buildBigBox(){
  var g=new T.Group(),card=std(0xb98a55,{r:.85}),card2=std(0xa47744,{r:.9}),tape=std(0xd9c08a,{r:.5});
  box(g,BL,BH,.14,card,0,BH/2,-BW/2);box(g,BL,BH,.14,card,0,BH/2,BW/2);box(g,.14,BH,BW,card2,-BL/2,BH/2,0);box(g,BL,.14,BW,card,0,BH,0);box(g,.6,.02,BW+.02,tape,0,BH+.08,0);
  var fl=box(g,.12,1.6,BW,card2,BL/2+.7,BH-.7,0);fl.rotation.z=-.9;
  var lb=new T.Mesh(new T.PlaneGeometry(3.4,1.1),new T.MeshBasicMaterial({map:canvasTex(256,84,function(c,w,h){c.fillStyle='rgba(0,0,0,0)';c.clearRect(0,0,w,h);c.fillStyle='#3a2210';c.font='bold 46px Arial';c.textAlign='center';c.fillText('FRAGILE',w/2,56);c.strokeStyle='#3a2210';c.lineWidth=4;c.strokeRect(8,8,w-16,h-16)}),transparent:true}));
  lb.position.set(0,BH*.55,BW/2+.08);g.add(lb);outline(g,.03);g.position.copy(BXc);S.add(g);E6.box=g}
function zTex(){return canvasTex(64,64,function(c,w,h){c.fillStyle='#dfe8ff';c.font='bold 50px Arial';c.textAlign='center';c.fillText('z',w/2,50)})}

function initC(){
  var info=init0();
  [X.flame,X.flameCore,X.exGlow].forEach(function(o){if(o)o.visible=false});if(X.life)X.life.visible=false;
  X.printer.position.set(-4,0,-6);
  var bi=0;S.children.forEach(function(g){if(g.isGroup&&g.children.length===9&&g.position.y===0&&g.position.z>-2.5){g.position.set(g.position.x<0?-22.4:21,0,-3-(bi++)*2.4)}});
  S.children.forEach(function(g){if(!g.isGroup)return;var p=g.position;if(Math.abs(p.x+13)<.1&&Math.abs(p.z-9)<.1)p.set(-13,0,-3);if(Math.abs(p.x+5.8)<.1&&Math.abs(p.z-10.4)<.1)p.set(-6.5,0,20);if(Math.abs(p.x-6.3)<.1&&Math.abs(p.z-10.6)<.1)p.set(20,0,-8)});
  E6.B=addBooster(cars.x);
  cars.hunter=buildCar('hunter',0xfff1c4);cars.hunter.heads.forEach(function(h){h.g.visible=false;h.disc.visible=false;h.sl.visible=false});
  E6.hEye=glow(cars.hunter.sq,0xff2020,2.2,0,.9,-2.7);
  [cars.x,cars.blaze,cars.shifter].forEach(function(c){c.heads.forEach(function(h){h.g.visible=false;h.disc.visible=false})});
  buildWorkshopExtras();buildBigBox();buildClaw();buildOutside();
  L.gRim=new T.DirectionalLight(0x8fb4ff,0);S.add(L.gRim);S.add(L.gRim.target);
  /* blaze's turbo streaks */
  E6.streak=[];for(var i=0;i<14;i++){var s_=glow(S,0xffa040,1.6,0,0,0);s_.visible=false;E6.streak.push(s_)}
  /* z's */
  var zt=zTex();E6.zs=[];for(var i=0;i<8;i++){var z=new T.Sprite(new T.SpriteMaterial({map:zt,transparent:true,depthWrite:false}));z.visible=false;S.add(z);E6.zs.push(z)}
  /* the eyes in the garden */
  E6.eyes=[];var r=rng(91);for(var i=0;i<16;i++){var x=OX-12+r()*30,z=-22-r()*34,y=GY+6+r()*3;var pair=[glow(E.out,0xffc030,6,x-1.5,y,z),glow(E.out,0xffc030,6,x+1.5,y,z)];pair.forEach(function(g_){g_.material.opacity=0});E6.eyes.push({p:pair,t:30.6+i*.09+r()*.2})}
  /* dust puffs for the slam and the sneeze */
  E6.dust=[];for(var i=0;i<24;i++){var s_=new T.Sprite(new T.SpriteMaterial({map:smokeTex,color:0x8a8478,transparent:true,depthWrite:false}));s_.visible=false;S.add(s_);E6.dust.push({s:s_,a:r()*6.28,v:1.5+r()*3,up:.4+r()*1.2,sz:.8+r()*1.2})}
  return info}

/* shots: [a,b,fn(t,k)->[pos,look],fov,out] */
function cf(c,off){var y=c.rig.rotation.y,f=V(-Math.sin(y),0,-Math.cos(y)),rt=V(-f.z,0,f.x);return c.rig.position.clone().addScaledVector(rt,off[0]).add(V(0,off[1],0)).addScaledVector(f,off[2])}
function lo(a,b,k){return [mix(a[0],b[0],k),mix(a[1],b[1],k),mix(a[2],b[2],k)]}
function onc(cn,o0,o1,l0,l1){return function(t,k){var c=cars[cn];return [cf(c,lo(o0,o1,k)),cf(c,lo(l0,l1,k))]}}
function W2(a,b,la,lb){return function(t,k){return [V().fromArray(lo(a,b,k)),V().fromArray(lo(la,lb,k))]}}
var SH6=[
 [0,1.2,onc('blaze',[1.8,1.2,10],[1.5,1.3,8.8],[0,3.8,0],[0,3.5,0]),48],
 [1.2,2.2,W2([12,2.6,16],[11.4,2.5,15.4],[2,1.2,9],[3,1.2,8.6]),46],
 [2.2,3.6,onc('blaze',[1.6,1.5,7.4],[1.3,1.5,6.6],[0,1.4,0],[0,1.4,0]),36],
 [3.6,4.4,function(t,k){var b=cars.blaze.rig.position;return [b.clone().add(V(5,1.4,7)),E6.head.position.clone().add(V(0,-.8,0))]},46],
 [4.4,5.2,W2([18,3.4,2],[17.4,3.2,2.6],[6,2,6.5],[4,2,6.8]),50],
 [5.2,6.6,onc('shifter',[1.4,1.4,7.4],[1.2,1.4,6.6],[0,1.3,0],[0,1.3,0]),36],
 [6.6,8.0,function(t,k){return [V(20,3.2,15).lerp(V(19,3.4,14),k),E6.head.position.clone().add(V(0,-1.2,0))]},46],
 [8.0,9.0,onc('x',[3.5,1.6,6.5],[3.1,1.6,5.8],[0,1.4,0],[0,1.4,0]),38],
 [9.0,10.2,function(t,k){var x=cars.x.rig.position.x;return [V(x-6,1.4,17),V(x-2,1.3,7.5)]},48],
 [10.2,11.0,W2([-7.5,1.8,7.5],[-8.5,1.7,7.5],[-17,1.4,7.5],[-17,1.4,7.5]),52],
 [11.0,12.8,W2([-11.6,1.5,10.7],[-12.2,1.5,10.7],[-17.6,1.3,10.7],[-17.6,1.3,10.7]),40],
 [12.8,13.9,W2([-12.4,1.4,5.6],[-12.8,1.4,5.2],[-17.6,1.3,LZ[0]],[-17.6,1.3,LZ[0]]),38],
 [13.9,15.6,function(t,k){return [V(-11,3.2,22).lerp(V(-11.6,3.4,21),k),E6.head.position.clone().add(V(0,-2.6,0))]},46],
 [15.6,17.0,W2([-11.0,1.3,10.9],[-11.4,1.3,10.8],[-17.6,1.4,LZ[2]],[-17.6,1.4,LZ[2]]),38],
 [17.0,18.4,function(t,k){return [V(-13,12.5,19).lerp(V(-13.6,12,18),k),E6.head.position.clone().add(V(0,-1.5,0))]},40],
 [18.4,19.4,W2([-11,3.0,23],[-11.4,3.2,22.4],[-17.5,2.6,7.5],[-17.5,3.2,7.5]),50],
 [19.4,20.6,W2([-6.5,2.6,15],[-7,2.9,14.4],[-17.5,1.8,7.5],[-17.5,2.2,7.5]),48],
 [20.6,21.4,function(t,k){return [V(-6,4,12),E6.head.position.clone()]},56],
 [21.4,23.4,onc('blaze',[1.3,1.4,7.0],[1.1,1.4,6.2],[0,1.3,0],[0,1.3,0]),36],
 [23.4,25.4,W2([-9.5,2.4,1.0],[-9.8,2.3,1.6],[-17.6,1.3,6],[-17.6,1.3,6]),44],
 [25.4,27.4,onc('x',[-.6,1.4,6.6],[-.5,1.4,5.6],[0,1.3,0],[0,1.3,0]),34],
 [27.4,28.8,onc('blaze',[1.6,1.6,6.4],[1.4,1.5,5.8],[-.6,1.3,0],[-.6,1.3,0]),38],
 [28.8,30.4,W2([4.6,2.6,0],[5,2.9,-1],[6,9.4,-11.2],[6,9.6,-11.2]),46],
 [30.4,32.0,W2([OX+.4,12.5,-8],[OX+.6,12.1,-9.4],[OX+3,GY+5,-36],[OX+3,GY+5,-38]),54,1],
 [32.0,33.0,W2([OX+.6,12.1,-9.4],[OX+.6,12.1,-9.4],[OX+3,GY+5,-38],[OX+3,GY+5,-38]),54,1]];
function shot6(t){for(var i=0;i<SH6.length;i++)if(t<SH6[i][1]||i===SH6.length-1)return SH6[i]}

function placeK(c,keys,t,talk){var p=kp(keys,t);c.rig.position.set(p.x,0,p.z);c.rig.rotation.set(0,p.yaw,0);return p}
function renderC(tr){
  var t=Math.min(tr,FREEZE),frozen=tr>=FREEZE,cx=cars.x,cb=cars.blaze,cs=cars.shifter,ch=cars.hunter;
  /* cars */
  var px=placeK(cx,XK,t),pb=placeK(cb,BK,t),ps=placeK(cs,SK,t);
  var vx=tk('x',t),vb=tk('b',t),vs=tk('s',t),vh=tk('h',t);
  var sleepB=t<2.3,sleepS=t<8.6;
  squash(cx,.07*vx+(t>10.5&&t<11.0?.04*Math.sin(t*50):0));cx.sq.position.y=.05*vx;cx.sq.rotation.set(-.03*vx,0,t>10.2&&t<10.5?-.15:0);
  squash(cb,(sleepB?.02*Math.sin(t*1.8):0)+.07*vb+(t>4.3&&t<4.45?-.12:0));cb.sq.position.y=.05*vb+(t>3.6&&t<4.4?.25*Math.sin(PI*seg(t,3.6,4.0)):0);cb.sq.rotation.set(-.03*vb,0,0);
  var ah=t>14.4&&t<18.5?.06*Math.max(0,Math.sin((t-14.4)*PI/1.05)):0,achoo=t>18.45&&t<18.8?Math.sin(PI*seg(t,18.45,18.8)):0;
  squash(cs,(sleepS?.025*Math.sin(t*1.5+1):0)+.07*vs-ah-.12*achoo);cs.sq.position.y=.04*vs+.6*achoo;cs.sq.rotation.set(-.03*vs+.15*ah,0,t>19.3&&t<20.2?.08*Math.sin(t*20):0);
  /* nudge at "don't push it" */
  if(t>27.9&&t<28.6){var nk=Math.sin(PI*seg(t,27.9,28.6));cb.rig.position.z-=.5*nk;cx.rig.position.z-=.25*Math.max(0,Math.sin(PI*seg(t,28.05,28.7)))}
  [cx,cb,cs].forEach(function(c,i){var p=[px,pb,ps][i];spinWheels(c,p.x*.8+p.z*.8)});
  var lit=function(c,on){setHead(c,0,on);setHead(c,1,on);c.heads.forEach(function(h){h.g.visible=false;h.disc.visible=false})};
  lit(cx,t>1.0?(t>11&&t<19.3?.25:.7):0);lit(cb,sleepB?0:(t>11&&t<19.3?.25:.6));lit(cs,sleepS?0:(t>11&&t<19.3?.25:.5));
  /* X booster */
  var fl=.12;if(t>1.15&&t<2.1)fl=1.4*(1-sm(seg(t,1.8,2.1)));if(t>9.0&&t<10.3)fl=.9;if(t>25.5&&t<27.3)fl=.25+.2*vx;setFlame(E6.B,fl,0,t);
  /* blaze turbo streak */
  E6.streak.forEach(function(s_,i){var tt=t-i*.03;var on=tt>4.4&&tt<4.9&&t<5.4;s_.visible=on;if(!on)return;var p=kp(BK,tt);s_.position.set(p.x,1.1,p.z);s_.material.opacity=.7*(1-i/14)*(1-seg(t,4.9,5.4));s_.scale.set(2.6,1.0,1)});
  /* z's */
  E6.zs.forEach(function(z,i){var who=i<4?cb:cs,on=i<4?sleepB:sleepS;var ph=((t*.55+i*.25)%1);z.visible=on&&t>0;if(!on)return;var p=who.rig.position;z.position.set(p.x+.6+ph*1.2,2.8+ph*2.4,p.z-.4);z.scale.setScalar(.5+ph*.6);z.material.opacity=.85*Math.sin(PI*ph)});
  /* claw: telescoping boom from outside the window to the head */
  var hp=clawPos(t),hid=t>21.6;E6.head.position.copy(hp);E6.head.rotation.set(0,Math.atan2(cx.rig.position.x-hp.x,cx.rig.position.z-hp.z)*.3,0);
  var A=ANCH,d=hp.clone().add(V(0,1.4,0)).sub(A);[0,1,2].forEach(function(i){var a=A.clone().addScaledVector(d,i*.3),b=A.clone().addScaledVector(d,Math.min(1,(i+1)*.36));segTo(E6.segs[i],a,b);E6.segs[i].visible=!hid});
  segTo(E6.stripe,A.clone().addScaledVector(d,.05),A.clone().addScaledVector(d,.25));E6.stripe.visible=!hid;E6.head.visible=!hid;
  var open=1;if(t>4.5&&t<5.3)open=.2;if(t>18.85)open=.15;if(t>8.2&&t<8.6)open=.3;E6.prongs.forEach(function(p){p.rotation.x=mix(.15,-.75,open)});
  E6.eyeG.material.opacity=.75+.25*Math.sin(t*11);E6.eyeG.scale.setScalar(t>17&&t<18.4?3.6:2.6);E6.eyeL.intensity=hid?0:2.4;E6.spot.intensity=hid?0:2.8;
  /* the box: sits, jumps on the sneeze, gets carried off */
  var bj=achoo;E6.box.visible=t<21.6;
  if(t<18.95){E6.box.position.set(BXc.x,.5*bj,BXc.z);E6.box.rotation.set(0,0,.05*bj);E6.box.scale.set(1,1+.08*bj,1)}
  else{E6.box.position.copy(hp).add(V(0,-BH-1.25,0));E6.box.rotation.set(0,0,.06*Math.sin(t*7));E6.box.scale.set(1,1,1)}
  /* dust: slam 4.6, sneeze 18.5 */
  E6.dust.forEach(function(dd,i){var t0=i<12?4.6:18.5,o=i<12?V(8,0,6):V(BXc.x+BL/2,0,BXc.z),a=t-t0,on=a>0&&a<1.4;dd.s.visible=on;if(!on)return;var kk=a/1.4;
    dd.s.position.set(o.x+Math.cos(dd.a)*dd.v*Math.sqrt(a)*1.6,.5+dd.up*a,o.z+Math.sin(dd.a)*dd.v*Math.sqrt(a)*1.6);dd.s.scale.setScalar(dd.sz*(1+kk*2));dd.s.material.opacity=.45*(1-kk)});
  /* hunter on the sill */
  ch.rig.visible=t>28.3;ch.rig.position.set(6,8.07,-9.8);ch.rig.rotation.set(0,PI,0);squash(ch,.05*vh);ch.sq.position.y=0;ch.sq.rotation.set(-.025*vh,0,0);setHead(ch,0,0);setHead(ch,1,0);
  E6.hEye.material.opacity=.7+.3*vh;
  /* garden eyes */
  E6.eyes.forEach(function(e){var on=sm(seg(t,e.t,e.t+.25));e.p.forEach(function(g_){g_.material.opacity=on*(.85+.15*Math.sin(t*9+e.t*3))})});
  /* camera */
  var sh=shot6(Math.min(tr,DUR-.001)),k=sm(seg(t,sh[0],Math.min(sh[1],FREEZE+.001))),p=sh[2](t,k);
  var shake=.03+(t>4.6&&t<5.1?.25*(1-seg(t,4.6,5.1)):0)+(t>18.45&&t<18.9?.18:0)+(t>18.95&&t<19.5?.1:0);if(frozen)shake=0;
  CAM.position.copy(p[0]).add(V((vn(t*2.1)-.5)*shake*2,(vn(t*2.7+9)-.5)*shake*2,(vn(t*1.9+3)-.5)*shake));CAM.lookAt(p[1]);CAM.fov=sh[3];CAM.updateProjectionMatrix();
  var out=!!sh[4];E.out.visible=out;E.board.visible=false;
  if(!out){S.fog.color.setHex(0x0a1230);S.fog.near=40;S.fog.far=95;S.background.setHex(0x05070f);
    L.moon.position.set(10,26,-40);L.moon.target.position.set(0,0,0);L.moon.intensity=1.3;L.hemi.intensity=.38;L.rim.intensity=1.3;L.gRim.intensity=0;L.red.intensity=0;L.board.intensity=0;L.colRim.intensity=0;
    var sc=L.moon.shadow.camera;sc.left=-26;sc.right=26;sc.top=26;sc.bottom=-26;sc.updateProjectionMatrix()}
  else{S.fog.color.setHex(0x0b1433);S.fog.near=50;S.fog.far=200;S.background.setHex(0x060a18);var ctr=V(OX+3,GY,-34);L.moon.target.position.copy(ctr);L.moon.position.copy(ctr).add(V(70,95,-380).normalize().multiplyScalar(60));L.moon.intensity=1.2;
    var sc=L.moon.shadow.camera;sc.left=-34;sc.right=34;sc.top=34;sc.bottom=-34;sc.updateProjectionMatrix();L.hemi.intensity=.3;L.rim.intensity=0;L.red.intensity=0;L.board.intensity=0;L.colRim.intensity=0;L.gRim.intensity=0}
  E.gU.value=t;E.tracks.forEach(function(tr_){tr_.m.material.opacity=0;if(tr_.g)tr_.g.material.opacity=0});
  E.flies.forEach(function(f){var u=f.userData;f.position.set(u.b.x+Math.sin(t*u.sp+u.ph)*2,u.b.y+Math.sin(t*u.sp*1.3+u.ph*2),u.b.z+Math.cos(t*u.sp*.8+u.ph)*2);f.material.opacity=Math.max(0,Math.sin(t*2.2*u.sp+u.ph))*.7});
  FX.flash.material.opacity=(t>4.6&&t<4.7?.25:0)+(t>18.45&&t<18.55?.2:0);FX.surge.material.opacity=0;L.surge.intensity=0;
  X.screen.material.color.setRGB(0,0,0);X.screenGlow.material.opacity=0;X.nozGlow.material.opacity=0;L.noz.intensity=0;X.bulb.material.emissiveIntensity=0;L.bulb.intensity=0;
  FX.dust.forEach(function(d_){var u=d_.userData;d_.position.set(u.b.x+Math.sin(t*u.sp+u.ph)*.6,u.b.y+Math.sin(t*u.sp*.7+u.ph*2)*.5,u.b.z+Math.cos(t*u.sp*.8+u.ph)*.5);d_.material.opacity=.35+.25*Math.sin(t*1.3+u.ph)});
  FX.beam.material.opacity=.07;FX.dark.material.opacity=frozen?.25*sm(seg(tr,FREEZE,FREEZE+.25)):0;
  R.render(S,CAM)}
var init0=init;
window.EP={DUR:DUR,init:initC,render:renderC};
})();
