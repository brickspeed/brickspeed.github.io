# text and sound on the film
import sys,os,math,subprocess;B=os.environ['HOME']+'/r1/'
from PIL import Image,ImageDraw,ImageFont
src=open(B+'film.py').read();i=src.index('def pos');exec(src[i:src.index('async def')],globals())
FPS=30;N=390;F=lambda s:ImageFont.truetype(B+'lil.ttf',s);C={}
def T(d,x,y,t,s,c='#ffffff',w=None):
    f=C.setdefault(s,F(s));w=w or max(6,s//9);d.text((x,y+s*.07),t,font=f,fill='#0b1030',stroke_width=w,stroke_fill='#0b1030',anchor='mm');d.text((x,y),t,font=f,fill=c,stroke_width=w,stroke_fill='#0b1030',anchor='mm')
def pill(d,x,y,t,s,bg,fg='#ffffff'):
    f=C.setdefault(s,F(s));l=f.getlength(t)/2+34;d.rounded_rectangle((x-l,y-s*.78+8,x+l,y+s*.78+8),26,fill='#0b1030');d.rounded_rectangle((x-l,y-s*.78,x+l,y+s*.78),26,fill=bg,outline='#0b1030',width=7);d.text((x,y),t,font=f,fill=fg,anchor='mm')
R0={1:0,2:4.2,3:7.7,4:10.6}
def draw(im,f):
    d=ImageDraw.Draw(im);t=f/FPS;x,z,r=pos(f);u=t-R0[r];b=1+.35*max(0,1-u/.16)
    if r<4:
        T(d,540,300,'HOLD THE SCREEN',int(104*(1+.25*max(0,1-t/.18))));T(d,540,412,'when the car is on the star',58,'#ffd23c')
        pill(d,540,1395,('','ROUND 1: EASY','ROUND 2: HARD','ROUND 3: GOOD LUCK')[r],int(54*b),('','#1fbf4a','#ff8a1f','#ff2f5e')[r])
        m=math.hypot(x,z);tx='PERFECT!' if m<.6 else '%.1f m'%m;T(d,540,1530,tx,150,'#5dffa0' if m<.6 else '#ffe45a' if m<3 else '#ffffff');T(d,540,1652,'comment your best number',46)
    else:
        T(d,540,300,'NOW DO IT',int(120*b));T(d,540,430,'FOR REAL',int(120*b),'#ffd23c')
        pill(d,540,1390,'FREE GAME, NO DOWNLOAD',50,'#1fbf4a');T(d,540,1520,'brickspeed.github.io/fun',76,'#ffd23c');T(d,540,1625,'link in bio',54)
    return im
if __name__=='__main__':
    if sys.argv[1]=='test':
        o=Image.new('RGB',(360*6,640))
        for k,f in enumerate([0,20,45,150,260,330]):
            a=Image.open('/home/claude/work/gr/r1.jpg').crop((k*360,0,k*360+360,640)).resize((1080,1920));o.paste(draw(a,f).resize((360,640)),(k*360,0))
        o.save('/home/claude/work/gr/r1t.jpg',quality=88)
    else:
        p=subprocess.Popen(['ffmpeg','-y','-v','error','-f','rawvideo','-pix_fmt','rgb24','-s','1080x1920','-r','30','-i','-','-i',B+'s1.flac','-c:v','libx264','-crf','18','-preset','veryfast','-pix_fmt','yuv420p','-c:a','aac','-b:a','192k','-shortest','-movflags','+faststart',B+'reel1.mp4'],stdin=subprocess.PIPE)
        for f in range(N): p.stdin.write(draw(Image.open(B+'f/%04d.jpg'%f).convert('RGB'),f).tobytes())
        p.stdin.close();print(p.wait())
