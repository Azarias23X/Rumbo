# Taller de plastilina: materiales con huella de dedos, planta que crece, ventana de papel.  Animado «de a dos»: 12 poses por segundo.
from base import *
R=math.radians; TX=D+'/tex/'; PPS=12; VIVOS=[]; U=random.uniform; PIE=(R(90),0,0)
def taller(w,spp):
    sc=escena(w,spp,False); sc.cycles.diffuse_bounces=2; sc.cycles.max_bounces=5; sc.view_settings.view_transform='AgX'; sc.view_settings.look='AgX - Medium High Contrast'; sc.view_settings.exposure=.45; VIVOS.clear(); return sc
def relieve(m,esc=7,f=.35,fino=60,ff=.12,d=.02,vivo=True):
    """huellas y golpecitos de dedo: relieve suave + grano fino; cambia apenas en cada pose"""
    N=m.node_tree; L=N.links; n=N.nodes; B=n['Principled BSDF']; tc=n.new('ShaderNodeTexCoord')
    a=n.new('ShaderNodeTexNoise'); a.noise_dimensions='4D'; a.inputs['Scale'].default_value=esc; a.inputs['Detail'].default_value=2
    b=n.new('ShaderNodeTexNoise'); b.inputs['Scale'].default_value=fino; b.inputs['Detail'].default_value=3
    for x in (a,b): L.new(tc.outputs['Object'],x.inputs['Vector'])
    p=n.new('ShaderNodeBump'); p.inputs['Strength'].default_value=f; p.inputs['Distance'].default_value=d*4; q=n.new('ShaderNodeBump'); q.inputs['Strength'].default_value=ff; q.inputs['Distance'].default_value=d
    L.new(a.outputs[0],p.inputs['Height']); L.new(b.outputs[0],q.inputs['Height']); L.new(p.outputs[0],q.inputs['Normal']); L.new(q.outputs[0],B.inputs['Normal'])
    if vivo: VIVOS.append((a.inputs['W'],U(0,50)))
    return m
def huellas(m,esc=5,f=.16):
    """huellas digitales: surcos curvos que aparecen a manchones"""
    N=m.node_tree; n=N.nodes; L=N.links; B=n['Principled BSDF']; tc=n.new('ShaderNodeTexCoord'); w=n.new('ShaderNodeTexWave'); w.wave_type='RINGS'; w.inputs['Scale'].default_value=esc*2.6; w.inputs['Distortion'].default_value=9; w.inputs['Detail'].default_value=1; w.inputs['Detail Scale'].default_value=.35
    z=n.new('ShaderNodeTexNoise'); z.inputs['Scale'].default_value=esc*.55; r=n.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].position=.47; r.color_ramp.elements[1].position=.6; x=n.new('ShaderNodeMath'); x.operation='MULTIPLY'
    for q in (w,z): L.new(tc.outputs['Object'],q.inputs['Vector'])
    L.new(z.outputs[0],r.inputs[0]); L.new(w.outputs[1],x.inputs[0]); L.new(r.outputs[0],x.inputs[1]); b=n.new('ShaderNodeBump'); b.inputs['Strength'].default_value=f; b.inputs['Distance'].default_value=.02; L.new(x.outputs[0],b.inputs['Height'])
    v=B.inputs['Normal'].links[0].from_socket; L.new(v,b.inputs['Normal']); L.new(b.outputs[0],B.inputs['Normal'])
def barro(c,ro=.62,esc=7,f=.4,sss=0,c2=None,hue=.3,**k):
    m=mat(c,ro); B=m.node_tree.nodes['Principled BSDF']; relieve(m,esc,min(1,f*1.9),**k); huellas(m,max(4,esc*.8),hue)
    if sss: B.inputs['Subsurface Weight'].default_value=sss; B.inputs['Subsurface Radius'].default_value=(.1,.12,.04); B.inputs['Subsurface Scale'].default_value=.12
    if c2: mezcla(m,c,c2,esc*.45)
    return m
