# the shots of the reel. go: how to get there (js), n: frames, dt: seconds of game time per frame, cam: js (S,b,C,t,N,D), t runs 0..1
# helpers for the cameras: F = down the ramp, U = up from the ramp, R = right. at(o,f,u,r) = a point seen from o
H="""const V=(x,y,z)=>new THREE.Vector3(x,y,z),sf=D.surf(S.p.x,S.p.z),U=sf?V(sf.nx,sf.ny,sf.nz):V(0,1,0);const F=V(0,0,-1).addScaledVector(U,U.z).normalize(),R=V().crossVectors(F,U).normalize(),P=S.p.clone().addScaledVector(U,.8),B=b?V(b.p[0],b.p[1],b.p[2]):null,at=(o,f,u,r)=>o.clone().addScaledVector(F,f).addScaledVector(U,u).addScaledVector(R,r),mix=(a,b)=>a+(b-a)*t,E=t=>t*t*(3-2*t);C.up.set(0,1,0);if(N&&N.R.B0&&!N.R.B0.gone)N.R.B0.g.visible=true;const sh=k=>{C.position.x+=(Math.random()-.5)*k;C.position.y+=(Math.random()-.5)*k};
"""
CLR="K.bj().L.forEach(e=>{e.on=0;e.dn=0;e.g.visible=e.m.visible=false});"
Q="const q=K.NT().R.B0.B.bs,b=K.NT().R.B0.B;"
def hold(ph,extra=''): return Q+CLR+"q.ph='%s';q.pt=9;q.ct=9;q.inv=9;q.hit=0;S.safe=0;S.life=4;S.cd=0;"%ph+extra
# put him exactly there: dz metres in front of you, side metres next to you
MU="const s0=D.SEC()[S.k],j0=Math.max(0,Math.min(s0.len,Math.round(s0.z0-S.p.z))),mu=S.p.x-(s0.cx[j0]+s0.dx);"
def put(dz,side='0'): return MU+"b.rt=K.refAt(S.p.z-(%s));b.u=mu+(%s);b.vu=0;b.tu=b.u;"%(dz,side)
SHOTS={
 # the pirate comes at you
 'a01':dict(boss=5,seed=3,pre=16,go="__goto(7.55);"+hold('run'),each=hold('charge',put("22-14.5*(1-Math.pow(1-t,2.2))",".9-.9*t")),n=48,dt=1/36,
   cam=H+"C.position.copy(at(P,-6.4,1.9+.5*t,1.5));C.lookAt(at(P.clone().lerp(B,.62),0,1.5+t*1.3,0));C.fov=66;sh(.05+.16*t)"),
 # he talks
 'a02':dict(boss=5,seed=3,pre=16,go="__goto(7.55);"+hold('run'),each=hold('run',put("20","1.2")+"q.sh=.5+.5*Math.sin(S.t*26);q.a=.3;"),n=54,dt=1/40,
   cam=H+"C.position.copy(at(B,-17+t*1.9,1.1+.5*t,-3.4+t*1.6));C.lookAt(at(B,-5,4.1,0));C.fov=52;sh(.08)"),
 # out of the sky, through the rings
 'a03':dict(boss=5,seed=3,go="__goto(-6.0)",n=36,dt=1/30,cam="C.fov=80;"),
 'a04':dict(boss=5,seed=3,go="__goto(-3.2)",n=24,dt=1/30,cam="C.fov=80;C.rotateZ(.22-.3*t);"),
 'a05':dict(boss=5,seed=3,go="__goto(-1.05)",n=48,dt=1/30,cam="C.fov=74;"),
 # he throws
 'a06':dict(boss=5,seed=3,go="__goto(7.98);__P.force=0;",each="S.safe=1;S.life=4;",n=36,dt=1/30,cam=H+"C.position.copy(at(P,-8.6,4.8,1.6));C.lookAt(at(P,8,.4,-1.9));C.fov=74;sh(.1)"),
 # land on four wheels, shoot
 'a07':dict(boss=5,seed=3,go="__goto(5.78)",n=36,dt=1/46,cam="const s=D.SEC()[1],j=19;C.up.set(0,1,0);C.position.set(s.cx[j]+s.dx-2.6-t*.8,s.y[j]+.9+t*.5,s.z0-j);C.lookAt(S.p.x,S.p.y+.9,S.p.z);C.fov=54-t*4;"),
 'a08':dict(boss=5,seed=3,go="__goto(6.5)",n=18,dt=1/31,cam=H+"C.position.copy(at(P,-6.8,2.9,1.7));C.lookAt(at(P.clone().lerp(B,.6),0,2,0));C.fov=mix(66,52);"),
 # stars, ram
 'a09':dict(boss=5,seed=3,pre=16,go="__goto(7.6);"+hold('tired'),each=hold('tired',put("15","1")),n=30,dt=1/36,
   cam=H+"C.position.copy(at(B,-17.5,4.6,-4.6+t*3.4));C.lookAt(at(B,-2.6,4.7,-.7+.4*t));C.fov=57;"),
 'a10':dict(boss=5,seed=3,pre=16,go="__goto(7.6);"+hold('tired')+"window.__hp=q.hp;__P.force=0;__P.force=0;",each=Q+CLR+"S.life=4;S.safe=0;if(q.hp===__hp){q.ph='tired';q.pt=9;q.hit=0;if(t<.72){q.inv=9;"+put("15-13*t","0")+"}else q.inv=0;}",n=18,dt=1/34,
   cam=H+"C.position.copy(at(P,-6.4,3.3,4-2.2*t));C.lookAt(at(P.clone().lerp(B,.6),0,1.9,0));C.fov=66;sh(.25*t)"),
 # red
 'a11':dict(boss=5,seed=3,pre=16,go="__goto(7.55);"+hold('charge'),each=hold('charge',put("20","0")+"q.a=1;"),n=27,dt=1/40,
   cam=H+"C.position.copy(at(B,-15.6+t*2.2,2.6,.6-t*.6));C.lookAt(at(B,-5,4.2,0));C.fov=mix(50,43);sh(.12)"),
 'a12':dict(boss=5,seed=3,pre=34,go="__goto(7.55);"+hold('charge'),each=hold('charge',put("-9.4+1.6*Math.sin(t*5)","1.1-2*t")+"q.yaw=0;q.a=1;"),n=48,dt=1/34,
   cam=H+"C.position.copy(at(P,8.4,1.6,-1.9+t*1.6));C.lookAt(at(P,-5,2.6,0));C.fov=66;sh(.18)"),
}
for i,(B,nm,f,u,h) in enumerate([(10,'KING STING',17,2.4,4.6),(15,'FROSTBITE',17,2,4.2),(20,'MEGA BASS',14,1.6,4.6),(25,'MAGMA MAX',14,1.8,3.9),(30,'ZORG 9',13.5,1.6,4.2),(39,'BLACK HOLE',14.5,1.8,4.6)]):
    SHOTS['m%d'%i]=dict(boss=B,pre=16,seed=4+i,go="__goto(7.55);"+hold('run'),each=hold('run',put("19","0")+"q.sh=.5+.5*Math.sin(S.t*22);"),n=24 if B==39 else 14,dt=1/34,
      cam=H+"C.position.copy(at(B,-%g+t*2,%g,%g));C.lookAt(at(B,-3.5,%g,0));C.fov=54;sh(.08)"%(f,u,3 if i%2 else -3,h))

