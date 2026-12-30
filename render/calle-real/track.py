import cv2,numpy as np,json
from scipy.signal import savgol_filter as sg
def fit(p,q):          # q = a*p+b robusto
    p,q=np.array(p,float),np.array(q,float);k=np.ones(len(p),bool)
    for _ in range(8):
        a,b=np.polyfit(p[k],q[k],1);r=np.abs(q-a*p-b);k=r<max(1.2,1.5*np.median(r))
    return a,b,k.sum()
Q=[]
for i in range(113,210):
    im=cv2.imread(f'a/{i:04d}.png').astype(int);b,g,r=im[...,0],im[...,1],im[...,2]
    m=((g-r>45)&(g-b>5)&(g>90)).astype(np.uint8);n,l,s,_=cv2.connectedComponentsWithStats(m);j=1+s[1:,4].argmax();m=l==j
    ys=np.where(m.sum(1)>40)[0];y0,y1=ys[0],ys[-1];H=y1-y0;xs=np.where(m[y0+H//4:y1-H//4].any(0))[0];x0,x1=xs[0],xs[-1];W=x1-x0
    L=[(y,np.where(m[y])[0][0]) for y in range(y0+H//8,y1-H//8,2)]
    Rr=[(y,np.where(m[y])[0][-1]) for y in range(y0+H//8,y1-H//8,2)];mx=np.percentile([v for _,v in Rr],90);Rr=[t for t in Rr if t[1]>mx-25]
    To=[(x,np.where(m[:,x])[0][0]) for x in list(range(x0+W//7,x0+W//4))+list(range(x1-W//4,x1-W//7))]
    Bo=[(x,np.where(m[:,x])[0][-1]) for x in range(x0+W//7,x1-W//7)]
    al,bl,_=fit(*zip(*L));ar,br,nr=fit(*zip(*Rr));at,bt,_=fit(*zip(*To));ab,bb,_=fit(*zip(*Bo))
    X=lambda a,b,c,d:((a*d+b)/(1-a*c),(c*b+d)/(1-a*c))
    Q.append([X(al,bl,at,bt),X(ar,br,at,bt),X(ar,br,ab,bb),X(al,bl,ab,bb)])
Q=np.array(Q);raw=Q.copy();Q=sg(Q,9,2,axis=0);print('ajuste medio px',np.abs(Q-raw).mean().round(2),'max',np.abs(Q-raw).max().round(1))
w=np.linalg.norm(Q[:,1]-Q[:,0],axis=1);h=np.linalg.norm(Q[:,3]-Q[:,0],axis=1);print('proporción',(h/w).mean().round(3),(h/w).std().round(3),'ancho',w.mean().round(),'alto',h.mean().round())
np.save('q.npy',Q)
T=[]
for i in (118,128,150,165,190,205):
    im=cv2.imread(f'a/{i:04d}.png');cv2.polylines(im,[np.round(Q[i-113]).astype(int)],True,(0,0,255),1);T.append(im[220:1000,150:620])
cv2.imwrite('t.jpg',np.hstack(T))
