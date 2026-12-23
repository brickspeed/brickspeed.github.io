# run.py V W H g scenes OUT WxH test:4|all : films the scenes on the stage. all = one mp4 per scene in the folder OUT, test = one sheet OUT
import asyncio,sys,json,os,base64,io,time,subprocess
sys.path.insert(0,os.environ.get('RP','/home/user/claude/work'));sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from playwright.async_api import async_playwright
from PIL import Image,ImageDraw
import road,tl;P=road.P;B=P+'bt/'
from parts import *
REAL='b2 b3 b4 b5 c2 c3'.split()
async def main():
  names=sys.argv[5].split(',');out=sys.argv[6];w,h=map(int,sys.argv[7].split('x'));mode=sys.argv[8]
  js=[f for f in os.environ.get('SC','sc1.js').split(',')]
  async with async_playwright() as p:
    b,g=await road.boot(p,road.W,road.H,"localStorage.setItem('bs-season-seen','1');")
    g.on('console',lambda m:print('C',m.text[:600]) if m.type in('error','warning') and not any(q in m.text for q in('carDetail','GPU stall','useProgram','ERR_','Failed to load','hfTex')) else None)
    await g.evaluate(open(P+'hf.js').read());await g.evaluate("t=>{window.__TL=t}",json.loads(json.dumps({'sc':{s:[a,b_-a] for s,a,b_ in tl.SC+tl.XS},'vo':dict({q[0]:[q[4],q[5]] for q in tl.VO if q[0][0]=='L'},**{q[0]:[q[1],q[2]] for q in tl.XV})})))
    t0=time.time();await g.evaluate("()=>{window.BSNoCards=1}")
    await g.evaluate("async ids=>{for(const i of ids)await Promise.race([new Promise(k=>{try{BSGLB.get(i,k)}catch(e){k()}}),new Promise(r=>setTimeout(r,20000))]);return 1}",os.environ.get('CARS','blaze,frost,santa,sk32,sk33,sk34,sk35').split(','))
    await g.evaluate(open(B+'stage.js').read())
    for f in js: await g.evaluate(open(B+f).read())
    await g.evaluate(open(B+'run.js').read());await g.evaluate("()=>__RUN.boot([])");print('ready %.0fs'%(time.time()-t0),flush=True)
    ims=[];spf=5.
    for n in names:
      t0=time.time();N9=tl.N[n];rl=n in REAL
      if mode=='all':
        os.makedirs(out,exist_ok=True)
        if left()<40: break
        if os.path.exists('%s/%s.mp4'%(out,n)) or parts(out,n)[1]>=N9 or not claim(out,n): continue
        a0=parts(out,n)[1]
        if rl and left()<N9*spf*1.25+20: free(out,n);continue
      k=await g.evaluate("n=>__RUN.begin(n)",n);per=int(mode.split(':')[1]) if mode.startswith('test') else k;pick={round(i*(k-1)/max(1,per-1)) for i in range(per)} if per<k else set(range(k));ff=None;q9=0
      if mode=='all': pick=set(range(a0,k));ff=Film(out,n,a0)
      for i in range(k):
        if ff and not rl and i>a0 and left()<12: break
        if ff and i>=int(os.environ.get('UPTO','9999')): break
        u=await g.evaluate("([i,d,w,h])=>__RUN.step(i,d,w,h)",[i,i in pick,w,h])
        if not u: continue
        raw=base64.b64decode(u.split(',')[1])
        if ff: ff.add(raw);q9+=1
        else: im=Image.open(io.BytesIO(raw)).convert('RGB');ImageDraw.Draw(im).text((4,2),'%s %d'%(n,i),fill=(255,255,0));ims.append(im)
      if ff:
        ff.close();free(out,n)
        if q9: spf=max(1.,(time.time()-t0)/q9)
      print(n,k,'%.1fs'%(time.time()-t0),flush=True)
    await b.close()
  if ims:
    W,H=ims[0].size;c=int(os.environ.get('COLS',per));o=Image.new('RGB',(c*(W+3),(len(ims)+c-1)//c*(H+3)))
    for n,im in enumerate(ims):o.paste(im,((n%c)*(W+3),(n//c)*(H+3)))
    o.save(out,quality=80);print(o.size)
asyncio.run(main())
