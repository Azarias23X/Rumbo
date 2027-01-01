# arma voz/<film>_c.wav, t_<film>.json (tiempos) y b_<film>.json (apertura de boca, 30/s)
import soundfile as sf,numpy as np,json
from scipy.signal import resample_poly
from scipy.ndimage import uniform_filter1d as uf
import subprocess
R=48000
def src(k,tempo=1):
    subprocess.run(['ffmpeg','-v','error','-y','-i',f'voz/{k}.wav','-af',f'atempo={tempo}','-ar',str(R),'-ac','1','/tmp/claude-0/s/109188873265/scratchpad/_x.wav'],check=True);x=sf.read('/tmp/claude-0/s/109188873265/scratchpad/_x.wav')[0];return x/np.sqrt(np.mean(x[np.abs(x)>.02]**2))*.12
F={'che':(1.05,19.7,[('cer',.37,.78,.1),('cer',1.54,2.11,.65),('dor',1.7,2.51,1.4),('dor',3.48,4.3,2.25),('cer',3.0,3.97,3.45),('dor',6.15,7.2,4.85),('n1',.28,1.87,5.95),('n1',2.07,3.29,7.6),('n1',3.91,4.99,9.0),('n1',5.26,6.21,10.25),('n1',6.44,7.44,11.35),('n1',8.18,8.5,12.6),('n1',8.79,10.25,13.0),('n1',11.26,11.71,14.65),('n1',11.94,14.03,15.15),('cer',5.16,5.54,17.65),('cer',6.14,7.2,18.25)]),
'verbo':(1.05,18.3,[('n2',.27,1.23,.05),('n2',1.83,3.68,1.15),('n2',4.57,5.2,3.2),('n2',5.48,6.41,3.9),('n2',6.85,7.53,4.95),('n2',8.1,9.18,5.95),('n2',9.85,11.34,7.15),('n2',12.31,12.73,9.15),('n2',13.47,14.38,9.65),('n2',15.28,15.77,10.85),('n2',16.67,17.63,11.45),('n2',18.6,19.11,12.8),('n2',19.55,20.69,13.4),('n2',21.52,22.44,14.8),('n2',23.01,24.77,15.8)]),
'abc':(1.13,22.1,[('n3',.31,2.01,.05),('n3',2.6,3.44,1.8),('n3',4.28,4.46,2.85),('n3',5.07,5.99,3.12),('n3',6.72,7.05,4.2),('n3',7.59,8.8,4.55),('n3',9.54,9.95,5.9),('n3',10.53,11.65,6.35),('esp',.3,2.01,7.45),('n3',12.54,12.88,9.1),('n3',13.44,13.78,9.6),('n3',14.35,14.76,10.1),('n3',15.44,15.77,10.6),('n3',16.69,17.7,11.15),('n3',18.09,20.22,12.2),('n3',21.62,22.55,14.5),('n3',23.38,24.63,15.5),('n3',25.21,26.95,16.8),('n3',28.06,29.79,18.7),('n3',30.65,31.17,20.55),('n3',31.89,32.54,21.1)])}
for f,(q,D,L) in F.items():
    o=np.zeros(int(D/q*R));T=[];S={}
    for k,a,b,s in L:
        x=S.setdefault(k,src(k,q));i,j=int((a/q-.05)*R),int((b/q+.09)*R);y=x[max(0,i):j].copy();n=int(.02*R);y[:n]*=np.linspace(0,1,n);y[-2*n:]*=np.linspace(1,0,2*n);p=max(0,int((s/q-.05)*R));o[p:p+len(y)]+=y[:len(o)-p];T.append([round(s/q,3),round((s+b-a)/q,3)])
    sf.write(f'voz/{f}_c.wav',o,R);json.dump(T,open(f't_{f}.json','w'));e=np.sqrt(uf(o**2,int(.045*R)).clip(0));e=e[::R//30];json.dump([round(float(v),2) for v in np.clip(e/np.percentile(e[e>.01],88),0,1)],open(f'b_{f}.json','w'));print(f,round(D/q,2),T)
