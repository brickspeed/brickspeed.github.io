# speed.py SCENES picture WxH : old and new way of drawing, same picture? how long?
import asyncio,sys,json,os,base64,io,time
sys.path.insert(0,os.environ.get('RP','/home/user/claude/work'));sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
names=sys.argv[1].split(',');fi=int(sys.argv[2]);w,h=map(int,sys.argv[3].split('x'));js=os.environ.get('SC','sc1.js,sc2.js').split(',');sys.argv=['x','tester','640','360','g']
from playwright.async_api import async_playwright
from PIL import Image,ImageChops
import numpy as np
import road,tl;P=road.P;B=P+'bt/'
async def main():
  async with async_playwright() as p:
    b,g=await road.boot(p,640,360,"localStorage.setItem('bs-season-seen','1');")
    await g.evaluate(open(P+'hf.js').read());await g.evaluate("t=>{window.__TL=t}",json.loads(json.dumps({'sc':{s:[a,b_-a] for s,a,b_ in tl.SC},'vo':{q[0]:[q[4],q[5]] for q in tl.VO if q[0][0]=='L'}})))
    await g.evaluate("()=>{window.BSNoCards=1}")
    await g.evaluate("async ids=>{for(const i of ids)await Promise.race([new Promise(k=>{try{BSGLB.get(i,k)}catch(e){k()}}),new Promise(r=>setTimeout(r,20000))]);return 1}",os.environ.get('CARS','blaze,frost').split(','))
    await g.evaluate(open(B+'stage.js').read())
    for f in js: await g.evaluate(open(B+f).read())
    await g.evaluate(open(B+'run.js').read());await g.evaluate("()=>__RUN.boot([])");print('ready',flush=True)
    for n in names:
      await g.evaluate("([n,k])=>{__RUN.begin(n);for(let i=0;i<k;i++)__RUN.step(i,false);const S=__HF.snap;__HF.snap=function(q,w,h,u){__HF.lq=q;return S.call(__HF,q,w,h,u)};__RUN.step(k,true,64,112);__HF.snap=S}",[n,fi]);pic={}
      for nm,o in eval(os.environ.get('V',"(('warm','F.old=0'),('old','F.old=1'),('new','F.old=0'))")):
        t0=time.time();u=await g.evaluate("([o,w,h])=>{const F=__HF;const R=F.R();let W=w,H=h;eval(o);return F.snap(F.lq,W,H,.96)}",[o,w,h]);t=time.time()-t0;pic[nm]=Image.open(io.BytesIO(base64.b64decode(u.split(',')[1]))).convert('RGB');d=np.asarray(ImageChops.difference(pic[nm],pic.get('old',pic[nm]))).max(2) if nm!='warm' and pic[nm].size==pic.get('old',pic[nm]).size else np.zeros((2,2));print(n,nm,'%.2fs'%t,'different %.3f%%'%(100*(d>24).mean()),flush=True)
      for q in ('old','new'): q in pic and pic[q].save('sp_%s_%s.jpg'%(n,q),quality=90)
      if len(names)==1: print(await g.evaluate("()=>{const R=__HF.F?0:__HF.R(),a=R.getContext().getContextAttributes();return JSON.stringify([a.antialias,R.shadowMap.type,R.info.render])}"))
    await b.close()
asyncio.run(main())
