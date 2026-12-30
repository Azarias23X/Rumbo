# Toma única en bucle: tomar.py ancho muestras [segundos sueltos | -a cuadro cuadro]
from base import *
R=math.radians; B=11/24; T=26*B; T0=24*B; TX=D+'/tex/'; W,SPP=int(sys.argv[1]),int(sys.argv[2]); args=sys.argv[3:]; random.seed(7); PIE=(R(90),0,0)
b=lambda n:n*B
sc=escena(W,SPP)
mundo('#fff0ea','#9a6bff',.72); s=luz((-3,-3.4,7),0); s.data.type='SUN'; s.data.energy=2.7; s.data.angle=.08; s.data.color=srgb('#fff0dc'); luz((4,-4,3),130,4,'#ff9ad0'); luz((-4,4,4),150,4,'#ffb057')
cil(400,.1,mat('#6f3df5',.32,0,.5),.01,loc=(0,0,-.17))
# teléfono
tel=vacio(); placa(1.0,2.09,.105,.165,mat('#2a2833',.22,.9,.6),mat('#050507',.08,0,1),bisel=.022,padre=tel); cara(.945,2.035,.135,mat('#000000',.35,0,.25,em=.26,img=TX+'pant.png'),padre=tel,loc=(0,0,.0565)); tel.scale=(2.1,)*3
# tarjeta de la tarea
def tarj(n,p,c):
    o=placa(2.36,.5,.09,.15,mat(c,.3,0,.5),mat(img=f'{TX}{n}.png',ro=.4,coat=.25,em=.28),bisel=.018,padre=p); return o
