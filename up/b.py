# ---------- 3. BRICK BALL: online against real players, and teams you pick yourself in a room ----------
rep("rp:myRp(),vr:4,","rp:myRp(),vr:5,",2)
rep("NET.racing=false;NET.qm=false;clearInterval(qmT);","NET.racing=false;NET.qm=false;NET.qb=false;clearInterval(qmT);")
rep("NET.qm=!!fixed&&!mine;NET.myPid='H';","NET.qm=!!fixed&&!mine;NET.qb=NET.qm&&/^Q2B/.test(code);if(NET.qb){NET.opts.mode='goal';NET.qT=20}NET.myPid='H';")
rep("NET.qmFail=onFail||null;NET.qm=true;","NET.qmFail=onFail||null;NET.qm=true;NET.qb=/^Q2B/.test(code);")
rep("if(NET.players.length>=6&&!NET.players.some(","if(NET.players.length>=(NET.qb?4:6)&&!NET.players.some(")
rep("bc:pcCl(m.bc||0),vr:cosm(m.vr,99),","bc:pcCl(m.bc||0),vr:cosm(m.vr,99),rd:!!NET.qb,")
rep("  if(m.t==='ready'){","  if(m.t==='team'){teamSet(conn.peer,m.tm===1?1:0);return}\n  if(m.t==='ready'){")
rep("  if(m.t==='lobby')clockPing(code);","  if(m.t==='qt'){NET.qT=m.s|0;return}   /* online match: seconds until it starts */\n  if(m.t==='lobby')clockPing(code);")
rep("lb:p.lb?1:0,fc:","lb:p.lb?1:0,tm:p.tm===0||p.tm===1?p.tm:null,fc:")
rep("ti:p.ti|0,bc:p.bc||[]}})}","ti:p.ti|0,tm:p.tm,bc:p.bc||[]}})}")
rep("var pl=window.BSBall.teams(dropPl()),","var pl=window.BSBall.teams(dropPl().map(function(p,i){if(NET.qb)p.tm=i%2;return p})),")
rep("if(NET.qm)qmHostTimer()}\nfunction dropFx","if(NET.qm&&!NET.qb)qmHostTimer()}\nfunction dropFx")
rep("  if(n>=6)left=0;mpMsg(n>=2","""  /* Brick Ball: four players are enough, and it starts sooner */
  if(NET.qb){NET.qF=n<4?0:NET.qF||Date.now();left=Math.ceil(((n>3?NET.qF+1500:n>1?two+9000:since+20000)-Date.now())/1000);NET.qT=Math.max(0,left);broadcast({t:'qt',s:NET.qT})}
  else if(n>=6)left=0;if(!NET.qb)mpMsg(n>=2""")
