/* Brick Talk: the title board and the party at the end */
(function(){
const S=window.__ST,F=__HF,T=THREE,HB=window.BSHb,PI=Math.PI,{E,mix,cl,k,eo,ei,nz}=S,SC=window.__SCN,TL=window.__TL,rnd=(a,b)=>S.rnd(a,b),dt=1/30;function add(n,o){o.f0=TL.sc[n][0];o.n=TL.sc[n][1];SC[n]=o}
/* the board falls out of the sky, right in front of the ship */
add('a4',{init(c){S.seed(201);c.bd=S.board(0,7.1,14.5,0,10.5);c.y0=c.bd.g.position.y;for(let j=0;j<20;j++){const x=(j%2?1:-1)*rnd(3.2,8.6),z=rnd(13.4,19.5);S.gift({k:j%6===1?5:j%5,x:x,y:.6*1.1,z:z,s:1.1*rnd(.85,1.2),ry:rnd(0,6)})}},
 go(i,u,c){const h=4,t=(i-h)/30;let y;if(i<h){y=c.y0+26*(1-i/h)}else{y=c.y0+Math.abs(Math.sin(t*15))*1.0*Math.exp(-t*7)}c.bd.g.position.y=y;c.bd.g.rotation.z=i<h?-.10:.05*Math.sin(t*13)*Math.exp(-t*4.4);c.bd.g.rotation.x=i<h?0:.05*Math.sin(t*10)*Math.exp(-t*4);c.bd();
  if(i===h){S.puff(-3.7,.4,15.2,46,{sp:11,up:6,s:.95,w:2});S.puff(3.7,.4,15.2,46,{sp:11,up:6,s:.95,w:2});S.shards(0,.4,15.6,26,{sp:10,up:9,s:.6,w:4});S.gi.forEach(q=>{q.fr=1;q.vy=rnd(5,10);q.vx=(q.x>0?1:-1)*rnd(.5,3);q.vz=rnd(-1,2);q.wx=rnd(-5,5);q.wy=rnd(-5,5);q.wz=rnd(-5,5)})}
  const e=E(u),a=[mix(-1.2,.7,e),mix(2.1,2.5,e),mix(35.5,31.0,eo(u)),0,mix(6.5,6.7,e),14,60,mix(-.05,.015,e)],b=S.hand(a,.08,31);return i>=h&&i<h+12?S.shake(b,.7*(1-(i-h)/12)):b}});
/* everybody is there. The captain is a present now */
add('h1',{init(c){S.seed(211);c.cr=S.crush(1.85);const g=c.cr.g,R=[],w=1.0;/* ribbon around him, with a bow */
  const bx=new T.Box3().setFromObject(g),s=new T.Vector3(),q=new T.Vector3();bx.getSize(s);bx.getCenter(q);c.info=[s.x,s.y,s.z,q.x,q.y,q.z].map(v=>+v.toFixed(2));
  const L=[['blaze',34,-9.0,17.4,.75],['snowman',33,-5.4,21.4,.55],['santa',32,8.6,18.2,-.75],['frost',35,5.2,21.8,-.5]];c.cars=L.map(p=>{const m=S.car(p[0],p[1]);m.p=p;return m});c.f=S.car('santa');c.f.g.scale.setScalar(1.2);c.sn=[];for(let j=0;j<150;j++)c.sn.push([rnd(-14,14),rnd(0,18),rnd(8,30),rnd(1.6,3.2),rnd(0,6)]);const im=new T.InstancedMesh(new T.IcosahedronGeometry(.09,1),new T.MeshBasicMaterial({color:0xffffff}),150);im.frustumCulled=false;S.G.add(im);c.im=im;
  for(let j=0;j<26;j++)S.gift({k:j%6===1?5:j%5,x:(j%2?1:-1)*rnd(4.5,12),y:.62*1.15,z:rnd(11,16),s:1.15*rnd(.8,1.25),ry:rnd(0,6)})},
 go(i,u,c){const g=c.f0+i,j=S.say(g),t=i/30,O=new T.Object3D();c.sn.forEach((q,n)=>{let y=(q[1]-S.t*q[3])%18;if(y<0)y+=18;O.position.set(q[0]+Math.sin(S.t+q[4])*.5,y,q[2]);O.updateMatrix();c.im.setMatrixAt(n,O.matrix)});c.im.instanceMatrix.needsUpdate=true;
  c.cars.forEach((m,n)=>{const p=m.p,b=Math.abs(Math.sin(S.t*7.85+n*.6));m.at(p[2],b*.55,p[3],p[4]+.12*Math.sin(S.t*3.9+n),-.05*b,.03*Math.sin(S.t*7.8+n))});
  const a9=S.t*1.15+1.2;c.f.at(Math.sin(a9)*10,12.2+Math.sin(S.t*2)*.6,12+Math.cos(a9)*3.4,a9+PI/2,-.05,-.25);
  c.cr.pose({x:0,z:14.6,ry:.05*Math.sin(S.t*2),jaw:j,wide:.9,bounce:.6,nod:.06+.1*j,turn:.16*Math.sin(S.t*1.7),tilt:.05*Math.sin(S.t*2.3),a:.05,look:[Math.sin(S.t*2.4)*.8,.35],lid:mix(0,.38,E(k(i,28,40))),big:.15*(1-E(k(i,28,40))),brow:mix(-.6,.8,E(k(i,28,40))),brUp:.4*(1-E(k(i,28,40))),t:S.t*.8});
  const e=E(u);return S.hand([mix(-.5,.5,e),mix(3.2,4.4,e),mix(30.5,36.5,eo(u)),0,mix(5.8,5.4,e),14,mix(56,60,e),mix(.03,-.01,e)],.07,33)}});
})();
