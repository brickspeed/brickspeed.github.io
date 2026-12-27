# Daily Drop Reel: texts, own cut, music of the game + effects
import json,sys,glob,subprocess,numpy as np
import comp
from comp import T,pop,chip,Y,G,BL,R
from PIL import Image,ImageDraw,ImageFilter,ImageEnhance
J=[json.load(open('dd/%d.json'%n)) for n in(0,1,2)]
H1=20;H2=26;EN=96  # held frames after try 1, try 2, the end
PL=[(0,i) for i in range(len(J[0]))]+[(1,i) for i in range(len(J[1]))]+[(1,len(J[1])-1,k) for k in range(H2)]+[(2,i) for i in range(len(J[2]))]+[(2,len(J[2])-1,k) for k in range(EN)]
def frame(q):
    n,i=PL[q][:2];h=PL[q][2] if len(PL[q])>2 else None
    im=Image.open('dd/%d_%04d.jpg'%(n,i)).convert('RGB').resize((1080,1920),Image.LANCZOS);t=i/30;j=J[n][i]
    if h is not None:
        u=h/30;k=min(1,u/.15);im=ImageEnhance.Brightness(im.filter(ImageFilter.GaussianBlur(6*k)) if n==1 else im).enhance(1-(.35 if n==1 else .3)*k)
    d=ImageDraw.Draw(im)
    if n==0:
        z=1+.25*max(0,1-t/.15);T(d,540,250,'3 TRIES TO',104*z);T(d,540,372,'BEAT SANTA',122*z,'#ff6a5a')
        chip(d,540,500,'TRY 1',56,'#1f6ae0')
        if t>1.75:T(d,540,1400,'OOPS',200*pop(t-1.75),R)
    if n==1:
        if h is None:
            chip(d,540,270,'TRY 2',int(84*min(1.2,pop(t+.02))),'#e09a00')
            if t>1.4:T(d,540,1470,'COME ON...' if t<3.6 else 'GO GO GO',(104 if t<3.6 else 124)*pop(t-(1.4 if t<3.6 else 3.6)),Y)
        else:T(d,540,800,'SO CLOSE!',160*pop(h/30));T(d,540,950,'SANTA WINS',138*pop(h/30-.1),R)
    if n==2:
        if h is None:
            chip(d,540,270,'LAST TRY',int(84*min(1.2,pop(t+.02))),'#d92b20')
            if t<7:
                T(d,540,1500,'#%d'%j['p'],150,Y);T(d,540,1610,'of 8',56)
            if t>7.6:T(d,540,1540,'NECK AND NECK',98*pop(t-7.6),Y)
        else:
            u=h/30;T(d,540,690,'WHO WON?',176*pop(u),Y)
            if u>.45:T(d,540,900,'1 = ME',118*pop(u-.45),'#ffa040')
            if u>.65:T(d,540,1035,'2 = SANTA',118*pop(u-.65),R)
            if u>1.2:T(d,540,1240,'comment 1 or 2',74*pop(u-1.2),G)
            if u>1.7:T(d,540,1400,'new level every day, link in bio',50*pop(u-1.7))
    return im
def sound():
    a9=sys.argv[:];sys.argv[:]=a9[:1];import snd;SR=48000;L=len(PL)/30;N=int(L*SR);S=np.zeros(N+SR*4)
    raw=subprocess.run(['ffmpeg','-v','error','-ss','0','-i','mu/drop.mp3','-t',str(L+1),'-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True).stdout;M=np.frombuffer(raw,'<f4').astype(float)
    if len(M)<N:M=np.tile(M,int(N/len(M))+1)
    M=M[:N].copy()
    def put(t,s,g): i=int(t*SR);k=min(len(s),len(S)-i);S[i:i+k]+=s[:k]*g
    sw,no,tn=snd.sweep,snd.noise,snd.tone;NN=snd.N
    st=[0,len(J[0])/30,(len(J[0])+len(J[1])+H2)/30];e1=(len(J[0])+len(J[1]))/30;e2=st[2]+len(J[2])/30
    for n in(0,1,2):
        put(st[n],no(.3,.12,400,4000,.08),.4)
        for i,o in enumerate(J[n]):
            t=st[n]+i/30
            if o.get('e')=='wh':put(t,no(.55,.25,300,2600,.18),.55)
            if o.get('e')=='thud':put(t,sw(120,38,.5,.16),1);put(t,no(.14,.05,300,2500),.45)
    put(1.75,sw(520,70,1.5,.7),.55);put(1.75,no(1.4,.6,200,1800,.3),.35)
    put(e1,sw(110,34,.7,.25),1);put(e1,no(.4,.14,200,3000),.6);put(e1+.1,sw(170,90,.6,.25,'sq'),.35)
    for k in range(9):put(e2-2.6+k*.29,sw(95,45,.2,.07),.5+.05*k)
    n=int(2.4*SR);x=np.arange(n)/SR;put(e2-2.4,np.sin(2*np.pi*np.cumsum(180+260*(x/2.4)**2)/SR)*(x/2.4)**2*.5,.5)
    put(e2,sw(130,30,1,.35),1.1);put(e2,no(.8,.25,120,4500),.7);[put(e2+q,tn(NN(m),.3,.1),.3) for q,m in((.45,76),(.65,81),(1.2,88))]
    g=np.ones(N);a=int(e2*SR);g[a:]=.42;b=int(.5*SR);g[a-int(.35*SR):a]=np.linspace(1,.1,int(.35*SR));g[a:a+b]=np.linspace(.1,.42,b)
    z=int(e1*SR);g[z:z+int(H2/30*SR)]=.3
    M/=np.abs(M).max();x=M*g*.62+S[:N]*.62;x[-int(.12*SR):]*=np.linspace(1,0,int(.12*SR));x=np.tanh(x*1.05)*.93
    import wave;w=wave.open('dd.wav','wb');w.setnchannels(1);w.setsampwidth(2);w.setframerate(SR);w.writeframes((x*32767).astype('<i2').tobytes());w.close()
if __name__=='__main__':
    if sys.argv[1]=='t':
        a=len(J[0]);b=a+len(J[1]);c=b+H2;e=c+len(J[2]);F=[2,70,a+3,a+60,a+130,b+10,c+3,c+60,c+150,e-40,e+8,e+80];o=Image.new('RGB',(330*6,587*2));have=lambda q:glob.glob('dd/%d_%04d.jpg'%PL[q][:2])
        for k,q in enumerate(F):
            while not have(q) and q>0:q-=1
            o.paste(frame(q).resize((330,587)),((k%6)*330,(k//6)*587))
        o.save('/tmp/c.png');print(len(PL)/30)
    else:
        sound();O='BrickSpeed Reel 3 Beat Santa.mp4';p=subprocess.Popen(['ffmpeg','-y','-v','error','-f','rawvideo','-pix_fmt','rgb24','-s','1080x1920','-r','30','-i','-','-i','dd.wav','-c:v','libx264','-preset','veryfast','-crf','19','-pix_fmt','yuv420p','-af','loudnorm=I=-14:TP=-1.2:LRA=11','-ar','48000','-c:a','aac','-b:a','192k','-shortest','-movflags','+faststart','tmp.mp4'],stdin=subprocess.PIPE)
        for q in range(len(PL)):p.stdin.write(frame(q).tobytes())
        p.stdin.close();r=p.wait();import os;r==0 and os.replace('tmp.mp4',O);print('OK',r,len(PL)/30)
