# Mezcla: guitarra, voz cercana y sonidos de cosas reales (papel, lápiz, pájaros, lluvia).  python mix.py salida.wav
import sys,subprocess,io,os,numpy as np,soundfile as sf
from scipy.ndimage import uniform_filter1d as uf, maximum_filter1d as mf
from scipy.signal import butter,sosfiltfilt,sosfilt,fftconvolve
D=os.path.dirname(os.path.abspath(__file__)); R=48000; DUR=57.5; N=int(DUR*R); rng=np.random.default_rng(3); t=np.arange(N)/R
def lee(f,ch=2):
    b=subprocess.run(['ffmpeg','-v','error','-i',f,'-ac',str(ch),'-ar',str(R),'-f','wav','-c:a','pcm_f32le','-'],capture_output=True).stdout; return sf.read(io.BytesIO(b),always_2d=True)[0]
def filt(x,tipo,f,o=2): return sosfiltfilt(butter(o,f,tipo,fs=R,output='sos'),x,axis=0)
def pon(o,x,a,g=1):
    a=int(round(a*R)); 
    if a<0: x=x[-a:]; a=0
    n=min(len(x),len(o)-a); 
    if n>0: o[a:a+n]+=x[:n]*g
db=lambda d:10**(d/20)
# --- música: el tema se abre en el segundo 16; lluvia con la parte serena; el final, con su cierre suave
m=lee(D+'/mus/1073.mp3'); F0=.49; tr=[(0,34,0),(34,38,14),(38,DUR,92)]; mus=np.zeros((N,2)); f=int(.06*R)
for a,b,c in tr:
    i0=int((a+c+F0)*R)-(f if a else 0); x=m[i0:int((b+c+F0)*R)+f].copy(); w=np.linspace(0,1,2*f)[:,None]**.5
    if a: x[:2*f]*=w
    if b<DUR: x[-2*f:]*=w[::-1]
    pon(mus,x,a-(f/R if a else 0))
mus/=np.sqrt(np.mean(mus[int(17*R):int(33*R)]**2)); mus*=db(-18.5)
osc=filt(mus,'lowpass',900); k=np.interp(t,[0,33.9,34.1,37.2,38.2],[0,0,1,1,0])[:,None]; mus=mus*(1-k)+osc*k*.95
mus*=np.interp(t,[0,.6,15.5,16,52,52.2,DUR-2.2,DUR],[.0,1.75,1.7,1,1,1.6,1.6,0])[:,None]
# --- voz: (tanda, desde, hasta, dónde)
V=[('a',.25,2.66,.7),('a',6.42,7.78,3.35),('a',12.8,13.75,6.4),('a',14.84,15.82,7.65),('a',21.94,22.68,10.9),('a',23.83,24.84,11.65),
   ('b',2.06,3.69,16.1),('b',5.75,6.74,19.15),('b',8.69,10.03,22.1),('d',.2,2.53,25.05),('d',7.79,8.5,28.4),('d',8.85,10.8,29.05),('d',11.6,12.76,31.45),
   ('c',.16,1.72,34.35),('c',1.96,3.13,36.0),('c',3.5,5.26,38.0),('c',6.66,8.82,41.35),('c',10.23,11.98,46.5),('c',13.34,14.0,50.45),('c',15.12,16.78,51.35),('c',18.14,19.37,53.95)]
T={g:lee(f'{D}/voz/{g}.wav',1)[:,0] for g in 'abcd'}; H=np.zeros(N); cues=[]
def limpia(x):
    x=filt(x,'highpass',75); x=x+filt(x,'highpass',4000)*.18+filt(x,'bandpass',(110,240))*.15; e=np.sqrt(uf(x**2,int(.05*R)).clip(1e-9)); x=x/np.sqrt(np.mean(x[e>.2*e.max()]**2)); e=np.sqrt(sosfilt(butter(1,10,'lowpass',fs=R,output='sos'),x**2).clip(1e-6)); return x*np.minimum(1,(1/e.clip(.3))**.35)*db(-15.5)
for g,a,b,d in V:
    x=limpia(T[g][int(a*R):int(b*R)].copy()); n=int(.03*R); x[:n]*=np.linspace(0,1,n); n=int(.07*R); x[-n:]*=np.linspace(1,0,n); pon(H,x,d); cues.append((round(d,2),round(d+b-a,2)))
print(cues)
ir=rng.normal(size=(int(.45*R),2))*np.exp(-np.arange(int(.45*R))/R*13)[:,None]; ir=filt(ir,'bandpass',(250,5500)); ir/=np.sqrt((ir**2).sum(0)); hab=H[:,None]+.06*np.stack([fftconvolve(H,ir[:,k])[:N] for k in (0,1)],1)
k=int(.25*R); env=uf(mf((uf(np.abs(H),int(.05*R))>.012).astype(float),k),k); mus=mus*(1-.42*env[:,None])-filt(mus,'bandpass',(500,3500))*(.24*env[:,None])
# --- sonidos
S={int(x[:-4]):lee(f'{D}/sfx/{x}') for x in os.listdir(D+'/sfx')}; S={k:v/np.abs(v).max() for k,v in S.items()}; fx=np.zeros((N,2)); pk={k:np.argmax(uf(np.abs(v).mean(1),200))/R for k,v in S.items()}
def s(k,a,d=-14,v=1,pan=0,corta=None):
    x=S[k]; p=pk[k]
    if corta: i=max(0,int((p-.25)*R)); x=x[i:i+int(corta*R)].copy(); p-=i/R; n=min(len(x),int(.2*R)); x[-n:]*=np.linspace(1,0,n)[:,None]; n=min(len(x),480); x[:n]*=np.linspace(0,1,n)[:,None]
    if v!=1: i=np.arange(0,len(x)-1,v); x=np.stack([np.interp(i,np.arange(len(x)),x[:,c]) for c in (0,1)],1)
    pon(fx,x*np.array([1-max(0,pan),1+min(0,pan)]),a-p/v,db(d))
