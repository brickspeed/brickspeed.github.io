# wheels.py [ids] : how wide are the tyres of every model, and does the cutter take all of it?
import sys,os,re,json,asyncio
sys.path.insert(0,os.environ.get('RP','/home/user/claude/work'));only=sys.argv[1].split(',') if len(sys.argv)>1 else None;sys.argv=['x','tester','640','360','g']
from playwright.async_api import async_playwright
import road
s=open(os.path.join(os.path.dirname(road.P.rstrip('/')),'gh_brickspeed.github.io/tester/index.html'),encoding='utf8').read()
i=s.index('var WH={');t=s[i+7:s.index('};',i)+1];WH=json.loads(re.sub(r"'float'",'"float"',re.sub(r'(\w+):',r'"\1":',t)).replace('-.','-0.').replace('[.','[0.').replace(',.',',0.'))
for m in re.finditer(r"WH\.(\w+)=(\[\[.*?\]\]|'float')",s): WH[m.group(1)]='float' if 'float' in m.group(2) else json.loads(m.group(2).replace('-.','-0.').replace('[.','[0.').replace(',.',',0.'))
JS="""async ([id,H])=>{const t=await Promise.race([new Promise(k=>BSGLB.get(id,k)),new Promise(r=>setTimeout(()=>r(null),60000))]);if(!t)return null;let R=null;t.traverse(o=>{if(!R&&o.children.some(c=>c.name==='glbwheel'))R=o});if(!R)return 'no wheels';
 const B=new THREE.Box3(),body=R.children.filter(c=>c.isMesh),wh=R.children.filter(c=>c.name==='glbwheel');body.forEach(m=>{const a=m.geometry.attributes.position;const v=new THREE.Vector3();for(let i=0;i<a.count;i++)B.expandByPoint(v.fromBufferAttribute(a,i))});
 const W=B.max.x-B.min.x,hw=W/2,cx=(B.max.x+B.min.x)/2,cz0=(B.max.z+B.min.z)/2,y0=B.min.y,N=25,out=[];
 for(let k=0;k<4;k++){const h=H[k>>1];if(!h){out.push(null);continue}const s=k&1?1:-1,c={y:y0+h[1],z:cz0+h[0],a:h[2],b:h[3]},tb=new Float64Array(N),tw=new Float64Array(N),ib=new Float64Array(N),iw=new Float64Array(N);
  const add=(geo,idx,T,I)=>{const a=geo.attributes.position,P=[new THREE.Vector3(),new THREE.Vector3(),new THREE.Vector3()],u=new THREE.Vector3(),w=new THREE.Vector3();for(let q=0;q<idx.length;q+=3){for(let e=0;e<3;e++)P[e].fromBufferAttribute(a,idx[q+e]);const x=(P[0].x+P[1].x+P[2].x)/3,y=(P[0].y+P[1].y+P[2].y)/3,z=(P[0].z+P[1].z+P[2].z)/3,d=(hw-(x-cx)*s)/W;if(d<0||d>=.5)continue;const r=Math.hypot((y-c.y)/c.a,(z-c.z)/c.b);if(r>1.06)continue;const A=u.subVectors(P[1],P[0]).cross(w.subVectors(P[2],P[0])).length()/2;(r>.82?T:I)[Math.floor(d/.5*N)]+=A}};
  body.forEach(m=>add(m.geometry,m.geometry.index.array,tb,ib));wh[k].traverse(m=>{if(m.isMesh&&m.geometry.index)add(m.geometry,m.geometry.index.array,tw,iw)});out.push([tb,tw,ib,iw].map(q=>[...q]))}
 return {W:W,H:B.max.y-B.min.y,L:B.max.z-B.min.z,o:out}}"""
async def main():
  async with async_playwright() as p:
    b,g=await road.boot(p,640,360,"localStorage.setItem('bs-season-seen','1');");await g.evaluate("()=>{window.__noR=1}")
    print('id axle | tread per 2% of the width from outside to the middle: B = left in the body, W = moved with the wheel | cut at 30%')
    for id in (only or [k for k in WH if WH[k]!='float']):
      try: r=await g.evaluate(JS,[id,WH[id]])
      except Exception as e: print(id,'error',str(e)[:120]);continue
      if not r or isinstance(r,str): print(id,r);continue
      for ax in (0,1):
        q=[r['o'][ax*2+k] for k in (0,1)]
        if not q[0]: continue
        S=lambda j:[(q[0][j][n]+q[1][j][n])/2 for n in range(25)]
        tb,tw,ib,iw=S(0),S(1),S(2),S(3);m=max(max(tb[n]+tw[n] for n in range(25)),1e-6);dg=lambda L:''.join('.' if v/m<.03 else str(min(9,int(10*v/m))) for v in L)
        lost=sum(tb[:25])/max(1e-6,sum(tb)+sum(tw));print('%-9s %s W%.2f  B %s  W %s  inside B %s W %s  left %.0f%%'%(id,'FR'[ax],r['W'],dg(tb),dg(tw),dg(ib),dg(iw),100*lost),flush=True)
    await b.close()
asyncio.run(main())
