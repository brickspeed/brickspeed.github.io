import sys,re
src,dst,build=sys.argv[1],sys.argv[2],sys.argv[3]
s=open(src,encoding='utf-8',newline='').read();n0=len(s)
def rep(old,new,count=1):
    global s
    c=s.count(old)
    if c!=count: raise SystemExit('expected %d got %d for: %s'%(count,c,old[:140]))
    s=s.replace(old,new)
def cut(a,b,new):
    """replace everything from a up to (not including) b"""
    global s
    if s.count(a)!=1: raise SystemExit('start not unique: %d %s'%(s.count(a),a[:120]))
    i=s.index(a);j=s.index(b,i);s=s[:i]+new+s[j:]

# ---------- 1. reward pop-ups: everything scales with the screen, several things stand next to each other ----------
cut("function wtRewardFx(icon,txt,prem)","function passTicket()",r"""var RWK={COINS:['coin','COINS','c'],POWER:['pp','POWER POINTS','pp'],GEMS:['gem','GEMS','gems']};
/* q: t title, s small line under the name, bg background, cb what happens when you close it (then it waits for your tap) */
function wtRewardFx(icon,txt,prem,q){q=q||{};var o=document.createElement('div'),T0=String(txt||'').toUpperCase(),L=T0.split(' + ').map(function(x){var m=x.match(/^(\d+) (COINS|POWER|GEMS)$/);return m&&[RWK[m[2]],m[1]]}),all=L.every(Boolean),two=all&&L.length>1;
  o.className='wt-rfx'+(prem?' prem':'')+(two?' two':'');if(q.bg)o.style.background=q.bg;
  o.innerHTML='<div class="rays"></div><div class="glow"></div><h2>'+(q.t||(all&&!two?L[0][0][1]:prem?'PREMIUM REWARD':'REWARD'))+'</h2><div class="its">'+(all?L.map(function(x){return '<div><div class="it">'+IC(x[0][0],150)+'</div><b>x '+x[1]+'</b>'+(two?'<em>'+x[0][1]+'</em>':'')+'</div>'}).join(''):'<div><div class="it">'+icon+'</div><b>'+T0+'</b>'+(q.s?'<em>'+q.s+'</em>':'')+'</div>')+'</div><small>TAP TO '+(q.cb?'CLOSE':'CONTINUE')+'</small>';
  for(var i=0;i<18;i++){var sp=document.createElement('i');sp.className='sp';sp.style.setProperty('--r',(i*20)+'deg');sp.style.setProperty('--d',(90+Math.random()*90)+'px');sp.style.animationDelay=(.15+Math.random()*.2)+'s';o.appendChild(sp)}
  document.body.appendChild(o);var t0=Date.now(),end=0,close=function(){if(end||Date.now()-t0<450)return;end=1;o.classList.add('out');setTimeout(function(){o.remove()},380);if(q.cb)q.cb();
   /* it flies to its counter */if(all)L.forEach(function(x,k){setTimeout(function(){flyRes(x[0][2],+x[1])},150+k*260)})};
  o.addEventListener('click',close);if(!q.cb)setTimeout(close,2600)}
(function(){var st=document.createElement('style');st.textContent=
 '.wt-rfx{--a:min(45vh,42vw,240px);position:fixed;inset:0;z-index:9900;box-sizing:border-box;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:clamp(6px,2.4vh,18px);padding:max(12px,env(safe-area-inset-top)) max(14px,env(safe-area-inset-right)) calc(max(6px,env(safe-area-inset-bottom)) + clamp(26px,9vh,54px)) max(14px,env(safe-area-inset-left));overflow:hidden;cursor:pointer;background:radial-gradient(circle at 50% 50%,#3a9bff 0%,#1f6fe8 45%,#0d3fae 100%);color:#fff;font-family:"Lilita One",BSE,system-ui;text-align:center;animation:rfxIn .25s ease-out}.wt-rfx.two{--a:min(38vh,32vw,200px)}'
+'.wt-rfx .rays{position:absolute;left:50%;top:45%;width:150vmax;height:150vmax;margin:-75vmax 0 0 -75vmax;background:repeating-conic-gradient(rgba(255,255,255,.08) 0 9deg,transparent 10deg 20deg);animation:rfxSpin 6s linear infinite;pointer-events:none}'
+'.wt-rfx.prem{background:radial-gradient(circle at 50% 50%,#ffb83a 0%,#e8741a 45%,#9a3a0a 100%)}.wt-rfx.prem .rays{background:repeating-conic-gradient(rgba(255,230,120,.14) 0 9deg,transparent 10deg 20deg)}'
+'.wt-rfx .glow{position:absolute;left:50%;top:45%;width:260px;height:260px;margin:-130px 0 0 -130px;border-radius:50%;background:radial-gradient(circle,rgba(255,230,140,.75),rgba(255,200,60,0) 70%);animation:rfxPulse 1.2s ease-in-out infinite}'
+'.wt-rfx h2{position:relative;margin:0;font:400 clamp(24px,9vh,48px)/1 "Lilita One",BSE,system-ui;letter-spacing:.03em;text-shadow:0 4px 0 rgba(0,0,0,.35),0 0 2px #000;animation:rfxUp .35s ease-out}'
+'.wt-rfx .its{position:relative;display:flex;align-items:flex-end;justify-content:center;gap:clamp(18px,7vw,84px);max-width:100%}.wt-rfx .its>div{display:flex;flex-direction:column;align-items:center;gap:clamp(4px,2vh,14px);min-width:0}'
+'.wt-rfx .it{height:var(--a);min-width:var(--a);display:grid;place-items:center;font-size:calc(var(--a)*.45);line-height:1;transform:scale(0) rotate(-20deg);animation:rfxPop .55s cubic-bezier(.2,1.6,.4,1) .1s forwards;filter:drop-shadow(0 8px 0 rgba(0,0,0,.35))}.wt-rfx .its>div+div .it{animation-delay:.25s}'
+'.wt-rfx .it>.ico{width:var(--a)!important;height:var(--a)!important}.wt-rfx .it .pic{width:calc(var(--a)*.88)!important;height:calc(var(--a)*.88)!important;border-radius:22%;font-size:calc(var(--a)*.5)!important}.wt-rfx .it .rw,.wt-rfx .it .wr{display:flex;flex-direction:column;align-items:center;gap:4px}'
+'.wt-rfx b{position:relative;font:400 clamp(23px,10vh,44px)/1 "Lilita One",BSE,system-ui;letter-spacing:.03em;text-shadow:0 3px 0 #0a0e26,2px 0 0 #0a0e26,-2px 0 0 #0a0e26,0 -2px 0 #0a0e26;opacity:0;animation:rfxUp .4s ease-out .45s forwards}'
+'.wt-rfx em{position:relative;margin-top:-2px;font:400 clamp(13px,4.6vh,20px)/1 "Lilita One",BSE,system-ui;letter-spacing:.04em;color:#ffe98a;text-shadow:0 2px 0 rgba(10,14,38,.8);opacity:0;animation:rfxUp .4s ease-out .55s forwards}'
+'.wt-rfx small{position:absolute;left:0;right:0;bottom:calc(max(6px,env(safe-area-inset-bottom)) + clamp(4px,1.6vh,14px));font:800 12px/1 BSE,system-ui;letter-spacing:.14em;text-shadow:0 1px 3px rgba(0,0,0,.5);opacity:0;animation:rfxUp .4s ease-out 1s forwards}'
+'.wt-rfx .sp{position:absolute;left:50%;top:45%;width:10px;height:10px;margin:-5px;border-radius:2px;background:#ffd23c;transform:rotate(var(--r)) translateY(0) scale(0);animation:rfxSp .8s ease-out forwards}.wt-rfx .sp:nth-child(3n){background:#fff}.wt-rfx .sp:nth-child(3n+1){background:#ff8a1f}'
+'.wt-rfx.out{animation:rfxOut .35s ease-in forwards;pointer-events:none}'
+'@keyframes rfxIn{from{opacity:0}}@keyframes rfxOut{to{opacity:0;transform:scale(1.08)}}@keyframes rfxSpin{to{transform:rotate(360deg)}}@keyframes rfxPulse{50%{transform:scale(1.15)}}'
+'@keyframes rfxPop{to{transform:scale(1) rotate(0)}}@keyframes rfxUp{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:none}}@keyframes rfxSp{0%{transform:rotate(var(--r)) translateY(0) scale(.4);opacity:1}100%{transform:rotate(var(--r)) translateY(calc(var(--d)*-1)) scale(1);opacity:0}}';
 document.head.appendChild(st)})();

""")
cut("/* the reward pop-up sends its resource to its counter when it closes */","/* trophies won in a race fly into the trophy counter","")
# in the shop the coins fly to the counter of the shop
rep("""el=tg&&document.getElementById(tg);if(!el||!el.offsetParent)return;var r=el.getBoundingClientRect()""","""sh=document.querySelector('#oshop.on'),el=sh?kind==='c'&&document.getElementById('osWal'):tg&&document.getElementById(tg);if(!el||!el.offsetParent)return;var r=el.getBoundingClientRect()""")
# power points and icons out of a box: the box bursts, then the same big pop-up as every other reward
cut("  osCrazy(os,Math.max(1,r-1),function(){fin('<div class=\"av\">'+osIconHtml(ic,150)","function osConf(cols,n)",r"""  osCrazy(os,Math.max(1,r-1),function(){end(osIconHtml(ic,150),ic.n||(A.CH[ic.drv]||['NEW ICON'])[0],[A.RC[r],'#ffffff'],120,{t:'NEW ICON!',s:'PLAYER ICON'})});return}
 var pp=PPR[0]+Math.floor(Math.random()*(PPR[1]-PPR[0]+1)),back=Math.round(OS_COST[r]*.3);d.pp=(d.pp||0)+pp;d.test=(d.test||0)+back;jset('bs-store',d);
 setTimeout(function(){end('',pp+' power + '+back+' coins',['#3fd0ff','#ffd23a','#fff'],90,{t:'POWER UP!'})},500)}
""")
rep(""" if(P.k==='char'){var i=P.i;d.chars=d.chars||{};d.chars[PADIDS[i]]=1;jset('bs-store',d);
  osCrazy(""",""" var end=function(art,txt,cols,n,q){pz.innerHTML='';$('osHype').textContent='';osFlash();osLidOff();os.className='ostage charge open burst kb'+r;osConf(cols,n);vib([60,40,160]);$('osText').textContent='';OS.done=true;OS.doneT=Date.now()+1e6;osDraw();draw();
  setTimeout(function(){q.bg=getComputedStyle($('osOpen')).backgroundImage;q.cb=function(){OS.doneT=0;osTap()};wtRewardFx(art,txt,false,q)},900)};
 if(P.k==='char'){var i=P.i;d.chars=d.chars||{};d.chars[PADIDS[i]]=1;jset('bs-store',d);
  osCrazy(""")

