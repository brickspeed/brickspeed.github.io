import asyncio,sys,json,io,os,time,base64
from playwright.async_api import async_playwright
from PIL import Image,ImageDraw
import road; P=road.P
from shots import SHOTS
if os.environ.get('SHX'): exec(open(os.environ['SHX']).read())
# film.py V W H g names OUT WxH [frames per shot to draw|all]
JS=open(P+'bossp.js').read();FJ=open(P+'film.js').read()
async def setup(g,sh):
  await g.evaluate("()=>{try{BSDrop.net.back()}catch(e){}}");await g.wait_for_timeout(150)
  await g.evaluate("c=>BSSetPicked(BSChars.findIndex(q=>q.id===c))",sh.get('char','blaze'))
  await g.evaluate("s=>__seed(s)",sh.get('seed',7))
  if 'boss' in sh: r=await g.evaluate("([a,sk])=>__go(a,sk,{w:700})",[sh['boss'],dict({'lag':.12,'err':.08,'land':.05,'ab':0},**sh.get('sk',{}))])
  elif 'rank' in sh: r=await g.evaluate("a=>__go(1,{lag:.12,err:.08,land:.05,ab:0},{w:700,r:{p:a,b:a,k:0,bb:Math.floor(a/100)}})",sh['rank'])
  else: r=await g.evaluate("async a=>{BSDrop.start(a);await new Promise(r=>setTimeout(r,500));BSDrop.dbg.play(a);BSDrop.dbg.S().in9=0;__P.sk={lag:.12,err:.08,land:.05};__P.L=[];return [a,BSDrop.LV[a].n]}",sh['level'])
  return r
async def main():
  names=sys.argv[5].split(',');names=[n for q in names for n in (SHOTS if q=='all' else [k for k in SHOTS if k.startswith(q[:-1])] if q.endswith('*') else [q])];out=sys.argv[6];W,H=map(int,sys.argv[7].split('x'));per=sys.argv[8] if len(sys.argv)>8 else '4'
  async with async_playwright() as p:
    b,g=await road.boot(p,road.W,road.H,"localStorage.setItem('bs-gamemode',JSON.stringify({mode:'drop'}));localStorage.setItem('bs-drop',JSON.stringify(Object.fromEntries([...Array(45)].map((_,i)=>[i,{s:3}]))));localStorage.setItem('bs-store',JSON.stringify({chars:Object.fromEntries(['shifter','blaze','hunter','police','techno','bomber','glider','rewind','starter','rally','swap','chase','santa','elf','reindeer','snowman','skydrive','chrono','x','frost'].map(c=>[c,1])),sk9:{32:1,33:1,34:1,35:1}}));localStorage.setItem('bs-season-seen','1');")
    await g.evaluate("()=>{try{BSRaceOpts.mode='drop'}catch(e){}}");await g.evaluate(JS);await g.evaluate(FJ)
    await g.evaluate("()=>{window.__goto=t=>{const D=BSDrop.dbg;let n=0;while(D.S()&&D.S().t<t&&n++<4000)__go2(1,1/60)}}")
    ims=[]
    for nm in names:
      sh=SHOTS[nm];t0=time.time();r=await setup(g,sh);await g.evaluate("([w,h])=>{__cv=BSDrop.dbg.film(w,h)}",[W,H])
      try: await g.evaluate("()=>{const D=BSDrop.dbg,K=BSDrop.dbgK;%s}"%sh['go'].replace("__goto(","__goto(").replace(";const q=",";const S=D.S(),q=",1))
      except Exception as e: print(nm,'GO FAILED',str(e)[:300]);continue
      for _ in range(sh.get('pre',0)):
        await g.evaluate("t=>{const D=BSDrop.dbg,K=BSDrop.dbgK,S=D.S();%s}"%sh.get('each',''),0);await g.evaluate("dt=>__go2(1,dt)",1/60)
      n=sh['n'];pick=range(n) if per=='all' else [round(i*(n-1)/(int(per)-1)) for i in range(int(per))]
      if per=='all': os.makedirs(out+'/'+nm,exist_ok=True)
      for i in range(n):
        if i in pick:
          u=await g.evaluate("([c,t])=>__snap(c,t)",[sh['cam'],i/max(1,n-1)]);raw=base64.b64decode(u.split(',')[1])
          if per=='all': open('%s/%s/%04d.jpg'%(out,nm,i),'wb').write(raw)
          else:
            im=Image.open(io.BytesIO(raw)).convert('RGB');d=ImageDraw.Draw(im);d.text((4,2),'%s %d'%(nm,i),fill=(255,255,0));ims.append(im)
        await g.evaluate("t=>{const D=BSDrop.dbg,K=BSDrop.dbgK,S=D.S();%s}"%sh.get('each',''),min(1,(i+1)/max(1,n-1)));await g.evaluate("dt=>__go2(1,dt)",sh['dt'])
      print(nm,r,await g.evaluate("()=>{const S=BSDrop.dbg.S();return S&&['t',+S.t.toFixed(1),'ramp',S.k,'gr',S.gr,'end',S.end,'ko',S.ko?1:0]}"),'%.0fs'%(time.time()-t0),flush=True)
    await b.close()
  if ims:
    w,h=ims[0].size;c=int(per)*2;o=Image.new('RGB',(c*(w+3),(len(ims)+c-1)//c*(h+3)))
    for n,im in enumerate(ims):o.paste(im,((n%c)*(w+3),(n//c)*(h+3)))
    o.save(out,quality=88);print(o.size)
asyncio.run(main())
