# corta la voz en frases, acorta las pausas y acelera apenas; deja tiempos en t_*.json
import json,subprocess,sys,numpy as np,soundfile as sf
V=1.09; R=48000
C={'kanban':([(0,2.05),(2.61,3.49),(5.37,6.63),(7.06,8.53),(9.03,11.0),(11.38,12.74),(13.53,16.72),(17.29,18.06),(18.70,19.96),(21.41,22.43),(23.14,23.64),(24.31,24.97),(25.57,26.03),(26.90,29.43),(30.11,30.80),(31.31,32.49),(33.06,35.64),(36.75,39.31),(40.08,41.10),(42.06,43.86),(44.54,45.55),(45.95,46.40),(47.44,48.51),(49.32,50.04),(50.88,51.32),(51.91,54.2)],
 {0:.16,1:.42,3:.2,5:.35,7:.22,8:.45,9:.2,10:.22,11:.22,12:.4,14:.12,15:.3,16:.45,18:.4,20:.1,21:.6,22:.22,23:.3}),
'cliente':([(0,3.23),(4.08,5.05),(6.67,7.60),(8.21,9.86),(11.30,12.19),(12.65,16.03),(16.41,18.13),(19.62,21.32),(22.19,23.2),(23.71,26.18),(26.93,27.42),(28.13,28.79),(29.40,30.93),(32.45,34.83),(35.42,36.94),(38.23,39.24),(39.80,40.80),(41.96,43.80),(44.59,45.18),(45.86,46.68),(48.13,48.53),(49.52,51.6)],
 {0:.28,1:.5,3:.4,4:.2,6:.55,8:.4,9:.18,10:.25,11:.25,12:.45,14:.6,15:.35,16:.55,17:.25,18:.12,19:.35})}
for k,(L,G) in C.items():
    b=subprocess.run(['ffmpeg','-v','error','-i',f'voz/{k}.wav','-ac','1','-ar',str(R),'-f','f32le','-'],capture_output=True).stdout; x=np.frombuffer(b,'f4').astype(float)
    o=[np.zeros(int(.12*R))]; T=[]; p=.12
    for i,(a,e) in enumerate(L):
        y=x[int(max(0,a-.05)*R):int((e+.09)*R)].copy(); n=int(.015*R); y[:n]*=np.linspace(0,1,n); n=int(.04*R); y[-n:]*=np.linspace(1,0,n)
        sf.write('/tmp/claude-0/s/637850333817/scratchpad/util/_.wav',y,R); y=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i','_.wav','-af',f'atempo={V}','-f','f32le','-ac','1','-ar',str(R),'-'],capture_output=True).stdout,'f4')
        T.append([round(p+.045,3),round(p+len(y)/R-.08,3)]); g=max(0,G.get(i,.15)-.1); o+=[y,np.zeros(int(g*R))]; p+=len(y)/R+int(g*R)/R
    z=np.concatenate(o); sf.write(f'voz/{k}_c.wav',z,R); json.dump(T,open(f't_{k}.json','w')); print(k,round(p,2),T)
