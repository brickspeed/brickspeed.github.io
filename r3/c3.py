import os,sys,math,subprocess
B=os.path.dirname(os.path.abspath(__file__))+'/';sys.path.insert(0,B)
from PIL import Image,ImageDraw,ImageFont,ImageFilter,ImageEnhance
import tl
F=lambda s:ImageFont.truetype(B+'lil.ttf',s);C={};N=int(tl.TOT*30)
def T(d,x,y,t,s,c='#ffffff',w=None,a='mm'):
    s=int(s);f=C.setdefault(s,F(s));w=w or max(6,s//9);d.text((x,y+s*.07),t,font=f,fill='#0b1030',stroke_width=w,stroke_fill='#0b1030',anchor=a);d.text((x,y),t,font=f,fill=c,stroke_width=w,stroke_fill='#0b1030',anchor=a)
def pop(u): return 1 if u>.2 else .55+.65*min(1,u/.11) if u<.11 else 1.2-.2*(u-.11)/.09
def phone(im,x,y,a,k,c):
    S=int(330*k);p=Image.new('RGBA',(S*2,S*2),(0,0,0,0));d=ImageDraw.Draw(p);w,h=S*.44,S*.84
    d.rounded_rectangle((S-w/2-9,S-h/2-9,S+w/2+9,S+h/2+9),S*.1,fill='#0b1030');d.rounded_rectangle((S-w/2,S-h/2,S+w/2,S+h/2),S*.08,fill='#ffffff');d.rounded_rectangle((S-w/2+11,S-h/2+11,S+w/2-11,S+h/2-11),S*.05,fill=c);d.rounded_rectangle((S-S*.07,S-h/2+20,S+S*.07,S-h/2+31),6,fill='#0b1030')
    p=p.rotate(a,Image.BICUBIC);im.paste(p,(int(x-S),int(y-S)),p)
def arr(d,x,y,s,k,c):
    P=[(x-s*95*k,y),(x-s*5*k,y-78*k),(x-s*5*k,y-34*k),(x+s*85*k,y-34*k),(x+s*85*k,y+34*k),(x-s*5*k,y+34*k),(x-s*5*k,y+78*k)];d.polygon(P,fill=c);d.line(P+P[:2],fill='#0b1030',width=13,joint='curve')
def frame(im,f):
    t=f/30;d=ImageDraw.Draw(im)
    if t<tl.END:
        z=1+.18*max(0,1-t/.15);T(d,540,290,'TILT YOUR PHONE',108*z);T(d,540,398,'with the video',58,'#ffd23c')
        q=[c for c in tl.CUE if c[0]<=t]
        if q:
            t1,w=q[-1];u=t-t1;k=pop(u);L='LEFT' in w;A='ALL' in w;c='#a24bff' if A else '#1fa8ff' if L else '#ff2f5e'
            phone(im,540,1430,min(45,tl.ang(t)) if not A else tl.ang(t),.62,c);d=ImageDraw.Draw(im)
            if not A: arr(d,190 if L else 890,1430,1 if L else -1,k,c)
            T(d,540,1640,w,(96 if A else 112)*k,'#ffffff')
    else:
        u=t-tl.END;k=min(1,u/.2);im=ImageEnhance.Brightness(im.filter(ImageFilter.GaussianBlur(7*k))).enhance(1-.4*k);d=ImageDraw.Draw(im)
        T(d,540,480,'YOU PICK',150*pop(u));T(d,540,640,'THE NEXT CAR',132*pop(max(0,u-.1)),'#ffd23c')
        if u>.7: T(d,540,850,'comment any car you want',68*pop(u-.7))
        if u>1.2: T(d,540,950,'the best one goes in the game',60*pop(u-1.2),'#5dffa0')
        if u>2: T(d,540,1250,'free game, link in bio',52*pop(u-2))
    return im
if __name__=='__main__':
    if sys.argv[1]=='test':
        L=[0,28,54,122,186,214,255,320];o=Image.new('RGB',(225*8,400))
        for k,f in enumerate(L): o.paste(frame(Image.open(B+'f/%s%04d.jpg'%('t' if len(sys.argv)<3 else '',f)).convert('RGB').resize((1080,1920)),f if k<7 else 380).resize((225,400)),(k*225,0))
        o.save(B+'sh.jpg',quality=80)
    else:
        p=subprocess.Popen(['ffmpeg','-y','-v','error','-f','rawvideo','-pix_fmt','rgb24','-s','1080x1920','-r','30','-i','-','-i',B+'s3.flac','-af','loudnorm=I=-14:TP=-1.5','-ar','48000','-c:v','libx264','-crf','18','-preset','veryfast','-pix_fmt','yuv420p','-c:a','aac','-b:a','192k','-shortest','-movflags','+faststart',B+'reel3.mp4'],stdin=subprocess.PIPE)
        for f in range(N): p.stdin.write(frame(Image.open(B+'f/%04d.jpg'%f).convert('RGB'),f).tobytes())
        p.stdin.close();print('enc',p.wait())
