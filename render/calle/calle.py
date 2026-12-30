# Calle 3D: bl/bin/python calle.py ancho muestras (desde hasta | -s t1 t2 …)     y arriba, se avanza hacia -z
import sys,json; from base import *
T=json.load(open(D+'/t.json')); ANCHO,SPP=int(sys.argv[1]),int(sys.argv[2]); R=random.Random(7); pi=math.pi; sin,cos=math.sin,math.cos; DUR=13.9
sc=escena(ANCHO,SPP); EX=[]; q='X'; sc.cycles.adaptive_threshold=.03; sc.render.threads_mode='FIXED'; sc.render.threads=int(os.environ.get('HILOS','1'))
src=open(D+'/../k3/escenas.py').read(); exec(src[src.index('def P(o,x=0'):src.index('CAL=[')].replace('PX(x,y)','(x,y)')); exec(src[src.index('from mathutils import Matrix'):src.index('def A():')])
CAL=['#ffd23c','#ff9168','#ff94c6','#84e0b6','#8cc6ff']; cam=camara(30,2.4)
mundo('#58b4ff','#ffe9cf',1.0); N_=sc.world.node_tree; l_=[l for l in N_.links if l.to_node.type=='MAP_RANGE'][0]; s_=l_.from_node; N_.links.remove(l_); mr=[n for n in N_.nodes if n.type=='MAP_RANGE'][0]; N_.links.new(s_.outputs[1],mr.inputs[0]); mr.inputs[1].default_value=-.05; mr.inputs[2].default_value=.55; luz((-14,20,6),0.1,2); s=bpy.data.lights.new('s','SUN'); s.energy=3.6; s.angle=.05; s.color=srgb('#ffe2b8'); so=bpy.data.objects.new('s',s); sc.collection.objects.link(so); so.rotation_euler=(Vector((0,0,0))-Vector((9,14,9))).to_track_quat('-Z','Y').to_euler()
LARGO=74; Rx=(pi/2,0,0)
def caja(w,h,d,c,loc,r=.05,b=.03,ro=.7,padre=None,rot=(0,0,0)): return placa(w,h,d,min(r,.4*min(w,h)),c if not isinstance(c,str) else mat(c,ro),loc=loc,bisel=b,padre=padre,rot=rot)
# piso: vereda ancha al medio y calle a la izquierda
caja(60,.4,LARGO+40,'#8f8a94',(-3,-.36,-LARGO/2+10)); caja(7.4,.3,LARGO+40,'#efe3cf',(1.1,-.13,-LARGO/2+10),b=.06)
gris=mat('#d8c8ae',.8); [caja(7.3,.02,.05,gris,(1.1,.022,6-i*1.55),b=0) for i in range(56)]; [caja(.05,.02,LARGO+40,gris,(x,.022,-LARGO/2+10),b=0) for x in (-.7,1.1,2.9)]
[caja(.22,.02,1.6,'#fff6df',(-6.2,-.15,6-i*3.4),b=0) for i in range(26)]
vid=mat('#355a78',.12,coat=1); vid2=mat('#ffd98a',.3,em=.9); bl=mat('#fffaf0',.6)
F=['#ff9f7a','#ffd36b','#8fd9c0','#f7a6c8','#9cc4f5','#fff0d6','#c9a6f0']; cart_=[mat(ro=.5,img=f'{D}/tx/c{i}.png') for i in range(5)]
def edificio(x,z,w,h,c,lado,i):
    v=vacio((x,0,z)); v.rotation_euler=(0,-lado*pi/2,0); d=5; caja(w,h,d,c,(0,h/2,-d/2),r=.12,b=.08,padre=v); caja(w+.3,.3,d+.3,bl,(0,h+.1,-d/2),padre=v,b=.06)
    caja(w*.86,1.9,.12,vid,(0,1.15,.02),padre=v); caja(.95,2.1,.14,'#6a3b28',(w*.24,1.07,.07),padre=v,r=.08)
    n=6
    for j in range(n): caja(w*.92/n,.09,1.25,['#fffaf0','#ff5a4a','#fffaf0','#2f9d78','#fffaf0','#ff8a3a'][(j%2)+(i%3)*2],((j-(n-1)/2)*w*.92/n,2.45,.55),padre=v,rot=(.42,0,0),b=.02)
    placa(w*.62,.72,.12,.1,mat('#ffffff',.6),frente=cart_[i%5],loc=(0,3.12,.1),padre=v)
    for a in range(int((h-3.9)/1.65)+1):
        for b in (-1,0,1):
            y=4.35+a*1.65
            if y+.7<h: caja(.95,1.15,.1,bl,(b*w*.29,y,.02),padre=v,r=.1); caja(.76,.96,.1,vid2 if R.random()<.3 else vid,(b*w*.29,y,.06),padre=v,r=.07); caja(1.05,.12,.3,bl,(b*w*.29,y-.62,.12),padre=v)
