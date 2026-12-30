# Kanban 3D: bl/bin/python escenas.py A|B|C|D|E ancho muestras (desde hasta | -s t1 t2 …)      1 unidad = 100 px del cuadro
import sys,json; from base import *
T=json.load(open(D+'/t_kanban.json')); q,ANCHO,SPP=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]); R=random.Random(4); pi=math.pi; sin,cos=math.sin,math.cos
sc=escena(ANCHO,SPP); sc.render.threads_mode='FIXED'; sc.render.threads=int(os.environ.get('HILOS','1')); EX=[]; TAU=.5
sc.cycles.adaptive_threshold=.03; sc.view_settings.view_transform='Khronos PBR Neutral'
PX=lambda x,y:((x-540)/100,(960-y)/100)
def P(o,x=0,y=0,z=0,rx=0,ry=0,rz=0,s=1):
    o.location=(x,y,z); o.rotation_euler=(rx,ry,rz); o.scale=(s,s,s) if not isinstance(s,tuple) else s
    h=(max(s) if isinstance(s,tuple) else s)<.002; o.hide_render=h
    for c in o.children_recursive: c.hide_render=h or c.get('oculto',False)
def pos(x,y): return PX(x,y)
def spring(k,f=11,d=6): return 1 if k>3 else 0 if k<=0 else 1-math.exp(-d*k)*cos(f*k)
def nota(img,w,h,curl=.35,padre=None,n=12):
    V=[];F=[];U=[]
    for j in range(n+1):
        for i in range(n+1):
            u,v=i/n,j/n; x,y=(u-.5)*w,(v-.5)*h; z=curl*max(0,.62-v)**2*2.2+curl*.45*(max(0,.45-v))*(u-.5)**2*4+.02
            V.append((x,y,z)); U.append((u,v))
    for j in range(n):
        for i in range(n): a=j*(n+1)+i; F.append((a,a+1,a+n+2,a+n+1))
    me=bpy.data.meshes.new('n'); me.from_pydata(V,[],F); uv=me.uv_layers.new()
    for l in me.loops: uv.data[l.index].uv=U[l.vertex_index]
    for f in me.polygons: f.use_smooth=True
    o=obj(me,mat(ro=.78,img=f'{D}/tx/{img}'),padre=padre); m=o.modifiers.new('s','SOLIDIFY'); m.thickness=.03; return o
def tubo(pts,r,m,cerrado=True,**k):
    c=bpy.data.curves.new('t','CURVE'); c.dimensions='3D'; c.bevel_depth=r; c.bevel_resolution=6; s=c.splines.new('POLY'); s.points.add(len(pts)-1); s.use_cyclic_u=cerrado
    for p,(x,y,z) in zip(s.points,pts): p.co=(x,y,z,1)
    return obj(c,m,**k)
def varilla(r,m,padre=None): o=cil(r,1,m,bisel=0,n=16,padre=padre); return o
def tender(o,a,b,r=1):
    a,b=Vector(a),Vector(b); v=b-a; o.location=(a+b)/2; o.rotation_euler=v.to_track_quat('Z','Y').to_euler(); o.scale=(r,r,max(v.length,.001))
def tilde(m,s=1,d=.12,**k): return prisma([(x*s,y*s) for x,y in ((-.52,.02),(-.36,.18),(-.12,-.06),(.4,.44),(.56,.28),(-.12,-.4))],d,m,bisel=.02,**k)
def boton(r=.33,padre=None,o=None):
    c=cil(r,.14,mat('#18a34c',.25,coat=1),bisel=.04,padre=padre); tilde(mat('#ffffff',.4),r*1.15,.08,loc=(0,-.01,.1),padre=c); return c
def E_(e): EX.append((e,'default_value'))
def emis(m): return m.node_tree.nodes['Principled BSDF'].inputs['Emission Strength']
def papelitos(n,cs,s=.16):
    Z=[]
    for i in range(n): o=placa(s*R.uniform(.7,1.3),s*R.uniform(.5,1),.012,.02,mat(cs[i%len(cs)],.5),bisel=0); o['p']=[R.uniform(-1,1) for _ in range(9)]; Z.append(o)
    return Z
def volar(Z,t,a,c,v=7,g=7,dur=2.6):
    for o in Z:
        p=o['p']; k=t-a
        if k<=0 or k>dur: P(o,s=0); continue
        e=(1-math.exp(-2.6*k))/2.6; P(o,c[0]+p[0]*v*e*1.5,c[1]+(p[1]*.6+.75)*v*e-g*.16*k*k,c[2]+abs(p[2])*v*e*.9,p[3]*9*k+p[4]*3,p[5]*9*k,p[6]*7*k,cl((dur-k)/.35))
CAL=['#ffd23c','#ff9168','#ff94c6','#84e0b6','#8cc6ff']
cam=camara(50,.12)
from mathutils import Matrix
def mira(o,pos,a,rz=0,foco=None):
    pos,a=Vector(pos),Vector(a); z=(pos-a).normalized(); x=Vector((0,1,0)).cross(z).normalized(); y=z.cross(x)
    o.location=pos; o.rotation_euler=(Matrix((x,y,z)).transposed()@Matrix.Rotation(rz,3,'Z')).to_euler(); o.data.dof.focus_distance=foco or (a-pos).length

