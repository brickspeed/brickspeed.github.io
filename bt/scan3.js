/* where do cars slip on Frostbite's ice in a real race? */
const F=__HF,out={};window.BSNoCards=1;await F.clock();await F.wait(['frost']);
for(const sd of [2,5,9]){F.start('frost',{mode:'race',seed:sd,opts:{map:'frost',laps:3}});const D=F.D(),R=()=>D.race();F.to(8);const ev=[],sl={};let last=0;
 for(let s=8;s<75;s+=1/30){F.to(s);const m=F.me(),L=F.cars();if(R().cd<=0&&s-last>1){const n=L.filter(c=>{if(c===m)return false;const dx=c.x-m.x,dz=c.z-m.z,f=dx*Math.sin(m.a)+dz*Math.cos(m.a);return f<-3&&f>-22&&Math.hypot(dx,dz)<24}).length;if(n>=2||n>=1&&s-last>25){F.key(' ',true);F.key(' ',false);last=s;ev.push('USE@'+s.toFixed(1)+' behind '+n+' v'+Math.round(m.v))}}
  L.forEach(c=>{const on=c.slip>D.t();if(on&&!sl[c.pid])ev.push('SLIP@'+s.toFixed(1)+' '+c.d.name+' '+Math.hypot(c.x-m.x,c.z-m.z).toFixed(0)+'m v'+Math.round(c.v)+(c.slipType||''));sl[c.pid]=on})}
 out['s'+sd]=ev.join(' | ')}
return out
