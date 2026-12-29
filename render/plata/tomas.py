# Hormigas de plastilina que se llevan las monedas.  Uso: tomas.py toma ancho muestras [segundos sueltos]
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

MH={}
def materiales():
    MH.update(c=barro('#7a3b2a',.5,7,.35,c2='#5f2a20'),p=barro('#4a2019',.6,9,.3),b=barro('#fffaf0',.4,9,.1,hue=.02),n=mat('#1c1210',.2,coat=.6),r=barro('#e98f7c',.6,9,.2))
def elip(r,s,m,**k): o=esfera(r,m,**k); o.scale=s; return o
class Hormiga:
    """mira hacia +X; largo ~1. paso(f): fase de la caminata"""
    def __init__(s,carga=None,padre=None,e=1):
        s.g=vacio(padre=padre); s.g.scale=(e,)*3; s.c=vacio(padre=s.g); M=MH; s.e=e
        elip(.23,(1.25,1,.95),M['c'],padre=s.c,loc=(-.36,0,.33)); elip(.13,(1.1,1,1),M['c'],padre=s.c,loc=(-.02,0,.3)); s.h=vacio(padre=s.c); s.h.location=(.24,0,.4); elip(.2,(1.02,1.05,.98),M['c'],padre=s.h)
        for y in (-1,1):
            elip(.085,(.75,1,1.15),M['b'],padre=s.h,loc=(.135,y*.095,.05)); elip(.045,(.6,1,1.15),M['n'],padre=s.h,loc=(.19,y*.095+.005,.05)); elip(.035,(.6,1,.8),M['r'],padre=s.h,loc=(.15,y*.155,-.045))
            Tallo(M['p'],s.h,8).pon([Vector((.06+.16*k*k,y*(.07+.09*k),.15+.28*k-.06*k*k)) for k in [i/8 for i in range(9)]],[.02]*9); elip(.036,(1,1,1),M['p'],padre=s.h,loc=(.225,y*.165,.375))
        Tallo(M['n'],s.h,6).pon([Vector((.2-.02*abs(k),k*.06,-.055+.025*k*k)) for k in [i/5-1 for i in range(11)]],[.011]*11)
        s.p=[]
        for x in (-.14,0,.12):
            for y in (-1,1):
                q=vacio(padre=s.g); q.location=(x,y*.08,.27); Tallo(M['p'],q,8).pon([Vector((x*1.4*k,y*(.26*k),.13*math.sin(k*2.6)-.305*k**1.6)) for k in [i/9 for i in range(10)]],[.032-.012*i/9 for i in range(10)]); elip(.034,(1.2,1,.7),M['p'],padre=q,loc=(x*1.4,y*.26,-.235)); s.p.append((q,(1 if y>0 else -1)*(1 if x else -1),y))
        s.k=vacio(padre=s.g); s.k.location=(-.03,0,.62)
        if carga: carga.parent=s.k; s.carga=carga
        for y in (-1,1): Tallo(M['p'],s.k,8).pon([Vector((.06,y*(.09+.1*math.sin(k*3)),-.3+.33*k)) for k in [i/6 for i in range(7)]],[.026]*7)
    def paso(s,f,quieta=False,alza=0):
        a=0 if quieta else 1; s.c.location=(0,0,.022*abs(math.sin(f))*a); s.c.rotation_euler=(.05*math.sin(f)*a,0,0); s.h.rotation_euler=(.09*math.sin(f+.6)*a,.06*math.cos(f*2)*a,.05*math.sin(f*.5)); s.k.location=(-.03,0,.62+.03*abs(math.sin(f+.5))*a+alza); s.k.rotation_euler=(.09*math.sin(f)*a,.05*math.sin(f+1)*a,0)
        for q,l,y in s.p: q.rotation_euler=(y*.32*max(0,math.sin(f+(0 if l>0 else math.pi)))*a,0,.38*math.cos(f+(0 if l>0 else math.pi))*a)
def moneda(e=1):
    g=vacio(); m=plata(g); m.rotation_euler=(R(90),0,R(90)); m.location=(0,0,.27*e); m.scale=(e,)*3; return g
