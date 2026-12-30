# Música original en bucle (marimba, bajo, campanitas; 26 pulsos, cierre con acorde final), voz y sonidos. Las colas dan la vuelta al principio.  python mix.py salida.wav
import sys,subprocess,io,os,numpy as np,soundfile as sf
from scipy.ndimage import uniform_filter1d as uf, maximum_filter1d as mf
from scipy.signal import butter,sosfiltfilt,sosfilt,fftconvolve,lfilter
D=os.path.dirname(os.path.abspath(__file__)); R=48000; DUR=286/24; L=int(DUR*R); N=2*L; rng=np.random.default_rng(11); db=lambda d:10**(d/20)
def lee(f,ch=2):
    b=subprocess.run(['ffmpeg','-v','error','-i',f,'-ac',str(ch),'-ar',str(R),'-f','wav','-c:a','pcm_f32le','-'],capture_output=True).stdout; return sf.read(io.BytesIO(b),always_2d=True)[0]
def filt(x,t,f,o=2): return sosfiltfilt(butter(o,f,t,fs=R,output='sos'),x,axis=0)
def pon(o,x,a,g=1,pan=0):
    a=int(round(a*R))
    if a<0: x=x[-a:]; a=0
    if x.ndim==1: x=x[:,None]*np.array([1-max(0,pan),1+min(0,pan)])
    n=min(len(x),len(o)-a)
    if n>0: o[a:a+n]+=x[:n]*g
hz=lambda m:440*2**((m-69)/12)
def cuerda(m,dur,brillo=.5,apaga=9):
    """cuerda pellizcada (Karplus-Strong), afinada con filtro pasa-todo"""
    f=hz(m); n=int(dur*R); P=R/f-.5; k=int(P); fr=P-k; ap=(1-fr)/(1+fr); e=rng.uniform(-1,1,k); e=filt(np.tile(e,3),'lowpass',min(9000,900+brillo*f*9),1)[k:2*k]; p=max(1,int(k*.18)); e=e-np.roll(e,p); x=np.zeros(n); x[:k]=e[:n] if n<k else e
    g=.996; a=np.convolve([1,ap],[1.]); b=np.zeros(k+3); h=np.convolve([.5*g,.5*g],[ap,1]); b[k:k+3]=h; den=np.zeros(k+3); den[:2]=a; den-=b; y=lfilter([1,ap],den,x); y*=np.exp(-np.arange(n)/R*apaga); y[-400:]*=np.linspace(1,0,400); y+=.35*filt(y,'bandpass',(180,420)); return y/np.abs(y).max()
def campana(m,dur=1.6): q=np.arange(int(dur*R))/R; f=hz(m); return sum(a*np.sin(2*np.pi*f*h*q)*np.exp(-q*d) for h,a,d in ((1,1,3.2),(2.76,.35,7),(5.4,.18,14)))/1.4
def chasq(): q=np.arange(int(.09*R))/R; y=filt(rng.normal(size=len(q)),'bandpass',(1500,4200))*np.exp(-q*85); return y/np.abs(y).max()
def shak(): q=np.arange(int(.07*R))/R; y=filt(rng.normal(size=len(q)),'highpass',6000)*np.exp(-((q-.018)/.016)**2); return y/np.abs(y).max()
def bombo(): q=np.arange(int(.28*R))/R; return np.sin(2*np.pi*np.cumsum(52+70*np.exp(-q*40))/R)*np.exp(-q*13)

def vuelta(x): y=x[:L].copy(); y+=x[L:2*L]; return y          # lo que sobra al final suena al principio
B=11/24; mus=np.zeros((N,2)); C={}
def marimba(m,d=.5):
    q=np.arange(int(d*R))/R; f=hz(m); y=np.sin(2*np.pi*f*q)*np.exp(-q*9)+.28*np.sin(2*np.pi*f*3.93*q)*np.exp(-q*26)+.10*np.sin(2*np.pi*f*9.5*q)*np.exp(-q*60); y[:60]*=np.linspace(0,1,60); y[-300:]*=np.linspace(1,0,300); return y/1.2
def nota(a,m,g,pan=0,dur=.5,br=.5,ap=9): k=(m,dur,br,ap); C.setdefault(k,cuerda(*k)); pon(mus,C[k],a,g*rng.uniform(.92,1.06),pan)
def mar(b,m,g=.42,pan=0): pon(mus,marimba(m),b*B,g*rng.uniform(.9,1.05),pan)
def bajo(b,m,g=.62,d=.5): nota(b*B,m,g,0,d,.3,6)
def ritmo(b0,b1,g=1):
    for i in range(int((b1-b0)*2)):
        b=b0+i/2; e=i%2==0
        if e: pon(mus,bombo(),b*B,(.62 if i%4==0 else .3)*g)
        if i%4==2: pon(mus,chasq(),b*B,.5*g,.12)
        pon(mus,shak(),b*B,(.10 if e else .2)*g,-.35)