# he falls to pieces
SHOTS['c1']=dict(boss=5,seed=3,pre=10,go="__goto(7.6);"+hold('tired')+"window.__hp=q.hp;__P.force=0;__P.force=0;__P.force=0;",each=Q+"if(!S.ko){"+CLR+"S.life=4;S.safe=0;q.hp=1;q.hit=0;q.ph='tired';q.pt=9;if(t<.09){q.inv=9;"+put("9.5","0")+"}else{q.inv=0;"+put("7-40*(t-.09)","0")+"}}",n=46,dt=1/50,
  cam=H+"C.position.copy(at(P,-7.6-2*t,3.0+1.6*t,2.4-2*t));C.lookAt(at(P,7-7*Math.min(1,t*1.6),2.6-1.2*t,0));C.fov=70;sh(S.ko&&S.ko<.3?.5:.04)")
# from the bumper
SHOTS['c3']=dict(boss=5,seed=3,pre=16,go="__goto(7.55);"+hold('charge')+"__P.force=0;",each=hold('charge',put("25-9.5*t*t",".4-.4*t")+"q.a=1;q.sh=.5+.5*Math.sin(S.t*20);"),n=32,dt=1/38,
  cam=H+"C.position.copy(at(P,1.2,1.1,.6));C.lookAt(at(B,-4,3.6,0));C.fov=mix(50,46);sh(.05+.12*t)")
# the prize
SHOTS['w_rally']=dict(level=20,char='rally',pre=2,go="__goto(2.3)",each="S.safe=0;S.life=4;",n=14,dt=1/40,
  cam=H+"C.position.copy(at(P,11.4-1.4*t,1.7+.6*t,4.4-t*2.2));C.lookAt(at(P,0,.35,0));C.fov=45;sh(.05)")
for k,(lv,ramp,cam) in dict(candy=(20,1,0),neon=(6,1,1),jungle=(10,1,0),moon=(12,1,1)).items():
    SHOTS['w_'+k]=dict(level=lv,go="for(let i=0;i<3000;i++){const S=D.S();S.life=4;if(S.k>=%d&&!S.gr&&S.at>.22)break;__go2(1,1/60)}"%ramp,each="S.safe=0;S.life=4;",n=20,dt=1/38,
     cam="C.up.set(0,1,0);C.position.set(S.p.x%s,S.p.y+2.2,S.p.z+7.4);C.lookAt(S.p.x,S.p.y-1.4,S.p.z-9);C.fov=78;"%("-2.6+t*1.4" if cam else "+2.6-t*1.4"))
