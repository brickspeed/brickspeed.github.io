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