rep("function qmHostTimer(){","""/* one player changes his team in Brick Ball, everybody else stays where he is */
function teamSet(pid,s){var d=window.BSBall.sides(NET.players);NET.players.forEach(function(p,i){p.tm=p.pid===pid?s:d[i]});if(NET.host)broadcast({t:'lobby',code:NET.code,players:NET.players,opts:NET.opts})}
var BQ_CODES=['Q2BA','Q2BB','Q2BC','Q2BD','Q2BE','Q2BF'];
function quickBall(i,tries){if(i>=BQ_CODES.length){mpLeave(true);mpMsg('Every match is full right now. Try again in a minute.');return}
  joinRoom(BQ_CODES[i],function(why){if(why==='empty'&&tries<2)createRoom(0,BQ_CODES[i],function(){quickBall(i,tries+1)});else quickBall(i+1,0)})}
function qmHostTimer(){""")
rep("find:function(n){MPUI.name.value=n;quickMatch(0,0)},","""find:function(n){MPUI.name.value=n;NET.opts.mode='race';quickMatch(0,0)},findBall:function(n){MPUI.name.value=n;quickBall(0,0)},
team:function(s){if(!NET.on)return;teamSet(NET.myPid,s);if(!NET.host)send(NET.hostConn,{t:'team',tm:s})},""")
rep("  if(NET.on)mpMsg('The host left the room.');","  try{if(window.BSBall)window.BSBall.alone()}catch(e){}\n  if(NET.on)mpMsg('The host left the room.');")
cut("function teams(P){","return {fin:function(){return !!(on&&G&&G.net",r"""/* your own choice counts. Without one two friends play together, three or more are split up. Never more than 3 in a team */
function sides(P){var c=[0,0],r=P.slice(0,6).map(function(p){var q=p.tm===0||p.tm===1?p.tm:-1;if(q<0||c[q]>2)return -1;c[q]++;return q});return r.map(function(q){if(q>=0)return q;q=P.length<3?(c[1]>c[0]?1:0):c[1]<c[0]?1:0;if(c[q]>2)q=1-q;c[q]++;return q})}
function teams(P){var d=sides(P),L=P.slice(0,6).map(function(p,i){return Object.assign({},p,{tm:d[i]})}),n=[0,1].map(function(s){return d.filter(function(x){return x===s}).length}),m=Math.max(2,n[0],n[1]),C=(window.BSChars||[]).filter(function(c){return c.set==='Base'&&!c.only}).map(function(c){return c.id}),nm=NM.slice().sort(function(){return Math.random()-.5}),i=1;
 /* bots fill both teams. Against bots only, they play a bit better */[0,1].forEach(function(s){for(var k=n[s];k<m;k++){L.push({pid:'B'+i,bot:1,name:nm[i],char:C[Math.random()*C.length|0],tm:s,sk1:n[s]?.5:.62});i++}});return L}
/* the host is gone: the match goes on, bots drive for the others */
function alone(){if(!G||!G.net||G.done)return;G.net=false;G.host=true;G.cars.forEach(function(c){if(!c.rm)return;if(c.bot){c.rm=0;c.tp=null;c.ai={}}else gone(c)});say('HOST LEFT','The match goes on!',1.8)}
""")
rep("got:got,teams:teams,","got:got,teams:teams,sides:sides,alone:alone,")
rep("try{BSDrop.lobCars(LO);","try{BSDrop.lobCars(LO);var bT=document.getElementById('blT');Object.keys(LO.cars).forEach(function(k){var g=LO.cars[k].tag;if(g)g.visible=!bT});")
rep("if(oo.mode==='goal'){window.BSBall.start();return}","if(oo.mode==='goal'){blAsk();return}")
rep("modeOf(md).n.toUpperCase()+' NOW')}","md==='goal'?'ONLINE · FRIENDS · BOTS':modeOf(md).n.toUpperCase()+' NOW')}")
rep("'WITH YOUR ROOM':'ALONE OR WITH FRIENDS'","'WITH YOUR ROOM':'ONLINE OR WITH FRIENDS'")
# the lobby scene kept drawing behind the match: two 3D pictures at once, half the speed
rep("if(!on){wasC=!!window.BSCINE;window.BSCINE=true;window.BSBallOn=true;","if(!on){lobOff();window.BSCINE=true;window.BSBallOn=true;")
rep("window.BSCINE=wasC;window.BSBallOn=false;","window.BSCINE=false;window.BSBallOn=false;")