YC=.473; K=vacio(); K0=vacio(padre=K); K1=vacio(padre=K); tarj('t0',K0,'#ffffff'); tarj('t1',K1,'#22c55e')
aro(.135,.02,mat('#b9b4c8',.3),padre=K0,loc=(-.93,0,.055)); ck=vacio(padre=K1); ck.location=(-.93,0,.07); cil(.165,.06,mat('#22c55e',.2,0,1),.015,padre=ck)
OK=[(-.23,.02),(-.08,-.13),(.25,.2),(.17,.28),(-.08,.03),(-.15,.1)]; prisma([(x*.42,y*.42-.025) for x,y in OK][::-1],.04,mat('#ffffff',.3,0,1),.006,padre=ck,loc=(0,0,.04))
ORO0=mat('#ffc23d',.3,.4,.6)
# mano que toca
dedo=vacio(); mano=vacio(padre=dedo); piel=mat('#ffb27d',.45,0,.4); mano.rotation_euler=(R(-38),0,R(24))
def dd(w,h,x,y,z=0,d=.15,rz=0,mt=None): placa(w,h,d,min(w,h)*.49,mt or piel,bisel=.05,padre=mano,loc=(x,y,z),rot=(0,0,rz))
dd(.17,.62,0,-.29); dd(.56,.5,.17,-.72,-.02,.2); dd(.16,.34,.18,-.47,.03,.17); dd(.16,.32,.33,-.5,.03,.17); dd(.15,.28,.46,-.55,.02,.16); dd(.16,.42,-.13,-.66,.03,.16,R(32)); placa(.6,.42,.3,.09,mat('#1f7a43',.5,0,.3),bisel=.04,padre=mano,loc=(.17,-1.12,-.02)); placa(.64,.1,.33,.04,ORO0,bisel=.02,padre=mano,loc=(.17,-.95,-.02)); onda=[aro(1,.05,mat('#22c55e' if i else '#ffffff',.3,em=1.2)) for i in range(3)]
# barra de experiencia
BA=vacio(); placa(2.3,.46,.12,.23,mat('#2a1050',.25,0,1),bisel=.03,padre=BA); placa(1.98,.2,.06,.1,mat('#0f0626',.4),bisel=.01,padre=BA,loc=(0,0,.05)); fi=placa(1,.17,.08,.085,grad('#ffb02e','#ff2f80',.18,1,.55,'X',-.5,.5),bisel=.01,padre=BA,loc=(0,0,.08))
def estrella(r,d,m,**k): return prisma([((r if i%2==0 else r*.52)*math.sin(i*math.pi/5),(r if i%2==0 else r*.52)*math.cos(i*math.pi/5)) for i in range(10)][::-1],d,m,.01,**k)
ORO=mat('#ffc23d',.22,.55,.6,em=.25); G=[(estrella(random.uniform(.07,.13),.05,ORO),random.uniform(-.9,.9),random.uniform(0,.5),random.uniform(.5,1.5),random.uniform(-3,3)) for i in range(20)]
xp=letras('+30 XP',.74,grad('#ff6a00','#e6106a',.25,.8,.25,'X',-1.1,1.1),.2)
CO=[mat(c,.25,0,1) for c in ('#ffc23d','#ff2f80','#7c4dff','#ff7a2f','#22c55e','#ffffff')]
def rafaga(n,s): return [((placa(s,s,s*.25,s*.2,CO[i%6],bisel=.004) if i%2 else esfera(s*.45,CO[i%6])),random.uniform(0,math.tau),random.uniform(.5,1.7),random.uniform(1,2.6),random.uniform(-4,4)) for i in range(n)]
C1=rafaga(34,.09); C2=rafaga(44,.075); C3=rafaga(14,.06)
# isla y camino
E_=.0092; v=vacio(); isla=glb('isla0',v); al=glb('aldo',v); al.rotation_euler=(0,0,0); go=glb('golem',v)
P=[(-83,-84,0),(-62,-42,0),(-33,-10,9),(8,4,0),(48,19,0),(75,48,0),(58,88,0),(28,121,0)]; ANG=[math.atan2(P[min(i+1,7)][1]-P[max(0,min(i,6))][1],P[min(i+1,7)][0]-P[max(0,min(i,6))][0]) for i in range(8)]
gr=mat('#fff3df',.4,0,.5); na=grad('#ff8a2f','#ff2f80',.22,1,.35,'X',-11,11); bl=mat('#ffffff',.3,em=.3); ND=[]
for i,(x,y,z) in enumerate(P):
    g=vacio((x,y,z),v); A=cil(11,5,gr,1,padre=g,loc=(0,0,2.5)); Q=cil(12,6,na,1,padre=g,loc=(0,0,3)); S_=estrella(6,2,bl,padre=g,loc=(0,0,6.3)); ND.append((g,A,Q,S_))
ban=vacio((52,133,0),v); cil(1.4,74,mat('#fff3df',.35,0,.5),.3,padre=ban,loc=(0,0,37)); esfera(3.4,ORO,padre=ban,loc=(0,0,75)); pa=vacio((0,0,60),ban); prisma([(0,11),(40,11),(31,0),(40,-11),(0,-11)],1.6,grad('#ff7a2f','#ff2f80',.4,.3,.2,'X',0,40),.3,padre=pa,rot=PIE); letras('5',17,bl,1.4,padre=pa,loc=(15,-1.3,0),rot=PIE)
def nube(x,y,z,s):
    g=vacio((x,y,z)); w=mat('#ffffff',.9)
    for a,c,r in ((0,0,.5),(.5,-.05,.36),(-.5,-.05,.38),(.2,.2,.38),(-.22,.17,.33)): esfera(r,w,padre=g,loc=(a,0,c))
    g.scale=(s,s*.8,s*.75); return g
NB=[(nube(x,y,z,e),x,z) for x,y,z,e in ((-1.75,1.0,1.5,.45),(1.9,1.7,1.9,.5),(-1.3,2.5,2.4,.4),(1.75,-.9,1.0,.28))]
cam=camara(50,4.5)
def ver(o,si):
    for q in ([o] if o.type=='MESH' or o.type=='FONT' else [])+list(o.children_recursive): q.hide_render=not si