class Chancho:
    """alcancía: lleno = 1 gordita … 0 flaca"""
    def __init__(s,padre=None):
        s.g=vacio(padre=padre); r=barro('#f58fa4',.55,4,.35,.15,c2='#ee7d95'); o=barro('#e56f89',.6,6,.3); s.b=vacio(padre=s.g); s.b.location=(0,0,.62)
        elip(.6,(1,1.12,.95),r,padre=s.b); placa(.07,.34,.05,.03,barro('#8c3348',.8,6,.2),bisel=.01,padre=s.b,loc=(0,.0,.565)); s.c=vacio(padre=s.g); s.c.location=(0,-.58,.72)
        elip(.36,(1,.9,.95),r,padre=s.c); cil(.16,.16,o,.04,padre=s.c,loc=(0,-.32,-.05),rot=PIE)
        for x in (-1,1):
            elip(.032,(.8,.5,1.3),MH['p'],padre=s.c,loc=(x*.055,-.405,-.05)); elip(.075,(1,.6,1.15),MH['b'],padre=s.c,loc=(x*.15,-.285,.1)); elip(.04,(1,.6,1.1),MH['n'],padre=s.c,loc=(x*.147,-.33,.095))
            prisma([(-.12,-.05),(.12,-.05),(.04,.2)],.07,o,.03,padre=s.c,loc=(x*.21,.02,.3),rot=(R(90),0,-x*.3)); elip(.05,(1,.4,.7),o,padre=s.c,loc=(x*.25,-.235,-.06))
            for y in (-.36,.36): cil(.13,.3,o,.04,padre=s.g,loc=(x*.3,y,.15))
        s.tr=Tallo(MH['n'],s.c,6); s.ce=[Tallo(MH['p'],s.c,6) for _ in (0,1)]
    def pon(s,l,t=0,salto=0,feliz=0):
        e=lerp(.74,1.0,l); s.b.scale=(e,lerp(.92,1,l),lerp(.84,1,l)); s.b.location.z=.62-.05*(1-l); s.g.location.z=salto; s.c.rotation_euler=(.05*math.sin(t*5)*(1-feliz)-.12*feliz,0,.12*math.sin(t*3)); s.c.location=(0,-.58+.03*(1-l),.72-.06*(1-l))
        c=lerp(.045,-.05,feliz); s.tr.pon([Vector((k*.09,-.315+.02*k*k,-.225+(-c*k*k if feliz<.5 else -abs(c)*k*k))) if 0 else Vector((k*.09,-.31,-.225-c*k*k)) for k in [i/5-1 for i in range(11)]],[.013]*11)
        for x,q in zip((-1,1),s.ce): q.pon([Vector((x*(.09+.12*k),-.3+.02*k,.235+(.05*(1-k) if feliz<.5 else .03*math.sin(k*3.1)))) for k in [i/5 for i in range(6)]],[.014]*6)
def camino(P):
    """curva suave por los puntos P, medida en distancia: f(s) → (posición, rumbo)"""
    P=[Vector(p) for p in P]; Q=[]
    for i in range(len(P)-1):
        a,b,c,d=P[max(0,i-1)],P[i],P[i+1],P[min(len(P)-1,i+2)]
        for j in range(30): t=j/30; Q.append(.5*((2*b)+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t**3))
    Q.append(P[-1]); L=[0]
    for a,b in zip(Q,Q[1:]): L.append(L[-1]+(b-a).length)
    def f(s):
        s=max(0,min(L[-1]-1e-4,s)); i=max(k for k in range(len(L)) if L[k]<=s); i=min(i,len(Q)-2); u=(s-L[i])/max(1e-6,L[i+1]-L[i]); d=Q[min(len(Q)-1,i+3)]-Q[max(0,i-3)]; return Q[i].lerp(Q[i+1],u),math.atan2(d.y,d.x)
    f.largo=L[-1]; return f
