# Uso: tomas.py toma ancho muestras [segundos sueltos]
from base2 import *
quien,WD,SPP=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]); sueltos=sys.argv[4:]
random.seed(4); HOJ=(-3.3,1.75,3.3)
def base(g=None,sombra=True,**k):
    W=cuarto(**k); m=maceta(1); p=Planta(m,9,1.7); p.g0.location=(0,0,.82); W['rama']=rama_sombra(HOJ,30,s=1.1) if sombra else None; return W,m,p
def col(r,a,b):
    for e,c in zip(r.color_ramp.elements,(a,b)): e.color=(*c,1)
def mezc(a,b,k): return tuple(lerp(x,y,k) for x,y in zip(srgb(a),srgb(b)))
def clima(W,luzk=1,gris=0,frio=0):
    """luzk: cuánta luz hay; gris: 0 mañana, 1 lluvia; frio: noche"""
    a=mezc('#f8dcb4','#aab4ba',gris); b=mezc('#a9cfd6','#8796a3',gris); n0,n1=srgb('#3f4a78'),srgb('#27305c')
    col(W['cielo'],tuple(lerp(x,y,frio) for x,y in zip(a,n0)),tuple(lerp(x,y,frio) for x,y in zip(b,n1)))
    W['lsol'].data.energy=7.5*luzk*(1-.96*gris)*(1-.93*frio); W['frente'].data.energy=430*(1-.45*gris)*(1-.62*frio); W['frente'].data.color=mezc('#ffe9cf','#cfdcf2',max(gris,frio)); W['fondo'].data.energy=900*(1-.35*gris)*(1-.72*frio); W['rebote'].data.energy=110*(1-.4*gris); W['noche'].location.z=9*(1-io(frio*1.25))
def dia(W,k):
    """k entero = medianoche; .5 = mediodía"""
    q=k%1; s=math.sin(math.pi*cl((q-.12)/.76)); W['sol'].location=(lerp(-3.6,3.6,q),4.3,1.0+3.2*s); W['lsol'].rotation_euler=(Vector((0,0,.4))-Vector((lerp(-6.5,4.5,q),2.6,2.2+3.4*s))).to_track_quat('-Z','Y').to_euler(); clima(W,.35+.65*s,0,1-min(1,s*1.9))
def nubes(W,t,v=.12):
    for i,n in enumerate(W['nubes']):
        n['x']=n.get('x',n.location.x); n.location.x=n['x']+v*t*(1+.3*i)
def salto(t,P,h=.35,T=.5):
    """avanza a saltitos por los puntos P, uno cada T segundos, con aplaste al caer"""
    i=int(cl(t/T,0,len(P)-1.001)); k=cl(t/T-i); a,b=Vector(P[i]),Vector(P[i+1]); z=math.sin(math.pi*k)*h; sq=1+.16*math.sin(math.pi*k)-.2*max(0,1-abs(k-(0 if t/T<len(P)-1 else 1))*5)*(t/T>.02); return a.lerp(b,k)+Vector((0,0,z)),sq
# --- figuritas
def libro(p=None):
    g=vacio(padre=p); c=barro('#ef6a4c',.6,8,.3); h=barro('#fff3dc',.8,20,.3,ff=.4); placa(.42,.56,.045,.03,c,bisel=.015,padre=g,loc=(0,0,.075)); placa(.42,.56,.045,.03,c,bisel=.015,padre=g,loc=(0,0,-.075)); placa(.38,.52,.115,.01,h,bisel=.006,padre=g,loc=(.012,0,0)); placa(.05,.56,.19,.02,c,bisel=.018,padre=g,loc=(-.2,0,0)); placa(.2,.05,.02,.02,h,bisel=.008,padre=g,loc=(.02,.1,.1)); placa(.13,.04,.02,.018,h,bisel=.008,padre=g,loc=(.02,.0,.1)); return g