z=5;i=0
while z>-LARGO-6: w=R.uniform(4.2,5.4); edificio(4.9,z-w/2,w-.12,R.uniform(5.6,9.6),F[(i*3)%7],1,i); z-=w; i+=1
z=4
while z>-LARGO-6: w=R.uniform(4.6,6); edificio(-13.4,z-w/2,w-.12,R.uniform(6,10.5),F[(i*2+1)%7],-1,i); z-=w; i+=1
hoja=[mat(c,.75) for c in ('#5fbf7f','#7fd08a','#46a86c')]; tron=mat('#7a4e30',.8); negro=mat('#2b2636',.4,coat=.5)
for j in range(12):
    z=1-j*6.4; cil(.13,2.6,tron,rot=Rx,loc=(-2.05,1.2,z)); caja(1.1,.35,1.1,'#c97b52',(-2.05,.1,z),r=.12,b=.05)
    for k in range(5): bpy.ops.mesh.primitive_ico_sphere_add(radius=R.uniform(.62,.95),subdivisions=2); o=bpy.context.object; o.data.materials.append(hoja[k%3]); o.location=(-2.05+R.uniform(-.55,.55),2.9+R.uniform(-.2,.9),z+R.uniform(-.55,.55))
    z-=3.2; cil(.07,4.2,negro,rot=Rx,loc=(-2.1,2.1,z)); caja(.9,.09,.09,negro,(-1.75,4.15,z)); esfera(.2,mat('#fff2c4',.2,em=2.2),loc=(-1.4,3.98,z))
# autos
def auto(c):
    v=vacio(); pf=[(-1.95,-.35),(-2.0,.05),(-1.9,.28),(-1.25,.38),(-.8,.88),(-.45,1.0),(.5,1.0),(.86,.84),(1.24,.36),(1.8,.2),(1.98,-.02),(1.95,-.35)]
    prisma(pf,1.9,mat(c,.16,coat=1),bisel=.14,padre=v); vd=mat('#20303c',.08,coat=1)
    for s in (.965,-.965): prisma([(-1.0,.4),(-.66,.8),(-.42,.86),(-.02,.86),(-.02,.4)],.03,vd,bisel=.01,loc=(0,0,s),padre=v); prisma([(.12,.4),(.12,.86),(.46,.86),(.72,.74),(.98,.4)],.03,vd,bisel=.01,loc=(0,0,s),padre=v)
    for x in (-1.12,1.14):
        for s in (.82,-.82): cil(.44,.36,mat('#241c1c',.6),bisel=.08,loc=(x,-.42,s),padre=v); cil(.2,.42,mat('#f2e6cf',.2,me=.5),bisel=.05,loc=(x,-.42,s),padre=v)
    for s in (.55,-.55): esfera(.15,mat('#fff3c0',.1,em=1.5),loc=(1.9,.02,s),padre=v)
    return v
AU=[(auto(c),x,z0,vz) for c,x,z0,vz in (('#ff5a4a',-4.6,-6,-5.5),('#ffc83a',-8,-46,7),('#3f8fe0',-4.6,-24,-3.2),('#2fae86',-8,-80,8),('#ff8ac0',-4.6,3,-7.5))]
nub=[]
for j in range(7):
    v=vacio(); 
    for k in range(4): esfera(R.uniform(.9,1.7),mat('#ffffff',.9,em=.25),loc=((k-1.5)*1.25,R.uniform(-.2,.4),R.uniform(-.3,.3)),padre=v)
    nub.append((v,R.uniform(-12,14),R.uniform(15,24),-22-j*13))
