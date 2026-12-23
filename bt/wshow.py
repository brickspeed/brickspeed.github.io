# wshow.py V id,id,.. OUT.jpg : every car from the front left with turned wheels
import sys,os,asyncio,base64,io
sys.path.insert(0,os.environ.get('RP','/home/user/claude/work'));V=sys.argv[1];ids=sys.argv[2].split(',');out=sys.argv[3];sys.argv=['x',V,'640','360','g']
from playwright.async_api import async_playwright
from PIL import Image,ImageDraw
import road
JS="""async ([id,w,h])=>{const t=await Promise.race([new Promise(k=>BSGLB.get(id,k)),new Promise(r=>setTimeout(()=>r(null),60000))]);if(!t)return null;const T=THREE,W=window.__W||(window.__W=(()=>{const r=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});r.setSize(w,h,false);const s=new T.Scene();s.background=new T.Color(0x9fd0e8);s.add(new T.HemisphereLight(0xffffff,0x99a0b0,1.15));const d=new T.DirectionalLight(0xffffff,.9);d.position.set(-4,6,-5);s.add(d);return {r:r,s:s,c:new T.PerspectiveCamera(34,w/h,.1,60)}})());
 const m=t.clone(true),B=new T.Box3().setFromObject(m),c=B.getCenter(new T.Vector3()),z=B.getSize(new T.Vector3());let n=0,e=[];m.traverse(o=>{if(o.name==='glbwheel'&&o.children[1]){o.children[1].rotation.x=1.05+.7*n;n++}});W.s.add(m);const f=[];
 [[-1.05,.42,-1.02,-.36,.2,-.28],[1.3,.38,.95,.36,.2,.3]].forEach(q=>{W.c.position.set(c.x+z.x*q[0],B.min.y+z.y*q[1],c.z+z.z*q[2]);W.c.lookAt(c.x+z.x*q[3],B.min.y+z.y*q[4],c.z+z.z*q[5]);window.__noR=false;W.r.render(W.s,W.c);window.__noR=true;f.push(W.r.domElement.toDataURL('image/jpeg',.9))});W.s.remove(m);return f}"""
async def main():
  ims=[]
  async with async_playwright() as p:
    b,g=await road.boot(p,640,360,"localStorage.setItem('bs-season-seen','1');");await g.evaluate("()=>{window.__noR=true}")
    for id in ids:
      try: r=await g.evaluate(JS,[id,330,250])
      except Exception as e: print(id,str(e)[:200]);continue
      if not r: print(id,'none');continue
      for u in r: im=Image.open(io.BytesIO(base64.b64decode(u.split(',')[1]))).convert('RGB');ImageDraw.Draw(im).text((5,4),id+' '+V,fill=(200,0,0));ims.append(im)
    await b.close()
  c=int(os.environ.get('COLS','6'));o=Image.new('RGB',(c*332,(len(ims)+c-1)//c*252))
  for i,im in enumerate(ims): o.paste(im,((i%c)*332,(i//c)*252))
  o.save(out,quality=82);print(out,o.size)
asyncio.run(main())