def A():
    """noche: el montón, el cero y la batería que se vacía. 0 – 9,8"""
    mundo('#6a5590','#2a1d40',.75); obj_=placa(80,80,.4,1,mat('#372848',.42,coat=.25),loc=(0,0,-.22),bisel=0)
    k=luz((-9,10,13),3300,4,'#ffd9a8',(0,-1,0)); r=luz((11,-6,9),900,5,'#ff5fa8',(0,-1,0)); f=luz((0,-12,15),420,10,'#8fa6ff')
    # taza y lápiz
    tz=vacio(); cil(1.25,2.2,mat('#ff6a3d',.25,coat=1),bisel=.12,loc=(0,0,1.1),padre=tz); cil(1.06,.1,mat('#2a130b',.1,coat=1),bisel=0,loc=(0,0,2.19),padre=tz); aro(1.25,.09,mat('#ff6a3d',.25,coat=1),loc=(0,0,2.2),padre=tz); aro(.62,.2,mat('#ff6a3d',.25,coat=1),loc=(1.4,0,1.1),rot=(pi/2,0,0),padre=tz)
    lp=vacio(); L=cil(.16,5,mat('#ffc22e',.35,coat=.6),n=6,rot=(0,pi/2,0),padre=lp); cil(.17,.45,mat('#ff8fb3',.6),rot=(0,pi/2,0),loc=(-2.7,0,0),padre=lp)
    N=[]; PP=[(60,640,-13),(400,600,-5),(730,650,3),(190,850,8),(560,800,14),(790,900,-10),(70,1080,-4),(400,1040,15),(720,1130,5),(110,1310,-7),(470,1290,3),(760,1370,-15)]
    for i,(x,y,g) in enumerate(PP):
        o=nota(f'n{i}.jpg',2.5,2.15,R.uniform(.35,.8)); N.append((o,(x+125-540)/100,(960-y-107)/100,math.radians(g),-1 if i<8 else .25+(i-8)*.3))
    cero=letras('0',8.4,mat('#ff2f45',.18,coat=1),1.5); cero.location=(0,0,0)
    ba=vacio(); W,H=4.6,6.4; C=contorno(W,H,.62,10); tubo([(x,y,0) for x,y in C],.17,mat('#ffffff',.12,coat=1),padre=ba); tubo([(x,y,.0) for x,y in C],.13,mat('#ffffff',.12,coat=1),padre=ba,loc=(0,0,-1.15))
    placa(W,H,.08,.6,mat('#241a33',.2,coat=1),loc=(0,0,-1.2),padre=ba); placa(1.5,.55,1.1,.14,mat('#ffffff',.2,coat=1),loc=(0,H/2+.36,-.55),padre=ba,bisel=.1)
    ml=mat('#46e08a',.25,coat=1,em=1.2); B=ml.node_tree.nodes['Principled BSDF'].inputs; EX.extend([(B['Base Color'],'default_value'),(B['Emission Color'],'default_value'),(B['Emission Strength'],'default_value')])
    liq=vacio(padre=ba); lq=placa(W-.62,1,.85,.0,ml,bisel=.0,padre=liq); lq.data.materials[0]=ml
    lz=luz((0,-1.9,7),0,3,'#46ff9a',(0,-1.9,0)); lz.rotation_euler=(pi,0,0); EX.extend([(lz.data,'energy'),(lz.data,'color'),(k.data,'energy'),(r.data,'energy')])
    bur=[(esfera(R.uniform(.06,.15),mat('#ffffff',.1,em=.7),padre=ba),R.uniform(-1.7,1.7),R.uniform(0,1),R.uniform(.5,1.1)) for _ in range(12)]
    cab=[varilla(.035,mat(CAL[i%5],.4,em=1.1)) for i in range(12)]; pul=[[esfera(.1,mat('#ffffff',.3,em=5,ec=CAL[i%5])) for _ in range(2)] for i in range(12)]
    t1=T[2][0]-.2; tc=T[1][0]+.42; VE,AM,RO=(Vector((*srgb(c),1)) for c in ('#35e07f','#ffab1a','#ff2438'))
    def m(t):
        z1=io((t-t1)/.8); osc=io((t-T[4][0])/1.6)
        P(tz,*pos(985,1650),0,s=lerp(1,1,z1)); P(lp,*pos(210,1640),.16,rz=.35)
        k.data.energy=lerp(3300,2300,z1)*lerp(1,.45,osc); r.data.energy=lerp(900,1500,osc)
        kz=(t-tc); zc=lerp(15,.8,cl((t-tc+.2)/.2)**2) if kz<0 else .8+.55*abs(sin(kz*11))*math.exp(-kz*7)
        if t<tc-.2 or t>t1+.5: P(cero,s=0)
        else: P(cero,0,-.5+1.2*io((t-t1)/.5),zc+30*cl((t-t1)/.5)**2,rx=.12*math.exp(-max(0,kz)*5)*sin(kz*20),rz=-.13+(t-tc)*.04)
        niv=lerp(1,.03,io((t-T[2][0]-.2)/(T[4][1]-T[2][0]-.4))); bk=spring((t-t1-.05),9,6) if t>t1 else 0; tem=sin(t*46)*.035*osc
        P(ba,tem,-1.9,3+.12*sin(t*1.7),rx=.05*sin(t*.9),ry=.22*sin((t-t1)*.55)-.1,s=max(0,bk))
        hh=max(.12,(H-.62)*niv); liq.location=(0,-H/2+.31+hh/2,-.55); lq.scale=(1,hh,1)
        c=AM.lerp(VE,cl((niv-.45)/.25)) if niv>.45 else RO.lerp(AM,cl((niv-.12)/.28)); B['Base Color'].default_value=c; B['Emission Color'].default_value=c; B['Emission Strength'].default_value=1.1+osc*(1.2+.9*sin(t*9)); lz.data.energy=260*z1*(1+osc); lz.data.color=c[:3]
        for o,x,fa,v in bur: y=(fa+t*v*.35)%1; P(o,x,-H/2+.4+y*max(0,hh-.3),-.05,s=1 if hh>.6 and t>t1 else 0)
        for i,(o,x,y,g,d) in enumerate(N):
            kd=1 if d<0 else cl((t-d)/.42); w=i/12*pi*2+t*.17; z0=.05+.035*i
            # golpe del cero: saltan y se corren
            im=0 if kz<0 else math.exp(-kz*5)*sin(min(kz*9,pi)); ab=0 if kz<0 else out(kz/.35); L=max(1.2,math.hypot(x,y+.5)); dx,dy=x/L,(y+.5)/L
            X,Y,Z=x+dx*ab*.7,y+dy*ab*.55,z0+im*(1.7-.18*L)+(1-kd)**1.6*17
            rx,ry,rz=(1-kd)*2.2+im*.5*dy,(1-kd)*-1.6-im*.5*dx,g+(1-kd)*2.4+.012*sin(t*3+i)
            mm=io((t-t1-.03*i)/.85); ox,oy,oz=3.75*cos(w),-1.9-4.9*sin(w),3.1+1.7*sin(w*2+.6)
            P(o,lerp(X,ox,mm),lerp(Y,oy,mm),lerp(Z,oz,mm)+2.2*sin(pi*mm),lerp(rx,.18*sin(t*1.3+i),mm),lerp(ry,.28*cos(w),mm)+mm*(1-mm)*3,lerp(rz,.1*sin(w*2+i),mm),lerp(1,.86,mm))
            kc=cl((t-t1-.75-i*.03)/.25); a=Vector((0,-1.9,2.45)); b=o.location+Vector((0,0,-.05)); a=a+(b-a).normalized()*2.0
            if kc<=0: P(cab[i],s=0)
            else: cab[i].hide_render=False; tender(cab[i],b,b.lerp(a,kc))
            for j,p in enumerate(pul[i]): u=(t*(.7+.5*osc)+i*.13+j*.5)%1; P(p,*a.lerp(b,u),s=kc if kc>=1 else 0)
        mira(cam,kf(t,[(0,(-3.4,-10.5,24)),(t1,(-1.2,-6.5,27)),(t1+1.0,(1.6,-3.2,30.5)),(9.9,(-2.6,1.6,26.8))],io),kf(t,[(0,(0,-.35,0)),(t1,(0,-.15,0)),(t1+1.0,(0,0,1)),(9.9,(0,-.1,1))]),rz=.006*sin(t*2)+(math.exp(-kz*6)*sin(kz*40)*.02 if kz>0 else 0),foco=kf(t,[(0,26),(t1,27),(t1+1,27.3),(9.9,25.8)]))
    return 0,T[6][0]-.25,m

