const fs=require('fs'),G=process.env.G,pw=require(G+'/playwright'),MODE=process.argv[2],A=JSON.parse(fs.readFileSync('ang.json')),W=x=>'('+fs.readFileSync(x,'utf8').trim().replace(/;$/,'')+')()';
(async()=>{const b=await pw.chromium.launch({args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const c=await b.newContext({viewport:{width:844,height:390},hasTouch:true,isMobile:true});
await c.addInitScript("try{localStorage.setItem('bsTut','2');localStorage.setItem('bsSteer','stick');localStorage.setItem('bs-season-seen','1');localStorage.setItem('bs-gamemode',JSON.stringify({mode:'drop'}));localStorage.setItem('bs-store',JSON.stringify({chars:{blaze:1,santa:1}}))}catch(e){}");
await c.route('**/*',r=>/firestore|peerjs\.com/.test(r.request().url())?r.abort():r.continue());
const g=await c.newPage();g.setDefaultTimeout(120000);await g.goto('https://brickspeed.github.io/fun/',{waitUntil:'domcontentloaded'});await g.waitForFunction("!document.getElementById('bsBoot')&&window.BSDrop&&window.BSChars");await g.waitForTimeout(2500);
console.log('glb',await g.evaluate(async i=>{await Promise.race([new Promise(k=>{try{BSGLB.get(i,k)}catch(e){k()}}),new Promise(r=>setTimeout(r,40000))]);return !!BSGLB.cached(i)},'santa'));
await g.evaluate(()=>{BSSetPicked(BSChars.findIndex(q=>q.id==='santa'))});await g.evaluate(W('bossp.js'));await g.evaluate(W('film.js'));await g.evaluate(()=>__seed(5));
await g.evaluate(()=>{BSDrop.chal(4);__P.sk={lag:.06,err:.03,land:.03,ab:0};__P.L=[];BSDrop.dbg.S().in9=0});await g.waitForTimeout(3000);
await g.evaluate(()=>{const D=BSDrop.dbg;window.__cl=()=>D.LAY().forEach(o=>{o.taken=1});let n=0;while(D.S().t<3&&n++<3000){__cl();__go2(1,1/60)}window.__cv=D.film(1080,1920)});
const pick=MODE==='all'?null:new Set([0,28,54,122,186,214,255,320]),t0=Date.now();
for(let f=0;f<A.length;f++){const a=A[f],fo=f<222?Math.max(-3.4,Math.min(3.4,-a*.17)):0,r=await g.evaluate(f=>{__cl();__P.force=f;__go2(1,1/30);const S=BSDrop.dbg.S();return [S.life,S.dead||0,S.k]},fo);if(pick&&!pick.has(f))continue;
const u=await g.evaluate(a=>{const f=BSDrop.dbg.cam().fov,v=__snap('C.fov=74;C.rotateZ('+a*Math.PI/180+')',0);BSDrop.dbg.cam().fov=f;return v},a);fs.writeFileSync((MODE==='all'?'f/':'f/t')+String(f).padStart(4,'0')+'.jpg',Buffer.from(u.split(',')[1],'base64'));if(f%30==0||pick)console.log(f,JSON.stringify(r),((Date.now()-t0)/1000|0)+'s')}
await b.close();console.log('DONE')})().catch(e=>{console.log('ERR',String(e).slice(0,600));process.exit(1)});
