/* X: Born to Rocket · Episode 1 — cutscene for a vertical Reel (1080x1920, 24 fps, 26 s).
   Injected into the tester page by film.py after the game has loaded: it reuses the game's three.js and
   its own car models (window.BSMakeCar), stops the game loop and draws its own scene. EP.render(t) is
   deterministic, so any frame can be filmed in any order. No text and no sound in the picture. */
(function(){
var T=THREE,DUR=26,FREEZE=23.0;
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
  burst(55,6.3,0,3.4,-1.8,12);burst(18,6.35,-5.4,14,3.4,7);burst(18,6.4,5.4,14,3.4,7);burst(30,7.25,0,3.4,-1.8,9);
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
  puff(8,7.8,new T.Vector3(0,3.6,-1.8),new T.Vector3(0,1.4,0),.8,2.2,2.6,0x8a8f9c);
  FX.puffAt=FX.smoke.length;
  FX.xPuff=[];  /* X's puff is placed relative to his exhaust each frame */
  for(var i=0;i<7;i++){var s=new T.Sprite(new T.SpriteMaterial({map:smokeTex,color:0xb7bcc8,transparent:true,depthWrite:false}));s.visible=false;S.add(s);FX.xPuff.push({s:s,d:i*.05,v:new T.Vector3((r2()-.5)*.8,.6+r2()*.9,1.4+r2()*1.2),sz:.9+r2()*.9,rot:r2()*6})}
  FX.dark=new T.Mesh(new T.PlaneGeometry(10,10),new T.MeshBasicMaterial({color:0x000000,transparent:true,opacity:0,depthTest:false,depthWrite:false}));FX.dark.position.z=-1.2;FX.dark.renderOrder=998;CAM.add(FX.dark);
  FX.flash=new T.Mesh(new T.PlaneGeometry(10,10),new T.MeshBasicMaterial({color:0xeaf6ff,transparent:true,opacity:0,depthTest:false,depthWrite:false}));FX.flash.position.z=-1.1;FX.flash.renderOrder=999;CAM.add(FX.flash);
}

/* ---------------- camera path ---------------- */
var KEYS=[ /* time, position, look-at */
 [0,  [9,13.5,32],  [1.5,6,-4]],
 [4.5,[5.5,8.8,23], [0,3.8,-2]],
 [8.5,[3,6.4,17],   [0,3.1,-2]],
 [11.5,[1.2,4.2,11.2],[0,2.8,-2]],
 [13.4,[.5,3.5,8.4],[0,2.6,-2]],
 [15.0,[11.5,4.3,-5.5],[0,2.6,-4.4]],
 [17.8,[12.5,4.9,-6.8],[0,2.4,-4.6]],
 [20.6,[2.6,6.6,21],[0,2.4,0]],
 [23, [0,7.6,30],   [0,2.4,.6]],
 [26, [0,7.6,30],   [0,2.4,.6]]];
var CP,CL;
function camAt(t){var n=KEYS.length,i=0;while(i<n-2&&t>KEYS[i+1][0])i++;var a=KEYS[i][0],b=KEYS[i+1][0],f=cl((t-a)/(b-a));
  f=mix(f,sm(f),.35);var u=(i+f)/(n-1);return [CP.getPoint(u),CL.getPoint(u)]}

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
  CP=new T.CatmullRomCurve3(KEYS.map(function(k){return new T.Vector3().fromArray(k[1])}),false,'centripetal');
  CL=new T.CatmullRomCurve3(KEYS.map(function(k){return new T.Vector3().fromArray(k[2])}),false,'centripetal');
  return {ok:true,wheels:(cars.x.m.wheels||[]).length}
}

