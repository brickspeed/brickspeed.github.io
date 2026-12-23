# cards.py V W H g KIND OUT times.. : screenshots of the player cards. KIND: r<points> ranked dropper, m<mode> race engine, p profile
import asyncio,sys,json,os
from playwright.async_api import async_playwright
import road; P=road.P
async def main():
  kind=sys.argv[5];out=sys.argv[6];ts=[float(x) for x in sys.argv[7].split(',')];ch=sys.argv[8] if len(sys.argv)>8 else 'blaze'
  st={str(i):{'s':3 if i<9 else 2} for i in range(14)}
  async with async_playwright() as p:
    b,g=await road.boot(p,road.W,road.H,"localStorage.setItem('bs-gamemode',JSON.stringify({mode:'%s'}));localStorage.setItem('bs-season-seen','1');localStorage.setItem('bsNick','LUKA');localStorage.setItem('bs-mp-name','LUKA');localStorage.setItem('bs-drop',JSON.stringify(%s));localStorage.setItem('bs-bull',JSON.stringify({n:1,t:37}));localStorage.setItem('bs-card',JSON.stringify({d:4,p:310}));localStorage.setItem('bs-store',JSON.stringify({chars:{blaze:1,frost:1,santa:1,police:1,x:1,hunter:1},sk9:{32:1,35:1}}));localStorage.setItem('bs-drank',JSON.stringify({p:1250,m:40,w:13,s:2,b:1250,k:0,bb:12}));%s"%('loot' if kind[0]=='m' else 'drop',json.dumps(st),os.environ.get('INIT','')))
    g.on('console',lambda m:print('LOG',m.text[:300]) if m.type in('warning','error') and not any(q in m.text for q in('accounts.google','Failed to load','ERR_FAILED','BSGLB','GPU stall','carDetail')) else None)
    await g.evaluate("c=>BSSetPicked(BSChars.findIndex(q=>q.id===c))",ch)
    if kind[0]=='p':
      await g.evaluate("()=>{const b=document.getElementById('bslNameB');b.click()}");await g.wait_for_timeout(900);await g.screenshot(path=out+'_00.jpg',type='jpeg',quality=86);print(await g.evaluate("()=>{const e=document.querySelector('.pcE');return e&&[e.getBoundingClientRect().height,e.innerText.replace(/\\s+/g,' ').slice(0,300)]}"));await b.close();return
    if kind[0]=='r':
      await g.evaluate("()=>{window.__noR=1;BSDrop.rank()}");base="BSDrop.dbg.S()?BSDrop.dbg.S().t:-99"
    else:
      await g.evaluate("m=>{window.__noR=1;try{BSDrop.lobOff(true)}catch(e){}window.BSRaceOpts=Object.assign(window.BSRaceOpts||{},{mode:m});BSRace.start(Object.assign({},BSCurChar()),window.BSMakeCar)}",kind[1:]);base="BSRace.dbg?BSRace.dbg().t:0"
    import time
    seen=None
    for k in range(400):
      r=await g.evaluate("()=>window.BSCards&&BSCards.on()?BSCards.u():-1")
      if r>=0: break
      await g.wait_for_timeout(60)
    print('cards on',r)
    for n,t in enumerate(ts):
      # real time: freeze the css animations at the moment we want
      while True:
        u=await g.evaluate("()=>BSCards.on()?BSCards.u():99")
        if u>=t: break
        await g.wait_for_timeout(15)
      await g.screenshot(path='%s_%02d.jpg'%(out,n),type='jpeg',quality=84);print(t,'at',round(u,2),await g.evaluate("()=>{const e=document.querySelector('#bsPC');return e&&[e.className,e.querySelectorAll('.pc.in').length,e.querySelectorAll('.pc.bye').length,getComputedStyle(e).getPropertyValue('--s')]}"))
    await b.close()
asyncio.run(main())