def cama(k,a,b,d,e=.8,des=5):
    n=int((b-a)*R); x=S[k][int(des*R):int(des*R)+n].copy(); q=int(e*R); x[:q]*=np.linspace(0,1,q)[:,None]; x[-q:]*=np.linspace(1,0,q)[:,None]; x/=np.sqrt(np.mean(x**2)); pon(fx,x,a,db(d))
def plop(a,f0=420,d=-13,pan=0):
    """plastilina: un «plop» blando"""
    n=int(.16*R); q=np.arange(n)/R; y=np.sin(2*np.pi*np.cumsum(f0*(1+1.1*np.exp(-q*55)))/R)*np.exp(-q*30)+filt(rng.normal(size=n),'lowpass',1400)*np.exp(-q*90)*.35; y[:60]*=np.linspace(0,1,60); pon(fx,y[:,None]*np.array([1-max(0,pan),1+min(0,pan)]),a,db(d))
cama(2467,0,10.3,-33,1.2); cama(2467,16,34,-39,1,30); cama(2467,38.2,57.5,-36,1.5,50); cama(1249,33.8,38.4,-27,.5,10)
for i,a in enumerate((2.5,2.85,3.4,3.75,4.1)): s(2385,a,-27+i%2*2,1.25+.1*i,(-1)**i*.3,.35)     # terrones
plop(4.35,300,-15); plop(5.45,430,-13); s(166,7.0,-27,.7); plop(7.75,470,-12); s(166,8.7,-27,.8); plop(9.05,540,-12)
for a in (10,16,28,50): s(1105,a,-13,.95)                                                         # hoja que cruza
for a,p in ((10.05,-.3),(12.02,.3),(14.02,0)): s(2380,a+.05,-14,1,p)
s(3194,10.7,-19,1,.3); s(3194,14.8,-19,1.1,.4); s(3194,13.0,-20,1,-.4); s(2380,10.8,-18,.9)
for i in range(4):
    a=16+3*i; s(2380,a+.15,-17,1.05); s(3194,a+.32,-21,1.2,-.3); s(2369,a+1.86,-13,1.15,-.25); plop(a+1.7,[440,494,587,659][i],-10); s(3005,a+1.95,-16,[.9,1.01,1.2,1.35][i])
for i,a in enumerate((.25,1.15,2.05,2.95)):
    for j in range(3): plop(28+a+(j+1)*.36,250+30*i+15*j,-15,-.5+.2*j)
    plop(28+a+1.44,[523,587,659,784][i],-9); s(3005,28+a+1.46,-13,[1.05,1.18,1.32,1.57][i])
s(1318,38.0,-22,1.1,corta=2.4); s(1318,39.2,-19,1,corta=1.4); s(166,37.05,-22,.7); [plop(37.45+.11*i,700+90*(i*3%4),-24,(-1)**i*.3) for i in range(9)]
for i in range(20): a=42.6+i*.085; plop(40.6+i*.17,300+18*i+20*(i%3),-23+(i%4),(-1)**i*.5) if not 42.4<40.6+i*.17<44 else None
s(166,40.9,-24,.8); s(166,44.2,-24,.8); s(166,45.4,-26,.9)
for i in range(4): plop(46.2+i*.3,[523,659,784,880][i],-11,(-1)**i*.4); s(3005,46.22+i*.3,-15,[1.05,1.32,1.57,1.76][i])
for j in range(3): plop(46.8+.4*j,230,-19,.5)
s(2638,47.6,-24)
for i in range(5): plop(50.55+i*.085,392*2**(i*2/12),-15,(i-2)*.15)
for j in range(4): plop(50.6+.6*j,220,-21,-.1)
plop(50.75,300,-14,.4); s(2380,53.95,-13); s(2350,54.1,-22); s(3194,54.8,-22,1)
o=mus+hab+fx*1.1; o=np.tanh(o*1.1)/1.1; o[-int(.5*R):]*=np.linspace(1,0,int(.5*R))[:,None]; sf.write(sys.argv[1],o,R)
r=lambda x:round(20*np.log10(np.sqrt(np.mean(x**2))+1e-9),1)
for a,b in ((0,6),(6,10),(10,16),(16,28),(28,34),(34,38),(38,44),(44,50),(50,57)): i=slice(int(a*R),int(b*R)); print(a,'mús',r(mus[i]),'voz',r(H[i]),'fx',r(fx[i]),'pico',round(np.abs(o[i]).max(),2))
