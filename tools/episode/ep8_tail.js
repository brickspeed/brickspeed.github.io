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
  cars.rally.rig.traverse(function(o){if(o.isMesh&&o.material&&!o.material.isMeshBasicMaterial){var m=o.material.clone();if(m.color){var c=m.color,l=.3*c.r+.59*c.g+.11*c.b;m.color.setRGB(l*.32+.05,l*.32+.05,l*.34+.06)}if(m.map)m.map=null;if(m.emissive)m.emissive.setRGB(0,0,0);o.material=m}});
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

/* ---------------- shots: [a,b,fn(t,k)->[pos,look],fov|fn(k),place: ''=workshop 'L'=lair 'O'=outside] ---------------- */
function cp(n){return cars[n].rig.position.clone()}
function mid2(a,b){return cp(a).lerp(cp(b),.5)}
var SH8=[
 [0,2.0,W2([-3,17,22],[-2,11.5,16],[0,0,0],[0,.6,-.6]),56,''],
 [2.0,3.2,function(t,k){return [V(mix(-8.6,-8.0,k),.7,mix(10.4,9.8,k)),V(-1,1.2,1.5)]},40,''],
 [3.2,4.4,onc('shifter',[1.1,1.3,5.0],[.9,1.3,4.4],[0,1.2,0],[0,1.2,0]),36,''],
 [4.4,5.8,function(t,k){var h=HP8;return [h.clone().add(V(mix(5,4,k),mix(6.5,8,k),mix(7,6,k))),h.clone().lerp(HCL,.12).add(V(0,1.0,0))]},42,''],
 [5.8,6.8,function(t,k){var c=chipClaw();return [c.clone().add(V(mix(1.9,1.2,k),mix(.7,.45,k),mix(1.9,1.2,k))),c]},30,''],
 [6.8,7.6,onc('x',[.8,1.4,5.2],[.6,1.4,4.6],[0,1.3,0],[0,1.3,0]),34,''],
 [7.6,8.4,function(t,k){return [cf(cars.x,[.5,2.0,-6.4]),HCL.clone().add(V(0,.6,0))]},48,''],
 [8.4,9.2,function(t,k){var a=V(-.8,0,2.6),b=HCL.clone().setY(0),m=a.clone().lerp(b,.62),d=b.clone().sub(a).normalize(),n=V(-d.z,0,d.x);return [m.clone().addScaledVector(n,7.5).add(V(0,1.8,0)).addScaledVector(d,mix(-.6,.6,k)),m.clone().add(V(0,1.1,0)).addScaledVector(d,.8)]},42,''],
 [9.2,10.2,W2([-9,6.5,12],[-9.6,7.2,12.8],[0,.6,0],[0,.6,0]),52,''],
 [10.2,11.8,orbit(function(){return cp('blaze')},9.5,2.6,3.7,4.5,1.0),40,''],
 [11.8,12.8,function(t,k){var x=cp('x');return [x.clone().add(V(Math.sin(k)*.8,8.5,Math.cos(k)*.8+.6)),x.clone().add(V(0,.4,0))]},40,''],
 [12.8,14.4,onc('x',[-.9,1.3,5.0],[-.7,1.3,4.4],[0,1.0,0],[0,1.1,0]),36,''],
 [14.4,16.0,function(t,k){var c=cars.shifter;var q=cp('shifter');return [q.clone().add(V(mix(3.8,3.3,k),2.2,mix(-4.8,-4.2,k))),q.clone().add(V(0,1.0,0))]},42,''],
 [16.0,17.5,function(t,k){return [cf(cars.x,lo([1.3,2.3,-4.2],[1.1,2.2,-3.6],k)),V(3,7.5,-11)]},44,''],
 [17.5,19.0,LW([0,20,30],[0,14,24],[0,6,-14],[0,6,-14]),58,'L'],
 [19.0,20.4,function(t,k){var m=V();E7.mon.getWorldPosition(m);var f=V(Math.sin(.75),0,Math.cos(.75));return [m.clone().addScaledVector(f,mix(9,6.2,k)).add(V(0,4.5,0)),m.clone().add(V(0,4.2,0))]},40,'L'],
 [20.4,21.8,function(t,k){var e=V();E7.ceye.getWorldPosition(e);return [e.clone().add(V(-1.2,-.6,mix(10,7,k))),e]},28,'L'],
 [21.8,23.6,function(t,k){return [V(OX+mix(15,13,k),-13,-44),V(OX+1,-6,-8)]},58,'O'],
 [23.6,25.0,function(t,k){var u=uRun(t);return [PP(u+.14,.6,0).add(V(0,.9,0)),cp('x').add(V(0,1.2,0))]},40,'O'],
 [25.0,26.4,function(t,k){var x=cp('x'),u=uRun(t),tg=E.path.getTangent(u);return [x.clone().add(V(0,15,0)).addScaledVector(tg,-7),x.clone().addScaledVector(tg,5)]},46,'O'],
 [26.4,28.4,function(t,k){var m=mid2('x','blaze'),u=uRun(t),tg=E.path.getTangent(u),n=V(-tg.z,0,tg.x);return [m.clone().addScaledVector(n,-10).add(V(0,mix(6.5,5.5,k),0)).addScaledVector(tg,mix(-1.5,0,k)),m.clone().add(V(0,1.0,0))]},38,'O'],
 [28.4,30.4,onc('blaze',[1.2,1.3,5.6],[1.0,1.3,5.0],[0,1.3,0],[0,1.3,0]),36,'O'],
 [30.4,32.0,onc('x',[.5,1.15,4.4],[.4,1.15,3.7],[0,1.0,0],[0,1.0,0]),30,'O'],
 [32.0,33.6,function(t,k){var g=E8.gp,tg=E.path.getTangent(UG),n=V(-tg.z,0,tg.x);return [g.clone().addScaledVector(tg,mix(9,7,k)).addScaledVector(n,4.5).add(V(0,mix(8,6.5,k),0)),g.clone().addScaledVector(tg,-3).add(V(0,.6,0))]},50,'O'],
 [33.6,35.2,LW([17,9.5,31],[15,8.5,28],[3,3,-6],[3,3,-6]),56,'L'],
 [35.2,36.6,onc('x',[.9,1.3,5.4],[.7,1.3,4.7],[0,1.3,0],[0,1.4,0]),36,'L'],
 [36.6,37.8,function(t,k){var r=cars.rally.rig.position.clone();return [cf(cars.x,[0,2.3,3.4]),r.clone().add(V(0,mix(-3,0,k),0))]},44,'L'],
 [37.8,39.4,orbit(function(){return V(LX,0,-14)},28,16,.15,.65,2.5),50,'L'],
 [39.4,41.0,onc('hunter',[3.4,2.0,5.4],[3.0,1.8,4.8],[0,1.0,0],[0,1.1,0]),40,'L'],
 [41.0,42.2,function(t,k){var p=V();E8.plate.getWorldPosition(p);return [p.clone().add(V(mix(-4.0,-3.1,k),mix(4.2,3.4,k),mix(1.7,1.3,k))),p.clone().add(V(0,.2,0))]},34,'L'],
 [42.2,43.6,onc('x',[-.8,1.3,5.0],[-.6,1.3,4.4],[0,1.2,0],[0,1.2,0]),36,'L'],
 [43.6,44.6,function(t,k){var tb=E7.tubes[3].g,p=V();tb.getWorldPosition(p);var f=V(Math.sin(tb.rotation.y),0,Math.cos(tb.rotation.y));return [p.clone().add(V(0,3.2,0)).addScaledVector(f,mix(9.5,7,k)),p.clone().add(V(0,2.9,0))]},34,'L'],
 [44.6,46.4,function(t,k){var x=cp('x'),e=V();E7.ceye.getWorldPosition(e);var d=x.clone().sub(e).setY(0).normalize();return [x.clone().addScaledVector(d,mix(8,14,k)).add(V(1.4,2.4,0)),e.clone().lerp(x,.15)]},function(k){return mix(26,50,k)},'L'],
 [46.4,48.2,LW([4,7,20],[4,24,17],[4,0,6],[4,0,4]),50,'L']];
