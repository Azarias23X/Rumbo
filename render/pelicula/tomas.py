# Uso: tomas.py toma ancho muestras [segundos sueltos]
from base import *
R=math.radians; TX=D+'/tex/'
quien,W,SPP=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]); sueltos=sys.argv[4:]
random.seed(5)
PIE=(R(90),0,0)
def aguja(padre,s=1):
    g=vacio(padre=padre); g.scale=(s,s,s); k=.95; an=.35
    for P,c in (([(0,k),(0,0),(an,0)],'#ffffff'),([(0,k),(-an,0),(0,0)],'#ffd9c6'),([(0,-k),(0,0),(-an,0)],'#8a1650'),([(0,-k),(an,0),(0,0)],'#b03070')):
        P=P if sum((x2-x1)*(y2+y1) for (x1,y1),(x2,y2) in zip(P,P[1:]+P[:1]))<0 else P[::-1]
        prisma(P,.1,mat(c,.25,0,1),.012,padre=g)
    cil(.14,.2,mat('#ffffff',.2,0,1),padre=g,loc=(0,0,.03)); cil(.055,.24,mat('#ff2f80',.2),padre=g,loc=(0,0,.03)); return g
def icono(padre=None):
    g=vacio(padre=padre); placa(2.6,2.6,.42,.6,grad(['#ff8a3d','#ff5a52','#d92d8a'],None,.22,1,eje='XY',a=-1.7,b=1.7),bisel=.07,padre=g)
    aro(.84,.055,mat('#ffc2b0',.25,0,1),padre=g,loc=(0,0,.22)); a=aguja(g); a.location=(0,0,.33); return g,a
def brujula(padre=None):
    g=vacio(padre=padre); cil(1.45,.34,mat('#17132b',.18,.3,1),.06,n=128,padre=g); aro(1.42,.085,grad(['#ffb057','#ff3d7f','#8b4cf6'],None,.18,1,eje='XY',a=-2,b=2,me=.7),padre=g,loc=(0,0,.16))
    for i in range(48):
        t=i/48*math.tau; gr=i%12==0; placa(.035 if gr else .016,.2 if gr else .1,.03,.007,mat('#ffb057' if gr else '#8d86b8',.3,em=1.5 if gr else .2),bisel=0,padre=g,loc=(1.17*math.sin(t),1.17*math.cos(t),.18),rot=(0,0,-t))
    a=aguja(g,.98); a.location=(0,0,.3); return g,a
def tarjeta(n,w=1.5,h=None,padre=None,em=.12,r=.1):
    i=bpy.data.images.load(f'{TX}{n}.png',check_existing=True); h=h or w*i.size[1]/i.size[0]
    return placa(w,h,.05,r,mat('#ffffff',.3,0,.5),mat(img=f'{TX}{n}.png',ro=.35,coat=.4,em=em),bisel=.012,padre=padre)
def telefono(p,padre=None):
    g=vacio(padre=padre); placa(1.0,2.09,.105,.165,mat('#2a2833',.22,.9,.6),mat('#050507',.08,0,1),bisel=.022,padre=g); cara(.945,2.035,.135,mat('#000000',.12,0,.4,em=.85,img=f'{TX}{p}.png'),padre=g,loc=(0,0,.0565))
    for y,h in ((.45,.22),(.15,.16)): placa(.02,h,.045,.009,mat('#3a3845',.25,.9),bisel=.004,padre=g,loc=(.503,y,0))
    return g
def moneda(padre=None):
    o=cil(.4,.105,MON,.022,n=48,padre=padre); aro(.31,.018,MON,padre=o,loc=(0,0,.053)); return o
def girar(o,x=0,y=0,z=0): o.rotation_euler=(x,y,z)