def B():
    """fábrica de juguete. 9,8 – 15,5"""
    mundo('#fff1d2','#c79a63',.75); cam.data.dof.aperture_fstop=.1
    pared=placa(60,40,.4,.1,mat('#e6d2a8',.8),loc=(0,2,-6),bisel=0); placa(60,14,14,.1,mat('#b98a58',.7),loc=(0,-13.2,0),bisel=.1)
    luz((-10,14,12),4200,3.2,'#ffdca0',(0,-2,0)); luz((10,2,14),900,8,'#ffffff')
    for i in range(6): placa(4.2,.12,.12,.02,mat('#c4a474',.8),loc=(-15+i*6,4,-5.7),rot=(0,0,pi/2),bisel=0)
    def eng(r,n,c,loc):
        pts=[]
        for i in range(n):
            for a,rr in ((0,r),(.25,r),(.32,r*1.17),(.68,r*1.17),(.75,r)): w=(i+a)/n*2*pi; pts.append((rr*cos(w),rr*sin(w)))
        e=vacio(loc); prisma(pts,.55,mat(c,.45,coat=.4),bisel=.05,padre=e); cil(r*.42,.75,mat('#5b3a22',.5),bisel=.08,padre=e); return e
    G=[(eng(2.3,14,'#c96b45',(-4.4,3.1,-4.8)),1),(eng(1.55,10,'#7fa38a',(-1.0,1.55,-4.8)),-1.4),(eng(1.9,12,'#dcaa4a',(4.4,2.2,-4.8)),1.1)]
    mb=mat('#43291a',.55); ma=mat('#a9adb5',.3,me=.9); banda=placa(26,.34,3.6,.16,mb,loc=(0,-3.52,0),bisel=.03); placa(26,.7,3.2,.1,mat('#d9794f',.45,coat=.4),loc=(0,-4.15,0),bisel=.08)
    rod=[cil(.24,.2,ma,bisel=.04,loc=(-12+i*1.2,-4.15,1.7)) for i in range(21)]; cos_=[placa(.1,.03,3.6,.01,mat('#8a5c3a',.6),bisel=0) for _ in range(24)]
    riel=placa(30,.22,.5,.05,ma,loc=(0,4.6,0),bisel=.04)
    CO=['#e2563a','#4d9a7a','#f0b030','#4a83c4']; aut=[]
    def auto(c):
        v=vacio(); pf=[(-1.95,-.35),(-2.0,.05),(-1.9,.28),(-1.25,.38),(-.8,.88),(-.45,1.0),(.5,1.0),(.86,.84),(1.24,.36),(1.8,.2),(1.98,-.02),(1.95,-.35)]
        b=prisma(pf,1.9,mat(c,.16,coat=1),bisel=.14,padre=v); vd=mat('#20303c',.08,coat=1)
        for s in (.965,-.965): prisma([(-1.0,.4),(-.66,.8),(-.42,.86),(-.02,.86),(-.02,.4)],.03,vd,bisel=.01,loc=(0,0,s),padre=v); prisma([(.12,.4),(.12,.86),(.46,.86),(.72,.74),(.98,.4)],.03,vd,bisel=.01,loc=(0,0,s),padre=v)
        placa(3.7,.07,1.96,.03,mat('#f6ecd8',.3,coat=1),loc=(0,-.12,0),bisel=.02,padre=v)
        for x in (-1.12,1.14):
            for s in (.82,-.82): cil(.44,.36,mat('#241c1c',.6),bisel=.08,loc=(x,-.42,s),padre=v); cil(.2,.42,mat('#f2e6cf',.2,me=.5),bisel=.05,loc=(x,-.42,s),padre=v)
        for s in (.55,-.55): esfera(.15,mat('#fff3c0',.1,em=1),loc=(1.9,.02,s),padre=v)
        return v
    for i in range(4):
        v=auto(CO[i]); cu=vacio(); h=placa(1.5,1.7,.07,.12,mat('#fffaf0',.7),bisel=.015,padre=cu,loc=(0,-.85,0)); tilde(mat('#d2452c',.4),1.0,.1,loc=(0,-.95,.08),padre=cu); cil(.1,.16,ma,loc=(0,-.16,.04),padre=cu); aut.append((v,cu,varilla(.03,ma)))
    # el cartel 看板
    h=vacio(); placa(8.8,4.7,.35,.45,mat('#fffaf0',.6),bisel=.08,padre=h,loc=(0,-2.35,0)); c=bpy.data.curves.new('j','FONT'); c.body='看板'; c.size=3.7; c.extrude=.14; c.bevel_depth=.02; c.align_x='CENTER'; c.align_y='CENTER'; c.font=bpy.data.fonts.load(D+'/jp700.ttf'); obj(c,mat('#d2341f',.25,coat=1),loc=(0,-2.4,.3),padre=h)
    for x in (-2.9,2.9): varilla(.05,ma,padre=h).matrix_local=__import__('mathutils').Matrix.Translation((x,5,0))@__import__('mathutils').Matrix.Diagonal((1,1,1,1))
    for o in h.children[-2:]: o.rotation_euler=(pi/2,0,0); o.location=(o.location.x,4.6,0); o.scale=(1,1,9.4)
    t2=T[6][0]-.25; ta=T[7][0]-.05; tk=T[8][0]-.05
    def m(t):
        for g,v in G: g.rotation_euler=(0,0,(t-t2)*.9*v)
        for i,o in enumerate(rod): o.rotation_euler=(0,0,-(t-t2)*4)
        for i,o in enumerate(cos_): P(o,-12+((t-t2)*2.3+i)%24,-3.34,0)
        for i,(v,cu,va) in enumerate(aut):
            x=-10+((t-t2)*2.3+i*5.4+4.5)%21.6; P(v,x,-2.42+.02*sin(t*22+i),0,s=1)
            k=spring(t-ta-i*.07,8,4.2); y=lerp(4.3,.95,cl(k,0,1.15)) ; P(cu,x-.15,y,0,rz=.35*sin((t-ta-i*.07)*6)*math.exp(-max(0,t-ta-i*.07)*2.2)*(t>ta)); tender(va,(x-.15,4.5,0),(x-.15,y-.1,0))
        k=t-tk; P(h,0,lerp(13,2.95,cl(spring(k,7,5),0,1.08)) if k>0 else 14,6.2,rx=.30*sin(k*5)*math.exp(-max(0,k)*1.7) if k>0 else 0,ry=.10*sin(k*2.2+.5),s=.76)
        mira(cam,kf(t,[(t2,(-6.5,2.6,23)),(tk,(1.2,.5,26.7)),(T[9][0],(0,.1,25.6))],lambda x:io(x)*.6+.4*cl(x)),kf(t,[(t2,(-1.4,1.1,0)),(tk,(0,.5,0)),(T[9][0],(0,0,0))]),foco=kf(t,[(tk,26.5),(tk+.35,19.8)]) if t>tk-.1 else (cam.location.length if 0 else 25.5))
    return t2,T[9][0]-.25,m

