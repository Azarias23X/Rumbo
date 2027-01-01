# corta la voz en frases, acorta las pausas y acelera apenas → voz/prop_c.wav y t.json
import json,subprocess,numpy as np,soundfile as sf
V=1.07; R=48000
L=[(.354,2.439),(3.349,4.627),(5.614,6.313),(7.768,8.837),(9.77,10.772),(11.608,12.993),(14.042,14.515),(15.538,16.036),(16.91,18.082),(19.284,20.718),(21.43,22.596),(23.795,24.398),(24.857,26.204),(27.029,28.235),(28.396,29.641),(30.235,31.222),(32.556,33.131),(33.712,35.31),(36.113,37.073),(37.583,38.314),(38.811,39.286)]
G=[.1,.32,.5,.26,.05,.32,.42,.42,.5,.1,.5,.03,.42,.35,.05,.5,.06,.38,.04,.2,0]
b=subprocess.run(['ffmpeg','-v','error','-i','voz/b.wav','-ac','1','-ar',str(R),'-f','f32le','-'],capture_output=True).stdout; x=np.frombuffer(b,'f4').astype(float)
o=[np.zeros(int(.1*R))]; T=[]; p=.1
for (a,e),g in zip(L,G):
    y=x[int(max(0,a-.05)*R):int((e+.09)*R)].copy(); n=int(.015*R); y[:n]*=np.linspace(0,1,n); n=int(.04*R); y[-n:]*=np.linspace(1,0,n); sf.write('_.wav',y,R)
    y=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i','_.wav','-af',f'atempo={V}','-f','f32le','-ac','1','-ar',str(R),'-'],capture_output=True).stdout,'f4')
    T.append([round(p+.045,3),round(p+len(y)/R-.08,3)]); g=max(0,g-.1); o+=[y,np.zeros(int(g*R))]; p+=len(y)/R+int(g*R)/R
sf.write('voz/prop_c.wav',np.concatenate(o),R); json.dump(T,open('t.json','w')); print(round(p,2),T)