def t_caos(sc,colapso):
    mundo('#241a4d','#07060f',.55); luz((4,-3,4),420,2.5,'#ff8a4d'); luz((-4,-2,2),380,3,'#7c4dff'); luz((0,-7,5),260,4,'#ffffff'); luz((0,4,3),500,3,'#ff2f80')
    g,a=brujula(); g.rotation_euler=PIE; C=[]
    cosas=['n1','n2','n3','n4','n5','n6','n7','n8']*2+['cara_cal']*2+['m']*9
    for i,n in enumerate(cosas):
        o=moneda() if n=='m' else tarjeta(n,1.0 if n=='cara_cal' else 1.75,r=.09 if n=='cara_cal' else .12)
        C.append((o,i/len(cosas)*math.tau*3+random.random(),random.uniform(1.9,3.6),random.uniform(-3.4,3.4),random.uniform(-.5,.5),random.uniform(-.7,.7),random.uniform(.6,1.2),n=='m'))
    c=camara(50,1.1 if not colapso else 2.4)
    def m(t):
        if not colapso:
            a.rotation_euler=(0,0,math.sin(t*2.1)*2.4+math.sin(t*5.3)*1.1+math.sin(t*9.7+1)*.35)
            k=io(t/4.6); p=kf(t,[(0,(1.2,-2.0,-1.35)),(4.8,(.1,-9.3,.5))]); mira(c,p,(lerp(.1,0,k),0,lerp(.35,0,k)),lerp(.5,0,k),foco=(Vector(p)-Vector((0,-.3,.1))).length)
            v=t*.5; col=0
        else:
            v=2.4+t*.5+2.6*(t/3.6)**3; col=io((t-2.4)/1.6)
            z=a_z(t); a.rotation_euler=(0,0,z); mira(c,(0,-9.3+col*2.6,1.3-col*1.3),(0,0,.95*(1-col)),math.sin(t*1.3)*.05,foco=8.8-col*2.6)
        for o,f,r,h,y,g_,s,mo in C:
            th=f+v*s; q=1-col; o.location=(math.cos(th)*r*q,(math.sin(th)*r*.9*q+(-.2 if col else 0)),(h+math.sin(t*1.1+f)*.25)*q); e=.001+q**.7
            o.scale=(e,e,e); o.rotation_euler=(R(90)+g_*.6+math.sin(t+f)*.2+(t*2*s if mo else 0),math.sin(t*.8+f)*.35+(t*1.4 if mo else 0),g_*.5+col*4)
    def a_z(t):
        w=math.sin(t*2.3)*2.2+math.sin(t*6.1)*1.0+t*t*1.3
        return lerp(w,math.tau*2+0,back((t-3.5)/.75,1.2)) if t>3.5 else w
    return m
def s1(sc): return t_caos(sc,0)
def s3(sc): return t_caos(sc,1)

def s4(sc):
    mundo('#ff9a4d','#7a2bf0',1.0); luz((-4,-6,6),700,4); luz((5,-4,-2),350,4,'#ff9ad0'); luz((0,5,4),600,4,'#ffe0b0')
    g,a=icono(); g.rotation_euler=PIE; an=[aro(1,.03,mat('#ffffff',.3,em=1.2),rot=PIE) for _ in range(3)]; P=[]
    ms=[mat(c,.25,0,1) for c in ('#ffffff','#ffc23d','#ff2f80','#7c4dff','#ff7a2f')]
    for i in range(70):
        k=i%5; r=random.uniform(.05,.16); o=esfera(r,ms[k]) if i%3==0 else moneda() if i%3==1 else placa(r*3,r*3,r*.8,r*.7,ms[k])
        if i%3==1: o.scale=(.55,)*3
        th=random.random()*math.tau; P.append((o,Vector((math.cos(th)*random.uniform(1.4,3.0),random.uniform(-3.5,2.5),math.sin(th)*random.uniform(2.0,4.6))),random.uniform(-3,3),random.uniform(-3,3),o.scale[0]))
    c=camara(50,2.8)
    def m(t):
        s=max(.001,back(t/.42,2.4)); g.scale=(s,)*3; g.location=(0,0,.95+math.sin(t*1.6)*.06); g.rotation_euler=(R(90)+math.sin(t*1.1)*.1,0,(1-out(t/.8))*-4.5+math.sin(t*.9)*.22)
        a.rotation_euler=(0,0,-R(45)+(1-out((t-.1)/1.3))*14+math.sin(t*3)*.05*max(0,1-t/4))
        for i,o in enumerate(an): k=out((t-i*.12)/1.1); o.location=(0,.4,.95); o.scale=(.3+k*(5+i*1.3),)*2+(max(.001,(1-k))*2,); o.hide_render=k>=1 or t<i*.12
        for o,p,x,y,e in P: k=expo(t/1.5); o.location=p*k*(1+t*.05)+Vector((0,0,.95-t*.12)); o.rotation_euler=(x*(1+k*2+t*.4),y*(1+k*2+t*.3),x+y); o.scale=(e*min(1,t*8+.01),)*3
        mira(c,(0,-10.5+out(t/.5)*.9-t*.16,.2),(0,0,.1),foco=9.6)
    return m

