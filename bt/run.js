/* films the scenes of Brick Talk one picture after the other */
window.__RUN=(function(){const F=__HF,S=__ST;let c=null,o=null;
return {boot:async function(ids){await F.clock();await F.wait(ids);F.start('blaze',{seed:5});F.to(6);S.open();S.hide();return 1},
 begin:function(n){o=window.__SCN[n];S.clean();c={n:o.n,f0:o.f0,name:n};S.t=0;if(o.start)o.start(c);if(o.init)o.init(c);return o.n},
 step:function(i,draw,w,h){S.t+=1/30;const u=i/Math.max(1,o.n-1),cam=o.real?(o.pre&&o.pre(i,c),F.step(o.sub||2,1/60),o.go(i,u,c)):o.go(i,u,c);if(!o.real){/* nothing may fly into the lens */S.gi.forEach(q=>{if(q.fr||q.near){const d=(q.x-cam[0])*(q.x-cam[0])+(q.y-cam[1])*(q.y-cam[1])+(q.z-cam[2])*(q.z-cam[2]);q.near=1;q.hid=d<30}});S.fx(1/30);S.world(1/30)}return draw?F.snap(cam,w,h,.93):null}}})();
