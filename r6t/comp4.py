# Daily Drop Reel: texts, own cut, music of the game + effects
import json,sys,glob,subprocess,numpy as np
import comp
from comp import T,pop,chip,Y,G,BL,R
from PIL import Image,ImageDraw,ImageFilter,ImageEnhance
J={n:json.load(open('dd/%d.json'%n)) for n in(3,0,1,2)}
H2=36;EN=162
PL=[(n,i) for n in(3,0,1) for i in range(len(J[n]))]+[(1,len(J[1])-1,k) for k in range(H2)]+[(2,i) for i in range(len(J[2]))]+[(2,len(J[2])-1,k) for k in range(EN)]
def you(d,j,c='#ffa040'):
    x,y=j.get('yx',.5)*1080,j.get('yy',.4)*1920
    if 90<x<990 and 560<y<1500:
        T(d,x,y-34,'YOU',58,c);d.polygon([(x-22,y+4),(x+22,y+4),(x,y+34)],fill=c,outline='#0b1030',width=6)
def frame(q):
    n,i=PL[q][:2];h=PL[q][2] if len(PL[q])>2 else None
    im=Image.open('dd/%d_%04d.jpg'%(n,i)).convert('RGB');t=i/30;j=J[n][i]
    if h is not None and n==2:
        z=1-.16*min(1,h/EN);W,H=im.size;im=im.crop((int(W*(1-z)/2),int(H*.3*(1-z)),int(W*(1+z)/2),int(H*.3*(1-z)+H*z)))
    im=im.resize((1080,1920),Image.LANCZOS)
    if h is not None:
        u=h/30;k=min(1,u/.15);im=ImageEnhance.Brightness(im.filter(ImageFilter.GaussianBlur(6*k)) if n==1 else im).enhance(1-.36*k)
    d=ImageDraw.Draw(im)
    if n==3:
        if t<1.25:T(d,540,330,'HEY, YOU!',176*(1+.2*max(0,1-t/.15)),Y)
        elif t<2.95:T(d,540,330,'YES, YOU!',176*pop(t-1.25),Y)
        else:T(d,540,290,'YOU CAN\u2019T',150*pop(t-2.95));T(d,540,440,'BEAT ME!',168*pop(t-3.05),R)
    if n==0:
        chip(d,540,270,'YOUR TRY 1',int(80*min(1.2,pop(t+.02))),'#1f6ae0')
        if t<1.3:you(d,j)
        if t>1.6:T(d,540,1400,'TOO EASY!',150*pop(t-1.6),R)
    if n==1:
        if h is None:
            chip(d,540,270,'YOUR TRY 2',int(80*min(1.2,pop(t+.02))),'#e09a00')
            if t<1.6:you(d,j)
            if t>3.2:T(d,540,1480,'SO CLOSE...',118*pop(t-3.2),Y)
        else:T(d,540,850,'TOO SLOW!',176*pop(h/30),R)
    if n==2:
        if h is None:
            chip(d,540,270,'LAST TRY!',int(84*min(1.2,pop(t+.02))),'#d92b20')
            if t<3.4:you(d,j)
            if 5.6<t:T(d,540,1500,'NO NO NO!',130*pop(t-5.6),R)
        else:
            u=h/30;T(d,540,640,'CAN YOU',150*pop(u));T(d,540,800,'BEAT SANTA?',150*pop(u-.12),Y)
            if u>1.6:chip(d,540,1010,'LINK IN BIO',int(82*min(1.2,pop(u-1.6))),'#1fa84a')
            if u>2.7:T(d,540,1210,'comment your time',88*pop(u-2.7),G)
            if u>3.4:T(d,540,1330,'3 tries a day, free',58*pop(u-3.4))
    return im
def seg(f,a,b,g=1):
    raw=subprocess.run(['ffmpeg','-v','error','-ss',str(a),'-t',str(b-a),'-i','v/'+f,'-af','highpass=f=90,acompressor=threshold=-20dB:ratio=3:attack=5:release=80','-ac','1','-ar','48000','-f','f32le','-'],capture_output=True).stdout;x=np.frombuffer(raw,'<f4').astype(float).copy()
    n=240;x[:n]*=np.linspace(0,1,n);x[-n:]*=np.linspace(1,0,n);return x/np.abs(x).max()*g
