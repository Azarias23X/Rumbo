# Mezcla: música real al compás + narración + efectos, con la música bajando bajo la voz.  python mix.py salida.wav
import sys,subprocess,io,os,numpy as np,soundfile as sf
from scipy.ndimage import uniform_filter1d as uf, maximum_filter1d as mf
from scipy.signal import butter,sosfiltfilt,sosfilt,fftconvolve
D=os.path.dirname(os.path.abspath(__file__)); V=D+'/../lanz/voz'; R=48000; DUR=55.2; N=int(DUR*R); rng=np.random.default_rng(3)
def lee(f,ch=2):
    b=subprocess.run(['ffmpeg','-v','error','-i',f,'-ac',str(ch),'-ar',str(R),'-f','wav','-c:a','pcm_f32le','-'],capture_output=True).stdout
    return sf.read(io.BytesIO(b),always_2d=True)[0]
def filt(x,tipo,f,o=2): return sosfiltfilt(butter(o,f,tipo,fs=R,output='sos'),x,axis=0)
def pon(o,x,t,g=1):
    a=int(round(t*R)); 
    if a<0: x=x[-a:]; a=0
    n=min(len(x),len(o)-a); 
    if n>0: o[a:a+n]+=x[:n]*g
db=lambda d:10**(d/20)
# --- música: la caída del tema (38,51 s) cae en 14,4; empalme en compás para que el golpe final sea 52,8
m=lee(D+'/mus/32.mp3'); corte=43.2; f=int(.03*R)
A=m[int(24.11*R):int((corte+24.11)*R)+f].copy(); B=m[int((corte+36.11)*R)-f:int((DUR+36.11)*R)].copy()
mus=np.zeros((N+R,2)); A[-2*f:]*=np.linspace(1,0,2*f)[:,None]**.5; B[:2*f]*=np.linspace(0,1,2*f)[:,None]**.5
pon(mus,A,0); pon(mus,B,corte-f/R); mus=mus[:N]; mus[:int(.8*R)]*=np.linspace(0,1,int(.8*R))[:,None]
mus/=np.sqrt(np.mean(mus[int(15*R):int(43*R)]**2)); mus*=db(-17)
g=np.ones(N); t=np.arange(N)/R; g*=np.interp(t,[0,13.7,13.95,14.38,14.4],[1.5,1.7,.12,.05,1.12]); mus*=g[:,None]   # silencio justo antes de la caída
# --- voz
def voz(i):
    x=lee(f'{V}/5_{i}.wav',1)[:,0]; e=np.sqrt(uf(x**2,960).clip(0)); on=np.where(e>.02*e.max()*2)[0]; return x[max(0,on[0]-960):on[-1]+4000]
def limpia(x):
    x=filt(x,'highpass',85); x=x+filt(x,'highpass',3500)*.25; x/=np.sqrt(np.mean(x**2)); e=np.sqrt(sosfilt(butter(1,12,'lowpass',fs=R,output='sos'),x**2).clip(1e-6)); return x*np.minimum(1,(1/e.clip(.3))**.35)*db(-15)
LUG={0:.45,2:9.95,3:14.95,4:19.5,5:24.25,6:29.05,7:33.85,8:38.65,10:48.45}; H=np.zeros(N); cues=[]
for i,a in LUG.items():
    if os.path.exists(f'{V}/5_{i}.wav'): x=limpia(voz(i)); pon(H,x,a); cues.append((i,a,a+len(x)/R))
    else: print('FALTA',i)
for i,C,L in ((1,(1.06,2.44),(4.92,6.12,7.72)),(9,(1.15,3.6),(43.3,44.42,46.52))):   # frases partidas en sus pausas y puestas al compás
    x=limpia(voz(i)); c=[0]+[int(q*R) for q in C]+[len(x)]
    for p,q,a in zip(c,c[1:],L): pon(H,x[p:q],a); cues.append((i,a,a+(q-p)/R))
