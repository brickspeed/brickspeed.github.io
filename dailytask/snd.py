# own music and sounds for every Reel, made from the event list
import json,sys,numpy as np,wave,subprocess
SR=48000;rg=np.random.default_rng(4)
def env(n,a,d): x=np.arange(n)/SR;return np.minimum(1,x/max(a,1e-4))*np.exp(-x/d)
def sweep(f0,f1,l,d,w='sin'):
    n=int(l*SR);x=np.arange(n)/SR;f=f1+(f0-f1)*np.exp(-x*9/l);p=2*np.pi*np.cumsum(f)/SR;s=np.sin(p);s=np.sign(s)*.5 if w=='sq' else s;return s*env(n,.002,d)
def tone(f,l,d,h=(1,.4,.15)): n=int(l*SR);x=np.arange(n)/SR;return sum(a*np.sin(2*np.pi*f*(i+1)*x) for i,a in enumerate(h))*env(n,.003,d)
def noise(l,d,lo,hi,a=.002):
    n=int(l*SR);s=np.fft.rfft(rg.standard_normal(n));f=np.fft.rfftfreq(n,1/SR);s[(f<lo)|(f>hi)]=0;s=np.fft.irfft(s,n);return s/np.abs(s).max()*env(n,a,d)
N=lambda m:440*2**((m-69)/12)
def go(n):
    J=json.load(open(n+'.json'));L=len(J)/30+.1;M=np.zeros(int((L+3)*SR));S=np.zeros_like(M)
    def put(B,t,s,g): i=int(t*SR);k=min(len(s),len(B)-i);B[i:i+k]+=s[:k]*g if k>0 else 0
    bpm,root,sc,st={'shell':(132,45,[0,3,7,10,12],0),'pen':(120,43,[0,3,5,7,10],1),'dri':(140,48,[0,4,7,9,12],2),'fin':(128,50,[0,2,7,9,12],0),'word':(116,53,[0,4,7,11,12],2),'garage':(138,43,[0,3,7,10,12],0),'whack':(150,45,[0,3,5,7,12],1),'fit':(134,50,[0,4,7,9,12],1),'road':(112,48,[0,4,7,11,12],2),'race':(152,43,[0,3,7,10,12],0),'hit':(126,46,[0,3,5,7,10],2),'changed':(118,41,[0,2,3,7,10],1),'odd':(144,51,[0,2,4,7,9],0),'maze':(130,47,[0,3,5,7,10],0),'pipe':(122,49,[0,4,7,9,12],2),'pipeb':(128,46,[0,4,7,9,12],0),'pipea':(124,44,[0,3,7,10,12],2),'pipec':(126,48,[0,4,7,9,12],0),'dry':(118,50,[0,2,4,7,9],2),'power':(136,45,[0,3,5,7,10],1),'gear':(132,48,[0,2,4,7,9],2),'fuse':(140,45,[0,3,7,8,12],1)}[n];b=60/bpm;t=0;k=0;ch=[0,-4,3,-2] if n!='dri' else [0,-3,5,7]
    kick=sweep(150,45,.3,.12);hat=noise(.05,.018,7000,15000);clap=noise(.18,.07,900,5000)
    while t<L:
        c=ch[(k//16)%4]
        if k%4==0:put(M,t,kick,.8)
        if k%8==4:put(M,t,clap,.3)
        if k%2:put(M,t,hat,.16)
        if k%4 in((0,3) if st else (2,3)):put(M,t,tone(N(root+c-12),.22,.12,(1,.6,.3,.2)),.42)
        if k%(2 if st==2 else 4)==(0 if st==2 else 2) or k%16 in(3,11):put(M,t,tone(N(root+12+c+sc[(k*3+k//5)%5]),.3,.11,(1,.25,.3)),.15)
        t+=b/4;k+=1
    duck=np.ones_like(M);tap=0
    for i,o in enumerate(J):
        e=o.get('e');t=i/30
        if o.get('l'):put(S,t,tone(N(76),.2,.08),.3);put(S,t+.09,tone(N(83),.35,.14),.3)
        if not e:continue
        big=0
        if e=='wh':put(S,t,noise(.2,.08,500,3500,.05),.38)
        elif e in('in','ot'):put(S,t,noise(.34,.13,300,3000,.09),.42);put(S,t,sweep(*((95,170) if e=='in' else (190,90)),.32,.13,'sq'),.2)
        elif e=='pop':put(S,t,sweep(260,620,.16,.06),.6);put(S,t,noise(.07,.02,900,6000),.35)
        elif e=='bad':put(S,t,sweep(160,90,.32,.14,'sq'),.45)
        elif e=='thud':put(S,t,sweep(110,40,.4,.14),.9);put(S,t,noise(.12,.04,300,2500),.4)
        elif e=='win':[put(S,t+q*.08,tone(N(72+x),.5,.2),.24) for q,x in enumerate((0,4,7,12))]
        elif e=='kick':put(S,t,sweep(190,50,.35,.12),1);put(S,t,noise(.1,.03,800,6000),.6);big=1
        elif e=='net':put(S,t,noise(.35,.12,1500,9000),.4);put(S,t,sweep(90,35,.6,.2),.7);put(S,t,noise(1.1,.5,500,2600,.12),.35)
        elif e=='freeze':[put(S,t+q*.25,tone(N(84),.07,.03,(1,.5)),.22) for q in range(3)]
        elif e=='tap':tap+=1;put(S,t,sweep(260,90,.18,.06),.8);put(S,t,noise(.06,.02,1200,7000),.4);put(S,t,tone(N(72+[0,2,4,7,9,12,14,16,19][min(8,tap-1)]),.35,.14),.3)
        elif e=='flip':put(S,t,noise(.4,.2,300,2500,.15),.5)
        elif e=='shot':put(S,t,sweep(220,40,.5,.16),1);put(S,t,noise(.15,.05,700,7000),.8);big=1
        elif e=='goal':put(S,t,sweep(120,28,1.4,.5),1.1);put(S,t,noise(1.3,.4,60,1400),.7);put(S,t+.1,noise(3,1.5,500,2800,.25),.55);[put(S,t+.12,sum(np.sign(np.sin(2*np.pi*N(x)*(1+dt)*np.arange(int(1.3*SR))/SR)) for dt in(-.002,.003))*np.minimum(1,np.arange(int(1.3*SR))/2400)*np.minimum(1,(int(1.3*SR)-np.arange(int(1.3*SR)))/9000),.045) for x in(55,59,62,67)];[put(S,t+.5+q*.36,noise(.5,.16,300,5000),.35) for q in range(5)];big=2
        elif e=='rep':put(S,t,noise(.3,.12,400,4000,.08),.4)
        elif e=='lvl':put(S,t,tone(N(76),.2,.08),.3);put(S,t+.09,tone(N(83),.35,.14),.3)
        elif e=='boom':put(S,t,sweep(130,32,.8,.28),1);put(S,t,noise(.7,.2,120,4500),.7);big=1
        elif e=='splash':put(S,t,noise(.8,.28,500,7000,.01),.8);put(S,t,sweep(420,120,.3,.1),.5)
        elif e=='fizz':put(S,t,noise(1.6,.9,3500,12000,.05),.3)
        elif e=='click':put(S,t,noise(.03,.009,1800,9000),.55);put(S,t,tone(N(79+(i*5)%9),.05,.018,(1,.3)),.16)
        if big:
            a=int(t*SR);m=int((.5 if big==1 else 1.6)*SR);x=np.linspace(.25,1,m);duck[a:a+m]=np.minimum(duck[a:a+m],x[:len(duck[a:a+m])])
    x=(M*duck*.62+S)[:int(L*SR)];x[-int(.25*SR):]*=np.linspace(1,0,int(.25*SR));x=np.tanh(x*1.1);x=x/np.abs(x).max()*.92;w=wave.open(n+'.wav','wb');w.setnchannels(1);w.setsampwidth(2);w.setframerate(SR);w.writeframes((x*32767).astype('<i2').tobytes());w.close();subprocess.run(['ffmpeg','-y','-v','error','-i',n+'.wav','-ac','2',n+'.flac']);print(n,round(L,1),'s')
for n in sys.argv[1:]:go(n)