def mezcla(m,c,c2,esc,det=3,est=None):
    N=m.node_tree; n=N.nodes; L=N.links; tc=n.new('ShaderNodeTexCoord'); a=n.new('ShaderNodeTexNoise'); a.inputs['Scale'].default_value=esc; a.inputs['Detail'].default_value=det; r=n.new('ShaderNodeValToRGB'); e=r.color_ramp.elements
    e[0].position=.36; e[1].position=.64; e[0].color=(*srgb(c),1); e[1].color=(*srgb(c2),1)
    if est: mp=n.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value=est; L.new(tc.outputs['Object'],mp.inputs[0]); L.new(mp.outputs[0],a.inputs['Vector'])
    else: L.new(tc.outputs['Object'],a.inputs['Vector'])
    L.new(a.outputs[0],r.inputs[0]); L.new(r.outputs[0],n['Principled BSDF'].inputs['Base Color']); return m
def madera(c='#d9a873',c2='#b57c49',eje=0):
    m=mat(c,.55); e=[9,9,9]; e[eje]=.7; mezcla(m,c,c2,1.6,6,tuple(e)); relieve(m,3,.1,40,.18,.01,False); return m
def papel(c,f=.22): m=mat(c,.92); relieve(m,3,.12,90,f,.012,False); return m
def malla(V,F,m,suave=True,**k):
    me=bpy.data.meshes.new('m'); me.from_pydata(V,[],F); me.update()
    if suave: me.polygons.foreach_set('use_smooth',[True]*len(me.polygons))
    return obj(me,m,**k)
def torno(P,m,n=64,amp=.016,**k):
    """pieza torneada a mano: perfil (radio, altura) con irregularidades"""
    V=[];F=[]; q=[U(0,6.28) for _ in range(6)]
    for j,(r,z) in enumerate(P):
        for i in range(n):
            a=i/n*math.tau; e=amp*(math.sin(2*a+q[0]+z*3)+.7*math.sin(3*a+q[1]-z*5)+.5*math.sin(5*a+q[2]+z*9)); V.append(((r+e*(r>.01))*math.cos(a),(r+e*(r>.01))*math.sin(a),z+e*.5))
    for j in range(len(P)-1):
        for i in range(n): F.append((j*n+i,j*n+(i+1)%n,(j+1)*n+(i+1)%n,(j+1)*n+i))
    return malla(V,F,m,**k)
def maceta(s=1,padre=None,vieja=True):
    g=vacio(padre=padre); g.scale=(s,s,s); T=barro('#c8673f',.75,4,.35,c2='#b0522f')
    torno([(0,0),(.36,0),(.385,.03),(.47,.62),(.475,.64),(.55,.645),(.565,.68),(.57,.86),(.55,.89),(.505,.885),(.49,.85),(.47,.74),(0,.74)],T,padre=g)
    torno([(0,-.02),(.52,-.02),(.6,.03),(.62,.09),(.59,.1),(.55,.05),(0,.03)],barro('#d97d50',.75,4,.3),padre=g)
    ti=barro('#4a2c1c',.95,14,.5,hue=.0001,c2='#33200f',d=.04); n=22; V=[];F=[]
    for j in range(n+1):
        for i in range(48): a=i/48*math.tau; r=.5*j/n; V.append((r*math.cos(a),r*math.sin(a),.8+.045*(1-(j/n)**2)+.018*math.sin(9*r*math.cos(a)+2)*math.cos(11*r*math.sin(a))+U(-.008,.008)))
    for j in range(n):
        for i in range(48): F.append((j*48+i,(j+1)*48+i,(j+1)*48+(i+1)%48,j*48+(i+1)%48))
    malla(V,F,ti,padre=g); me=terron(ti)
    for _ in range(170):
        a=U(0,6.28); r=.47*U(0,1)**.5; o=obj(me[random.randrange(4)],None,padre=g,loc=(r*math.cos(a),r*math.sin(a),.835-.05*(r/.5)**2),rot=(U(0,6),U(0,6),0)); e=U(.010,.036); o.scale=(e,e,e*.8)
    return g
