import asyncio,sys,json,os,base64
from playwright.async_api import async_playwright
import road; P=road.P
# hf.py V W H g WxH out 'js or @file: async body, W and H are the picture size, returns a list of pictures or {name: picture or value}'
async def main():
  w,h=map(int,sys.argv[5].split('x'));out=sys.argv[6];js=sys.argv[7]
  if js.startswith('@'): js=open(js[1:]).read()
  async with async_playwright() as p:
    b,g=await road.boot(p,road.W,road.H,"localStorage.setItem('bs-season-seen','1');")
    g.on('console',lambda m:print('C',m.text[:600]) if (m.type=='error' or m.type=='warning') and 'ERR_' not in m.text and '404' not in m.text and 'carDetail' not in m.text and 'GPU stall' not in m.text and 'BSGLB' not in m.text else None)
    await g.evaluate(open(P+'hf.js').read())
    r=await g.evaluate("([js,w,h])=>(new Function('W','H','return (async()=>{'+js+'})()'))(w,h)",[js,w,h])
    r=r if isinstance(r,dict) else {str(i):u for i,u in enumerate(r or [])}
    for k,u in r.items():
      if isinstance(u,str) and u.startswith('data:'): open('%s_%s.jpg'%(out,k),'wb').write(base64.b64decode(u.split(',')[1])); print('pic %s_%s.jpg'%(out,k))
      else: print(k,json.dumps(u)[:900])
    await b.close()
asyncio.run(main())