def cuarto2(): W=cuarto(); W['rama']=rama_sombra(HOJ,30,s=1.1); return W
def h1(sc):   # la fila se lleva las monedas; la alcancía queda flaca
    W=cuarto2(); materiales(); ch=Chancho(); ch.g.location=(-.12,.2,0); ch.g.rotation_euler=(0,0,.22); H=[Hormiga(moneda(1.05),e=.55) for _ in range(7)]; f=camino([(.5,.62,0),(.74,.1,0),(.62,-.5,0),(.1,-.86,0),(-.42,-1.1,0),(-.45,-1.45,0),(.1,-1.68,0),(.75,-1.9,0),(1.6,-2.05,0)]); c=camara(50,2.2)
    def mv(t):
        k=out(t/2.6); mira(c,(lerp(.3,-.1,k),lerp(-6.7,-6.1,k),lerp(2.75,2.55,k)),(.03,0,lerp(1.05,1.0,k)),0,foco=lerp(5.8,5.2,k)); clima(W,1); nubes(W,t,.1); ch.pon(lerp(1,.0,io((t+.2)/2.2)),t)
        for i,h in enumerate(H): s=-1.15+.66*i+1.15*t; p,r=f(s); h.g.location=p; h.g.rotation_euler=(0,0,r); h.paso(t*17+i*1.9); e=.55*max(.001,cl((s+.02)/.2)); h.g.scale=(e,)*3
    rodar(sc,'h1',2.5,mv,sueltos)
# --- lo que cargan
def cafe():
    g=vacio(); torno([(0,0),(.17,0),(.18,.02),(.235,.56),(.22,.57),(0,.57)],barro('#fff4e2',.7,6,.3),padre=g,n=40,amp=.005); torno([(.196,.15),(.212,.16),(.236,.41),(.222,.42)],barro('#c98a55',.8,6,.4),padre=g,n=40,amp=.004); torno([(0,.56),(.25,.56),(.26,.585),(.25,.62),(.21,.63),(.2,.67),(0,.67)],barro('#5a3226',.6,7,.3),padre=g,n=40,amp=.004); return g
def burger():
    g=vacio(); pan=barro('#e9a24b',.55,5,.35,c2='#d98a36'); torno([(0,0),(.36,0),(.4,.04),(.4,.11),(.36,.14),(0,.14)],pan,padre=g,n=40,amp=.01); V=barro('#8cc152',.6,8,.4)
    P=[((.43+.035*math.sin(i*1.35))*math.cos(i/60*math.tau),(.43+.035*math.sin(i*1.35))*math.sin(i/60*math.tau)) for i in range(60)]; prisma(P,.05,V,.015,padre=g,loc=(0,0,.165)); cil(.4,.11,barro('#6d3a27',.8,9,.6),.04,padre=g,loc=(0,0,.24)); q=placa(.66,.66,.035,.03,barro('#ffc93c',.5,6,.2),bisel=.012,padre=g,loc=(0,0,.31)); q.rotation_euler=(0,0,.5); cil(.385,.06,barro('#e4513d',.5,6,.3),.02,padre=g,loc=(0,0,.35)); torno([(0,.37),(.39,.37),(.415,.41),(.39,.52),(.28,.63),(.12,.685),(0,.69)],pan,padre=g,n=40,amp=.01); se=barro('#fff0cf',.6,9,.1); q=random.Random(3)
    for i in range(22): a=i*2.4; r=.3*math.sqrt((i+.5)/22); elip(.022,(1,1.6,.7),se,padre=g,loc=(r*math.cos(a),r*math.sin(a),.69-.9*r*r))
    g.scale=(.86,)*3; return g
def suscri():
    g=vacio(); q=vacio(padre=g); q.location=(0,0,.36); q.rotation_euler=(R(90),0,0); placa(.98,.68,.15,.15,barro('#7d5fe0',.55,5,.35,c2='#6b4ed0'),bisel=.05,padre=q); prisma([(-.12,-.17),(.19,0),(-.12,.17)],.09,barro('#fff6ea',.6,7,.25),.03,padre=q,loc=(0,0,.1)); return g
def lado(nombre,carga,esc,dur,x0,cam):
    def f(sc):
        W=cuarto2(); materiales(); h=Hormiga(carga(),e=1.25); h.carga.scale=(esc,)*3; h.k.location.z=.6; c=camara(50,1.6); h2=Hormiga(moneda(1),e=1.0); h3=Hormiga(moneda(1),e=1.0)
        def mv(t):
            v=1.25; x=x0+v*t; h.g.location=(x,-1.0,0); h.g.rotation_euler=(0,0,-.42); h.paso(t*15); clima(W,1); nubes(W,t+2,.1); a,z,fx=cam; mira(c,(x+a-.2*t,-5.0+.22*t,z),(x+.04,-1.0,fx),0,foco=3.95-.2*t)
            for q,d,y in ((h2,-1.5,-.15),(h3,1.45,-.2)): q.g.location=(x+d,y,0); q.g.rotation_euler=(0,0,-.1); q.paso(t*15+d)
        rodar(sc,nombre,dur,mv,sueltos)
    return f
