/* Daily Drop Reel: three tries against Santa's ghost. The real game, driven by an autopilot */
(function(){
var D=BSDrop.dbg,K=BSDrop.dbgK,s9=77;Math.random=function(){s9=(s9*16807)%2147483647;return s9/2147483647};
window.requestAnimationFrame=function(){return 0};window.BSHold=0;
var cur=-1,F0=0,LS=null,O={};
function pilot(sw){var S=D.S(),Q=D.SEC(),tx=null,i,s,q,j;S.life=4;S.safe=1;for(i=0;i<Q.length;i++){s=Q[i];q=s.z0-S.p.z;if(q<=s.len){j=Math.max(0,Math.min(s.len,Math.round(q)));tx=s.cx[j]+s.dx+(sw||0)*Math.min(4,s.wf*.6);break}}if(tx==null)tx=0;S.p.x+=(tx-S.p.x)*(S.gr?.05:.04);S.ap=S.ar=0}
function near(off){var S=D.S(),T=K.ref().T,u=K.refAt(S.p.z)+(S.gr||S.p.z<0?0:.0);BSDrop.gh().forEach(function(G,i){var o=off(i,G);G.t=o==null?1e6:Math.max(.02,S.t)*T/Math.max(.1,u+o)})}
/* off: seconds ahead of you, by ghost: 0 santa 1 reindeer 2 elf 3.. the others */
var B=[[.9,.45,-.5,1.35,1.7,.2,-.9],[.42,.15,-.35,.75,1.05,-.6,1.3],[.22,-.25,-.55,.5,.72,-.8,-1.1],[.42,-.12,-.42,.63,.98,-.72,1.28]];
var SC=[
 {k:2,pre:50,n:104,run:function(u,f){var S=D.S();if(!O.j&&S.k===2&&!S.gr&&S.at>.1&&u>.4)O.j=u;if(O.j){S.safe=1;if(!S.end&&!S.dead){S.v.x+=.95;S.ar=-.5}}else pilot(Math.sin(u*2)*.5);near(function(i){return B[0][i%7]+u*.03})}},
 {k:7,pre:92,n:240,run:function(u,f){pilot(Math.sin(u*2.4)*.35);near(function(i){return B[1][i%7]-(i===0?Math.min(.2,u*.06):0)})}},
 {k:6,pre:132,n:330,run:function(u,f){pilot(Math.sin(u*2.2)*.4);near(function(i){return i===0?(u<6?.2-Math.min(.3,u*.07)+Math.sin(u*2.1)*.1:.02):B[2][i%7]-u*.04})}},
 {k:1,pre:26,n:146,run:function(u,f){pilot(Math.sin(u*1.7)*.3);near(function(i){return i===0?.42:[0,.05,-.3,.75,1.1,-.6,1.4][i%7]-.12})}}
];
function start(n){cur=n;O={};localStorage.removeItem('bs-gh');D.play(21);var c=SC[n],S,g=0;D.frame(1/60);S=D.S();S.in9=0;while(g++<9000){S=D.S();if(S.k>=c.k&&S.gr)break;pilot(0);near(function(i){return B[n][i%7]});D.frame(1/60)}for(g=0;g<c.pre;g++){pilot(0);near(function(i){return B[n][i%7]});D.frame(1/60)}F0=0}
window.__fr=function(scn,f){if(cur!==scn)start(scn);var c=SC[scn],u=f/30,o={n:scn};var S=D.S();if(f>=c.n||(scn===1||scn===2)&&S.p.z<60&&S.p.y<(scn===2?27:7))return null;if(S.end)o.x=1;var g0=S.gr;for(var i=0;i<2;i++){c.run(u+i/60,f);D.frame(1/60)}S=D.S();
 if((scn===1||scn===2)&&!S.gr&&S.k>=7){O.d=(O.d||0)+1/30;var w9=Math.min(1,Math.max(0,(O.d-.5)/1.1));w9=w9*w9*(3-2*w9);if(w9>0){var g8=BSDrop.gh()[0],T=THREE,ah=scn===1?-3.2:-.4+Math.sin(O.d*3.1)*1.5;g8.g.position.lerp(new T.Vector3(S.p.x-3.7,S.p.y+ah,S.p.z-1.2),w9);g8.g.quaternion.slerp(S.q,w9);g8.g.visible=true;g8.m.material.opacity=.9;g8.tag.visible=true;g8.tag.material.opacity=1;g8.tag.position.y=2.4;g8.tag.scale.set(4,1,1)}}
 o.g=S.gr;if(g0&&!S.gr)o.e='wh';if(!g0&&S.gr)o.e='thud';o.end=S.end;o.dead=S.dead;o.y=Math.round(S.p.y*10)/10;o.z=Math.round(S.p.z);var G=BSDrop.gh();o.p=1+G.filter(function(q){return q.dn||q.g.position.z<S.p.z}).length;o.N=G.length+1;o.sn=G[0].dn?1:0;o.sd=Math.round(Math.hypot(G[0].g.position.x-S.p.x,G[0].g.position.z-S.p.z)*10)/10;window.__lo=o;return o};
window.__pic=function(){var T=THREE,C=D.cam(),S=D.S(),GH=BSDrop.gh(),sv=[C.position.clone(),C.quaternion.clone(),C.fov],w=(cur===1||cur===2)&&O.d?Math.min(1,Math.max(0,(O.d-.35)/1.1)):0,hid=[];w=w*w*(3-2*w);C.position.x-=1.35*w;C.fov=sv[2]+15*w;
 if(cur===3){O.s=(O.s||0)+1/30;var g=GH[0].g,k=Math.min(1,O.s/3.2),q=g.position,m=k*k*(3-2*k);GH[0].tag.visible=false;var Q=g.quaternion,f9=new T.Vector3(0,0,-1).applyQuaternion(Q),u9=new T.Vector3(0,1,0).applyQuaternion(Q),r9=new T.Vector3(1,0,0).applyQuaternion(Q);O.F=O.F?O.F.lerp(f9,.25):f9;O.U=O.U?O.U.lerp(u9,.25):u9;C.position.copy(q).addScaledVector(O.F,6.6+m*3).addScaledVector(O.U,1.3+m*.9).addScaledVector(r9,2.2-m*3.4);C.up.set(0,1,0);C.lookAt(q.x+O.U.x*.5,q.y+O.U.y*.5,q.z+O.U.z*.5);C.fov=52}
 C.updateProjectionMatrix();C.updateMatrixWorld();GH.forEach(function(G,i){if(i&&G.g.visible&&G.g.position.distanceTo(C.position)<(cur===3?6:9)){G.g.visible=false;hid.push(G)}});
 var v=S.p.clone();v.y+=2.9;v.project(C);window.__lo.yx=Math.round((v.x*.5+.5)*1000)/1000;window.__lo.yy=Math.round((.5-v.y*.5)*1000)/1000;
 D.render();var u=CV.toDataURL('image/jpeg',.92);hid.forEach(function(G){G.g.visible=true});C.position.copy(sv[0]);C.quaternion.copy(sv[1]);C.fov=sv[2];C.updateProjectionMatrix();return u};
})();