def C():
    """el tablero. 15,5 – 30,55"""
    mundo('#fff6e8','#d8c4a8',.6); cam.data.dof.aperture_fstop=.16
    placa(60,60,.4,.1,mat('#eadfcd',.85),loc=(0,0,-.4),bisel=0); key=luz((-9,11,15),2500,3.4,'#ffe6c4',(0,-1,0)); luz((10,-6,14),800,8,'#ffd0e0'); fo=luz((0,-1,13),0,2.2,'#fff0d8',(0,-1.4,0)); fo.data.spread=.75; EX.extend([(key.data,'energy'),(fo.data,'energy')])
    X=[-3.5,0,3.5]; CC=['#8d7bb0','#ff6a3d','#18a34c']; NM=['Por hacer','En curso','Hecho']; col=[]
    for i in range(3):
        v=vacio(); placa(3.3,11,.3,.34,mat('#fffcf5',.5),bisel=.05,padre=v); placa(3.3,.95,.42,.3,mat(CC[i],.45,coat=.25),loc=(0,5.02,.08),bisel=.06,padre=v); letras(NM[i],.52,mat('#ffffff',.35),.06,loc=(0,5.0,.32),padre=v)
        tubo([(x,y,.17) for x,y in contorno(3.24,10.94,.32)],.045,mat('#ffffff',.3,coat=1),padre=v); col.append(v)
    brillo=tubo([(x,y,.25) for x,y in contorno(3.44,11.14,.4)],.09,mat('#ff5a2a',.4,em=1.1)); rojo=tubo([(x,y,.3) for x,y in contorno(3.5,11.2,.42)],.12,mat('#ff1c30',.4,em=1.8))
    N0=12; N=[(nota(f'm{i}.jpg',2.82,1.36,.42)) for i in range(12)]; tk_=[boton(.3) for _ in N]
    pl=vacio(); placa(3.7,1.45,.4,.3,mat('#f0182f',.45,coat=.25),bisel=.07,padre=pl); letras('MÁX. 3',.86,mat('#ffffff',.35),.12,loc=(0,-.02,.24),padre=pl)
    ba=vacio(); br=vacio(padre=ba); placa(4.3,.34,.24,.12,mat('#ffffff',.3,coat=.8),frente=mat(ro=.3,coat=.8,img=D+'/tx/rayas.png'),bisel=.03,padre=br,loc=(-2.05,0,0)); cil(.42,.5,mat('#2b2030',.3,coat=1),bisel=.08,padre=ba); lu=esfera(.17,mat('#ff2438',.2,em=4),loc=(0,0,.34),padre=ba); lv=esfera(.17,mat('#2ae070',.2,em=4),loc=(0,0,.34),padre=ba)
    conf=papelitos(70,CAL+['#ffffff'],.2)
    t3=T[9][0]-.25; ini=T[12][1]-.1; h=lambda i:ini+i*.045; py=lambda s:2.42-s*1.52
    RR=[[(h(i),0,i*.62)] if i<9 else [(h(i),1,i-9)] for i in range(12)]; reb=T[16][0]-.05; sale=T[16][0]+1.35; RR[9].append((sale,2,0)); RR[0].append((sale+.42,1,0)); f0=T[17][0]+.05; gap=(T[18][1]+.05-f0)/9
    for j,o in enumerate([10,11,0,1,2,3,4,5,6]):
        a=f0+j*gap; s=RR[o][-1][2]; RR[o].append((a,2,(j+1)*.62))
        if j+1<=6: RR[j+1].append((a+.16,1,s))
    heap=[(-2.6+((i*137)%520)/100,-7.35+((i*83)%200)/100,((i*53)%50-25)*pi/180) for i in range(12)]
    tb=T[14][0]
    def m(t):
        kf_=cl((t-T[13][0])/.35)*cl((T[17][0]-.05-t)/.35); key.data.energy=lerp(2500,1300,kf_*(1 if t<reb-.1 else .45)); fo.data.energy=130*kf_
        for i,v in enumerate(col):
            a=T[10+i][0]-.1; k=spring(t-a,9,6); P(v,X[i],-1.35-(1-cl(k,0,1.2))*3,-.1,rx=(1-k)*-.9 if t>a else 0,s=cl(k*1.0,0,1.1) if t>a else 0)
        er=t>reb+.27 and t<reb+.95; P(brillo,0,-1.35,.05,s=1 if kf_>.5 and not er else 0); P(rojo,0,-1.35,.05,s=1 if er else 0)
        for i,o in enumerate(N):
            x,y,r0=heap[i]; z=.25+.07*i; al=0; done=0; g=0; n_=0
            en=spring(t-t3-.02-i*.02,8,6); y-= (1-en)*4
            for a,c,s in RR[i]:
                if t<a: break
                u=cl((t-a)/.42); k=io(u); x=lerp(x,X[c],k); y=lerp(y,py(s),k); r0=lerp(r0,(((i*31)%5)-2)*.012,k); z=lerp(z,.1+s*.05,k); al=sin(pi*u); g=(X[c]-x)*.12; done=t-a-.3 if c==2 else 0
            if i==0 and reb<t<sale+.42:
                k=cl((t-reb)/.28); b=cl((t-reb-.28)/.5); x+=(io(k) if k<1 else spring_b(b))*1.02; al=max(al,.35*sin(pi*cl((t-reb)/.75))); r0+=sin(b*22)*.13*(1-b)
            P(o,x,y,z+al*2.3,rx=-al*.35,ry=al*.55,rz=r0+al*.1,s=1+al*.05)
            d=spring(done,12,7) if done>0 else 0; P(tk_[i],x+1.3,y+.62,z+.42+al*2.3,rz=(1-cl(done/.3))*2,s=max(0,d))
        kp=cl((t-T[15][0]+.12)/.17); P(pl,0,-2.75,lerp(9,.55,kp**2),rx=.0,rz=.07,s=(1 if t>T[15][0]-.12 else 0)*cl((T[17][0]-.05-t)/.15))
        ab=back((t-sale-.05)/.35,1.2)-back((t-sale-.95)/.35,1.2); P(ba,-1.72,4.05,.75,s=max(0,spring(t-tb,10,7) if t>tb else 0)*cl((T[17][0]-.05-t)/.15))
        gm=math.exp(-max(0,t-reb-.28)*6)*sin(max(0,t-reb-.28)*38)*.09 if t>reb+.28 else 0; br.rotation_euler=(0,0,pi/2-ab*1.35+gm); v=ab>.5; lu.hide_render=v or ba.hide_render; lv.hide_render=not v or ba.hide_render; lu['oculto']=v; lv['oculto']=not v
        volar(conf,t,T[18][1]-.35,(3.4,-2,1),8)
        a=T[13][0]; mira(cam,kf(t,[(t3,(-4.5,-9,22.5)),(T[10][0]+.6,(-1.5,-4.5,28.4)),(a-.1,(.8,-2.5,28.8)),(a+1.0,(2.6,-3.6,19.6)),(T[15][0]+.1,(1.2,-2.6,18.6)),(T[16][0]-.1,(-3.4,-1.6,21)),(sale,(-3.6,-1.2,21.6)),(T[17][0]-.1,(-2.2,-3.0,28.4)),(T[18][1]+.2,(3.2,-2.4,28.4))],io),kf(t,[(t3,(0,-1.2,0)),(T[10][0]+.6,(0,0,0)),(a-.1,(0,0,0)),(a+1.0,(.1,1.7,0)),(T[15][0]+.1,(0,1.6,0)),(T[16][0]-.1,(-1.0,1.3,0)),(sale,(-.8,1.3,0)),(T[17][0]-.1,(0,0,0)),(T[18][1],(0,0,0))]),rz=.004*sin(t*1.7)+(math.exp(-(t-T[15][0]-.05)*7)*sin((t-T[15][0])*45)*.012 if t>T[15][0]+.05 else 0))
    return t3,T[19][0]-.25,m
