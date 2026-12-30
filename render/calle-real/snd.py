import numpy as np,subprocess,wave
R=48000
def lee(f):return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-f','f32le','-ac','2','-ar',str(R),'-'],capture_output=True).stdout,np.float32).reshape(-1,2).astype(float)
a=lee('a.mp4');cierre=lee('../calle/voz/c.wav')
F=lambda f:int(round(f/24*R));N=F(351);o=np.zeros((N,2));x=int(.06*R)
rin=np.sin(np.linspace(0,np.pi/2,x))[:,None];rout=rin[::-1]
p1=a[:F(201)+x].copy();p1[-x:]*=rout;o[:len(p1)]+=p1
st=F(201);p2=a[F(278):].copy();p2[:x]*=rin;fo=int(.12*R);p2[-fo:]*=np.linspace(1,0,fo)[:,None];o[st:st+len(p2)]+=p2[:N-st]
# ambiente de la calle bajo el cierre (tramo sin voz)
am=a[int(9.3*R):int(12.4*R)].copy();q=st+len(p2)-fo;L=min(len(am),N-q);am=am[:L];e=np.ones(L);e[:fo]=np.linspace(0,1,fo);e*=np.interp(np.arange(L)/L,[0,.15,.8,1],[1,.45,.35,0]);o[q:q+L]+=am*e[:,None]
def tap(t,g):
    n=int(.045*R);k=np.arange(n)/R;s=(np.sin(2*np.pi*1150*k)*.5+np.sin(2*np.pi*320*k))*np.exp(-k*130)*g;i=int(t*R);o[i:i+n]+=s[:,None]
tap(127/24,.10);tap(157/24,.10)
for f in(138,140,142,144,147,149,151,153):tap(f/24,.025)
def nota(t,h,g):
    n=int(1.1*R);k=np.arange(n)/R;s=(np.sin(2*np.pi*h*k)+.3*np.sin(4*np.pi*h*k))*np.exp(-k*5)*np.minimum(1,k/.004)*g;i=int(t*R);m=min(n,N-i);o[i:i+m]+=s[:m,None]
nota(162/24,1175,.035);nota(162/24+.08,1568,.035)
fin=285/24;nota(fin+.1,784,.05);nota(fin+.2,1175,.05)
v=cierre[int(10.70*R):int(13.3*R)];rms=lambda z:np.sqrt((z[np.abs(z).max(1)>.03]**2).mean());g=rms(a[int(.6*R):int(4.4*R)])/rms(v);v=v*g;i=int((fin+.12)*R);m=min(len(v),N-i);o[i:i+m]+=v[:m]
print('ganancia',round(g,2),'pico',np.abs(o).max(),'cierre termina',fin+.12+2.44,'de',N/R)
o/=max(1,np.abs(o).max()/.95);w=wave.open('real.wav','wb');w.setnchannels(2);w.setsampwidth(2);w.setframerate(R);w.writeframes((o*32767).astype('<i2').tobytes())
