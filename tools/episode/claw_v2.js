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