spring_b=lambda b:1-out(b)

def D_():
    """el teléfono. 30,55 – 34,46"""
    mundo('#fff4f6','#ff9fc0',.95); cam.data.dof.aperture_fstop=.16
    placa(80,80,.4,.1,mat('#ffc3d6',.7),loc=(0,0,-3.2),bisel=0); luz((-9,10,14),2300,3.5,'#fff0dc',(0,-2,0)); luz((10,-2,10),1100,5,'#ff8ab0',(0,-2,0))
    dc=[(esfera(r,mat(c,.25,coat=1),loc=l),l) for r,c,l in ((1.5,'#ff8a5a',(-5.2,-7.4,-1.6)),(1.0,'#ff5f9e',(5.3,-1.5,-1.9)),(.6,'#ffd23c',(-4.9,.8,-2.2)),(.8,'#8cc6ff',(5.0,-8.6,-1.2)))]
    f=vacio(); W,H=7.2,15.48; placa(W+.5,H+.5,.8,1.0,mat('#1b1722',.2,me=.6,coat=1),bisel=.14,padre=f); tubo([(x,y,0) for x,y in contorno(W+.5,H+.5,1.0)],.09,mat('#cfc6d6',.18,me=1),padre=f,loc=(0,0,.12))
    pt=[]
    for n in ('kb0','kb3','kb4'):
        mm=mat('#000000',.35,em=1,img=f'{D}/tx/{n}.png'); b=mm.node_tree.nodes['Principled BSDF']; 
        for l in list(mm.node_tree.links):
            if l.to_socket==b.inputs['Base Color']: mm.node_tree.links.remove(l)
        b.inputs['Coat Weight'].default_value=.0; pt.append(cara(W,H,.78,mm,loc=(0,0,.41),padre=f))
    al=vacio(padre=f); mm=mat('#000000',.4,em=1,img=D+'/tx/alerta.png'); b=mm.node_tree.nodes['Principled BSDF']; [mm.node_tree.links.remove(l) for l in list(mm.node_tree.links) if l.to_socket==b.inputs['Base Color']]
    placa(6.9,1.45,.22,.42,mat('#f0182f',.4,coat=.3),bisel=.05,padre=al); cara(6.7,1.3,.34,mm,loc=(0,0,.12),padre=al); hz=tubo([(x,y,0) for x,y in contorno(7.1,1.65,.5)],.09,mat('#ff2438',.3,em=3.2),padre=al,loc=(0,0,.05))
    N=[nota(f'm{i}.jpg',2.82,1.36,.3) for i in (0,2,3,9,5)]
    t4=T[19][0]-.25; tA=T[20][1]-.12; cm=t4+1.15; SX=[(-1.6,-2.2),(1.5,-1.4),(-1.2,-4.0),(1.4,-3.6),(0,-5.0)]
    def m(t):
        for i,(o,l) in enumerate(dc): o.location=(l[0],l[1]+.25*sin(t*1.3+i*2),l[2])
        k=spring(t-t4-.02,6.5,5); a=cl((t-tA)/.12); w=math.exp(-max(0,t-tA)*6)*sin(max(0,t-tA)*42)*.03 if t>tA else 0
        P(f,0,-3.75-(1-k)*12,0,rx=-.10+(1-k)*.5,ry=kf(t,[(t4,.75),(t4+.9,-.24),(T[20][0],-.16),(tA+.5,.13),(T[22][0],.2)])+w,rz=(1-k)*.25+w)
        s=0 if t<cm else 1 if t<tA else 2
        for i,o in enumerate(pt): o.hide_render=i!=s; o['oculto']=i!=s
        for i,o in enumerate(N):
            a0=t4+.12+i*.12; u=cl((t-a0)/.75); k2=u*u*(3-2*u); x0,y0=((i*3.1)%7)-3.5,3+((i*1.7)%4); xs,ys=SX[i]
            if u<=0 or u>=1: P(o,s=0); continue
            P(o,lerp(x0*1.6,xs,k2),lerp(y0,ys,k2)+1.2*sin(pi*u),lerp(17,.6,k2),rx=(1-k2)*1.4,ry=(1-k2)*(-1)**i*1.5,rz=(1-k2)*(-1)**i*2,s=lerp(1.0,.55,cl((u-.6)/.4))*cl((1-u)/.1))
        kA=spring(t-tA,9,5.5); P(al,0,.68+.25*kA,.45+1.7*kA+.1*sin(t*5),rx=0,s=(lerp(1,1.24,cl(kA,0,1.15)) if t>tA else 0))
        mira(cam,kf(t,[(t4,(3.2,-5,24)),(t4+1.1,(-1.2,-2.2,26.4)),(T[20][0],(-.4,-2,26.6)),(tA+.6,(1.4,-1.8,25.4))]),(0,0,0),foco=25.4)
    return t4,T[22][0]-.3,m

