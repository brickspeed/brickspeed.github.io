import os,sys,json,subprocess
B=os.path.dirname(os.path.abspath(__file__))+'/'
from PIL import Image,ImageDraw,ImageFont,ImageFilter,ImageEnhance
F={}
def T(d,x,y,t,s,c='#ffffff',a='mm'):
    s=int(max(6,s));f=F.setdefault(s,ImageFont.truetype(B+'lil.ttf',s));w=max(5,s//9);d.text((x,y+s*.07),t,font=f,fill='#0b1030',stroke_width=w,stroke_fill='#0b1030',anchor=a);d.text((x,y),t,font=f,fill=c,stroke_width=w,stroke_fill='#0b1030',anchor=a)
def pop(u): return 1 if u>.2 else .5+.7*u/.11 if 0<=u<.11 else 1.2-.2*(u-.11)/.09 if u>0 else .01
def chip(d,x,y,t,s,c):
    f=F.setdefault(s,ImageFont.truetype(B+'lil.ttf',s));w=d.textlength(t,font=f);p=s*.55;d.rounded_rectangle((x-w/2-p,y-s*.78,x+w/2+p,y+s*.78),s*.4,fill=c,outline='#0b1030',width=8);d.text((x,y),t,font=f,fill='#fff',anchor='mm',stroke_width=max(3,s//16),stroke_fill='#0b1030')
Y='#ffd23c';G='#5dffa0';BL='#58b0ff';R='#ff6a5a'
def end(im,u,L):
    k=min(1,u/.2);im=ImageEnhance.Brightness(im.filter(ImageFilter.GaussianBlur(7*k))).enhance(1-.42*k);d=ImageDraw.Draw(im)
    for dl,y,t,s,c in L:
        if u>dl:T(d,540,y,t,s*pop(u-dl),c)
    return im
def shell(im,f,J):
    d=ImageDraw.Draw(im);t=f/30;e1,e2,t2,ln,d1,d2=J[0]['end']
    T(d,540,250,'WHERE IS',124*(1+.2*max(0,1-t/.15)));T(d,540,378,'THE BALL?',124*(1+.2*max(0,1-t/.15)),Y)
    if d1+.3<t<e1:chip(d,540,1420,'LEVEL 1',74,'#1fa84a')
    if e1<t<e1+.95:T(d,540,1430,'WHERE?',150*pop(t-e1),Y)
    if e1+1.05<t<t2:T(d,540,1430,'TOO EASY',130*pop(t-e1-1.05),G)
    if t2<t<e2:chip(d,540,1420,'LEVEL 99',74,'#d92b20')
    if t>e2:
        u=t-e2
        for i,x in enumerate((205,540,875)):
            if u>i*.12:T(d,x,1010,str(i+1),190*pop(u-i*.12),['#58b0ff',Y,R][i])
        if u>.5:T(d,540,1290,'COMMENT',120*pop(u-.5));T(d,540,1415,'1, 2 OR 3',150*pop(u-.5),Y)
        if u>1.4:T(d,540,1530,'the answer comes tomorrow',50*pop(u-1.4),G)
    return im
def pen(im,f,J):
    j=J[f];t=f/30;ln=j['len']
    if t>=ln:return end(im,t-ln,[(0,560,'HOW MANY',140,'#ffffff'),(.12,710,'DID YOU SAVE?',122,Y),(.7,930,'comment your number, 0 to 4',62,G),(1.3,1230,'free game, link in bio',54,'#ffffff')])
    d=ImageDraw.Draw(im);u=j['u'];T(d,540,240,'YOU ARE',104);T(d,540,352,'THE GOALIE',118,Y);chip(d,540,480,'SHOT %d OF 4'%(j['r']+1),50,'#1f6ae0')
    a=j['run']-.15;b=j['run']+j['fz']
    if a<u<b+.12:
        k=pop(u-a)
        for i,(x,w,c) in enumerate(((190,'LEFT',BL),(540,'MIDDLE',Y),(890,'RIGHT',R))):
            T(d,x,1250,w,[96,82,92][i]*k,c)
            P=[[(x-70,1380),(x+20,1310),(x+20,1355),(x+70,1355),(x+70,1405),(x+20,1405),(x+20,1450)],[(x,1305),(x+75,1390),(x+30,1390),(x+30,1455),(x-30,1455),(x-30,1390),(x-75,1390)],[(x+70,1380),(x-20,1310),(x-20,1355),(x-70,1355),(x-70,1405),(x-20,1405),(x-20,1450)]][i];d.polygon(P,fill=c);d.line(P+P[:2],fill='#0b1030',width=12,joint='curve')
        q=max(0,min(1,(b-u)/j['fz']));d.rounded_rectangle((140,1510,940,1570),30,fill='#0b1030');d.rounded_rectangle((152,1522,152+max(36,776*q),1558),18,fill=Y if q>.35 else R)
    if u>b+.42:T(d,540,1380,['RIGHT!','LEFT!','MIDDLE!','LEFT!'][j['r']],170*pop(u-b-.42),[R,BL,Y,BL][j['r']])
    return im
def dri(im,f,J):
    j=J[f];d=ImageDraw.Draw(im);t=f/30;N=len(J)
    if f>N-62:return end(im,(f-N+62)/30,[(0,600,'1 TO 10?',190,Y),(.5,790,'be honest',90,'#ffffff'),(1.0,1150,'free game, link in bio',54,G)])
    if not j['g']:
        T(d,540,240,'RATE MY',118);T(d,540,366,'AIR DRIBBLE',118,Y)
        L=[i for i in range(f+1) if J[i].get('e')=='tap']
        if L:T(d,540,1560,'×%d'%len(L),(150+len(L)*9)*pop((f-L[-1])/30+.02),['#ffffff',Y,'#ffb02a','#ff7a3a',R,'#ff5fb0','#c98aff'][min(6,len(L)-1)])
    elif j['r'] and f>j['r']+4:chip(d,220,230,'REPLAY',60,'#e8352c')
    return im
def fin(im,f,J):
    j=J[f];t=f/30
    if t>=13:return end(im,t-13,[(0,560,'WHICH LEVEL',128,'#ffffff'),(.12,705,'DID YOU LOSE IT?',106,Y),(.7,920,'comment it, 1 to 4',70,G),(1.3,1220,'free game, link in bio',54,'#ffffff')])
    d=ImageDraw.Draw(im);z=1+.2*max(0,1-t/.15);T(d,540,200,'KEEP YOUR FINGER',92*z);T(d,540,304,'ON THE BALL',112*z,Y);lv=j['lv'];s=[0,3.2,6.4,9.6][lv];chip(d,540,1500,'LEVEL %d · %s'%(lv+1,['EASY','FAST','CRAZY','FAKE BALLS'][lv]),int(66*min(1.15,pop(t-s+.02))),['#1fa84a','#e09a00','#e8541a','#8a2fe0'][lv])
    if t<2.2:
        x,y=j['xy'];import math;px=540+x*0;
    return im
def word(im,f,J):
    d=ImageDraw.Draw(im);t=f/30
    if t>8.4:
        u=t-8.4;T(d,540,1290,'comment one word',92*pop(u));
        if u>.4:T(d,540,1390,'max 6 letters',66*pop(u-.4),Y)
        if u>1:T(d,540,1500,'the best one is my next video',60*pop(u-1),G)
    return im
def heart(im,x,y,s,a=1,rot=0):
    S=int(s*2.6);h=Image.new('RGBA',(S,S),(0,0,0,0));d=ImageDraw.Draw(h);import math
    P=[(S/2+s*.062*(16*math.sin(q)**3),S/2-s*.062*(13*math.cos(q)-5*math.cos(2*q)-2*math.cos(3*q)-math.cos(4*q))) for q in [i*math.pi/60 for i in range(120)]]
    d.polygon(P,fill='#ff2f55');d.line(P+P[:2],fill='#0b1030',width=max(3,int(s*.07)),joint='curve');d.ellipse((S/2-s*.62,S/2-s*.5,S/2-s*.3,S/2-s*.2),fill='#ff93a8')
    if rot:h=h.rotate(rot,resample=Image.BICUBIC)
    if a<1:h.putalpha(h.getchannel('A').point(lambda v:int(v*a)))
    im.paste(h,(int(x-S/2),int(y-S/2)),h)
def garage(im,f,J):
    d=ImageDraw.Draw(im);t=f/30;j=J[f];li=j['li'];u=j['u'];z=1+.2*max(0,1-t/.15);e=t-j['end']
    T(d,540,215,'HOW MANY CARS',112*z);T(d,540,335,'ARE INSIDE?',122*z,Y)
    if e<0:chip(d,540,1500,'LEVEL %d'%[1,2,99][li]+(' · EMPTY' if li and u<.75 else ''),int(74*min(1.15,pop(u+.03))),['#1fa84a','#e09a00','#d92b20'][li])
    if li<2:
        rt=j['rt']
        if 0<=e and rt<.02:T(d,540,1330,'?',330*pop(e+.02),Y)
        if rt>.1:
            T(d,540,1330,str(j['n']),350*pop(rt-.1),G)
            if li==1 and rt>.45:T(d,500,1530,'GOT IT? DOUBLE TAP',66*pop(rt-.45));heart(im,890,1525,62*pop(rt-.45)*(1+.1*abs(((t*2)%1)-.5)))
    elif e>0:
        T(d,540,1040,'COMMENT',128*pop(e));T(d,540,1180,'YOUR NUMBER',128*pop(e),Y)
        if e>.8:T(d,500,1370,'100% sure? double tap',66*pop(e-.8));heart(im,905,1368,64*pop(e-.8)*(1+.14*abs(((t*2)%1)-.5)))
        if e>1.5:T(d,540,1480,'free game, link in bio',50*pop(e-1.5),G)
    return im
def whack(im,f,J):
    t=f/30;j=J[f];ln=j['len'];n=j['n']
    if t>=ln:
        im=end(im,t-ln,[(0,520,'HOW MANY OF',124,'#ffffff'),(.12,680,'%d CARS?'%n,170,Y),(.7,1060,'comment your score',88,G),(1.4,1240,'free game, link in bio',54,'#ffffff')])
        if t-ln>.35:heart(im,540,880,130*pop(t-ln-.35)*(1+.1*abs(((t*2)%1)-.5)))
        return im
    d=ImageDraw.Draw(im);z=1+.2*max(0,1-t/.15);T(d,540,150,'DOUBLE TAP',112*z);T(d,540,262,'EVERY CAR!',116*z,Y);lv=j['lv'];chip(d,540,1530,'LEVEL %d'%[1,2,99][lv],int(70*min(1.15,pop(t-j['ls']+.03))),['#1fa84a','#e09a00','#d92b20'][lv]);g=j.get('tg')
    if g:
        x,y,u,D=g['x'],g['y'],g['u'],g['d'];q=max(0,1-u/D);c=R if g['b'] else '#ffffff'
        if q>0 and u>.06:
            for w,k in((26,'#0b1030'),(14,c)):d.arc((x-172,y-172,x+172,y+172),-90,-90+360*q,fill=k,width=w)
        if g['b'] and u>.08:T(d,540,1400,'NOT THE BALL!',104*pop(u-.08),R)
        if g['i']==0:
            if u>.35:T(d,540,1400,'YOUR HEART HITS IT',78*pop(u-.35))
            if u>.62:
                v=u-.62;heart(im,x,y,150*(1.25-.25*min(1,v/.15) if v>.08 else v/.08*1.25),1 if v<.6 else max(0,1-(v-.6)/.25),-8)
    return im
LV=['#1fa84a','#e09a00','#d92b20']
def fit(im,f,J):
    j=J[f];t=f/30;ri=j['ri'];u=j['u'];q=t-j['ask']
    d=ImageDraw.Draw(im);z=1+.2*max(0,1-t/.15);v=u-j['done']
    if v>0:T(d,540,300,'YES!' if j['ok'] else 'NOPE!',250*pop(v),G if j['ok'] else R)
    elif q<=0:T(d,540,235,'WILL IT FIT?',158*z);T(d,540,375,'YES OR NO?',112*z,Y)
    if q<=0:chip(d,540,500,'LEVEL %d'%[1,2,3,99][ri],int(56*min(1.15,pop(u+.03))),['#1fa84a','#e09a00','#e8541a','#d92b20'][ri])
    else:
        T(d,540,235,'COMMENT',130*pop(q));T(d,540,385,'YES OR NO',165*pop(q),Y)
        if q>.7:T(d,540,520,'does your friend say the same?',60*pop(q-.7))
        if q>1.4:T(d,540,600,'free game, link in bio',48*pop(q-1.4),G)
    return im
def road(im,f,J):
    j=J[f];t=f/30;li=j['li'];u=j['u'];d=ImageDraw.Draw(im);z=1+.2*max(0,1-t/.15);w=u-j['go']-j['dr'] if li<2 else -1
    if w>0:T(d,540,275,'CAR %d!'%j['a'],210*pop(w),G)
    elif li==2 and u>4.3:
        T(d,540,215,'COMMENT',122*pop(u-4.3));T(d,540,335,'YOUR NUMBER',122*pop(u-4.3),Y)
    elif li==2 and u>2.7:
        T(d,540,215,'WHO IS FASTER,',104*pop(u-2.7));T(d,540,330,'YOU OR YOUR FRIEND?',88*pop(u-2.7),G)
    else:T(d,540,215,'WHICH CAR GETS',100*z);T(d,540,330,'THE GIFT?',124*z,Y)
    chip(d,540,440,'LEVEL %d'%[1,2,99][li],int(46*min(1.15,pop(u+.03))),LV[li])
    for i,(x,y) in enumerate(j['nm']):
        if u>.12+i*.05:T(d,x,y,str(i+1),(84 if li<2 else 78)*pop(u-.12-i*.05),G if li<2 and u>j['go'] and i==j['a']-1 else '#ffffff')
    return im
def race(im,f,J):
    j=J[f];t=f/30;li=j['li'];u=j['u'];d=ImageDraw.Draw(im);z=1+.2*max(0,1-t/.15);w=u-j['out']-.12 if li<2 else -1;e=u-j['all'] if li==2 else -1
    for i,(x,y,on) in enumerate(j['nm']):
        if on and y<1840 and not(li==2 and y<900) and not(w>0 and y<400):T(d,x,y,str(i+1),(92 if li<1 else 84 if li<2 else 74)*min(1,.8+u*3))
    if w>0:T(d,540,275,'CAR %d!'%j['w'],210*pop(w),G)
    elif e>0:
        T(d,540,215,'COMMENT',124*pop(e));T(d,540,340,'YOUR NUMBER',128*pop(e),Y)
        for i,(x,y) in enumerate(j['ex']):
            if e>.15+i*.07:T(d,x,y,str(i+1),130*pop(e-.15-i*.07)*(1+.05*abs(((t*2+i*.2)%1)-.5)),['#ffffff',BL,G,'#ff9ad2',R][i])
        if e>.9:T(d,540,1180,'you pick one,',84*pop(e-.9));T(d,540,1280,'your friend picks one',84*pop(e-.9),G)
        if e>1.7:T(d,500,1480,'free game, link in bio',52*pop(e-1.7),Y)
    else:T(d,540,215,'WHICH CAR COMES',92*z);T(d,540,330,'OUT FIRST?',128*z,Y)
    if e<=0 and w<=0:chip(d,540,440,'LEVEL %d'%[1,2,99][li],int(48*min(1.15,pop(u+.03))),LV[li])
    return im
def hit(im,f,J):
    j=J[f];t=f/30;li=j['li'];u=j['u'];d=ImageDraw.Draw(im);z=1+.2*max(0,1-t/.15);w=u-j['go']-j['dr'] if li<2 else -1
    if w>0:T(d,540,275,'CAR %d!'%j['a'],210*pop(w),G)
    elif li==2 and u>5.1:T(d,540,215,'COMMENT',122*pop(u-5.1));T(d,540,335,'YOUR NUMBER',122*pop(u-5.1),Y)
    elif li==2 and u>3.2:T(d,540,215,'WHO IS FASTER,',104*pop(u-3.2));T(d,540,330,'YOU OR YOUR FRIEND?',88*pop(u-3.2),G)
    else:T(d,540,205,'WHICH CAR',112*z);T(d,540,322,'GETS HIT?',134*z,Y)
    chip(d,540,424,'LEVEL %d'%[1,2,99][li],int(46*min(1.15,pop(u+.03))),LV[li])
    for i,(x,y) in enumerate(j['nm']):
        if u>.0+i*.04:T(d,x,y,str(i+1),(88 if li<2 else 78)*pop(u-i*.04+.06),G if w>0 and i==j['a']-1 else '#ffffff')
    return im
def changed(im,f,J):
    j=J[f];t=f/30;li=j['li'];u=j['u'];d=ImageDraw.Draw(im);z=1+.2*max(0,1-t/.15);a=j['a'] if li<2 else -1;e=j['after'];hid=0<j['v']<1
    if not(.3<j['v']<.7):
        for i,(x,y) in enumerate(j['nm']):
            y-=[110,125,88][li];x+=[14,16,10][li]
            if not hid:T(d,x,y,str(i+1),(84 if li<2 else 72)*(1.35 if a>0 and i==j['an']-1 else 1),G if a>0 and i==j['an']-1 else '#ffffff')
    if a>0:T(d,540,275,'NUMBER %d!'%j['an'],168*pop(a),G)
    elif li==2 and e>2.2:T(d,540,215,'COMMENT',122*pop(e-2.2));T(d,540,335,'ONE NUMBER',126*pop(e-2.2),Y)
    elif li==2 and e>1.1:T(d,540,215,'NO REWATCH!',118*pop(e-1.1),R);T(d,540,335,'does your friend see it?',76*pop(e-1.1))
    elif e<0 and u>.0 and (li or t>.9):T(d,540,215,'REMEMBER',118*pop(u if li else t-.9));T(d,540,335,'THE CARS!',130*pop(u if li else t-.9),Y)
    else:T(d,540,215,'WHICH CAR',112*z);T(d,540,335,'CHANGED?',138*z,Y)
    chip(d,540,440,'LEVEL %d'%[1,2,99][li],int(46*min(1.15,pop(u+.03))),LV[li])
    return im
def odd(im,f,J):
    j=J[f];t=f/30;li=j['li'];u=j['u'];w=j['w'];d=ImageDraw.Draw(im);z=1+.2*max(0,1-t/.15)
    for i,(x,y) in enumerate(j['rw']):T(d,x,y,str(i+1),(76 if li<2 else 62)*(1.3 if w>0 and i==j['a']-1 else 1),G if w>0 and i==j['a']-1 else '#ffffff')
    if w>0:
        x,y=j['xy'];r=j['rad']*(1.6-.6*min(1,w/.15))
        for k,c in((30,'#0b1030'),(16,G)):d.ellipse((x-r-k/2,y-r-k/2,x+r+k/2,y+r+k/2),outline=c,width=k)
        T(d,540,275,'ROW %d!'%j['a'],210*pop(w),G)
    elif li==2 and u>5.4:T(d,540,215,'COMMENT',122*pop(u-5.4));T(d,540,335,'THE ROW NUMBER',108*pop(u-5.4),Y)
    elif li==2 and u>3.6:T(d,540,215,'WHO FINDS IT FIRST,',84*pop(u-3.6));T(d,540,330,'YOU OR YOUR FRIEND?',88*pop(u-3.6),G)
    else:T(d,540,215,'ONE CAR IS',112*z);T(d,540,335,'WRONG!' if li==0 or u<.9 else 'FIND IT!',140*z,Y)
    chip(d,540,440,'LEVEL %d'%[1,2,99][li],int(46*min(1.15,pop(u+.03))),LV[li])
    return im
def trace(im,f,J,a,b,sa,sb,ans,col=0,cta=5.1):
    # shared text for the "follow it" puzzles: question, answer, then the duel and the comment line
    j=J[f];t=f/30;li=j['li'];u=j['u'];d=ImageDraw.Draw(im);z=1+.2*max(0,1-t/.15);w=u-j['go']-j['dr'] if li<2 else -1
    if w>0:T(d,540,275,ans%j['a'],(210 if len(ans)<9 else 160)*pop(w),G)
    elif li==2 and u>cta:T(d,540,215,'COMMENT',122*pop(u-cta));T(d,540,335,'YOUR NUMBER',122*pop(u-cta),Y)
    elif li==2 and u>3.2:T(d,540,215,'WHO IS FASTER,',104*pop(u-3.2));T(d,540,330,'YOU OR YOUR FRIEND?',88*pop(u-3.2),G)
    else:T(d,540,208,a,sa*z);T(d,540,326,b,sb*z,Y)
    chip(d,540,430,'LEVEL %d'%[1,2,99][li],int(46*min(1.15,pop(u+.03))),LV[li])
    for i,(x,y) in enumerate(j['nm']):
        if w>.02 and f and col and i==j['a']-1:continue
        T(d,x,y,str(i+1),(88 if li<2 else 78)*(1 if li==0 else pop(u-i*.04+.06)),G if w>0 and i==j['a']-1 else '#ffffff')
    return im
def maze(im,f,J):return trace(im,f,J,'WHICH EXIT','IS THE WAY OUT?',118,108,'EXIT %d!')
def pipe(im,f,J):return trace(im,f,J,'WHICH CAR','GETS WET?',118,140,'CAR %d!')
def pipeb(im,f,J):return trace(im,f,J,'WHICH CAR','GETS WET?',118,140,'CAR %d!')
def pipea(im,f,J,c1="YESTERDAY'S LEVEL 99",c2='NEW · LEVEL 100'):
    # first the answer to level 99 of the day before, then a new level
    j=J[f];t=f/30;li=j['li'];u=j['u'];d=ImageDraw.Draw(im);z=1+.2*max(0,1-t/.15);w=u-j['go']-j['dr'] if li<2 else -1
    if w>0:T(d,540,265,'CAR %d!'%j['a'],210*pop(w),G)
    elif li<2 and u>j['go']+.3:T(d,540,208,'DID YOU GET',112*pop(u-j['go']-.3));T(d,540,326,'IT RIGHT?',140*pop(u-j['go']-.3),G)
    elif li==2 and u>5.3:T(d,540,215,'COMMENT',122*pop(u-5.3));T(d,540,335,'YOUR NUMBER',122*pop(u-5.3),Y)
    elif li==2 and u>3.4:T(d,540,215,'WHO IS FASTER,',104*pop(u-3.4));T(d,540,330,'YOU OR YOUR FRIEND?',88*pop(u-3.4),G)
    else:T(d,540,208,'WHICH CAR',118*z);T(d,540,326,'GETS WET?',140*z,Y)
    chip(d,540,430,c1 if li<2 else c2,int(46*min(1.15,pop(u+.03))),'#e09a00' if li<2 else '#d92b20')
    for i,(x,y) in enumerate(j['nm']):T(d,x,y,str(i+1),78*(1 if f<3 else pop(u-i*.04+.06)),G if w>0 and i==j['a']-1 else '#ffffff')
    return im
def dry(im,f,J):return trace(im,f,J,'WHICH CAR','STAYS DRY?',118,128,'CAR %d!',cta=5.3)
def power(im,f,J):return trace(im,f,J,'WHICH CAR','GETS POWER?',118,118,'CAR %d!',cta=5.3)
def pipec(im,f,J):return pipea(im,f,J,"YESTERDAY'S LEVEL 100",'NEW · LEVEL 101')
def curl(d,x,y,r,ccw,c):
    import math
    for w,k in((34,'#0b1030'),(18,c)):
        P=[(x+(-1 if ccw else 1)*r*math.cos(a),y+r*math.sin(a)) for a in [-2.5+i*.1 for i in range(37)]];d.line(P,fill=k,width=w,joint='curve')
        a=1.1;e=9 if w>20 else 0;s=-1 if ccw else 1;cx,cy=x+s*r*math.cos(a),y+r*math.sin(a);R=[(-28-e,-4-e*.5),(28+e,-4-e*.5),(0,34+e*1.4)];d.polygon([(cx+s*(px*math.cos(a)-py*math.sin(a)),cy+px*math.sin(a)+py*math.cos(a)) for px,py in R],fill=k)
def gear(im,f,J):
    j=J[f];t=f/30;li=j['li'];u=j['u'];d=ImageDraw.Draw(im);z=1+.2*max(0,1-t/.15);w=u-j['go']-j['dr'] if li<2 else -1
    if w>0:T(d,540,265,j['a']+'!',260*pop(w),BL if j['a']=='A' else R)
    elif li==2 and u>5.1:T(d,540,215,'COMMENT',122*pop(u-5.1));T(d,540,335,'A OR B',150*pop(u-5.1),Y)
    elif li==2 and u>3.2:T(d,540,215,'WHO IS FASTER,',104*pop(u-3.2));T(d,540,330,'YOU OR YOUR FRIEND?',88*pop(u-3.2),G)
    else:T(d,540,208,'WHICH WAY DOES',98*z);T(d,540,326,'THE CAR SPIN?',116*z,Y)
    chip(d,540,430,'LEVEL %d'%[1,2,99][li],int(46*min(1.15,pop(u+.03))),LV[li])
    for k,x,c in(('A',300,BL),('B',780,R)):
        if w>0 and k!=j['a']:continue
        q=1.25 if w>0 else 1+.05*abs(((t*1.6+(k=='B')*.5)%1)-.5)*2;T(d,x-75,1480,k,170*q,c);curl(d,x+75,1480,58*q,k=='A',c)
    return im
def fuse(im,f,J):
    im=trace(im,f,J,'WHICH ROCKET','FLIES UP?',112,140,'ROCKET %d!',1);j=J[f]
    if j['li']==2 and j['u']>5.1:T(ImageDraw.Draw(im),540,1550,'happy new year!',70*pop(j['u']-5.1),G)
    return im
def run(n):
    J=json.load(open(B+n+'.json'));N=len(J)-(1 if J[-1].get('stop') else 0);fr=lambda f:globals()[n](Image.open(B+'%s/%04d.jpg'%(n,f)).convert('RGB').resize((1080,1920),Image.LANCZOS),f,J)
    if len(sys.argv)>2:
        L=[int(x) for x in sys.argv[2].split(',')];o=Image.new('RGB',(270*len(L),480))
        for i,f in enumerate(L):o.paste(fr(f).resize((270,480)),(i*270,0))
        o.save(B+n+'_t.jpg',quality=82);return
    p=subprocess.Popen(['ffmpeg','-y','-v','error','-f','rawvideo','-pix_fmt','rgb24','-s','1080x1920','-r','30','-i','-','-i',B+n+'.flac','-af','loudnorm=I=-14:TP=-1.5','-ar','48000','-c:v','libx264','-crf','19','-preset','veryfast','-pix_fmt','yuv420p','-c:a','aac','-b:a','192k','-shortest','-movflags','+faststart',B+n+'.mp4'],stdin=subprocess.PIPE)
    for f in range(N):p.stdin.write(fr(f).tobytes())
    p.stdin.close();print(n,'enc',p.wait(),N)
if __name__=='__main__':run(sys.argv[1])
