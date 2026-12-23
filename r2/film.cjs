const fs=require('fs'),G=process.env.G,pw=require(G+'/playwright'),MODE=process.argv[2];
const T0=11.35,STEP=1.25/30,N=192;
(async()=>{const b=await pw.chromium.launch({args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const c=await b.newContext({viewport:{width:390,height:694},deviceScaleFactor:1080/390,hasTouch:true,isMobile:true,userAgent:'Mozilla/5.0 (iPhone; CPU iPhone OS 18_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 Instagram 390.0.0'});
await c.route('**/*',r=>/firestore|peerjs\.com/.test(r.request().url())?r.abort():r.continue());
const g=await c.newPage();g.setDefaultTimeout(120000);await g.goto('https://brickspeed.github.io/fun/',{waitUntil:'domcontentloaded'});await g.waitForFunction("document.getElementById('nwW')");
console.log('glb',await g.evaluate(async i=>{await Promise.race([new Promise(k=>{try{BSGLB.get(i,k)}catch(e){k()}}),new Promise(r=>setTimeout(r,40000))]);return !!BSGLB.cached(i)},'blaze'));
await g.evaluate(fs.readFileSync('bossp.js','utf8'));await g.evaluate(s=>__seed(s),5);
await g.evaluate(()=>{document.getElementById('nwW').remove();window.BSIabX=1;const s=document.createElement('style');s.textContent='#cdMsg,.stkM,#stkM,#cdCtl .stkM{display:none!important}';document.head.appendChild(s);BSDrop.chal(0);__P.sk={lag:.1,err:.05,land:.04,ab:0};__P.L=[]});
await g.waitForTimeout(2500);await g.evaluate(t=>{for(let u=.25;u<t;u+=.25)__to(u,true);return __to(t,true)},T0-.05);
const t0=Date.now(),pick=MODE==='all'?null:new Set([0,30,60,85,120,150,N-1]);
for(let f=0;f<N;f++){const r=await g.evaluate(t=>__to(t,false),T0+f*STEP);if(pick&&!pick.has(f))continue;const fn=(MODE==='all'?'f/':'f/t')+String(f).padStart(4,'0')+'.jpg';await g.screenshot({path:fn,type:'jpeg',quality:92});if(f%20==0||pick)console.log(f,JSON.stringify(r),((Date.now()-t0)/1000|0)+'s')}
await b.close();console.log('DONE')})().catch(e=>{console.log('ERR',String(e).slice(0,600));process.exit(1)});