def corazon(p=None):
    g=vacio(padre=p); P=[]
    for i in range(64): t=i/64*math.tau; P.append((.0175*16*math.sin(t)**3,.0175*(13*math.cos(t)-5*math.cos(2*t)-2*math.cos(3*t)-math.cos(4*t))))
    prisma(P[::-1],.2,barro('#f2587f',.55,6,.3),.06,padre=g); return g
def plata(p=None):
    g=vacio(padre=p); c=barro('#f6b93b',.5,7,.3); cil(.28,.1,c,.03,padre=g); aro(.225,.022,c,padre=g,loc=(0,0,.05)); letras('$',.34,barro('#d98f1e',.55,8,.2),.05,padre=g,loc=(0,-.01,.06)); return g
def globo(p=None):
    g=vacio(padre=p); c=barro('#8f7be8',.6,6,.3); placa(.6,.42,.15,.17,c,bisel=.05,padre=g,loc=(0,.04,0)); prisma([(-.2,-.12),(-.17,-.33),(.03,-.14)],.13,c,.03,padre=g); w=barro('#fff6ea',.7,9,.2)
    for x in (-.15,0,.15): esfera(.045,w,padre=g,loc=(x,.04,.085))
    return g
def telefono(p,padre=None,s=1):
    g=vacio(padre=padre); g.scale=(s,s,s); placa(1.08,2.2,.17,.2,barro('#3b3350',.5,6,.25),bisel=.05,padre=g); g['p']=1; q=mat('#000000',.35,em=.62,img=f'{TX}{p}.png'); cara(.945,2.035,.13,q,padre=g,loc=(0,0,.0865)); return g,q
def marca(p=None,s=1):
    g=vacio(padre=p); g.scale=(s,s,s); m=grad(['#ff9a4d','#ff5f57','#e2388c'],None,.5,.15,eje='XY',a=-1,b=1); relieve(m,5,.3); placa(1.5,1.5,.3,.38,m,bisel=.09,padre=g); aro(.5,.045,barro('#ffd3c4',.6,8,.25),padre=g,loc=(0,0,.16)); a=vacio(padre=g); a.location=(0,0,.2)
    for P,c in (([(0,.52),(.16,0),(-.16,0)],'#fff6ee'),([(0,-.52),(-.16,0),(.16,0)],'#a3275f')): prisma(P[::-1],.09,barro(c,.6,9,.2),.025,padre=a)
    esfera(.075,barro('#fff6ee',.6),padre=a,loc=(0,0,.06)); a.rotation_euler=(0,0,-.7); return g,a
def aldo(s=.0088,padre=None):
    g=glb('aldo',padre,s)
    for m in {q for o in bpy.data.objects if o.type=='MESH' and any(x is g for x in cadena(o)) for q in o.data.materials if q}:
        try: relieve(m,5,.12,60,.08); m.node_tree.nodes['Principled BSDF'].inputs['Roughness'].default_value=.65
        except Exception: pass
    return g
def cadena(o):
    while o.parent: o=o.parent; yield o
def regadera(p=None):
    g=vacio(padre=p); c=barro('#4fa3a5',.55,4,.3,c2='#3f8d92'); torno([(0,0),(.42,0),(.45,.04),(.42,.6),(.4,.66),(.3,.7),(.28,.68),(0,.66)],c,padre=g)
    t=Tallo(c,g,16); P=[Vector((.38+.95*k,0,.16+.75*k-.1*math.sin(k*3.1))) for k in [i/10 for i in range(11)]]; t.pon(P,[.12-.05*i/10 for i in range(11)]); cil(.15,.1,c,.03,padre=g,loc=(1.38,0,.95),rot=(0,R(52),0))
    a=Tallo(c,g,12); a.pon([Vector((-.36-.34*math.sin(k*math.pi),0,.12+.5*k)) for k in [i/14 for i in range(15)]],[.05]*15); return g