# ---------- 2. PLAY AGAIN: a pop-up at the end of every game in a room ----------
rep("NET.players.forEach(function(p){p.rd=false})","rdOff()",6)
rep("if(!NET.rematch)rdOff();","")
rep("function dropFree(){NET.racing=false;","""/* a new game: nobody has pressed anything yet */
function rdOff(){NET.players.forEach(function(p){p.rd=false;p.lb=0})}
function dropFree(){NET.racing=false;""")
rep("if(m.t==='start'){mpClose();","if(m.t==='start'){mpClose();rdOff();")
rep("if(p.pid===conn.peer)p.rd=!!m.r});","if(p.pid===conn.peer){p.rd=!!m.r;p.lb=m.lb?1:0}});")
rep("rd:!!p.rd,fc:String(p.fc||'')","rd:!!p.rd,lb:p.lb?1:0,fc:String(p.fc||'')")
rep("if(race.mp){if(NET.host){NET.rematch=Date.now();backToRoom(true)}else{backToRoom(false);setTimeout(function(){try{window.BSMP.ready(true);if(window.BSRematchMe)window.BSRematchMe()}catch(e){}},500)}return}startRace(race.ch)","if(race.mp&&NET.on){window.BSMP.again(true);return}startRace(race.ch)")
rep("window.BSRace={start:startRace,end:endRace};","window.BSRace={start:startRace,end:endRace,fin:function(){return !!(race.on&&race.mp&&RUI.result.classList.contains('show'))},busy:function(pid){var c=race.mode==='race'&&carByPid(pid);return !!(c&&!c.me&&!c.finished&&!c.left)}};")
rep("ready:function(v){if(NET.on&&!NET.host&&NET.hostConn)","""/* I want to play again (or not). lb: I went back to the room */
again:function(v,lb){if(!NET.on)return;if(NET.host){NET.players.forEach(function(p){if(p.pid==='H'){p.rd=!!v;p.lb=lb?1:0}});broadcast({t:'lobby',code:NET.code,players:NET.players,opts:NET.opts})}else if(NET.hostConn)send(NET.hostConn,{t:'ready',r:!!v,lb:lb?1:0})},ready:function(v){if(NET.on&&!NET.host&&NET.hostConn)""")
rep("var NETAPI={bfx:","var NETAPI={fin:function(){return !!(NT&&!NT.spec&&el&&!$q('#cdRes').hidden&&$q('#cdSel').hidden&&roomOn())},bfx:")
rep("return {start:start,close:close,lob:lob,","return {fin:function(){return !!(on&&G&&G.net&&G.done&&!$('#bbR').hidden)},start:start,close:close,lob:lob,")
cut("/* PLAY AGAIN: my ready shows straight away;","/* ================= OPERATOR: signed gifts",r"""/* ================= PLAY AGAIN: the pop-up at the end of a game in a room, like in Brawl Stars =================
   Everybody sees who wants to go again. When all have pressed it, the same game starts right away: nobody has to walk back to the room.
   It uses the READY marks of the room, so it also works with a friend who went back and presses READY there. */
var AG={k:'',me:false,at:0,go:0,h:'',seen:{},no:0};
function agOver(){try{return !inRoom()?'':BSBall.fin()?'goal':CD.net.fin()?'drop':window.BSRace.fin()?'race':''}catch(e){return ''}}
/* my own press shows at once, the list of the host comes a moment later */
function agRd(p){return p.pid===NETo().myPid&&Date.now()-AG.at<4000?AG.me:!!p.rd}
function agSay(p){try{BSSnd.pling(p)}catch(e){}}
function agSet(v){AG.me=v;AG.at=Date.now();window.BSMP.again(v);vib(v?25:10);if(v)agSay(3);agTick()}
/* EXIT does what the old button of that game did */
function agOut(){var k=AG.k;vib(10);AG.me=false;AG.at=Date.now();if(NETo().qb){window.BSMP.leave();BSBall.close();agTick();draw();return}window.BSMP.again(false,1);if(k==='race')$('pickc').click();else document.querySelector(k==='drop'?'#cdRes [data-g=sel]':'#bbR [data-g=x]').click();agTick()}
function agTick(){var k=agOver(),n=NETo(),b=$('agB'),lob=!k&&inRoom()&&!n.host&&!n.qm&&B.classList.contains('bsl-on')&&!B.classList.contains('racing')&&!B.classList.contains('cdOn')&&agAsk();
 if(!k&&!lob){if(AG.k||b){if(AG.q&&AG.me&&!inRoom()){BSBall.close();blFind()}AG.k=AG.h='';AG.go=0;B.classList.remove('agOn');if(b)b.remove()}return}
 if(!b||AG.k!==(k||'lob')){if(b)b.remove();AG={k:k||'lob',q:n.qb,t0:Date.now(),me:false,at:0,go:0,h:'',seen:{},no:AG.no};b=document.createElement('div');b.id='agB';b.className=k?'':'lb';b.innerHTML='<button type="button" class="x"></button><div class="p"></div><button type="button" class="go"><b></b><small></small></button>';
  B.appendChild(b);b.firstChild.textContent=k?'EXIT':'NO';b.firstChild.onclick=function(){if(AG.k==='lob'){AG.no=1;agTick()}else agOut()};b.lastChild.onclick=function(){if(AG.k==='lob'){AG.no=1;toggleReady();agTick();return}var m=agMine();agSet(!(m&&agRd(m)))};if(k)agSay(1);B.classList.toggle('agOn',!!k)}
 var P=n.players,me=agMine();if(!me)return;var my=agRd(me),oth=P.filter(function(p){return p!==me}),yes=oth.filter(agRd),wait=oth.filter(function(p){return !agRd(p)&&!(n.qm&&p.lb)}),t=Date.now(),drv=function(p){return k==='race'&&window.BSRace.busy(p.pid)},nm=function(p){return esc(p.name||'PLAYER')};
 /* online: nobody waits for somebody who fell asleep */if(k&&n.qm&&!my){var lf=Math.ceil((AG.t0+25000-t)/1000),xt=lf>10?'EXIT':'EXIT '+lf;if(lf<=0){agOut();return}if(b.firstChild.textContent!==xt)b.firstChild.textContent=xt}
 if(k&&n.qb&&my&&!oth.length){AG.me=false;window.BSMP.leave();BSBall.close();blFind();return}
 /* somebody new pressed it: a bubble, and your button calls you */
 oth.forEach(function(p){if(agRd(p)){if(!AG.seen[p.pid]){AG.seen[p.pid]=t;agSay(4);vib([15,40,15])}}else delete AG.seen[p.pid]});
 var h=P.map(function(p){var r=agRd(p),d=drv(p);return '<span class="c'+(r?' rd':'')+'">'+(p!==me&&r&&(!my||t-AG.seen[p.pid]<3000)?'<q>'+(P.length<3?nm(p)+' WANTS TO PLAY AGAIN!':'PLAY AGAIN!')+'</q>':'')+'<i>'+artFor(p.char)+'</i><b>'+(p===me?'YOU':nm(p))+'</b><em>'+(r?'✓':d?'🏁':p.lb?'🏠':'…')+'</em></span>'}).join('');
 if(AG.h!==h){AG.h=h;b.children[1].innerHTML=h}
 var a=k?'PLAY AGAIN':'PLAY!',s=yes.length?(yes.length<2?nm(yes[0])+' IS WAITING FOR YOU':yes.length+' ARE WAITING FOR YOU'):'',all=my&&!wait.length;
 if(k&&my){a=all?"LET'S GO!":'READY ✓';s=all?'STARTING…':wait.length>1?'WAITING FOR '+wait.length+' PLAYERS':drv(wait[0])?nm(wait[0])+' IS STILL DRIVING':'WAITING FOR '+nm(wait[0])}
 var g=b.lastChild,c='go'+(my&&k?' ok':yes.length?' call':'');if(g.className!==c)g.className=c;if(g.__s!==a+s){g.__s=a+s;g.children[0].textContent=a;g.children[1].innerHTML=s}
 /* the host's phone starts it */
 if(k&&n.host){if(!all)AG.go=0;else if(!AG.go)AG.go=t+(oth.length?1500:300);else if(t>AG.go){AG.go=t+8000;window.BSMP.start()}}}
function agMine(){var n=NETo();return n.players.filter(function(p){return p.pid===n.myPid})[0]}
/* back in the room already, and the host wants to go again: ask */
function agAsk(){var h=NETo().players[0],m=agMine();if(!h||h.pid!=='H'||!h.rd){AG.no=0;return false}return !AG.no&&m&&!m.rd&&!myRd}
setInterval(function(){try{agTick()}catch(e){if(!AG.er){AG.er=1;console.warn('again',e)}}},200);
(function(){var st=document.createElement('style');st.textContent=
 'body.agOn{--agb:calc(clamp(68px,21.5vh,86px) + max(0px,env(safe-area-inset-bottom) - 12px))}'
+'#agB{position:fixed;left:0;right:0;bottom:0;z-index:9740;box-sizing:border-box;height:var(--agb);display:flex;align-items:center;gap:clamp(8px,1.6vw,18px);padding:6px max(14px,env(safe-area-inset-right)) calc(8px + max(0px,env(safe-area-inset-bottom) - 12px)) max(14px,env(safe-area-inset-left));background:linear-gradient(180deg,#26368c,#0f1746);border-top:3px solid #0b1030;box-shadow:inset 0 2px 0 rgba(255,255,255,.18),0 -8px 26px rgba(5,8,30,.45);font-family:"Lilita One",BSE,system-ui;color:#fff;-webkit-user-select:none;user-select:none;animation:agI .45s cubic-bezier(.2,1.35,.4,1) both}@keyframes agI{from{transform:translateY(110%)}}'
+'#agB button{height:100%;max-height:60px;border:3px solid #0b1030;border-radius:15px;font-family:inherit;font-weight:400;color:#fff;cursor:pointer;box-shadow:0 4px 0 #0b1030;-webkit-text-stroke:5px #0b1030;paint-order:stroke fill;touch-action:manipulation;-webkit-tap-highlight-color:transparent}#agB button:active{transform:translateY(3px);box-shadow:0 1px 0 #0b1030}'
+'#agB .x{flex:none;padding:0 clamp(14px,2.4vw,28px);font-size:19px;background:linear-gradient(180deg,#ff7a6a,#d92b20)}'
+'#agB .go{position:relative;flex:none;min-width:clamp(170px,31vw,300px);padding:0 16px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;background:linear-gradient(180deg,#ffe866,#ffb000)}#agB .go b{font-size:clamp(23px,7.6vh,30px);font-weight:400;line-height:1;white-space:nowrap}#agB .go small{font:400 11.5px/1 "Lilita One",BSE,system-ui;letter-spacing:.03em;-webkit-text-stroke:3px #0b1030;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}#agB .go small:empty{display:none}'
+'#agB .go.ok{background:linear-gradient(180deg,#6af08a,#1fa84a)}#agB .go.call{animation:agC .8s ease-in-out infinite}@keyframes agC{50%{transform:scale(1.06);box-shadow:0 4px 0 #0b1030,0 0 26px rgba(255,220,80,.9)}}'
+'#agB .p{flex:1;min-width:0;height:100%;display:flex;align-items:center;justify-content:center;gap:clamp(5px,1.2vw,14px)}'
+'#agB .c{position:relative;flex:0 1 66px;min-width:0;height:100%;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px}#agB .c i{flex:1;min-height:0;aspect-ratio:1;border-radius:12px;border:3px solid #0b1030;background:linear-gradient(180deg,#4a5fc4,#2b3a8c);overflow:hidden;filter:grayscale(.75) brightness(.8)}#agB .c i svg{display:block;width:100%;height:100%}#agB .c>b{max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font:400 11.5px/1.1 "Lilita One",BSE,system-ui;opacity:.75}'
+'#agB .c em{position:absolute;right:calc(50% - 29px);top:-4px;min-width:20px;height:20px;box-sizing:border-box;padding:0 2px;border-radius:10px;border:2px solid #0b1030;background:#59669c;font:400 12px/16px BSE,system-ui;font-style:normal;text-align:center}'
+'#agB .c.rd i{filter:none;background:linear-gradient(180deg,#7dffa0,#1fa84a);animation:agP .4s cubic-bezier(.2,1.8,.4,1)}#agB .c.rd>b{opacity:1}#agB .c.rd em{background:#2fd45c;font-weight:900}@keyframes agP{from{transform:scale(.6)}}'
+'#agB q{position:absolute;z-index:2;left:50%;bottom:calc(100% + 11px);transform:translateX(-50%);padding:8px 13px 7px;border-radius:13px;border:3px solid #0b1030;background:#fff;color:#0b1030;font:400 15px/1 "Lilita One",BSE,system-ui;white-space:nowrap;quotes:none;animation:agQ .4s cubic-bezier(.2,1.7,.4,1) both}#agB q:after{content:"";position:absolute;left:50%;top:100%;margin-left:-9px;border:9px solid transparent;border-top-color:#0b1030;border-bottom:0}@keyframes agQ{from{transform:translateX(-50%) translateY(16px) scale(.3);opacity:0}}'
+'#agB.lb{--agb:calc(66px + env(safe-area-inset-bottom))}'
/* the results make room for it, their own buttons go away */
+'body.agOn .result{padding-bottom:calc(var(--agb) + 5px)!important}body.agOn .rcard{max-height:calc(100vh - var(--agb) - 12px)!important}body.agOn .rcard .btns,body.agOn #bbR .ln,body.agOn #cdRes [data-g=sel],body.agOn #cdRes [data-g=re]{display:none!important}body.agOn #cdRes{bottom:var(--agb)}body.agOn #cdrop.dock #cdRes>div:first-child,body.agOn #cdRes>div{max-height:calc(100vh - var(--agb) - 8px);overflow:auto}body.agOn #bbR{bottom:var(--agb)}body.agOn #bbR .bx{max-height:calc(100vh - var(--agb) - 8px)}'
+'#raceui:has(>.result.show)>:not(.result){display:none!important}#cdRes .ln button{white-space:nowrap}.rcard .lbbox[hidden]{display:none!important}'
+'@media(max-height:400px) and (orientation:landscape){body.agOn #cdrop.dock #cdRes .fc{grid-template-columns:none;grid-auto-flow:column;grid-auto-columns:minmax(0,1fr);gap:4px;margin-top:6px}body.agOn #cdRes .fc>span{padding:5px 2px 4px;font-size:clamp(11px,3.9vh,15px)!important}body.agOn #cdRes .fc>span small{font-size:8.5px}body.agOn #cdrop.dock #cdRes h3{font-size:25px}body.agOn #cdrop.dock #cdRes .ln button{height:36px}body.agOn #cdrop.dock #cdRes>div:first-child{padding:6px 12px 8px}}'
+'@media(orientation:portrait){body.agOn{--agb:calc(136px + env(safe-area-inset-bottom))}#agB{flex-wrap:wrap;align-content:center;padding-bottom:calc(8px + env(safe-area-inset-bottom))}#agB .p{order:-1;flex:1 0 100%;height:56px}#agB button{height:54px}#agB .go{flex:1}}';
 document.head.appendChild(st)})();

/* ================= BRICK BALL: how do you want to play? ================= */
function blAsk(){var o=document.createElement('div');o.className='blP';o.innerHTML='<div class="w"><button type="button" class="x" aria-label="Close">✕</button><h3>BRICK BALL</h3><div class="o">'+[['on','🌍','ONLINE','REAL PLAYERS'],['fr','👥','FRIENDS','IN YOUR ROOM'],['bo','🤖','BOTS','START NOW']].map(function(q){return '<button type="button" data-b="'+q[0]+'"><i>'+q[1]+'</i><b>'+q[2]+'</b><small>'+q[3]+'</small></button>'}).join('')+'</div></div>';B.appendChild(o);
 o.onclick=function(e){var b=e.target.closest('[data-b]');if(!b){if(e.target===o||e.target.closest('.x'))o.remove();return}vib(15);o.remove();if(b.dataset.b==='bo')BSBall.start();else if(b.dataset.b==='fr')fdOpen();else blFind()}}
/* online: the first one who searches opens a room, the next ones walk in. Bots take the empty places */
var BL={on:0,t:0,r:0,h:''};
function blFind(){if(!window.BSMP||!window.BSMP.findBall){toast('Online rooms are still loading. Try again in a second.');return}BL={on:1,t:Date.now(),r:0,h:''};window.BSMP.findBall(myName());blDraw()}
function blStop(){BL.on=0;window.BSMP.leave();blDraw();draw()}
function blDraw(){var o=document.querySelector('.blS'),n=NETo();if(BL.on&&BSBall.on())BL.on=0;if(!BL.on){if(o)o.remove();return}
 if(!o){o=document.createElement('div');o.className='blS';o.innerHTML='<div class="rays"></div><h3></h3><div class="s"></div><p></p><div class="l"><button type="button" data-a="x">CANCEL</button><button type="button" data-a="r">TRY AGAIN</button><button type="button" data-a="b">PLAY WITH BOTS</button></div>';B.appendChild(o);
  o.onclick=function(e){var b=e.target.closest('[data-a]');if(!b)return;vib(12);if(b.dataset.a==='x')blStop();else if(b.dataset.a==='r')blFind();else{blStop();BSBall.start()}}}
 /* no room and no line any more: it did not work. Try twice more, then say why */
 var dead=!n.on&&!n.peer&&Date.now()-BL.t>1500;if(dead&&BL.r<2){BL.r++;BL.t=Date.now();window.BSMP.findBall(myName());dead=false}
 var P=n.on?n.players:[],me=cur(),L=P.length?P:[{pid:'',char:me&&me.id,name:myName()}],a=dead?'NO CONNECTION':P.length>3?"LET'S GO!":P.length>2?P.length+' PLAYERS':P.length>1?(P.filter(function(p){return p.pid!==n.myPid})[0].name||'SOMEBODY')+' IS HERE!':'LOOKING FOR PLAYERS',b=dead?window.BSMP.msg()||'The room server does not answer.':!n.on?'Connecting…':P.length>1?'STARTS IN '+(n.qT||0):'Bots join in '+(n.qT||0)+' s. Tell a friend to press PLAY and ONLINE too!',h='';
 /* 1 + 3 play against 2 + 4 */[0,2,1,3].forEach(function(i,k){var p=L[i];h+='<span class="'+(p?'c'+(i%2?' o':''):'')+'"><i>'+(p?artFor(p.char):'?')+'</i><b>'+(p?!P.length||p.pid===n.myPid?'YOU':esc(p.name||'PLAYER'):'…')+'</b></span>'+(k===1?'<u>VS</u>':'')});
 if(BL.h!==h){if(P.length>1&&BL.n!==P.length)agSay(3);BL.n=P.length;BL.h=h;o.querySelector('.s').innerHTML=h}
 var q=o.querySelector('h3');if(q.textContent!==a)q.textContent=a;q=o.querySelector('p');if(q.textContent!==b)q.textContent=b;o.classList.toggle('no',dead)}
/* in a room: pick your team */
function blTeams(){var n=NETo(),e=$('blT'),on=inRoom()&&!n.qm&&gameOpts().mode==='goal'&&B.classList.contains('bsl-on')&&!B.classList.contains('cdOn')&&!B.classList.contains('racing')&&!document.querySelector('.bslp.on,#oshop.on,#bfd.on');
 if(!on){if(e)e.remove();return}if(!e){e=document.createElement('div');e.id='blT';document.querySelector('#bsl .bsl-app').appendChild(e);
  e.onclick=function(v){var b=v.target.closest('[data-t]'),n=NETo(),s,d,i;if(!b||!n.on)return;s=+b.dataset.t;d=BSBall.sides(n.players);i=n.players.indexOf(agMine());if(d[i]===s)return;if(d.filter(function(x){return x===s}).length>2){toast('This team is full');vib(30);return}vib(15);agSay(2);window.BSMP.team(s);blTeams()}}
 var d=BSBall.sides(n.players),c=[0,1].map(function(s){return d.filter(function(x){return x===s}).length}),m=Math.max(2,c[0],c[1]),mi=d[n.players.indexOf(agMine())],h=[0,1].map(function(s){var r='';n.players.forEach(function(p,i){if(d[i]===s)r+='<q'+(p.rd||p.pid==='H'?' class="rd"':'')+'><i>'+artFor(p.char)+'</i>'+esc(p.pid===n.myPid?'YOU':p.name||'PLAYER')+'</q>'});for(var k=c[s];k<m;k++)r+='<q><i class="b">🤖</i>BOT</q>';return '<button type="button" data-t="'+s+'" class="t'+s+(mi===s?' me':'')+'"><span>'+r+'</span></button>'}).join('<u>VS</u>')+'<small>TAP A COLOR TO CHANGE YOUR TEAM</small>';
 if(e.__h!==h){e.__h=h;e.innerHTML=h}}
setInterval(function(){try{blDraw();blTeams()}catch(e){if(!BL.er){BL.er=1;console.warn('ball',e)}}},250);
(function(){var st=document.createElement('style'),LB='"Lilita One",BSE,system-ui',BT='border:3px solid #0b1030;box-shadow:0 4px 0 #0b1030;color:#fff;font-family:inherit;font-weight:400;-webkit-text-stroke:5px #0b1030;paint-order:stroke fill;cursor:pointer;touch-action:manipulation;-webkit-tap-highlight-color:transparent;';st.textContent=
 '.blP,.blS{position:fixed;inset:0;box-sizing:border-box;font-family:'+LB+';color:#fff;text-align:center;-webkit-user-select:none;user-select:none}.blP{z-index:9700;display:grid;place-items:center;padding:10px max(12px,env(safe-area-inset-right)) max(10px,env(safe-area-inset-bottom)) max(12px,env(safe-area-inset-left));background:rgba(6,10,40,.72);animation:rfxIn .2s}'
+'.blP .w{position:relative;width:min(640px,100%);box-sizing:border-box;padding:14px 18px 20px;border-radius:24px;border:4px solid #0b1030;background:linear-gradient(180deg,#3f62e0,#1f2f9a);box-shadow:inset 0 3px 0 rgba(255,255,255,.25),0 8px 0 rgba(6,10,40,.6);animation:agQ2 .35s cubic-bezier(.2,1.5,.4,1)}@keyframes agQ2{from{transform:scale(.7);opacity:0}}.blP h3,.blS h3{position:relative;margin:0 0 12px;font:400 clamp(26px,9vh,40px)/1 '+LB+';-webkit-text-stroke:7px #0b1030;paint-order:stroke fill;color:#ffd23c}'
+'.blP .x{position:absolute;right:-8px;top:-10px;width:44px;height:44px;border-radius:14px;font-size:20px;background:linear-gradient(#ff7a6a,#d92b20);'+BT+'}.blP .o{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:clamp(8px,2vw,16px)}.blP .o button{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;height:clamp(122px,42vh,190px);padding:6px 4px;border-radius:20px;background:linear-gradient(180deg,#5aa8ff,#1f6ae0);'+BT+'}.blP .o button:first-child{background:linear-gradient(180deg,#ffe866,#ffb000)}.blP .o button:last-child{background:linear-gradient(180deg,#8b98d8,#4a5796)}.blP .o button:active,.blS button:active{transform:translateY(3px);box-shadow:0 1px 0 #0b1030}'
+'.blP .o i{font:400 clamp(36px,14vh,64px)/1.1 BSE,system-ui;font-style:normal;-webkit-text-stroke:0}.blP .o b{font-weight:400;font-size:clamp(19px,6.6vh,28px);line-height:1}.blP .o small{font-size:clamp(11px,3.7vh,14px);line-height:1;letter-spacing:.03em;-webkit-text-stroke:3px #0b1030}'
+'.blS{z-index:9720;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:clamp(6px,2.6vh,20px);overflow:hidden;padding:10px max(14px,env(safe-area-inset-right)) max(12px,env(safe-area-inset-bottom)) max(14px,env(safe-area-inset-left));background:radial-gradient(circle at 50% 45%,#3a9bff 0%,#1f6fe8 45%,#0d3fae 100%);animation:rfxIn .25s}.blS .rays{position:absolute;left:50%;top:45%;width:150vmax;height:150vmax;margin:-75vmax 0 0 -75vmax;background:repeating-conic-gradient(rgba(255,255,255,.08) 0 9deg,transparent 10deg 20deg);animation:rfxSpin 14s linear infinite;pointer-events:none}.blS h3{margin:0;color:#fff}'
+'.blS .s{position:relative;display:flex;align-items:center;justify-content:center;gap:clamp(6px,1.6vw,16px)}.blS .s span{width:clamp(66px,15vw,128px);max-width:27vh}.blS .s i{display:grid;place-items:center;aspect-ratio:1;overflow:hidden;border-radius:20%;border:4px solid #0b1030;background:rgba(9,20,90,.45);font:400 clamp(30px,12vh,56px)/1 '+LB+';font-style:normal;color:rgba(255,255,255,.4);animation:agW 1.1s ease-in-out infinite}@keyframes agW{50%{opacity:.55}}.blS .s .c i{background:linear-gradient(180deg,#7cc0ff,#1f6ae0);animation:agP .45s cubic-bezier(.2,1.8,.4,1)}.blS .s .c.o i{background:linear-gradient(180deg,#ffc07a,#f0600a)}.blS .s svg{display:block;width:100%;height:100%}.blS .s b{display:block;margin-top:5px;font:400 clamp(12px,4.4vh,18px)/1.1 '+LB+';overflow:hidden;text-overflow:ellipsis;white-space:nowrap;text-shadow:0 2px 0 #0b1030}.blS u,#blT u{text-decoration:none;font:400 clamp(20px,7vh,34px)/1 '+LB+';color:#ffd23c;-webkit-text-stroke:5px #0b1030;paint-order:stroke fill}'
+'.blS p{position:relative;margin:0;font:400 clamp(14px,5vh,21px)/1.2 '+LB+';text-shadow:0 2px 0 rgba(11,16,48,.7);max-width:560px}.blS .l{position:relative;display:flex;gap:10px;flex-wrap:wrap;justify-content:center}.blS button{height:46px;padding:0 24px;border-radius:15px;font-size:19px;background:linear-gradient(180deg,#5a68b0,#39467f);'+BT+'}.blS:not(.no) [data-a=r]{display:none}.blS [data-a=r]{background:linear-gradient(180deg,#ffe866,#ffb000)}'
+'#blT{position:absolute;z-index:6;left:50%;top:clamp(50px,16.5vh,96px);transform:translateX(-50%);display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:2px 8px;width:min(322px,46vw);font-family:'+LB+';color:#fff;text-align:center;pointer-events:none}#blT button{pointer-events:auto;flex:1 1 0;min-width:0;padding:5px 5px 6px;border-radius:14px;'+BT+'}#blT .t0{background:linear-gradient(180deg,#5aa8ff,#1f6ae0)}#blT .t1{background:linear-gradient(180deg,#ffa04a,#f0600a)}#blT button:not(.me){filter:saturate(.75) brightness(.86)}#blT .me{outline:3px solid #ffe25a;outline-offset:0}#blT span{display:flex;justify-content:center;gap:4px}#blT q{quotes:none;flex:0 1 46px;min-width:0;font-size:10.5px;line-height:1.2;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;-webkit-text-stroke:3px #0b1030}#blT i{display:grid;place-items:center;box-sizing:border-box;width:clamp(28px,9.5vh,38px);height:clamp(28px,9.5vh,38px);margin:0 auto 1px;border-radius:9px;border:2px solid #0b1030;background:rgba(255,255,255,.3);overflow:hidden;font:400 18px/1 BSE,system-ui;font-style:normal;-webkit-text-stroke:0}#blT .rd i{border-color:#fff;background:#3ddc6a}#blT i svg{width:100%;height:100%}#blT i.b{background:rgba(11,16,48,.35)}#blT small{flex:1 0 100%;font-size:10.5px;letter-spacing:.04em;text-shadow:0 1px 0 #0b1030,0 0 4px #0b1030}'
+'@media(max-height:400px){#bsl.inroom #bslTSync{display:none!important}}@media(orientation:portrait){.blS .s span{width:20vw}#blT{width:min(330px,92vw)}}';
 document.head.appendChild(st)})();

""")
# the end of a Brick Ball match has to fit on a small phone: title and score next to each other
rep("""'<div class="bx t'+(dr?2:m.w)+'"><h3>'+(dr?'DRAW':win?'VICTORY!':'DEFEAT')+'</h3><div class="sc"><i class="b">'+m.s[0]+'</i><u>:</u><i class="o">'+m.s[1]+'</i></div><table>""","""'<div class="bx t'+(dr?2:m.w)+'"><div class="hd"><h3>'+(dr?'DRAW':win?'VICTORY!':'DEFEAT')+'</h3><div class="sc"><i class="b">'+m.s[0]+'</i><u>:</u><i class="o">'+m.s[1]+'</i></div></div><table>""")
rep("""window.BSBall=(function(){
""","""(function(){var st=document.createElement('style');st.textContent='@media(max-height:430px){#bbR .hd{display:flex;align-items:center;justify-content:center;gap:18px}#bbR .sc{margin:0!important}#bbR .bx{padding:6px 14px 9px!important}}';document.head.appendChild(st)})();
window.BSBall=(function(){
""")