def s5(sc):
    mundo('#ffd9b8','#b79bff',.95); luz((-4,-5,6),620,4); luz((5,-3,1),260,4,'#ffb58a'); luz((0,4,4),400,4,'#c7b0ff')
    g=telefono('s_hoy'); g.scale=(1.9,)*3; f=vacio(); f.rotation_euler=(0,0,0)
    U=[(tarjeta(n,2.15,r=.14,em=.4),p,at) for n,p,at in (('u1',(-.55,-1.25,1.35),1.2),('u2',(.62,-1.0,.45),1.8),('u3',(-.6,-1.45,-.5),2.4),('u4',(.5,-1.2,-1.45),3.0))]
    bo=[(esfera(r,grad(c1,c2,.15,1,eje='Z',a=-r,b=r),loc=p),p) for r,c1,c2,p in ((.55,'#ff2f80','#ff9a4d',(-1.9,2.4,2.6)),(.8,'#7c4dff','#ff8ac8',(2.1,3,-2.4)),(.28,'#ff7a2f','#ffc23d',(1.75,.6,2.7)),(.35,'#7c4dff','#b9a2ff',(-1.75,.3,-2.6)))]
    c=camara(50,2.2)
    def m(t):
        k=expo(t/1.3); g.location=(0,0,-.2+(1-k)*-5+math.sin(t*1.3)*.05); g.rotation_euler=(R(90)+(1-k)*.5-.05,0,0); f.rotation_euler=(0,0,0)
        z=(1-k)*-8+lerp(-.42,.32,io(t/4.8)); g.rotation_euler=(R(90)-.06,0,z)
        for o,p,at in U:
            q=back((t-at)/.55,1.5); s=max(.001,min(1,(t-at)/.12+.001)) if t<at+.12 else 1; o.hide_render=t<at; o.location=(p[0]*q,lerp(-.1,p[1],q)+math.sin(t*1.4+p[2])*.05,-.2+p[2]*lerp(.8,1,q)+math.sin(t*1.7+p[0]*3)*.04); o.scale=(lerp(.7,1,q)*s,)*3; o.rotation_euler=(R(90),0,z*.5+(1-q)*.6)
        for i,(o,p) in enumerate(bo): o.location=(p[0]+math.sin(t*.7+i)*.15,p[1],p[2]+math.cos(t*.9+i*2)*.25)
        mira(c,(math.sin(t*.35)*.8,-10.4+t*.12,.5),(0,0,.4),foco=9.3)
    return m

def s6(sc):
    mundo('#ffe0b0','#ff6f9f',1.0); luz((-4,-6,10),700,4,'#fff0dc',(0,0,3)); luz((5,-4,2),300,4,'#ff9ad0',(0,0,2)); luz((0,5,8),500,4,'#b9a2ff',(0,0,3))
    a=glb('aldo',s=.0165); N=14; P=[]; bl=mat('#ffffff',.35,0,.6); na=grad('#ff7a2f','#ff2f80',.25,1,eje='X',a=-.7,b=.7); wt=mat('#ffffff',.3,0,1); gr=mat('#c9c2d6',.4)
    ang=lambda i:R(-90)+i*R(30); alt=lambda i:i*.5; RD=1.75
    pos=lambda i:Vector((RD*math.cos(ang(i)),RD*math.sin(ang(i)),alt(i)))
    cil(.55,20,mat('#ffffff',.3,0,.6),.02,loc=(0,0,3))
    ok=[(-.23,.02),(-.08,-.13),(.25,.2),(.17,.28),(-.08,.03),(-.15,.1)]
    for i in range(-3,N):
        g=vacio(pos(i)); g.rotation_euler=(0,0,ang(i)+R(90)); A=vacio(padre=g); B=vacio(padre=g)
        for q,ma,tx in ((A,bl,gr),(B,na,wt)):
            placa(1.15,1.05,.3,.2,ma,bisel=.05,padre=q,loc=(0,0,-.15)); letras(f'{i+8}',.24,tx,.03,padre=q,loc=(0,-.535,-.15),rot=PIE)
        prisma(ok[::-1],.05,wt,.01,padre=B,loc=(0,.0,.03)); P.append((i,g,A,B))
    c=camara(50,2.6); BT=.6
    def m(t):
        u=t/BT; n=math.floor(u); f=u-n; k=io((f-.25)/.75); v=n+k; q=pos(v); y=math.sin(math.pi*cl((f-.25)/.75))*.75; ap=math.sin(math.pi*cl(f/.25))*.14 if f<.25 else -.08*math.sin(math.pi*cl((f-.25)/.75))
        a.location=(q.x,q.y,alt(n)+(alt(n+1)-alt(n))*k+y+.02); a.scale=(.0165*(1+ap*.7),.0165*(1+ap*.7),.0165*(1-ap)); a.rotation_euler=(0,0,ang(v)+R(90)+R(8)+(math.tau*k if n==5 else 0))
        for i,g,A,B in P:
            on=t>=i*BT-.001; A.hide_render=on; 
            for o in A.children: o.hide_render=on
            for o in B.children: o.hide_render=not on
            z=t-i*BT; s=1+(.16*math.exp(-z*7)*math.cos(z*22) if on else 0); g.scale=(s,s,1); g.location=pos(i)+Vector((0,0,-.16*math.exp(-z*8)*math.sin(z*20+.6) if on else 0))
        w=t/BT*.97; h=alt(w); th=ang(w)-R(12); mira(c,(8.6*math.cos(th),8.6*math.sin(th),h+2.3),(.35*math.cos(th),.35*math.sin(th),h+.55),foco=6.9)
    return m