def E():
    """una sola nota. 34,46 – 36,88"""
    mundo('#fff6e8','#e2cfae',.8); cam.data.dof.aperture_fstop=.09
    placa(80,80,.4,.1,mat('#eadfcd',.8),loc=(0,0,-.3),bisel=0); luz((-9,10,12),4000,2.6,'#ffe2ba',(0,0,0)); luz((9,-6,12),700,8,'#ffc4d8')
    o=nota('una.jpg',6.2,5.8,.9); b=boton(1.25); lp=vacio(); cil(.2,7,mat('#ff6a3d',.3,coat=.7),n=6,rot=(0,pi/2,0),padre=lp); cil(.21,.5,mat('#ff8fb3',.6),rot=(0,pi/2,0),loc=(-3.7,0,0),padre=lp)
    fo=[(nota(f'm{i}.jpg',2.82,1.36,.3),x,y,r) for i,x,y,r in ((3,-5.3,6.6,.5),(6,5.2,-8.3,-.4),(4,-4.9,-7.6,-.3))]; conf=papelitos(60,CAL,.24); t5=T[22][0]-.3; tb=T[23][0]+.28
    def m(t):
        k=cl((t-t5)/.38); j=math.exp(-max(0,t-tb)*8)*sin(max(0,t-tb)*34) if t>tb else 0; P(o,0,.2,lerp(12,.1,out(k))+abs(j)*.35,rx=(1-out(k))*.9,rz=lerp(-.6,-.06,out(k))+j*.03,s=1)
        P(lp,3.6,-6.2,.22,rz=.9); [P(n,x,y,.05,rz=r) for n,x,y,r in fo]
        z=cl((t-tb+.2)/.2); P(b,2.75,2.75,lerp(13,1.05,z*z)+abs(j)*.3,rx=(1-z)*2.4,rz=.1,s=1 if t>tb-.2 else 0); volar(conf,t,tb,(2.4,2.4,.6),9,7,1.6)
        mira(cam,kf(t,[(t5,(2.4,-8.5,22.5)),(T[24][0],(-1.8,-4.2,24.2))],lambda x:x),(0,0,0),rz=j*.01,foco=23.6)
    return t5,T[24][0]-.12,m