# 0–2: expectativa · 2: tilde · 2–8: sube la experiencia
for i,m in enumerate((67,None,67,69)): m and mar(i/2,m,.34,(-1)**i*.2); 
bajo(0,48); bajo(1,43); pon(mus,shak(),.5*B,.16,-.3); pon(mus,shak(),1.5*B,.2,.3)
pon(mus,bombo(),2*B,.8); bajo(2,48,.7)
for i,m in enumerate((72,76,79,84)): mar(2+i/4,m,.45,(-1)**i*.3)
ritmo(3,8,.8); [bajo(b,m) for b,m in ((3,48),(4,45),(5,45),(6,41),(7,43))]
for i,m in enumerate((69,72,76,72,81,76,69,72,77,81,84,81,79,83,86,91)): mar(3.5+i*4.5/16 if False else 4+i/4,m,.30+.008*i,(-1)**i*.35)
# 8–16: un escalón por salto
esc=(72,74,76,79,81,84,86,91); ac=((48,64,67),(43,62,67),(45,64,69),(40,64,67),(41,65,69),(43,62,71),(45,64,72),(43,65,71)); ritmo(8,16)
for i in range(8):
    b=8+i; r,x,y=ac[i]; bajo(b,r); bajo(b+.5,r+12,.34,.3); [nota((b+.5)*B,m,.24,p,.35,.6,12) for m,p in ((x,-.4),(y,.4))]
    if i<7: mar(b+.0,esc[i]-12,.3,-.15); mar(b+.5,esc[i]-5,.24,.25)
    mar(b+1 if i<7 else b+.5,esc[min(i+1,7)],.5,.1); pon(mus,campana(esc[min(i+1,7)]+12,.7),(b+1 if i<7 else b+.5)*B,.06,.3)
# 16: subida de nivel · 16–21: cierre · 21–24: rebobina y prepara la vuelta
for i,m in enumerate((72,76,79,84,88)): mar(16+i*.12,m,.5,(-1)**i*.3); pon(mus,campana(m+12,1.4),(16+i*.12)*B,.10,(-1)**i*.3)
ritmo(16,21,.9); [bajo(b,m) for b,m in ((16,48),(17,55),(18,41),(19,48),(20,43),(21,43))]
for b,m in ((17.5,79),(18,81),(18.5,84),(19,81),(19.5,79),(20,83),(20.5,86)): mar(b,m,.38,.12); mar(b,m-8,.2,-.3)
for i,m in enumerate((86,83,79,74,71,67)): mar(21+i/3,m,.34,(-1)**i*.35)
bajo(22,43,.5); mar(22,71,.32,-.2); mar(22.5,74,.36,.2); [pon(mus,shak(),(22+i/2)*B,.14,(-1)**i*.3) for i in range(2)]
# 23: acorde final, que suena entero antes de repetirse
pon(mus,bombo(),23*B,.75); bajo(23,48,.75,1.3); bajo(23,36,.4,1.3)
for i,x in enumerate((60,64,67,72,76)): nota((23+i*.06)*B,x,.34,(-1)**i*.3,1.3,.6,3); mar(23+i*.06,x+12,.26,(-1)**i*.3)
[pon(mus,campana(x,1.3),(23+i*.14)*B,.10,.2) for i,x in enumerate((84,91,96))]
ir=rng.normal(size=(int(.5*R),2))*np.exp(-np.arange(int(.5*R))/R*11)[:,None]; ir=filt(ir,'bandpass',(250,6500)); ir/=np.sqrt((ir**2).sum(0)); sala=lambda x,g:x+g*np.stack([fftconvolve(x[:,k],ir[:,k])[:N] for k in (0,1)],1)
mus=vuelta(sala(mus,.18)); mus/=np.sqrt(np.mean(mus**2)); mus*=db(-18)
# voz
x0=lee(D+'/voz/a.wav',1)[:,0]; F,fa,fb,fd=('c.wav',*eval(os.environ['CIERRE'])) if 'CIERRE' in os.environ else ('../../plata/voz/b.wav',14.10,15.26,8.55); H=np.zeros((N,1)); V=[(.28,2.64,.05),(4.5,5.92,2.50),(7.72,9.32,4.12),(11.3,12.64,7.0),]
def limpia(x):
    x=filt(x,'highpass',80); x=x+filt(x,'highpass',4000)*.2+filt(x,'bandpass',(110,240))*.1; e=np.sqrt(uf(x**2,int(.05*R)).clip(1e-9)); x=x/np.sqrt(np.mean(x[e>.2*e.max()]**2)); e=np.sqrt(sosfilt(butter(1,10,'lowpass',fs=R,output='sos'),x**2).clip(1e-6)); return x*np.minimum(1,(1/e.clip(.3))**.4)*db(-14.5)
