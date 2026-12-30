# Música original por código + voz + sonidos.  python3 mix.py kanban|cliente
import sys,subprocess,io,json,re,numpy as np,soundfile as sf
from scipy.ndimage import uniform_filter1d as uf, maximum_filter1d as mf
from scipy.signal import butter,sosfiltfilt,sosfilt,fftconvolve
k=sys.argv[1]; J=json.load(open('ev_calle.json')); T=json.load(open('t.json')); DUR=J['DUR']; R=48000; N=int(DUR*R); rng=np.random.default_rng(3); db=lambda d:10**(d/20)
fl=lambda x,t,f,o=2: sosfiltfilt(butter(o,f,t,fs=R,output='sos'),x,axis=0); hz=lambda m:440*2**((m-69)/12)
def pon(o,x,a,g=1,pan=0):
    a=int(round(a*R))
    if a<0: x=x[-a:]; a=0
    if x.ndim==1: x=x[:,None]*np.array([1-max(0,pan),1+min(0,pan)])
    n=min(len(x),len(o)-a)
    if n>0: o[a:a+n]+=x[:n]*g
tt=lambda d: np.arange(int(d*R))/R
def tecla(m,d=.9): q=tt(d); f=hz(m); y=(np.sin(2*np.pi*f*q+1.6*np.exp(-q*9)*np.sin(2*np.pi*f*2*q))+.25*np.sin(2*np.pi*f*3*q)*np.exp(-q*12))*np.exp(-q*4.2); y[:90]*=np.linspace(0,1,90); y[-600:]*=np.linspace(1,0,600); return y
def bajo(m,d): q=tt(d); f=hz(m); y=np.tanh(1.8*(np.sin(2*np.pi*f*q)+.35*np.sin(4*np.pi*f*q)))*np.exp(-q*2.2); y[:150]*=np.linspace(0,1,150); y[-900:]*=np.linspace(1,0,900); return y
def bombo(): q=tt(.3); return np.sin(2*np.pi*np.cumsum(48+95*np.exp(-q*34))/R)*np.exp(-q*11)
def palma(): q=tt(.18); y=fl(rng.normal(size=len(q)),'bandpass',(900,5200)); e=sum(np.exp(-np.maximum(q-d,0)*g)*(q>=d) for d,g in ((0,260),(.011,260),(.022,38))); y=y*e; return y/np.abs(y).max()
def hh(o=0): q=tt(.16 if o else .05); y=fl(rng.normal(size=len(q)),'highpass',7500)*np.exp(-q*(26 if o else 90)); return y/np.abs(y).max()
def pad(ms,d): q=tt(d); y=sum(np.sin(2*np.pi*hz(m)*q*(1+c))+.3*np.sin(4*np.pi*hz(m)*q*(1-c)) for m in ms for c in (-.0016,.0016)); e=np.minimum(1,q/.25)*np.minimum(1,(d-q)/.3); return y*e/len(ms)/2
mus=np.zeros((N,2)); C={}
def nt(a,m,g,p=0,d=.9): C.setdefault((m,d),tecla(m,d)); pon(mus,C[(m,d)],a+rng.uniform(-.004,.004),g*rng.uniform(.9,1.08),p)
B=60/126; fin=10.55
def cuerda(ms,d):
    q=tt(d); y=np.zeros((len(q),2))
    for m in ms:
        for c in (-.004,.0045): x=sum(np.sin(2*np.pi*h*np.cumsum(np.full(len(q),hz(m)*(1+c)))/R)/h**1.4 for h in range(1,8)); y+=x[:,None]*np.array([.5+60*c,.5-60*c])
    e=np.minimum(1,q/.05)*np.minimum(1,(d-q)/.12); return fl(y*e[:,None],'lowpass',4200)/len(ms)/3