def s7(sc):
    mundo('#8a5cff','#24105e',.9); luz((-4,-6,8),900,4,'#fff2d8',(0,0,1)); luz((5,-3,3),500,3,'#ff4d94',(0,0,1)); luz((0,6,6),700,4,'#ffb057',(0,0,1))
    cil(3.1,.5,grad('#7c4dff','#4a22c8',.2,1,eje='X',a=-3,b=3),.1,n=128,loc=(0,0,-.25)); cil(40,.1,mat('#3a1c96',.3,0,.5),.01,loc=(0,0,-.75)); M=[]
    for j,(n,q,x) in enumerate((('Casa',9,-1.65),('Comida',6,-.55),('Salidas',4,.55),('Ahorro',15,1.65))):
        letras(n,.3,mat('#ffffff',.5,em=.9),.03,loc=(x,-1.35,.17),rot=(R(80),0,0))
        cil(.5,.06,mat('#ffffff',.25,0,1),.02,loc=(x,0,.03))
        for i in range(q):
            o=moneda(); at=.12+j*.18+i*(3.4/15 if j==3 else 2.2/q); M.append((o,x+random.uniform(-.03,.03),random.uniform(-.03,.03),.115+i*.108,at,random.uniform(-2,2)))
    L=[]
    for i in range(16): o=moneda(); L.append((o,random.uniform(-3.4,3.4),random.uniform(1.5,5),random.uniform(0,6),random.uniform(.5,1.2)))
    c=camara(50,2.4)
    def m(t):
        for o,x,y,z,at,r in M:
            k=(t-at)/.34; q=1-cl(k); o.hide_render=k<0; o.children[0].hide_render=k<0; o.location=(x,y,z+ (1-cl(k)**2)*4.2+(.1*math.exp(-(t-at-.34)*14)*abs(math.sin((t-at-.34)*24)) if k>1 else 0)); o.rotation_euler=(q*r,q*r*.7,r)
        for o,x,y,z,s in L: o.location=(x,y,(z-t*s*1.1)%6.5-.4); o.rotation_euler=(t*2*s+x,t*1.5+z,0)
        th=R(lerp(-108,-78,io(t/4.8))); h=lerp(1.4,2.6,io(t/4.8)); mira(c,(12*math.cos(th),12*math.sin(th),h+.5),(0,0,lerp(.75,1.0,io(t/4.8))),foco=11.2)
    return m