for a,b,d in V:
    x=limpia(x0[int(a*R):int(b*R)].copy()); n=int(.02*R); x[:n]*=np.linspace(0,1,n); n=int(.05*R); x[-n:]*=np.linspace(1,0,n); pon(H,x[:,None],d)
x=limpia(lee(f'{D}/voz/{F}',1)[int(fa*R):int(fb*R),0].copy()); n=int(.03*R); x[:n]*=np.linspace(0,1,n); x[-n:]*=np.linspace(1,0,n); pon(H,x[:,None],fd)
h=vuelta(np.repeat(H,2,1)); hab=vuelta(sala(np.repeat(H,2,1),.045)); k=int(.2*R); tri=np.tile(np.abs(h[:,0]),3); env=uf(mf((uf(tri,int(.05*R))>.012).astype(float),k),k)[L:2*L][:,None]; mt=np.tile(mus,(3,1)); mus=mus*(1-.42*env)-filt(mt,'bandpass',(600,3500))[L:2*L]*(.22*env)
# sonidos
S={int(f[:-4]):lee(f'{D}/sfx/{f}') for f in os.listdir(D+'/sfx/')}; S={k:v/np.abs(v).max() for k,v in S.items()}; pk={k:np.abs(v[:,0]).argmax()/R for k,v in S.items()}; pk.update({1490:.73,1492:1.08,166:.34,175:.46,2350:.45,2638:1.31,2909:.15,3005:.03,3115:.11,3120:.10,1485:.10,2295:.24})
fx=np.zeros((N,2))
def s(k,b,d=-12,v=1,pan=0,corta=None):
    x=S[k]
    if corta: x=x[:int((pk[k]+corta)*R)].copy(); n=min(len(x),int(.15*R)); x[-n:]*=np.linspace(1,0,n)[:,None]
    if v!=1: i=np.arange(0,len(x)-1,v); x=np.stack([np.interp(i,np.arange(len(x)),x[:,c]) for c in (0,1)],1)
    pon(fx,x*np.array([1-max(0,pan),1+min(0,pan)]),b*B-pk[k]/v,db(d))
def pop(b,f,g,pan=0): q=np.arange(int(.12*R))/R; pon(fx,np.sin(2*np.pi*np.cumsum(f*(1+1.2*np.exp(-q*45)))/R)*np.exp(-q*34),b*B,g,pan)
s(3115,1.98,-13); s(3005,2.05,-7,1.05); s(3120,2.1,-20)
for i in range(7): s(1485,3.1+i*.32,-23+i*.7,1.4+i*.09,(-1)**i*.4)
s(2350,5.3,-15,1.25); s(166,5.0,-17,1.1); s(1490,6.2,-13); s(2350,7.2,-19,.9)
for i in range(7): pop(8.16+i,300+i*28,.10,(-1)**i*.2); pop(9+i,150,.24)
s(2909,13.02,-12,1.25); s(166,13.4,-15,1.2,.5)
s(166,15.3,-18,1.4); s(2638,16,-15); s(3120,16.05,-15); s(2908,16,-15,1.2,corta=.8)
s(1490,17.4,-17,1.1); s(3005,18.2,-14,1.2); s(1492,21.6,-14); s(3005,23,-12,1.05); s(166,.7,-19,1.2)
fx=vuelta(fx)
o=mus+hab+fx*.9; o=np.tanh(o*1.1)/1.1; sf.write(sys.argv[1],o,R); sf.write('mus.wav',mus,R)
r=lambda x:round(20*np.log10(np.sqrt(np.mean(x**2))+1e-9),1)
for a,b in ((0,2.4),(2.5,3.9),(4.1,5.7),(5.8,6.9),(7,8.2),(8.2,8.9),(8.5,10.6),(10.6,11.9)): i=slice(int(a*R),int(b*R)); print(a,'mús',r(mus[i]),'voz',r(h[i]),'fx',r(fx[i]),'pico',round(np.abs(o[i]).max(),2))
print('salto en el empalme',np.abs(o[0]-o[-1]).max().round(4),'normal',np.abs(np.diff(o[:R//2,0])).max().round(4))