# --- árbol
class Arbol:
    def __init__(s,padre,sem=6):
        q=random.Random(sem); s.g0=vacio(padre=padre); s.m=barro('#9a6a43',.8,7,.6,c2='#7e5233'); s.R=[]; s.H=[]
        me=[hoja_malla(barro(c,.6,6,.3,.2,c2=c2),a,1.45,k) for (c,c2),a,k in zip([('#93c45c','#aed672'),('#7db458','#9cc966'),('#b4d873','#cbe48c')]+[('#f3a6a0','#f7c0b0')],(.40,.42,.36,.42),(.3,.45,.35,.4))]
        def R_(pa,x,az,el,l,r,n,na): s.R.append(dict(pa=pa,x=x,az=az,el=el,l=l,r=r,n=n,na=na,o=Tallo(s.m,s.g0,10),f=q.uniform(0,6))); return len(s.R)-1
        t=R_(None,0,0,90,1.75,.115,0,0)
        for i in range(8):
            x=.42+.58*i/7; az=i*2.4+.5; l=1.15-.35*(i/7)+q.uniform(-.1,.1); b=R_(t,min(x,.99),az,24+44*i/7,l,.055,1,.18+.3*i/7)
            for j in range(3): R_(b,.5+.24*j,az+(-1)**j*q.uniform(.5,.95)*(j<2),20+q.uniform(0,45),.42+q.uniform(-.08,.1),.026,2,.36+.3*i/7+.05*j)
        for k,r in enumerate(s.R):
            if r['n']==0: continue
            for i in range(9 if r['n']==1 else 15): s.H.append([obj(me[3 if q.random()<.13 else q.randrange(3)],None,padre=s.g0),k,q.uniform(.45,1),q.uniform(0,6.28),q.uniform(-30,60),q.uniform(.26,.42),r['na']+.1+q.uniform(0,.2),q.uniform(0,6)])
    def pon(s,g,v=0):
        for r in s.R:
            k=out((g-r['na'])/(.5 if r['n']==0 else .3)); L=r['l']*k; pa=s.R[r['pa']] if r['pa'] is not None else None; r['k']=k
            if pa: P0=s.en(pa,r['x']); 
            else: P0=Vector((0,0,-.05))
            e=R(r['el']); d=Vector((math.cos(r['az'])*math.cos(e),.62*math.sin(r['az'])*math.cos(e),math.sin(e))); N=16 if r['n']==0 else 8; P=[]
            for j in range(N):
                x=j/(N-1); w=.07 if r['n']==0 else .05; P.append(P0+d*L*x+Vector((w*math.sin(x*4.2+r['f']),w*.6*math.cos(x*3.6+r['f'])-w*.6*math.cos(r['f']),(.16*x*x*L if r['n'] else 0)))*min(1,L*1.5)*(x>0)+Vector((v*.05*(P0.z+x),0,0)))
            r['P']=P; k2=(cl(g/1.1)*.84+.16) if r['n']==0 else cl((g-r['na'])/.8)*.55+.45
            r['o'].o.hide_render=k<.02
            if k>=.02: r['o'].pon(P,[max(.006,r['r']*k2*(1.5-1.0*j/(N-1) if r['n']==0 else 1.15-.75*j/(N-1))) for j in range(N)])
        for o,k,x,az,el,ta,na,f in s.H:
            b=back((g-na)/.16,1.6) if g>na else 0; o.hide_render=b<=.01
            if b>.01: o.location=s.en(s.R[k],x); e=ta*b; o.scale=(e,e,e); o.rotation_euler=(R(el)+.06*math.sin(v*4+f),.12*math.sin(f),az+.05*math.sin(v*3+f))
    def en(s,r,x): P=r['P']; i=x*(len(P)-1); a=int(min(i,len(P)-2)); return P[a].lerp(P[a+1],i-a)