# ---------- 4. DROPPER: the ten fastest of every level, in the whole world ----------
rep("function key(map){if(","""function key(map){var d=/^drop(\\d+)$/.exec(map||''),A='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';if(d)return 'TDRPL'+A.charAt(d[1]>>5)+A.charAt(d[1]&31);if(""")   # levels are saved like a Map Maker track with a code nobody else has
rep("function all(k){return fetch(","var MEM={};\nfunction all(k){var m=MEM[k];if(m&&Date.now()-m.t<60000)return Promise.resolve(m.l.slice());return fetch(")
rep(".filter(function(r){return r.time>0}).sort(function(a,b){return a.time-b.time})})}",".filter(function(r){return r.time>0}).sort(function(a,b){return a.time-b.time})}).then(function(l){MEM[k]={t:Date.now(),l:l};return l.slice()})}")
rep("  if(map&&!/^cm_/.test(map)){lbMap=map;tabs()}","  if(map&&!/^(cm_|drop)/.test(map)){lbMap=map;tabs()}")
rep("list.sort(function(a,b){return a.time-b.time})}\n","list.sort(function(a,b){return a.time-b.time});MEM[k]={t:Date.now(),l:list.slice()}}\n")
rep("if(!/^cm_/.test(map||''))render(list,name);return {ok:true,top:list.slice(0,10),","if(!/^(cm_|drop)/.test(map||''))render(list,name);return {ok:true,n:list.length,top:list.slice(0,10),")
rep("if(NT&&NT.rk)return;\n  var d=save(),o=d[S.i]||{s:0}","if(NT&&NT.rk)return;lbWin();\n  var d=save(),o=d[S.i]||{s:0}")
rep("/* small cards with what you did, they pop up one after the other */",r"""/* ---------- 🏆 the fastest times of every level, in the whole world ---------- */
function lbWin(){var S0=S;if(!window.BSLB||NT&&(NT.bs||NT.spec))return;try{localStorage.setItem('bs-dlast',S.i)}catch(e){}window.BSLB.submit(myName(),S.fin,cur().id,'drop'+S.i).then(function(j){S0.lb=j;if(S===S0)lbBar(1)}).catch(function(e){console.warn('ranking',e&&e.message)})}
/* your place in the world: next to the stars, with friends on the third card */
function lbBar(nw){var j=S&&S.lb,r=$q('#cdRes'),c,rec;if(!j||!j.rank||r.hidden)return;rec=j.rank===1&&j.improved;
 if(NT){c=$q('#cdRes .fc>span:nth-child(3)');if(!c)return;c.className='w';c.innerHTML='🏆 #'+j.rank+'<small>'+(rec?'RECORD!':'WORLD')+'</small>'}
 else{c=$q('#cdRes .lbR');if(!c){c=document.createElement('button');c.type='button';$q('#cdRes .st').appendChild(c)}c.className='lbR'+(rec?' rec':'');c.innerHTML='<b>🏆 #'+j.rank+'</b><small>'+(rec?'WORLD RECORD!':j.improved?'NEW BEST TIME':'IN THE WORLD')+'</small>'}
 c.dataset.g='top';if(rec&&!j.sd){j.sd=1;snd('fan9');toast('🏆 WORLD RECORD on level '+(S.i+1)+': '+j.best.toFixed(2)+' s!')}}
function lbTop(i){if(i==null)try{i=+localStorage.getItem('bs-dlast')||0}catch(e){}i=Math.max(0,Math.min(LV.length-1,i|0));if(LV[i].s9&&!s9on())i=0;var o=document.getElementById('dlb'),l=LV[i],t=TH[l.th],rm=inRoom(),me=myCode();
 if(!o){o=document.createElement('div');o.id='dlb';document.body.appendChild(o);o.onclick=function(e){var b=e.target.closest('[data-a]'),a=b&&b.dataset.a,k=o.__i;if(!b){if(e.target===o)o.remove();return}vib(8);if(a==='x'){o.remove();return}if(a==='p'){o.remove();panel(null);if(el&&el.classList.contains('on'))play(k);else{ensureOwned();CD.start(k)}return}do{k=(k+(a==='l'?LV.length-1:1))%LV.length}while(LV[k].s9&&!s9on());lbTop(k)}}
 o.__i=i;o.innerHTML='<div class="w" style="--a:'+t.a+';--b:'+t.b+'"><div class="hd"><button type="button" data-a="l" aria-label="Level before">‹</button><h3><small>'+(l.s9?'SEASON LEVEL':'LEVEL '+(i+1))+' · FASTEST IN THE WORLD</small>'+esc(l.n)+'</h3><button type="button" data-a="r" aria-label="Next level">›</button><button type="button" class="x" data-a="x" aria-label="Close">✕</button></div><aside style="background-image:linear-gradient(180deg,rgba(6,12,48,0) 30%,rgba(6,12,48,.85)),url(../lv/'+(i+1)+'.webp)"><div></div>'+(!rm&&!NT&&open(i)?'<button type="button" data-a="p">PLAY</button>':'')+'</aside><ol><li class="no">Loading…</li></ol></div>';
 var ol=o.querySelector('ol'),y=o.querySelector('aside div'),say=function(s){ol.innerHTML='<li class="no">'+s+'</li>'},ok=function(){return o.isConnected&&o.__i===i};if(!window.BSLB){say('Not ready yet. Try again in a second.');return}
 window.BSLB.top('drop'+i).then(function(A){if(!ok())return;var mi=A.findIndex(function(r){return r.pc===me}),C=chars();y.innerHTML=mi<0?'<small>NO TIME YET</small><b>'+(open(i)?'FINISH THE LEVEL':'🔒 LOCKED')+'</b>':'<small>YOUR PLACE</small><b>#'+(mi+1)+'</b><small>'+A[mi].time.toFixed(2)+' s</small>';
  if(!A.length){say('Nobody yet. Be the first!');return}var row=function(r,k){return '<li'+(k===mi?' class="me"':'')+'><b>'+(['🥇','🥈','🥉'][k]||k+1)+'</b><i>'+lbIcon(C.filter(function(c){return c.id===r.char})[0],r.char)+'</i><span>'+esc(k===mi?'YOU':String(r.name).replace(/#\d*$/,''))+(isFriend(r.pc)?' <u>FRIEND</u>':'')+'</span><em>'+r.time.toFixed(2)+' s</em></li>'};
  ol.innerHTML=A.slice(0,10).map(row).join('')+(mi>9?'<li class="gap">…</li>'+row(A[mi],mi):'')}).catch(function(e){if(ok())say(window.BSLB.why(e))})}
(function(){var st=document.createElement('style'),LB='"Lilita One",BSE,system-ui';st.textContent=
 '#dlb{position:fixed;inset:0;z-index:9760;display:grid;place-items:center;box-sizing:border-box;padding:max(8px,env(safe-area-inset-top)) max(12px,env(safe-area-inset-right)) max(8px,env(safe-area-inset-bottom)) max(12px,env(safe-area-inset-left));background:rgba(5,9,36,.78);font-family:'+LB+';color:#fff;-webkit-user-select:none;user-select:none;animation:rfxIn .2s}'
+'#dlb .w{width:min(680px,100%);height:min(430px,calc(100vh - max(8px,env(safe-area-inset-top)) - max(8px,env(safe-area-inset-bottom))));box-sizing:border-box;padding:10px 12px 12px;display:grid;grid-template:auto minmax(0,1fr)/minmax(130px,32%) minmax(0,1fr);gap:9px 12px;border-radius:24px;border:4px solid #0b1030;background:linear-gradient(180deg,var(--a),var(--b));box-shadow:inset 0 3px 0 rgba(255,255,255,.3),0 7px 0 rgba(6,10,40,.6)}'
+'#dlb .hd{grid-column:1/-1;display:flex;align-items:center;gap:8px}#dlb h3{flex:1;min-width:0;margin:0;text-align:center;font:400 clamp(20px,7.4vh,30px)/1 '+LB+';-webkit-text-stroke:6px #0b1030;paint-order:stroke fill;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}#dlb h3 small{display:block;margin-bottom:3px;font-size:11.5px;letter-spacing:.05em;color:#ffe98a;-webkit-text-stroke:3px #0b1030}'
+'#dlb button{height:42px;min-width:44px;padding:0 10px;border-radius:14px;border:3px solid #0b1030;background:linear-gradient(180deg,#5aa8ff,#1f6ae0);box-shadow:0 3px 0 #0b1030;color:#fff;font:400 23px/1 '+LB+';-webkit-text-stroke:4px #0b1030;paint-order:stroke fill;cursor:pointer;touch-action:manipulation}#dlb button:active{transform:translateY(2px);box-shadow:0 1px 0 #0b1030}#dlb .x{background:linear-gradient(180deg,#ff7a6a,#d92b20);font-size:18px}#dlb [data-a=p]{width:100%;background:linear-gradient(180deg,#ffe866,#ffb000)}'
+'#dlb aside{min-height:0;display:flex;flex-direction:column;justify-content:flex-end;gap:7px;padding:8px;border-radius:16px;border:3px solid #0b1030;background:#1b2a66 center/cover;text-align:center;box-sizing:border-box}#dlb aside b{display:block;font-weight:400;font-size:clamp(20px,9vh,38px);line-height:1;-webkit-text-stroke:5px #0b1030;paint-order:stroke fill;color:#ffd23c}#dlb aside small{display:block;font-size:12px;-webkit-text-stroke:3px #0b1030;paint-order:stroke fill}'
+'#dlb ol{list-style:none;margin:0;padding:0;overflow-y:auto;-webkit-overflow-scrolling:touch;display:flex;flex-direction:column;gap:4px;border-radius:14px}#dlb li{flex:none;display:flex;align-items:center;gap:9px;padding:3px 12px 3px 6px;border-radius:12px;background:rgba(9,16,62,.66);font-size:17px}#dlb li b{width:30px;text-align:center;font-weight:400;color:#ffd23c}#dlb li i{width:30px;height:30px;border-radius:9px;overflow:hidden;background:rgba(255,255,255,.18)}#dlb li i svg,#dlb li i img{display:block;width:100%;height:100%}#dlb li span{flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}#dlb li u{text-decoration:none;font-size:10px;padding:2px 6px;border-radius:6px;background:#2fd45c;color:#06210f;vertical-align:middle}#dlb li em{font-style:normal;font-variant-numeric:tabular-nums}#dlb li.me{background:#ffcf00;color:#1a1200}#dlb li.me b{color:#1a1200}#dlb .no{justify-content:center;padding:18px 12px;text-align:center}#dlb .gap{justify-content:center;padding:0;background:none;line-height:.6}'
/* the cup on the level cards, and your place next to the stars */
+'.cdL .cup{position:absolute;right:5px;bottom:5px;z-index:2;width:32px;height:32px;box-sizing:border-box;display:grid;place-items:center;border-radius:11px;border:2px solid #0b1030;background:linear-gradient(180deg,#ffe866,#ffb000);font:400 17px/1 BSE,system-ui;font-style:normal;text-shadow:none;box-shadow:0 2px 0 #0b1030}.cdL .cup:after{content:"";position:absolute;inset:-7px}.cdL .cup:active{filter:brightness(.8)}.cdL>small{padding-right:32px}.mdL .cdL:not(.s9L) .cup{width:26px;height:26px;right:4px;bottom:auto;top:50%;margin-top:-13px;font-size:14px}'
+'#cdRes .st{position:relative}#cdRes .lbR{position:absolute;right:0;top:50%;transform:translateY(-50%);width:min(29%,130px);padding:5px 2px 6px;border-radius:13px;border:2px solid #0b1030;background:linear-gradient(180deg,#ffe866,#ffb000);color:#1a1200;font-family:'+LB+';line-height:1;letter-spacing:0;box-shadow:0 3px 0 #0b1030;cursor:pointer;animation:fnC .35s cubic-bezier(.2,1.6,.4,1) both}#cdRes .lbR b{display:block;font-weight:400;font-size:19px;white-space:nowrap}#cdRes .lbR small{display:block;margin-top:2px;font-size:9px;white-space:nowrap}#cdRes .lbR.rec{background:linear-gradient(180deg,#8dffb4,#1fc463)}'
+'#bsl #bslTopTabs .dlT{background:linear-gradient(180deg,#c46bff,#7a2fe0)!important;color:#fff!important}'
+'@media(orientation:portrait){#dlb .w{height:min(620px,calc(100vh - 110px));grid-template:auto 150px minmax(0,1fr)/minmax(0,1fr)}}';
 document.head.appendChild(st)})();
/* small cards with what you did, they pop up one after the other */""")
rep("try{window.BSChRes(w,S.i,S.fin)}catch(e){console.warn(e)}}","try{window.BSChRes(w,S.i,S.fin)}catch(e){console.warn(e)}lbBar()}")
rep("if(q.e===1&&me===0)snd('pling',4)}","if(q.e===1&&me===0)snd('pling',4);lbBar()}")
rep("$q('#cdRes').onclick=function(e){var b=e.target.closest('[data-g]');if(!b)return;vib(10);","$q('#cdRes').onclick=function(e){var b=e.target.closest('[data-g]');if(!b)return;vib(10);if(b.dataset.g==='top'){lbTop(S?S.i:curI);return}")
rep("$q('#cdGrid').onclick=function(e){","$q('#cdGrid').onclick=function(e){var cu=e.target.closest('.cup');if(cu){vib(8);lbTop(+cu.parentNode.dataset.i);return}")
rep("lv.onclick=function(e){if(e.target.closest('[data-rbx]'))","lv.onclick=function(e){var cu=e.target.closest('.cup');if(cu){vib(8);CD.top(+cu.parentNode.dataset.i);return}if(e.target.closest('[data-rbx]'))")
rep("<b>'+l.n+'</b><small>'+l.N+' mega ramps</small></button>'","<b>'+l.n+'</b><small>'+l.N+' mega ramps</small>'+(o?CUP:'')+'</button>'")
rep("</span><b>'+l.n+'</b></button>'}).join('')}","</span><b>'+l.n+'</b>'+(o?CUP:'')+'</button>'}).join('')}")
rep("<small>Jump right over the ship of Captain Crush!</small><span class=\"s\">'+'★★★'.slice(0,s)+'<u>'+'★★★'.slice(s)+'</u></span></button>'","<small>Jump right over the ship of Captain Crush!</small><span class=\"s\">'+'★★★'.slice(0,s)+'<u>'+'★★★'.slice(s)+'</u></span>'+CUP+'</button>'")
rep("function s9card(sel){","var CUP='<em class=\"cup\" role=\"button\" aria-label=\"Fastest players of this level\">🏆</em>';\nfunction s9card(sel){")
rep("return {rbx:{open:rbOpen,","return {top:lbTop,rbx:{open:rbOpen,")
rep(" var th='';MAPS.forEach(function(m){"," var th='<button type=\"button\" class=\"dlT\" data-dl=\"1\">🪂 DROPPER LEVELS</button>';MAPS.forEach(function(m){")
rep("b.onclick=function(){topMap=b.dataset.map;topLoad()}","b.onclick=function(){if(b.dataset.dl){vib(8);CD.top();return}topMap=b.dataset.map;topLoad()}")
# the car of a friend is drawn where it is now, not where it was when the message was sent
rep("var a=Math.min(.25,(performance.now()-c.at)/1000);","var a=Math.min(.3,(performance.now()-c.at)/1000+.07);")