def mar(m,d=.45): q=tt(d); f=hz(m); y=np.sin(2*np.pi*f*q)*np.exp(-q*9)+.3*np.sin(2*np.pi*3.93*f*q)*np.exp(-q*26); y[:40]*=np.linspace(0,1,40); return y
def silb(m,d): q=tt(d); f=hz(m)*(1+.006*np.sin(2*np.pi*5.5*q)); y=np.sin(2*np.pi*np.cumsum(f)/R)+.02*fl(rng.normal(size=len(q)),'highpass',3000); return y*np.minimum(1,q/.03)*np.minimum(1,(d-q)/.06)
sac=lambda: fl(rng.normal(size=int(.06*R)),'bandpass',(5000,11000))*np.hanning(int(.06*R))
ac=[(43,(59,62,67)),(40,(59,64,67)),(48,(60,64,67)),(50,(57,62,66))]; mel=[(0,79,.4),(1,83,.4),(1.5,86,.8),(3,83,.4),(3.5,81,.4),(4,79,.8),(5.5,76,.4),(6,79,.8),(8,84,.4),(9,83,.4),(9.5,81,.9),(11,79,.4),(11.5,81,.4),(12,78,.8),(13.5,81,.4),(14,86,1.2)]
n0=int(fin/B); a0=fin-n0*B
corte=5.0,5.5
for i in range(-1,n0):
    a=a0+i*B; b,c=ac[(max(0,i)//4)%4]
    if a<0: a=max(a,0)
    pon(mus,bajo(b-12,B*.45),a,.6); pon(mus,bajo(b-5 if i%4==3 else b-12,B*.4),a+B/2,.4)
    for p,x in zip((-.35,0,.35),c): nt(a+B/2,x,.17,p,.35)
    pon(mus,bombo(),a,.7 if i%2==0 else .35); i%2 and pon(mus,palma(),a,.34,.05)
    for h in range(4): pon(mus,sac(),a+h*B/4,.06 if h%2 else .03,.25); pon(mus,mar(c[(i*4+h)%3]+12,.3),a+h*B/4,.075,.45 if h%2 else -.45)
    pon(mus,hh(i%4==3),a+B/2,.12,-.3)
for rep in (0,1):
    for p,m_,d in mel:
        a=a0+(rep*16+p)*B
        if a<fin-.3: pon(mus,silb(m_,d*B*.95),a,.085,.1); nt(a,m_,.10,-.1,.6)
for a,b_ in ((8.42,43),): [pon(mus,mar(x,.8),a+.06+i*.055,.22,(-1)**i*.4) for i,x in enumerate((79,83,86,91))]
sub=tt(.7); y=fl(rng.normal(size=len(sub)),'bandpass',(700,7000))*(sub/.7)**3; [pon(mus,y/np.abs(y).max(),a-.7,.14) for a in (5.0,fin)]
c=(55,59,62,67,71,79); pon(mus,bombo(),fin,.9); pon(mus,bajo(31,2.6),fin,.7); pon(mus,cuerda(c,DUR-fin-.02),fin,.75)
for i,x in enumerate((67,71,74,79,83,86,91)): pon(mus,mar(x,1.0),fin+.1+i*B/4,.2,(-1)**i*.4)
for p,m_,d in ((3,83,.5),(3.5,86,.5),(4,91,2.0)): pon(mus,silb(m_,d*B),fin+p*B,.07,.1)
for i in range(4): pon(mus,palma(),fin+(1+i)*B,.2,.05); pon(mus,bajo(31,B*.5),fin+(1+i)*B,.35)
q0=np.arange(N)/R; mus*=(1-.96*np.clip((q0-(fin-.13))/.03,0,1)*(q0<fin-.005))[:,None]
ir=rng.normal(size=(int(.6*R),2))*np.exp(-np.arange(int(.6*R))/R*9)[:,None]; ir=fl(ir,'bandpass',(250,6500)); ir/=np.sqrt((ir**2).sum(0)); sala=lambda x,g:x+g*np.stack([fftconvolve(x[:,q],ir[:,q])[:N] for q in (0,1)],1)
mus=sala(mus,.14); mus/=np.sqrt(np.mean(mus**2)); mus*=db(-20)
v=sf.read(f'voz/c.wav')[0]; v=fl(v,'highpass',80); v=v+fl(v,'highpass',4000)*.2; e=np.sqrt(uf(v**2,int(.05*R)).clip(1e-9)); v=v/np.sqrt(np.mean(v[e>.2*e.max()]**2)); e=np.sqrt(sosfilt(butter(1,10,'lowpass',fs=R,output='sos'),v**2).clip(1e-6)); v=v*np.minimum(1,(1/e.clip(.3))**.4)*db(-15)
H=np.zeros((N,2)); pon(H,v,0); H=sala(H,.03); w=int(.2*R); env=uf(mf((uf(np.abs(H[:,0]),int(.05*R))>.012).astype(float),w),w)[:,None]; mus=mus*(1-.34*env)-fl(mus,'bandpass',(600,3500))*(.22*env)
fx=np.zeros((N,2))
def lee(i): b=subprocess.run(['ffmpeg','-v','error','-i',f'sfx/{i}.mp3','-ac','2','-ar',str(R),'-f','f32le','-'],capture_output=True).stdout; x=np.frombuffer(b,'f4').reshape(-1,2).astype(float); return x/np.abs(x).max()
SM={i:lee(i) for i in (1105,2380)}; pk={i:np.argmax(uf(np.abs(x).mean(1),200))/R for i,x in SM.items()}
def tono(f0,f1,d,c): q=tt(d); f=f1+(f0-f1)*np.exp(-q*40); y=np.sin(2*np.pi*np.cumsum(f)/R)*np.exp(-q*c); y[:50]*=np.linspace(0,1,50); return y
def camp(f,d=.6,c=8): q=tt(d); return sum(g*np.sin(2*np.pi*f*h*q)*np.exp(-q*c*l) for h,g,l in ((1,1,1),(2.76,.35,2),(5.4,.15,3)))/1.4
for a,q,g in J['EV']:
    p=rng.uniform(-.25,.25)
    if q=='barrido': pon(fx,SM[1105],a-pk[1105],db(-17)*g)
    elif q=='papel': pon(fx,SM[2380],a-pk[2380],db(-19)*g,p)
    elif q=='golpe': pon(fx,tono(150,46,.45,8),a,db(-9)*g); pon(fx,palma(),a,db(-20)*g)
    elif q=='sello': pon(fx,tono(210,80,.2,20),a,db(-12)); pon(fx,palma(),a,db(-22))
    elif q=='plop': pon(fx,tono(420*g,820*g,.15,28),a,db(-17),p)
    elif q=='paso': pon(fx,tono(150,70,.09,45),a,db(-17),-.2 if g else .2); pon(fx,fl(rng.normal(size=int(.05*R)),'bandpass',(600,3500))*np.exp(-tt(.05)*70),a,db(-27),-.2 if g else .2)
    elif q=='aire': y=fl(rng.normal(size=int(.32*R)),'bandpass',(500,4500))*np.hanning(int(.32*R)); pon(fx,y/np.abs(y).max(),a-.1,db(-21)*g,p)
    elif q=='auto': q_=tt(1.6); y=fl(rng.normal(size=len(q_)),'bandpass',(90,700))*np.hanning(len(q_)); y/=np.abs(y).max(); pn=np.linspace(-.9,.9,len(q_)); pon(fx,np.stack([y*(1-np.maximum(0,pn)),y*(1+np.minimum(0,pn))],1),a,db(-19)*g)
    elif q=='campana': [pon(fx,camp(f,.7,7),a+i*.05,db(-22)*g) for i,f in enumerate((1568,1976))]
    elif q=='toque': pon(fx,tono(900,420,.07,50),a,db(-13)); pon(fx,tono(180,90,.08,50),a,db(-13))
    elif q=='tecla': pon(fx,tono(1250+90*(g%4),900,.035,110),a,db(-18),p)
    elif q=='toc': pon(fx,tono(260,120,.12,42),a,db(-15)*g,p); pon(fx,fl(rng.normal(size=int(.03*R)),'lowpass',2500)*np.exp(-tt(.03)*160),a,db(-19)*g,p)
    elif q=='reloj': pon(fx,camp(2300 if int(round(a/.268))%2 else 1750,.06,60),a,db(-31),.4); pon(fx,tono(180,110,.05,70),a,db(-26),-.3)
    elif q=='cadena': [pon(fx,camp(rng.uniform(1900,4200),.09,50),a+i*.032,db(-31),p) for i in range(6)]
    elif q=='alarma': [pon(fx,tono(880,880,.09,16),a+i*.13,db(-27)) for i in range(2)]
    elif q=='nota': pon(fx,mar([72,74,76,79,81,84,86,88,91][g],.8),a,db(-14),.25)
    elif q=='tic': pon(fx,tono(1500*g,1100*g,.04,110),a,db(-22),p)
    elif q=='error': pon(fx,np.tanh(3*tono(190,150,.16,12)),a,db(-20)); pon(fx,np.tanh(3*tono(170,120,.24,10)),a+.13,db(-20))
    elif q=='bajo': pon(fx,tono(420,120,.5,6),a,db(-17))
    elif q=='logro': [pon(fx,camp(f),a+i*.07,db(-20)*g) for i,f in enumerate((1047,1319,1568))]
    elif q=='moneda': pon(fx,camp(2100+rng.uniform(-200,200),.3,18),a,db(-24),p)
    elif q=='caja': [pon(fx,camp(f,.9,6),a+i*.06,db(-17)) for i,f in enumerate((1568,2093,2637))]; pon(fx,tono(150,50,.4,9),a,db(-11))
    elif q=='lapiz': y=fl(rng.normal(size=int(.45*R)),'bandpass',(2500,7000))*np.abs(np.sin(2*np.pi*7*tt(.45))); pon(fx,y/np.abs(y).max(),a,db(-31))
o=mus+H+fx; o=np.tanh(o*1.1)/1.1; z=int(.25*R); o[-z:]*=np.linspace(1,0,z)[:,None]; sf.write(f'{k}.wav',o,R)
r=lambda x:round(20*np.log10(np.sqrt(np.mean(x**2))+1e-9),1)
for a,b in ((0,5),(5,fin),(fin,DUR)): i=slice(int(a*R),int(b*R)); print(k,round(a,1),'mús',r(mus[i]),'voz',r(H[i]),'fx',r(fx[i]),'pico',round(np.abs(o[i]).max(),2))