def s8(sc):
    mundo('#ffdcc0','#ab8cff',.95); luz((-4,-6,6),500,4,hacia=(2,0,0)); luz((8,-4,2),350,4,'#ffb58a',(4,0,0)); luz((3,5,5),400,5,'#ff9ad0',(3,0,0))
    X=[0,3.1,6.2]
    for x,n,c0 in zip(X,('Por hacer','En curso','Hecho'),('#7c4dff','#ff7a2f','#12b35a')):
        placa(2.6,5.2,.12,.28,mat('#f3eefc',.35,0,.5,em=.22),bisel=.04,loc=(x,.3,0),rot=PIE); letras(n,.34,mat(c0,.3,0,1),.09,loc=(x,.12,2.15),rot=PIE)
    F=[]
    for n,x,z in (('k3',0,1.05),('k4',0,-.25),('k2',3.1,-.25),('k6',3.1,-1.55),('k1',6.2,-.25)):
        o=tarjeta(n,2.15,r=.14,em=.42); F.append((o,x,z))
    h=vacio(); hs=[tarjeta(n,2.15,r=.14,padre=h,em=.42) for n in ('k5a','k5b','k5')]; ck=vacio(); cil(.42,.16,mat('#22c55e',.2,0,1),.04,padre=ck); prisma([(x*1.0,y*1.0-.06) for x,y in [(-.23,.02),(-.08,-.13),(.25,.2),(.17,.28),(-.08,.03),(-.15,.1)]][::-1],.08,mat('#ffffff',.3,0,1),.012,padre=ck,loc=(0,0,.1))
    ms=[mat(c,.25,0,1) for c in ('#ffc23d','#ff2f80','#7c4dff','#ff7a2f','#22c55e')]; K=[(placa(.13,.13,.03,.03,ms[i%5],bisel=.006),random.uniform(0,math.tau),random.uniform(.8,2.6),random.uniform(-3,3)) for i in range(40)]
    c=camara(50,2.6)
    def m(t):
        for o,x,z in F: o.location=(x,.05+math.sin(t*1.5+x+z)*.03,z); o.rotation_euler=(R(90),0,math.sin(t+z)*.04)
        a,b=(t-1.05)/.85,(t-2.6)/.85; ka,kb=io(a),io(b); x=3.1*ka+3.1*kb; z=-1.55+(1.05+1.55)*ka; y=-.15-1.5*math.sin(math.pi*cl(a))-1.5*math.sin(math.pi*cl(b)); h.location=(x,y,z+.5*math.sin(math.pi*cl(b)))
        h.rotation_euler=(R(90),-.25*math.sin(math.pi*cl(a)),math.tau*(kb)+.35*math.sin(math.pi*cl(a))); s=1+.12*math.sin(math.pi*cl(a))+.12*cl((t-3.5)/.3)*1; h.scale=(s,)*3
        et=0 if a<.5 else 1 if b<.5 else 2
        for j,q in enumerate(hs):
            q.hide_render=j!=et
            for w in q.children: w.hide_render=j!=et
        k=back((t-3.55)/.4,2.6); ck.location=(x+1.05,-.55,z+.6); ck.rotation_euler=(R(90),0,(1-k)*2.5); ck.scale=(max(.001,k),)*3; 
        for o in ck.children: o.hide_render=t<3.55
        for o,th,r,q in K: u=t-3.55; e=expo(u/.9); o.hide_render=u<0; o.location=(x+math.cos(th)*r*e,-1+q*.2,z+math.sin(th)*r*e-u*u*.9); o.rotation_euler=(q*3+u*6,q*2+u*5,q)
        cx=kf(t,[(0,-.25),(.9,0),(2.1,2.9),(2.5,3.1),(3.6,6.0),(4.8,6.35)]); mira(c,(cx-1.4+cx*.32,-10.7+t*.1,1.4),(cx,0,.75),math.sin(t*.8)*.02,foco=9.4)
    return m

def nube(x,y,z,s):
    g=vacio((x,y,z)); w=mat('#ffffff',.9)
    for a,b,r in ((0,0,.5),(.5,-.05,.36),(-.5,-.05,.38),(.2,.2,.38),(-.22,.17,.33)): esfera(r,w,padre=g,loc=(a,0,b))
    g.scale=(s,s*.8,s*.75); return g
