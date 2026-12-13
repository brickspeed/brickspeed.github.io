# Films an episode cutscene headless from the tester build. The episode script (e.g. ep1.js) is injected
# into the tester page after the game has loaded, so the live game code is not changed.
# Usage: film.py EPISODE.js OUTDIR FPS SCALE FRAMES      FRAMES: "all" | "250" | "0-120" | "10,250,400"
#   SCALE 1 -> 540x960, 2 -> 1080x1920. Needs: python3 -m http.server 8777 (repo root) running.
import asyncio, sys, os, json
from playwright.async_api import async_playwright
EP, OUT, FPS, SCALE, FR = sys.argv[1], sys.argv[2], float(sys.argv[3]), float(sys.argv[4]), sys.argv[5]
HERE = os.path.dirname(os.path.abspath(__file__))
THREE = open(os.path.join(HERE, '..', 'promo', 'three.min.js'), 'rb').read()
# hosts let through for the real Higgsfield GLB cars: the GLTFLoader (jsdelivr) and the two GLB CDNs
ALLOW = ('cdn.jsdelivr.net', 'd8j0ntlcm91z4.cloudfront.net', 'd2ol7oe51mr4n9.cloudfront.net')
GLB_IDS = tuple(os.environ.get('EP_GLBS', 'x,blaze,shifter').split(','))  # e.g. EP_GLBS=x,blaze,shifter,techno,hunter
# waits for each GLB with BSGLB.get; resolves with the ids that arrived (BSGLB.get never calls back on failure, so it times out)
PRELOAD = """(ids)=>new Promise(res=>{var ok=[],n=0,done=false;function fin(){if(!done){done=true;res(ok)}}
  if(!window.BSGLB){fin();return}setTimeout(fin,60000);
  ids.forEach(function(id){try{BSGLB.get(id,function(){ok.push(id);if(++n===ids.length)fin()})}catch(e){console.error('EP1 preload',id,e)}})})"""

async def main():
  os.makedirs(OUT, exist_ok=True)
  async with async_playwright() as p:
    px = os.environ.get('HTTPS_PROXY') or os.environ.get('https_proxy')  # Chromium ignores the env proxy unless told
    b = await p.chromium.launch(args=['--use-gl=swiftshader', '--enable-webgl', '--ignore-gpu-blocklist'],
                                proxy={'server': px, 'bypass': 'localhost,127.0.0.1'} if px else None)
    ctx = await b.new_context(viewport={'width': 540, 'height': 960}, device_scale_factor=SCALE)
    await ctx.add_init_script("localStorage.setItem('bsTut','2');localStorage.setItem('bs-toon','1')")
    pg = await ctx.new_page()
    pg.on('console', lambda m: print('[page]', m.text) if m.type in ('error',) or 'EP1' in m.text else None)
    async def rt(r):
      u = r.request.url
      if 'three' in u and 'localhost' not in u and 'GLTF' not in u: await r.fulfill(body=THREE, content_type='application/javascript')
      elif 'localhost' in u or any(h in u.split('/')[2] for h in ALLOW): await r.continue_()
      else: await r.abort()
    await pg.route('**/*', rt)
    await pg.goto('http://localhost:8777/tester/#lobby', wait_until='domcontentloaded')
    for k in range(90):
      await pg.wait_for_timeout(1000)
      if await pg.evaluate("!!(window.BSMakeCar&&window.THREE)"): break
    await pg.wait_for_timeout(1500)
    got = await pg.evaluate(PRELOAD, list(GLB_IDS))
    print('glb', ','.join(got) or 'none', '(brick cars for: %s)' % ','.join(i for i in GLB_IDS if i not in got) if len(got) < len(GLB_IDS) else '')
    await pg.add_script_tag(content=open(EP).read())
    info = await pg.evaluate("EP.init()")
    print('init', json.dumps(info))
    dur = await pg.evaluate("EP.DUR")
    n = int(round(dur * FPS))
    if FR == 'all': frames = list(range(n))
    elif '-' in FR: a, c = FR.split('-'); frames = list(range(int(a), int(c) + 1))
    else: frames = [int(x) for x in FR.split(',')]
    for f in frames:
      await pg.evaluate("EP.render(%f)" % (f / FPS))
      await pg.screenshot(path=os.path.join(OUT, '%04d.jpg' % f), type='jpeg', quality=92)
    await b.close()
asyncio.run(main())