def s1(sc):   # tierra; algo se mueve; asoma
    W,m,p=base(); c=camara(60,1.0); me=terron(barro('#5a3724',.95,10,.4,hue=.0001)); T=[(obj(me[i%4],None,padre=m),U(0,6.28),U(.02,.13),U(.022,.045)) for i in range(26)]
    def mv(t):
        k=io(t/6); mira(c,(lerp(-.45,.25,k),lerp(-1.75,-2.7,k),lerp(1.95,1.62,k)),(0,0,lerp(.84,1.03,k)),0,foco=lerp(2.05,2.7,k)-.02); q=kf(t,[(2.3,0),(3.0,.35),(3.3,.35),(3.9,.7),(4.2,.7),(5.2,1.0)],out)
        p.pon(kf(t,[(3.2,-.34),(4.4,.05),(4.8,.05),(5.9,.95)],io),0,0,t); clima(W,.55+.45*k)
        for o,a,r,e in T: o.location=((r+.07*q)*math.cos(a),(r+.07*q)*math.sin(a),.838+.035*math.sin(q*math.pi*.5)*(1-r*3)+.03*math.sin(math.pi*cl(q*1.4-r*3))); o.scale=(e,e,e); o.rotation_euler=(a+q*3*r*8,a*2,q*2)
    rodar(sc,'s1',6,mv,sueltos)
def s2(sc):   # pasan dos días; la primera hoja
    W,m,p=base(); c=camara(50,2.0)
    def mv(t): k=io(t/4); mira(c,(lerp(.5,-.35,k),lerp(-6.3,-5.7,k),1.9),(0,0,1.42),0,foco=lerp(6.3,5.7,k)); dia(W,.32+t/4*2.2 if t<4 else .5); nubes(W,t,.5); p.pon(kf(t,[(0,.95),(1.0,1.0),(1.9,1.95),(2.4,2.0),(3.3,3.0)],io),0,0,t)
    rodar(sc,'s2',4,mv,sueltos)
def s3(sc):   # cuatro brotes, cuatro ángulos: 1,5 s cada uno
    W,m,p=base(); c=camara(60,1.1); V=[((-1.7,-3.4,2.3),(.0,0,1.6)),((1.9,-3.1,1.7),(.05,0,1.75)),((-.6,-3.6,2.9),(.05,0,1.95)),((1.2,-3.7,1.55),(.05,0,2.1))]
    def mv(t):
        i=min(3,int(t/1.5+.001)); z=t-i*1.5; a,b=V[i]; a=Vector(a)*(1-.03*z)+Vector(b)*.03*z; mira(c,a,b,0); p.pon(3+i+kf(z,[(.12,0),(.7,.93),(.85,1.0)],out),0,.02*math.sin(t*2),t); clima(W,1); W['sol'].location=(1.1-.5*i,4.3,3.0+.3*i)
    rodar(sc,'s3',6,mv,sueltos)
def s4(sc):   # las figuritas saltan adentro del teléfono
    W,m,p=base(); m.location=(-.82,.1,0); W['rama'].location.x-=.6; te,q=telefono('s_habitos'); te.location=(.78,-.15,1.13); te.rotation_euler=(R(80),0,R(-7)); c=camara(50,2.4); F=[f() for f in (libro,corazon,plata,globo)]; em=q.node_tree.nodes['Principled BSDF'].inputs['Emission Strength']
    T0=[.25,1.15,2.05,2.95]
    def mv(t):
        k=io(t/6); mira(c,(lerp(-.4,.25,k),lerp(-7.9,-7.3,k),lerp(2.0,1.8,k)),(0,0,lerp(1.4,1.45,k)),0,foco=lerp(7.6,7.0,k)); p.pon(7,0,.02*math.sin(t*2),t); clima(W,1); br=0; g=0
        for i,(f,a) in enumerate(zip(F,T0)):
            z=t-a; y=-1.45; P=[(-2.6,y,.27),(-1.75,y,.27),(-.95,y,.27),(-.2,y,.27),(.6,-.42,1.35)]
            if z<0: pos,sq=Vector((-2.6-.0*i,y,.27)),1; f.location=(-4,0,0); f.scale=(1,1,1); continue
            pos,sq=salto(z,P,.36,.36); u=cl((z-3*.36)/.36); e=(1-.86*io(u)) if z<4*.36 else .001; f.location=pos; f.scale=(e*(2-sq),e,e*1) if 0 else (e*(1.5-.5*sq),e*sq,e); f.rotation_euler=(R(90),.22*math.sin(z*8.7),.15*math.sin(z*5)); d=z-4*.36
            if d>=0: g+=.045*math.exp(-d*5)*math.cos(d*16); br=max(br,math.exp(-d*4))
        te.scale=(1+g,)*3; em.default_value=.62+.5*br
    rodar(sc,'s4',6,mv,sueltos)
