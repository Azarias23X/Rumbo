# python3 arma.py nombre voz.wav velocidad : corta en frases por silencios, acorta pausas -> voz/N_c.wav y t_N.json
import json,subprocess,sys,re,numpy as np,soundfile as sf
n,src,V=sys.argv[1],sys.argv[2],float(sys.argv[3]);R=48000
e=subprocess.run(['ffmpeg','-i',src,'-af','silencedetect=n=-38dB:d=0.16','-f','null','-'],capture_output=True,text=True).stderr
ini=[float(x) for x in re.findall(r'silence_start: (-?[\d.]+)',e)];fin=[float(x) for x in re.findall(r'silence_end: ([\d.]+)',e)]
L=[(a,b) for a,b in zip(fin,ini[1:]+[1e9]) if b<1e8 and b-a>.12] if ini[0]<=.05 else [(0,ini[0])]+[(a,b) for a,b in zip(fin,ini[1:]) if b-a>.12]
b=subprocess.run(['ffmpeg','-v','error','-i',src,'-ac','1','-ar',str(R),'-f','f32le','-'],capture_output=True).stdout;x=np.frombuffer(b,'f4').astype(float)
o=[np.zeros(int(.1*R))];T=[];p=.1
for i,(a,z) in enumerate(L):
    y=x[int(max(0,a-.05)*R):int((z+.09)*R)].copy();k=int(.015*R);y[:k]*=np.linspace(0,1,k);k=int(.04*R);y[-k:]*=np.linspace(1,0,k);sf.write(f'_{n}.wav',y,R)
    y=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f'_{n}.wav','-af',f'atempo={V}','-f','f32le','-ac','1','-ar',str(R),'-'],capture_output=True).stdout,'f4')
    T.append([round(p+.045,3),round(p+len(y)/R-.08,3)]);q=L[i+1][0]-z if i+1<len(L) else 0;g=max(0,(.14+.0*q if q<.45 else .24 if q<.7 else .46)-.1);o+=[y,np.zeros(int(g*R))];p+=len(y)/R+int(g*R)/R
sf.write(f'voz/{n}_c.wav',np.concatenate(o),R);json.dump(T,open(f't_{n}.json','w'));print(n,round(p,2));print(' '.join(f'{i}:{t[0]:.2f}-{t[1]:.2f}({(b-a):.1f})' for i,(t,(a,b)) in enumerate(zip(T,L))))
