import cv2,numpy as np,os,sys
from scipy.signal import savgol_filter as sg
from multiprocessing import Pool
cv2.setNumThreads(1)
Q=np.load('q.npy');N=len(Q)
# lados paralelos: el pulgar tapa el borde derecho en algunos cuadros
U=lambda v:v/np.linalg.norm(v,axis=1,keepdims=True)
l=Q[:,3]-Q[:,0];r=Q[:,2]-Q[:,1];ang=lambda v:np.arctan2(v[:,1],v[:,0]);d=ang(r)-ang(l);libre=np.r_[40:N];dm=np.median(d[libre])
wmid=np.median(np.linalg.norm((Q[:,1]+Q[:,2]-Q[:,0]-Q[:,3])[libre]/2,axis=1)/np.linalg.norm(l[libre],axis=1))
rab=np.median(np.linalg.norm((Q[:,2]-Q[:,3])[libre],axis=1)/np.linalg.norm((Q[:,1]-Q[:,0])[libre],axis=1))
for i in range(N):
    if i<40:
        L=np.linalg.norm(l[i]);top=Q[i,1]-Q[i,0];top/=np.linalg.norm(top);a=np.arctan2(l[i,1],l[i,0]);n=np.array([np.sin(a),-np.cos(a)]);w=wmid*L
        k=min(1,(40-i)/8);P=Q[i].copy();P[2]=Q[i,3]+(Q[i,1]-Q[i,0])*rab;Q[i]=Q[i]*(1-k)+P*k
Q=sg(Q,7,2,axis=0)
def muesca(u):
    m=np.zeros((1305*2,618*2),np.uint8);cv2.rectangle(m,(350,-60),(886,82),255,-1);cv2.rectangle(m,(384,0),(852,116),255,-1)
    for c in((384,82),(852,82)):cv2.circle(m,c,34,255,-1)
    m=cv2.resize(m,(618,1305),interpolation=cv2.INTER_AREA)[...,None]/255.;return (u*(1-m)+np.float32([26,20,18])*m).astype(np.uint8)
