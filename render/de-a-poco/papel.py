# Texturas de papel y grano para film.html
import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter as g
r=np.random.default_rng(2)
def pap(c,f,n):
    s=(1920,1080); a=g(r.normal(size=s),1.1)*2.2+g(r.normal(size=s),6)*7+g(r.normal(size=s),(1,9))*3; a/=a.std(); Image.fromarray(np.clip(np.array(c)[None,None]+a[...,None]*f,0,255).astype('u1')).save(n,quality=92)
pap((246,236,216),3.2,'papel.jpg'); pap((233,214,182),4.5,'kraft.jpg'); pap((255,250,240),2.0,'blanco.jpg')
for k in range(4): Image.fromarray(np.clip(128+g(r.normal(size=(960,540)),.6)*42,0,255).astype('u1')).save(f'grano{k}.png')
