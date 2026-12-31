# arma voz/<film>_c.wav, t_<film>.json (tiempos) y b_<film>.json (apertura de boca, 30/s)
import soundfile as sf,numpy as np,json
from scipy.signal import resample_poly
from scipy.ndimage import uniform_filter1d as uf
import subprocess
R=48000
def src(k,tempo=1):
    subprocess.run(['ffmpeg','-v','error','-y','-i',f'voz/{k}.wav','-af',f'atempo={tempo}','-ar',str(R),'-ac','1','/tmp/claude-0/s/109188873265/scratchpad/_x.wav'],check=True);x=sf.read('/tmp/claude-0/s/109188873265/scratchpad/_x.wav')[0];return x/np.sqrt(np.mean(x[np.abs(x)>.02]**2))*.12
F={'olv':(1,27.2,[('olv',.29,4.77,.1),('olv',5.71,6.37,4.95),('olv',7.3,8.13,5.95),('olv',8.85,9.65,7.1),('olv',10.42,11.17,8.2),('olv',11.89,12.79,9.25),('olv',13.93,14.41,10.45),('olv',15.25,15.52,11.05),('olv',16.08,16.86,11.45),('olv',17.75,18.63,14.7),('olv',19.3,20.2,15.65),('olv',21.08,22.07,18.8),('olv',22.67,24.29,20.0),('olv',24.75,25.79,21.8),('olv',26.02,26.43,23.0),('olv',27.4,28.3,24.0),('olv',29.02,29.91,25.1)]),
'juicio':(1.08,37,[('juez',.23,1.81,.3),('juez',2.61,4.99,2.1),('juez',5.48,6.48,4.6),('nota',.27,2.26,5.95),('nota',2.69,3.3,8.15),('nota',3.69,5.07,8.95),('test',.29,.95,10.75),('test',1.4,3.3,11.6),('test',3.95,7.45,13.95),('juez',7.43,9.49,17.9),('juez',10.23,11.03,21.1),('juez',11.5,12.17,22.2),('juez',12.57,13.94,23.0),('juez',14.38,15.46,24.5),('narr',.26,3.43,25.9),('narr',3.82,4.78,29.2),('nota',6.02,7.59,30.4),('juez',16.29,17.51,32.2),('juez',18.14,20.54,33.6)]),
'rev':(1,24.2,[('rev',.53,.99,.15),('rev',1.51,2.34,.8),('rev',3.83,4.21,1.95),('rev',4.91,6.12,2.45),('rev',8.16,9.09,4.0),('rev',9.65,10.82,5.05),('rev',12.57,13.06,6.6),('rev',13.8,14.69,7.2),('rev',16.37,16.82,8.5),('rev',17.66,18.49,9.05),('rev',20.26,21.89,10.4),('rev',22.92,23.86,12.3),('rev',25.36,25.84,13.8),('rev',27.34,28.71,14.7),('rev',30.39,30.91,16.6),('rev',31.96,32.59,17.35),('revf',0.37,2.42,20.8)])}
for f,(q,D,L) in F.items():
    o=np.zeros(int(D/q*R));T=[];S={}
    for k,a,b,s in L:
        x=S.setdefault(k,src(k,q));i,j=int((a/q-.05)*R),int((b/q+.09)*R);y=x[max(0,i):j].copy();n=int(.02*R);y[:n]*=np.linspace(0,1,n);y[-2*n:]*=np.linspace(1,0,2*n);p=max(0,int((s/q-.05)*R));o[p:p+len(y)]+=y[:len(o)-p];T.append([round(s/q,3),round((s+b-a)/q,3)])
    sf.write(f'voz/{f}_c.wav',o,R);json.dump(T,open(f't_{f}.json','w'));e=np.sqrt(uf(o**2,int(.045*R)).clip(0));e=e[::R//30];json.dump([round(float(v),2) for v in np.clip(e/np.percentile(e[e>.01],88),0,1)],open(f'b_{f}.json','w'));print(f,round(D/q,2),T)
