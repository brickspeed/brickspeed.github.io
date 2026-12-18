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

/* ---------------- init ---------------- */
function initC(){
  var info=init0();
  [X.flame,X.flameCore,X.exGlow].forEach(function(o){if(o)o.visible=false});if(X.life)X.life.visible=false;
  X.printer.position.set(-14,0,-6);
  E7.B=addBooster(cars.x);
  cars.hunter=buildCar('hunter',0xfff1c4);cars.hunter.heads.forEach(function(h){h.g.visible=false;h.disc.visible=false;h.sl.visible=false});E7.hEye=glow(cars.hunter.sq,0xff2020,2.2,0,.9,-2.7);
  cars.rally=buildCar('rally',0xfff1c4);cars.rally.heads.forEach(function(h){h.g.visible=false;h.disc.visible=false;h.sl.visible=false});
  cars.rally.rig.traverse(function(o){if(o.isMesh&&o.material&&!o.material.isMeshBasicMaterial){var m=o.material.clone();if(m.color){var c=m.color,l=.3*c.r+.59*c.g+.11*c.b;m.color.setRGB(l*.32+.05,l*.32+.05,l*.34+.06)}if(m.map)m.map=null;if(m.emissive)m.emissive.setRGB(0,0,0);o.material=m}});
  [cars.x,cars.blaze,cars.shifter].forEach(function(c){c.heads.forEach(function(h){h.g.visible=false;h.disc.visible=false})});
  buildWorkshopExtras();buildOutside();
  E7.C=CL2build();buildTrap();buildLair();
  Object.keys(cars).forEach(function(k){cars[k].rig.userData.noDetail=true});
  E7.nDet=DETAIL(S);
  E7.rtCam=new T.PerspectiveCamera(52,4/3,.1,200);
  E7.streak=[];for(var i=0;i<14;i++){var s_=glow(S,0xffa040,1.6,0,0,0);s_.visible=false;E7.streak.push(s_)}
  info.detail=E7.nDet;return info}