h2=lado('h2',cafe,1.25,1.0,-.9,(.5,1.75,1.12)); h3=lado('h3',burger,1.12,1.0,-.3,(-.25,1.5,1.12)); h4=lado('h4',suscri,1.08,2.0,-1.2,(.6,1.8,1.12))
def h5(sc):   # cierre: vuelven y las monedas saltan a la ranura
    W=cuarto2(); materiales(); ch=Chancho(); ch.g.location=(-.42,.15,0); ch.g.rotation_euler=(0,0,.3); H=[Hormiga(moneda(1.05),e=.54) for _ in range(7)]; f=camino([(1.9,-1.95,0),(1.0,-1.85,0),(.3,-1.62,0),(-.05,-1.25,0),(.25,-.85,0),(.62,-.45,0),(.75,.1,0),(1.6,.5,0),(3,.55,0)]); c=camara(50,2.4); g,a=marca(None,.5); g.location=(.66,-.72,.4); W['sol'].location=(1.4,4.3,3.3); SA=3.05
    g.location=(-.72,-1.45,.385); g.rotation_euler=(R(82),0,R(10))
    def mv(t):
        k=out(t/3.4); mira(c,(lerp(-.2,.05,k),lerp(-7.7,-7.3,k),2.6),(0,0,lerp(1.62,1.68,k)),0,foco=6.6); clima(W,1); nubes(W,t,.1); n=0; br=0
        for i,h in enumerate(H):
            s=3.0-.66*i+1.35*t; p,r=f(s); h.g.location=p; h.g.rotation_euler=(0,0,r); h.paso(t*18+i*1.9); T0=(SA-3.0+.66*i)/1.35; z=(t-T0)/.42; m=h.carga
            if z<0: m.parent=h.k; m.location=(0,0,0); m.rotation_euler=(0,0,0); m.scale=(1,)*3
            else:
                m.parent=None; pa,_=f(SA); A=pa+Vector((0,0,.55)); B=Vector((-.42,.15,1.18)); u=cl(z); q=A.lerp(B,u)+Vector((0,0,.75*4*u*(1-u)*(1-.3*u))); m.location=q; m.rotation_euler=(0,u*6.28,.6); m.scale=(.62,)*3 if z<1 else (.001,)*3
                if z>=1: n+=1; br=max(br,math.exp(-(t-T0-.42)*7))
        ch.pon(min(1.12,.1+.17*n+.0*br),t,0,1 if n>1 else 0); ch.b.scale=tuple(q*(1+.06*br*s) for q,s in zip(ch.b.scale,(1,1,-1)))
        g.scale=(.5*max(.001,back((t-.25)/.4)),)*3; a.rotation_euler=(0,0,-.7+1.6*math.exp(-max(0,t-.4)*1.9)*math.cos(max(0,t-.4)*7))
    rodar(sc,'h5',3.4,mv,sueltos)
def h6(sc):   # hormiga suelta, fondo transparente: 8 poses de caminata, 1 pose sorprendida
    materiales(); sc.render.film_transparent=True; sc.render.image_settings.file_format='PNG'; sc.render.image_settings.color_mode='RGBA'; sc.render.resolution_x=640; sc.render.resolution_y=640; luz((-2.5,-4,5),760,3,'#fff0dc',(0,0,.5)); luz((3,-3,2),200,3,'#ffd9bf',(0,0,.5)); luz((0,3,4),200,2,'#ffffff',(0,0,.5)); h=Hormiga(moneda(1.05)); h.g.rotation_euler=(0,0,-.5); c=camara(125,0); mira(c,(0,-6,1.5),(-.02,0,.58)); os.makedirs(D+'/r/h6',exist_ok=True)
    for i in range(9):
        if i<8: h.paso(i/8*math.tau)
        else: h.paso(0,True,.12); h.h.rotation_euler=(0,-.25,-.55); h.g.rotation_euler=(0,0,-.75)
        random.seed(i)
        for w,b in VIVOS: w.default_value=b+(i//2)*.09
        sc.render.filepath=f'{D}/r/h6/{i}.png'; bpy.ops.render.render(write_still=True); print('T h6',i,flush=True)
sc=taller(WD,SPP); globals()[quien](sc)
