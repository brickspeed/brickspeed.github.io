# drun.py V W H g scenes OUT WxH test:4|all : films the scenes in the dropper level Frozen Harbour
import asyncio,sys,json,os,base64,io,time,subprocess
sys.path.insert(0,os.environ.get('RP','/home/user/claude/work'));sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from playwright.async_api import async_playwright
from PIL import Image,ImageDraw
import road,tl;P=road.P;B=P+'bt/'
from parts import *
REAL='d1 d2 d5'.split()
async def main():
  names=sys.argv[5].split(',');out=sys.argv[6];w,h=map(int,sys.argv[7].split('x'));mode=sys.argv[8]
  async with async_playwright() as p:
    b,g=await road.boot(p,road.W,road.H,"localStorage.setItem('bs-season-seen','1');localStorage.setItem('bs-gamemode',JSON.stringify({mode:'drop'}));")
    g.on('console',lambda m:print('C',m.text[:600]) if m.type in('error','warning') and not any(q in m.text for q in('carDetail','GPU stall','useProgram','ERR_','Failed to load','hfTex')) else None)
    t0=time.time();await g.evaluate("async ids=>{for(const i of ids)await Promise.race([new Promise(k=>{try{BSGLB.get(i,k)}catch(e){k()}}),new Promise(r=>setTimeout(r,20000))]);return 1}",['blaze'])
    await g.evaluate(open(P+'bossp.js').read());await g.evaluate(open(P+'film.js').read());await g.evaluate("()=>{window.__noR=1;__seed(7);BSSetPicked(BSChars.findIndex(q=>q.id==='blaze'))}")
    await g.evaluate("async()=>{BSDrop.start(45);await new Promise(r=>setTimeout(r,1500));const D=BSDrop.dbg;D.play(45);D.S().in9=0;__P.sk={lag:.12,err:.05,land:.05,ab:0};__P.L=[]}")
    await g.evaluate("t=>{window.__TL=t}",json.loads(json.dumps({'sc':{s:[a,b_-a] for s,a,b_ in tl.SC},'vo':{q[0]:[q[4],q[5]] for q in tl.VO if q[0][0]=='L'}})))
    await g.evaluate(open(P+'hf.js').read());await g.evaluate(open(B+'stage.js').read());await g.evaluate("()=>{__ST.open(BSDrop.dbg.sc())}");await g.evaluate(open(B+'sc3.js').read())
    await g.evaluate("""([w,h])=>{const D=BSDrop.dbg,S=__ST;window.__cv=D.film(w,h);let c=null,o=null;
     const run=f=>{let n=0;while(D.S()&&!D.S().end&&!f()&&n++<6000){D.S().life=4;__go2(1,1/60)}};
     window.__DR={begin(n){o=__SCN[n];S.clean();c={n:o.n,f0:o.f0};S.t=0;if(o.when)run(o.when);o.init(c);return [o.n,+D.S().t.toFixed(2),D.S().fin1||0,Math.round(D.S().p.y)]},
      step(i,draw){S.t+=1/30;const u=i/Math.max(1,o.n-1);if(o.real){D.S().life=4;__go2(1,o.dt)}else{const p=D.S().t}const cam=o.go(i,u,c);S.fx(1/30);if(!draw)return null;const C=D.cam();window.__noR=0;D.sc().visible=true;C.up.set(Math.sin(cam[7]||0),Math.cos(cam[7]||0),0);C.position.set(cam[0],cam[1],cam[2]);C.fov=cam[6]||50;C.lookAt(cam[3],cam[4],cam[5]);if(C.view)C.view=null;C.updateProjectionMatrix();C.updateMatrixWorld(true);D.render();window.__noR=1;return __cv.toDataURL('image/jpeg',.93)}}}""",[w,h]);print('ready %.0fs'%(time.time()-t0),flush=True)
    ims=[];spf=5.
    for n in names:
      t0=time.time();N9=tl.N[n];rl=n in REAL
      if mode=='all':
        os.makedirs(out,exist_ok=True)
        if left()<40: break
        if os.path.exists('%s/%s.mp4'%(out,n)) or parts(out,n)[1]>=N9 or not claim(out,n): continue
        a0=parts(out,n)[1]
        if rl and left()<N9*spf*1.25+20: free(out,n);continue
      r=await g.evaluate("n=>__DR.begin(n)",n);k=r[0];per=int(mode.split(':')[1]) if mode.startswith('test') else k;pick={round(i*(k-1)/max(1,per-1)) for i in range(per)} if per<k else set(range(k));ff=None;q9=0
      if mode=='all': pick=set(range(a0,k));ff=Film(out,n,a0)
      for i in range(k):
        if ff and not rl and i>a0 and left()<12: break
        if ff and i>=int(os.environ.get('UPTO','9999')): break
        u=await g.evaluate("([i,d])=>__DR.step(i,d)",[i,i in pick])
        if not u: continue
        raw=base64.b64decode(u.split(',')[1])
        if ff: ff.add(raw);q9+=1
        else: im=Image.open(io.BytesIO(raw)).convert('RGB');ImageDraw.Draw(im).text((4,2),'%s %d'%(n,i),fill=(255,255,0));ims.append(im)
      if ff:
        ff.close();free(out,n)
        if q9: spf=max(1.,(time.time()-t0)/q9)
      print(n,r,'%.1fs'%(time.time()-t0),flush=True)
    await b.close()
  if ims:
    W,H=ims[0].size;c=int(os.environ.get('COLS',per));o=Image.new('RGB',(c*(W+3),(len(ims)+c-1)//c*(H+3)))
    for n,im in enumerate(ims):o.paste(im,((n%c)*(W+3),(n//c)*(H+3)))
    o.save(out,quality=80);print(o.size)
asyncio.run(main())
