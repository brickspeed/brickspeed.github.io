/* films the race engine (Present Heist, races, the lobby) with a virtual clock and a free camera */
window.__HF=(function(){var F={};
F.clock=async function(){if(F.on)return;F.on=1;var raf=window.requestAnimationFrame;window.__cb=null;window.requestAnimationFrame=function(f){if(f.name==='frame'&&/sb<sub/.test(f.toString())){window.__cb=f;return 1}return raf(f)};await new Promise(function(r){setTimeout(r,700)});for(var q9=0;q9<300&&!window.__cb;q9++)await new Promise(function(r){setTimeout(r,60)});var T0=performance.now(),D0=Date.now();window.__vt=T0;window.__pn=performance.now.bind(performance);performance.now=function(){return window.__vt};Date.now=function(){return Math.round(D0+(window.__vt-T0))}};
F.seed=function(s){var x=s||1;Math.random=function(){x=(x*16807+11)%2147483647;return (x%1000003)/1000003}};
F.start=function(char,o){o=o||{};try{BSDrop.lobOff(true)}catch(e){}window.BSCINE=false;window.BSNoCards=o.cards?0:1;window.BSRaceOpts=Object.assign(window.BSRaceOpts||{},{mode:o.mode||'loot'},o.opts||{});window.BSAuto=o.auto!==false;if(o.seed)F.seed(o.seed);var ch=Object.assign({},BSChars.filter(function(c){return c.id===char})[0]);if(o.skin!=null)ch=BSSkinOf(ch,o.skin);BSRace.start(ch,window.BSMakeCar);F.t0=window.__vt};
F.step=function(n,dt,pre){window.__noR=true;for(var i=0;i<n;i++){window.__vt+=(dt||1/60)*1000;if(pre)pre();window.__cb&&window.__cb(window.__vt)}window.__noR=false};
F.now=function(){return (window.__vt-F.t0)/1000};
F.to=function(s,pre){F.step(Math.max(0,Math.round((F.t0+s*1000-window.__vt)/(1000/60))),1/60,pre)};
F.R=function(){return window.__RR.filter(function(r){return r.domElement.id==='game'})[0]};
F.snap=function(q,w,h,qu){var R=F.R(),c=F.cam||(F.cam=new THREE.PerspectiveCamera(50,1,.1,900));if(F.sz!==w+'x'+h||R.domElement.width!==w||R.domElement.height!==h){F.sz=w+'x'+h;R.setPixelRatio(1);R.setSize(w,h,false)}c.aspect=w/h;c.fov=q[6]||50;c.position.set(q[0],q[1],q[2]);c.up.set(Math.sin(q[7]||0),Math.cos(q[7]||0),0);c.lookAt(q[3],q[4],q[5]);c.updateProjectionMatrix();c.updateMatrixWorld(true);var B=window.BSFC=window.BSFC||{};B.cam=c;B.on=true;R.render(window.__bsScene(),c);R.render(window.__bsScene(),c);B.on=false;return R.domElement.toDataURL('image/jpeg',qu||.92)};
/* the camera around a car: angle (0 = in front of it), distance, height, field of view */
F.around=function(c,a,d,y,fov,ly){return [c.x+Math.sin(c.a+a)*d,(c.y||0)+y,c.z+Math.cos(c.a+a)*d,c.x,(c.y||0)+(ly==null?1:ly),c.z,fov||50]};
F.D=function(){return window.BSLootDbg};F.cars=function(){return window.BSToonCars()};F.me=function(){return F.cars().filter(function(c){return c.me})[0]};
F.key=function(k,on){window.dispatchEvent(new KeyboardEvent(on?'keydown':'keyup',{key:k,code:k===' '?'Space':k,bubbles:true}))};
F.wait=async function(ids){for(var i=0;i<ids.length;i++)await Promise.race([new Promise(function(k){try{BSGLB.get(ids[i],k)}catch(e){k()}}),new Promise(function(r){setTimeout(r,20000)})])};
return F})();