for c in cues: print('voz',c[0],round(c[1],2),round(c[2],2))
ir=rng.normal(size=(int(.9*R),2))*np.exp(-np.arange(int(.9*R))/R*7)[:,None]; ir=filt(ir,'bandpass',(300,5000)); ir/=np.sqrt((ir**2).sum(0)); rv=np.stack([fftconvolve(H,ir[:,k])[:N] for k in (0,1)],1)
sala=np.interp(t,[0,14.3,14.5],[.16,.16,.07])[:,None]; hab=H[:,None]+rv*sala
k=int(.22*R); env=uf(mf((uf(np.abs(H),int(.05*R))>.012).astype(float),k),k)
mus=mus*(1-.52*env[:,None])-filt(mus,'bandpass',(500,3500))*(.28*env[:,None])
# --- efectos
S={int(f[:-4]):lee(f'{D}/sfx/{f}') for f in os.listdir(D+'/sfx')}; S={k:v/np.abs(v).max() for k,v in S.items()}; pk={1490:.73,1492:1.08,166:.34,175:.46,2350:.45,2638:1.31,2719:6.97,2908:.98,2909:.15,3005:.03,3115:.11,3120:.10,1485:.10,2295:.24,1695:1.36}
fx=np.zeros((N,2))
def s(k,t,d=-12,v=1,pan=0,corta=None):
    """efecto k con su pico en t; v = velocidad"""
    x=S[k]; 
    if corta: x=x[:int((pk[k]+corta)*R)].copy(); n=min(len(x),int(.15*R)); x[-n:]*=np.linspace(1,0,n)[:,None]
    if v!=1: i=np.arange(0,len(x)-1,v); x=np.stack([np.interp(i,np.arange(len(x)),x[:,c]) for c in (0,1)],1)
    pon(fx,x*np.array([1-max(0,pan),1+min(0,pan)]),t-pk[k]/v,db(d))
s(2909,.12,-13,.8); 
for a in (.9,1.55,2.4,3.3,4.1): s(166,a,-24,.8+a%1*.3,(-1)**int(a*2)*.4)      # objetos que pasan
for a in (4.8,5.4,6.0,7.2,7.8): s(3115,a,-13,1,(-1)**int(a*5)*.3)
s(2909,4.8,-15); s(175,8.4,-13); s(3115,6.0,-14,.8); s(2909,8.4,-17); s(1492,9.62,-13)
x=np.zeros(int(4.1*R)); tt=np.arange(len(x))/R; rs=filt(rng.normal(size=(len(x),2)),'bandpass',(700,7000)); fq=np.cumsum(70*(9**(tt/4.1)))/R
pon(fx,(rs*.35+np.sin(2*np.pi*fq)[:,None]*.35)*((tt/4.1)**2.6)[:,None],9.75,db(-11))                       # subida propia
s(2719,13.75,-15,1.35,corta=.12)
for j in range(9): s(166,12.1+j*.17,-25+j,1+j*.08,(-1)**j*.6)
s(1485,13.85,-12); s(2908,14.4,-5); s(2909,14.42,-5); s(2638,15.3,-15)
s(1492,19.22,-13); [s(3005,19.2+a+.08,-11,.9+j*.09,(-1)**(j+1)*.4) for j,a in enumerate((1.2,1.8,2.4,3.0))]; [s(166,19.2+a,-21,1.3) for a in (1.2,1.8,2.4,3.0)]
s(1490,24.1,-15)
for j in range(8): s(3005,24+j*.6,-10,.8*2**(j*2/12)); s(1485,24+j*.6+.02,-27,1.3)
s(175,28.82,-14)
met=S[1485]
for j,(q,_) in enumerate(((9,0),(6,0),(4,0),(15,0))):                                                # una moneda por caída
    for i in range(q): s(1485,28.8+.12+j*.18+i*(3.4/15 if j==3 else 2.2/q)+.34,-24+(i%3),1.7+i*.05+j*.1,(j-1.5)*.45)
s(1490,33.6,-15); s(166,34.95,-16); s(166,36.5,-16,1.2); s(3005,37.15,-8,1.1); s(2638,37.35,-14); s(3120,34.7,-17)
s(1492,38.45,-15); s(2350,39.4,-12); s(2350,40.7,-16,1.15); s(1695,39.3,-20,corta=2)
s(2909,43.2,-10)
for a in (44.4,45.0,45.6,46.2): s(3115,a,-13,1,(-1)**int(a*5)*.3)
s(175,46.78,-12); s(2909,46.8,-9)
s(2908,48.0,-8); s(2638,48.6,-15); s(3005,49.15,-9); s(3120,49.7,-18); s(2350,52.8,-13); s(2909,52.8,-12)
o=mus+hab+fx*.9; o[-int(.9*R):]*=np.linspace(1,0,int(.9*R))[:,None]**1.5
o=np.tanh(o*1.15)/1.15; sf.write(sys.argv[1],o,R)
r=lambda x:round(20*np.log10(np.sqrt(np.mean(x**2))+1e-9),1)
for a,b in ((0,4.8),(4.8,9.6),(9.6,14.4),(14.4,19.2),(24,28.8),(38.4,43.2),(43.2,48),(48,55.2)): i=slice(int(a*R),int(b*R)); print(a,'mús',r(mus[i]),'voz',r(H[i]),'fx',r(fx[i]),'pico',round(np.abs(o[i]).max(),2))
