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
