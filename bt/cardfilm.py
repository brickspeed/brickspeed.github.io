# cardfilm.py OUT n dur [first,last|all] : the player cards for the video, picture by picture with a clear background
import asyncio,sys,os,json
sys.path.insert(0,os.environ.get('RP','/home/user/claude/work'))
sys.argv=['x','tester','540','960','g']+sys.argv[1:]
from playwright.async_api import async_playwright
import road
out,n,dur=sys.argv[5],int(sys.argv[6]),float(sys.argv[7]);pick=range(n) if len(sys.argv)<9 or sys.argv[8]=='all' else [int(x) for x in sys.argv[8].split(',')]
L=[dict(name='TurboTina',char='frost',kk=0,rp=1310,ti=6,bc=[842,31,74,96,12,41,14,22,2,18,260,3,5,9]),dict(name='BrickBen',char='santa',kk=33,rp=1240,ti=4,bc=[790,27,70,61,11,35,13,30,4,9,512,10,7,5]),
 dict(name='NitroNoah',char='x',kk=0,rp=1422,ti=2,bc=[911,38,96,120,14,52,17,18,1,26,140,1,3,4]),dict(name='MiaMax',char='snowman',kk=34,rp=1180,ti=1,bc=[655,24,58,47,11,22,12,25,3,6,430,8,10,2]),
 dict(name='BrickBoss',char='blaze',kk=35,rp=1450,ti=3,me=1,bc=[968,46,132,214,14,88,20,30,5,57,1204,3,5,10]),dict(name='JetJan',char='hunter',kk=0,rp=1390,ti=5,bc=[873,29,80,77,13,44,16,12,2,21,95,6,4,5])]
async def main():
  os.makedirs(out,exist_ok=True)
  async with async_playwright() as p:
    os.environ['DSF']='2'
    b,g=await road.boot(p,540,960,"localStorage.setItem('bs-season-seen','1');")
    await g.evaluate("()=>{window.__noR=1;const st=document.createElement('style');st.textContent='html,body{background:transparent!important}body>*:not(#bsPC){visibility:hidden!important}body>*:not(#bsPC) *{visibility:hidden!important}#bsPC .sd{display:none}#bsPC .bk i{width:130%!important}#bsPC .bk i:nth-child(1){left:-78%!important}#bsPC .bk i:nth-child(2){right:-78%!important}#bsPC .gr{margin-top:-70px}';document.head.appendChild(st);window.__st=new Map()}")
    await g.evaluate("([L,d])=>{BSCards.pre(L);return new Promise(r=>setTimeout(r,1800))}",[L,dur])
    await g.evaluate("([L,d])=>{const q=Math.random;let x=7;Math.random=()=>{x=(x*16807+11)%2147483647;return (x%1000003)/1000003};const D9=Date.now();Date.now=()=>D9;BSCards.show({el:document.body,list:L,dur:d,cols:2,s:206});const w=[...document.querySelectorAll('#bsPC img')];return Promise.all(w.map(i=>i.decode?i.decode().catch(()=>0):0))}",[L,dur])
    for i in range(n):
      await g.evaluate("u=>{BSCards.tick(u);document.getAnimations().forEach(a=>{if(!__st.has(a)){__st.set(a,u);a.pause()}a.currentTime=(u-__st.get(a))*1000})}",i/30)
      if i in pick: await g.screenshot(path='%s/%04d.png'%(out,i),omit_background=True)
    await b.close()
asyncio.run(main())
