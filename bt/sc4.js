/* Brick Talk: real rounds of the game, only the camera is new */
(function(){
const S=window.__ST,F=__HF,T=THREE,PI=Math.PI,{E,mix,cl,k,eo,ei,nz}=S,SC=window.__SCN,TL=window.__TL;function add(n,o){o.f0=TL.sc[n][0];o.n=TL.sc[n][1];o.real=1;SC[n]=o}
const at=(c,a,d,y)=>[c.x+Math.sin(c.a+a)*d,(c.y||0)+y,c.z+Math.cos(c.a+a)*d],car=n=>F.cars().filter(c=>c.d.name===n)[0];
/* the camera glides after a point instead of sitting on it */
function gl(c,k9,p,s){if(!c[k9])c[k9]=p.slice();for(let q=0;q<p.length;q++)c[k9][q]+=(p[q]-c[k9][q])*(s||.35);return c[k9]}
/* look for a moment twice, until the round really goes the same way again, then stop a bit before it */
function seek(c,name,st,from,drive,cond,pre){let last=-9,ok=0,T=null;const run=(end)=>{st();c.m={};F.to(from);for(let s=from;s<(end==null?from+45:end);s+=1/30){F.to(s);if(drive)drive(s,c.m);if(end==null&&cond(s,c.m))return s}return null};
 for(let n=0;n<4&&!ok;n++){T=run();if(T==null)break;if(Math.abs(T-last)<.05)ok=1;last=T}if(last<0){console.warn('SEEK '+name+' nothing');return}run(last-pre);c.T=last;console.warn('SEEK '+name+' at '+last.toFixed(2)+(ok?' sure':' not sure')+' '+(c.m.w||''))}
const len=c=>(c.lt||[]).length;
/* the game decides what happens: I only put the cars on their places and let them drive */
const put=(c,x,z,a,v)=>{c.x=x;c.z=z;c.a=a;if(c.va!=null)c.va=a;c.v=v;c.y=0;c.vy=0;c.air=false;c.steer=0;c.slip=0;c.m2Imm=0},go=(seed,ch)=>{F.start(ch||'blaze',{seed:seed});F.to(9.2)},by=id=>F.cars().filter(c=>!c.me&&c.ltCh&&c.ltCh.id===id)[0]||F.cars().filter(c=>!c.me&&!c.used)[0];
const pile=(c,n,g)=>{c.lt=[];for(let q=0;q<n;q++)c.lt.push(g&&q%g===g-1?5:(q*3+n)%5)},away=(keep)=>F.cars().forEach((c,n)=>{if(!c.me&&keep.indexOf(c)<0)put(c,-62+n*13,-64,0,3)});
/* b2: four presents in a row, all mine */
add('b2',{start(c){go(4);away([]);pile(F.me(),2);const Q=F.D().race().m2,t=F.D().t();for(let n=0;n<6;n++)Q.items.push({id:9000+n,k:n===3?5:(n*2+1)%5,x:-9+n*3.5,z:31+(n%2?.5:-.5),y:0,t0:t-3,tl:t-1,h:46,r:n})},go(i,u,c){const m=F.me(),p=at(m,mix(.55,.16,E(u)),mix(8.0,8.8,u),mix(1.7,2.7,E(u))),P=gl(c,'p',p,.8),L=gl(c,'l',[m.x+.6,2.5,m.z],.8);return S.hand([P[0],P[1],P[2],L[0],L[1],L[2],66,mix(.07,-.06,u)],.05,51)},
 pre(i,c){put(F.me(),-15+i*.80,31,PI/2,24)}});
/* b3: from the side, the ship behind us */
add('b3',{start(c){go(5);c.v=by('reindeer');away([c.v]);pile(c.v,11,5);pile(F.me(),2);c.h=99},go(i,u,c){const m=F.me(),v=c.v,d=Math.hypot(m.x-v.x,m.z-v.z);if(c.h===99&&d<4.3){c.h=i;console.warn('SEEK hit '+c.f0+' + '+i)}const b=S.hand([mix(-4.6,-1.4,E(u)),mix(2.6,3.4,u),mix(44.5,42.0,E(u)),mix(-1.6,1.6,E(u)),mix(3.6,4.4,u),27,58,mix(-.05,.04,u)],.07,52);return i>=c.h&&i<c.h+9?S.shake(b,.6*(1-(i-c.h)/9)):b},
 pre(i,c){const m=F.me();if(c.h===99){put(m,-12.4+i*.86,28.2,PI/2,25);put(c.v,2.6,26.6+i*.09,.25,4)}}});
/* b4: towards the lens, from behind into the sleigh */
add('b4',{start(c){go(6);c.v=by('santa');away([c.v]);pile(c.v,14,4);pile(F.me(),6);c.h=99},go(i,u,c){const m=F.me(),v=c.v,d=Math.hypot(m.x-v.x,m.z-v.z);if(c.h===99&&d<4.6){c.h=i;console.warn('SEEK hit '+c.f0+' + '+i)}const b=S.hand([mix(4.2,3.2,E(u)),mix(1.5,2.1,u),mix(43.5,42.5,E(u)),mix(-.4,.2,E(u)),mix(5.0,4.6,u),28,62,mix(.06,-.03,u)],.07,55);return i>=c.h&&i<c.h+9?S.shake(b,.7*(1-(i-c.h)/9)):b},
 pre(i,c){const m=F.me();if(c.h===99){put(m,-2.8+i*.24,14.6+i*.9,.20,27);put(c.v,.2,28.4+i*.10,.12,5)}}});
/* b5: my own tower, the others want it back */
add('b5',{start(c){go(7);const L=F.cars().filter(q=>!q.me).slice(0,4);c.L=L;away(L);pile(F.me(),31,4);L.forEach((q,n)=>pile(q,1+n%3))},go(i,u,c){const m=F.me(),p=at(m,mix(.34,-.10,E(u)),mix(8.2,9.4,u),mix(1.5,1.9,u)),P=gl(c,'p',p,.75),L=gl(c,'l',[m.x,3.7,m.z],.75);return S.hand([P[0],P[1],P[2],L[0],L[1],L[2],68,mix(-.09,.06,u)],.06,56)},
 pre(i,c){const m=F.me();if(i<22){put(m,-19+i*.82,35+Math.sin(i*.2)*1.1,PI/2-Math.cos(i*.2)*.20,25);m.m2Imm=1e9;c.L.forEach((q,n)=>put(q,-26.5-n*3.4+i*.84,35+[-2.4,2.2,.2,3.9][n]+Math.sin(i*.25+n)*.6,PI/2,25))}}});
/* Frostbite on the road: he lays the ice, the others drive on it */
const TK={};function track(){if(TK.k0!=null)return TK;const B=window.BSCine,N=B.N(),m=F.me(),A=[];for(let q=0;q<N;q++){B.place(q);A.push([m.x,m.z,m.a])}TK.N=N;TK.A=A;TK.ds=Math.hypot(A[11][0]-A[10][0],A[11][1]-A[10][1]);const n=Math.round(85/TK.ds);let best=1e9;for(let q=0;q<N;q+=3){let s=0,w=A[q][2];for(let e=1;e<n;e+=2){const d=A[(q+e)%N][2];let f=Math.abs(d-w);f=Math.min(f,Math.abs(f-2*PI));s=Math.max(s,f)}if(s<best){best=s;TK.k0=q}}console.warn('SEEK track straight at '+TK.k0+' of '+N+' ds '+TK.ds.toFixed(2)+' bend '+best.toFixed(3));return TK}
const onT=(c,m,lat,v)=>{const t=TK,q=((Math.round(t.k0+m/t.ds))%t.N+t.N)%t.N,p=t.A[q];c.k=q;c.x=p[0]+Math.cos(p[2])*lat;c.z=p[1]-Math.sin(p[2])*lat;c.a=p[2];if(c.va!=null)c.va=p[2];c.v=v;c.slip=0;c.prog=(c.lap||0)*t.N+q;c.lane=c.laneT=lat;c.steer=0;c.sc=false};
const road=(c)=>{F.start('frost',{mode:'race',seed:5,opts:{map:'frost',laps:3}});F.to(10);track();const FC=(window.BSChars.filter(h=>h.id==='frost')[0]||{}).col,L=F.cars().filter(q=>!q.me).sort((a,b)=>(a.d.hex===FC)-(b.d.hex===FC));c.L=L;console.warn('SEEK '+L.map(q=>q.d.name+(q.d.hex===FC?'=FROST':'')).join(' '));onT(F.me(),0,-.4,27);[[-9,-.6],[-13.5,.9],[-18.5,-1.2],[-24,.6],[40,1]].forEach((p,n)=>L[n]&&onT(L[n],p[0],p[1],27))};
const key=()=>{F.D().race().cd=0;F.key(' ',true);F.key(' ',false)};
add('c2',{start(c){road(c);F.step(4);key()},go(i,u,c){const m=F.me(),p=at(m,mix(.42,.16,E(u)),mix(7.6,10.5,E(u)),mix(1.5,3.9,E(u))),l=at(m,PI,mix(.2,8,E(u)),1.1),P=gl(c,'p',p,.8),L=gl(c,'l',l,.8),fx=L[0]-P[0],fz=L[2]-P[2],fl=Math.hypot(fx,fz)||1,sh=mix(.75,.2,u);return S.hand([P[0],P[1],P[2],L[0]+fz/fl*sh,L[1],L[2]-fx/fl*sh,mix(58,60,u),mix(.08,-.03,u)],.04,53)}});
/* c3: he races past us, behind him everybody spins */
add('c3',{start(c){road(c);const L=c.L;[[-7,1.6],[-11.5,-2.6],[-15.5,.6],[-20.5,3.0]].forEach((p,n)=>L[n]&&onT(L[n],p[0],p[1],27));F.step(4);key();F.step(50);const M=c.m0=((F.me().k-TK.k0+TK.N)%TK.N)*TK.ds;[[-5.5,2.0],[-9.5,-2.5],[-14,.9],[-18.5,-1.6]].forEach((p,n)=>L[n]&&onT(L[n],M+p[0],p[1],26));if(L[4])onT(L[4],M-60,0,20);c.sp=L.slice(0,4).map((q,n)=>({c:q,w:[7.6,-6.4,8.6,-7.2][n],m:[-5,-9.5,-14,-18.5][n],l:[.9,-2.1,.6,-1.4][n],a:[0,.5,-.4,.8][n]}));console.warn('SEEK c3 he is at '+M.toFixed(1))},
 pre(i,c){const t=F.D().t();c.sp.forEach((q,n)=>{const s=i/30,d=Math.max(0,s-.07*n);onT(q.c,c.m0+q.m+27*s-4.6*s*s,q.l+Math.sin(d*4.4+n)*.8*Math.min(1,d*3),22);q.c.a+=q.a*Math.min(1,s*6)+q.w*d*(1-.14*d);q.c.slip=t+.3;q.c.slipType='ice'})},
 go(i,u,c){const T9=TK,g=(m,lat,y)=>{const q=((Math.round(T9.k0+m/T9.ds))%T9.N+T9.N)%T9.N,p=T9.A[q];return[p[0]+Math.cos(p[2])*lat,y,p[1]-Math.sin(p[2])*lat]};
  const e=E(u),P=g(c.m0+mix(13,21,e),mix(4.6,4.0,e),mix(1.9,3.1,e)),L=g(c.m0+mix(1,9,e),mix(.4,.2,e),mix(1.2,.8,e));return S.hand([P[0],P[1],P[2],L[0],L[1],L[2],mix(60,56,u),mix(.06,-.04,u)],.08,54)}});
})();