/* ---------------- one frame at time t ---------------- */
function render(tr){
  var t=Math.min(tr,FREEZE),frozen=tr>=FREEZE;
  /* camera + shake */
  var c=camAt(Math.min(tr,KEYS[KEYS.length-1][0])),pos=c[0],look=c[1];
  var sh=sm(seg(t,5.4,6.3))*.04+(t>6.25&&t<8.2?Math.exp(-(t-6.25)*2.2)*.42:0)+(t>7.2&&t<8?Math.exp(-(t-7.2)*4)*.2:0);
  if(frozen)sh=0;
  CAM.position.copy(pos).add(new T.Vector3((vn(t*23)-.5)*sh,(vn(t*27+9)-.5)*sh,(vn(t*19+4)-.5)*sh*.5));
  CAM.lookAt(look);CAM.rotation.z+=(vn(t*21+2)-.5)*sh*.06;
  /* power: printer runs until the surge kills it */
  var dead=t>=7.9,flick=t>5.2&&t<7.9?(h1(Math.floor(t*14))>.42?1:.15):1;
  var nozOn=t<6.3?1:(t<7.9?flick*.6:0);
  X.nozGlow.material.opacity=nozOn*(.85+.15*Math.sin(t*9));L.noz.intensity=2.2*nozOn;X.nozTip.material.color.setHex(nozOn>.5?0xffa040:0x3a2a20);
  var scr=dead?0:flick;X.screen.material.color.setRGB(.28*scr,.78*scr,1*scr);X.screenGlow.material.opacity=scr*.7;
  /* toolhead: printing X's last layer, then parking */
  var park=sm(seg(t,4.2,5.2));
  X.gantry.position.set(0,mix(2.1+1.64+1.45,10.5,park),mix(-.2+1.6*Math.sin(t*1.7),-4.6,park));X.head.position.x=mix(1.25*Math.sin(t*4.1),3.6,park);
  /* ceiling bulb flicker during the surge, then dead */
  var bul=t>5.0&&t<7.9?(h1(Math.floor(t*11)+3)>.5?1:0)*sm(seg(t,5,5.4)):0;if(t>6.3&&t<6.5)bul=1.4;
  L.bulb.intensity=bul*1.6;X.bulb.material.emissiveIntensity=bul*2.2;
  /* flashes + arcs + sparks */
  var fl=0;if(t>=6.3)fl+=Math.exp(-(t-6.3)*6.5)*.95;if(t>=7.25)fl+=Math.exp(-(t-7.25)*8)*.5;if(t>=5.75&&t<5.85)fl+=.25;
  FX.flash.material.opacity=frozen?0:cl(fl);L.surge.intensity=fl*9;FX.surge.material.opacity=cl(fl*1.2);
  var arcOn=t>5.9&&t<7.9;
  FX.arcs.forEach(function(A){var vis=arcOn&&h1(Math.floor(t*30)*7+A.id)>.38,n=A.segs.length,prev=A.a.clone(),r=rng(Math.floor(t*30)*31+A.id*977);
    for(var i=0;i<n;i++){var k=(i+1)/n,p=A.a.clone().lerp(A.b,k);if(i<n-1)p.add(new T.Vector3((r()-.5)*1.4,(r()-.5)*1.4,(r()-.5)*1.4));var sg=A.segs[i];sg.visible=vis;
      if(vis){var mid=prev.clone().add(p).multiplyScalar(.5);sg.position.copy(mid);sg.scale.set(1,1,prev.distanceTo(p));sg.lookAt(p)}prev=p}});
  FX.sp.forEach(function(s){var a=t-s.t0;var on=a>0&&a<s.life;s.m.visible=s.g.visible=on;if(!on)return;
    var p=s.p.clone(),v=s.v.clone(),dt=1/120;for(var x=0;x<a;x+=dt){v.y-=26*dt;p.addScaledVector(v,dt);var floor=(Math.abs(p.x)<4.3&&Math.abs(p.z+2)<4.3)?1.9:0;if(p.y<floor){p.y=floor;v.y*=-.35;v.x*=.6;v.z*=.6}}
    s.m.position.copy(p);s.m.lookAt(p.clone().add(v));s.m.scale.set(1,1,cl(v.length()/10)*1.4+.2);var k=1-a/s.life;s.m.material.opacity=k;s.g.position.copy(p);s.g.material.opacity=k*.7});
  FX.smoke.forEach(function(s){var a=t-s.t0,on=a>0&&a<s.life;s.s.visible=on;if(!on)return;var k=a/s.life;s.s.position.copy(s.o).addScaledVector(s.v,a);s.s.scale.setScalar(s.sz*(1+k*2));s.s.material.opacity=.45*Math.sin(PI*k);s.s.material.rotation=s.rot+a*.4});
  /* dust */
  FX.dust.forEach(function(d){var u=d.userData;d.position.set(u.b.x+Math.sin(t*u.sp+u.ph)*.6,u.b.y+Math.sin(t*u.sp*.7+u.ph*2)*.5,u.b.z+Math.cos(t*u.sp*.8+u.ph)*.5);d.material.opacity=.35+.25*Math.sin(t*1.3+u.ph)});
  FX.beam.material.opacity=.07+.015*Math.sin(t*.8);
  /* ---- X ---- */
  var cx=cars.x;cx.rig.position.set(0,1.9,-2);cx.rig.rotation.set(0,PI,0);  /* faces the camera */
  var s=0,roll=0,pitch=0,yaw=0,lift=0;
  X.life.material.opacity=t>7.25&&t<9?Math.sin(PI*seg(t,7.25,9))*.75*(.7+.3*Math.sin(t*40)):0;
  /* headlights blink on: left, then right */
  var hl=t<10?0:t<10.15?1:t<10.32?0:sm(seg(t,10.32,10.5));
  var hr=t<10.95?0:t<11.05?1:t<11.18?0:sm(seg(t,11.18,11.35));
  if(t>10&&t<10.4)s+=.05*Math.sin(PI*seg(t,10,10.4));if(t>10.95&&t<11.4)s+=.06*Math.sin(PI*seg(t,10.95,11.4));
  /* wake-up wiggle */
  var we=Math.sin(PI*seg(t,11.6,13.9));if(we>0){var wp=(t-11.6)*2*PI*2.1;roll+=Math.sin(wp)*.14*we;yaw+=Math.sin(wp*.5)*.12*we;s+=Math.sin(wp*2)*.06*we;lift+=Math.abs(Math.sin(wp))*.08*we}
  /* rocket attempt: brace, cough, sink */
  var brace=sm(seg(t,14.4,15.05))*(1-sm(seg(t,15.08,15.2)));s-=.15*brace;pitch-=.05*brace;
  var kick=t>15.1&&t<15.6?Math.sin(PI*seg(t,15.1,15.6)):0;s+=.17*kick;lift+=.25*kick;pitch+=.04*kick;
  var sink=sm(seg(t,15.9,17.4));s-=.24*sink;pitch+=.09*sink;lift-=.05*sink;
  if(t>17.4)s+=Math.sin((t-17.4)*2.4)*.012;
  /* sad glances at the rivals */
  yaw+=-.32*sm(seg(t,20.3,20.8))*(1-sm(seg(t,21.3,21.8)))+.32*sm(seg(t,21.5,22))*(1-sm(seg(t,22.5,22.95)));
  squash(cx,s);cx.sq.position.y=Math.max(-.05,lift);cx.sq.rotation.set(pitch,yaw,roll);
  var dim=1-.55*sink;setHead(cx,0,hl*dim);setHead(cx,1,hr*dim);
  /* spool glow, the tiny dying flame and the puff */
  var spool=sm(seg(t,14.6,15.1))*(1-sm(seg(t,15.1,15.5)));
  var fa=t>15.1&&t<15.95?1-seg(t,15.1,15.95):0,ff=fa>0?(.55+.45*h1(Math.floor(t*48)))*fa:0;
  if(t>15.55&&t<15.65)ff*=.2;
  X.flame.visible=X.flameCore.visible=ff>0.02;X.flame.scale.set(.6+.4*ff,.3+ff,.6+.4*ff);X.flameCore.scale.set(1,.3+ff,1);X.flame.material.opacity=ff;X.flameCore.material.opacity=ff;
  X.exGlow.material.opacity=cl(spool*.9+ff);X.exGlow.scale.setScalar(1.2+2.2*(spool+ff));L.exh.intensity=3*(spool*.6+ff);
  cx.sq.updateMatrixWorld(true);var eo=new T.Vector3();X.exh.getWorldPosition(eo);var back=new T.Vector3(0,0,1).transformDirection(cx.sq.matrixWorld);
  FX.xPuff.forEach(function(p){var a=t-15.15-p.d,on=a>0&&a<2.4;p.s.visible=on;if(!on)return;var k=a/2.4,dr=1-Math.exp(-a*2.2);
    p.s.position.copy(eo).addScaledVector(back,p.v.z*dr*1.6).add(new T.Vector3(p.v.x*dr,p.v.y*dr*1.4,0));p.s.scale.setScalar(p.sz*(.5+k*2.2));p.s.material.opacity=.85*(1-k)*cl(a*8);p.s.material.rotation=p.rot+a*.6});
  /* ---- Blaze (left) and Shifter (right) roll out of the shadows and laugh ---- */
  [['blaze',-1,0],['shifter',1,.37]].forEach(function(e){var cc=cars[e[0]],sd=e[1],ph=e[2];
    var k=sm(seg(t,18,19.9)),x=sd*mix(14,2.85,k),turn=sm(seg(t,19.5,20.3));
    var drive=sd<0?-PI/2:PI/2,face=sd<0?-PI+.42:PI-.42;
    cc.rig.position.set(x,0,6.2+sd*.2);cc.rig.rotation.set(0,mix(drive,face,turn),0);spinWheels(cc,Math.abs(x));
    var ss=0,yy=0,rr=0,pp=0;
    var land=t>19.75&&t<20.35?Math.sin(PI*seg(t,19.75,20.35)):0;ss-=.12*land;
    var la=sm(seg(t,20.2,20.5));if(la>0){var w=(t-20.2+ph*.4)*2*PI*2.7;yy=Math.abs(Math.sin(w))*.55*la;ss+=(Math.abs(Math.sin(w))>.5?.1:-.08)*la*.9;rr=Math.sin(w*.5)*.08*la;pp=-Math.abs(Math.sin(w))*.1*la}
    squash(cc,ss);cc.sq.position.y=yy;cc.sq.rotation.set(pp,0,rr);
    var hon=t<17.9?0:sm(seg(t,17.9,18.4)),blink=la>0&&h1(Math.floor((t+ph)*7.5))>.78?.35:1;
    setHead(cc,0,hon*blink);setHead(cc,1,hon*blink);cc.rig.visible=t>17.7});
  /* freeze frame: darken a bit */
  FX.dark.material.opacity=frozen?.32*sm(seg(tr,FREEZE,FREEZE+.25)):0;
  R.render(S,CAM);
}
window.EP={DUR:DUR,init:init,render:render};
})();