def terron(m):
    L=[]
    for _ in range(4):
        bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=2,radius=1); o=bpy.context.object
        for v in o.data.vertices: v.co*=U(.75,1.15)
        o.data.materials.append(m); o.data.polygons.foreach_set('use_smooth',[True]*len(o.data.polygons)); L.append(o.data); bpy.data.objects.remove(o)
    return L
def hoja_malla(m,ancho=.36,punta=1.5,cur=.3,surco=.05,g=.028):
    """hoja de plastilina: largo 1 sobre +Y, curvada hacia abajo, con nervadura marcada con palito"""
    nu,nv=14,18; V=[];F=[]
    for j in range(nv+1):
        v=j/nv; w=ancho*(math.sin(math.pi*v**(1/punta))**.8+.012)
        for i in range(nu+1):
            u=i/nu*2-1; x=u*w; z=-cur*v*v+.28*abs(u)**1.6*w*1.1-surco*math.exp(-(u*9)**2)*(1-v)**.4-.012*math.exp(-(math.sin(v*17-abs(u)*5)*3.2)**2)*(abs(u)>.12)*(abs(u)<.85); V.append((x,v,z))
    for j in range(nv):
        for i in range(nu): a=j*(nu+1)+i; F.append((a,a+1,a+nu+2,a+nu+1))
    me=bpy.data.meshes.new('h'); me.from_pydata(V,[],F); me.update(); me.polygons.foreach_set('use_smooth',[True]*len(F)); me.materials.append(m); return me
class Tallo:
    """tubo de plastilina que se redibuja en cada pose siguiendo puntos y radios"""
    def __init__(s,m,padre=None,n=12): s.n=n; s.m=m; s.o=obj(bpy.data.meshes.new('t'),m,padre=padre)
    def pon(s,P,Rd):
        n=s.n; V=[];F=[]; N=len(P); me=s.o.data; up=Vector((1,0,0))
        for j in range(N):
            d=(P[min(N-1,j+1)]-P[max(0,j-1)]); d=d.normalized() if d.length>1e-6 else Vector((0,0,1)); a=(up-d*up.dot(d)); a=a.normalized() if a.length>1e-4 else d.orthogonal().normalized(); up=a; b=d.cross(a)
            for i in range(n): t=i/n*math.tau; r=Rd[j]*(1+.05*math.sin(3*t+j*.7)); V.append(P[j]+(a*math.cos(t)+b*math.sin(t))*r)
        V.append(P[-1]+(P[-1]-P[-2])*.0+Vector((0,0,Rd[-1]*.6)))
        for j in range(N-1):
            for i in range(n): F.append((j*n+i,j*n+(i+1)%n,(j+1)*n+(i+1)%n,(j+1)*n+i))
        for i in range(n): F.append(((N-1)*n+i,(N-1)*n+(i+1)%n,N*n))
        me.clear_geometry(); me.from_pydata([tuple(v) for v in V],[],F); me.polygons.foreach_set('use_smooth',[True]*len(F)); me.update()
        if not me.materials: me.materials.append(s.m)
