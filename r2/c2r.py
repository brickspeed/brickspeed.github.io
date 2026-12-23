import os,sys,math,subprocess
from PIL import Image,ImageDraw,ImageFont,ImageEnhance
B=os.environ['HOME']+'/r2/';F=lambda s:ImageFont.truetype(B+'lil.ttf',s);C={};N=192;TOT=300
def T(d,x,y,t,s,c='#ffffff',w=None,a='mm'):
    s=int(s);f=C.setdefault(s,F(s));w=w or max(6,s//9);d.text((x,y+s*.07),t,font=f,fill='#0b1030',stroke_width=w,stroke_fill='#0b1030',anchor=a);d.text((x,y),t,font=f,fill=c,stroke_width=w,stroke_fill='#0b1030',anchor=a)
def pop(u): return 1 if u>.22 else .6+.55*min(1,u/.12) if u<.12 else 1.15-.15*(u-.12)/.1
def step(d,x,y,n,t,u,c):
    if u<0: return
    k=pop(u);r=int(50*k);d.ellipse((x-r-8,y-r-8,x+r+8,y+r+8),fill='#0b1030');d.ellipse((x-r,y-r,x+r,y+r),fill=c);d.text((x,y),str(n),font=C.setdefault(int(64*k),F(int(64*k))),fill='#ffffff',anchor='mm');T(d,x+84,y,t,68*k,a='lm')
def arrow(im,x,y,u):
    # points down-left to the name of the account
    dy=18*math.sin(u*9);d=ImageDraw.Draw(im);P=[(x-28,y-190+dy),(x+28,y-190+dy),(x+28,y-70+dy),(x+82,y-70+dy),(x,y+dy),(x-82,y-70+dy),(x-28,y-70+dy)]
    d.polygon(P,fill='#ffd23c');d.line(P+[P[0],P[1]],fill='#0b1030',width=13,joint='curve')
def frame(f):
    g=min(f,N-1);im=Image.open(B+'f/%04d.jpg'%g).convert('RGB').resize((1080,1920));t=f/30;d=ImageDraw.Draw(im)
    if f<N:
        T(d,540,400,'YOU CAN PLAY',118*(1+.2*max(0,1-t/.15)));T(d,540,530,'THIS REEL',118*(1+.2*max(0,1-t/.15)),'#ffd23c')
        if t>1.: T(d,540,640,'for real. right inside instagram',50*pop(t-1.))
    else:
        u=(f-N)/30;k=min(1,u/.25);z=1+.05*k;w,h=int(1080/z),int(1920/z);im=im.crop(((1080-w)//2,(1920-h)//2,(1080+w)//2,(1920+h)//2)).resize((1080,1920));im=ImageEnhance.Brightness(im).enhance(1-.42*k);d=ImageDraw.Draw(im)
        T(d,540,330,'NOW YOU',165*pop(u));T(d,540,500,'LAND IT',165*pop(max(0,u-.12)),'#ffd23c')
        step(d,150,760,1,'tap our name below',u-.6,'#ff2f5e');step(d,150,910,2,'tap the link',u-1.5,'#ff8a1f');step(d,150,1060,3,'PLAY. no download',u-2.4,'#1fbf4a')
        if u>.6: arrow(im,215,1500,u)
    return im
if sys.argv[1]=='test':
    o=Image.new('RGB',(300*6,533))
    for k,f in enumerate((0,45,110,185,215,299)): o.paste(frame(f).resize((300,533)),(k*300,0))
    o.save(B+'sh.jpg',quality=78)
else:
    p=subprocess.Popen(['ffmpeg','-y','-v','error','-f','rawvideo','-pix_fmt','rgb24','-s','1080x1920','-r','30','-i','-','-i',B+'s2.flac','-af','loudnorm=I=-14:TP=-1.5','-ar','48000','-c:v','libx264','-crf','18','-preset','veryfast','-pix_fmt','yuv420p','-c:a','aac','-b:a','192k','-shortest','-movflags','+faststart',B+'reel2.mp4'],stdin=subprocess.PIPE)
    for f in range(TOT): p.stdin.write(frame(f).tobytes())
    p.stdin.close();print('enc',p.wait())
