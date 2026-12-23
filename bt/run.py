# run.py V W H g scenes OUT WxH test:4|all : films the scenes on the stage. all = one mp4 per scene in the folder OUT, test = one sheet OUT
import asyncio,sys,json,os,base64,io,time,subprocess
sys.path.insert(0,os.environ.get('RP','/home/user/claude/work'));sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from playwright.async_api import async_playwright
from PIL import Image,ImageDraw
import road,tl;P=road.P;B=P+'bt/'
async def main():
  names=sys.argv[5].split(',');out=sys.argv[6];w,h=map(int,sys.argv[7].split('x'));mode=sys.argv[8]
  js=[f for f in os.environ.get('SC','sc1.js').split(',')]
  async with async_playwright() as p:
    b,g=await road.boot(p,road.W,road.H,"localStorage.setItem('bs-season-seen','1');")
    g.on('console',lambda m:print('C',m.text[:600]) if m.type in('error','warning') and not any(q in m.text for q in('carDetail','GPU stall','useProgram','ERR_','Failed to load','hfTex')) else None)
    await g.evaluate(open(P+'hf.js').read());await g.evaluate("t=>{window.__TL=t}",json.loads(json.dumps({'sc':{s:[a,b_-a] for s,a,b_ in tl.SC},'vo':{q[0]:[q[4],q[5]] for q in tl.VO if q[0][0]=='L'}})))
    t0=time.time();await g.evaluate("()=>{window.BSNoCards=1}")
    await g.evaluate("async ids=>{for(const i of ids)await Promise.race([new Promise(k=>{try{BSGLB.get(i,k)}catch(e){k()}}),new Promise(r=>setTimeout(r,20000))]);return 1}",os.environ.get('CARS','blaze,frost,santa,sk32,sk33,sk34,sk35').split(','))
    await g.evaluate(open(B+'stage.js').read())
    for f in js: await g.evaluate(open(B+f).read())
    await g.evaluate(open(B+'run.js').read());await g.evaluate("()=>__RUN.boot([])");print('ready %.0fs'%(time.time()-t0),flush=True)
    ims=[]
    for n in names:
      t0=time.time();k=await g.evaluate("n=>__RUN.begin(n)",n);per=int(mode.split(':')[1]) if mode.startswith('test') else k;pick={round(i*(k-1)/max(1,per-1)) for i in range(per)} if per<k else set(range(k));ff=None
      if mode=='all': os.makedirs(out,exist_ok=True);tmp='%s/%s.tmp.mp4'%(out,n);ff=subprocess.Popen(['ffmpeg','-y','-loglevel','error','-f','image2pipe','-c:v','mjpeg','-r','30','-i','-','-c:v','libx264','-crf','14','-preset','veryfast','-pix_fmt','yuv420p',tmp],stdin=subprocess.PIPE)
      for i in range(k):
        u=await g.evaluate("([i,d,w,h])=>__RUN.step(i,d,w,h)",[i,i in pick,w,h])
        if not u: continue
        raw=base64.b64decode(u.split(',')[1])
        if ff: ff.stdin.write(raw)
        else: im=Image.open(io.BytesIO(raw)).convert('RGB');ImageDraw.Draw(im).text((4,2),'%s %d'%(n,i),fill=(255,255,0));ims.append(im)
      if ff:
        ff.stdin.close();ff.wait();
        if ff.returncode==0: os.rename(tmp,'%s/%s.mp4'%(out,n))
      print(n,k,'%.1fs'%(time.time()-t0),flush=True)
    await b.close()
  if ims:
    W,H=ims[0].size;c=int(os.environ.get('COLS',per));o=Image.new('RGB',(c*(W+3),(len(ims)+c-1)//c*(H+3)))
    for n,im in enumerate(ims):o.paste(im,((n%c)*(W+3),(n//c)*(H+3)))
    o.save(out,quality=80);print(o.size)
asyncio.run(main())
