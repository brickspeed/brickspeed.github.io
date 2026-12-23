/* Brick Talk: the scenes in the frozen harbour. every scene: n pictures, init(c), go(i,u,c) -> camera [x,y,z, look x,y,z, fov, roll] */
(function(){
const S=window.__ST,F=__HF,T=THREE,HB=window.BSHb,PI=Math.PI,{E,mix,cl,k,eo,ei,nz}=S,SC=window.__SCN={},TL=window.__TL;S.voice(TL.vo);
const rnd=(a,b)=>S.rnd(a,b),dt=1/30;function add(n,o){o.f0=TL.sc[n][0];o.n=TL.sc[n][1];SC[n]=o}
const sail=(a,b,u)=>[mix(a[0],b[0],u),mix(a[1],b[1],u),mix(a[2],b[2],u)];

/* 1 · the street: somebody pulls all presents into the sky */
add('a1',{init(c){S.seed(9);c.L=[];for(let j=0;j<46;j++){const x=rnd(5,26.5),z=rnd(-92.6,-85.4),s=rnd(.75,1.35);const q=S.gift({k:j%7===3?5:j%5,x:x,y:1.86+.6*s,z:z,s:s,ry:rnd(0,6)});c.L.push({q:q,x:x,z:z,y:q.y,ry:q.ry,d:j<5?rnd(0,3):rnd(3,30)+(x-5)*.35,a:rnd(34,58),w:[rnd(-6,6),rnd(-6,6),rnd(-6,6)]})}},
 go(i,u,c){c.L.forEach((g,j)=>{const q=g.q,t=(i+6-g.d)/30;if(t<0){const w=k(i+6-g.d,-16,0);q.x=g.x+nz(S.t*21,j)*.07*w;q.z=g.z+nz(S.t*23,j+4)*.07*w;q.y=g.y+Math.abs(nz(S.t*17,j))*.14*w;q.rz=nz(S.t*25,j)*.1*w}else{q.y=g.y+.5*g.a*t*t;q.x=g.x-7*t*t;q.z=g.z+11*t*t;q.rx=g.w[0]*t;q.ry=g.ry+g.w[1]*t;q.rz=g.w[2]*t;if(t<.04)S.puff(g.x,2,g.z,5,{sp:3,up:3,s:.34})}});
  const e=E(u);return S.hand([mix(31.0,28.0,e),mix(3.5,3.9,e),mix(-91.0,-90.6,e),mix(2,6,e),mix(5.2,14.5,ei(u)),-91.0+mix(0,2,ei(u)),66],.07,1)}});

/* 2 · the ship: all presents fly to it, then the harbour freezes towards us */
add('a2',{init(c){S.seed(4);c.L=[];for(let j=0;j<64;j++)c.L.push({q:S.gift({k:j%6===2?5:j%5,s:rnd(.8,1.5)}),p:j/64*1.25+rnd(0,.03),x:rnd(-5,5),y:rnd(-3,4),w:[rnd(-5,5),rnd(-5,5),rnd(-5,5)]});
  const g=new T.ConeGeometry(.62,3.4,5);g.translate(0,1.5,0);c.im=new T.InstancedMesh(g,new T.MeshStandardMaterial({color:0xbfe9ff,roughness:.1,metalness:.05,emissive:0x2a86d0,emissiveIntensity:.34,flatShading:true}),420);c.im.frustumCulled=false;c.im.castShadow=true;S.G.add(c.im);c.sp=[];for(let j=0;j<420;j++){const v=j/420;c.sp.push({v:v,x:mix(-20,-33,v)+rnd(-1,1)*mix(15,5.5,v),z:mix(-10,-58,v),s:rnd(.5,1.35),rx:rnd(-.4,.4),rz:rnd(-.4,.4),ry:rnd(0,6)})}},
 go(i,u,c){const cam=[-33,3.1,-60],A=[-31,7,-74],B=[-2,17,-3];c.L.forEach(g=>{const p=(g.p-.35+S.t*.62),q=g.q;q.hid=p<0||p>1;const h=sail(A,B,p),sp=1-p*.55;q.x=h[0]+g.x*sp;q.y=h[1]+g.y*sp+Math.sin(p*PI)*9;q.z=h[2];q.rx=g.w[0]*S.t;q.ry=g.w[1]*S.t;q.rz=g.w[2]*S.t});
  const w=k(i,11,33)*1.12,O=new T.Object3D();c.sp.forEach((q,j)=>{const a=cl((w-q.v)*9,0,1),s=a<=0?0:a<1?1-Math.pow(1-a,3)+Math.sin(a*PI)*.35:1;O.position.set(q.x,-.1,q.z);O.rotation.set(q.rx,q.ry,q.rz);O.scale.set(q.s*Math.min(1,s*1.4)+1e-3,q.s*s+1e-3,q.s*Math.min(1,s*1.4)+1e-3);O.updateMatrix();c.im.setMatrixAt(j,O.matrix)});c.im.instanceMatrix.needsUpdate=true;
  if(i>11&&i<34){const h=mix(-10,-58,w/1.12);S.puff(mix(-20,-33,w)+rnd(-6,6),.4,h,7,{sp:5,up:7,s:.6})}
  const b=S.hand([cam[0],cam[1]+1.2*u,cam[2]+2*u,-6,mix(15,9,E(k(i,10,30))),-4,62],.06,2);return i>20?S.shake(b,.05+.12*k(i,20,34)):b}});

/* 3 · Captain Crush laughs. Christmas... is MINE! */
function pile(n,x,z,w,d,s){for(let j=0;j<n;j++){const l=j<n*.6?0:j<n*.88?1:2;S.gift({k:j%6===4?5:j%5,x:x+rnd(-1,1)*w*(1-.22*l),z:z+rnd(-1,1)*d*(1-.2*l),y:(.6+1.15*l)*(s||1.2),s:(s||1.2)*rnd(.85,1.1),ry:rnd(0,6)})}}
add('a3',{init(c){S.seed(21);c.cr=S.crush(1.85);pile(16,-4.6,12.4,3.6,1.8,1.35);pile(16,8.4,12.6,3.6,1.8,1.35);c.L=[];for(let j=0;j<26;j++)c.L.push({q:S.gift({k:j%6===3?5:j%5,s:rnd(.9,1.35)}),x:rnd(-9,12),z:rnd(5.5,10.5),h:rnd(0,1),v:rnd(11,16),w:[rnd(-4,4),rnd(-4,4),rnd(-4,4)]})},
 go(i,u,c){const g=c.f0+i,j=S.say(g),la=1-k(i,26,36),mi=E(k(i,60,70)),chr=E(k(i,31,40));c.L.forEach(p=>{const y=((p.h*30-S.t*p.v)%30+30)%30,q=p.q;q.x=p.x;q.y=y;q.z=p.z;q.rx=p.w[0]*S.t;q.ry=p.w[1]*S.t;q.rz=p.w[2]*S.t});
  c.cr.pose({x:1.6,z:15.4+mi*2.6,ry:mix(-.14,.10,chr)*(1-mi)+.03*Math.sin(S.t*2),jaw:Math.max(j,la*.25),wide:.72+.2*mi,bounce:1+1.6*la,nod:.17*la-.05*chr*(1-mi)-.10*mi,tilt:.10*la*Math.sin(S.t*9)+.12*chr*(1-mi),a:.25+.6*mi,h:.0,look:[mix(.0,-.1,chr),mix(.5,-.3,chr)],lid:mix(.42*la,.30,chr)*(1-mi),brow:mix(.5,1,mi),t:S.t*1.2,rx:-.05*mi});
  const a=[mix(-1.6,1.0,E(u)),mix(1.7,1.9,E(u)),mix(33.8,32.6,E(k(i,0,60)))+mi*1.9,mix(1.6,1.7,u),mix(5.7,6.2,E(u)),12,mix(58,54,mi),.03*Math.sin(S.t)];const b=S.hand(a,.10,3);return mi>.2&&i<88?S.shake(b,.10*j):b}});

/* the board of the show */
function board(x,y,z,ry,w){const g=new T.Group(),h=w*.47,H=window.BSHb,b=H.mesh([[H.rb(w+.5,h+.5,.35,.14),0x5a3014,{}],[H.rb(w+.1,h+.1,.4,.1),0x2a1608,{z:.03}]],'body',true);g.add(b);const s=S.sign(w,h,(c,W,Hh)=>{c.fillStyle='#1a1030';c.fillRect(0,0,W,Hh);const gr=c.createLinearGradient(0,0,0,Hh);gr.addColorStop(0,'#2b1b5e');gr.addColorStop(1,'#120a2c');c.fillStyle=gr;c.fillRect(0,0,W,Hh);c.textAlign='center';c.textBaseline='middle';c.font='400 '+Math.round(Hh*.47)+'px "Lilita One"';c.lineJoin='round';[['BRICK',.29,'#ffd23c'],['TALK',.73,'#ff5a4a']].forEach(q=>{c.lineWidth=Hh*.07;c.strokeStyle='#0a0618';c.strokeText(q[0],W/2,Hh*q[1]+6);c.fillStyle=q[2];c.fillText(q[0],W/2,Hh*q[1])})});s.position.z=.25;g.add(s);
 const L=[],n1=9,n2=4;for(let i=0;i<n1;i++)[-1,1].forEach(q=>L.push([(i/(n1-1)-.5)*(w+.2),q*(h/2+.12),.3]));for(let i=1;i<n2;i++)[-1,1].forEach(q=>L.push([q*(w/2+.12),(i/n2-.5)*(h+.2),.3]));const bl=L.map(p=>{const m=new T.Mesh(new T.SphereGeometry(.15,8,6),new T.MeshBasicMaterial({color:0xffe9a0,toneMapped:false}));m.position.set(p[0],p[1],p[2]);g.add(m);return m});
 const pole=H.mesh([[H.cy(.16,.2,y+h/2,8),0x7a4520,{x:-w*.36,y:-(y+h/2)/2+h/2,z:-.3}],[H.cy(.16,.2,y+h/2,8),0x7a4520,{x:w*.36,y:-(y+h/2)/2+h/2,z:-.3}]],'body',true);g.add(pole);const sn=H.mesh([[H.rb(w+.8,.34,.8,.16),0xffffff,{y:h/2+.35}]],'snow');g.add(sn);g.position.set(x,y,z);g.rotation.y=ry;S.G.add(g);const f=function(){bl.forEach((m,i)=>{const on=(i+Math.floor(S.t*6))%3;m.material.color.setHex(on?0xffe08a:0x8a4a1a)})};f.g=g;return f}
S.board=board;

/* 4 · New mode! PRESENT HEIST! */
add('b1',{init(c){S.seed(33);c.cr=S.crush(1.85);c.bd=board(-3.4,9.6,10.6,.16,6.4);pile(14,8.6,12.2,2.6,1.8,1.3);pile(9,-6.2,13.0,2,1.2,1.2);c.sn=HB.mesh(HB.snowman(),'snow',true);c.sn.position.set(-6.6,0,15.4);c.sn.rotation.y=.5;S.G.add(c.sn)},
 go(i,u,c){const g=c.f0+i,j=S.say(g),p2=E(k(i,29,36)),hop=i>=30&&i<46?Math.sin((i-30)/16*PI):0;c.bd();if(i===31)S.boom(2.2,3,13.4,16,{sp:6,up:19,w:3,gold:4});
  c.cr.pose({x:1.9,y:hop*1.5,z:15.6,ry:mix(-.30,.06,p2)+.04*Math.sin(S.t*3),jaw:j,wide:.7,bounce:1.3,nod:.05+.10*p2*j,turn:mix(-.10,0,p2),tilt:mix(.12,-.05,p2)+.05*Math.sin(S.t*6),a:.12,look:[mix(.35,0,p2),.0],lid:mix(.30,.0,p2),big:.12*p2,brow:mix(.25,-.25,p2),brUp:p2,t:S.t});
  const a=[mix(-2.6,-.4,E(u)),mix(3.1,2.7,E(u)),mix(33.4,33.0,E(u))-p2*.6,mix(1.3,2.2,p2),mix(6.0,6.6,u),12,57,-.02];return S.hand(a,.10,5)}});

/* 5 · But NOBODY steals from— */
add('b6',{init(c){S.seed(51);c.cr=S.crush(1.85);c.bl=S.car('blaze');pile(12,8.2,14.8,2.0,1.5,1.25);pile(7,-3.4,17.6,1.3,.8,1.1);c.lt=HB.lights([[-.75,.95,2.5,0xfff2c0,1.7],[.75,.95,2.5,0xfff2c0,1.7]],7,.95);c.bl.g.add(c.lt)},
 go(i,u,c){const g=c.f0+i,j=S.say(g);const t=i/48,d=Math.pow(1-t,1.25);const x=mix(-1.7,-24,d),z=mix(12.2,-62,d);c.bl.at(x-Math.sin(i*.22)*1.2*d,0,z,Math.atan2(22.3,74)*.9-.05,0,Math.sin(i*.4)*.03);c.bl.roll(1.6);if(i%2===0&&i>4)S.puff(x,.2,z-2,3,{sp:3,up:3,s:.5,vz:-6});
  const dr=E(k(i,2,14));c.cr.pose({x:2.2,z:15.8,ry:-.10+.05*Math.sin(S.t*2.2),jaw:j,wide:.6,bounce:.9,nod:.02,turn:mix(.12,-.12,E(k(i,8,24))),tilt:mix(-.10,.12,E(k(i,10,26))),a:.1,look:[mix(.2,-.2,E(k(i,8,24))),-.1],lid:mix(.5,.36,dr),brow:.35,brUp:.15,t:S.t});
  const a=[mix(.8,.5,u),mix(3.6,3.3,u),mix(35.0,33.8,E(u)),mix(1.2,1.3,u),mix(5.7,5.5,u),8,53,.015];return S.hand(a,.08,6)}});

/* 6 · bam */
add('b7',{init(c){S.seed(61);c.cr=S.crush(1.85);c.bl=S.car('blaze');c.bl.tower([1,3],1.35,.8);pile(10,8.0,14.6,2.2,1.6,1.25);c.done=0},
 go(i,u,c){const h=3,t=(i-h)/30,sl=i<h?1:i<16?.42:.8;c.T=(c.T||0)+(i<h?0:dt*sl);const q=c.T;
  if(i===h){S.boom(1.6,3.5,16,34,{sp:15,up:17,w:2.4,h:4,gold:5,s:1.25});S.puff(0,2,14.5,46,{sp:15,up:10,s:.9,w:2});S.shards(0,.5,14.5,30,{sp:13,up:12,s:.9})}
  const f=i<h?0:q;c.cr.pose({x:2.2+f*13,y:Math.max(0,15*f-24*f*f),z:15.8+f*2.5,ry:-.1+f*2.6,rz:-f*4.4,rx:f*1.0,jaw:i<h?.4:1,wide:.95,a:.0,h:i>=h?Math.max(0,1-(i-h)/7):0,look:[.4,.6],lid:0,big:.35,brow:-1,brUp:1.4,bounce:0,t:S.t});
  c.bl.at(mix(-4.4,0,Math.min(1,i/h))+f*6.5,.0+Math.max(0,2.0*f-3*f*f),mix(8.4,13.4,Math.min(1,i/h))+f*5,1.02-f*.7,-.1*Math.min(1,f*5),.10*Math.sin(f*9));c.bl.tow(S.t,.1);c.bl.roll(.8);
  const a=[mix(-3.4,-1.6,E(u)),mix(2.0,2.6,u),mix(32.5,33.5,u),mix(1.6,4.2,E(u)),mix(4.4,5.2,u),14,62,.05-.08*u];const b=S.hand(a,.08,7);return i>=h&&i<h+10?S.shake(b,.55*(1-(i-h)/10)):b}});

/* 7 · HEY! Those are MINE! */
add('b8',{init(c){S.seed(71);c.cr=S.crush(1.85);c.bl=S.car('blaze');c.bl.tower([0,5,1,2,3,5,4],1.35,.95);for(let j=0;j<14;j++)S.gift({k:j%6===1?5:j%5,x:rnd(-7,11),z:rnd(9.5,14.4),y:.62,s:rnd(.9,1.15),ry:rnd(0,6),rz:j%3?0:PI/2})},
 go(i,u,c){const g=c.f0+i,j=S.say(g),t=i/30,wob=Math.exp(-t*2.6),k2=E(k(i,18,28));c.cr.pose({x:3.4,y:6.3-.2*Math.abs(Math.sin(t*9))*wob,z:15.6,rz:PI-.32+.16*Math.sin(t*8)*wob+.05*Math.sin(t*3),ry:.12+.10*Math.sin(t*2.6),jaw:j,wide:.8,bounce:.8,nod:-.12+.06*j,turn:mix(-.35,.0,k2),tilt:.06*Math.sin(S.t*14)*j,a:.5+.4*j,look:[mix(-.7,.0,k2),.1],lid:.0,big:.12,brow:1,t:S.t,roll:.45});
  const d=E(k(i,0,10))*0+t;const x=mix(-3.6,-30,Math.pow(t/1.6,1.35)),z=mix(17.4,-30,Math.pow(t/1.6,1.35));c.bl.at(x,0,z,Math.atan2(-26,-47)+.10*Math.sin(t*5),0,.05*Math.sin(t*5));c.bl.tow(S.t,.08);c.bl.roll(1.2);if(i%2===0)S.puff(x+1,.2,z+2,4,{sp:3,up:3.4,s:.5});
  const a=[mix(-.6,.4,u),mix(2.2,2.3,u),mix(33.4,32.2,E(u)),mix(1.1,1.9,E(u)),mix(4.3,4.6,u),10,58,-.03];const b=S.hand(a,.10,8);return S.shake(b,.05*j)}});

/* 8 · This is Frostbite */
add('c1',{init(c){S.seed(81);c.f=S.car('frost');c.W=[];const m=new T.MeshStandardMaterial({color:0x9fdcff,roughness:.14,metalness:.05,emissive:0x1f78c0,emissiveIntensity:.25,flatShading:true});for(let a=0;a<7;a++)for(let b=0;b<4;b++){const s=new T.Mesh(HB.rb(2.0,1.75,1.5,.16),m);s.position.set((a-3)*2.02+(b%2)*.7,.9+b*1.7,15.5+rnd(-.2,.2));s.rotation.set(0,rnd(-.06,.06),rnd(-.03,.03));s.castShadow=true;S.G.add(s);c.W.push({m:s,p:s.position.clone(),w:[rnd(-6,6),rnd(-6,6),rnd(-6,6)],v:[0,0,0]})}c.tr=S.trail(2.2)},
 go(i,u,c){const h=7,t=Math.max(0,(i-h)/30);if(i===h){c.W.forEach(q=>{const x=q.p.x,y=q.p.y,r=Math.hypot(x,y-1.2);const f=17/(1+r*.35);q.v=[(x>=0?1:-1)*(5+Math.abs(x)*2.0)+rnd(-2,2),6+f*.62+rnd(0,4),f*.62+rnd(0,3)]});S.puff(0,1.5,16.5,70,{sp:12,up:9,s:1.0,w:3,vz:9});S.shards(0,1.6,16,60,{sp:12,up:11,s:.7,w:3,h:1.5,vz:5})}
  c.W.forEach(q=>{if(i<h){q.m.position.x=q.p.x+(i>2?rnd(-.05,.05):0);return}const sl=i<h+9?.45:1;q.v[1]-=22*dt*sl;for(let a=0;a<3;a++){q.m.position.setComponent(a,q.m.position.getComponent(a)+q.v[a]*dt*sl);q.m.rotation['xyz'[a]]+=q.w[a]*dt*sl}if(q.m.position.y<.8&&q.v[1]<0){q.m.position.y=.8;q.v[1]*=-.3;q.v[0]*=.7;q.v[2]*=.6;q.w=q.w.map(z=>z*.4)}q.m.visible=q.m.position.z<28.5||Math.abs(q.m.position.x)>4});
  const z=i<h?6+i*1.35:mix(15.4,24.6,1-Math.pow(1-cl(t/.62,0,1),2.6)),sk=E(k(i,h+8,h+20)),y=i<h?.1:Math.max(0,1.7*Math.sin(cl(t/.42,0,1)*PI));const a=.62*sk;c.f.at(-.5*sk,y,z,a,-.16*Math.cos(cl(t/.42,0,1)*PI)*(t<.42&&i>=h?1:0),-.09*Math.sin(sk*PI));c.f.roll(i<h?1.3:.9*(1-sk));if(i>h+10&&i<h+22)S.puff(1.2,.2,z+1.2,6,{sp:5,up:3.5,s:.6,vx:4});
  if(i>=h+4&&i%2===0&&i<h+24)c.tr.add(-.5*sk,0,z-1.6,0,1,0,S.t);c.tr.tick(S.t+.2);
  const e=[mix(.9,-1.9,E(u)),mix(1.25,1.7,E(u)),mix(34.5,33.2,E(u)),mix(0,.0,u),mix(1.9,1.55,E(u)),mix(18,z,E(k(i,8,30))),mix(52,44,E(u)),mix(.05,-.03,u)];const b=S.hand(e,.06,9);return i>=h&&i<h+10?S.shake(b,.3*(1-(i-h)/10)):b}});

/* 9 · He works for ME. — WOAAAH */
function duo(c){c.cr=S.crush(1.85);c.f=S.car('frost');c.tr=S.trail(3.1);pile(9,8.8,11.0,2.0,1.4,1.2)}
add('c4',{init(c){S.seed(91);duo(c)},
 go(i,u,c){const g=c.f0+i,j=S.say(g),ch=1-E(k(i,10,20)),me=E(k(i,40,46));const fx=mix(-12.5,-2.3,eo(k(i,0,17))),fa=mix(1.4,.42,E(k(i,6,20)));c.f.at(fx,0,24.4,fa,0,.07*Math.sin(k(i,6,24)*PI));c.f.roll(.9*(1-k(i,0,17)));if(i<15)S.puff(fx-1.5,.2,24.4,3,{sp:3,up:2.5,s:.45});
  c.cr.pose({x:3.6,z:15.8,ry:mix(-.26,-.05,me)+.03*Math.sin(S.t*2),jaw:Math.max(j,ch*.2),wide:.64,bounce:1+ch,nod:.10*ch+.06*me,turn:mix(-.32,.06,E(k(i,16,30))),tilt:.10*Math.sin(S.t*2.4)+.08*ch*Math.sin(S.t*16),a:.1,look:[mix(-.9,.0,E(k(i,18,30))),mix(-.5,0,E(k(i,18,30)))],lid:mix(.45,.28,me),brow:.3,brUp:.2,t:S.t});
  const a=[mix(-.6,-.1,E(u)),mix(3.0,2.8,u),mix(35.6,34.4,E(u)),mix(.9,1.3,E(u)),mix(4.8,5.0,u),14,57,.01];return S.hand(a,.09,10)}});
add('c5',{init(c){S.seed(95);duo(c);c.L=0},
 go(i,u,c){const g=c.f0+i,j=S.say(g),t=i/30;/* Frostbite turns on the spot and pulls his ice under the boss */const q=E(k(i,0,9));const fx=mix(-2.3,12.5,Math.pow(k(i,0,15),1.3)),fz=mix(24.4,20.8,k(i,0,15));c.f.at(fx,0,fz,mix(.42,1.68,E(k(i,0,5))),0,-.05);c.f.roll(1.2);if(i<17){c.tr.add(fx-1.4,0,fz-1.5,1,-.1,0,S.t);S.puff(fx-2,.2,fz,2,{sp:3,up:2.4,s:.4})}c.tr.tick(S.t+.3);
  const s=k(i,4,34),sl=Math.pow(s,1.7),wb=E(k(i,3,8))*(1-E(k(i,12,20)));if(i===34){S.puff(6,3,7,40,{sp:9,up:8,s:.9,w:3});S.boom(6,6,8,10,{sp:5,up:9,w:3})}
  c.cr.pose({x:3.6+sl*3.6+wb*Math.sin(t*34)*.35,y:.0,z:15.8-sl*8.2,ry:mix(-.05,-5.6,Math.pow(s,1.25)),rz:wb*Math.sin(t*30)*.10+.12*Math.sin(s*9),jaw:Math.max(j,.35*E(k(i,2,6))),wide:.95,nod:.1,a:0,look:[.3*Math.sin(t*30),.4],lid:0,big:.35,brow:-1,brUp:1.2,bounce:.3,t:S.t,roll:1.4});
  const a=[mix(-.1,.8,E(u)),mix(2.8,3.4,u),mix(34.4,34.0,E(u)),mix(1.3,3.0,E(u)),mix(5.0,4.7,u),13,mix(57,61,u),.01];const b=S.hand(a,.10,11);return i>=33?S.shake(b,.35):b}});

/* 10 · skins: a dark stage on the ice, every car comes in with a slide */
function hero(id,sk,o){o=o||{};return {init(c){S.seed(o.seed||101);c.f=S.car(id,sk);c.tr=o.ice?S.trail(2.2):null;if(o.pile)pile(8,o.pile[0],o.pile[1],2,1,1.1)},go(i,u,c){const n=c.n,s=1-Math.pow(1-k(i,0,13),2.4),d=o.dir||1,x=mix(-15*d,0,s),a=mix(1.45*d,(o.a==null?.5:o.a)*d,E(k(i,4,14))),fl=o.fly?1.0+.18*Math.sin(S.t*4):0;c.f.at(x,fl,20,a,o.fly?-.05:0,mix(-.12*d,0,E(k(i,5,16))));c.f.roll(1.1*(1-s));if(i<13)S.puff(x-1.4*d,.2,20.4,5,{sp:4,up:3.2,s:.5,vx:-3*d});if(c.tr){if(i<14&&i%1===0)c.tr.add(x-1.2*d,0,20,d,0,0,S.t);c.tr.tick(S.t+.3)}
  const e=E(u);return S.hand([mix(2.4*d,-.9*d,e),mix(o.y0||1.0,o.y1||1.5,e),mix(28.6,27.0,e)+(o.d||0),0,mix(1.35,1.25,e)+fl*.8+(o.ly||0),20,mix(47,40,e),mix(.09,-.02,e)*d],.05,12)}}}
add('e1',hero('santa',32,{seed:103,dir:1,fly:0,pile:[4.8,15],a:.55,y1:1.7,ly:.35,d:.6}));add('e2',hero('blaze',34,{seed:105,dir:-1,ice:1,a:.6}));add('e3',hero('snowman',33,{seed:107,dir:1,a:.45,ly:.3,d:.4}));
/* 11 · is that me HAT?! */
add('e4',{init(c){S.seed(111);c.cr=S.crush(1.85);c.f=S.car('snowman',33);pile(8,9.2,11,1.8,1.2,1.2)},
 go(i,u,c){const g=c.f0+i,j=S.say(g),in_=E(k(i,0,9)),le=E(k(i,10,18));c.f.at(-2.2,0,24.0,.50+.05*Math.sin(S.t*3)+.3*E(k(i,24,34)),0,0);
  c.cr.pose({x:mix(9.5,4.3,in_),z:mix(15.0,16.4,le),ry:mix(-.55,-.42,le),rz:.10*le,jaw:j,wide:.75,bounce:1.2,nod:-.16*le+.05*j,turn:mix(-.2,-.34,le),tilt:-.18*le+.05*Math.sin(S.t*9)*j,a:.1,look:[-1.0,-.9*le],lid:0,big:.25*le,brow:mix(.2,-.7,le),brUp:.9*le,t:S.t,roll:.4*(1-in_)});
  const a=[mix(-.3,-.5,E(u)),mix(3.2,3.3,u),mix(35.4,34.2,E(u)),mix(1.1,.9,E(u)),mix(4.5,4.6,u),14,56,-.02];return S.hand(a,.09,13)}});

/* 12 · the gold one. Why is HE gold?! */
add('f2',{init(c){S.seed(121);c.f=S.car('frost',35);c.sp=[];const m=new T.MeshBasicMaterial({color:0xffe28a,toneMapped:false});for(let j=0;j<40;j++){const s=new T.Mesh(new T.OctahedronGeometry(.11),m);S.G.add(s);c.sp.push({m:s,a:rnd(0,6.3),r:rnd(2,4.6),y:rnd(0,5),v:rnd(1.2,2.6)})}},
 go(i,u,c){c.f.at(0,.0,20,-1.05+E(u)*1.75,0,0);c.sp.forEach(q=>{q.y=(q.y+q.v*dt)%5;q.m.position.set(Math.cos(q.a+S.t)*q.r,q.y,20+Math.sin(q.a+S.t)*q.r);q.m.rotation.y=S.t*5+q.a;q.m.scale.setScalar(.6+.6*Math.abs(Math.sin(S.t*6+q.a)))});const e=E(u);return S.hand([mix(-1.6,1.0,e),mix(.9,1.6,e),mix(28.4,26.6,e),0,1.35,20,mix(46,40,e),mix(-.07,.03,e)],.05,14)}});
add('f3',{init(c){S.seed(131);c.cr=S.crush(1.85);c.f=S.car('frost',35);c.bd=board(-2.6,10.4,8.8,.14,6)},
 go(i,u,c){const g=c.f0+i,j=S.say(g),t=i/30,an=E(k(i,2,10));c.bd();c.f.at(-4.7,.0,23.6,.5+.6*Math.sin(S.t*1.3),0,0);if(i===30)S.puff(3.8,.5,18,18,{sp:6,up:4,s:.5});
  c.cr.pose({x:3.7+.16*Math.sin(t*46)*an*(i>32?1:.35),y:i>24?Math.abs(Math.sin((i-24)*.42))*.9*(1-k(i,38,48)):0,z:15.8,ry:-.20+.04*Math.sin(S.t*5),jaw:j,wide:.85,bounce:1.5,nod:.05+.08*j,turn:mix(-.30,.0,E(k(i,20,28))),tilt:.09*Math.sin(S.t*11)*j,a:.4+.6*j,look:[mix(-.9,0,E(k(i,20,28))),mix(-.4,0,E(k(i,20,28)))],big:.1,brow:1,t:S.t});
  const a=[mix(.1,.7,E(u)),mix(2.7,2.4,u),mix(34.4,33.2,E(u)),mix(1.7,2.3,E(u)),mix(4.9,5.5,u),13,56,.02];const b=S.hand(a,.09,15);return S.shake(b,.05*j)}});

/* 13 · Okay. That's it. Go away. … What... is that noise? */
add('g1',{init(c){S.seed(141);c.cr=S.crush(1.85);c.bd=board(-3.0,10.2,9.0,.16,6)},
 go(i,u,c){const g=c.f0+i,j=S.say(g),aw=E(k(i,50,60));c.bd();c.cr.pose({x:1.7,z:15.8+aw*1.6,ry:-.08+.02*Math.sin(S.t*1.6),jaw:j,wide:.55,bounce:.7,nod:mix(.02,-.12,aw),turn:mix(.10,-.02,E(k(i,24,36))),tilt:mix(.10,-.04,E(k(i,22,34))),a:.05+.2*aw,look:[mix(.2,0,E(k(i,20,30))),0],lid:mix(.52,.40,aw),brow:mix(.1,.6,aw),t:S.t*.7});
  const a=[mix(.4,1.0,E(u)),mix(3.6,3.4,u),mix(34.2,32.4,E(u)),1.35,mix(5.8,5.9,u),12,53,0];return S.hand(a,.07,16)}});
add('g2',{init(c){S.seed(151);c.cr=S.crush(1.85);c.bd=board(-3.0,10.2,9.0,.16,6);c.pl=new T.PointLight(0xffe0a0,0,60,1.4);S.G.add(c.pl)},
 go(i,u,c){const g=c.f0+i,j=S.say(g),bl=i>5&&i<9?1:0,l1=E(k(i,13,17)),l2=E(k(i,24,29)),up=E(k(i,38,46)),fr=E(k(i,48,56));c.bd();c.cr.pose({x:1.7,z:17.4-fr*1.6,ry:-.08+.0*Math.sin(S.t),jaw:Math.max(j*.75,fr*.55),wide:.55,bounce:.3,nod:mix(-.10,.24,up),turn:mix(0,-.10,l1)+.22*l2-.10*up,tilt:.05*l1-.09*l2,a:.05,look:[mix(mix(0,-.95,l1),.95,l2)*(1-up),mix(0,.8,up)],lid:bl?.95:mix(.36,0,l1),big:.05*l1+.22*up,brow:mix(.3,-.9,up),brUp:.3*l1+1.0*up,t:S.t*.35});
  c.pl.position.set(-1,9,33);c.pl.intensity=6*ei(k(i,42,60));const a=[1.1,mix(3.4,3.5,u),mix(33.0,32.2,u),1.5,mix(5.9,6.2,up),12,50,0];return S.hand(a,.05,17)}});

/* 14 · Santa comes through the screen */
add('g4',{init(c){S.seed(161);c.f=S.car('santa');c.f.g.scale.setScalar(1.35);c.sk=HB.lights([[0,1.4,3.2,0xffd27a,3],[0,.7,-3,0xff5a6a,1.6]],7,.6);c.f.g.add(c.sk);pile(10,-7,9,3,1.4,1.2);pile(10,9,9,3,1.4,1.2)},
 go(i,u,c){const g=c.f0+i,t=i/30,out=eo(k(i,0,12)),z=mix(33.5,20.2,out),y=mix(3.6,1.35,out)+.26*Math.sin(t*3.6)*out,sp=E(k(i,3,24));c.f.at(.55+.3*Math.sin(t*2.2),y,z,.50+PI*2*(1-Math.pow(1-sp,2)),-.03+.05*Math.sin(t*3.1),.08*Math.sin(t*2.6)-.3*Math.sin(sp*PI));
  if(i===1)S.boom(1,4,27,30,{sp:13,up:12,w:3,h:2,gold:4,s:1.2});if(i%5===0&&i>8)S.gift({k:i%6,x:rnd(-7,9),y:19,z:rnd(9,19),vy:-6,wx:rnd(-5,5),wy:rnd(-5,5),wz:rnd(-5,5),s:rnd(.9,1.3),fr:1});if(i%2===0)S.puff(1+rnd(-2,2),y-.6,z-1,2,{sp:2,up:1,s:.32,g:4});
  const a=[mix(-.2,-1.5,E(u)),mix(3.6,5.0,out)-.5*E(u),mix(31.5,30.2,E(u)),mix(.9,1.35,out),mix(4.1,3.0,out),16,mix(59,56,E(u)),.03*Math.sin(t*1.4)];const b=S.hand(a,.09,18);return i<9?S.shake(b,.5*(1-i/9)):b}});
/* 15 · NOOOO */
add('g5',{init(c){S.seed(171);c.cr=S.crush(1.85);for(let j=0;j<44;j++)S.gift({k:j%6===2?5:j%5,x:1.6+rnd(-6.5,6.5),y:rnd(9,46),z:rnd(13,21),vy:-12,wx:rnd(-6,6),wy:rnd(-6,6),wz:rnd(-6,6),s:rnd(1.0,1.5),fr:1})},
 go(i,u,c){const g=c.f0+i,j=S.say(g),t=i/30;c.cr.pose({x:1.6+.12*Math.sin(t*50),z:15.6,ry:.14*Math.sin(t*13),jaw:Math.max(j,.75),wide:1.0,bounce:1,nod:.30+.05*Math.sin(t*30),tilt:.12*Math.sin(t*15),a:.2,look:[0,.8],lid:0,big:.3,brow:-1,brUp:1.4,t:S.t});
  const a=[.6,2.0,mix(33.5,30.4,ei(u)),1.55,mix(5.8,6.4,E(u)),12,58,.04*Math.sin(t*9)];return S.shake(S.hand(a,.08,19),.12)}});
})();
