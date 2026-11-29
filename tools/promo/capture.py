# Films BrickSpeed clips headless (tester build, cinematic camera, no UI). Usage: capture.py OUTDIR SEED
import asyncio, sys, os, random
from playwright.async_api import async_playwright
OUT, SEED = sys.argv[1], int(sys.argv[2]); R = random.Random(SEED)
HERE = os.path.dirname(os.path.abspath(__file__))
MAPS = ['ring', 'sunset', 'canyon', 'frost', 'neon']
async def shoot(p, mp, mode, out, nf):
  b = await p.chromium.launch(args=['--use-gl=swiftshader', '--enable-webgl', '--ignore-gpu-blocklist'])
  ctx = await b.new_context(viewport={'width': 540, 'height': 960}, device_scale_factor=2)
  await ctx.add_init_script("localStorage.setItem('bsTut','2');localStorage.setItem('bs-toon','1');localStorage.setItem('bsSteer','stick');localStorage.setItem('bsStory',JSON.stringify({escaped:true,done:['blaze'],clock:13}))")
  pg = await ctx.new_page(); THREE = open(os.path.join(HERE, 'three.min.js'), 'rb').read()
  async def rt(r):
    u = r.request.url
    if 'three' in u and 'localhost' not in u: await r.fulfill(body=THREE, content_type='application/javascript')
    elif 'localhost' in u: await r.continue_()
    else: await r.abort()
  await pg.route('**/*', rt)
  await pg.goto('http://localhost:8777/tester/#lobby', wait_until='domcontentloaded')
  for k in range(60):
    await pg.wait_for_timeout(1000)
    if await pg.evaluate("!!window.BSRaceOpts"): break
  await pg.wait_for_timeout(1500)
  await pg.evaluate("Object.assign(window.BSRaceOpts,{mode:'race',map:'%s'});document.getElementById('bslPlay').click()" % mp)
  for k in range(120):
    await pg.wait_for_timeout(500)
    if await pg.evaluate("!!window.BSRacing"): break
  await pg.wait_for_timeout(9000)
  await pg.evaluate("document.querySelectorAll('#bsSteerQ,.stch,#bsFCb').forEach(function(e){e.remove()});[].forEach.call(document.querySelectorAll('body *'),function(e){if(/TEST VERSION|full screen|TRY PART/i.test(e.textContent)&&e.children.length===0)e.style.display='none'});BSCine.on(1)")
  N = await pg.evaluate("BSCine.N()"); os.makedirs(out, exist_ok=True)
  if mode == 'road':
    k0 = R.uniform(0.05, 0.85) * N; h = R.uniform(2.6, 4.6); sp = R.uniform(1.0, 1.5)
    for f in range(nf):
      await pg.evaluate("BSCine.step(1/30);BSCine.road(%f,%f,2,0,%f)" % (k0 + f * sp, h, 14 + h * 2))
      await pg.screenshot(path=out + '/%04d.jpg' % f, type='jpeg', quality=90)
  else:
    # pick a long straight so the camera ahead of the car stays on the road
    ks = await pg.evaluate('''(function(){var t=__bsTrk(),n=t.N,st=Math.round(16/t.DS),out=[];for(var k=0;k<n;k+=4){var a=Math.atan2(t.NX[k],t.NZ[k]),ok=true,
      w=Math.round(18/t.DS);for(var j=1;j<=w;j+=3){var i=(k+j)%n,b=Math.atan2(t.NX[i],t.NZ[i]),d=Math.abs(((b-a+Math.PI*3)%(Math.PI*2))-Math.PI);if(d>0.08){ok=false;break}}
      if(ok&&(!t.H||Math.abs(t.H[k]-t.H[(k+w)%n])<0.3))out.push(k)}return out})()''')
    k0 = R.choice(ks) if ks else 12
    for f in range(nf):
      d = max(1.7, 9 - f * 0.28)
      await pg.evaluate("BSCine.place(%f);BSCine.step(1/30);BSCine.car(%f,%f)" % (k0 + f * 0.02, d, 1.0 + (9 - d) * 0.03))
      await pg.screenshot(path=out + '/%04d.jpg' % f, type='jpeg', quality=90)
  await b.close()
async def main():
  maps = R.sample(MAPS, 4); only = sys.argv[3] if len(sys.argv) > 3 else ''
  async with async_playwright() as p:
    if only == 'car':
      await shoot(p, R.choice(MAPS), 'car', OUT + '/car', 28); return
    for i, m in enumerate(maps): await shoot(p, m, 'road', OUT + '/m%d' % i, 56)
    await shoot(p, R.choice(MAPS), 'car', OUT + '/car', 28)
  open(OUT + '/maps.txt', 'w').write(' '.join(maps))
asyncio.run(main())
