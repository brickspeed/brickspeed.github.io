import sys,asyncio
from playwright.async_api import async_playwright
P='/home/claude/work/'
import os,re,glob
FONTS={os.path.basename(f):f for f in glob.glob(P+'fnt/pk/x_*/package/files/*latin-*.woff2') if 'latin-ext' not in f}
def fcss(u):
    o=''
    def add(fam,file,w,st='normal'):
        return "@font-face{font-family:'%s';font-style:%s;font-weight:%s;src:url(https://fonts.gstatic.com/%s) format('woff2')}\n"%(fam,st,w,file)
    if 'Lilita' in u:o+=add('Lilita One','lilita-one-latin-400-normal.woff2',400)
    if 'Chakra' in u:
        for w in (500,700):o+=add('Chakra Petch','chakra-petch-latin-%d-normal.woff2'%w,w)
        for w in (700,800):o+=add('Saira Extra Condensed','saira-extra-condensed-latin-%d-normal.woff2'%w,w)
        for w in (400,500,600,700):o+=add('Saira','saira-latin-%d-normal.woff2'%w,w)
    return o
async def fonts(r):
    u=r.request.url;H={'access-control-allow-origin':'*'}
    if 'fonts.googleapis.com' in u:await r.fulfill(body=fcss(u),content_type='text/css',headers=H);return True
    f=FONTS.get(u.rsplit('/',1)[-1])
    if 'fonts.gstatic.com' in u and f:await r.fulfill(path=f,content_type='font/woff2',headers=H);return True
    return False
V=sys.argv[1];W,H=int(sys.argv[2]),int(sys.argv[3]);T=sys.argv[4]
PATCH="\n;(function(){var O=THREE.WebGLRenderer;THREE.WebGLRenderer=function(p){var r=new O(p),f=r.render;r.render=function(){if(window.__noR)return;return f.apply(r,arguments)};(window.__RR=window.__RR||[]).push(r);return r};THREE.WebGLRenderer.prototype=O.prototype})();"
async def boot(p,w,h,init=''):
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
    c=await b.new_context(viewport={'width':w,'height':h},has_touch=True,is_mobile=True,device_scale_factor=float(os.environ.get('DSF','1')))
    await c.add_init_script("try{localStorage.setItem('bsTut','2');['bs-troph','bs-troph-t'].forEach(k=>localStorage.getItem(k)||localStorage.setItem(k,JSON.stringify({n:236,best:236,got:{10:1,25:1,40:1,50:1,60:1,75:1,90:1,100:1}})));['bs-pass','bs-pass-t'].forEach(k=>localStorage.getItem(k)||localStorage.setItem(k,JSON.stringify({s:'W26',xp:480,prem:%s,f:{1:1,2:1,3:1,4:1},p:{}})));%s}catch(e){}"%('1' if 'prem' in T else '0',init))
    async def rt(r):
      if 'fonts.g' in r.request.url and await fonts(r): return
      u=r.request.url;m={'three.min.js':P+'three/package/build/three.min.js','GLTFLoader.js':P+'three/package/examples/js/loaders/GLTFLoader.js','peerjs.min.js':P+'fakepeer.js'}
      for k in m:
        if u.endswith(k):
          if k=='three.min.js': return await r.fulfill(body=open(m[k],encoding='utf-8').read()+PATCH,content_type='text/javascript')
          return await r.fulfill(path=m[k],content_type='text/javascript')
      if '127.0.0.1' in u or u.startswith(('data:','blob:')): return await r.continue_()
      await r.abort()
    await c.route('**/*',rt); g=await c.new_page(); g.set_default_timeout(60000); g.on('pageerror',lambda e:print('ERR',(e.stack or str(e))[:400]) if 'fpOpen' not in str(e) else None)
    await g.goto('http://127.0.0.1:8123/%s/'%V,wait_until='domcontentloaded'); await g.wait_for_function("()=>!document.getElementById('bsBoot')"); await g.wait_for_timeout(3000)
    await g.evaluate("()=>{['bsSteerQ','wtAdv'].forEach(i=>{var e=document.getElementById(i);e&&e.remove()})}")
    return b,g
if __name__=='__main__':
  async def main():
    async with async_playwright() as p:
      b,g=await boot(p,W,H)
      await g.evaluate("()=>document.getElementById('bslTroph').click()"); await g.wait_for_timeout(1500); await g.screenshot(path=P+'ro_0.jpg',type='jpeg',quality=88)
      await g.evaluate("()=>{const t=document.querySelector('.tr-road');t.scrollLeft+=1500}"); await g.wait_for_timeout(700); await g.screenshot(path=P+'ro_1.jpg',type='jpeg',quality=88)
      await g.evaluate("()=>{const e=document.querySelector('#trRoad .x');e.click();document.getElementById('bslPassT').click()}"); await g.wait_for_timeout(1500); await g.screenshot(path=P+'ro_2.jpg',type='jpeg',quality=88)
      await b.close()
  asyncio.run(main())
