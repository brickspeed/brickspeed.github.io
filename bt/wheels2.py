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
 const W=B.max.x-B.min.x,hw=W/2,cx=(B.max.x+B.min.x)/2,cz0=(B.max.z+B.min.z)/2,y0=B.min.y,N=25,M=20,out=[];
 for(let k=0;k<4;k++){const h=H[k>>1];if(!h){out.push(null);continue}const s=k&1?1:-1,c={y:y0+h[1],z:cz0+h[0],a:h[2],b:h[3]},L=[];
  const add=(geo,idx,w9)=>{const a=geo.attributes.position,P=[new THREE.Vector3(),new THREE.Vector3(),new THREE.Vector3()],u=new THREE.Vector3(),w=new THREE.Vector3();for(let q=0;q<idx.length;q+=3){let mr=0,md=0;for(let e=0;e<3;e++){P[e].fromBufferAttribute(a,idx[q+e]);mr=Math.max(mr,Math.hypot((P[e].y-c.y)/c.a,(P[e].z-c.z)/c.b));md=Math.max(md,(hw-(P[e].x-cx)*s)/W)}if(mr>1.45||md>.5||md<0)continue;const A=u.subVectors(P[1],P[0]).cross(w.subVectors(P[2],P[0])).length()/2;L.push([w9,md,mr,A])}};
  body.forEach(m=>add(m.geometry,m.geometry.index.array,0));wh[k].traverse(m=>{if(m.isMesh&&m.geometry.index)add(m.geometry,m.geometry.index.array,1)});
  const D=new Float64Array(N);L.forEach(q=>{if(q[0]&&q[2]>.85)D[Math.min(N-1,Math.floor(q[1]/.5*N))]+=q[3]});const mx=Math.max(...D);let d1=0;for(let n=0;n<N;n++)if(D[n]>.18*mx)d1=(n+1)*.5/N;
  const rw=new Float64Array(M),rb=new Float64Array(M);L.forEach(q=>{if(q[1]<=d1&&q[2]>=.85)(q[0]?rw:rb)[Math.min(M-1,Math.floor((q[2]-.85)/.03))]+=q[3]});out.push([d1,[...rw],[...rb]])}
 return {o:out}}"""
async def main():
  async with async_playwright() as p:
    b,g=await road.boot(p,640,360,"localStorage.setItem('bs-season-seen','1');");await g.evaluate("()=>{window.__noR=1}")
    print('id axle | width of the tyre | area by farthest corner, 0.85 to 1.45 in steps of 0.03 (1.0 = my ellipse, cut at 1.03): W = with the wheel, B = left behind')
    for id in (only or [k for k in WH if WH[k]!='float']):
      try: r=await g.evaluate(JS,[id,WH[id]])
      except Exception as e: print(id,'error',str(e)[:120]);continue
      if not r or isinstance(r,str): print(id,r);continue
      for ax in (0,1):
        q=[r['o'][ax*2+k] for k in (0,1)]
        if not q[0]: continue
        rw=[(q[0][1][n]+q[1][1][n])/2 for n in range(20)];rb=[(q[0][2][n]+q[1][2][n])/2 for n in range(20)];m=max(rw+rb);T=sum(rw);dg=lambda L:''.join('.' if v/m<.02 else str(min(9,int(10*v/m))) for v in L)
        print('%-9s %s %.2f %.2f W %s B %s  left up to 1.09: %.0f%%  1.15: %.0f%%  1.21: %.0f%%  1.45: %.0f%% of the tyre'%(id,'FR'[ax],q[0][0],q[1][0],dg(rw),dg(rb),*[100*sum(rb[:n])/T for n in (8,10,12,20)]),flush=True)
    await b.close()
asyncio.run(main())
