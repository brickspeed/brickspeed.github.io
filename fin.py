# fin.py V W H g MODE OUT times.. : screenshots of the end of the dropper with everything on the screen. MODE = level number or r<points> for ranked. times = seconds after leaving the last ramp
import asyncio,sys,json,os
from playwright.async_api import async_playwright
import road; P=road.P
async def main():
  mode=sys.argv[5];out=sys.argv[6];ts=[float(x) for x in sys.argv[7].split(',')];ch=sys.argv[8] if len(sys.argv)>8 else 'blaze'
  async with async_playwright() as p:
    b,g=await road.boot(p,road.W,road.H,"localStorage.setItem('bs-gamemode',JSON.stringify({mode:'drop'}));localStorage.setItem('bs-season-seen','1');localStorage.setItem('bsNick','LUKA');localStorage.setItem('bs-drop',JSON.stringify(Object.fromEntries([...Array(12)].map((_,i)=>[i,{s:3}]))));")
    g.on('console',lambda m:print('LOG',m.text[:300]) if m.type in('warning','error') and not any(q in m.text for q in('accounts.google','Failed to load','ERR_FAILED','BSGLB','GPU stall')) else None)
    await g.evaluate(open(P+'bossp.js').read());await g.evaluate("s=>__seed(s)",int(os.environ.get('SEED','7')));await g.evaluate("c=>BSSetPicked(BSChars.findIndex(q=>q.id===c))",ch)
    await g.evaluate("()=>{window.__noR=1}")
    if mode[0]=='b': print(await g.evaluate("a=>__go(a,{lag:.1,err:.05,land:.03,ab:1},{w:900})",int(mode[1:])))
    elif mode[0]=='r': print(await g.evaluate("a=>__go(1,{lag:.16,err:.12,land:.06,ab:0},{w:900,r:{p:a,b:a,k:0,bb:Math.floor(a/100)}})",int(mode[1:])))
    else: print(await g.evaluate("async a=>{BSDrop.start(a);await new Promise(r=>setTimeout(r,600));BSDrop.dbg.play(a);BSDrop.dbg.S().in9=0;__P.sk={lag:.12,err:.05,land:.05};__P.L=[];return [a,BSDrop.LV[a].n]}",int(mode)))
    if os.environ.get('AIM','1')=='1': await g.evaluate("()=>{const f=__aimY;window.__aimY=y=>{const S=BSDrop.dbg.S();f(S&&S.fin1?(S.t-(S.__a||(S.__a=S.t))<.35?0:Math.max(-1,Math.min(1,(S.az||0)/(S.L.bag*.2)))):y)}}")
    KILL=os.environ.get('KILL','')
    if KILL: await g.evaluate("""([k,t])=>{const D=BSDrop.dbg;let n=0;while(D.S()&&D.S().t<t&&n++<9000){window.__vt+=1000/60;__pstep(1/60);window.__cb(window.__vt)}D.S().life=0;D.over(k);D.S().fin1=1}""",[KILL.split(',')[0],float(KILL.split(',')[1])])
    st=await g.evaluate("""()=>{const D=BSDrop.dbg;let n=0;while(D.S()&&!D.S().end&&!D.S().fin1&&n++<12000){D.S().life=Math.max(D.S().life,3);window.__vt+=1000/60;__pstep(1/60);window.__cb(window.__vt)}window.__f0=window.__vt;const S=D.S();return [S.t,S.k,S.fin1,S.end,n]}""");print(st)
    for n,t in enumerate(ts):
      r=await g.evaluate("""t=>{const D=BSDrop.dbg;let n=0;while(window.__vt-window.__f0<t*1000&&n++<3000){window.__vt+=1000/60;if(D.S()&&!D.S().end)__pstep(1/60);window.__cb(window.__vt)}window.__noR=0;try{D.render()}catch(e){}window.__noR=1;const S=D.S();return S?[+S.t.toFixed(2),S.end,S.bull,[S.p.x,S.p.y,S.p.z].map(v=>+v.toFixed(1)),+(S.dv||0).toFixed(2)]:0}""",t)
      await g.wait_for_timeout(350);await g.screenshot(path='%s_%02d.jpg'%(out,n),type='jpeg',quality=84);print(t,r)
    await b.close()
asyncio.run(main())