function shot8(t){for(var i=0;i<SH8.length;i++)if(t<SH8[i][1]||i===SH8.length-1)return SH8[i]}

function envOutside(){E.out.visible=true;E7.lair.visible=false;if(E.board)E.board.visible=true;
  S.fog.color.setHex(0x0b1433);S.fog.near=30;S.fog.far=110;S.background.setHex(0x060a18);
  var ctr=E8.gp.clone().lerp(V(OX,GY,-14),.4);L.moon.target.position.copy(ctr);L.moon.position.copy(ctr).add(V(70,95,-380).normalize().multiplyScalar(60));L.moon.intensity=1.4;L.moon.target.updateMatrixWorld();
  var sc=L.moon.shadow.camera;sc.left=-40;sc.right=40;sc.top=40;sc.bottom=-40;sc.near=1;sc.far=170;sc.updateProjectionMatrix();
  L.hemi.intensity=.5;L.rim.intensity=0;L.fill.intensity=.15;L.red.intensity=1.6;if(L.board)L.board.intensity=0;if(L.colRim)L.colRim.intensity=0;E7.amb.intensity=0;E7.dl.intensity=0;E7.dlG.material.opacity=0}

/* ---------------- render ---------------- */
function placeK8(c,keys,t){var p=kp(keys,t);c.rig.position.set(p.x,0,p.z);c.rig.rotation.set(0,p.yaw,0);return p}
function renderC8(tr){
  var t=Math.min(tr,FREEZE8),frozen=tr>=FREEZE8,cx=cars.x,cb=cars.blaze,cs=cars.shifter,ch=cars.hunter,cr=cars.rally;
  var sh=shot8(Math.min(tr,FREEZE8-.001)),k=sm(seg(t,sh[0],Math.min(sh[1],FREEZE8+.001))),place=sh[4];
  var vx=tk('x',t),vb=tk('b',t),vs=tk('s',t),vh=tk('h',t),vc=tk('c',t);
  /* ---- where the cast is ---- */
  var run=0;
  if(t<21.8){placeK8(cx,XK8,t);placeK8(cb,BK8,t);placeK8(cs,SK8,t);ch.rig.position.copy(HP8);ch.rig.rotation.set(0,YH8,0)}
  else if(t<33.6){
    ['x','blaze','shifter','hunter'].forEach(function(n,i){var c=cars[n],f=FORM[n],p,yaw;
      if(t<22.6){var e=sm(seg(t,21.8,22.6));p=V(OX+f[0]*1.4,8,mix(.8,-2.6,e)+f[1]*.5);yaw=0}
      else if(t<23.5){var a=seg(t,22.6+i*.06,23.5+i*.04),p0=V(OX+f[0]*1.4,8,-2.6+f[1]*.5),p1=PP(0,f[0],f[1]);p=p0.clone().lerp(p1,a);p.y=mix(8,GY,a*a)+5*Math.sin(PI*a)*(1-a);yaw=mix(0,PY(0),a)}
      else{var u=uRun(t)-i*.004;p=PP(u,f[0],f[1]);yaw=PY(u);
        if(t>32.4){var d=seg(t,32.4+i*.12,33.4+i*.05);p=p.clone().lerp(E8.gp,sm(d));p.y=GY-d*d*6;yaw=yawTo(E8.gp.x-p.x,E8.gp.z-p.z)}}
      c.rig.position.copy(p);c.rig.rotation.set(0,yaw,0)});run=1}
  else{['x','blaze','shifter','hunter'].forEach(function(n,i){var c=cars[n],q=LAIRP[n],e=sm(seg(t,33.6+i*.15,35.0+i*.15)),st=V(5+(i-1.5)*1.6,0,26);
      var p=st.clone().lerp(q,e);if(n==='x'&&t>40.8)p.z=mix(q.z,7.2,sm(seg(t,40.8,41.8)));c.rig.position.copy(p).add(V(LX,0,0));
      var yaw=0;if(n==='x'&&t>36.4&&t<37.9)yaw=.18*sm(seg(t,36.4,36.8))*(1-seg(t,37.5,37.9));if(n==='hunter')yaw=-.1;if(t>44.8)yaw+=.08*Math.sin(t*30)*(1-seg(t,44.8,45.6));c.rig.rotation.set(0,yaw,0)})}
  /* ---- acting ---- */
  var fear=t>44.8?.05*Math.sin(t*38)*(t<46?1:.4):0,nerv=t>1&&t<4.4?.04*Math.sin(t*34):0,laugh=t>14.6&&t<17.2?.05*Math.abs(Math.sin(t*14)):0,hop=run&&t>23.5&&t<26.4?.06*Math.abs(Math.sin(t*16)):0;
  squash(cx,.07*vx+(t>7.6&&t<8.9?-.05:0)+(t>8.9&&t<9.2?.1:0)+hop);cx.sq.position.y=.05*vx+hop*2;cx.sq.rotation.set(-.03*vx+(t>12.8&&t<14.4?.06:0),0,fear+(t>42.2&&t<43.6?.08:0));
  squash(cb,.07*vb+(t>10.2&&t<11.8?.06*Math.abs(Math.sin(t*9)):0)+hop);cb.sq.position.y=.05*vb+hop*2;cb.sq.rotation.set(-.03*vb,0,(t>28.4&&t<30.4?-.04:0));
  squash(cs,.07*vs+laugh+hop);cs.sq.position.y=.04*vs+laugh*2+hop*2;cs.sq.rotation.set(-.03*vs,0,nerv);
  squash(ch,.05*vh+hop);ch.sq.position.y=hop*2;ch.sq.rotation.set(-.025*vh,0,0);setHead(ch,0,0);setHead(ch,1,0);E7.hEye.material.opacity=.7+.3*vh;
  [cx,cb,cs,ch].forEach(function(c){var p=c.rig.position;spinWheels(c,p.x*.8+p.z*.8)});
  var lit=function(c,on){setHead(c,0,on);setHead(c,1,on);c.heads.forEach(function(h){h.g.visible=false;h.disc.visible=false})};
  lit(cx,t>35.2&&t<36.6?1.2:t>30.8&&t<32?mix(.6,1.1,seg(t,30.8,31.3)):t>40.8&&t<44?1.1:t>44.8?1.0:.7);lit(cb,.65);lit(cs,.6);
  /* ---- Rally hangs grey in the lair ---- */
  var sw=.12*Math.sin(t*1.1);cr.rig.position.set(LX+6+Math.sin(sw)*2,14.2,-4);cr.rig.rotation.set(sw*.6,.6+.1*Math.sin(t*.7),sw);E7.hook.rotation.z=sw*.4;setHead(cr,0,0);setHead(cr,1,0);
  /* ---- booster ---- */
  var fl=.12;if(t>7.55&&t<8.9)fl=1.5;if(t>8.9&&t<9.5)fl=1.5*(1-seg(t,8.9,9.5));if(run&&t>22.6&&t<23.5)fl=.9;if(run&&t>23.5&&t<26.4)fl=.45;setFlame(E7.B,fl,t>8.9&&t<11?.6*(1-seg(t,8.9,11)):0,t);
  /* ---- the claw: trapped, eye awake until the tracker comes out ---- */
  var dead=t>8.92;
  CL2pose(E7.C,{anchor:ANCH7,head:HCL,open:.95,yaw:YCL,t:t,on:true,focus:t>4.4&&t<6.8?.6:0,alarm:dead?0:1});
  E7.C.head.rotation.z=.42+(t>8.9&&t<9.3?.12*Math.sin((t-8.9)*40)*(1-seg(t,8.9,9.3)):0);E7.C.head.updateMatrixWorld(true);
  if(dead){var fd=t<9.4?Math.max(0,Math.sin(t*60))*(1-seg(t,8.92,9.4)):0;E7.C.eyeG.material.opacity=fd;E7.C.eyeL.intensity=fd*2;E7.C.spot.intensity=0;E7.C.beac.forEach(function(b){b.g.material.opacity=0;b.dome.material.emissiveIntensity=.1});E7.C.iris.material.color.setScalar(.15+.6*fd)}
  else E7.C.iris.material.color.setRGB(1,1,1);
  E7.strips.forEach(function(s,i){var flat=s.anc.clone().add(V(Math.cos(s.a)*-3.1,0,Math.sin(s.a)*-3.1)),wrap=HCL.clone().add(V(Math.cos(s.a+.4)*1.15,-.5+(i%2)*.5,Math.sin(s.a+.4)*1.15));stripPose(s.m,s.anc,wrap)});
  if(!E8.bandDone){var pA=E7.pens[0].position.clone().add(V(0,3.6,0)),pB=E7.pens[1].position.clone().add(V(0,3.6,0)),mid=pA.clone().lerp(pB,.5).add(V(0,0,.2));cl2Tube(E7.band,[pA,pA.clone().lerp(mid,.5),mid,pB.clone().lerp(mid,.5),pB],.07);E8.bandDone=1}
  E7.roll.rotation.z=0;
  /* ---- the tracker chip ---- */
  var cpos,ca=seg(t,8.9,9.55);if(t<8.9)cpos=chipClaw();else if(t<9.55){var a=chipClaw(),b=chipX();cpos=a.clone().lerp(b,sm(ca));cpos.y+=3.2*Math.sin(PI*ca)}else cpos=chipX();
  E8.chip.position.copy(cpos);E8.chip.rotation.set(t>8.9&&t<9.55?ca*9:0,t<8.9?YCL:cx.rig.rotation.y+(t>9.55?0:ca*6),t>9.55?.15:0);E8.tapeOn.visible=t>9.5;
  E8.chip.visible=!(t>33.4&&t<33.6);var rate=t<9?4:(t>21.8&&t<33.6?3+5*seg(uRun(t),0,.46):5),blink=Math.sin(t*rate*PI*2)>0?1:.08;if(t>44.8)blink=1;
  E8.led.material.color.setRGB(blink,.05,.05);E8.ledG.material.opacity=blink;E8.ledG.scale.setScalar(t>21.8?2.2:1.2);
  /* ---- Hunter's LOCK ON on the chip ---- */
  var la=t>4.7&&t<8.6?chipClaw():null;E7.laser.visible=E7.ret.visible=!!la;
  if(la){var hs=ch.rig.position.clone().add(V(0,1.0,0)).add(V(-Math.sin(YH8),0,-Math.cos(YH8)).multiplyScalar(2.6));cl2Seg(E7.laser,hs,la);E7.laser.material.opacity=.6+.4*Math.sin(t*30);
    E7.ret.position.copy(la);E7.ret.lookAt(CAM.position);E7.ret.scale.setScalar(.45+.08*Math.sin(t*12))}
  /* ---- sparks at the pop ---- */
  E7.sparks.forEach(function(sp,i){var a=t-8.9,on=a>0&&a<.9;sp.s.visible=on;if(!on)return;var o=chipClaw();sp.s.position.set(o.x+Math.cos(sp.a)*sp.v*a,o.y+sp.up*a-6*a*a,o.z+Math.sin(sp.a)*sp.v*a);sp.s.material.opacity=1-a/.9;sp.s.scale.setScalar(.5*(1-a/.9)+.1)});
  /* ---- Grabbers: close in, then power down ---- */
  E7.gr.forEach(function(G,i){var ang=i/22*PI*2+.15,rad=mix(9.2,5.3,sm(seg(t,0,8.8)))+.5*Math.sin(i*2.3),off=t>8.9+i*.015;
    var p=V(-.6+Math.cos(ang)*rad,0,1.0+Math.sin(ang)*rad*.85);G.g.position.copy(p);G.g.rotation.order='YXZ';
    var face=Math.atan2(-.6-p.x,1.0-p.z);
    if(t>21.8){G.g.visible=false;return}
    if(!off){G.g.rotation.set(0,face,0);CL2walk(G,t+i*.37,1.2,true);G.body.rotation.set(0,0,0)}
    else{var d=sm(seg(t,8.9+i*.015,9.5+i*.015));G.g.visible=true;G.g.rotation.set(0,face,0);G.body.rotation.set(d*.9*(i%2?1:-1),0,d*.5);G.body.position.y=-d*.35;
      G.eyeG.material.opacity=d<.3?Math.max(0,Math.sin(t*70))*(1-d/.3):0;G.tip.material.emissiveIntensity=0;G.legs.forEach(function(L){L.hip.rotation.x=mix(L.hip.rotation.x,.6,d);L.kn.rotation.x=mix(L.kn.rotation.x,.9,d)})}});
  /* ---- the lair ---- */
  E7.core.material.emissive.setHSL((.08+.04*Math.sin(t*.7)),1,.5);E7.core.material.emissiveIntensity=.8+.3*Math.sin(t*5);E7.coreG.material.opacity=.6+.3*Math.sin(t*3);E7.coreL.intensity=2+.8*Math.sin(t*5);
  E7.tubes.forEach(function(tb,i){if(tb.orb){var p=.5+.5*Math.sin(t*3+i);tb.orb.material.emissiveIntensity=.55+.45*p;tb.og.material.opacity=.55+.4*p;tb.orb.position.y=3+.12*Math.sin(t*1.6+i);tb.orb.rotation.y=t*1.5}else tb.warn.material.opacity=t>43.6?1:(Math.sin(t*6)>0?.95:.1)});
  var rk=sm(seg(t,43.7,44.3));E8.rkG.material.opacity=rk*(.75+.25*Math.sin(t*14));E8.rkL.intensity=rk*3.2;E8.rkOrb.visible=rk>.02;E8.rkOrb.material.emissiveIntensity=rk*(2.2+.8*Math.sin(t*14));
  var eyeOn=(t>17.4&&t<22)?1:sm(seg(t,44.5,45.3));E7.ceyeG.material.opacity=eyeOn*(.75+.25*Math.sin(t*9));E7.ceyeI.scale.set(1,Math.max(.02,eyeOn),1);E7.ceyeI.visible=eyeOn>.03;
  if(t>20.4&&t<21.8)E7.ceyeI.scale.set(mix(1,.7,sm(seg(t,20.6,21.2))),mix(1,.7,sm(seg(t,20.6,21.2))),1);
  E7.colRim.intensity=t>44.5?2.5+vc*2:(t>17.4&&t<22?2.5:.8);
  E8.gate.visible=t>44.8;E8.gate.position.y=t<45.0?7.6:mix(7.6,0,cl((t-45.0)/.22))+(t>45.22&&t<45.5?.25*Math.sin((t-45.22)*40)*(1-seg(t,45.22,45.5)):0);
  E8.pSpot.intensity=t>40.9&&t<44?3.5*sm(seg(t,40.9,41.3)):0;
  E7.lairDust.forEach(function(d_){var u=d_.userData;d_.position.set(u.b.x+Math.sin(t*u.sp+u.ph)*.8,u.b.y+Math.sin(t*u.sp*.6+u.ph)*.6,u.b.z);d_.material.opacity=.2+.15*Math.sin(t*1.1+u.ph)});
  E7.lamp.position.x=6+Math.sin(t*1.1)*.6;
  /* ---- the grate ---- */
  E8.gGlow.material.opacity=.55+.25*Math.sin(t*2.3);E8.shaft.material.opacity=.07+.04*Math.sin(t*1.7);E8.gL.intensity=2.2+.6*Math.sin(t*2.3);E8.bars.position.y=t>32.3?-.0:0;E8.bars.rotation.z=t>32.3?-.9*sm(seg(t,32.3,32.6)):0;E8.bars.position.x=t>32.3?2.2*sm(seg(t,32.3,32.6)):0;
  /* ---- camera + environment ---- */
  if(place==='L'){envLair();E7.lair.visible=true;E8.hl.intensity=t>33.4?1.8:0;E8.hk.intensity=t>33.4?1.4:0;if(t<22)drawMap(t)}
  else if(place==='O')envOutside();
  else{envWorkshop();var lamp=1;E7.dl.intensity=3.2*lamp*(t<8.9?(.75+.25*Math.sin(t*25)):1);E7.dlG.material.opacity=.9*lamp}
  if(place==='O'){L.gRim8.intensity=1.6;var xp=cp('x');L.gRim8.position.copy(xp).add(V(-8,7,14));L.gRim8.target.position.copy(xp);L.gRim8.target.updateMatrixWorld()}else L.gRim8.intensity=0;
  var p=sh[2](t,k);
  var shake=.03+(t>8.9&&t<9.5?.35*(1-seg(t,8.9,9.5)):0)+(t>7.6&&t<8.9?.06:0)+(t>45.0&&t<45.5?.3*(1-seg(t,45.0,45.5)):0)+(t>23.4&&t<23.7?.2:0);if(frozen)shake=0;
  CAM.position.copy(p[0]).add(V((vn(t*2.1)-.5)*shake*2,(vn(t*2.7+9)-.5)*shake*2,(vn(t*1.9+3)-.5)*shake));CAM.lookAt(p[1]);
  if(t>0&&t<2&&false)CAM.rotateZ(.1);
  if(t>2.0&&t<3.2)CAM.rotateZ(-.12);            /* dutch: Grabbers advancing */
  if(t>44.6&&t<46.4)CAM.rotateZ(.1);
  CAM.fov=typeof sh[3]==='function'?sh[3](k):sh[3];CAM.updateProjectionMatrix();
  /* ---- base FX off ---- */
  E.gU.value=t;E.tracks.forEach(function(tr_){tr_.m.material.opacity=0;if(tr_.g)tr_.g.material.opacity=0});
  E.flies.forEach(function(f){var u=f.userData;f.position.set(u.b.x+Math.sin(t*u.sp+u.ph)*2,u.b.y+Math.sin(t*u.sp*1.3+u.ph)*1,u.b.z+Math.cos(t*u.sp+u.ph)*2);f.material.opacity=place==='O'?.5+.5*Math.sin(t*3+u.ph):0});
  FX.flash.material.opacity=(t>8.9&&t<9.02?.4:0)+(t>45.0&&t<45.08?.25:0);FX.surge.material.opacity=0;L.surge.intensity=0;
  X.screen.material.color.setRGB(0,0,0);X.screenGlow.material.opacity=0;X.nozGlow.material.opacity=0;L.noz.intensity=0;X.bulb.material.emissiveIntensity=0;L.bulb.intensity=0;
  FX.dust.forEach(function(d_){var u=d_.userData;d_.position.set(u.b.x+Math.sin(t*u.sp+u.ph)*.6,u.b.y+Math.sin(t*u.sp*.7+u.ph*2)*.5,u.b.z+Math.cos(t*u.sp*.8+u.ph)*.5);d_.material.opacity=.35+.25*Math.sin(t*1.3+u.ph)});
  FX.beam.material.opacity=place===''?.08:0;FX.dark.material.opacity=frozen?.25*sm(seg(tr,FREEZE8,FREEZE8+.25)):0;
  R.render(S,CAM)}
var init0=init;
window.EP={DUR:48.2,init:initC8,render:renderC8};
})();
