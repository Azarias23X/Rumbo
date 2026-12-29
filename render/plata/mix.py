# Música original (cuerdas pellizcadas, contrabajo, chasquidos y campanitas; 120 pulsos), voz y sonidos.  python mix.py salida.wav
import sys,subprocess,io,os,numpy as np,soundfile as sf
from scipy.ndimage import uniform_filter1d as uf, maximum_filter1d as mf
from scipy.signal import butter,sosfiltfilt,sosfilt,fftconvolve,lfilter
D=os.path.dirname(os.path.abspath(__file__)); R=48000; DUR=14.875; N=int(DUR*R); rng=np.random.default_rng(5); db=lambda d:10**(d/20)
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
mus=np.zeros((N,2)); C={}
def nota(a,m,g,pan=0,dur=.5,br=.5,ap=9):
    k=(m,dur,br,ap); C.setdefault(k,cuerda(*k)); pon(mus,C[k],a+rng.uniform(-.004,.004),g*rng.uniform(.88,1.08),pan)
B=.5
def bajo(a,m): nota(a,m,.62,0,.7,.25,5)
# sigilosa, en la menor (0–6,5): bajo en cada pulso, melodía a pasitos
for i,m in enumerate((45,52,45,51, 50,45, 52,47,45,44)): bajo(i*B,m) if i*B<6.5 else None
for i in range(3): bajo(5+i*B,(45,52,40)[i])
mel=[(0,69),(.25,72),(.5,71),(.75,69),(1,68),(1.25,69),(1.75,64), (2.25,76)]+[(2.5,81),(2.75,77),(3.0,76),(3.25,74),(3.5,81),(3.75,77),(4.0,76),(4.25,71),(4.5,69),(4.75,72),(5,71),(5.25,69),(5.5,68),(5.75,71),(6,76),(6.25,80)]
for a,m in mel: nota(a,m,.5,-.22,.45,.6,10); nota(a,m-12,.2,.3,.45,.5,10)
for i in range(13): pon(mus,chasq(),i*B+.0,.30 if i%2 else 0,.25); pon(mus,shak(),i*B+.25,.12,-.35)
for a in (2.5,3.5,4.5): pon(mus,bombo(),a,.6); [nota(a,m,.35,p,.6,.7,7) for m,p in ((57,-.3),(60,.3),(64,0))]
# aparece la app (6,5–9,0): do mayor, con palmas y ritmo; 9,0–9,5 silencio; 9,5 golpe del número
ac=[(48,(60,64,67)),(43,(59,62,67)),(45,(60,64,69)),(41,(60,65,69))]
def ritmo(a0,b0,ac,mel,g=1):
    n=int(round((b0-a0)/B))
    for i in range(n):
        a=a0+i*B; b,c=ac[(i//2)%len(ac)]; bajo(a,b if i%2==0 else b+7); [nota(a+.25,m,.24*g,p,.4,.6,11) for m,p in zip(c,(-.4,0,.4))]
        pon(mus,bombo(),a,.5*(i%2==0)*g); pon(mus,chasq(),a,.42*(i%2)*g,.15); pon(mus,shak(),a,.10*g,-.4); pon(mus,shak(),a+.25,.17*g,-.4)
    for a,m in mel: nota(a0+a,m,.46*g,-.15,.5,.65,8); pon(mus,campana(m+12,.8),a0+a,.05*g,.35)
ritmo(6.5,9.0,ac[:3],[(0,72),(.25,76),(.5,79),(1,76),(1.25,79),(1.5,83),(2,84),(2.25,83)])
pon(mus,bombo(),9.5,.85); [nota(9.5,m,.42,p,1.2,.7,3.5) for m,p in ((41,0),(53,0),(60,-.3),(65,.3),(69,.1),(72,-.1))]; [pon(mus,campana(m,1.8),9.5+i*.06,.12,.2) for i,m in enumerate((84,89,93))]
for i,(b,m) in enumerate(((41,69),(42,69),(43,71))): bajo(10+i*B,b); nota(10.25+i*B,m,.34,-.2); nota(10+i*B,m-4,.24,.3); pon(mus,chasq(),10+i*B,.3*(i%2),.2); pon(mus,shak(),10.25+i*B,.14,-.4)
# cierre (11,5–14,87)
ritmo(11.5,14.0,[ac[0],ac[3],ac[1]],[(0,79),(.25,76),(.5,72),(.75,76),(1,81),(1.25,77),(1.5,79),(1.75,81),(2,83),(2.25,86)])
pon(mus,bombo(),14.0,.6); [nota(14.0,m,.45,p,.87,.6,3) for m,p in ((36,0),(48,0),(60,-.3),(64,.3),(67,.1),(72,-.1))]; pon(mus,campana(96,.87),14.0,.12); pon(mus,campana(91,.87),14.06,.08)
ir=rng.normal(size=(int(.5*R),2))*np.exp(-np.arange(int(.5*R))/R*11)[:,None]; ir=filt(ir,'bandpass',(250,6500)); ir/=np.sqrt((ir**2).sum(0)); sala=lambda x,g:x+g*np.stack([fftconvolve(x[:,k],ir[:,k])[:N] for k in (0,1)],1)
mus=sala(mus,.16); mus/=np.sqrt(np.mean(mus**2)); mus*=db(-18.5)
# voz
x0=lee(D+'/voz/b.wav',1)[:,0]; H=np.zeros(N)
V=[(.25,1.97,.22),(2.62,3.6,2.66),(4.01,4.92,3.66),(5.22,6.88,4.66),(7.16,8.33,6.72),(8.51,9.09,7.95),(9.31,10.04,8.58),(10.53,12.15,9.6),(12.65,13.92,11.72),(14.14,15.19,13.03)]
def limpia(x):
    x=filt(x,'highpass',80); x=x+filt(x,'highpass',4000)*.2+filt(x,'bandpass',(110,240))*.1; e=np.sqrt(uf(x**2,int(.05*R)).clip(1e-9)); x=x/np.sqrt(np.mean(x[e>.2*e.max()]**2)); e=np.sqrt(sosfilt(butter(1,10,'lowpass',fs=R,output='sos'),x**2).clip(1e-6)); return x*np.minimum(1,(1/e.clip(.3))**.4)*db(-15)
for a,b,d in V:
    x=limpia(x0[int(a*R):int(b*R)].copy()); n=int(.02*R); x[:n]*=np.linspace(0,1,n); n=int(.05*R); x[-n:]*=np.linspace(1,0,n); y=np.zeros((N,1)); pon(y,x[:,None],d); H+=y[:,0]
hab=sala(np.stack([H,H],1),.045); k=int(.2*R); env=uf(mf((uf(np.abs(H),int(.05*R))>.012).astype(float),k),k)[:,None]; mus=mus*(1-.36*env)-filt(mus,'bandpass',(600,3500))*(.2*env)
# sonidos
S={int(x[:-4]):lee(f'{D}/sfx/{x}') for x in ('1105.mp3','2380.mp3','3194.mp3','3005.mp3')}; S={k:v/np.abs(v).max() for k,v in S.items()}; pk={k:np.argmax(uf(np.abs(v).mean(1),200))/R for k,v in S.items()}; fx=np.zeros((N,2))
def s(k,a,d,v=1.,pan=0):
    x=S[k]; i=np.arange(0,len(x)-1,v); x=np.stack([np.interp(i,np.arange(len(x)),x[:,c]) for c in (0,1)],1); pon(fx,x*np.array([1-max(0,pan),1+min(0,pan)]),a-pk[k]/v,db(d))
def clin(a,d=-20,f=1,pan=0): q=np.arange(int(.5*R))/R; y=sum(g*np.sin(2*np.pi*h*f*q)*np.exp(-q*c) for h,g,c in ((3150,1,14),(4710,.7,18),(6890,.5,24),(8240,.3,30))); pon(fx,y/2.5,a,db(d),pan)
def plop(a,f0=420,d=-13,pan=0): n=int(.16*R); q=np.arange(n)/R; y=np.sin(2*np.pi*np.cumsum(f0*(1+1.1*np.exp(-q*55)))/R)*np.exp(-q*30); y[:60]*=np.linspace(0,1,60); pon(fx,y,a,db(d),pan)
def pasitos(a,b,d=-31,paso=.0833):
    q=np.arange(int(.018*R))/R
    for i in range(int((b-a)/paso)): y=filt(rng.normal(size=len(q)),'bandpass',(900,3800))*np.exp(-q*260); pon(fx,y/np.abs(y).max(),a+i*paso+rng.uniform(-.012,.012),db(d+rng.uniform(-4,2)),rng.uniform(-.5,.5))
pasitos(0,6.4); pasitos(9.25,10.35,-27); pasitos(11.7,14.6,-32)
for i in range(7): clin(.15+i*.34,-30,[1,1.12,.94][i%3],(-1)**i*.4)
for a in (2.72,3.72,4.8): s(2380,a,-14); plop(a+.12,520,-13)
for a in (6.5,11.5): s(1105,a,-14,1.1)
plop(6.7,300,-13); plop(9.3,440,-14)
for i in range(9): plop(7.15+i*.09,500+45*i,-25,(-1)**i*.3)
for i in range(8): clin(9.5+i*.08,-23+i*.3,1+.05*i,(-1)**i*.35)
s(3194,9.95,-17,1.1,.2); plop(10.4,760,-10,.3); s(3005,10.42,-18,1.3,.3)
for i in range(5): clin(12.0+i*.49,-19,1+.07*i,-.15); plop(12.0+i*.49,330+40*i,-17,-.15)
s(2380,13.05,-13); plop(13.1,392,-12)
o=mus+hab+fx*1.4; o=np.tanh(o*1.1)/1.1; o[-int(.12*R):]*=np.linspace(1,0,int(.12*R))[:,None]; sf.write(sys.argv[1],o,R)
r=lambda x:round(20*np.log10(np.sqrt(np.mean(x**2))+1e-9),1)
for a,b in ((0,2.5),(2.5,6.5),(6.5,9.5),(9.5,11.5),(11.5,14.8)): i=slice(int(a*R),int(b*R)); print(a,'mús',r(mus[i]),'voz',r(H[i]),'fx',r(fx[i]),'pico',round(np.abs(o[i]).max(),2))
# afinación de las cuerdas
for m in (45,69,81): y=cuerda(m,.8,.5,3); F=np.abs(np.fft.rfft(y*np.hanning(len(y)),2**19)); f=np.fft.rfftfreq(2**19,1/R); w=(f>hz(m)*.9)&(f<hz(m)*1.1); print(m,round(1200*np.log2(f[w][F[w].argmax()]/hz(m)),1),'cents')
