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
