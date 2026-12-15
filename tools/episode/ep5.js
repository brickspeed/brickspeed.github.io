/* X: Born to Rocket · Episode 5 "Partners": cutscene for a vertical Reel (1080x1920, 24 fps).
   Same contract as ep1.js (EP.init / EP.render(t) / EP.DUR), injected into the tester page by film.py. */
(function(){
var T=THREE,DUR=27.5,FREEZE=26.4;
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

var TK={x:[0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.04, 0.14, 0.67, 0.81, 0.62, 0.41, 0.31, 0.24, 0.16, 0.13, 0.43, 0.34, 0.6, 0.59, 0.45, 0.3, 0.22, 0.19, 0.16, 0.14, 0.11, 0.09, 0.06, 0.05, 0.04, 0.03, 0.02, 0.01, 0.01, 0.01, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.07, 0.15, 0.19, 0.19, 0.2, 0.2, 0.2, 0.18, 0.16, 0.14, 0.12, 0.1, 0.08, 0.06, 0.05, 0.04, 0.03, 0.02, 0.02, 0.01, 0.01, 0.01, 0.01, 0.01, 0.01, 0.01, 0.18, 0.43, 0.48, 0.43, 0.29, 0.24, 0.24, 0.27, 0.23, 0.19, 0.17, 0.16, 0.18, 0.39, 0.82, 1.08, 1.05, 1.01, 0.94, 0.82, 0.68, 0.5, 0.36, 0.27, 0.18, 0.15, 0.19, 0.23, 0.22, 0.14, 0.09, 0.06, 0.04, 0.02, 0.02, 0.01, 0.01, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.21, 0.81, 0.97, 1.1, 0.95, 0.71, 0.47, 0.37, 0.6, 0.58, 0.44, 0.29, 0.2, 0.16, 0.13, 0.09, 0.06, 0.04, 0.02, 0.02, 0.01, 0.01, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.14, 0.76, 1.07, 0.95, 0.72, 0.48, 0.33, 0.21, 0.17, 0.85, 0.76, 0.59, 0.53, 0.56, 0.54, 0.54, 0.49, 0.37, 0.24, 0.17, 0.14, 0.12, 0.08, 0.05, 0.03, 0.02, 0.01, 0.01, 0.01, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.13, 0.22, 0.37, 0.43, 0.45, 0.42, 0.43, 0.44, 0.51, 0.48, 0.46, 0.45, 0.45, 0.4, 0.34, 0.28, 0.23, 0.17, 0.14, 0.12, 0.11, 0.11, 0.14, 0.13, 0.09, 0.16, 0.25, 0.26, 0.22, 0.15, 0.1, 0.07, 0.04, 0.03, 0.02, 0.01, 0.01, 0.01, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0],h:[0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.02, 0.09, 0.13, 0.12, 0.46, 0.73, 0.72, 0.68, 0.71, 0.74, 0.77, 0.73, 0.73, 0.75, 0.82, 0.89, 0.84, 0.76, 0.68, 0.65, 0.68, 0.51, 0.42, 0.54, 0.67, 0.61, 0.45, 0.3, 0.21, 0.14, 0.1, 0.07, 0.05, 0.03, 0.02, 0.01, 0.01, 0.01, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.44, 0.94, 0.98, 0.87, 0.66, 0.53, 0.41, 0.31, 0.22, 0.15, 0.11, 0.08, 0.05, 0.04, 0.03, 0.02, 0.01, 0.01, 0.01, 0.07, 0.7, 1.03, 0.92, 0.9, 0.75, 0.63, 0.63, 0.52, 0.39, 0.28, 0.2, 0.14, 0.1, 0.07, 0.04, 0.03, 0.02, 0.01, 0.01, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.67, 0.48, 0.49, 0.99, 1.13, 1.12, 0.98, 0.78, 0.57, 0.39, 0.27, 0.19, 0.14, 0.09, 0.06, 0.04, 0.02, 0.02, 0.01, 0.01, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.22, 0.57, 0.49, 0.42, 0.81, 1.08, 1.06, 0.81, 0.54, 0.42, 0.39, 0.42, 0.42, 0.35, 0.26, 0.21, 0.22, 0.21, 0.17, 0.12, 0.09, 0.07, 0.04, 0.03, 0.02, 0.01, 0.01, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.03, 0.43, 0.51, 0.49, 0.38, 0.37, 0.61, 0.83, 0.8, 0.77, 0.71, 0.63, 0.61, 0.59, 0.49, 0.35, 0.27, 0.3, 0.46, 0.37, 0.28, 0.44, 0.51, 0.5, 0.45, 0.38, 0.31, 0.25, 0.22, 0.3, 0.35, 0.34, 0.25, 0.17, 0.12, 0.08, 0.05, 0.03, 0.02, 0.01, 0.01, 0.01, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0]};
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

/* ================= EPISODE 5: "Partners" (path A: team up with Hunter) =================
   New short format: cold open, cars talk, one power moment, ~27 s story.
   0-2.6   COLD OPEN on Midnight Drift: Rally speeds alone, a giant claw drops out of the dark and lifts her away.
   2.6-6.4 Hunter's flowerpot lair: "Still want in, rookie?" / "Let's catch him." - they rev and roll out.
   6.4-20  The track: Hunter scans "Got him. Dead ahead." THE COLLECTOR: a huge claw truck with Rally hanging
           from the arm. The claw swings Rally at X, X dodges. "Lock on!" Hunter's laser marks the wrist,
           "ROCKET!" X rocket-jumps into it, the claw snaps open, Rally drops free. "We did it!"
           The claw's eye glares back, the truck roars off into the fog and drops a photo.
   20-26.4 "He dropped something." Blaze's photo, circled. "He's going after Blaze." X: "Not on my watch."
   FREEZE 26.4.  Cars face -z; track coords: s along centreline, u sideways (game normal). */
CH.rally={id:'rally',name:'RALLY',ab:'RALLY',col:'#ff4fa3',body:0xff4fa3,set:'Base'};
var S1,S2,TR,LEN,KS,RC={},E5={},OX5=OX;
function inScene(sc,fn){var o=S;S=sc;try{return fn()}finally{S=o}}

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

/* ---------- track helpers (Midnight Drift; long straight = s -43 .. 106) ---------- */
function tkk(s){var f=(((s%LEN)+LEN)%LEN)/TR.DS,k0=Math.floor(f),u=f-k0;k0=k0%TR.N;return [k0,(k0+1)%TR.N,u]}
function lerpA(a,k){return a[k[0]]*(1-k[2])+a[k[1]]*k[2]}
function trk(s,u){var k=tkk(s),p0=TR.P[k[0]],p1=TR.P[k[1]],x=p0.x*(1-k[2])+p1.x*k[2],z=p0.z*(1-k[2])+p1.z*k[2];
  var tx=lerpA(TR.TX,k),tz=lerpA(TR.TZ,k),l=Math.hypot(tx,tz);tx/=l;tz/=l;var nx=tz,nz=-tx;u=u||0;
  return {x:x+nx*u,y:lerpA(TR.H,k),z:z+nz*u,tx:tx,tz:tz,nx:nx,nz:nz,e:lerpA(TR.E,k)}}
function TP(s,u,dy){var p=trk(s,u);return V(p.x,p.y+(dy||0),p.z)}
function keyv(ts,vs,t){var i=0;while(i<ts.length-2&&t>ts[i+1])i++;return mix(vs[i],vs[i+1],sm(seg(t,ts[i],ts[i+1])))}
function placeT(c,s,u,yo,lift,pitch,roll){var p=trk(s,u);c.rig.position.set(p.x,p.y+(lift||0),p.z);c.rig.rotation.set(0,Math.atan2(-p.tx,-p.tz)+(yo||0),0);c.sq.rotation.set(pitch||0,0,roll||0);return p}

/* ---------- motion plan along the straight ---------- */
function sRally(t){return 20+14*t}                                                     /* cold open */
var XT=[6.4,9.0,13.6,15.8,17.6,20.5],XS=[-40,-14,32,54,72,82];
function sX(t){return t<6.4?-40:keyv(XT,XS,Math.min(t,20.5))}
function sTruck(t){if(t<3)return sRally(Math.min(t,1.4))+18+(t>1.4?14*(t-1.4):0);var b=sX(t)+24;if(t>17.6)b+=5*Math.pow(t-17.6,2);return b}
var LX=-2.4,LH=2.6;

/* ---------- THE COLLECTOR ---------- */
function hazardTex(){var t=canvasTex(256,64,function(c,w,h){c.fillStyle='#f2c418';c.fillRect(0,0,w,h);c.fillStyle='#111';for(var x=-64;x<w+64;x+=40){c.beginPath();c.moveTo(x,0);c.lineTo(x+20,0);c.lineTo(x-12,h);c.lineTo(x-32,h);c.fill()}});return t}
function buildCollector(){
  var g=new T.Group(),M=std(0x2a2d34,{r:.55,m:.55}),M2=std(0x3a3e47,{r:.5,m:.6}),rust=std(0x6b3a1e,{r:.85}),rub=std(0x121316,{r:.9}),hub=std(0x8a8f99,{r:.3,m:.9}),glass=std(0x0b0e16,{r:.1,m:.6});
  var sq=new T.Group();g.add(sq);
  box(sq,7.2,1.4,17,M,0,2.3,0);                                                       /* chassis */
  [-5.6,0.4,5.6].forEach(function(z){[-1,1].forEach(function(sd){var w=cyl(sq,1.95,1.95,1.3,rub,sd*3.95,1.95,z,26);w.rotation.z=PI/2;var hb=cyl(sq,.9,.9,1.34,hub,sd*3.97,1.95,z,10);hb.rotation.z=PI/2;
    for(var k=0;k<6;k++){var sp=new T.Mesh(new T.ConeGeometry(.18,.6,6),hub);sp.rotation.z=-sd*PI/2;var a=k*PI/3;sp.position.set(sd*4.7,1.95+Math.sin(a)*.5,z+Math.cos(a)*.5);sq.add(sp)}})});
  box(sq,6.8,4.6,5,M2,0,5.3,-5.8);box(sq,6.4,1.6,.2,glass,0,6.4,-8.32);              /* cab + windshield */
  var gr=box(sq,5.8,2.6,.4,M,0,3.6,-8.5);for(var i=0;i<9;i++)box(sq,.18,2.2,.2,hub,-2.6+i*.65,3.6,-8.75);  /* grille */
  var bm=new T.Mesh(new T.BoxGeometry(7.6,.9,.7),std(0xffffff,{map:hazardTex(),r:.6}));bm.position.set(0,2.1,-8.9);sq.add(bm);
  for(var i=0;i<7;i++){var tth=new T.Mesh(new T.ConeGeometry(.28,.9,6),hub);tth.rotation.x=-PI/2;tth.position.set(-3+i,2.1,-9.6);sq.add(tth)}
  E5.eyes=[];[-1,1].forEach(function(sd){var e=new T.Mesh(new T.CircleGeometry(.75,24),new T.MeshBasicMaterial({color:0xffd040}));e.position.set(sd*2.0,4.9,-8.76);e.rotation.y=PI;sq.add(e);
    var brow=box(sq,2.0,.45,.3,M,sd*2.0,5.75,-8.8);brow.rotation.z=sd*.35;var gl_=glow(sq,0xffb020,5,sd*2.0,4.9,-9.2);E5.eyes.push(gl_);
    var sl=new T.SpotLight(0xffd070,2.5,60,.45,.6,1.5);sl.position.set(sd*2,4.9,-9);sq.add(sl);var tg=new T.Object3D();tg.position.set(sd*2,0,-40);sq.add(tg);sl.target=tg});
  /* cargo bed with caged cars */
  box(sq,7,.4,10.4,rust,0,3.2,2.6);[-3.4,3.4].forEach(function(x){box(sq,.3,2.6,10.4,M2,x,4.6,2.6)});
  for(var i=0;i<6;i++)box(sq,7,.3,.3,M2,0,5.9,-2.2+i*1.9);
  [[-1.7,1.0],[1.7,4.2]].forEach(function(c){var cg=new T.Group();cg.position.set(c[0],3.4,c[1]);sq.add(cg);box(cg,2.4,1.2,3.6,std(0x55585f,{r:.6}),0,.7,0);
    for(var i=0;i<6;i++)for(var sd=-1;sd<=1;sd+=2){cyl(cg,.05,.05,2.2,hub,sd*1.4,1.1,-1.7+i*.68,6)}
    for(var i=-1;i<=1;i+=2)box(cg,3,.1,.1,hub,0,2.2,i*1.8);var lg=glow(cg,0xff3030,.6,0,1.4,-1.9);lg.material.opacity=.6});
  /* exhaust stacks */
  [-2.6,2.6].forEach(function(x){cyl(sq,.38,.42,5.4,hub,x,7.7,-3.4,12);cyl(sq,.5,.5,.4,M,x,10.4,-3.4,12)});
  /* tail lights */
  [-3,3].forEach(function(x){var tl=new T.Mesh(new T.PlaneGeometry(1.2,.5),new T.MeshBasicMaterial({color:0xff2020}));tl.position.set(x,3.2,8.52);sq.add(tl);glow(sq,0xff1a1a,2.4,x,3.2,8.9)});
  /* rust streaks */
  var r=rng(77);for(var i=0;i<30;i++){var rs=box(sq,.2+r()*.6,.3+r()*1.6,.05,rust,(r()<.5?-1:1)*3.62,3+r()*3,-7+r()*15);rs.rotation.y=PI/2}
  /* the arm: turret at the rear, boom, forearm, wrist, claw head with an eye + three prongs */
  var tur=new T.Group();tur.position.set(0,6.8,6.8);sq.add(tur);cyl(tur,1.4,1.6,1.2,M2,0,0,0,20);
  var sh=new T.Group();tur.add(sh);var boom=box(sh,1.1,1.1,8,M,0,0,4);box(sh,1.2,.35,8,std(0xffffff,{map:hazardTex()}),0,.6,4);
  var el=new T.Group();el.position.z=8;sh.add(el);cyl(el,.8,.8,1.3,M2,0,0,0,16).rotation.z=PI/2;
  var fa=box(el,.9,.9,7,M,0,0,3.5);for(var i=0;i<3;i++){var hose=cyl(el,.12,.12,6.6,std(0x111111),.55,.2,3.4,6);hose.rotation.x=PI/2}
  var wr=new T.Group();wr.position.z=7;el.add(wr);
  var head=new T.Group();wr.add(head);box(head,2.2,1.6,2.2,M2,0,-.4,0);cyl(head,.7,.7,.6,M,0,.6,0,12);
  var eye=new T.Mesh(new T.CircleGeometry(.42,20),new T.MeshBasicMaterial({color:0xffd040}));eye.position.set(0,-.4,1.12);head.add(eye);E5.cEye=glow(head,0xffb020,2.6,0,-.4,1.5);
  E5.prongs=[];for(var i=0;i<3;i++){var pg=new T.Group();pg.rotation.y=i*2*PI/3;head.add(pg);var p1=new T.Group();p1.position.set(0,-1.1,1.0);pg.add(p1);
    var a1=box(p1,.35,1.8,.35,M2,0,-.9,0);var p2=new T.Group();p2.position.y=-1.8;p1.add(p2);var tip=new T.Mesh(new T.ConeGeometry(.22,1.3,6),hub);tip.rotation.x=PI;tip.position.set(0,-.5,-.3);tip.rotation.z=0;p2.add(tip);p2.rotation.x=-.9;E5.prongs.push(p1)}
  E5.wristPt=new T.Object3D();E5.wristPt.position.set(0,-.2,0);head.add(E5.wristPt);
  outline(g,.05);
  E5.truck={g:g,rig:g,sq:sq,tur:tur,sh:sh,el:el,wr:wr,head:head};return g}
/* 2-link IK in the turret's plane: b = distance behind the turret, y = height relative to it */
function armIK(b,y){var L1=8,L2=7,D=Math.min(L1+L2-.01,Math.hypot(b,y)),c2=(D*D-L1*L1-L2*L2)/(2*L1*L2),a2=Math.acos(Math.max(-1,Math.min(1,c2)));
  var th1=Math.atan2(-y,b)-Math.atan2(L2*Math.sin(a2),L1+L2*Math.cos(a2));return [th1,a2]}
function setArm(yaw,b,y,open,headYaw){var a=armIK(b,y),tk_=E5.truck;tk_.tur.rotation.y=yaw;tk_.sh.rotation.x=a[0];tk_.el.rotation.x=a[1];tk_.wr.rotation.x=-(a[0]+a[1]);tk_.head.rotation.y=headYaw||0;
  E5.prongs.forEach(function(p){p.rotation.x=mix(.15,-.75,open)})}

/* ---------- photo of Blaze, circled ---------- */
function buildPhoto(){var g=new T.Group();box(g,2.7,.04,3.25,std(0xf6f2e8,{r:.8}),0,0,0,{cast:false});
  var img=new T.Mesh(new T.PlaneGeometry(2.4,2.4),new T.MeshBasicMaterial({map:portrait('blaze','#5b6478','#b8b0a2')}));img.rotation.x=-PI/2;img.position.set(0,.03,-.16);g.add(img);
  var lb=new T.Mesh(new T.PlaneGeometry(2.4,.6),new T.MeshBasicMaterial({map:labelTex('BLAZE - TURBO','#1a1a1a','#f6f2e8')}));lb.rotation.x=-PI/2;lb.position.set(0,.03,1.3);g.add(lb);
  var mk=new T.Mesh(new T.PlaneGeometry(3.3,3.3),new T.MeshBasicMaterial({map:markTex('o'),transparent:true,depthWrite:false}));mk.rotation.x=-PI/2;mk.position.set(0,.05,-.15);g.add(mk);
  var nt=new T.Mesh(new T.PlaneGeometry(2.4,.6),new T.MeshBasicMaterial({map:labelTex('NEXT','#d01818','rgba(0,0,0,0)'),transparent:true}));nt.rotation.x=-PI/2;nt.position.set(.6,.06,-1.55);nt.rotation.z=.2;g.add(nt);
  return g}

/* ---------- init ---------- */
function initC(){
  var info=init0();S1=S;
  [X.flame,X.flameCore,X.exGlow].forEach(function(o){if(o)o.visible=false});if(X.life)X.life.visible=false;
  E5.wB=addBooster(cars.x);
  cars.hunter=buildCar('hunter',0xfff1c4);cars.hunter.heads.forEach(function(h){h.g.visible=false;h.disc.visible=false});
  E5.eyeL=glow(cars.hunter.sq,0xff2020,2.0,0,.9,-2.7);
  [cars.x,cars.blaze,cars.shifter].forEach(function(c){c.heads.forEach(function(h){h.g.visible=false;h.disc.visible=false})});
  buildOutside();
  L.gRim=new T.DirectionalLight(0x8fb4ff,.9);S.add(L.gRim);S.add(L.gRim.target);
  /* ---- the track ---- */
  S2=new T.Scene();TR=BSTRACK.build('drift');S2.add(TR.G);LEN=TR.N*TR.DS;
  S2.background=new T.Color(0x070b22);S2.fog=new T.Fog(0x0a1030,30,150);
  TR.lights.forEach(function(l){var c=l.clone();if(l.isDirectionalLight){c.castShadow=true;c.intensity*=.8;c.shadow.mapSize.set(1024,1024);var sc=c.shadow.camera;sc.left=-40;sc.right=40;sc.top=40;sc.bottom=-40;sc.far=200;E5.sun=c}S2.add(c)});
  if(E5.sun){S2.add(E5.sun.target)}
  S2.add(new T.HemisphereLight(0x4058b0,0x10081a,.4));
  E5.rim=new T.DirectionalLight(0x9fc0ff,.8);S2.add(E5.rim);S2.add(E5.rim.target);
  inScene(S2,function(){
    RC.x=buildCar('x',0xfff4d6);RC.h=buildCar('hunter',0xfff1c4);RC.r=buildCar('rally',0xfff1c4);
    [RC.x,RC.h,RC.r].forEach(function(c){c.heads.forEach(function(h){h.g.visible=false;h.disc.visible=false})});
    RC.h.heads.forEach(function(h){h.sl.visible=false});
    E5.B=addBooster(RC.x);E5.hEye=glow(RC.h.sq,0xff2020,2.2,0,.9,-2.7);E5.hEyeL=new T.PointLight(0xff2a2a,0,10,2);E5.hEyeL.position.set(0,1.2,-3.2);RC.h.sq.add(E5.hEyeL);
    S2.add(buildCollector());
    E5.laser=new T.Mesh(new T.CylinderGeometry(.045,.045,1,6,1,true),new T.MeshBasicMaterial({color:0xff2a2a,transparent:true,opacity:0,blending:T.AdditiveBlending,depthWrite:false}));S2.add(E5.laser);
    E5.ret=new T.Group();S2.add(E5.ret);var rm=new T.MeshBasicMaterial({color:0xff2a2a,transparent:true,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide});
    var ring=new T.Mesh(new T.RingGeometry(1.15,1.3,40),rm);E5.ret.add(ring);[0,1,2,3].forEach(function(i){var b_=new T.Mesh(new T.PlaneGeometry(.12,.8),rm);var a=i*PI/2;b_.position.set(Math.cos(a)*1.65,Math.sin(a)*1.65,0);b_.rotation.z=a+PI/2;E5.ret.add(b_)});
    E5.retG=glow(E5.ret,0xff2020,1.2,0,0,0);
    /* scan fan from Hunter's eye */
    var fg=new T.BufferGeometry();fg.setAttribute('position',new T.Float32BufferAttribute([0,0,0,-3.5,0,-14,3.5,0,-14],3));
    E5.fan=new T.Mesh(fg,new T.MeshBasicMaterial({color:0xff2020,transparent:true,opacity:0,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide}));E5.fan.position.set(0,.9,-2.8);RC.h.sq.add(E5.fan);
    E5.photo=buildPhoto();S2.add(E5.photo);
    E5.sparks=[];for(var i=0;i<46;i++){var sp=glow(S2,i%2?0xffd070:0xffa040,.55,0,0,0);sp.visible=false;E5.sparks.push(sp)}
    E5.puffs=[];for(var i=0;i<60;i++){var p=new T.Sprite(new T.SpriteMaterial({map:smokeTex,color:0x8f939c,transparent:true,depthWrite:false}));p.visible=false;S2.add(p);E5.puffs.push(p)}
    E5.flashL=new T.PointLight(0xffe0a0,0,40,2);S2.add(E5.flashL);
  });
  return info}

/* ---------- where things are ---------- */
function rallyFree(t){/* after the drop */var s0=sX(15.6)+6;var k=seg(t,15.0,15.6),s=s0+keyv([15.6,17.6,20.5],[0,10,16],t);return s}
function wristW(){return E5.wristPt.getWorldPosition(new T.Vector3())}
function truckPose(t){
  var s=sTruck(t),p=placeT(E5.truck,s,0,0,0,0,0);var yaw=0,b=6,y=1,open=0,hy=0;
  if(t<3){var gk=sm(seg(t,.9,1.4)),lk=sm(seg(t,1.45,2.4));b=mix(mix(9,11.2,gk),6,lk);y=mix(mix(3,-4.0,gk),1,lk);open=t<1.4?1-sm(seg(t,1.25,1.45))*1:0;open=t<0.9?1:open}
  else{
    if(t>10.4&&t<12.2){var k=Math.sin(PI*seg(t,10.5,11.9));yaw=E5.swSign*.75*k;y=mix(1,-1.6,k);b=mix(6,7.5,k)}
    if(t>14.95){open=sm(seg(t,14.95,15.15))*(1-sm(seg(t,16.5,17.5))*.4);y=mix(1,3,sm(seg(t,15,16)))}
    if(t>17.4){hy=PI*sm(seg(t,17.5,18.1))*(1-sm(seg(t,19.0,19.6)));}
  }
  E5.truck.sq.position.y=.08*Math.sin(t*9)+(t>17.6&&t<18.3?.25*Math.sin(PI*seg(t,17.6,18.3)):0);
  E5.truck.sq.rotation.z=.012*Math.sin(t*5.3);
  setArm(yaw,b,y,open,hy);
  return p}

/* X's rocket jump: track -> wrist -> landing */
function xPose(t){
  var s=sX(t),u=LX,yo=0,lift=0,pitch=0,roll=0,fl=.15+.1*Math.sin(t*30),air=null;
  if(t>10.9&&t<12.0){var k=Math.sin(PI*seg(t,10.9,12.0));u=LX-3.2*k;yo=.25*Math.sin(PI*seg(t,10.9,11.6))*(t<11.6?1:-1);roll=.05*Math.sin(t*40)*k}
  if(t>13.7&&t<14.2)fl=mix(.3,2.6,sm(seg(t,13.7,14.0)));
  if(t>=14.2&&t<15.8){var hit=E5.hitPt||TP(sX(15),0,8);var a=TP(sX(14.2),LX,0),c=TP(sX(15.8),-1,0),k1=seg(t,14.2,15.0),k2=seg(t,15.0,15.8);
    if(t<15.0){air=a.clone().lerp(hit,sm(k1));air.y=mix(a.y,hit.y,Math.pow(k1,.8));pitch=mix(0,.55,sm(seg(k1,0,.4)))*(1-sm(seg(k1,.8,1)));fl=2.6}
    else{air=hit.clone().lerp(c,k2);air.y=mix(hit.y,c.y,k2*k2)+2.5*Math.sin(PI*k2)*(1-k2);pitch=mix(-.3,0,k2);roll=mix(.4,0,sm(k2));fl=mix(1.2,.2,k2)}}
  if(t>15.8&&t<16.2)lift=0;
  if(t>24.0)fl=.4+.5*sm(seg(t,24.4,25.2))*(.8+.2*Math.sin(t*30));
  var v=tk('x',t);
  return {s:s,u:u,yo:yo,lift:lift+.05*v,pitch:pitch-.03*v,roll:roll,fl:fl,air:air,sq:.07*v+(t>15.8&&t<16.1?-.14*Math.sin(PI*seg(t,15.8,16.1)):0)}}
function hPose(t){var s=sX(t)+.6,u=LH,yo=0;if(t>20.0){s=mix(sX(20)+.6,84.4,sm(seg(t,20.0,21.4)));u=mix(LH,.4,sm(seg(t,20.0,21.4)))}
  var v=tk('h',t);return {s:s,u:u,yo:yo,sq:.05*v,pitch:-.025*v}}

/* ---------- shots: [a,b,fn(t,k)->[pos,look],fov,scene] ---------- */
function carF(c,off){var y=c.rig.rotation.y,f=V(-Math.sin(y),0,-Math.cos(y)),rt=V(-f.z,0,f.x);return c.rig.position.clone().addScaledVector(rt,off[0]).add(V(0,off[1],0)).addScaledVector(f,off[2])}
function lerpO(a,b,k){return [mix(a[0],b[0],k),mix(a[1],b[1],k),mix(a[2],b[2],k)]}
function onC(c,o0,o1,l0,l1){return function(t,k){return [carF(c(),lerpO(o0,o1,k)),carF(c(),lerpO(l0,l1,k))]}}
var ZB2=POT.z-9.5;
var SH5=[
 [0,0.9,onC(function(){return RC.r},[-6.8,1.3,3.2],[-6.4,1.2,.8],[0,1,1.2],[0,1,1.2]),42,2],
 [0.9,1.6,onC(function(){return RC.r},[2.2,9.5,5.5],[2.0,10,5.0],[0,0,0],[0,1.2,0]),48,2],
 [1.6,2.6,function(t,k){var s=sRally(1.6)-12;return [TP(s,1.4,1.3+k*.4),wristW()]},46,2],
 [2.6,4.4,function(t,k){return [V(POT.x-6.8,GY+3.4,POT.z+6.4).lerp(V(POT.x-6.2,GY+3.2,POT.z+5.8),k),V(POT.x+3,GY+1.6,POT.z+3)]},40,1],
 [4.4,5.4,function(t,k){return [V(POT.x+2.8,GY+1.6,POT.z+6.8).lerp(V(POT.x+2.4,GY+1.6,POT.z+6.0),k),V(POT.x-3,GY+1.4,POT.z+3)]},34,1],
 [5.4,6.4,function(t,k){return [V(POT.x,GY+5,POT.z-6).lerp(V(POT.x,GY+4.4,POT.z-4.6),k),V(POT.x,GY+1.5,POT.z+10)]},50,1],
 [6.4,7.8,function(t,k){var s=sX(t);return [TP(s+11-2*k,0,1.0),TP(s,0,1.4)]},42,2],
 [7.8,9.0,onC(function(){return RC.h},[2.6,1.0,5.6],[2.2,1.0,4.8],[0,1.0,0],[0,1.0,0]),36,2],
 [9.0,10.4,function(t,k){var s=sX(t);return [TP(s-9+2*k,0,4.6),TP(sTruck(t)+2,0,5.5)]},44,2],
 [10.4,11.2,function(t,k){var s=sX(t);return [TP(s+2,-15,2.6),TP(s+8,-1,3.6)]},50,2],
 [11.2,12.2,onC(function(){return RC.x},[1.5,1.2,6.5],[1.2,1.2,5.8],[0,1.2,0],[0,1.2,0]),40,2],
 [12.2,13.6,function(t,k){return [carF(RC.h,lerpO([-1.8,2.6,-6.5],[-1.6,2.4,-5.6],k)),wristW()]},40,2],
 [13.6,14.3,onC(function(){return RC.x},[7.5,2.8,-11],[6.6,2.6,-9.8],[0,1.3,-2.2],[0,1.3,-2.2]),40,2],
 [14.3,15.0,function(t,k){var s=sX(t);return [TP(s+2,-14,5+k),RC.x.rig.position.clone().add(V(0,1,0))]},52,2],
 [15.0,15.8,function(t,k){var w=E5.hitPt.clone(),p=trk(sX(15),0),n=V(p.nx,0,p.nz),f=V(p.tx,0,p.tz);return [w.clone().addScaledVector(n,-10).addScaledVector(f,-3+1.2*k).add(V(0,-2.5,0)),w.clone().add(V(0,-1.5,0))]},48,2],
 [15.8,16.6,function(t,k){var s=sX(16.6)+12;return [TP(s,-7,1.6),TP(sX(t)+4,0,1.5)]},44,2],
 [16.6,17.6,onC(function(){return RC.x},[2.2,1.3,7.4],[1.9,1.3,6.6],[1.5,1.2,0],[1.5,1.2,0]),38,2],
 [17.6,18.8,function(t,k){var h=E5.truck.head.getWorldPosition(new T.Vector3());var bk=TP(sTruck(t)+16,0,0).sub(TP(sTruck(t),0,0)).normalize();return [h.clone().addScaledVector(bk,10-2*k).add(V(1.5,1.2,0)),h.clone().add(V(0,-.6,0))]},38,2],
 [18.8,20.0,function(t,k){return [TP(86,-3.5,1.8),TP(100,0,3+2*k)]},48,2],
 [20.0,21.6,function(t,k){return [TP(91.8,2.2,.7),TP(88,1.8,1)]},40,2],
 [21.6,22.7,function(t,k){var p=E5.photo.position,q=trk(89,0),f=V(q.tx,0,q.tz);return [p.clone().addScaledVector(f,-(4.2-1.0*k)).add(V(0,3.6-.8*k,0)),p.clone().addScaledVector(f,.2)]},40,2],
 [22.7,23.8,function(t,k){var p=E5.photo.position,q=trk(89,0),f=V(q.tx,0,q.tz);return [p.clone().addScaledVector(f,-(2.8-.5*k)).add(V(0,2.6-.4*k,0)),p.clone().addScaledVector(f,.1)]},36,2],
 [23.8,25.0,onC(function(){return RC.x},[.6,1.2,6.4],[.5,1.2,5.4],[0,1.3,0],[0,1.3,0]),34,2],
 [25.0,27.5,function(t,k){var s=sX(t);return [TP(s-11+.8*k,-.9,2.6),TP(s+30,0,2.5)]},44,2]];
function shot5(t){for(var i=0;i<SH5.length;i++)if(t<SH5[i][1]||i===SH5.length-1)return SH5[i]}

/* ---------- render ---------- */
function renderLair(t,sh,k){
  var cx=cars.x,ch=cars.hunter;
  var go=sm(seg(t,5.6,6.4)),turn=sm(seg(t,5.2,5.7));
  var xp=V(POT.x-3,GY,POT.z+3),hp=V(POT.x+3,GY,POT.z+3);
  cx.rig.position.copy(xp).add(V(0,0,go*6));cx.rig.rotation.set(0,mix(-PI/2+PI,PI,turn)-PI/2*(1-turn)+0,0);
  cx.rig.rotation.y=mix(-PI/2,PI,turn);ch.rig.position.copy(hp).add(V(0,0,go*6));ch.rig.rotation.y=mix(PI/2,PI,turn);
  var vx=tk('x',t),vh=tk('h',t),rev=t>5.0&&t<5.8?.05*Math.sin(t*40):0;
  squash(cx,.07*vx+rev);cx.sq.position.y=.05*vx;cx.sq.rotation.set(-.03*vx,0,0);squash(ch,.05*vh+rev);ch.sq.position.y=0;ch.sq.rotation.set(-.025*vh,0,0);
  setHead(cx,0,t>5.2?1:.5);setHead(cx,1,t>5.2?1:.5);setHead(ch,0,0);setHead(ch,1,0);cx.heads.forEach(function(h){h.g.visible=false;h.disc.visible=false});
  E5.eyeL.material.opacity=.7+.3*vh;setFlame(E5.wB,t>5.0?.5+.4*Math.sin(t*30):.1,0,t);
  [cars.blaze,cars.shifter].forEach(function(c){c.rig.position.set(-200,0,0)});
  E.out.visible=true;E.board.visible=true;E.gU.value=t;
  S.fog.color.setHex(0x0b1433);S.fog.near=30;S.fog.far=80;S.background.setHex(0x060a18);
  var ctr=V(POT.x,GY,POT.z);L.moon.target.position.copy(ctr);L.moon.position.copy(ctr).add(V(70,95,-380).normalize().multiplyScalar(60));L.moon.intensity=1.4;
  var sc=L.moon.shadow.camera;sc.left=-34;sc.right=34;sc.top=34;sc.bottom=-34;sc.near=1;sc.far=160;sc.updateProjectionMatrix();
  L.hemi.intensity=.24;L.rim.intensity=0;L.gRim.intensity=.8;L.gRim.position.copy(xp).add(V(-6,6,12));L.gRim.target.position.copy(xp);
  L.red.intensity=2.4;L.board.intensity=1.5;L.colRim.intensity=0;E.radar.rotation.z=-t*2.4;
  E.tracks.forEach(function(tr_){tr_.m.material.opacity=.8;if(tr_.g)tr_.g.material.opacity=.5});
  E.flies.forEach(function(f){f.material.opacity=0});
  var p=sh[2](t,k);CAM.position.copy(p[0]);CAM.lookAt(p[1]);CAM.fov=sh[3];CAM.updateProjectionMatrix();
  FX.flash.material.opacity=0;FX.dark.material.opacity=0;FX.surge.material.opacity=0;
  R.render(S1,CAM)}

function renderTrack(t,tr,sh,k,frozen){
  /* the truck & its arm */
  if(!E5.swSign){var p0=trk(60,0),y0=Math.atan2(-p0.tx,-p0.tz),rx=Math.cos(y0),rz=-Math.sin(y0);E5.swSign=Math.sign(rx*(-p0.nx)+rz*(-p0.nz))||1}
  truckPose(t);E5.truck.g.updateMatrixWorld(true);
  if(!E5.hitPt){var tsv=t;truckPose(15.0);E5.truck.g.updateMatrixWorld(true);E5.hitPt=wristW().add(V(0,-.6,1.4));truckPose(tsv);E5.truck.g.updateMatrixWorld(true)}
  var w=wristW(),eyeOn=.85+.15*Math.sin(t*13);
  E5.cEye.material.opacity=(t>17.6&&t<19.6?1:.6)*eyeOn;E5.cEye.scale.setScalar(t>17.9&&t<19.4?1.8:2.6);
  E5.eyes.forEach(function(g_){g_.material.opacity=.9});
  /* Rally: driving, grabbed, hanging, dropped, free */
  var rc=RC.r;
  if(t<1.42){placeT(rc,sRally(t),0,0,0,0,0);spinWheels(rc,sRally(t));squash(rc,0);rc.sq.position.y=0}
  else if(t<15.0){var hang=w.clone().add(V(0,-2.7,0));var sw=.12*Math.sin(t*3.1)+(t>10.4&&t<12.2?.25*Math.sin(PI*seg(t,10.5,11.9)):0);
    rc.rig.position.copy(hang).add(V(0,-1.3,0));rc.rig.rotation.set(0,E5.truck.g.rotation.y+.15*Math.sin(t*1.7),0);rc.sq.rotation.set(sw*.6,0,sw);spinWheels(rc,t*30);squash(rc,0);rc.sq.position.y=0}
  else if(t<15.6){var k2=seg(t,15.0,15.6),a=E5.hitPt.clone().add(V(0,-3.4,-1.4)),b=TP(rallyFree(15.6),1.0,0);rc.rig.position.copy(a.lerp(b,k2));rc.rig.position.y=mix(E5.hitPt.y-3.4,b.y,k2*k2);
    rc.sq.rotation.set(.4*(1-k2),0,.6*Math.sin(k2*6)*(1-k2));rc.rig.rotation.y=Math.atan2(-trk(rallyFree(15.6),0).tx,-trk(rallyFree(15.6),0).tz)}
  else{var s=rallyFree(t);placeT(rc,s,mix(1.0,5.6,sm(seg(t,16.4,18.4))),0,0,0,0);var bk=seg(t,15.6,16.1);squash(rc,-.16*Math.sin(PI*bk));rc.sq.position.y=.5*Math.sin(PI*Math.min(1,bk*1.4))*(1-bk);spinWheels(rc,s)}
  var rh=t<1.4?1:(t>16.2&&t<17.4?((t*8|0)%2):.4);setHead(rc,0,rh);setHead(rc,1,rh);rc.heads.forEach(function(h){h.g.visible=false;h.disc.visible=false});
  /* X */
  var xo=xPose(t),cx=RC.x;
  if(xo.air){cx.rig.position.copy(xo.air);var pp=trk(xo.s,0);cx.rig.rotation.set(0,Math.atan2(-pp.tx,-pp.tz),0);cx.sq.rotation.set(xo.pitch,0,xo.roll)}
  else placeT(cx,xo.s,xo.u,xo.yo,0,xo.pitch,xo.roll);
  cx.sq.position.y=xo.lift;squash(cx,xo.sq);spinWheels(cx,xo.s);setFlame(E5.B,xo.fl,0,t);var hl=t>6.4?.6:0;setHead(cx,0,hl);setHead(cx,1,hl);cx.heads.forEach(function(h){h.g.visible=false;h.disc.visible=false});
  cx.rig.visible=t>3;
  /* Hunter */
  var ho=hPose(t),chh=RC.h;placeT(chh,ho.s,ho.u,0,0,ho.pitch,0);squash(chh,ho.sq);chh.sq.position.y=0;spinWheels(chh,ho.s);chh.rig.visible=t>3;
  var scan=t>7.4&&t<9.0?sm(seg(t,7.4,7.7))*(1-sm(seg(t,8.7,9.0))):0;E5.fan.material.opacity=.18*scan;E5.fan.rotation.y=.35*Math.sin(t*3.5);
  var lock=t>12.3&&t<15.0?sm(seg(t,12.3,12.6)):0;
  E5.hEye.material.opacity=Math.min(1,.55+scan+lock+.4*tk('h',t));E5.hEyeL.intensity=2*Math.max(scan,lock);
  if(lock>0){var hp=chh.sq.localToWorld(V(0,.9,-2.8)),d=w.clone().sub(hp),Ld=d.length();E5.laser.position.copy(hp).addScaledVector(d,.5);E5.laser.scale.set(1,Ld,1);E5.laser.quaternion.setFromUnitVectors(V(0,1,0),d.normalize());E5.laser.material.opacity=.65*lock*(.8+.2*Math.sin(t*31))}
  else E5.laser.material.opacity=0;
  E5.ret.visible=lock>0;if(lock>0){E5.ret.position.copy(w);E5.ret.lookAt(CAM.position);var rs=mix(2.4,1,sm(seg(t,12.3,12.9)));E5.ret.scale.setScalar(rs);E5.ret.rotation.z+=0;E5.ret.children.forEach(function(c){if(c.material)c.material.opacity=lock*(.75+.25*Math.sin(t*16))})}
  /* the photo flutters down */
  var ph=E5.photo,pl=TP(89,.2,.05),pk=seg(t,18.4,19.8);
  if(t<18.4){ph.visible=false;E5.ph0=w.clone()}else{ph.visible=true;var top=E5.ph0.clone();ph.position.copy(top.lerp(pl,pk));ph.position.y=mix(E5.ph0.y,pl.y,pk);ph.position.x+=Math.sin(pk*9)*1.6*(1-pk);ph.rotation.set(Math.sin(pk*11)*.9*(1-pk),pk*5+(1-pk)*0,Math.cos(pk*8)*.7*(1-pk))}
  if(t>=19.8){ph.position.copy(pl);var yy=Math.atan2(-trk(89,0).tx,-trk(89,0).tz);ph.rotation.set(0,yy+.12,0)}
  /* sparks: swing scrape 11.1, impact 15.0 */
  E5.sparks.forEach(function(sp,i){var t0=i<20?11.15:15.0,a=t-t0,on=a>0&&a<.7;sp.visible=on;if(!on)return;var r=h1(i*7.3),r2=h1(i*3.1+1);
    var o=i<20?TP(sX(t0)+1,LX-1.2,.4):E5.hitPt.clone();var v=V((r-.5)*9,2+r2*6,(h1(i*5.7)-.5)*9);sp.position.copy(o).addScaledVector(v,a).add(V(0,-9*a*a,0));sp.material.opacity=1-a/.7;sp.scale.setScalar(.5)});
  E5.flashL.position.copy(E5.hitPt||w);E5.flashL.intensity=t>15.0&&t<15.4?8*(1-seg(t,15.0,15.4)):0;
  /* exhaust smoke from the truck stacks */
  E5.puffs.forEach(function(p,i){var age=((t*6+i*.37)%3)/3;var tt=t-age*3;if(tt<0){p.visible=false;return}var sd=i%2?2.6:-2.6;var st=E5.truck.sq.localToWorld(V(sd,10.6,-3.4));
    p.visible=true;p.position.copy(st).add(V(0,age*5,0)).addScaledVector(V(trk(sTruck(t),0).tx,0,trk(sTruck(t),0).tz),-age*6);p.scale.setScalar(1.2+age*4);p.material.opacity=.45*(1-age)});
  /* light rigs */
  var mid=cx.rig.position.clone();if(E5.sun){E5.sun.target.position.copy(mid);E5.sun.position.copy(mid).add(V(30,60,-20))}
  E5.rim.position.copy(mid).add(V(-10,8,18));E5.rim.target.position.copy(mid);
  var p=sh[2](t,k);var shake=(t>15.0&&t<15.5?.35*(1-seg(t,15.0,15.5)):0)+(t>14.2&&t<15.0?.08:0)+(t>17.6&&t<18.4?.12:0)+.03;if(frozen)shake=0;
  CAM.position.copy(p[0]).add(V((vn(t*2.3)-.5)*shake*2,(vn(t*2.9+9)-.5)*shake*2,(vn(t*1.7+3)-.5)*shake));CAM.lookAt(p[1]);CAM.fov=sh[3];CAM.updateProjectionMatrix();
  FX.flash.material.opacity=(t>15.0&&t<15.12?.3:0);FX.dark.material.opacity=frozen?.25*sm(seg(tr,FREEZE,FREEZE+.25)):0;FX.surge.material.opacity=0;
  R.render(S2,CAM)}

function renderC(tr){var t=Math.min(tr,FREEZE),frozen=tr>=FREEZE,sh=shot5(Math.min(tr,DUR-.001)),k=sm(seg(t,sh[0],Math.min(sh[1],FREEZE+.001)));
  if(sh[4]===1){if(CAM.parent!==S1)S1.add(CAM);CAM.far=500;renderLair(t,sh,k)}else{if(CAM.parent!==S2)S2.add(CAM);CAM.far=420;renderTrack(t,tr,sh,k,frozen)}}
var init0=init;
window.EP={DUR:DUR,init:initC,render:renderC};
})();
