/* ---- DETAIL PASS (owner 18 Dec: "add more detail to everything") ----
   DETAIL(root): every plain MeshStandardMaterial (no texture yet) under root gets a procedural surface:
   wood grain on wood-coloured parts, painted plaster on walls, brushed metal on metal, and grime + scratches + wear
   on everything else. The texture is greyscale-ish, so it multiplies the original colour (colours stay on model).
   Tiling follows each mesh's size so a 60-unit bench and a 1-unit screw both look right.
   Skips: meshes with userData.noDetail (set on cars), textured, transparent, emissive-glowing and basic materials.
   Needs T, canvasTex, rng, PI from the episode helpers. */
var DT={};
function dtGrime(){return canvasTex(256,256,function(c,w,h){var r=rng(71);c.fillStyle='#ececec';c.fillRect(0,0,w,h);
  for(var i=0;i<7000;i++){var v=r();c.fillStyle='rgba('+(v<.6?'40,32,26':'255,255,255')+','+(r()*.07)+')';c.fillRect(r()*w,r()*h,1+r()*2,1+r()*2)}
  for(var i=0;i<18;i++){var x=r()*w,y=r()*h,rad=8+r()*40,g=c.createRadialGradient(x,y,0,x,y,rad);g.addColorStop(0,'rgba(60,45,30,'+(.06+r()*.12)+')');g.addColorStop(1,'rgba(60,45,30,0)');c.fillStyle=g;c.fillRect(x-rad,y-rad,rad*2,rad*2)}
  c.lineCap='round';for(var i=0;i<40;i++){c.strokeStyle='rgba(255,255,255,'+(.08+r()*.18)+')';c.lineWidth=.5+r();var x=r()*w,y=r()*h,a=r()*PI,L=4+r()*26;c.beginPath();c.moveTo(x,y);c.lineTo(x+Math.cos(a)*L,y+Math.sin(a)*L);c.stroke()}
  var g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(.85,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(30,20,10,.18)');c.fillStyle=g;c.fillRect(0,0,w,h)})}
function dtWood(){return canvasTex(512,256,function(c,w,h){var r=rng(23);c.fillStyle='#f0e2cf';c.fillRect(0,0,w,h);
  for(var y=0;y<h;y+=1){var k=.5+.5*Math.sin(y*.18+Math.sin(y*.031)*6);c.fillStyle='rgba(110,60,25,'+(.05+.14*k*k)+')';c.fillRect(0,y,w,1)}
  for(var i=0;i<14;i++){var x=r()*w,y=r()*h;c.strokeStyle='rgba(90,45,15,.35)';c.lineWidth=1.2;c.beginPath();c.ellipse(x,y,10+r()*16,3+r()*4,0,0,PI*2);c.stroke();c.beginPath();c.ellipse(x,y,4+r()*5,1.5,0,0,PI*2);c.stroke()}
  for(var x=0;x<w;x+=128){c.fillStyle='rgba(40,20,5,.35)';c.fillRect(x,0,2,h)}
  for(var i=0;i<3000;i++){c.fillStyle='rgba(60,30,10,'+(r()*.08)+')';c.fillRect(r()*w,r()*h,1+r()*3,1)}
  for(var i=0;i<25;i++){c.strokeStyle='rgba(255,255,255,'+(.1+r()*.15)+')';c.lineWidth=.6;var x=r()*w,y=r()*h;c.beginPath();c.moveTo(x,y);c.lineTo(x+r()*30-15,y+r()*8-4);c.stroke()}})}
function dtPlaster(){return canvasTex(256,256,function(c,w,h){var r=rng(57);c.fillStyle='#e9e9ee';c.fillRect(0,0,w,h);
  for(var i=0;i<9000;i++){var v=r();c.fillStyle='rgba('+(v<.5?'30,30,40':'255,255,255')+','+(r()*.06)+')';c.fillRect(r()*w,r()*h,1+r()*2,1+r()*2)}
  for(var i=0;i<10;i++){var x=r()*w,y=r()*h;var g=c.createLinearGradient(x,y,x,y+60+r()*120);g.addColorStop(0,'rgba(40,40,50,.10)');g.addColorStop(1,'rgba(40,40,50,0)');c.fillStyle=g;c.fillRect(x,y,3+r()*10,200)}
  c.strokeStyle='rgba(40,40,50,.18)';c.lineWidth=1;for(var i=0;i<5;i++){var x=r()*w,y=r()*h;c.beginPath();c.moveTo(x,y);for(var k=0;k<6;k++){x+=r()*14-7;y+=r()*12;c.lineTo(x,y)}c.stroke()}})}
function dtMetal(){return canvasTex(256,256,function(c,w,h){var r=rng(13);c.fillStyle='#e8eaee';c.fillRect(0,0,w,h);
  for(var y=0;y<h;y++){c.fillStyle='rgba('+(r()<.5?'0,0,0':'255,255,255')+','+(r()*.06)+')';c.fillRect(0,y,w,1)}
  for(var i=0;i<30;i++){c.strokeStyle='rgba(255,255,255,'+(.1+r()*.2)+')';c.lineWidth=.6;var x=r()*w,y=r()*h,a=r()*PI;c.beginPath();c.moveTo(x,y);c.lineTo(x+Math.cos(a)*20,y+Math.sin(a)*20);c.stroke()}
  for(var i=0;i<6;i++){var x=r()*w,y=r()*h,g=c.createRadialGradient(x,y,0,x,y,20);g.addColorStop(0,'rgba(20,20,20,.12)');g.addColorStop(1,'rgba(20,20,20,0)');c.fillStyle=g;c.fillRect(x-20,y-20,40,40)}})}
function DETAIL(root){
  DT.g=DT.g||dtGrime();DT.w=DT.w||dtWood();DT.p=DT.p||dtPlaster();DT.m=DT.m||dtMetal();
  [DT.g,DT.w,DT.p,DT.m].forEach(function(t){t.wrapS=t.wrapT=T.RepeatWrapping});
  var hsl={},n=0,cache={};
  root.traverse(function(o){
    if(!o.isMesh||o.userData.noDetail)return;var p=o;while(p){if(p.userData&&p.userData.noDetail)return;p=p.parent}
    var m=o.material;if(!m||Array.isArray(m)||m.type!=='MeshStandardMaterial'||m.map||m.transparent)return;
    if(m.emissiveIntensity>.5&&(m.emissive.r+m.emissive.g+m.emissive.b)>.3)return;
    m.color.getHSL(hsl);var kind=m.metalness>.5?'m':(hsl.h>.03&&hsl.h<.12&&hsl.s>.3&&hsl.l<.5)?'w':(hsl.h>.55&&hsl.h<.7&&hsl.l<.35&&m.roughness>.8)?'p':'g';
    if(!o.geometry.boundingBox)o.geometry.computeBoundingBox();var b=o.geometry.boundingBox,sx=(b.max.x-b.min.x)*o.scale.x,sy=(b.max.y-b.min.y)*o.scale.y,sz=(b.max.z-b.min.z)*o.scale.z;
    var big=Math.max(sx,sy,sz),rep=Math.max(1,Math.round(big/(kind==='w'?14:kind==='p'?9:5)));
    var key=kind+rep,tex=cache[key];if(!tex){tex=DT[kind].clone();tex.needsUpdate=true;tex.repeat.set(rep,kind==='w'?Math.max(1,Math.round(rep/3)):rep);cache[key]=tex}
    var mm=m.clone();mm.map=tex;if(kind==='m')mm.roughness=Math.max(.25,m.roughness);o.material=mm;n++});
  return n}