def s9(sc):
    mundo('#79c4ff','#ffe2c4',.85); s=luz((-3,-4,7),0,hacia=(0,0,0)); s.data.type='SUN'; s.data.energy=3.2; s.data.angle=.06; s.data.color=srgb('#ffe9c8'); luz((4,-5,2),160,4,'#ffc9e0')
    cil(400,.1,mat('#a9dcff',.25,0,.6),.01,loc=(0,0,-.16)); g=telefono('s_hoy'); g.scale=(2.1,)*3
    v=vacio(); i=glb('isla0',v,.0082); a=glb('aldo',v,.0088); v2=vacio(); i1=glb('isla1',v2,.006); go=glb('golem',v2,.011); go.location=(0,-.2,.05); b=glb('barco',s=.012)
    nb=[(nube(x,y,z,e),x) for x,y,z,e in ((-2.3,1.5,2.6,.8),(2.2,2.5,3.6,1.0),(-1.2,3.5,4.6,.7),(1.9,-1.2,1.5,.42),(-2.0,-.8,1.2,.36))]
    c=camara(50,3.2)
    def m(t):
        d=out(t/.5); g.location=(0,0,(1-d)*3-.02); g.rotation_euler=((1-d)*-.7,0,R(-12)+(1-d)*.8)
        k=back((t-.7)/.95,1.15); e=max(.001,k); v.location=(0,0,.08+.5*out((t-.7)/1.2)); v.scale=(e,e,max(.001,back((t-.85)/1.0,1.5))); v.rotation_euler=(0,0,(1-out((t-.7)/1.6))*-2.4+t*.06)
        for o in v.children_recursive: o.hide_render=t<.7
        u=cl((t-1.7)/3.1); a.location=(lerp(-.55,.35,u),-.95+math.sin(u*3)*.28,.05+abs(math.sin(t*7.85))*.09); a.rotation_euler=(0,0,R(35)); q=max(.001,back((t-1.4)/.45,2)); a.scale=(.0088*q,)*3
        k2=back((t-2.2)/.9,1.2); v2.location=(.75,3.4,.95+(1-k2)*-1.5); v2.scale=(max(.001,k2),)*3; v2.rotation_euler=(0,0,.3+t*.08)
        for o in v2.children_recursive: o.hide_render=t<2.2
        th=-2.2+t*.42; b.location=(2.35*math.cos(th),2.35*math.sin(th),.02+math.sin(t*3)*.03); b.rotation_euler=(math.sin(t*2)*.05,0,th+R(90)); b.hide_render=False
        for o in b.children_recursive: o.hide_render=t<1.2
        for j,(o,x) in enumerate(nb): o.location.x=x+t*.12*(1 if j%2 else -1)
        az=R(lerp(-104,-74,io(t/4.8))); di=kf(t,[(0,7.0),(1.0,7.8),(4.8,8.3)]); hh=kf(t,[(0,6.2),(1.2,5.2),(4.8,4.4)]); mira(c,(di*math.cos(az),di*math.sin(az),hh),(0,0,kf(t,[(0,.1),(4.8,.95)])),foco=(di*di+hh*hh)**.5-.9)
    return m

def s10(sc):
    mundo('#ff9a55','#4a22c0',1.15); luz((-4,-6,7),650,4,'#fff0dc'); luz((5,-3,0),350,4,'#ff6aa8'); luz((0,5,4),500,4,'#ffc070')
    g,a=icono(); g.scale=(.72,)*3; v=vacio(); i=glb('isla0',v,.0070); al=glb('aldo',v,.0090); al.location=(-.25,-1.05,.04)
    nb=[(nube(x,y,z,e),x) for x,y,z,e in ((-1.9,.5,-1.7,.5),(1.9,1.2,-1.2,.6),(-1.2,3,3.3,.6),(1.6,-1.0,-3.0,.5))]
    c=camara(50,3.5)
    def m(t):
        s=.72*max(.001,back(t/.45,2)); g.scale=(s,)*3; g.location=(0,0,2.3+math.sin(t*1.5)*.07); g.rotation_euler=(R(90)+math.sin(t*1.2)*.08,0,(1-out(t/.9))*3.5+math.sin(t*1.0)*.3); a.rotation_euler=(0,0,-R(45)+(1-out(t/1.6))*10)
        k=out(t/.9); v.location=(0,.3,-2.95-(1-k)*2.5+math.sin(t*1.1)*.05); v.rotation_euler=(R(6),0,-.25+t*.06); al.location.z=.04+abs(math.sin(t*5.236))*.12
        for j,(o,x) in enumerate(nb): o.location.x=x+t*.1*(1 if j%2 else -1)
        mira(c,(0,-10.8+t*.1,.9),(0,0,-.1),foco=10.2)
    return m
DUR={'s10':7.2}
sc=escena(W,SPP); MON=mat('#ffc23d',.22,.85,.4); correr(sc,quien,DUR.get(quien,4.8),globals()[quien](sc),sueltos)