def s5(sc):   # lluvia; la planta triste; 3,0 s.  Después vuelve la luz y se riega: 1,5 s
    W,m,p=base(); c=camara(50,2.0); g=[]; ma=[papel('#6f8fb0'),papel('#8eaac6')]; P=[(0,.17),(.045,.05),(.055,-.02),(.035,-.075),(0,-.09),(-.035,-.075),(-.055,-.02),(-.045,.05)]
    for i in range(70): o=prisma(P[::-1],.02,ma[i%2],.004,rot=PIE); g.append((o,U(-3.2,3.2),U(1.3,2.3),U(0,7),U(.85,1.25)))
    rg=regadera(); az=barro('#6fb3dc',.25,10,.1); gs=[(esfera(.035,az),U(0,1),U(-.09,.09),U(-.09,.09)) for _ in range(26)]
    def mv(t):
        ll=t<3; k=io((t-3)/1.3); nubes(W,t,.1); W['rama'].location.x=HOJ[0]
        if ll: mira(c,(.35-.12*t,-6.4+.12*t,2.0),(0,0,1.5),0,foco=6.4); clima(W,1,1); p.pon(7,.35+.6*io(t/2.2),.015*math.sin(t*5),t); W['sol'].location.z=-9
        else: mira(c,(-.5+.1*(t-3),-5.6,2.2),(.12,0,1.75),0,foco=5.6); clima(W,1,1-cl(k*1.3)); p.pon(7,.95*(1-back((t-3.3)/1.0,1.5)),.02*math.sin(t*5),t); W['sol'].location=(1.1,4.3,1.2+2.6*k)
        for o,x,y,f,s in g: o.location=(x,y,6.4-((f+t*5.5*s)%7)); o.hide_render=not ll; o.scale=(1.25,)*3
        rg.hide_render=ll; e=out((t-3)/.35); rg.location=(-2.05-1.6*(1-e),-.1,2.65+.5*(1-e)); rg.rotation_euler=(0,R(34)*io((t-3.1)/.4),0)
        for o,f,x,y in gs:
            u=((t-3.35)*1.7+f)%1; on=t>3.35+f*.4; o.hide_render=not on; o.location=(-.42+x+.42*u,-.1+y,2.62-1.75*u*u-.15*u)
    # la regadera es un vacío: se esconden sus partes
    H=[o for o in bpy.data.objects if o.type=='MESH' and any(x is rg for x in cadena(o))]; mv0=mv
    def mv(t):
        mv0(t)
        for o in H: o.hide_render=t<3
    rodar(sc,'s5',4.5,mv,sueltos)