def Z():
    """marca. 36,88 – 41"""
    mundo('#ff9a70','#b0307a',.55); cam.data.dof.aperture_fstop=.13
    fd=placa(90,90,.4,.1,grad(['#8a3cf0','#f0307f','#ff7a3a'],None,.55,0,eje='XY',a=16,b=-16) if 0 else grad(['#ff7a3a','#f0307f','#8a3cf0'],None,.6,0,eje='XY',a=-15,b=15),loc=(0,0,-3),bisel=0); fd.rotation_euler=(0,0,-.35)
    luz((-8,10,13),2600,3,'#fff2e0',(0,2,0)); luz((9,-4,10),1200,5,'#ff9ad0',(0,0,0))
    ic=vacio(); placa(3.4,3.4,.7,.8,mat('#ff6a4a',.2,coat=1),frente=mat(ro=.5,coat=.15,em=.45,img=D+'/tx/icon.png'),bisel=.1,padre=ic); L=letras('Rumbo',2.65,mat('#ffffff',.4,coat=.3,em=1),.45); L.data.space_character=1.0
    fo=[(nota(f'n{i}.jpg',2.5,2.15,.5),x,y,z,g) for i,x,y,z,g in ((0,-4.0,7.4,3,.4),(1,4.4,6.6,-1,-.5),(2,-4.8,1.2,-1.6,.3),(3,4.9,1.6,2.2,.35),(4,-4.3,-6.9,1.6,-.4),(5,4.2,-7.6,-1,.5),(7,0.4,-8.8,-1.8,-.2),(8,1.2,8.7,-1.8,.15))]; conf=papelitos(80,CAL+['#ffffff'],.24); t6=T[24][0]-.12
    tk=[boton(.42) for _ in fo]
    def m(t):
        k=t-t6; s=spring(k,8,6); P(ic,0,2.7,1.2+.1*sin(t*2),ry=(1-out(k/.8))*-5.2+.16*sin(t*1.1),rx=-.08,s=max(0,s)); s=spring(k-.12,8,6); P(L,0,-.45,1.0,rx=(1-cl(s,0,1.2))*-1.4,s=max(0,min(1.1,s)))
        for i,(o,x,y,z,g) in enumerate(fo):
            e=out((k+.12)/.9); P(o,x*e,lerp(0,y,e)+.22*sin(t*1.1+i),z+.2*sin(t*.8+i*2),rx=.25*sin(t*.9+i),ry=.35*sin(t*.7+i*1.7)+(1-e)*3,rz=g+(1-e)*2,s=.95*cl(k/.15+.3)); d=k-.75-i*.09; mw=o.matrix_world
            v=o.location+Euler(o.rotation_euler).to_matrix()@Vector((1.05,.95,.4)); P(tk[i],*v,*o.rotation_euler,s=max(0,spring(d,12,7)))
        volar(conf,t,t6,(0,2,1),13,5,3.2); mira(cam,kf(t,[(t6,(-2.5,-5,23)),(t6+1.4,(0,-1.6,26.6)),(41.1,(1.6,.6,25.6))],out),(0,0,0),foco=25)
    return t6,41.0,m