def sound():
    a9=sys.argv[:];sys.argv[:]=a9[:1];import snd;SR=48000;L=len(PL)/30;N=int(L*SR);S=np.zeros(N+SR*4)
    raw=subprocess.run(['ffmpeg','-v','error','-ss','0','-i','drop.mp3','-t',str(L+1),'-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True).stdout;M=np.frombuffer(raw,'<f4').astype(float)
    if len(M)<N:M=np.tile(M,int(N/len(M))+1)
    M=M[:N].copy()
    def put(t,s,g): i=int(t*SR);k=min(len(s),len(S)-i);S[i:i+k]+=s[:k]*g
    sw,no,tn=snd.sweep,snd.noise,snd.tone;NN=snd.N
    st={3:0};st[0]=len(J[3])/30;st[1]=st[0]+len(J[0])/30;e1=st[1]+len(J[1])/30;st[2]=e1+H2/30;e2=st[2]+len(J[2])/30
    for n in(3,0,1,2):
        put(st[n],no(.3,.12,400,4000,.08),.35)
        for i,o in enumerate(J[n]):
            t=st[n]+i/30
            if o.get('e')=='wh':put(t,no(.55,.25,300,2600,.18),.45)
            if o.get('e')=='thud':put(t,sw(120,38,.5,.16),.9);put(t,no(.14,.05,300,2500),.4)
    put(st[0]+1.3,sw(520,70,1.5,.7),.4);put(e1,sw(110,34,.7,.25),.9);put(e1,no(.4,.14,200,3000),.45)
    for k in range(9):put(e2-2.6+k*.29,sw(95,45,.2,.07),.4+.05*k)
    put(e2,sw(130,30,1,.35),1);put(e2,no(.8,.25,120,4500),.55);[put(e2+q,tn(NN(m),.3,.1),.22) for q,m in((1.6,81),(2.7,88))]
    V=np.zeros(N+SR*4)
    def say(t,x):
        i=int(t*SR);k=min(len(x),len(V)-i);V[i:i+k]+=x[:k];print('say %.2f-%.2f'%(t,t+len(x)/SR))
    S1,N1='s1.mp3','n1.mp3'
    say(.05,seg(S1,0,.46));say(.55,seg(S1,.70,1.12));say(1.22,seg(S1,1.45,3.24));say(3.0,seg(S1,3.97,5.62))
    say(st[0]+.12,seg(N1,0,1.68));say(st[0]+1.75,seg(S1,6.82,9.02))
    say(st[1]+.75,seg(N1,2.32,3.7));say(e1+.03,seg(S1,10.12,11.3))
    say(st[2]+.35,seg(N1,4.8,7.22));say(st[2]+5.45,seg(S1,12.31,14.95))
    say(e2+.15,seg(N1,8.17,9.75));say(e2+1.75,seg(N1,10.0,12.5));say(e2+4.45,seg(N1,12.8,13.4))
    V=V[:N];e=np.abs(V);w=int(.12*SR);e=np.convolve(e,np.ones(w)/w,'same');g=1-.68*np.clip(e/.06,0,1);w=int(.1*SR);g=np.convolve(g,np.ones(w)/w,'same')
    M/=np.abs(M).max();x=M*.5*g+S[:N]*.42*(.55+.45*g)+V*.95;x[-int(.12*SR):]*=np.linspace(1,0,int(.12*SR));x=np.tanh(x*1.05)*.93
    import wave;w=wave.open('dd.wav','wb');w.setnchannels(1);w.setsampwidth(2);w.setframerate(SR);w.writeframes((x*32767).astype('<i2').tobytes());w.close()
if __name__=='__main__':
    if sys.argv[1]=='t':
        L3,L0,L1,L2=[len(J[n]) for n in(3,0,1,2)];a=L3;b=a+L0;e=b+L1;f=e+H2;g=f+L2;F=[8,60,110,a+12,a+70,b+20,b+120,e+20,f+20,f+90,g-30,g+110];o=Image.new('RGB',(280*6,498*2));have=lambda q:glob.glob('dd/%d_%04d.jpg'%PL[q][:2])
        for k,q in enumerate(F):
            while not have(q) and q>0:q-=1
            o.paste(frame(q).resize((280,498)),((k%6)*280,(k//6)*498))
        o.save('c.jpg',quality=70);print(len(PL)/30)
    else:
        sound();O='reel.mp4';p=subprocess.Popen(['ffmpeg','-y','-v','error','-f','rawvideo','-pix_fmt','rgb24','-s','1080x1920','-r','30','-i','-','-i','dd.wav','-c:v','libx264','-preset','veryfast','-crf','19','-pix_fmt','yuv420p','-af','loudnorm=I=-14:TP=-1.2:LRA=11','-ar','48000','-c:a','aac','-b:a','192k','-shortest','-movflags','+faststart','tmp.mp4'],stdin=subprocess.PIPE)
        for q in range(len(PL)):p.stdin.write(frame(q).tobytes())
        p.stdin.close();r=p.wait();import os;r==0 and os.replace('tmp.mp4',O);print('OK',r,len(PL)/30)
