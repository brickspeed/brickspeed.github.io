/* Brick Talk, the new start: BRICK TALK! … and MOOOORE! (picture f of the start = 3000 + f) */
(function(){
const S=window.__ST,T=THREE,PI=Math.PI,{E,mix,cl,k,eo,ei,nz}=S,SC=window.__SCN,TL=window.__TL,rnd=(a,b)=>S.rnd(a,b),dt=1/30;function add(n,o){o.f0=TL.sc[n][0];o.n=TL.sc[n][1];SC[n]=o}
S.voice(TL.vo);
function pile(n,x,z,w,d,s){for(let j=0;j<n;j++){const l=j<n*.6?0:j<n*.88?1:2;S.gift({k:j%6===4?5:j%5,x:x+rnd(-1,1)*w*(1-.22*l),z:z+rnd(-1,1)*d*(1-.2*l),y:(.6+1.15*l)*(s||1.2),s:(s||1.2)*rnd(.85,1.1),ry:rnd(0,6)})}}
/* he drops out of the sky, the ice jumps, he shouts */
add('i0',{init(c){S.seed(301);c.cr=S.crush(1.85);pile(18,-6.6,15.4,2.6,3.2,1.35);pile(18,9.0,15.2,2.6,3.2,1.35);S.gi.forEach(q=>{q.y0=q.y})},
 go(i,u,c){const g=c.f0+i,j=S.say(g),h=3,t=(i-h)/30,tk=E(k(i,10,14)),sq=i<h?-.16:.26*Math.exp(-t*8)*Math.cos(t*24);
  c.cr.g.scale.set(1.85*(1+sq*.5),1.85*(1-sq),1.85*(1+sq*.4));
  c.cr.pose({x:.9,y:i<h?11*(1-i/h):0,z:15.0+2.5*tk,ry:mix(.16,-.06,tk)+.02*Math.sin(S.t*3),jaw:Math.max(j,i<h?.5:0),wide:.95,bounce:.9,nod:mix(.10,-.10,tk),tilt:mix(-.13,.10,tk),a:.5,h:0,look:[0,mix(-.3,.05,tk)],lid:mix(.10,.0,tk),big:.14*tk+.10*j,brow:mix(.9,.35,tk),brUp:.55*tk*j,t:S.t*1.3});
  if(i===h){S.puff(-3.2,.4,17.2,46,{sp:12,up:6,s:.95,w:2});S.puff(5.0,.4,17.2,46,{sp:12,up:6,s:.95,w:2});S.shards(.9,.3,18.5,34,{sp:12,up:10,s:.7,w:4});S.gi.forEach(q=>{q.fr=1;q.vy=rnd(7,14);q.vx=(q.x>0?1:-1)*rnd(-.6,2.2);q.vz=rnd(-2,.8);q.wx=rnd(-6,6);q.wy=rnd(-6,6);q.wz=rnd(-6,6)})}
  const e=eo(u),a=[mix(-1.5,.9,e),mix(1.5,2.0,e),mix(37.0,34.6,e)-.6*tk,mix(.5,.95,e),mix(8.6,9.2,e),12,mix(64,60,e),mix(-.07,.03,e)],b=S.hand(a,.09,71);return i>=h&&i<h+9?S.shake(b,.75*(1-(i-h)/9)):S.shake(b,.05*j)}});
/* and MOOOORE: he comes with his mouth wide open and eats the camera */
add('i1',{init(c){S.seed(311);c.cr=S.crush(1.85);const dk=(p,w,h,d,x,y,z,col)=>{const m=new T.Mesh(new T.BoxGeometry(w,h,d),new T.MeshBasicMaterial({color:col}));m.position.set(x,y,z);p.add(m)};dk(c.cr.J,1.56,.05,1.06,0,.075,-.20,0x090103);dk(c.cr.J,.78,.13,.80,0,.15,-.27,0xa81c30);dk(c.cr.H,1.5,.10,.84,0,-1.19,-.50,0x090103);pile(14,-7.4,13.4,2.2,2.6,1.35);pile(14,9.8,13.2,2.2,2.6,1.35);c.L=[];for(let j=0;j<20;j++)c.L.push({q:S.gift({k:j%6===3?5:j%5,s:rnd(.9,1.35)}),x:rnd(-9,12),z:rnd(5.5,11),h:rnd(0,1),v:rnd(13,18),w:[rnd(-5,5),rnd(-5,5),rnd(-5,5)]})},
 go(i,u,c){const g=c.f0+i,j=S.say(g),o=E(k(i,0,7)),lu=ei(k(i,6,25));c.L.forEach(p=>{const q=p.q;q.x=p.x;q.y=((p.h*30-S.t*p.v)%30+30)%30;q.z=p.z;q.rx=p.w[0]*S.t;q.ry=p.w[1]*S.t;q.rz=p.w[2]*S.t});
  c.cr.pose({x:1.0,z:16.2+3.2*lu,ry:-.02+.03*Math.sin(S.t*21)*o,jaw:Math.max(j*.6,o*(.72+.28*k(i,8,20))),wide:1.02,gape:.40*o,bounce:.4,nod:mix(.04,.30,o)+.12*lu,tilt:.05*Math.sin(S.t*17)*o,a:.5+.4*o,h:0,look:[0,.1],lid:0,big:.14*o+.2*lu,brow:mix(.4,1,lu),brUp:.5*o*(1-lu),t:S.t*1.6});
  const a=[mix(.4,1.0,o),mix(2.0,2.4,lu),mix(33.6,31.0,lu),1.0,mix(6.8,4.4,lu),12,mix(57,64,lu),.03*Math.sin(S.t*3)];return S.shake(S.hand(a,.08,72),.06+.13*lu)}});
})();
