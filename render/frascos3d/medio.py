# completa los cuadros que faltan de playa_f entre dos vecinos, siguiendo el movimiento
import cv2,os,numpy as np
p=lambda i:f'playa_f/p{i:04d}.jpg'
g=np.stack(np.meshgrid(np.arange(720),np.arange(1280)),-1).astype('f4')
for i in range(1,87):
    if os.path.exists(p(i)) or not(os.path.exists(p(i-1)) and os.path.exists(p(i+1))): continue
    a,b=cv2.imread(p(i-1)),cv2.imread(p(i+1));A,B=[cv2.cvtColor(x,cv2.COLOR_BGR2GRAY) for x in(a,b)];d=cv2.DISOpticalFlow_create(cv2.DISOPTICAL_FLOW_PRESET_MEDIUM);f,h=d.calc(A,B,None),d.calc(B,A,None)
    r=lambda x,m:cv2.remap(x,m[...,0],m[...,1],cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE).astype(float)
    cv2.imwrite(p(i),((r(a,g-f*.5)+r(b,g-h*.5))/2).clip(0,255).astype('u1'),[cv2.IMWRITE_JPEG_QUALITY,96]);print(i,end=' ')