def pos(t):
    """Aldo: un salto por pulso, de 8 a 15"""
    u=t/B-8; n=int(cl(math.floor(u),0,7)); f=cl(u-n) if u>0 else 0
    if n>=7: return Vector(P[7]),7,0,u-7
    k=io((f-.16)/.84); a,c=Vector(P[n]),Vector(P[n+1]); p=a.lerp(c,k); p.z+=math.sin(math.pi*cl((f-.16)/.84))*(46 if n==4 else 26); return p,n,k,f
def raf(L,t,c,g,esc=1,pl=1.0):
    for o,th,r,h,q in L:
        o.hide_render=not 0<=t<1.5; e=expo(cl(t)/.8); z=c[2]+(h*e*.75-t*t*g)*esc
        o.location=(c[0]+math.cos(th)*r*e*esc,c[1]+math.sin(th)*r*e*esc*pl,z); o.rotation_euler=(q*3+t*6,q*2+t*5,q); k=max(.001,1-cl((t-1.0)/.5)); o.scale=(k,)*3
def ang(a,c,k): d=(c-a+math.pi)%math.tau-math.pi; return a+d*k
CH=[(0,(0,-2.2,6.75),(0,.74,0)),(b(2),(0,-2.0,6.4),(0,.74,.1)),(b(4.6),(0,-2.5,6.6),(0,.78,.1))]
def m(t):
    w=t if t<T/2 else t-T                          # tiempo alrededor del empalme
    # --- tarjeta y toque
    hecho=b(2)<=w<b(8); ver(K0,not hecho and (w<b(2))); ver(K1,hecho and w<b(6.3)); z=w-b(2)
    baja=.05*math.sin(math.pi*cl((w-b(1.75))/b(.5))); sal=out((w-b(4.6))/b(1.2)); ap=back((w+b(3.7))/b(1.2),1.6)
    e=max(.001,ap*(1-sal)*(1+(.10*math.exp(-z*7)*math.cos(z*20) if z>0 else 0))); lat=(w+b(1.2))/b(.9); e*=1+(.05*math.sin(math.pi*lat) if 0<lat<1 else 0); K.scale=(e,)*3; K.location=(0,YC-.0+sal*.6,.22-baja+sal*.9+math.sin(w*math.tau/T0*4)*.012); K.rotation_euler=(0,0,sal*.5)
    q=max(.001,back(z/b(.8),3)); ck.scale=(q,)*3; ck.rotation_euler=(0,0,(1-q)*1.2)
    dz=kf(w,[(0,1.5),(b(1.2),.6),(b(2),.12),(b(3.2),1.5)]); dx=kf(w,[(0,2.1),(b(1.35),.08),(b(1.7),0),(b(2.2),0),(b(3.2),-.9)]); dy=kf(w,[(0,-3.4),(b(1.35),-.18),(b(1.7),0),(b(2.2),0),(b(3.2),-1.6)])
    dedo.location=(-.9+dx,YC-.03+dy,.33+dz); dedo.rotation_euler=(0,0,0); ver(dedo,0<w<b(3.2)); s_=1-.2*math.sin(math.pi*cl((w-b(1.8))/b(.5))); dedo.scale=(s_,)*3
    for i,o in enumerate(onda): k=out((z-i*.09)/.7); o.hide_render=not 0<z-i*.09<.7; o.location=(-.93,YC,.3+i*.03); o.scale=(.12+k*(.42+i*.16),)*2+(max(.001,1-k),)
    raf(C1,z,(-.93,YC,.35),1.2)
    # --- experiencia
    pb=back((w-b(2.5))/b(.9),1.5)*(1-out((w-b(6))/b(1))); ver(BA,b(2.5)<w<b(7)); lleno=kf(w,[(b(3.2),.62),(b(5.3),1.0)]); gol=w-b(5.3)
    BA.scale=(max(.001,pb*(1+(.09*math.exp(-gol*7)*math.cos(gol*20) if gol>0 else 0))),)*3; BA.location=(0,1.36,.42); BA.rotation_euler=(.12,0,0); fi.scale=(1.94*lleno,1,1); fi.location=(-.97+.97*lleno,0,.08)
    for i,(o,x,d,h,r) in enumerate(G):
        k=cl((z-.12-d*.9)/.75); o.hide_render=not 0<k<1; kk=io(k); o.location=(lerp(-.93+x*.5,-.6+lleno*1.3+x*.2,kk),lerp(YC,1.36,kk)-math.sin(math.pi*k)*.5,.4+math.sin(math.pi*k)*h); o.rotation_euler=(r+k*4,r+k*5,k*6); o.scale=(math.sin(math.pi*cl(k*.9+.1))**.5,)*3
    k=back((z-.08)/.42,1.9); f=out((w-b(5))/b(.9)); xp.hide_render=not(z>.08 and f<1); xp.location=(.05,-.3+.12*out(z/1.2)-f*.6,.75+f*.8); xp.scale=(max(.001,k*(1-f)),)*3; xp.rotation_euler=(.1,0,.08+(1-k)*-.6)
    # --- isla
    on=b(5.4)<t<b(23); k=back((t-b(5.4))/b(1.9),1.15)*(1-io((t-b(20.9))/b(1.7))); ver(v,on and k>.002); e=max(.001,k); v.location=(0,0,.08+.42*out((t-b(5.4))/b(2.4))*(1-io((t-b(21))/b(1.6)))); v.scale=(E_*e,E_*e,E_*max(.001,back((t-b(5.9))/b(1.9),1.4)*(1-io((t-b(20.8))/b(1.5))))); v.rotation_euler=(0,0,(1-out((t-b(5.4))/b(2.6)))*-2.2+io((t-b(20.6))/b(2.2))*1.4)
    p,n,kk,f=pos(t); fin=t-b(15); ap=back((t-b(7))/b(.8),2)
    sq=math.sin(math.pi*cl(f/.16))*.16 if n<7 and t>b(8) else 0
    if n<7 and .16<f: sq=-.1*math.sin(math.pi*cl((f-.16)/.84))
    alto=6
    if fin>0:                                       # festejo: giro en el aire y saltitos
        j=(fin/B); h=math.sin(math.pi*cl(j))*44 if j<1 else abs(math.sin(math.pi*(j-1)))*16; alto+=h; sq=-.08*(h/44) if j<1 else 0
    al.location=(p.x,p.y,p.z+alto); al.scale=(1.12*ap*(1+sq*.7),)*2+(max(.001,1.12*ap*(1-sq)),); a0=ANG[n]; a1=ANG[min(n+1,6)]; d=ang(a0,a1,kk) if n<7 else a0
    frente=io((t-b(14.5))/b(1.2)); al.rotation_euler=(0,0,ang(d,R(-95),frente)+R(90)+(math.tau*io(cl(fin/B)) if fin>0 else 0)+(math.tau*kk if n==4 else 0))
    for i,(g,A,Q,S_) in enumerate(ND):
        za=t-b(8+i); s2=1+(.22*math.exp(-za*7)*math.cos(za*20) if za>=0 else 0); g.scale=(s2,s2,1)
        if on: A.hide_render=za>=0; Q.hide_render=S_.hide_render=za<0
    zg=t-b(13); gx,gy,_=P[5]; gk=cl(zg/.14); vu=cl((zg-.12)/.6); go.location=(gx+vu*95,gy-vu*30,5+math.sin(math.pi*vu)*55-vu*40+abs(math.sin(t*math.pi/B))*3*(zg<0)); go.scale=(1.05*(1+.5*gk*(1-vu)),)*2+(1.05*lerp(1,.35,gk)*max(.02,1-vu),); go.rotation_euler=(vu*5,vu*7,R(200)+vu*4)
    if vu>=1: ver(go,False)
    pa.rotation_euler=(0,0,math.sin(t*5)*.16-.1); kb=back((t-b(14.6))/b(.9),1.6); ban.scale=(max(.001,kb),)*3; 
    if t<b(14.6): ver(ban,False)
    M=lambda q,h=0:v.location+Vector((q[0]*E_,q[1]*E_,(q[2]+h)*E_))
    raf(C3,zg,M(P[5],20),1.2,.45); raf(C2,t-b(16),M(P[7],70),.9,.85)
    for i,(o,x,z_) in enumerate(NB): q=out((t-b(6.4)-i*.12)/b(2))*(1-io((t-b(20.6))/b(1.4))); ver(o,q>.01); o.location.x=(x+(1-q)*2.5*(1 if x>0 else -1))+math.sin(t*.8+i)*.08; 
    # --- cámara: arriba → brota la isla → sigue a Aldo → se abre → vuelve arriba
    a=M(p,0); a.z=v.location.z; s1=a.lerp(M((0,20,0)),.18)
    seg=(Vector((s1.x*.8-.25+.30*io((t-b(8))/b(8)),s1.y-3.15,s1.z+1.95)),Vector((s1.x*.92,s1.y+.18,s1.z+.42)))
    fe=(Vector((.62,-1.0,1.95)),Vector((.26,1.05,.86))) # festejo
    ab=(Vector((-.45+(t-b(18))*.16,-7.4,4.15)),Vector((0,.35,1.12)))
    ar=(Vector(CH[0][1]),Vector(CH[0][2]))
    c0=tuple(kf(t,[(x[0],x[1]) for x in CH])),tuple(kf(t,[(x[0],x[2]) for x in CH])); br=(Vector((0,-5.6,4.4)),Vector((0,.15,.55)))
    mez=lambda A,C,k:(A[0].lerp(C[0],k),A[1].lerp(C[1],k))
    c=(Vector(c0[0]),Vector(c0[1])); c=mez(c,br,io((t-b(4.7))/b(1.9))); c=mez(c,seg,io((t-b(6.4))/b(2.4))); c=mez(c,fe,io((t-b(14.4))/b(1.8))); c=mez(c,ab,io((t-b(17))/b(1.7))); c=mez(c,ar,io((t-b(20.6))/b(2.9)))
    te=t-b(13); tm=.03*math.exp(-te*9)*math.sin(te*70) if te>0 else 0; mira(cam,c[0]+Vector((0,0,tm)),c[1],foco=(c[0]-c[1]).length-.1)