/* ---------------- shots: [a,b,fn(t,k)->[pos,look],fov|fn(k),place('L' lair)] ---------------- */
function cf(c,off){var y=c.rig.rotation.y,f=V(-Math.sin(y),0,-Math.cos(y)),rt=V(-f.z,0,f.x);return c.rig.position.clone().addScaledVector(rt,off[0]).add(V(0,off[1],0)).addScaledVector(f,off[2])}
function lo(a,b,k){return [mix(a[0],b[0],k),mix(a[1],b[1],k),mix(a[2],b[2],k)]}
function onc(cn,o0,o1,l0,l1){return function(t,k){var c=cars[cn];return [cf(c,lo(o0,o1,k)),cf(c,lo(l0,l1,k))]}}
function W2(a,b,la,lb){return function(t,k){return [V().fromArray(lo(a,b,k)),V().fromArray(lo(la,lb,k))]}}
function LW(a,b,la,lb){return function(t,k){return [V().fromArray(lo(a,b,k)).add(V(LX,0,0)),V().fromArray(lo(la,lb,k)).add(V(LX,0,0))]}}
function orbit(ctr,r,h,a0,a1,lh){return function(t,k){var a=mix(a0,a1,k),c=typeof ctr==='function'?ctr():ctr;return [c.clone().add(V(Math.sin(a)*r,h,Math.cos(a)*r)),c.clone().add(V(0,lh,0))]}}
function headP(){return E7.C.head.position.clone()}
function eyeW(){var v=V();E7.C.eye.getWorldPosition(v);return v}
function eyeFront(d,up){var e=eyeW(),q=new T.Quaternion();E7.C.head.getWorldQuaternion(q);var f=V(0,0,1).applyQuaternion(q);f.y=0;f.normalize();return e.clone().addScaledVector(f,d).add(V(0,up||0,0))}
var SH7=[
 [0,1.4,LW([0,22,30],[0,15,24],[0,8,-14],[0,6,-14]),58,'L'],
 [1.4,2.6,function(t,k){var r=cars.rally.rig.position;return [r.clone().add(V(Math.sin(mix(.5,.9,k))*10,-0.6,Math.cos(mix(.5,.9,k))*10)),r.clone().add(V(0,.4,0))]},38,'L'],
 [2.6,4.0,function(t,k){var tb=E7.tubes[0].g,p=V();tb.getWorldPosition(p);var f=V(Math.sin(tb.rotation.y),0,Math.cos(tb.rotation.y));return [p.clone().add(V(0,3.2,0)).addScaledVector(f,mix(6.4,4.6,k)),p.clone().add(V(0,2.8,0))]},30,'L'],
 [4.0,5.4,function(t,k){var m=V();E7.mon.getWorldPosition(m);var f=V(Math.sin(.75),0,Math.cos(.75)),rt=V(f.z,0,-f.x);return [m.clone().addScaledVector(f,mix(11,8.5,k)).add(V(0,6.2,0)).addScaledVector(rt,-2.4),m.clone().add(V(0,6,0))]},44,'L'],
 [5.4,6.6,LW([-2,1.0,4],[-2.4,1.2,3.4],[-8,mix(9,14,0),-26],[0,15,-25]),60,'L'],
 [6.6,8.6,W2([10,26,34],[6,15,24],[0,2,-2],[0,1.5,-2]),56],
 [8.6,9.6,W2([B0.x+4.2,.9,B0.z+2.6],[B0.x+2.4,.8,B0.z+3.6],[B0.x+2.2,.1,B0.z+.4],[B0.x+.6,.1,B0.z+1.2]),30],
 [9.6,10.6,function(t,k){var a=mix(-.3,.3,k);return [B0.clone().add(V(Math.sin(a)*3,11,Math.cos(a)*3+2)),B0.clone().add(V(0,0,-.4))]},52],
 [10.6,12.4,orbit(function(){return cars.shifter.rig.position.clone()},8,2.2,2.2,1.4,1.2),40],
 [12.4,13.4,W2([1.6,2.6,3.0],[1.2,2.8,2.0],[1,3.3,-5.4],[1,3.4,-5.4]),40],
 [13.4,15.3,onc('shifter',[1.6,.7,6.6],[1.2,.8,5.8],[0,1.4,0],[0,1.4,0]),36],
 [15.3,17.3,function(t,k){var h=cars.hunter.rig.position;return [h.clone().add(V(mix(-2,-1,k),mix(9,10.5,k),mix(9,8,k))),h.clone().add(V(-2,1,2))]},42],
 [17.3,19.3,function(t,k){var b=cars.blaze.rig.position;return [V(mix(-11,-8,k),.7,mix(7,4,k)),b.clone().add(V(0,1.4,0))]},54],
 [19.3,21.3,onc('blaze',[1.4,1.2,6.6],[1.1,1.3,5.6],[0,1.4,0],[0,1.4,0]),36],
 [21.3,23.3,function(t,k){var b=cars.blaze.rig.position,x=cars.x.rig.position;return [b.clone().add(V(mix(2.2,2.0,k),2.4,-1.4)),x.clone().add(V(0,1.4,0))]},40],
 [23.3,25.3,onc('x',[.6,1.3,5.4],[.5,1.3,4.6],[0,1.3,0],[0,1.3,0]),30],
 [25.3,26.8,onc('blaze',[-1.2,1.3,6.0],[-1.0,1.3,5.6],[0,1.4,0],[0,1.4,0]),36],
 [26.8,28.2,function(t,k){var e=V();E7.ceye.getWorldPosition(e);return [e.clone().add(V(-1.2,-.6,mix(10,7,k))),e]},28,'L'],
 [28.2,29.4,LW([4,2,12],[4,6,10],[24,4,-14],[24,8,-14]),54,'L'],
 [29.4,31.0,function(t,k){return [V(mix(-4,-4.6,k),.8,7),headP().add(V(0,-1,0))]},58],
 [31.0,32.2,function(t,k){var h=headP();return [V(B0.x+.3,mix(15,13.5,k),B0.z+.4),B0.clone().add(V(0,1,0))]},46],
 [32.2,33.0,onc('x',[.8,1.4,5.2],[.6,1.4,4.6],[0,1.3,0],[0,1.3,0]),34],
 [33.0,34.0,W2([-9,9,9],[-8.4,8.4,8.4],[B0.x,2.2,B0.z],[B0.x,2.8,B0.z]),50],
 [34.0,34.8,function(t,k){var h=cars.hunter.rig.position;return [h.clone().add(V(-3,1.8,mix(3.5,2.5,k))),headP()]},40],
 [34.8,35.8,function(t,k){return [cf(cars.x,[.4,2.0,-6.4]),headP().add(V(0,-1.2,0))]},48],
 [35.8,37.0,W2([-9,3.4,10],[-9.6,3.6,10.6],[1.6,1.4,-2.4],[1.6,1.4,-2.4]),52],
 [37.0,38.6,orbit(function(){return headP().setY(0)},9,3.4,.4,1.5,1.2),44],
 [38.6,40.0,onc('shifter',[1.2,.6,5.4],[1.0,.6,4.6],[0,1.4,0],[0,1.4,0]),36],
 [40.0,41.2,W2([-2,7,14],[-2,10,15.5],[0,1.2,0],[0,1.2,0]),50],
 [41.2,42.6,onc('x',[.9,1.3,5.6],[.7,1.3,4.8],[0,1.3,0],[0,1.3,0]),36],
 [42.6,43.6,function(t,k){return [eyeFront(2.1,.25).add(V(.3,0,0)),eyeW()]},30],
 [43.6,45.2,function(t,k){return [eyeFront(mix(2.4,1.8,k),.1).add(V(-.3,0,0)),eyeW()]},32],
 [45.2,46.6,function(t,k){var x=cars.x;return [cf(x,[.3,1.5,mix(3.4,6.0,k)]),cf(x,[0,1.2,0])]},function(k){return mix(56,30,k)}],
 [46.6,48.1,function(t,k){return [eyeFront(mix(2.0,1.4,k),0),eyeW()]},26],
 [48.1,49.6,W2([3.4,5,9],[3.6,5.6,6.5],[4,12,-14],[4,12.5,-15]),50],
 [49.6,51.2,W2([9,.8,10],[7.6,.9,9],[2,1.6,-2],[1,1.6,-1]),56],
 [51.2,53,W2([-1,9,9],[-1,17,8],[-1,0,1.2],[-1,0,1.2]),52]];
