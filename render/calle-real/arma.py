import cv2,numpy as np,os,shutil
from multiprocessing import Pool
cv2.setNumThreads(1);ss=lambda x:(lambda x:x*x*(3-2*x))(np.clip(x,0,1))
A,B,S0,S1,FIN=113,201,278,362,66
C={n[:-4]:cv2.imread('cap/'+n,-1).astype(np.float32) for n in os.listdir('cap')}
D=(S0-B)/24   # corte
T=[('c0',.60,2.55),('c1',2.62,3.45),('c2',3.60,4.70),('c3',5.28,6.95),('c4',6.98,8.0),('c5',13.22-D,13.98-D),('c6',14.0-D,15.08-D)]
N=B+(S1-S0)+FIN
def cap(im,c,k,esc=1.,dy=0):
    if esc!=1 or dy:c=cv2.warpAffine(c,np.float32([[esc,0,540*(1-esc)],[0,esc,1290*(1-esc)+dy]]),(1080,1920))
    a=c[...,3:]/255*k;return im*(1-a)+c[...,:3]*a
def f(n):
    s=n if n<B else min(n-B+S0,S1-1)
    if A<=n<B: im=cv2.imread(f'p/{n:04d}.jpg').astype(np.float32)
    else:
        im=cv2.imread(f'a/{s:04d}.png');im=cv2.resize(im,(1097,1920),interpolation=cv2.INTER_LANCZOS4)[:,8:1088].astype(np.float32);im=im+.35*(im-cv2.GaussianBlur(im,(0,0),1.6))
    t=n/24
    for c,a,b in T:
        if a<=t<b: im=cap(im,C[c],min(1,(t-a)/.08+.4),.9+.1*ss((t-a)/.12))
    m=n-(B+S1-S0)
    if m>=0:
        k=ss((m+1)/9);bl=cv2.resize(cv2.GaussianBlur(cv2.resize(im,(270,480),interpolation=cv2.INTER_AREA),(0,0),1+9*k),(1080,1920),interpolation=cv2.INTER_CUBIC);z=1+.0009*m;im=im*(1-k)+bl*k;im=im*(1-.5*k)
        q=ss((m-3)/9);im=cap(im,C['fin'],q,1,40*(1-q))
    cv2.imwrite(f'f/f{n:05d}.jpg',np.clip(im,0,255).astype(np.uint8),[1,96])
if __name__=='__main__':
    shutil.rmtree('f',1);os.makedirs('f')
    with Pool(4) as p:p.map(f,range(N),8)
    print(N,N/24)