n=26*11; f0=D+'/r'
if args and args[0]=='-a': i0,i1=int(args[1]),int(args[2]); sueltos=range(i0,i1); pre='f'
else: sueltos=[round(float(a)*24) for a in args]; pre='p'
v_=(lambda:0); vis={}
for i in range(-1,n+2):
    m((i/24)%T if i>=0 else T-1/24)
    for o in bpy.data.objects: vis.setdefault(o,[]).append((tuple(o.location),tuple(o.rotation_euler),tuple(o.scale),o.hide_render))
    vis.setdefault('foco',[]).append(cam.data.dof.focus_distance)
for o,L in vis.items():
    if o=='foco':
        for i,x in enumerate(L): cam.data.dof.focus_distance=x; cam.data.dof.keyframe_insert('focus_distance',frame=i)
        continue
    for j,p in enumerate(('location','rotation_euler','scale','hide_render')):
        if any(x[j]!=L[0][j] for x in L):
            for i,x in enumerate(L): setattr(o,p,x[j]); o.keyframe_insert(p,frame=i)
for i in sueltos:
    f=f'{f0}/{pre}{i:04d}.jpg'
    if pre=='f' and os.path.exists(f): continue
    sc.frame_set(i+1); q=time.time(); sc.render.filepath=f; bpy.ops.render.render(write_still=True); print('T',i,round(time.time()-q,1),flush=True)
print('FIN')
