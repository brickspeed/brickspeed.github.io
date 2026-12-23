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
/* I take three presents one after the other */
add('b2',{start(c){seek(c,'b2',()=>F.start('blaze',{seed:7}),50,null,(s,m)=>{const n=len(F.me());m.p=(m.p||[]).filter(q=>q>s-1);if(m.n!=null&&n>m.n)m.p.push(s);m.n=n;return m.p.length>=3&&n>=6},.72)},
 go(i,u,c){const m=F.me(),p=at(m,mix(.62,.30,E(u)),mix(8.4,7.2,E(u)),mix(2.3,3.0,E(u))),l=[m.x,(m.y||0)+2.4,m.z];const P=gl(c,'p',p,.6),L=gl(c,'l',l,.7);return S.hand([P[0],P[1],P[2],L[0],L[1],L[2],66,.05-.1*u],.05,51)}});
/* I ram somebody, his tower breaks */
const ram=(name,sd,from,min,o)=>({start(c){seek(c,name,()=>F.start('blaze',{seed:sd}),from,null,(s,m)=>{const me=F.me();let r=false;F.cars().forEach(v=>{if(v.me)return;const n=len(v);if(m[v.pid]!=null&&n<=m[v.pid]-min&&Math.hypot(v.x-me.x,v.z-me.z)<5.2){r=true;m.w=v.d.name}m[v.pid]=n});return r},.46)},
 go(i,u,c){const m=F.me(),v=car(c.m.w)||m;if(!c.v){c.v=v;c.s=((v.x-m.x)*Math.cos(m.a)-(v.z-m.z)*Math.sin(m.a))>0?-1:1}const w=c.v,q=.45,p=at(m,PI+c.s*(o.a||.6),o.d||9.5,o.y||3.4),l=[mix(m.x,w.x,q),2.3+(m.y||0),mix(m.z,w.z,q)],P=gl(c,'p',p,.3),L=gl(c,'l',l,.45),h=14,b=S.hand([P[0],P[1],P[2],L[0],L[1],L[2],mix(64,56,u),(o.r||0)],.06,52);return i>=h&&i<h+8?S.shake(b,.5*(1-(i-h)/8)):b}});
add('b3',ram('b3',3,48,4,{a:.7,y:3.0}));add('b4',ram('b4',7,34,3,{a:.45,y:4.4,d:10}));add('b5',ram('b5',12,50,3,{a:.9,y:2.6,d:8.6}));
/* Frostbite in a real race: the ice, and what it does to the others */
const R=()=>F.D().race(),ice=(s,m)=>{const me=F.me();if(R().cd<=0&&s-(m.l||0)>1){const n=F.cars().filter(c=>{if(c===me)return false;const dx=c.x-me.x,dz=c.z-me.z,f=dx*Math.sin(me.a)+dz*Math.cos(me.a);return f<-3&&f>-22&&Math.hypot(dx,dz)<24}).length;if(n>=2){F.key(' ',true);F.key(' ',false);m.l=s;m.u=s}}};
const slips=(m)=>{const L=[];F.cars().forEach(c=>{const on=c.slip>F.D().t();if(on&&!(m.s||(m.s={}))[c.pid])L.push(c);(m.s||(m.s={}))[c.pid]=on});return L};
add('c2',{start(c){seek(c,'c2',()=>F.start('frost',{mode:'race',seed:5,opts:{map:'frost',laps:3}}),24,ice,(s,m)=>{const L=slips(m).filter(q=>Math.hypot(q.x-F.me().x,q.z-F.me().z)<12);if(L[0]&&m.u&&s-m.u<1.3){m.w=L[0].d.name;return true}},.78)},
 go(i,u,c){ice(c.T-.78+i/30,c.m);const m=F.me(),p=at(m,mix(.36,.10,E(u)),mix(7.0,8.8,E(u)),mix(1.4,3.6,E(u))),l=at(m,PI,mix(.3,6.5,E(u)),1.0),P=gl(c,'p',p,.6),L=gl(c,'l',l,.6);return S.hand([P[0],P[1],P[2],L[0],L[1],L[2],mix(56,64,u),mix(.08,-.03,u)],.05,53)}});
add('c3',{start(c){seek(c,'c3',()=>F.start('frost',{mode:'race',seed:5,opts:{map:'frost',laps:3}}),8,ice,(s,m)=>{const L=slips(m).filter(q=>!q.me);if(!m.q)m.q=[];L.forEach(q=>m.q.push([s,q.d.name]));m.q=m.q.filter(q=>q[0]>s-.35);if(m.q.length>=2){m.w=m.q[0][1];m.w2=m.q[1][1];return true}},.40)},
 go(i,u,c){ice(c.T-.4+i/30,c.m);const a=car(c.m.w)||F.me(),b=car(c.m.w2)||a;if(!c.d){c.d=F.me()}const mx=[mix(a.x,b.x,.5),mix(a.z,b.z,.5)],p=at(a,mix(.55,.2,E(u)),mix(10.5,9,u),mix(2.6,3.4,u)),P=gl(c,'p',p,.22),L=gl(c,'l',[mix(a.x,mx[0],.5),(a.y||0)+1,mix(a.z,mx[1],.5)],.5);return S.hand([P[0],P[1],P[2],L[0],L[1],L[2],64,.06*Math.sin(S.t*5)],.08,54)}});
})();
