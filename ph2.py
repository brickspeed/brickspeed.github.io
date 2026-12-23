import asyncio,sys,json
from playwright.async_api import async_playwright
import road; P=road.P
async def main():
  async with async_playwright() as p:
    b,g=await road.boot(p,road.W,road.H,"localStorage.setItem('bs-season-seen','1');")
    g.on('console',lambda m:print('LOG',m.text[:300]) if m.type in('warning','error') and not any(q in m.text for q in('accounts.google','Failed to load','ERR_','BSGLB','GPU stall','carDetail','hfTex')) else None)
    await g.evaluate(open(P+'hf.js').read())
    print(await g.evaluate("""async ()=>{const F=__HF;window.BSNoCards=1;await F.clock();await F.wait(['frost']);const L=[];for(const mp of ['frost']){F.start('frost',{mode:'race',seed:2,opts:{map:mp,laps:3}});const D=F.D();for(const s of [3,7,8,9,10,14,20]){F.to(s);const m=F.me(),r=D.race();L.push(mp+' '+s+' '+r.phase+' t'+r.t.toFixed(1)+' v'+m.v.toFixed(1)+' ['+Math.round(m.x)+','+Math.round(m.z)+'] map '+r.map+' '+F.cars().map(c=>c.d.name+':'+Math.round(c.v)).join(','))}}return L.join('\\n')}"""))
    await b.close()
asyncio.run(main())
