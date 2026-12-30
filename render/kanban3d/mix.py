# Música original por código + voz + sonidos.  python3 mix.py kanban|cliente
import sys,subprocess,io,json,re,numpy as np,soundfile as sf
from scipy.ndimage import uniform_filter1d as uf, maximum_filter1d as mf
from scipy.signal import butter,sosfiltfilt,sosfilt,fftconvolve
k=sys.argv[1]; J=json.load(open('ev_kanban3d.json')); T=json.load(open(f't_{k}.json')); DUR=J['DUR']; R=48000; N=int(DUR*R); rng=np.random.default_rng(3); db=lambda d:10**(d/20)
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
# giro = donde llega la solución
if k=='kanban': giro=T[9][0]-.25; B=60/112; ten=[(45,(57,60,64)),(41,(57,60,65)),(43,(55,59,62)),(40,(56,59,64))]; sol=[(41,(60,65,69)),(43,(59,62,67)),(45,(60,64,69)),(48,(60,64,67))]; mel=[72,76,79,76,74,79,83,79]
else: giro=T[9][0]-.25; B=60/104; ten=[(50,(57,62,65)),(46,(58,62,65)),(43,(58,62,67)),(45,(57,61,64))]; sol=[(43,(59,62,67)),(50,(57,62,66)),(40,(59,64,67)),(48,(60,64,67))]; mel=[74,79,83,79,78,81,86,81]
fin=T[-2][0]-.12
# tensión: hacia atrás desde el giro para que caiga justo
n=int(giro/B)
for i in range(n+1):
    a=giro-(i+1)*B; j=n-i; b,c=ten[((n-i)//4)%4]
    if a<-B: break
    if (i+1)%4==0: pon(mus,pad(c,B*4+.3),a,.30)
    pon(mus,bajo(b-12,B*.9),a,.5 if (i+1)%2==0 else .22); pon(mus,hh(),a+B/2,.10,.3)
    nt(a,c[j%3]+12,.16,-.3,.5); nt(a+B/2,c[(j+1)%3]+12,.12,.3,.5)
    if (i+1)%4==0: pon(mus,bombo(),a,.6)
sub=tt(1.0); y=fl(rng.normal(size=len(sub)),'bandpass',(700,6000))*(sub/1.0)**3; pon(mus,y/np.abs(y).max(),giro-1.0,.16)
# solución
m=int((fin-giro)/B+.5)
for i in range(m):
    a=giro+i*B; b,c=sol[(i//4)%4]; g=.8 if i<4 else 1
    if i%4==0: pon(mus,pad(c,B*4+.2),a,.22)
    pon(mus,bajo(b-12,B*.45),a,.55*g); pon(mus,bajo(b-12 if i%4<3 else b-5,B*.4),a+B/2,.36*g)
    [nt(a+B/2,x,.17,p,.45) for x,p in zip(c,(-.35,0,.35))]
    pon(mus,bombo(),a,.62*(1 if i%2==0 else .35)); 
    if i%2: pon(mus,palma(),a,.30,.05)
    pon(mus,hh(),a,.07,-.3); pon(mus,hh(i%4==3),a+B/2,.12,-.3)
    if i%2==0: nt(a,mel[(i//2)%8],.2,.15,.8); nt(a+B*.75,mel[(i//2+1)%8],.11,-.15,.6)
b,c=(48,(60,64,67,72,76)) if k=='kanban' else (43,(59,62,67,71,79))
pon(mus,bombo(),fin,.9); pon(mus,bajo(b-12,2.0),fin,.6); pon(mus,pad(c,DUR-fin),fin,.4)
for i,x in enumerate(c): nt(fin+i*.05,x+12,.3,(-1)**i*.3,2.2)
def cuerda(ms,d,sube=0):
    q=tt(d); y=np.zeros((len(q),2))
    for j,m in enumerate(ms):
        for c in (-.004,.0,.0045):
            f=hz(m)*(1+c)*(1+.0025*np.sin(2*np.pi*(5+.2*j)*q+j)); ph=np.cumsum(f)/R; x=sum(np.sin(2*np.pi*h*ph)/h**1.35 for h in range(1,9)); y+=x[:,None]*np.array([.5+.3*np.sign(c),.5-.3*np.sign(c)])
    e=np.minimum(1,q/.22)*np.minimum(1,(d-q)/.3); e=e*(q/d)**1.6 if sube else e; return fl(y*e[:,None],'lowpass',3800)/len(ms)/3
def mar(m,d=.5): q=tt(d); f=hz(m); y=np.sin(2*np.pi*f*q)*np.exp(-q*9)+.3*np.sin(2*np.pi*3.93*f*q)*np.exp(-q*26); y[:40]*=np.linspace(0,1,40); return y
sac=lambda: fl(rng.normal(size=int(.07*R)),'bandpass',(5000,11000))*np.hanning(int(.07*R))
pon(mus,cuerda((57,64,69),2.4,1),T[4][1]-2.2,.5); pon(mus,cuerda((55,62,67,71),1.9,1),giro-1.95,.75)
for i in range(16): pon(mus,palma(),giro-.95+.95*(1-(1-i/16)**1.0),.03+.012*i,.1)
esc=[0,1,2,1]
for i in range(m):
    a=giro+i*B; b,c=sol[(i//4)%4]; av=a>=T[17][0]-.1
    for h in range(4): pon(mus,mar(c[(i*4+h)%3]+12+(12 if h==3 else 0)),a+h*B/4,(.17 if av else .09)*(1 if h%2==0 else .7),.45 if h%2 else -.45); pon(mus,sac(),a+h*B/4,.05 if h%2 else .025,.25)
    if i%4==0 and i>=4: pon(mus,cuerda([x+(12 if av else 0) for x in c],B*4+.25),a,.55 if av else .34)
pon(mus,cuerda((60,64,67,72,79),DUR-fin),fin,.9); pon(mus,cuerda((55,59,62,67),1.5,1),fin-1.5,.7)
for i,x in enumerate((72,76,79,84,88,91)): pon(mus,mar(x,.9),fin+.35+i*B/4,.2,(-1)**i*.4)
q0=np.arange(N)/R
for a,b in ((T[1][0]+.02,T[1][0]+.40),(fin-.16,fin-.01)): mus*=(1-.97*np.clip((q0-a)/.04,0,1)*(q0<b))[:,None]     # silencio antes del golpe
ir=rng.normal(size=(int(.6*R),2))*np.exp(-np.arange(int(.6*R))/R*9)[:,None]; ir=fl(ir,'bandpass',(250,6500)); ir/=np.sqrt((ir**2).sum(0)); sala=lambda x,g:x+g*np.stack([fftconvolve(x[:,q],ir[:,q])[:N] for q in (0,1)],1)
mus=sala(mus,.14); mus/=np.sqrt(np.mean(mus**2)); mus*=db(-20)
v=sf.read(f'voz/{k}_c.wav')[0]; v=fl(v,'highpass',80); v=v+fl(v,'highpass',4000)*.2; e=np.sqrt(uf(v**2,int(.05*R)).clip(1e-9)); v=v/np.sqrt(np.mean(v[e>.2*e.max()]**2)); e=np.sqrt(sosfilt(butter(1,10,'lowpass',fs=R,output='sos'),v**2).clip(1e-6)); v=v*np.minimum(1,(1/e.clip(.3))**.4)*db(-15)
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
for a,b in ((0,giro),(giro,fin),(fin,DUR)): i=slice(int(a*R),int(b*R)); print(k,round(a,1),'mús',r(mus[i]),'voz',r(H[i]),'fx',r(fx[i]),'pico',round(np.abs(o[i]).max(),2))