def s6(sc):   # de plantita a árbol, días volando; al final los frutos y Aldo
    W,m,p=base(sombra=False); A=Arbol(m); A.g0.location=(0,0,.82); c=camara(50,2.8); FR=[f(m) for f in (libro,corazon,plata,globo)]; RF=[(3,.78,1),(9,.8,1),(17,.75,1),(13,.85,1)]; al=aldo(.0098); pet=hoja_malla(barro('#f7a9a4',.6,8,.2),.45,1.2,.2); PE=[(obj(pet,None),U(-1.9,1.9),U(-1.3,.4),U(0,1),U(0,6)) for _ in range(26)]
    LU=[(-.72,-.78,2.12),(.78,-.74,2.42),(-.38,-.8,2.86),(.36,-.8,1.9)]
    def mv(t):
        k=io(t/6.2); mira(c,(lerp(0,.5,k),lerp(-6.0,-10.6,k),lerp(1.9,2.7,k)),(0,0,lerp(1.6,2.2,k)),0,foco=lerp(6.0,10.3,k)); g=kf(t,[(.6,0),(6.2,1.3)],lambda x:x)
        w=.25*math.sin(t*2.2); p.pon(7+2*cl(t/.9),0,.02*math.sin(t*2),t); z=1-io((t-2.3)/1.1); p.g0.scale=(max(.001,z),)*3; A.pon(g,w); nubes(W,t,.55)
        if t<6: dia(W,.5+io(t/6)*4)
        else: clima(W,1); W['sol'].location=(0,4.3,4.2)
        s=lerp(1,1.12,k); m.scale=(s,s,s)
        for i,(f,l) in enumerate(zip(FR,LU)): b=back((t-6.1-i*.3)/.45,2.2) if t>6.1+i*.3 else .001; e=.92*max(.001,b); f.scale=(e,e,e); f.location=l; f.rotation_euler=(R(90),.16*math.sin(t*2.4+i*2),0)
        ps,sq=salto(t-6.4,[(2.9,-1.35,0),(2.35,-1.35,0),(1.8,-1.35,0),(1.3,-1.35,0)],.22,.4); al.location=ps; al.scale=(.0098,.0098,.0098*(.5+.5*sq)); al.rotation_euler=(0,0,lerp(-1.1,.0,io((t-7.4)/.5)))
        for o,x,y,f,a in PE: u=(t*.22+f)%1; o.hide_render=t<6.6+f; o.location=(x+.35*math.sin(u*9+a),y,3.7-3.7*u); o.scale=(.13,)*3; o.rotation_euler=(u*7+a,u*5,a)
    rodar(sc,'s6',10,mv,sueltos)
def s7(sc):   # cierre
    W,m,p=base(); m.location=(-.72,.05,0); W['rama'].location.x-=.5; te,q=telefono('s_hoy',s=.82); te.location=(.62,.05,.94); te.rotation_euler=(R(80),0,R(-5)); g,a=marca(None,.5); g.location=(.84,-1.0,.385); g.rotation_euler=(R(82),0,R(-12)); al=aldo(.0074); al.location=(-.05,-1.1,0); al.rotation_euler=(0,0,.25); c=camara(50,2.8); W['sol'].location=(1.45,4.3,3.0); pa=[(obj(hoja_malla(barro('#f7a9a4',.6,8,.2),.45,1.2,.2),None),U(-2,2),U(-1.6,.3),U(0,1),U(0,6)) for _ in range(9)]
    def mv(t):
        k=out(t/7); mira(c,(lerp(.35,.05,k),lerp(-8.3,-7.9,k),2.5),(0,0,2.1),0,foco=7.3); p.pon(7+1.9*io(t/2.4),0,.025*math.sin(t*1.8),t); clima(W,1); nubes(W,t,.08); g.scale=(.5*max(.001,back((t-.5)/.5)),)*3; a.rotation_euler=(0,0,-.7+1.6*math.exp(-max(0,t-.7)*1.7)*math.cos(max(0,t-.7)*7)); h=abs(math.sin(math.pi*t/.6))*.12*(t<2.4); al.location=(-.05,-1.1,h)
        for o,x,y,f,b in pa: u=(t*.13+f)%1; o.location=(x+.35*math.sin(u*9+b),y,4.8-4.8*u); o.scale=(.12,)*3; o.rotation_euler=(u*7+b,u*5,b)
    rodar(sc,'s7',7,mv,sueltos)
sc=taller(WD,SPP); globals()[quien](sc)