VERDES=[('#7fb04f','#9cc763'),('#69a04f','#8cba58'),('#a3cb62','#bfdc78')]
class Planta:
    """plantita: g = cuánto creció (en hojas), caida = 0 firme … 1 triste"""
    def __init__(s,padre=None,hojas=9,alto=1.7,sem=3):
        s.g0=vacio(padre=padre); s.rn=random.Random(sem); s.alto=alto; s.t=Tallo(barro('#6b9148',.6,10,.35,.15),s.g0); s.H=[]
        me=[hoja_malla(barro(c,.55,6,.35,.25,c2=c2),a,1.45,k) for (c,c2),a,k in zip(VERDES,(.34,.38,.32),(.25,.4,.3))]
        for i in range(hojas): o=obj(me[i%3],None,padre=s.g0); s.H.append([o,(i+1.2)/(hojas+.6),i*2.4+s.rn.uniform(-.3,.3)+.35,s.rn.uniform(.9,1.1)*(1-.35*i/hojas)*.8,i])
        s.n=hojas
    def eje(s,x,h,c,viento): return Vector((.10*math.sin(x*2.6+.4)*h/1.7+c*.75*x**2.2*h*.6+viento*x*x,.05*math.sin(x*3.1)*h/1.7,h*x*(1-.28*c*x)))
    def pon(s,g,caida=0,viento=0,vi=0):
        h=s.alto*(.09+.91*cl(g/s.n)**.8)*cl((g+.35)/.35); N=26; E=[s.eje(j/(N-1),h,caida,viento) for j in range(N)]; gr=.018+.022*cl(g/s.n); s.t.pon(E,[max(.004,gr*(1.25-.8*j/(N-1))) for j in range(N)]); s.P=E
        for o,x,az,ta,i in s.H:
            b=back((g-i)/1.0,1.9) if g>i else 0; o.hide_render=b<=.001
            if o.hide_render: continue
            xx=min(1,x*s.n/max(g,1.0)) if g<s.n else x; p=s.eje(min(1,xx*.98),h,caida,viento); o.location=p; e=ta*b*(.55+.45*cl((g-i)/3)); o.scale=(e,e,e)
            up=R(38-30*(1-cl((g-i)/1.2)) if 0 else 34)*(1-caida)-R(52)*caida; az2=az+.03*math.sin(vi*3+i); o.rotation_euler=(up+R(26)*(1-b)+.05*math.sin(vi*2+i*1.7)+s.rn.uniform(-.008,.008),0,az2)
def cuarto(sol='#ffd9a0',cielo=('#f8dcb4','#a9cfd6'),hills=('#dfe3b4','#b5cf98','#86b48e')):
    """alféizar de madera, marco, y un paisaje de papel recortado detrás"""
    W={}; M=madera(); F=madera('#fbf3e4','#efe2cc',2)
    p=placa(9,3.0,.22,.05,M,bisel=.03,loc=(0,-.75,-.13)); placa(9,.5,.2,.04,madera('#c08a55','#9c6638'),bisel=.03,loc=(0,-2.2,-.3),rot=PIE)
    for x in (-2.35,0,2.35): placa(.17,7,.2,.03,F,bisel=.025,loc=(x,.95,3.3),rot=PIE)
    for z in (.12,3.15,6.2): placa(9,.17,.22,.03,madera('#fbf3e4','#efe2cc'),bisel=.025,loc=(0,.95,z),rot=PIE)
    m=mat('#ffffff',.95); relieve(m,2,.08,70,.2,.012,False); n=m.node_tree.nodes; L=m.node_tree.links; tc=n.new('ShaderNodeTexCoord'); s=n.new('ShaderNodeSeparateXYZ'); mr=n.new('ShaderNodeMapRange'); mr.inputs[1].default_value=-4; mr.inputs[2].default_value=3; r=n.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].color=(*srgb(cielo[0]),1); r.color_ramp.elements[1].color=(*srgb(cielo[1]),1)
    L.new(tc.outputs['Object'],s.inputs[0]); L.new(s.outputs[1],mr.inputs[0]); L.new(mr.outputs[0],r.inputs[0]); L.new(r.outputs[0],n['Principled BSDF'].inputs['Base Color']); W['cielo']=r
    placa(16,14,.05,.01,m,bisel=0,loc=(0,4.6,3.5),rot=PIE)
    for k,(c,z,y) in enumerate(zip(hills,(1.7,1.05,.35),(4.0,3.3,2.6))):
        P=[(-8,-3)]+[(-8+i*.25,z+.55*math.sin(i*.12*(1+k*.3)+k*2.2)+.2*math.sin(i*.31+k)+U(-.015,.015)) for i in range(65)]+[(8,-3)]; prisma(P[::-1],.06,papel(c),.008,loc=(0,y,0),rot=PIE)
    W['sol']=cil(.85,.06,papel('#ffc65c'),.01,loc=(1.1,4.3,3.6),rot=PIE); W['halo']=cil(1.15,.05,papel('#ffdf9a'),.01,padre=W['sol'],loc=(0,0,-.07)); W['nubes']=[]
    for x,z,s,y in ((-1.7,4.4,1,3.9),(2.6,5.0,.8,3.7),(.3,5.6,.6,4.1)):
        g=vacio(loc=(x,y,z)); g.scale=(s,)*3; nb=papel('#fff6e6')
        for a,b,q in ((-.5,0,.32),(0,.14,.46),(.5,.02,.34)): cil(q,.06,nb,.01,padre=g,loc=(a,abs(a)*.04,b),rot=PIE)
        placa(1.5,.3,.05,.14,nb,bisel=.01,padre=g,loc=(0,-.01,-.2),rot=PIE); W['nubes'].append(g)
    W['noche']=vacio(loc=(0,4.35,0)); es=papel('#ffe9b0'); q=random.Random(8)
    for i in range(26):
        P=[((.09 if j%2==0 else .04)*math.sin(j*math.pi/5),(.09 if j%2==0 else .04)*math.cos(j*math.pi/5)) for j in range(10)]; e=prisma(P[::-1],.03,es,.004,padre=W['noche'],loc=(q.uniform(-3,3),0,q.uniform(2.6,7)),rot=(R(90),q.uniform(0,1),0)); e.scale=(q.uniform(.7,1.5),)*3
    cil(.5,.06,papel('#fff3cf'),.01,padre=W['noche'],loc=(-1.0,-.1,3.7),rot=PIE); W['noche'].location.z=30
    W['lsol']=sol_l((-5,2.6,4.4),7.5,sol,(0,0,.4)); W['frente']=luz((3.2,-5.5,4.5),430,4,'#ffe9cf',(0,0,.8)); W['fondo']=luz((-1.5,1.2,8.6),900,3,'#fff2dc',(0,4.4,2.5)); W['rebote']=luz((-4,-4,1.5),110,3,'#ffc9a0',(0,0,.6))
    return W
