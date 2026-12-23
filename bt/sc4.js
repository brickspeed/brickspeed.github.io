/* Brick Talk: real rounds of the game, only the camera is new */
(function(){
const S=window.__ST,F=__HF,T=THREE,PI=Math.PI,{E,mix,cl,k,eo,ei,nz}=S,SC=window.__SCN,TL=window.__TL;function add(n,o){o.f0=TL.sc[n][0];o.n=TL.sc[n][1];o.real=1;SC[n]=o}
const at=(c,a,d,y)=>[c.x+Math.sin(c.a+a)*d,(c.y||0)+y,c.z+Math.cos(c.a+a)*d],car=n=>F.cars().filter(c=>c.d.name===n)[0]||F.me();
/* the camera glides after a point instead of sitting on it */
function gl(c,k9,p,s){if(!c[k9])c[k9]=p.slice();for(let q=0;q<p.length;q++)c[k9][q]+=(p[q]-c[k9][q])*(s||.35);return c[k9]}
add('b2',{start(){F.start('blaze',{seed:7});F.to(+(window.__b2||62.35))},go(i,u,c){const m=F.me(),p=at(m,mix(.62,.30,E(u)),mix(8.4,7.2,E(u)),mix(2.3,3.0,E(u))),l=[m.x,(m.y||0)+2.4,m.z];const P=gl(c,'p',p,.6),L=gl(c,'l',l,.7);return S.hand([P[0],P[1],P[2],L[0],L[1],L[2],66,.05-.1*u],.05,51)}});
const ram=(sd,t0,who,o)=>({start(){F.start('blaze',{seed:sd});F.to(t0)},go(i,u,c){const m=F.me(),v=car(who),q=.42,p=at(m,(o.a==null?PI-.5:o.a),o.d||9.5,o.y||3.6),l=[mix(m.x,v.x,q),2.2+(m.y||0),mix(m.z,v.z,q)],P=gl(c,'p',p,.3),L=gl(c,'l',l,.45),h=o.hit||14,b=S.hand([P[0],P[1],P[2],L[0],L[1],L[2],mix(64,58,u),o.r||0],.06,52);return i>=h&&i<h+8?S.shake(b,.5*(1-(i-h)/8)):b}});
add('b3',ram(3,60.85,'LUCA',{hit:14}));add('b4',ram(7,41.95,'MAKS',{hit:14,a:PI+.55}));add('b5',ram(12,62.25,'NIK',{hit:14}));
/* Frostbite in a real race: the ice, and what it does to the others */
add('c2',{start(){F.start('frost',{mode:'race',seed:2,opts:{map:'frost',laps:3}});F.to(21.9);F.key(' ',true);F.key(' ',false)},go(i,u,c){const m=F.me(),p=at(m,mix(.34,.12,E(u)),mix(7.4,9.5,E(u)),mix(1.5,3.4,E(u))),l=at(m,PI,mix(.5,6,E(u)),1.0),P=gl(c,'p',p,.55),L=gl(c,'l',l,.6);return S.hand([P[0],P[1],P[2],L[0],L[1],L[2],mix(58,64,u),mix(.08,-.03,u)],.05,53)}});
add('c3',{start(){F.start('frost',{mode:'race',seed:2,opts:{map:'frost',laps:3}});F.to(21.9);F.key(' ',true);F.key(' ',false);F.to(+(window.__c3||23.0))},go(i,u,c){const v=F.cars().filter(q=>!q.me).sort((a,b)=>b.slip-a.slip);if(!c.v)c.v=car(window.__c3v||'SNOWMAN');const m=c.v,p=at(m,mix(.5,.1,E(u)),mix(9,8,u),mix(2.4,3.2,u)),l=[m.x,(m.y||0)+1,m.z],P=gl(c,'p',p,.25),L=gl(c,'l',l,.5);return S.hand([P[0],P[1],P[2],L[0],L[1],L[2],62,.06*Math.sin(S.t*5)],.08,54)}});
})();