function shot7(t){for(var i=0;i<SH7.length;i++)if(t<SH7[i][1]||i===SH7.length-1)return SH7[i]}

/* ---------------- environments ---------------- */
function envWorkshop(){S.fog.color.setHex(0x0a1230);S.fog.near=40;S.fog.far=95;S.background.setHex(0x05070f);
  L.moon.position.set(10,26,-40);L.moon.target.position.set(0,0,0);L.moon.intensity=1.25;L.hemi.intensity=.36;L.rim.intensity=1.3;L.fill.intensity=.22;L.gRim&&(L.gRim.intensity=0);
  if(L.red)L.red.intensity=0;if(L.board)L.board.intensity=0;if(L.colRim)L.colRim.intensity=0;E7.amb.intensity=0;E.out.visible=false;E.board&&(E.board.visible=false);E7.lair.visible=false;
  var sc=L.moon.shadow.camera;sc.left=-26;sc.right=26;sc.top=26;sc.bottom=-26;sc.updateProjectionMatrix()}
function envLair(){S.fog.color.setHex(0x040806);S.fog.near=18;S.fog.far=110;S.background.setHex(0x020403);
  L.moon.intensity=0;L.hemi.intensity=.06;L.rim.intensity=0;L.fill.intensity=0;if(L.red)L.red.intensity=0;if(L.board)L.board.intensity=0;if(L.colRim)L.colRim.intensity=0;E7.amb.intensity=.9;E.out.visible=false;E7.lair.visible=true}