# ---- cosas que surgen (chicas, delante de la cámara) ----
rig=vacio(); K=.42
taza=vacio(padre=rig); t_=vacio(padre=taza); n=48
V=[];Fc=[]
for (y,r) in ((-.62,.0),(-.62,.36),(.5,.52)): V+=[(r*cos(2*pi*a/n),y,r*sin(2*pi*a/n)) for a in range(n)]
for a in range(2):
    for b in range(n): Fc.append((a*n+b,(a+1)*n+b,(a+1)*n+(b+1)%n,a*n+(b+1)%n))
me=bpy.data.meshes.new('v'); me.from_pydata(V,[],Fc); [setattr(f,'use_smooth',True) for f in me.polygons]; obj(me,mat('#fffaf0',.5),padre=t_)
cil(.56,.12,mat('#ff6a3d',.3,coat=1),rot=Rx,loc=(0,.53,0),padre=t_,bisel=.04); cil(.42,.12,mat('#ff6a3d',.3,coat=1),rot=Rx,loc=(0,.63,0),padre=t_,bisel=.04)
bpy.ops.mesh.primitive_cone_add(vertices=48,radius1=.415,radius2=.482,depth=.5); o=bpy.context.object; o.data.materials.append(mat('#e8368f',.4,coat=.6)); o.rotation_euler=(-pi/2,0,0); o.location=(0,-.02,0); o.parent=t_; bpy.ops.object.shade_smooth()
pr=placa(1.15,.54,.05,.1,mat('#fffaf0',.6),frente=mat(ro=.6,img=D+'/tx/precio.png'),loc=(.55,-.62,.62),padre=taza,rot=(0,0,-.13))
lam=vacio(padre=rig); mv=mat('#ffd84a',.12,coat=1,em=1.4); esfera(.62,mv,padre=lam); cil(.3,.3,mv,rot=Rx,loc=(0,-.62,0),padre=lam,bisel=.08)
for k in range(3): aro(.27,.055,mat('#b9b4c4',.25,me=.9),loc=(0,-.82-k*.11,0),rot=Rx,padre=lam)
ray=[]
for k in range(9): a=k/9*2*pi; ray.append((placa(.13,.36,.1,.06,mat('#ffb52e',.3,em=1.5),padre=lam,bisel=.03),a))
nt=vacio(padre=rig); no=nota('nota.png',1.5,1.36,.3,padre=nt); cil(.12,.1,mat('#ff2f45',.2,coat=1),loc=(0,.56,.12),padre=nt)
# ---- teléfono ----
tf=vacio(padre=rig); W,H=2.6,2.6*892/412; placa(W+.2,H+.2,.3,.4,mat('#1b1722',.2,me=.6,coat=1),bisel=.06,padre=tf); tubo([(x,y,0) for x,y in contorno(W+.2,H+.2,.4)],.035,mat('#cfc6d6',.18,me=1),padre=tf,loc=(0,0,.05))
mp=mat('#000000',.35,em=1); B=mp.node_tree.nodes['Principled BSDF']; ti=mp.node_tree.nodes.new('ShaderNodeTexImage'); ti.extension='EXTEND'; mp.node_tree.links.new(ti.outputs[0],B.inputs['Emission Color']); cara(W,H,.31,mp,loc=(0,0,.156),padre=tf)
IM={}
def pant(n): IM.setdefault(n,bpy.data.images.load(f'{D}/tx/s_{n}.png')); ti.image=IM[n]
pt=lambda x,y:((x/412-.5)*W,(.5-y/892)*H)
B1,B2=pt(196.6,26),pt(206,818.6)
on1=aro(.2,.022,mat('#ffffff',.3,em=3),padre=tf); ye=mat('#ffffff',.25,coat=1); ded=vacio(padre=tf); cil(.13,.05,mat('#ffffff',.2,em=.9,coat=1),padre=ded,bisel=.02); aro(.17,.018,mat('#ff2f7a',.3,em=1.5),padre=ded)
fl=vacio(padre=tf); prisma([(0,.0),(.42,-.42),(.18,-.42),(.18,-.95),(-.18,-.95),(-.18,-.42),(-.42,-.42)],.2,mat('#ffd23c',.2,coat=1),bisel=.05,padre=fl)
tic=boton(.55,padre=rig)
# ---- marca ----
ic=vacio(padre=rig); placa(1.7,1.7,.36,.4,mat('#ff6a4a',.25,coat=1),frente=mat(ro=.5,coat=.15,em=.45,img=D+'/icon.png'),bisel=.05,padre=ic); L=letras('Rumbo',1.12,mat('#ffffff',.4,coat=.3,em=.55),.24,padre=rig); L.data.space_character=1.0
conf=papelitos(70,CAL+['#ffffff'],.13); [setattr(o,'parent',rig) for o in conf]
TT=5.55; TS=8.42; TF=10.55                                  # toque, guardar, marca
tec=[(TT-.05,'hoyT'),(TT+.1,'hoyT'),(TT+.16,'a0'),(TT+.21,'a1'),(TT+.26,'a2'),(TT+.31,'a3'),(TT+.36,'a4'),(TT+.41,'h0'),(6.42,'m1'),(6.56,'m2'),(6.7,'m3'),(6.84,'m4'),(7.3,'c1'),(7.43,'c2'),(7.56,'c3'),(7.69,'c4'),(TS-.08,'c4T'),(TS+.08,'fin')]
def m(t):
    vel=lambda u:kf(u,[(0,0),(4.7,-21),(5.6,-23.2),(9.2,-29.5),(TF-.2,-33),(TF+.6,-37),(DUR,-38.5)],lambda k:k)
    z=vel(t)*.5+vel(max(0,t-.18))*.25+vel(t+.18)*.25; paso=(1-io((t-4.7)/.8)*.55)*(1-io((t-TF+.4)/.4)); by=.075*abs(sin(t*5.6))*paso; bx=.05*sin(t*5.6)*paso
    sube=io((t-TF+.35)/.75); cp=Vector((.55+bx,1.75+by+sube*4.5,z)); yaw=kf(t,[(0,-.24),(1.2,.10),(2.6,.02),(3.6,-.09),(4.9,0)]); pit=lerp(.10,.60,sube)
    d=Vector((sin(yaw)*cos(pit),sin(pit),-cos(yaw)*cos(pit))); mira(cam,cp,cp+d*6,rz=.012*sin(t*5.6)*paso+kf(t,[(0,.07),(1.1,0)]),foco=kf(t,[(0,11),(1.75,9),(2.0,4.6*K),(4.7,4.7*K),(5.42,3.75*K),(TT+.12,3.75*K),(6.25,4.3*K),(TS+.12,4.2*K),(TS+.55,6.2*K),(DUR,5.4*K)]))
    rig.scale=(K,K,K); rig.location=cam.location; rig.rotation_euler=cam.rotation_euler
    # cosas: nacen lejos, llegan al frente, después rodean el teléfono
    def cosa(o,a,fr,orb,giro,fin):
        k=spring(t-a,8.5,5.5) if t>a else 0; g=io((t-4.75)/.7); fx,fy,fz=orb
        if t<=a: return P(o,s=0)
        c=kf(t,[(a,fr[0]),(a+.55,fr[1])],out); w=(fx+.05*sin(t*2+a),fy+.09*sin(t*1.7+a),fz)
        nx=t-a; al=lerp(1,1,g); pos=[lerp(c[i],w[i],g) for i in range(3)]; s=min(1.12,k)*lerp(1,.62,g); rz=giro*.12+.10*sin(t*3+a); ry=(1-out(nx/.7))*6*giro+.35*sin(t*2.1+a)
        if fin and t>TS-1.95: u=io((t-TS+1.95)/.5); pos=[lerp(pos[0],0,u),lerp(pos[1],-.9,u)+.8*sin(pi*u),lerp(pos[2],-5.0,u)]; s*=1-u*.98; ry+=u*7
        if t>TF-.45: u=io((t-TF+.45)/.5); pos=[pos[0]*(1+u*1.1),pos[1]+u*1.5*(1 if pos[1]>0 else -1),pos[2]]; s*=1-u*.0
        P(o,*pos,rx=.12*sin(t*2.4+a),ry=ry,rz=rz,s=max(0,s))
    cosa(taza,T[2][0]-.12,((2.6,-1.8,-10),(-.72,.15,-4.5)),(-1.22,.95,-5.0),1,True)
    cosa(lam,T[3][0]-.12,((-3.5,2.5,-10),(.78,.72,-4.6)),(1.32,.05,-5.2),-1,False); cosa(nt,T[4][0]-.10,((0,4,-9),(.12,-1.05,-4.2)),(-1.28,-1.35,-5.3),1,False)
    if t>TS-1.4 and t<TS+.02: taza.hide_render=True; [setattr(c,'hide_render',True) for c in taza.children_recursive]
    for o,a in ray: r=.92+.07*sin(t*9); o.location=(r*sin(a),r*cos(a),0); o.rotation_euler=(0,0,-a); 
    # teléfono: entra girando, se acerca al botón, baja a la hoja, festeja y sale
    k=spring(t-4.72,7,5.5) if t>4.72 else 0; out_=io((t-TF+.4)/.45); w1=math.exp(-max(0,t-TT)*9)*sin(max(0,t-TT)*30)*.05*(t>TT); w2=math.exp(-max(0,t-TS)*7)*sin(max(0,t-TS)*26)*.09*(t>TS)
    x,y,zz=kf(t,[(4.7,(0,-.45,-5.6)),(5.0,(0,-.45,-5.6)),(5.42,(.02,-1.35,-3.75)),(TT+.12,(.02,-1.35,-3.75)),(6.25,(0,.30,-4.35)),(TS-.35,(0,.62,-4.2)),(TS+.12,(0,.62,-4.2)),(TS+.55,(0,-.72,-6.5)),(TF,(0,-.72,-6.6))])
    if t<4.72: P(tf,s=0)
    else: P(tf,x,y-(1-min(k,1.08))*7-out_*8,zz+w1+w2,rx=-.05+(1-k)*.6+w1,ry=kf(t,[(4.72,1.5),(5.35,-.16),(TT+.2,-.08),(7.0,.13),(TS,.03),(TS+.55,-.22),(TF,.12)])+w2,rz=(1-k)*.3+.015*sin(t*2.3),s=1)
    e='hoy'
    for a,n_ in tec:
        if t>=a: e=n_
    pant(e)
    for ob,(bx_,by_),a in ((on1,B1,TT),): pass
    a,(px,py)=(TT,B1) if t<7 else (TS,B2); u=(t-a)/.4; P(on1,px,py,.2,s=(.6+2.6*out(u)) if 0<u<1 else 0)
    ap=lambda a:cl((t-a+.34)/.24)*cl((a+.24-t)/.14); k1,k2=ap(TT),ap(TS); kk=max(k1,k2); (px,py)=B1 if k1>=k2 else B2; a=TT if k1>=k2 else TS; pr_=max(0,1-abs(t-a)/.11); P(ded,px+.5*(1-kk),py-.5*(1-kk),.55-.33*pr_-(.12*kk),s=kk*(1-.18*pr_))
    kf1=cl((t-5.05)/.2)*cl((TT+.05-t)/.12); P(fl,B1[0],B1[1]-.18-.13*abs(sin((t-5.05)*7)),.36,ry=.5*sin(t*5),s=.55*back(kf1) if kf1>0 else 0)
    k=t-TS-.12; ks=spring(k,10,6)*(1-out_) if k>0 else 0; P(tic,1.12,1.25,-5.7,rz=(1-cl(k/.35))*3+.08*sin(t*3),s=max(0,ks))
    Zc=t-TS-.05
    if t<TF: volar(conf,t,TS+.08,(0,.3,-4.7),4.2,4.6,1.7)
    else: volar(conf,t,TF+.12,(0,.8,-5),6,3,3)
    k=t-TF; s1=spring(k,8,6) if k>0 else 0; P(ic,0,1.35,-5.6+.04*sin(t*2),ry=(1-out(k/.75))*-5+.14*sin(t*1.3),s=max(0,s1)); s2=spring(k-.12,8,6) if k>.12 else 0; P(L,0,-.12,-5.6,rx=(1-cl(s2,0,1.1))*-1.4,s=max(0,min(1.08,s2)))
    for v,x0,z0,vz in AU: P(v,x0,.68,z0+vz*t,ry=pi/2 if vz<0 else -pi/2)
    for j,(v,x_,y_,z_) in enumerate(nub): v.location=(x_+t*.25,y_,z_)
a,b,mover=0,DUR,m; fa,fb=0,math.ceil(DUR*FPS)
exec(src[src.index("if sys.argv[4:5]==['-s']"):].replace("sys.argv[4:5]","sys.argv[3:4]").replace("sys.argv[5:]","sys.argv[4:]").replace("(int(sys.argv[4]),int(sys.argv[5])) if len(sys.argv)>5","(int(sys.argv[3]),int(sys.argv[4])) if len(sys.argv)>4"))