a,b,mover=dict(A=A,B=B,C=C,D=D_,E=E,Z=Z)[q](); os.makedirs(f'{D}/r',exist_ok=True); os.makedirs(f'{D}/v',exist_ok=True)
fa,fb=math.ceil(a*FPS),math.ceil(b*FPS)
if sys.argv[4:5]==['-s']: LF=[int(float(x)*FPS) for x in sys.argv[5:]]; sal='v'
else: d,h_=(int(sys.argv[4]),int(sys.argv[5])) if len(sys.argv)>5 else (fa,fb); LF=[f for f in range(max(fa,d),min(fb,h_)) if not os.path.exists(f'{D}/r/f{f:04d}.jpg')]; sal='r'
def val(o,p): v=getattr(o,p); return tuple(v) if hasattr(v,'__len__') else v
for f in LF:
    prev={}; ES=[(o,p) for o in bpy.data.objects for p in ('location','rotation_euler','scale','hide_render')]+EX+[(sc.camera.data.dof,'focus_distance')]
    for o in bpy.data.objects: o.animation_data_clear()
    for s_ in {id(x[0].id_data):x[0].id_data for x in EX}.values(): s_.animation_data_clear(); getattr(s_,'node_tree',None) and s_.node_tree.animation_data_clear() if hasattr(s_,'animation_data_clear') else None
    sc.camera.data.animation_data_clear(); ks=[]
    for d in (-1,0,1): mover(min(max((f+d)/FPS,a),b)); ks.append([val(o,p) for o,p in ES])
    for (o,p),v0,v1,v2 in zip(ES,*ks):
        setattr(o,p,v1)
        if (v0!=v1 or v1!=v2) and p!='hide_render':
            for fr,v in ((f-1,v0),(f,v1),(f+1,v2)): setattr(o,p,v); o.keyframe_insert(p,frame=fr)
    t0=time.time(); sc.frame_set(f); tmp=f'{D}/{sal}/_{f:04d}.jpg'; sc.render.filepath=tmp; bpy.ops.render.render(write_still=True); os.replace(tmp,f'{D}/{sal}/f{f:04d}.jpg'); print('T',q,f,round(time.time()-t0,1),flush=True)
print('FIN',q,flush=True)
