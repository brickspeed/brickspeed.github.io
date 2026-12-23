/* the stage of Brick Talk: actors, presents, snow, ice, a camera in somebody's hand. Needs __HF and a started round of Present Heist */
window.__ST=(function(){
const F=__HF,T=THREE,HB=window.BSHb,S={},PI=Math.PI;
const E=S.E=x=>x<=0?0:x>=1?1:x*x*(3-2*x),mix=S.mix=(a,b,k)=>a+(b-a)*k,cl=S.cl=(v,a,b)=>Math.max(a,Math.min(b,v)),k01=S.k=(x,a,b)=>cl((x-a)/(b-a),0,1),eo=S.eo=x=>1-Math.pow(1-cl(x,0,1),3),ei=S.ei=x=>Math.pow(cl(x,0,1),3);
let sd=5;const rnd=S.rnd=(a,b)=>{sd=(sd*16807+11)%2147483647;const q=sd/2147483647;return a==null?q:a+(b-a)*q};S.seed=s=>{sd=s};
const nz=S.nz=(t,s)=>(Math.sin(t*1.7+s*3.1)+Math.sin(t*2.9+s*7.7)*.6+Math.sin(t*5.3+s*1.3)*.3)/1.9;
/* the mouth: loudness of his voice, one number per picture of the film */
const V={};S.voice=(L)=>{Object.assign(V,L)};S.say=g=>{let m=0;for(const k in V){const q=V[k],i=g-q[0];if(i>=0&&i<q[1].length-1){const a=Math.floor(i),f=i-a;m=Math.max(m,(+q[1][a]*(1-f)+ +q[1][a+1]*f)/9)}}return m};
S.open=function(sc){S.sc=sc||window.__bsScene();S.G=new T.Group();S.G.userData.noToon=1;S.sc.add(S.G);S.t=0;S.items=[];mkfx()};
S.clean=function(){S.sc.remove(S.G);S.G=new T.Group();S.G.userData.noToon=1;S.sc.add(S.G);S.items=[];S.pa=[];S.ic=[];S.gi=[];S.tr=[];mkfx()};
S.hide=function(){F.cars().forEach(c=>{if(c.model)c.model.visible=false;if(c.tag)c.tag.visible=false;if(c.model0)c.model0.visible=false});const m=F.D().race().m2;if(m&&m.g)m.g.visible=false;S.sc.children.forEach(o=>{if(o.isSprite&&!o.userData.mine)o.visible=false})};
S.world=function(dt){const r=F.D().race();r.phase='count';r.t=.2;F.step(1,dt,null);S.hide()};
/* ---- small round snow, ice pieces, presents: all with simple physics */
function mkfx(){S.pa=[];S.ic=[];S.gi=[];S.tr=[];const m1=new T.MeshBasicMaterial({color:0xffffff}),g1=new T.IcosahedronGeometry(1,1);S.pm=new T.InstancedMesh(g1,m1,420);S.pm.count=0;S.pm.frustumCulled=false;S.G.add(S.pm);
 const g2=new T.ConeGeometry(.6,1.5,4),m2=new T.MeshStandardMaterial({color:0xbfe9ff,roughness:.12,metalness:.05,emissive:0x2a7fc0,emissiveIntensity:.28,flatShading:true});S.im=new T.InstancedMesh(g2,m2,260);S.im.count=0;S.im.frustumCulled=false;S.im.castShadow=true;S.G.add(S.im);
 S.gm=[];for(let k=0;k<6;k++){const im=new T.InstancedMesh(HB.gift(k),new T.MeshStandardMaterial({vertexColors:true,roughness:.32,metalness:.05,emissive:k===5?0xffa000:0,emissiveIntensity:k===5?.35:0}),70);im.count=0;im.frustumCulled=false;im.castShadow=true;S.G.add(im);S.gm.push(im)}}
S.puff=function(x,y,z,n,o){o=o||{};for(let i=0;i<n;i++){const a=rnd(0,6.283),u=rnd(.2,1),sp=(o.sp||5)*u;S.pa.push({x:x+rnd(-1,1)*(o.w||.6),y:y+rnd(0,.4),z:z+rnd(-1,1)*(o.w||.6),vx:Math.cos(a)*sp+(o.vx||0),vy:rnd(.3,1)*(o.up==null?4:o.up),vz:Math.sin(a)*sp+(o.vz||0),t:0,l:rnd(.5,1)*(o.l||.8),s:rnd(.5,1)*(o.s||.45),g:o.g==null?7:o.g})}};
S.shards=function(x,y,z,n,o){o=o||{};for(let i=0;i<n;i++){const a=rnd(0,6.283),sp=(o.sp||12)*rnd(.25,1);S.ic.push({x:x+rnd(-1,1)*(o.w||1),y:y+rnd(-.5,1)*(o.h||1),z:z+rnd(-1,1)*(o.d||.4),vx:Math.cos(a)*sp+(o.vx||0),vy:rnd(.2,1)*(o.up==null?9:o.up),vz:Math.sin(a)*sp*.6+(o.vz||0),r:[rnd(0,6),rnd(0,6),rnd(0,6)],w:[rnd(-9,9),rnd(-9,9),rnd(-9,9)],s:rnd(.25,1)*(o.s||.8),t:0,l:o.l||9})}};
S.gift=function(o){const q=Object.assign({k:Math.floor(rnd(0,5)),x:0,y:0,z:0,vx:0,vy:0,vz:0,s:.95,rx:0,ry:rnd(0,6),rz:0,wx:0,wy:0,wz:0,fr:0},o);S.gi.push(q);return q};
S.boom=function(x,y,z,n,o){o=o||{};for(let i=0;i<n;i++){const a=(o.a==null?rnd(0,6.283):o.a+rnd(-1,1)*(o.da||.8)),sp=(o.sp||9)*rnd(.35,1);S.gift({k:o.gold&&i%o.gold===0?5:i%5,x:x+rnd(-1,1)*(o.w||1),y:y+rnd(0,1)*(o.h||1.5),z:z+rnd(-1,1)*(o.w||1),vx:Math.sin(a)*sp,vz:Math.cos(a)*sp,vy:rnd(.5,1)*(o.up||12),wx:rnd(-7,7),wy:rnd(-7,7),wz:rnd(-7,7),s:rnd(.7,1.05)*(o.s||1),fr:1})}};
const O=new T.Object3D();
S.fx=function(dt){let n=0;S.pa=S.pa.filter(p=>p.t<p.l);S.pa.forEach(p=>{p.t+=dt;p.vy-=p.g*dt;p.vx*=1-1.8*dt;p.vz*=1-1.8*dt;p.x+=p.vx*dt;p.y=Math.max(.05,p.y+p.vy*dt);p.z+=p.vz*dt;if(n<420){const u=p.t/p.l;O.position.set(p.x,p.y,p.z);O.rotation.set(0,0,0);O.scale.setScalar(p.s*(u<.2?.5+u*2.5:Math.pow(1-(u-.2)/.8,.7))+1e-3);O.updateMatrix();S.pm.setMatrixAt(n++,O.matrix)}});S.pm.count=n;S.pm.instanceMatrix.needsUpdate=true;
 n=0;S.ic=S.ic.filter(p=>p.t<p.l);S.ic.forEach(p=>{p.t+=dt;p.vy-=24*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;if(p.y<.2&&p.vy<0&&!p.nf){p.y=.2;p.vy*=-.35;p.vx*=.7;p.vz*=.7;p.w=p.w.map(q=>q*.6)}for(let i=0;i<3;i++)p.r[i]+=p.w[i]*dt;if(n<260){O.position.set(p.x,p.y,p.z);O.rotation.set(p.r[0],p.r[1],p.r[2]);O.scale.setScalar(p.s);O.updateMatrix();S.im.setMatrixAt(n++,O.matrix)}});S.im.count=n;S.im.instanceMatrix.needsUpdate=true;
 const c=[0,0,0,0,0,0];S.gi.forEach(p=>{if(p.fr){p.vy-=22*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;p.rx+=p.wx*dt;p.ry+=p.wy*dt;p.rz+=p.wz*dt;const fl=(p.fl||0)+.55*p.s;if(p.y<fl&&p.vy<0){p.y=fl;p.vy=Math.abs(p.vy)>2?-p.vy*.42:0;p.vx*=.72;p.vz*=.72;p.wx*=.5;p.wz*=.5;p.wy*=.6}}if(p.hid)return;const m=S.gm[p.k];if(c[p.k]>=70)return;O.position.set(p.x,p.y,p.z);O.rotation.set(p.rx,p.ry,p.rz,'YXZ');O.scale.setScalar(p.s);/* the box stands on its bottom: turn it around its middle */O.translateY(-.6*p.s);O.updateMatrix();m.setMatrixAt(c[p.k]++,O.matrix)});S.gm.forEach((m,k)=>{m.count=c[k];m.instanceMatrix.needsUpdate=true})};
/* ---- Captain Crush */
S.crush=function(sc){const g=new T.Group(),b=BSBoss.make(0,4),A={g:g,b:b};b.rotation.y=PI;g.add(b);g.scale.setScalar(sc||1.85);g.rotation.order='YXZ';S.G.add(g);const U=b.userData;
 A.H=b.children.filter(o=>o.type==='Group'&&Math.abs(o.position.y-2.75)<.02&&Math.abs(o.position.z+2.35)<.02)[0];A.J=A.H.children.filter(o=>o.type==='Group'&&Math.abs(o.position.y+.98)<.02)[0];A.eye=A.H.children.filter(o=>o.isMesh&&o.material===U.glow);
 A.br=[-1,1].map(s=>{const q=new T.Group(),ge=HB.fuse?null:null,m=new T.Mesh(window.BSBox3.join([[window.BSBox3.rb(1.18,.34,.56,.14,2),0xf2e6cc,{}]]),U.body),l=new T.Mesh(m.geometry,U.line);q.add(m);q.add(l);q.position.set(s*.64,1.03,-1.4);A.H.add(q);return q});
 g.traverse(o=>{if(o.isMesh)o.castShadow=true});A.wr=0;
 A.pose=function(o){const y=o.y||0,j=o.jaw||0,bo=(o.bounce==null?1:o.bounce)*j;g.position.set(o.x||0,y+bo*.10*g.scale.x,o.z||0);g.rotation.set(o.rx||0,o.ry||0,o.rz||0);U.anim(o.t==null?S.t:o.t,{a:o.a||0,h:o.h||0,sh:0});A.J.rotation.x=.03+j*(o.wide||.66)+(o.gape||0);A.H.rotation.set((o.nod||0)+j*.10,(o.turn||0)*-1,(o.tilt||0)+.03*Math.sin(S.t*2.1));
  const lk=o.look||[0,0],ld=cl(o.lid||0,0,.97);A.eye.forEach(e=>{e.scale.set(1+(o.big||0),(1-ld)*(1+(o.big||0)),1);const s=e.geometry.boundingSphere||(e.geometry.computeBoundingSphere(),e.geometry.boundingSphere),c=s.center;e.position.set(-lk[0]*.17-c.x*(e.scale.x-1),lk[1]*.15-c.y*(e.scale.y-1),0)});
  A.br.forEach((q,i)=>{const s=i?1:-1;q.rotation.z=s*(o.brow||0)*.5;q.position.y=1.05-(o.brow||0)*.07+(o.brUp||0)*.22-ld*.1;q.position.x=s*(.64-(o.brow>0?o.brow*.04:0))});
  if(o.roll)b.wheels.forEach(w=>{w.children[1].rotation.x-=o.roll/1.15})};return A};
/* ---- cars. a = where it looks (0 = towards +z) */
S.car=function(id,sk){let ch=BSChars.filter(c=>c.id===id)[0];if(sk!=null)ch=BSSkinOf(ch,sk);const m=window.BSMakeCar(ch),g=new T.Group(),C={g:g,m:m,st:[]};m.rotation.y=PI;g.add(m);g.rotation.order='YXZ';g.traverse(o=>{if(o.isMesh)o.castShadow=true});S.G.add(g);
 C.at=function(x,y,z,a,rx,rz){g.position.set(x,y,z);g.rotation.set(rx||0,a||0,rz||0)};C.roll=function(d){(m.wheels||[]).forEach(w=>{try{w.children[1].rotation.x-=d/.55}catch(e){}})};
 C.steer=function(a){(m.wheels||[]).forEach((w,i)=>{if(i<2)w.rotation.y=a})};
 /* a tower of presents on the roof */
 C.tower=function(ks,y0,s){C.st=ks.map((k,i)=>S.gift({k:k,s:(s||.8)*(1-.02*i)}));C.ty=y0||1.35;C.ts=s||.8};
 C.tow=function(t,w){let y=C.ty,x=0,z=-.2;C.st.forEach((q,i)=>{if(q.fr)return;const h=1.2*q.s;const v=new T.Vector3(x+Math.sin(t*3.1+i*.5)*(w||.05)*i,y+h*.5,z+Math.cos(t*2.3+i*.4)*(w||.05)*i*.6);g.updateMatrixWorld();v.applyMatrix4(g.matrixWorld);q.x=v.x;q.y=v.y;q.z=v.z;q.ry=g.rotation.y+i*.45;q.rx=g.rotation.x;q.rz=g.rotation.z+Math.sin(t*3.1+i*.5)*.03*i;y+=h*.97})};return C};
/* ---- Frostbite's ice, a sign for the show */
S.trail=function(w){const q=new window.BSFrostTrail(S.sc,{w:w||2.35,life:99});S.tr.push(q);return q};
S.sign=function(w,h,fn){const c=document.createElement('canvas');c.width=1024;c.height=Math.round(1024*h/w);const x=c.getContext('2d');fn(x,c.width,c.height);const t=new T.CanvasTexture(c);t.encoding=T.sRGBEncoding;t.anisotropy=8;const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:t,transparent:true,toneMapped:false}));return m};
S.hand=function(c,k,s){const t=S.t;return [c[0]+nz(t*1.1,1+(s||0))*k,c[1]+nz(t*1.2,2+(s||0))*k*.8,c[2]+nz(t,3+(s||0))*k*.6,c[3]+nz(t*1.3,4+(s||0))*k*.8,c[4]+nz(t*1.15,5+(s||0))*k*.8,c[5],c[6]||50,(c[7]||0)+nz(t*.9,6+(s||0))*k*.02]};
S.shake=function(c,k){return [c[0]+rnd(-1,1)*k,c[1]+rnd(-1,1)*k,c[2],c[3]+rnd(-1,1)*k*.7,c[4]+rnd(-1,1)*k*.7,c[5],c[6],(c[7]||0)+rnd(-1,1)*k*.05]};
return S})();
