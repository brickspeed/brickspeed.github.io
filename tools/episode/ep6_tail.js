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
