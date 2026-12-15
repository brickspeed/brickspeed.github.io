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

