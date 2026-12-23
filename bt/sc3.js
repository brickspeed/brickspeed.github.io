/* Brick Talk: the drop through Frozen Harbour. t0 = where the real game stands, step = the real game runs on, go = camera */
(function(){
const S=window.__ST,T=THREE,HB=window.BSHb,PI=Math.PI,D=BSDrop.dbg,{E,mix,cl,k,eo,ei,nz}=S,SC=window.__SCN=window.__SCN||{},TL=window.__TL,rnd=(a,b)=>S.rnd(a,b);S.voice(TL.vo);function add(n,o){o.f0=TL.sc[n][0];o.n=TL.sc[n][1];SC[n]=o}
const KC=5.75,DY=22,DZ=74;
/* the real captain of the level, for my own one to take his place */
S.cap=function(on){if(!S.c9)S.c9=D.sc().children.filter(o=>o.type==='Group'&&Math.abs(o.position.z-74)<1&&o.children.length>14&&Math.abs(o.scale.x-KC)<.05)[0];if(S.c9)S.c9.visible=!!on};
S.me9=function(on){D.sc().traverse;const h=S.h9||(S.h9=D.sc().children.filter(o=>{const p=D.S().p;return o.type==='Group'&&o.children.length&&o.position.distanceTo(p)<.6})[0]);if(h)h.visible=!!on;return h};
/* d1 · Me harbour. The ramps, the ship, the car that comes down */
add('d1',{when:()=>D.S().k===7&&D.S().gr&&D.S().p.z<262,dt:1/30,real:1,init(c){},go(i,u,c){const e=E(u),a=mix(.62,.40,e),r=mix(300,196,e);S.cap(1);return S.hand([Math.sin(a)*r+mix(0,4,e),mix(214,96,e),74+Math.cos(a)*r,mix(2,0,e),mix(74,48,e),mix(96,78,e),mix(60,56,e),mix(-.10,.02,e)],.5,41)}});
/* d2 · Me CANNONS! */
add('d2',{when:()=>D.S().fin1&&D.S().p.y<139,dt:1/32,real:1,init(c){},go(i,u,c){const e=E(u);S.cap(1);const a=S.hand([mix(-26,-14,e),mix(7,11,e),mix(172,160,e),mix(4,-2,e),mix(26,31,e),88,mix(56,50,e),mix(-.08,.03,e)],.35,42);return S.shake(a,.5*Math.abs(Math.sin(i*.35)))}});
/* d3 · And NOBODY jumps over me sh- */
add('d3',{t:30,dt:1/30,init(c){S.seed(303);c.cr=S.crush(KC);c.sh=new T.Mesh(new T.CircleGeometry(1,28),new T.MeshBasicMaterial({color:0x0a1030,transparent:true,opacity:0,depthWrite:false}))},
 go(i,u,c){S.cap(0);const g=c.f0+i,j=S.say(g),up=E(k(i,34,46)),br=E(k(i,4,16));
  c.cr.pose({x:0,y:DY,z:DZ,ry:mix(.16,-.04,br)+.04*Math.sin(S.t*3),jaw:j,wide:.78,bounce:1.3,nod:mix(.05*j,.42,up)-.10*Math.sin(cl((i-14)/12,0,1)*PI),turn:mix(-.18,.02,br),tilt:mix(.12,-.03,br)+.05*Math.sin(S.t*7)*j,a:.2,look:[mix(-.2,0,up),mix(.0,1,up)],lid:mix(.44,0,up),big:.22*up,brow:mix(.55,-1,up),brUp:1.1*up,t:S.t});
  const e=E(u);return S.hand([mix(-9,-2.5,e),DY+mix(9.5,7.0,e),DZ+mix(70,63,e),mix(0,.5,e),DY+mix(14.0,15.8,e),DZ,mix(52,50,e),mix(-.03,.03,e)],.28,43)}});
/* d4 · bonk */
add('d4',{t:30,dt:1/30,init(c){S.seed(404);c.cr=S.crush(KC);c.bl=S.car('blaze');c.bl.g.scale.setScalar(3.1);c.T=0;const st=new T.Shape();for(let q=0;q<10;q++){const r=q%2?.45:1,a=q/10*PI*2+PI/2;st[q?'lineTo':'moveTo'](Math.cos(a)*r,Math.sin(a)*r)}const ge=new T.ExtrudeGeometry(st,{depth:.3,bevelEnabled:false}),m=new T.MeshBasicMaterial({color:0xffd23c,toneMapped:false});c.st=[];for(let q=0;q<9;q++){const s=new T.Mesh(ge,m);s.visible=false;S.G.add(s);c.st.push({m:s,a:q/9*6.283,v:rnd(16,30)})}},
 go(i,u,c){S.cap(0);const h=6,HY=DY+25.5;const sl=i<h?1:i<h+8?.38:1;c.T+=i<h?0:sl/30;const t=c.T,sq=i<h?0:Math.exp(-t*3.4)*Math.cos(t*15);
  if(i===h){S.puff(0,HY-1,DZ+2,40,{sp:26,up:16,s:2.4,w:4,g:16});S.shards(0,HY,DZ,18,{sp:24,up:22,s:1.6})}
  c.cr.pose({x:0,y:DY,z:DZ,ry:-.10+.3*Math.sin(t*4)*Math.min(1,t*3),jaw:i<h?.35:1,wide:.95,bounce:0,nod:i<h?.40:.12*sq,turn:0,tilt:.22*Math.sin(t*9)*Math.min(1,t*5),a:.1,look:i<h?[0,1]:[.9*Math.sin(t*13),.9*Math.cos(t*13)],lid:0,big:.35,brow:-1,brUp:1.2,t:S.t});c.cr.g.scale.set(KC*(1+.26*sq),KC*(1-.40*sq),KC*(1+.26*sq));
  const a=i/h,fy=50*t-23*t*t;c.bl.at(i<h?-13*(1-a):5*t,i<h?HY+13*(1-a)+6*Math.sin(a*PI):HY-6*Math.max(0,sq)*(t<.12?1:0)+fy,i<h?DZ+27*(1-a)+3:DZ+3-21*t,PI,i<h?.85:-5.6*t+.3,i<h?0:.4*Math.sin(t*4));c.bl.roll(1.4);
  c.st.forEach(q=>{q.m.visible=i>=h&&t<1.0;const r=5+q.v*t*(1-.35*t);q.m.position.set(Math.cos(q.a)*r,HY+1+Math.sin(q.a)*r*.8,DZ+8);q.m.rotation.set(0,0,q.a+t*7);q.m.scale.setScalar(2.1*(1-k(t,.55,1)))});
  const f=E(k(i,h+6,40)),b=S.hand([mix(13,8,f),HY+mix(-13,-6,f),DZ+mix(70,66,f),mix(.5,0,f),HY+mix(-5,9,f),DZ+mix(0,-20,f),mix(56,60,f),mix(.05,-.04,f)],.3,44);return i>=h&&i<h+12?S.shake(b,3.0*(1-(i-h)/12)):b}});
/* d5 · the star */
add('d5',{when:()=>D.S().fin1&&D.S().p.y<24,dt:1/17,real:1,init(c){const q=D.S();q.p.x=.2;q.p.z=1.2;q.v.x=0;q.v.z=-1;q.az=0},go(i,u,c){const e=E(u);return S.hand([mix(-7.5,-5.0,e),mix(8.6,9.4,e),mix(22,20.5,e),0,mix(8.6,11.4,eo(u)),0,mix(62,57,e),mix(.07,-.02,e)],.10,45)}});
/* d6 · Oh, come ON. */
add('d6',{t:30,dt:1/30,init(c){S.seed(606);c.cr=S.crush(KC);const st=new T.Shape();for(let q=0;q<10;q++){const r=q%2?.45:1,a=q/10*PI*2+PI/2;st[q?'lineTo':'moveTo'](Math.cos(a)*r,Math.sin(a)*r)}const ge=new T.ExtrudeGeometry(st,{depth:.3,bevelEnabled:false}),m=new T.MeshBasicMaterial({color:0xffd23c,toneMapped:false});c.st=[0,1,2,3,4].map(q=>{const s=new T.Mesh(ge,m);s.scale.setScalar(1.25);S.G.add(s);return s});c.p=S.gift({k:0,s:4.2,x:1.2,y:DY+62,z:DZ+1.5,ry:.4});for(let j=0;j<16;j++)S.gift({k:j%5,x:(j%2?1:-1)*rnd(10,24),y:DY+2.2,z:DZ+rnd(6,18),s:rnd(3,4.4),ry:rnd(0,6)})},
 go(i,u,c){S.cap(0);const g=c.f0+i,j=S.say(g),h=39,sq=i<h?0:Math.exp(-(i-h)/30*5)*Math.cos((i-h)/30*19),ro=E(k(i,2,12));
  c.cr.pose({x:0,y:DY,z:DZ,ry:.05*Math.sin(S.t*1.4),jaw:j,wide:.6,bounce:.5,nod:.10-.04*j+.12*sq,turn:mix(.12,-.02,ro),tilt:mix(-.16,.08,ro)+.04*Math.sin(S.t*2),a:.05,look:i>h-9?[0,.95]:[mix(.5,0,ro),mix(-.2,0,ro)],lid:i>h-9?.1:.52,big:0,brow:mix(-.2,.35,ro),brUp:i>h-9?.8:0,t:S.t*.6});c.cr.g.scale.set(KC*(1.07+.12*sq),KC*(.90-.2*sq),KC*(1.07+.12*sq));
  c.st.forEach((s,n)=>{const a=S.t*3.6+n*1.2566;s.position.set(Math.cos(a)*9.5,DY+27+Math.sin(a*2)*.9,DZ+Math.sin(a)*7);s.rotation.y=S.t*4+n;s.visible=i<h});
  const p=c.p,t=(i-h)/30;if(i<h){p.y=DY+25+Math.pow(k(h-i,0,12),1)*34;p.hid=i<h-12}else{p.y=DY+24.5-3*Math.max(0,sq)+Math.abs(Math.sin(t*9))*2.2*Math.exp(-t*4);p.x=1.2+t*4;p.rz=-t*1.2}
  if(i===h)S.puff(1,DY+24,DZ+3,20,{sp:16,up:9,s:1.5,w:3,g:14});
  const e=E(u);return S.hand([mix(4.5,1.5,e),DY+mix(10,9,e),DZ+mix(69,62,e),0,DY+mix(15.2,15.8,e),DZ,mix(52,49,e),mix(.03,0,e)],.25,46)}});
})();