/* ---------------- render ---------------- */
function placeK(c,keys,t){var p=kp(keys,t);c.rig.position.set(p.x,0,p.z);c.rig.rotation.set(0,p.yaw,0);return p}
function renderC(tr){
  var t=Math.min(tr,FREEZE7),frozen=tr>=FREEZE7,cx=cars.x,cb=cars.blaze,cs=cars.shifter,ch=cars.hunter,cr=cars.rally;
  var px=placeK(cx,XK,t),pb=placeK(cb,BK,t),ps=placeK(cs,SK,t);
  var vx=tk('x',t),vb=tk('b',t),vs=tk('s',t),vh=tk('h',t),vc=tk('c',t);
  /* talk + acting */
  var cheer=t>37&&t<41?Math.max(0,Math.sin((t-37)*9))*.08:0,fear=t>45.2?.06*Math.sin(t*40)*(t<47?1:.4):0;
  squash(cx,.07*vx+(t>34.8&&t<35.8?-.05:0)+cheer*.6);cx.sq.position.y=.05*vx+cheer*2;cx.sq.rotation.set(-.03*vx+(t>23.3&&t<25.3?.05:0),0,fear);
  var pose=t>19.3&&t<21.3?Math.sin(PI*seg(t,19.5,21)):0;
  squash(cb,.07*vb+cheer);cb.sq.position.y=.05*vb+cheer*2.4+(t>33&&t<33.35?.4*Math.sin(PI*seg(t,33,33.35)):0);cb.sq.rotation.set(-.03*vb,0,.12*pose);
  squash(cs,.07*vs+cheer+(t>38.6&&t<40?.05*Math.sin(t*22):0));cs.sq.position.y=.04*vs+cheer*2;cs.sq.rotation.set(-.03*vs+(t>33&&t<33.3?.12:0),0,0);
  [cx,cb,cs].forEach(function(c,i){var p=[px,pb,ps][i];spinWheels(c,p.x*.8+p.z*.8)});
  ch.rig.position.copy(HP);var hy=t>33.6&&t<36?yawTo(headP().x-HP.x,headP().z-HP.z):YH;ch.rig.rotation.set(0,hy,0);squash(ch,.05*vh);ch.sq.position.y=0;ch.sq.rotation.set(-.025*vh,0,0);setHead(ch,0,0);setHead(ch,1,0);E7.hEye.material.opacity=.7+.3*vh;
  var lit=function(c,on){setHead(c,0,on);setHead(c,1,on);c.heads.forEach(function(h){h.g.visible=false;h.disc.visible=false})};
  lit(cx,t>23.3&&t<25.3?.25:t>45?.9:.65);lit(cb,t>19.4&&t<21?(.6+.4*Math.max(0,Math.sin(t*6))):.6);lit(cs,.55);
  /* rally hangs grey in the lair */
  var sw=.12*Math.sin(t*1.1);cr.rig.position.set(LX+6+Math.sin(sw)*2,14.2,-4);cr.rig.rotation.set(sw*.6,.6+.1*Math.sin(t*.7),sw);E7.hook.rotation.z=sw*.4;setHead(cr,0,0);setHead(cr,1,0);
  /* X booster */
  var fl=.12;if(t>34.75&&t<35.8)fl=1.5;if(t>35.8&&t<36.4)fl=1.5*(1-seg(t,35.8,36.4));setFlame(E7.B,fl,t>35.8&&t<38?.6*(1-seg(t,35.8,38)):0,t);
  E7.streak.forEach(function(s_,i){var tt=t-i*.025;var on=tt>33&&tt<33.4&&t<33.8;s_.visible=on;if(!on)return;var p=kp(BK,tt);s_.position.set(p.x,1.1,p.z);s_.material.opacity=.7*(1-i/14)*(1-seg(t,33.4,33.8));s_.scale.set(2.6,1,1)});
  /* the claw */
  var hp=clawPos7(t),on=t>29.2,open=1;if(t>33.0)open=.55;if(t>35.9)open=.95;
  var yaw=Math.atan2(cx.rig.position.x-hp.x,cx.rig.position.z-hp.z);if(t<36)yaw*=.4;
  var wake=t>42.6?1:0,dead=t>35.9&&t<42.6;
  CL2pose(E7.C,{anchor:ANCH7,head:hp,open:open,yaw:yaw,t:t,on:on,focus:t>31&&t<32.2?1:t>43.6?.5+.5*vc:0,alarm:t>29.4&&t<35.9?1:t>46.6?1:0});
  if(t>35.9){E7.C.head.rotation.z=.42*sm(seg(t,35.8,36.2));E7.C.head.updateMatrixWorld(true)}
  if(dead){E7.C.eyeG.material.opacity=0;E7.C.eyeL.intensity=0;E7.C.spot.intensity=0;E7.C.beac.forEach(function(b){b.g.material.opacity=0;b.dome.material.emissiveIntensity=.1});E7.C.iris.material.color.setRGB(.15,.12,.1)}
  else{E7.C.iris.material.color.setRGB(1,1,1);if(t>42.6&&t<43.6){var fk=Math.max(0,Math.sin(t*47))*(Math.sin(t*13)>0?1:.2);E7.C.eyeG.material.opacity*=fk;E7.C.iris.material.color.setScalar(.2+.8*fk)}
    if(t>43.6)E7.C.eyeG.scale.setScalar(2.6+2.6*vc)}
  /* tape strips: flat stars -> snap up round the head */
  E7.strips.forEach(function(s,i){var k=sm(seg(t,33.0+i*.025,33.3+i*.025)),flat=s.anc.clone().add(V(Math.cos(s.a)*-3.1,0,Math.sin(s.a)*-3.1));
    var wrap=headP().add(V(Math.cos(s.a+.4)*1.15,-.5+(i%2)*.5,Math.sin(s.a+.4)*1.15)),end=flat.clone().lerp(wrap,k);stripPose(s.m,s.anc,end)});
  /* rubber band between the pencils, string to Shifter, tape roll spins at the spring */
  var pA=E7.pens[0].position.clone().add(V(0,3.6,0)),pB=E7.pens[1].position.clone().add(V(0,3.6,0)),pull=t<33?1:Math.max(0,1-seg(t,33,33.15)),mid=pA.clone().lerp(pB,.5).add(V(0,0,2.2*pull+.2*Math.sin(t*60)*(t>33&&t<33.6?1:0)));
  cl2Tube(E7.band,[pA,pA.clone().lerp(mid,.5),mid,pB.clone().lerp(mid,.5),pB],.07);
  var sA=cs.rig.position.clone().add(V(0,.9,0)),sB=V(B0.x+2.4,.25,B0.z+.6),sM=sA.clone().lerp(sB,.5);sM.y=t<33?.6:.2;cl2Tube(E7.string,[sA,sM,sB],.04);
  E7.roll.rotation.z=t>33?(t-33)*14*Math.max(0,1-seg(t,33.5,35)):0;
  /* desk lamp stage light */
  var lamp=t>8.4?1:0;E7.dl.intensity=3.2*lamp*(t>29.4&&t<36?(.7+.3*Math.sin(t*25)):1);E7.dlG.material.opacity=.9*lamp;
  /* Hunter's laser: 15.3-17.3 on the bait spot, 33.9-35.9 on the claw */
  var la=t>15.6&&t<17.3?B0.clone().add(V(0,.4,0)):(t>33.9&&t<35.9?headP():null);E7.laser.visible=E7.ret.visible=!!la;
  if(la){var hs=ch.rig.position.clone().add(V(0,1.0,0)).add(V(-Math.sin(hy),0,-Math.cos(hy)).multiplyScalar(2.6));cl2Seg(E7.laser,hs,la);E7.laser.material.opacity=.6+.4*Math.sin(t*30);
    E7.ret.position.copy(la).add(V(0,.05,0));if(la===null||t<20){E7.ret.rotation.set(-PI/2,0,t*2)}else{E7.ret.lookAt(CAM.position)}E7.ret.scale.setScalar(1+.15*Math.sin(t*12))}
  /* impact sparks 35.85 */
  E7.sparks.forEach(function(sp,i){var a=t-35.85,on=a>0&&a<.9;sp.s.visible=on;if(!on)return;var o=V(1.8,1.6,-2.6);sp.s.position.set(o.x+Math.cos(sp.a)*sp.v*a,o.y+sp.up*a-6*a*a,o.z+Math.sin(sp.a)*sp.v*a);sp.s.material.opacity=1-a/.9;sp.s.scale.setScalar(.5*(1-a/.9)+.1)});
  /* Grabbers */
  E7.gr.forEach(function(G,i){var a=t-G.t0,on=a>0;if(!on){G.g.visible=false;return}
    var p;if(G.path==='ruler'){var k1=cl(a/1.2),k2=cl((a-1.2)/1.6);var top=V(6+G.sx*1.2,8.15,-11.2),bot=V(6+G.sx*1.2,.05,-1.6);p=k1<1?V(top.x,8.15,-14+k1*2.8):bot.clone();if(k1>=1){p=top.clone().lerp(bot,cl((a-1.2)/1.0));if(a>2.2)p=bot.clone().lerp(G.end,sm(cl((a-2.2)/1.4)))}}
    else{var top=V(1+G.sx*3,8.2,-11.2),k1=cl(a/.8);p=V(top.x,8.2,-13+k1*1.8);if(a>.8){var u=cl((a-.8)/.55);p=V(top.x,8.2-8.15*u*u,-11.2+u*1.5)}if(a>1.35)p=V(top.x,.05,-9.7).lerp(G.end,sm(cl((a-1.35)/1.6)))}
    G.g.position.copy(p);var tgt=V(-1,0,1.5).sub(p);G.g.rotation.order='YXZ';G.g.rotation.set(G.path==='ruler'&&a>1.2&&a<2.2?E.rAng:0,a<1.2?0:Math.atan2(tgt.x,tgt.z),0);CL2walk(G,t+i,1.4,true)});
  E7.weyes.forEach(function(e){var o=sm(seg(t,e.t,e.t+.25));e.p.forEach(function(q){q.material.opacity=o*(.8+.2*Math.sin(t*9+e.t*7))})});
  /* lair animation */
  E7.core.material.emissive.setHSL((.08+.04*Math.sin(t*.7)),1,.5);E7.core.material.emissiveIntensity=.8+.3*Math.sin(t*5);E7.coreG.material.opacity=.6+.3*Math.sin(t*3);E7.coreL.intensity=2+.8*Math.sin(t*5);
  E7.tubes.forEach(function(tb,i){if(tb.orb){var p=.5+.5*Math.sin(t*3+i);tb.orb.material.emissiveIntensity=.55+.45*p;tb.og.material.opacity=.55+.4*p;tb.orb.position.y=3+.12*Math.sin(t*1.6+i)}else tb.warn.material.opacity=Math.sin(t*6)>0?.95:.1});
  E7.ceyeG.material.opacity=t>5.5?(.75+.25*Math.sin(t*9)):sm(seg(t,5.0,5.6))*.9;E7.ceyeI.scale.setScalar(t>26.8&&t<28.2?mix(1,.55,sm(seg(t,26.9,27.4))):1);
  E7.rack.forEach(function(G,i){var on=t>G.wake;G.eyeG.material.opacity=on?(.8+.2*Math.sin(t*10+i)):0;G.tip.material.emissiveIntensity=on?1.5:0;G.legs.forEach(function(L,j){L.hip.rotation.x=on?-.2+.15*Math.sin(t*8+i+j):.4})});
  E7.lairDust.forEach(function(d_){var u=d_.userData;d_.position.set(u.b.x+Math.sin(t*u.sp+u.ph)*.8,u.b.y+Math.sin(t*u.sp*.6+u.ph)*.6,u.b.z);d_.material.opacity=.2+.15*Math.sin(t*1.1+u.ph)});
  E7.lamp.position.x=6+Math.sin(t*1.1)*.6;
  /* camera */
  var sh=shot7(Math.min(tr,FREEZE7-.001)),k=sm(seg(t,sh[0],Math.min(sh[1],FREEZE7+.001)));
  var lair=sh[4]==='L';
  /* live monitor feed: render the workshop from outside the window into the screens */
  if(lair&&t>3.9&&t<5.5){envWorkshop();E7.rtCam.position.set(4,9.5,-13);E7.rtCam.lookAt(cx.rig.position.clone().add(V(0,1,0)));E7.rtCam.updateMatrixWorld();R.setRenderTarget(E7.rt);R.render(S,E7.rtCam);R.setRenderTarget(null)}
  if(lair)envLair();else envWorkshop();
  var p=sh[2](t,k);
  var shake=.03+(t>35.8&&t<36.4?.35*(1-seg(t,35.8,36.4)):0)+(t>33&&t<33.4?.15:0)+(t>32.2&&t<33?.08:0)+(t>29.4&&t<31?.05:0);if(frozen)shake=0;
  CAM.position.copy(p[0]).add(V((vn(t*2.1)-.5)*shake*2,(vn(t*2.7+9)-.5)*shake*2,(vn(t*1.9+3)-.5)*shake));CAM.lookAt(p[1]);
  if(t>29.4&&t<31.0)CAM.rotateZ(.18);     /* dutch tilt for the claw's entrance */
  CAM.fov=typeof sh[3]==='function'?sh[3](k):sh[3];CAM.updateProjectionMatrix();
  /* workshop FX from the base */
  E.gU.value=t;E.tracks.forEach(function(tr_){tr_.m.material.opacity=0;if(tr_.g)tr_.g.material.opacity=0});
  E.flies.forEach(function(f){f.material.opacity=0});
  FX.flash.material.opacity=(t>35.82&&t<35.95?.35:0)+(t>33&&t<33.08?.15:0);FX.surge.material.opacity=0;L.surge.intensity=0;
  X.screen.material.color.setRGB(0,0,0);X.screenGlow.material.opacity=0;X.nozGlow.material.opacity=0;L.noz.intensity=0;X.bulb.material.emissiveIntensity=0;L.bulb.intensity=0;
  FX.dust.forEach(function(d_){var u=d_.userData;d_.position.set(u.b.x+Math.sin(t*u.sp+u.ph)*.6,u.b.y+Math.sin(t*u.sp*.7+u.ph*2)*.5,u.b.z+Math.cos(t*u.sp*.8+u.ph)*.5);d_.material.opacity=.35+.25*Math.sin(t*1.3+u.ph)});
  FX.beam.material.opacity=lair?0:.08;FX.dark.material.opacity=frozen?.25*sm(seg(tr,FREEZE7,FREEZE7+.25)):0;
  R.render(S,CAM)}
var init0=init;
window.EP={DUR:53,init:initC,render:renderC};
})();