UI={n[:-4]:muesca(cv2.resize(cv2.imread('tx/'+n),(618,1305),interpolation=cv2.INTER_AREA)) for n in os.listdir('tx')}
TT,TS=128,157
SEQ=[(0,'hoy'),(TT-1,'hoyT'),(TT+3,'a0'),(TT+4,'a1'),(TT+5,'a2'),(TT+6,'a3'),(TT+7,'h0'),(138,'m1'),(140,'m2'),(142,'m3'),(144,'m4'),(147,'c1'),(149,'c2'),(151,'c3'),(153,'c4'),(TS,'c4T'),(TS+5,'fin')]
ss=lambda x:(lambda x:x*x*(3-2*x))(np.clip(x,0,1))
rng=np.random.default_rng(1)
def cuadro(f):
    i=f-113;im=cv2.imread(f'a/{f:04d}.png').astype(np.float32);b,g,r=im[...,0],im[...,1],im[...,2];H,W=g.shape;q=Q[i].astype(np.float32);uX=(q[1]-q[0])/np.linalg.norm(q[1]-q[0]);uY=(q[3]-q[0])/np.linalg.norm(q[3]-q[0]);q=(q+np.float32([-uX*2-uY*2,uX*4-uY*2,uX*4+uY*3,-uX*2+uY*3])).astype(np.float32)
    S=4;big=np.zeros((H,W),np.uint8);  # pantalla con esquinas redondeadas
    A=cv2.getPerspectiveTransform(np.float32([[0,0],[618,0],[618,1305],[0,1305]]),q)
    mk=np.zeros((1305,618),np.uint8);R=62;cv2.rectangle(mk,(R,0),(618-R,1305),255,-1);cv2.rectangle(mk,(0,R),(618,1305-R),255,-1)
    for c in((R,R),(617-R,R),(R,1304-R),(617-R,1304-R)):cv2.circle(mk,c,R,255,-1,cv2.LINE_AA)
    scr=cv2.warpPerspective(mk,A,(W,H),flags=cv2.INTER_AREA)/255.
    grow=cv2.dilate(scr,np.ones((17,17)))
    piel=np.clip((r-g+22)/34,0,1);piel=cv2.GaussianBlur(piel,(0,0),.7)
    # muesca: oscuro dentro de la franja superior
    verd2=np.clip((g-r-10)/30,0,1)
    m=((piel>.6)&(r>60)&((scr>.9)|((r-g>26)&(r-b>26)))&(cv2.dilate(scr,np.ones((3,161)))>.05)).astype(np.uint8);m=cv2.morphologyEx(m,cv2.MORPH_OPEN,np.ones((7,7)));n_,lb,st,_=cv2.connectedComponentsWithStats(m);bl=np.zeros((H,W),np.uint8)
    if n_>1:
        j=1+st[1:,4].argmax()
        if st[j,4]>400: bl=(lb==j).astype(np.uint8)
    piel=np.where(scr>.02,piel*cv2.GaussianBlur(cv2.dilate(bl,np.ones((15,15))).astype(np.float32),(0,0),1),piel)
    sk=((r-g>14)&(r-b>10)&(r>45)).astype(np.uint8);sk=cv2.morphologyEx(sk,cv2.MORPH_OPEN,np.ones((5,5)))
    zona=np.zeros((1305,618),np.uint8);zona[1060:,330:]=255;zona=cv2.warpPerspective(zona,A,(W,H))/255.
    ok=1-(cv2.dilate(zona,np.ones((9,9)))*cv2.dilate(sk,np.ones((3,3))))
    fg=im.copy();lim=np.maximum(r*.86,b);fg[...,1]=np.minimum(g,np.where(piel>.02,lim,g))
    # estira el pulgar para que llegue al botón de arriba
    k=ss((f-117)/7)*(1-ss((f-135)/7));gy,gx=np.mgrid[0:H,0:W].astype(np.float32)
    if k>0:
        m=bl.copy();ys,xs=np.where(m&(scr>.95))
        if len(xs)>200:
            tx=np.percentile(xs,1);ty=np.percentile(ys[xs<tx+45],1);xr=(q[1,0]+q[2,0])/2+8;hh=np.linalg.norm(q[3]-q[0]);dst=(q[0,1]+q[1,1])/2+hh*.138;D=np.clip(ty-dst,0,110)*k
            s=ss((xr+62-gx)/max(40,xr+30-tx-30))*(1-ss((gy-(ty-D+50))/330));sy=(gy+D*s).astype(np.float32)
            fw=cv2.remap(fg,gx,sy,cv2.INTER_CUBIC);solo=piel*cv2.dilate(bl,np.ones((5,5)));pw=cv2.remap(solo.astype(np.float32),gx,sy,cv2.INTER_LINEAR);din=(scr>.02)|(pw>.5)
            fg=np.where((din&(pw>.05))[...,None],fw,fg);piel=np.where(din,pw,piel)
    e=[n for a,n in SEQ if f>=a][-1]
    # todo se arma ya en alta (1080x1920), con un acercamiento suave
    c=q.mean(0);z=1.4286*(1.16+.20*ss(i/60));cx=np.clip(c[0],540/z,W-540/z);cy=np.clip(c[1]+18,960/z,H-960/z);M=np.float32([[z,0,540-z*cx],[0,z,960-z*cy]]);M3=np.vstack([M,[0,0,1]])
    sup=lambda a,fl=cv2.INTER_CUBIC:cv2.warpAffine(a.astype(np.float32),M,(1080,1920),flags=fl,borderMode=cv2.BORDER_REPLICATE)
    ui=cv2.warpPerspective(UI[e],M3@A,(1080,1920),flags=cv2.INTER_AREA if 0 else cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE).astype(np.float32)
    ui=cv2.GaussianBlur(ui,(0,0),.9)*np.float32([.90,.93,.94])+6
    ref=sup(cv2.GaussianBlur(np.clip(r-48,0,120)*verd2*(1-piel),(0,0),1.6))[...,None]*np.float32([.62,.55,.5]);ui=np.minimum(255,ui+ref*.55)
    # sombra suave del dedo sobre la pantalla
    P=np.clip(sup(piel),0,1);P=ss((cv2.GaussianBlur(P,(0,0),2.6)-.40)/.32).astype(np.float32);som=cv2.GaussianBlur(P,(0,0),16);som=np.roll(som,(10,-8),(0,1));ui*=(1-.34*som*(1-P))[...,None]
    a=np.clip(sup(scr),0,1)*(1-P)*ss((cv2.GaussianBlur(np.clip(sup(ok),0,1),(0,0),2)-.35)/.4);base=sup(fg)
    # verde que asoma en el borde
    o=np.clip(sup(grow),0,1)[...,None];neu=base.copy();vv=np.clip((base[...,1]-np.maximum(base[...,0],base[...,2])-6)/22,0,1)[...,None];osc=np.minimum(base[...,:1],base[...,2:])*.35+np.float32([6,5,5]);neu=neu*(1-vv)+osc*vv;base=base*(1-o)+neu*o
    out=base*(1-a[...,None])+ui*a[...,None];out+=np.random.default_rng(f).normal(0,1.7,out.shape[:2])[...,None]*a[...,None]
    cv2.imwrite(f'p/{f:04d}.jpg',np.clip(out,0,255).astype(np.uint8),[1,97])
if __name__=='__main__':
    os.makedirs('p',exist_ok=True);L=[int(x) for x in sys.argv[1:]] or list(range(113,202))
    with Pool(4) as pool: pool.map(cuadro,L)
