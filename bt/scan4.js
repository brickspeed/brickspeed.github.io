/* the ice moment again, with the real models: seed 2, frost on the frost track */
const F=__HF,out={};window.BSNoCards=1;await F.clock();await F.wait(['frost']);
for(const sd of [2,9,5]){F.start('frost',{mode:'race',seed:sd,opts:{map:'frost',laps:3}});const D=F.D(),R=()=>D.race();F.to(8);const ev=[F.cars().map(c=>c.d.name).join()],sl={};let last=0;
 for(let s=8;s<48;s+=1/30){F.to(s);const m=F.me(),L=F.cars();if(R().cd<=0&&s-last>1){const n=L.filter(c=>{if(c===m)return false;const dx=c.x-m.x,dz=c.z-m.z,f=dx*Math.sin(m.a)+dz*Math.cos(m.a);return f<-3&&f>-22&&Math.hypot(dx,dz)<24}).length;if(n>=2){F.key(' ',true);F.key(' ',false);last=s;ev.push('USE@'+s.toFixed(1)+' behind '+n+' v'+Math.round(m.v)+' '+Math.round(m.x)+','+Math.round(m.z))}}
  L.forEach(c=>{const on=c.slip>D.t();if(on&&!sl[c.pid])ev.push('SLIP@'+s.toFixed(1)+' '+c.d.name+' '+Math.hypot(c.x-m.x,c.z-m.z).toFixed(0)+'m');sl[c.pid]=on})}
 out['s'+sd]=ev.slice(0,16).join(' | ')}
return out