# the back button of the phone closes the new windows too
rep(" if((e=c('#wtPass.on .x,"," if((e=c('#dlb [data-a=x],.blP .x,.blS [data-a=x]'))){e.click();return true}\n if((e=c('#wtPass.on .x,")

# ---------- 5. the advent calendar is over: button, doors and daily pop-up go ----------
cut("function wtAdvDay(){","/* ---- give rewards ---- */","")
cut("/* ---- 🎄 ADVENT CALENDAR: 24 doors","/* ---- 🎟 BRICKSPEED PASS (online season)","")
cut("var a=$('bslAdv'),p=$('bslPassB');\n","    p=document.createElement('button');p.type='button';p.id='bslPassB';","var p=$('bslPassB');\n  if(!p){var rc=$('bslRoomChip');\n")
rep("top.insertBefore(p,a.nextSibling)}","top.insertBefore(p,rc?rc.nextSibling:top.children[2])}")
rep("  var on=wtOn();a.hidden=!on||wtNow().getMonth()===0&&!WT_TEST;p.hidden=!on;var P=passData()","  var P=passData()")
rep("  a.innerHTML='🎄<span>CALENDAR</span>'+(advDue()?'<i class=\"dot\"></i>':'');p.innerHTML=","  p.innerHTML=")
cut("/* first visit of the day in December: show the calendar */","(function(){var st=document.createElement('style');st.textContent=\n '.wt-chip{","")
cut(" +'.wt-card.adv{border-color"," +'.wr{display:inline-flex","")
rep(".adv-g{grid-template-columns:repeat(12,minmax(0,1fr));gap:4px}.adv-g .dr{aspect-ratio:.8}","")
rep("var a9=$('bslAdv'),t9=","var a9=$('bslRoomChip'),t9=")

# ---------- 9. new number, so every phone fetches it ----------
m=re.findall(r'<meta name="bs-build" content="(\d+)"',s)
if len(m)!=1 or int(build)<=int(m[0]): raise SystemExit('build number '+str(m))
rep('<meta name="bs-build" content="%s"'%m[0],'<meta name="bs-build" content="%s"'%build)
open(dst,'w',encoding='utf-8',newline='').write(s)
print(dst,n0,'->',len(s),'build',m[0],'->',build)