def sol_l(d,e,c,h=(0,0,0)):
    l=bpy.data.lights.new('s','SUN'); l.energy=e; l.color=srgb(c); l.angle=R(1.6); o=bpy.data.objects.new('s',l); bpy.context.scene.collection.objects.link(o); o.rotation_euler=(Vector(h)-Vector(d)).to_track_quat('-Z','Y').to_euler(); return o
def rama_sombra(loc,n=26,sem=1,s=1):
    """ramas fuera de cuadro que dibujan sombra de hojas en la mesa"""
    q=random.Random(sem); g=vacio(loc=loc); me=hoja_malla(mat('#3c5a2c',.8),.3)
    for i in range(n): o=obj(me,None,padre=g,loc=(q.uniform(-1.6,1.6),q.uniform(-.5,.5),q.uniform(-1,1)),rot=(q.uniform(-1,1),q.uniform(-1,1),q.uniform(0,6.3))); e=q.uniform(.35,.6)*s; o.scale=(e,e,e); o.visible_camera=False
    return g
def rodar(sc,nombre,dur,mover,args):
    """una imagen cada dos cuadros; sin claves: cada pose se arma a mano. args = segundos sueltos"""
    n=round(dur*PPS); sale=f'{D}/r/{nombre}'; os.makedirs(sale,exist_ok=True); pre='p' if args else 'f'
    for i in ([int(float(a)*PPS+.001) for a in args] if args else range(n)):
        f=f'{sale}/{pre}{i+1:04d}.jpg'
        if not args and os.path.exists(f): continue
        t=time.time(); random.seed(i*7+1); sc.cycles.seed=i
        for w,b in VIVOS: w.default_value=b+(i//2)*.09
        mover(i/PPS); sc.render.filepath=f+'.tmp.jpg'; bpy.ops.render.render(write_still=True); os.replace(f+'.tmp.jpg',f); print('T',nombre,i,round(time.time()-t,1),flush=True)
