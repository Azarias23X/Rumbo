# Playa realista con Cycles.  python3 playa_real.py salida ancho muestras t1,t2,… | desde-hasta/paso(cuadros)
import bpy,sys,math,numpy as np,os
from mathutils import Vector,Matrix
out,W,SP,FR=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]),sys.argv[4]
rng=np.random.default_rng(4);bpy.ops.wm.read_factory_settings(use_empty=True);sc=bpy.context.scene;D=bpy.data
ss=lambda a,b,x:(lambda k:k*k*(3-2*k))(np.clip((x-a)/(b-a),0,1))
# ---------- materiales
def mat(n,c=(.8,.8,.8),r=.5,m=0,**k):
    M=D.materials.new(n);M.use_nodes=True;b=M.node_tree.nodes['Principled BSDF'];b.inputs['Base Color'].default_value=(*c,1);b.inputs['Roughness'].default_value=r;b.inputs['Metallic'].default_value=m
    for q,v in k.items(): b.inputs[q.replace('_',' ')].default_value=v
    return M
class N:
    def __init__(s,M): s.t=M.node_tree;s.b=s.t.nodes.get('Principled BSDF')
    def n(s,k,ins={},**a):
        q=s.t.nodes.new('ShaderNode'+k)
        for x,v in a.items(): setattr(q,x,v)
        for x,v in ins.items():
            i=q.inputs[x]
            if hasattr(v,'links') or isinstance(v,bpy.types.NodeSocket): s.t.links.new(v,i)
            else: i.default_value=v
        return q
    def l(s,a,b): s.t.links.new(a,b)
    def at(s,n): return s.n('Attribute',attribute_name=n).outputs['Fac']
    def ma(s,op,a,b=0,c=0):
        q=s.n('Math',operation=op)
        for i,v in enumerate((a,b,c)):
            if isinstance(v,bpy.types.NodeSocket): s.l(v,q.inputs[i])
            else: q.inputs[i].default_value=v
        return q.outputs[0]
    def mix(s,f,a,b):
        q=s.n('Mix',data_type='RGBA');s_=[q.inputs[0],q.inputs[6],q.inputs[7]]
        for i,v in zip(s_,(f,a,b)):
            if isinstance(v,bpy.types.NodeSocket): s.l(v,i)
            else: i.default_value=v if not isinstance(v,tuple) else (*v,1)
        return q.outputs[2]
    def ruido(s,e,d=4,r=.55,vec=None,w=None):
        q=s.n('TexNoise',noise_dimensions='4D' if w is not None else '3D');q.inputs['Scale'].default_value=e;q.inputs['Detail'].default_value=d;q.inputs['Roughness'].default_value=r
        if vec is not None: s.l(vec,q.inputs['Vector'])
        if w is not None: W4.append((q.inputs['W'],w))
        return q.outputs[0]
    def rampa(s,f,a,b): 
        q=s.n('MapRange',{'Value':f,'From Min':a,'From Max':b});q.interpolation_type='SMOOTHSTEP';return q.outputs[0]
W4=[]
def objeto(n,v,f,M=None,smooth=True,uv=None):
    me=D.meshes.new(n);me.from_pydata([tuple(p) for p in v],[],[tuple(q) for q in f]);me.update();o=D.objects.new(n,me);sc.collection.objects.link(o)
    if M: me.materials.append(M)
    if smooth: me.polygons.foreach_set('use_smooth',[True]*len(me.polygons))
    return o
def rejilla(n,X,Y,Z,M):
    h,w=Z.shape;V=np.stack([X,Y,Z],-1).reshape(-1,3);i=np.arange(h*w).reshape(h,w);F=np.stack([i[:-1,:-1],i[:-1,1:],i[1:,1:],i[1:,:-1]],-1).reshape(-1,4)
    me=D.meshes.new(n);me.vertices.add(len(V));me.vertices.foreach_set('co',V.ravel().astype('f'));me.loops.add(F.size);me.loops.foreach_set('vertex_index',F.ravel().astype('i'));me.polygons.add(len(F));me.polygons.foreach_set('loop_start',np.arange(0,F.size,4,dtype='i'));me.polygons.foreach_set('use_smooth',np.ones(len(F),bool));me.update();me.validate();o=D.objects.new(n,me);sc.collection.objects.link(o);me.materials.append(M);return o
def atrib(o,n,v):
    a=o.data.attributes.get(n) or o.data.attributes.new(n,'FLOAT','POINT');a.data.foreach_set('value',v.ravel().astype('f'))
def tubo(n,P,R,M,seg=14):
    P=[Vector(p) for p in P];V=[];F=[]
    for i,p in enumerate(P):
        d=(P[min(i+1,len(P)-1)]-P[max(i-1,0)]).normalized();a=d.orthogonal() if abs(d.x)>.9 else d.cross(Vector((1,0,0)));a.normalize();b=d.cross(a);r=R[i] if hasattr(R,'__len__') else R
        V+=[p+(a*math.cos(k/seg*math.tau)+b*math.sin(k/seg*math.tau))*r for k in range(seg)]
    for i in range(len(P)-1): F+=[(i*seg+k,i*seg+(k+1)%seg,(i+1)*seg+(k+1)%seg,(i+1)*seg+k) for k in range(seg)]
    F+=[tuple(range(seg))[::-1],tuple((len(P)-1)*seg+k for k in range(seg))];return objeto(n,V,F,M)
def caja(n,s,p,M,b=.02,par=None,rot=(0,0,0)):
    x,y,z=[q/2 for q in s];o=objeto(n,[(a*x,b_*y,c*z) for a in(-1,1) for b_ in(-1,1) for c in(-1,1)],[(0,1,3,2),(4,6,7,5),(0,4,5,1),(2,3,7,6),(0,2,6,4),(1,5,7,3)],M);m=o.modifiers.new('b','BEVEL');m.width=b;m.segments=5;o.location=p;o.rotation_euler=rot;o.parent=par;return o
# ---------- terreno
nz=lambda x,y,s:sum(a*np.sin(x*fx*s+y*fy*s+p) for a,fx,fy,p in((.5,1.1,.7,1),(.3,-1.9,1.3,2),(.25,2.7,-2.1,4),(.15,-4.3,-3.7,.5),(.1,7.1,5.3,3)))
def arena(x,y):
    base=np.where(y<0,-y*.085,-y*.085-.004*np.clip(y,0,60)**1.35);base=np.where(y<-3.2,.272+(-(y+3.2))*.03,base);seco=ss(-1.3,-2.6,y);return base+.03*nz(x,y,.55)*(.25+.75*seco)+.011*nz(x+5,y*1.6,2.7)*seco
xs=np.concatenate([-(np.geomspace(3,70,70)[::-1]),np.linspace(-2.95,2.95,520),np.geomspace(3,70,70)]);ys=np.concatenate([np.linspace(-9,1.6,900),np.geomspace(1.62,120,60)]);X,Y=np.meshgrid(xs,ys);Z=arena(X,Y)
# hoyitos, ondas del viento y huellas
seco=ss(-1.2,-2.4,Y);Z+=.0028*np.sin(Y*34+nz(X,Y,1.3)*3.2+X*5)*seco*ss(.1,.6,nz(X,Y,.8)*.5+.5)
for _ in range(260):
    a,b,r=rng.uniform(-2.6,2.6),rng.uniform(-6,-1.6),rng.uniform(.03,.085);d=np.hypot(X-a,Y-b)/r;m=d<2.4;Z[m]+=(-.13*np.exp(-d[m]**2*1.6)+.05*np.exp(-(d[m]-1.25)**2*6))*r*rng.uniform(.6,1.3)
def huella(px,py,a,iz):
    u=(X-px)*math.cos(a)+(Y-py)*math.sin(a);v=-(X-px)*math.sin(a)+(Y-py)*math.cos(a);u*=iz
    f=np.maximum(np.exp(-((u/.044)**2+((v+.075)/.05)**2)**1.6),np.exp(-(((u+.004)/.05)**2+((v-.055)/.062)**2)**1.6));f=np.maximum(f,.75*np.exp(-(((u-.012)/.028)**2+(v/.075)**2)**1.5))
    for i in range(5): f=np.maximum(f,.9*np.exp(-(((u-(-.038+i*.02))/.0115)**2+((v-(.137-.006*i**1.4))/.0145)**2)**1.4))
    rb=np.exp(-((np.hypot(u/.07,v/.155)-1)/.16)**2);return -.022*f+.007*rb
for i in range(8): Z+=huella(.62+.05*math.sin(i)+(.09 if i%2 else -.09)-.02*i,-3.9+i*.47,.12,1 if i%2 else -1)
S=D.materials.new('arena');S.use_nodes=True;n=N(S);pos=n.n('NewGeometry').outputs['Position'];g=n.ruido(900,2,.7,pos);g2=n.ruido(230,3,.7,pos);g3=n.ruido(2.2,4,.6,pos);moj=n.at('mojado')
c=n.mix(n.rampa(g,.32,.68),(.54,.37,.20),(.94,.76,.50));c=n.mix(n.ma('MULTIPLY',n.rampa(g3,.35,.7),.35),c,(.68,.51,.32));c=n.mix(n.ma('MULTIPLY',n.rampa(g2,.66,.74),.6),c,(.24,.16,.10));c=n.mix(n.ma('MULTIPLY',moj,.8),c,(.215,.145,.085));n.l(c,n.b.inputs['Base Color'])
q=n.n('MapRange',{'Value':moj,'To Min':.92,'To Max':.16});n.l(q.outputs[0],n.b.inputs['Roughness']);n.b.inputs['Specular IOR Level'].default_value=.45
h=n.ma('ADD',n.ma('MULTIPLY',g,.6),n.ma('MULTIPLY',g2,1.2));bu=n.n('Bump',{'Height':h,'Distance':.0035});n.l(n.ma('SUBTRACT',.75,n.ma('MULTIPLY',moj,.68)),bu.inputs['Strength']);n.l(bu.outputs[0],n.b.inputs['Normal'])
suelo=rejilla('suelo',X,Y,Z,S);SX,SY=X,Y
# ---------- mar
wy=np.concatenate([np.linspace(-1.7,3.4,330),np.geomspace(3.42,14,260),np.geomspace(14.1,900,230)]);wx=np.concatenate([-(np.geomspace(4.5,420,90)[::-1]),np.linspace(-4.4,4.4,300),np.geomspace(4.5,420,90)]);wX,wY=np.meshgrid(wx,wy);zS=arena(wX,wY)
A=D.materials.new('agua');A.use_nodes=True;n=N(A);tc=n.n('NewGeometry').outputs['Position'];dep=n.at('prof');fo=n.at('espuma')
c=n.mix(n.rampa(dep,.0,.55),(.30,.78,.70),(.02,.47,.52));c=n.mix(n.rampa(dep,.4,2.6),c,(.004,.20,.36));c=n.mix(n.rampa(dep,2.5,9),c,(.004,.075,.19))
map_=n.n('Mapping',{'Vector':tc,'Scale':(1,1,.2)}).outputs[0];wv=n.ruido(1.1,3,.5,map_,.35);dist=n.n('VectorMath',{0:map_},operation='ADD');n.l(n.n('CombineXYZ',{'X':wv,'Y':wv}).outputs[0],dist.inputs[1])
vo=n.n('TexVoronoi',{'Vector':dist.outputs[0],'Scale':7.5},feature='DISTANCE_TO_EDGE').outputs[0];vo2=n.n('TexVoronoi',{'Vector':dist.outputs[0],'Scale':19},feature='DISTANCE_TO_EDGE').outputs[0];gr=n.ruido(30,5,.7,map_,.5)
enc=n.ma('SUBTRACT',1,n.rampa(vo,.0,.16));enc2=n.ma('SUBTRACT',1,n.rampa(vo2,.0,.2));lace=n.ma('ADD',n.ma('MULTIPLY',enc,.55),n.ma('ADD',n.ma('MULTIPLY',enc2,.3),n.ma('MULTIPLY',gr,.38)))
ff=n.rampa(n.ma('ADD',fo,n.ma('SUBTRACT',lace,1.0)),.0,.34);c=n.mix(ff,c,(.93,.96,.96));n.l(c,n.b.inputs['Base Color'])
al=n.ma('MAXIMUM',ff,n.ma('ADD',.10,n.ma('MULTIPLY',n.rampa(dep,.0,.62),.9)));n.l(n.ma('MINIMUM',al,1),n.b.inputs['Alpha']);n.l(n.ma('ADD',.035,n.ma('MULTIPLY',ff,.6)),n.b.inputs['Roughness']);n.b.inputs['IOR'].default_value=1.33
r1=n.ruido(1.3,5,.55,map_,.45);r2=n.ruido(7,4,.55,map_,.9);hh=n.ma('ADD',r1,n.ma('MULTIPLY',r2,.22));hh=n.ma('ADD',hh,n.ma('MULTIPLY',ff,.10));bu=n.n('Bump',{'Height':hh,'Distance':.13,'Strength':.62});n.l(bu.outputs[0],n.b.inputs['Normal'])
mar=rejilla('mar',wX,wY,wX*0,A)
def agua(t):
    nivel=.045+.052*math.sin(t*1.15+.4)+.012*np.sin(wX*1.3+t*.5)+.010*np.sin(wX*3.1-t*.7);lejos=ss(1.2,9,wY);z=nivel*(1-.7*lejos);fo=np.zeros_like(wX)
    for a,l,ang,sp in((.10,11,.15,3.6),(.07,7,-.2,3.1),(.045,4.1,.35,2.4),(.022,2.3,-.5,1.8)):
        k=math.tau/l;z=z+a*lejos*np.sin(k*(wY*math.cos(ang)+wX*math.sin(ang))+sp*k*t*.9)*np.exp(-wY/260)
    for y0,am in((4.0,.20),(9.2,.40),(15.5,.42)):
        yc=y0-1.0*t+.5*np.sin(wX*.33+y0)+.18*np.sin(wX*1.05+y0*2);am_=am*(.72+.28*np.sin(wX*.4+y0*3))*ss(.3,3.2,yc);d=wY-yc;fr=np.where(d<0,np.exp(-(d/.30)**2),np.exp(-(d/1.15)**2));z=z+am_*fr
        rot=ss(.05,.5,.5+.5*np.sin(wX*.55+y0*1.7));fo=np.maximum(fo,rot*np.where(d<.1,np.exp(-((d+.12)/.34)**2),np.exp(-(d/.75)**2)*.86)*ss(.1,1.4,yc));fo=np.maximum(fo,.52*rot*ss(3.6,.5,d)*(d>0)*ss(12,5,wY))
    pr=z-zS;fo=np.maximum(fo,np.exp(-((pr-.012)/.017)**2)*1.02);fo=np.maximum(fo,.55*ss(.22,.03,pr)*(pr>0));fo=np.where(pr<0,0,fo);
    V=np.stack([wX,wY,z],-1);mar.data.vertices.foreach_set('co',V.ravel().astype('f'));atrib(mar,'prof',np.clip(pr,0,30));atrib(mar,'espuma',fo);mar.data.update()
    lim=.045+.052+.006;atrib(suelo,'mojado',ss(lim+.05,lim-.012,Z+.012*nz(SX,SY,3)));suelo.data.update()
# ---------- palmeras
hoja=mat('hoja',(.07,.21,.028),.42);n=N(hoja);r=n.n('ObjectInfo').outputs['Random'];gp=n.n('NewGeometry').outputs['Random Per Island'];c=n.mix(gp,(.045,.17,.018),(.20,.36,.05));c=n.mix(n.ma('MULTIPLY',r,.4),c,(.30,.32,.06));n.l(c,n.b.inputs['Base Color']);tr=n.n('BsdfTranslucent');n.l(c,tr.inputs[0]);mx=n.n('MixShader',{0:.35});n.l(n.b.outputs[0],mx.inputs[1]);n.l(tr.outputs[0],mx.inputs[2]);n.l(mx.outputs[0],n.t.nodes['Material Output'].inputs[0])
seca=mat('seca',(.36,.23,.10),.8);tr_=mat('tronco',(.30,.22,.15),.9);n=N(tr_);p=n.n('NewGeometry').outputs['Position'];z=n.ruido(14,5,.65,n.n('Mapping',{'Vector':p,'Scale':(3,3,.5)}).outputs[0]);n.l(n.mix(z,(.13,.095,.065),(.50,.40,.29)),n.b.inputs['Base Color']);bu=n.n('Bump',{'Height':z,'Distance':.02,'Strength':.8});n.l(bu.outputs[0],n.b.inputs['Normal'])
def fronda(L,cae,sem,M):
    r=np.random.default_rng(sem);V=[];F=[];K=44;pt=lambda u:Vector((L*u*(1-.16*u*u*cae),0,L*(.50*u-cae*.80*u*u)))
    for i in range(K):
        for q in range(3): a=q/3*math.tau;p=pt(i/(K-1));w=.022*(1-.8*i/K);V.append(p+Vector((0,math.cos(a)*w,math.sin(a)*w)))
    for i in range(K-1): F+=[(i*3+q,i*3+(q+1)%3,i*3+3+(q+1)%3,i*3+3+q) for q in range(3)]
    for i in range(5,120):
        u=i/120;p=pt(u);d=(pt(min(1,u+.01))-pt(u-.01)).normalized()
        for s in(-1,1):
            ll=L*.30*math.sin(min(1,u*1.05+.16)*math.pi)**.7*r.uniform(.82,1.1)+.05;ad=.55+.5*u+r.uniform(-.09,.09);dr=(d*ad+Vector((0,s*1,0))).normalized();ab=r.uniform(.38,.72);w=.021*r.uniform(.8,1.2);b=len(V)
            for k,(e,ww) in enumerate(((0,.35),(.3,1),(.65,.85),(1,.04))):
                c=p+dr*ll*e+Vector((0,0,.10*ll*e-ab*ll*e*e));V+=[c+d*w*ww+Vector((0,0,.006*ww)),c-d*w*ww]
                if k: F.append((b+k*2-2,b+k*2-1,b+k*2+1,b+k*2))
    return objeto('fronda',V,F,M)
def palmera(x,y,H,inc,giro,esc=1,nf=21):
    P=[];R=[];z0=float(arena(np.array(x),np.array(y)))
    for i in range(150):
        u=i/149;P.append((x+inc[0]*u**1.7,y+inc[1]*u**1.7,z0-.1+H*u));R.append((.135-.055*u+.09*math.exp(-u*16)+.011*((i%4)/3.))*esc)
    tubo('tronco',P,R,tr_,18);top=Vector(P[-1]);grupo=[]
    for i in range(nf):
        k=i/nf;c=lerp(.55,1.45,k);f=fronda(2.35*esc*rng.uniform(.88,1.1),c,int(rng.integers(1e6)),hoja if k<.93 else seca);f.location=top+Vector((0,0,.05));e=Matrix.Rotation(giro+i*2.39996,4,'Z')@Matrix.Rotation(-lerp(1.0,-.15,k)*.62,4,'Y')@Matrix.Rotation(rng.uniform(-.3,.3),4,'X');f.rotation_mode='QUATERNION';f.rotation_quaternion=e.to_quaternion();grupo.append((f,f.rotation_quaternion.copy(),rng.uniform(0,6)))
    for i in range(7):
        bpy.ops.mesh.primitive_uv_sphere_add(radius=.105*esc,segments=24,ring_count=14,location=top+Vector((math.cos(i*.9)*.17,math.sin(i*.9)*.17,-.13-.05*(i%2)))*1);o=bpy.context.object;o.scale=(1,1,1.22);o.data.materials.append(coco);bpy.ops.object.shade_smooth()
    return grupo
lerp=lambda a,b,k:a+(b-a)*k
coco=mat('coco',(.17,.24,.05),.45);FRN=palmera(-1.62,-.55,2.35,(.42,.6),.4,.78)+palmera(-3.6,-.9,2.5,(.3,.9),1.9,.85)
# ---------- costa lejana con selva
mo=mat('monte',(.05,.12,.04),.9);n=N(mo);p=n.n('NewGeometry').outputs['Position'];z=n.ruido(.22,6,.7,p);n.l(n.mix(z,(.05,.12,.07),(.17,.27,.13)),n.b.inputs['Base Color']);n.b.inputs['Emission Color'].default_value=(.35,.55,.75,1);n.b.inputs['Emission Strength'].default_value=.16
a=np.linspace(0,1,260);b=np.linspace(0,1,50);U,Vv=np.meshgrid(a,b);HX=60+U*330;HY=430+Vv*90;HZ=(np.sin(U*math.pi)**.6)*(20+13*nz(U*9,Vv*2,1)+2.2*nz(U*90,Vv*14,1))*np.sin(np.clip(Vv,0,1)*math.pi)**.5*ss(0,.35,U)-1;rejilla('monte',HX,HY,HZ,mo)
# ---------- valija
val=D.objects.new('valija',None);sc.collection.objects.link(val)
pc=mat('casco',(.20,.055,.62),.27,Coat_Weight=.6,Coat_Roughness=.12);n=N(pc);tx=n.n('TexCoord').outputs['Object'];z=n.ruido(420,2,.6,tx);bu=n.n('Bump',{'Height':z,'Distance':.0012,'Strength':.35});n.l(bu.outputs[0],n.b.inputs['Normal'])
neg=mat('goma',(.018,.017,.02),.55);met=mat('metal',(.75,.76,.79),.24,1);cre=mat('cierre',(.05,.03,.09),.5)
def casco():
    b=caja('casco',(.46,.245,.66),(0,0,.395),pc,.062,val);b.modifiers['b'].segments=9;return b
casco();caja('cierre',(.468,.014,.668),(0,.0,.395),cre,.005,val).modifiers['b'].segments=2
for i in range(-4,5):
    for y in(-.1235,.1235): caja('nerv',(.017,.013,.535),(i*.0445,y,.395),pc,.006,val)
for x in(-1,1):
    for z in(.082,.708):
        for y in(-.095,.095):
            bpy.ops.mesh.primitive_uv_sphere_add(radius=.05,segments=32,ring_count=20,location=(x*.187,y,z));o=bpy.context.object;o.scale=(1,.78,1);o.data.materials.append(neg);bpy.ops.object.shade_smooth();o.parent=val
    for y in(-.075,.075):
        for dx in(-.013,.013):
            bpy.ops.mesh.primitive_torus_add(major_radius=.021,minor_radius=.0095,location=(x*.17+dx,y,.031),rotation=(0,math.pi/2,0));o=bpy.context.object;o.data.materials.append(neg);bpy.ops.object.shade_smooth();o.parent=val
        caja('horq',(.05,.035,.032),(x*.17,y,.058),neg,.008,val)
    tubo('tubo',[(x*.10,.075,.70),(x*.10,.075,1.0)],.0085,met).parent=val
caja('mango',(.25,.032,.034),(0,.075,1.01),neg,.013,val);tubo('asa',[(-.075,-.02,.725),(-.07,-.02,.752),(-.04,-.02,.765),(.04,-.02,.765),(.07,-.02,.752),(.075,-.02,.725)],.010,neg).parent=val
def calco(n_,img,w,h,p,rot,par,M=None):
    m=mat(n_,(1,1,1),.35);n=N(m);t=n.n('TexImage');t.image=D.images.load(os.path.abspath(img));n.l(t.outputs[0],n.b.inputs['Base Color']);n.l(t.outputs[1],n.b.inputs['Alpha']);o=objeto(n_,[(-w/2,0,-h/2),(w/2,0,-h/2),(w/2,0,h/2),(-w/2,0,h/2)],[(0,1,2,3)],m,False);u=o.data.uv_layers.new();[setattr(u.data[i],'uv',q) for i,q in enumerate(((0,0),(1,0),(1,1),(0,1)))];o.location=p;o.rotation_euler=rot;o.parent=par;return o
calco('logo','img/logo_r.png',.225,.225,(0,-.1325,.42),(0,.10,0),val)
# etiqueta y sombrero de paja
tubo('cord',[(.075,-.02,.735),(.10,-.09,.70),(.125,-.135,.655)],.0028,cre).parent=val;caja('etiq',(.062,.004,.10),(.133,-.139,.607),mat('cuero',(.42,.17,.05),.5),.0018,val,(0,.12,0))
paja=mat('paja',(.74,.54,.27),.75);n=N(paja);tx=n.n('TexCoord').outputs['Object'];s1=n.n('SeparateXYZ',{0:tx});rad=n.ma('POWER',n.ma('ADD',n.ma('POWER',s1.outputs[0],2),n.ma('POWER',s1.outputs[1],2)),.5);an=n.ma('ARCTAN2',s1.outputs[1],s1.outputs[0]);tj=n.ma('MULTIPLY',n.ma('SINE',n.ma('ADD',n.ma('MULTIPLY',rad,900),n.ma('MULTIPLY',s1.outputs[2],700))),n.ma('SINE',n.ma('MULTIPLY',an,150)));n.l(n.mix(n.rampa(tj,-.7,.7),(.46,.29,.11),(.88,.69,.39)),n.b.inputs['Base Color']);bu=n.n('Bump',{'Height':tj,'Distance':.002,'Strength':.8});n.l(bu.outputs[0],n.b.inputs['Normal'])
prf=[(0,.115),(.035,.118),(.065,.112),(.083,.09),(.089,.05),(.092,.008),(.10,.0),(.13,-.004),(.165,-.006),(.20,.0),(.203,.003)];V=[];F=[];sg=96
for i,(r_,z_) in enumerate(prf):
    for k in range(sg): a_=k/sg*math.tau;V.append((r_*math.cos(a_),r_*math.sin(a_)*(1 if r_<.1 else .97),z_+(.016*math.sin(a_*2+.6)*max(0,(r_-.1)/.1))-(.02*math.exp(-(math.sin(a_)*r_/.02)**2) if i<3 else 0)))
for i in range(len(prf)-1): F+=[(i*sg+k,i*sg+(k+1)%sg,(i+1)*sg+(k+1)%sg,(i+1)*sg+k) for k in range(sg)]
som=objeto('sombrero',V,F,paja);sl=som.modifiers.new('s','SOLIDIFY');sl.thickness=.004;som.modifiers.new('u','SUBSURF').render_levels=1;som.parent=val;som.location=(.10,.055,1.02);som.rotation_euler=(.42,.30,.2)
ci=tubo('cinta',[(.0915*math.cos(a_),.0915*math.sin(a_),.022) for a_ in np.linspace(0,math.tau,60)],.0085,mat('cinta',(.80,.04,.22),.6),8);ci.scale=(1,1,1.5);ci.parent=som
# ---------- sombrilla, reposera, toalla
ux,uy=1.32,-1.95;uz=float(arena(np.array(ux),np.array(uy)));um=D.objects.new('um',None);sc.collection.objects.link(um);um.location=(ux,uy,uz);um.rotation_euler=(.10,-.16,0);tubo('palo',[(0,0,-.1),(0,0,2.18)],.019,mat('madera',(.62,.40,.20),.45)).parent=um
def tela(n_,c):
    m=mat(n_,c,.8);n=N(m);p=n.n('TexCoord').outputs['Object'];z=n.n('TexNoise',{'Vector':p,'Scale':300}).outputs[0];bu=n.n('Bump',{'Height':z,'Distance':.001,'Strength':.4});n.l(bu.outputs[0],n.b.inputs['Normal']);tr=n.n('BsdfTranslucent',{0:(*c,1)});mx=n.n('MixShader',{0:.42});n.l(n.b.outputs[0],mx.inputs[1]);n.l(tr.outputs[0],mx.inputs[2]);n.l(mx.outputs[0],n.t.nodes['Material Output'].inputs[0]);return m
tb,tn=tela('blanca',(.92,.90,.85)),tela('coral',(.93,.20,.10))
def gajo(k,M):
    V=[];F=[];p,q=14,12
    for i in range(p+1):
        for j in range(q+1):
            a_=(k+j/q)/10*math.tau;u=i/p;r_=1.12*u*(1-.055*math.sin(j/q*math.pi)*u);z_=2.16-.52*u**2.0-.035*math.sin(j/q*math.pi)*u;V.append((r_*math.cos(a_),r_*math.sin(a_),z_))
    for j in range(q+1): a_=(k+j/q)/10*math.tau;r_=1.12*(1-.055*math.sin(j/q*math.pi));V.append((r_*math.cos(a_)*1.005,r_*math.sin(a_)*1.005,2.16-.52-.035*math.sin(j/q*math.pi)-.085-.018*abs(math.sin(j/q*math.pi*3))))
    for i in range(p+1): F+=[(i*(q+1)+j,i*(q+1)+j+1,(i+1)*(q+1)+j+1,(i+1)*(q+1)+j) for j in range(q)]
    o=objeto('gajo',V,F,M);o.parent=um
for k in range(10): gajo(k,tb if k%2 else tn)
for k in range(10): a_=k/10*math.tau;tubo('var',[(1.11*u*math.cos(a_),1.11*u*math.sin(a_),2.15-.52*u*u) for u in np.linspace(0,1,9)],.005,met,6).parent=um
rx,ry=1.02,-1.55;rz=float(arena(np.array(rx),np.array(ry)));re=D.objects.new('re',None);sc.collection.objects.link(re);re.location=(rx,ry,rz);re.rotation_euler=(0,0,-.55);mdr=mat('madera2',(.55,.33,.15),.42)
for x in(-.27,.27):
    for a_,b_ in(((x,-.55,.02),(x,.42,.86)),((x,.42,.0),(x,-.38,.42)),((x,-.38,.42),(x,.12,.30))): tubo('l',[a_,b_],.017,mdr,8).parent=re
for a_ in((-.55,.02),(.42,.86),(-.38,.42),(.42,.01)): tubo('t',[(-.29,*a_),(.29,*a_)],.017,mdr,8).parent=re
ly=[(-.38,.42),(-.28,.31),(-.12,.25),(.05,.31),(.2,.52),(.34,.73),(.42,.86)]
for i in range(9): x0=-.25+i*.0556;V=[(x,a_,b_) for a_,b_ in ly for x in(x0,x0+.0556)];o=objeto('lona',V,[(j*2,j*2+1,j*2+3,j*2+2) for j in range(6)],tb if i%2 else mat('azul',(.05,.30,.55),.8));o.parent=re
# ---------- caracoles, estrella y piedritas
cr=[mat('nacar',(.90,.78,.66),.35),mat('rosa',(.86,.50,.40),.4),mat('gris',(.42,.38,.34),.6),mat('blanco',(.93,.91,.86),.4)]
def concha(x,y,s,M,g):
    V=[(0,0,0)];F=[];q,p=48,9
    for i in range(1,p+1):
        for j in range(q+1): a_=-1.15+2.3*j/q;u=i/p;V.append((math.sin(a_)*u,math.cos(a_)*u,.36*math.sin(min(1,u*1.0)*math.pi*.92)*math.cos(a_*.75)+.022*math.cos(j/q*math.tau*11)*u))
    F+=[(0,1+j+1,1+j) for j in range(q)]
    for i in range(p-1): F+=[(1+i*(q+1)+j,1+i*(q+1)+j+1,1+(i+1)*(q+1)+j+1,1+(i+1)*(q+1)+j) for j in range(q)]
    o=objeto('concha',V,F,M);o.scale=(s,s,s);o.location=(x,y,float(arena(np.array(x),np.array(y)))+.001);o.rotation_euler=(rng.uniform(-.2,.2),rng.uniform(-.2,.2),g)
for x,y,s,i,g in((-.52,-4.25,.042,0,.6),(-.40,-4.40,.026,1,2.1),(.46,-4.52,.034,3,-.8),(-.68,-3.7,.03,1,1.4),(.2,-2.2,.03,0,.3),(-.25,-1.9,.025,3,2.6),(.62,-4.2,.02,2,0)): concha(x,y,s,cr[i],g)
for _ in range(130):
    x,y,s=rng.uniform(-1.8,1.8),rng.uniform(-5,-.6),rng.uniform(.003,.011);bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=2,radius=s,location=(x,y,float(arena(np.array(x),np.array(y)))+s*.2));o=bpy.context.object;o.scale=(rng.uniform(.8,1.4),1,.6);o.rotation_euler=(0,0,rng.uniform(0,3));o.data.materials.append(cr[int(rng.integers(0,4))]);bpy.ops.object.shade_smooth()
es=mat('estrella',(.86,.27,.08),.75);V=[(0,0,.32)];F=[]
R1=100
for i in range(1,9):
    for j in range(R1): a_=j/R1*math.tau;u=i/8;br=(.36+.64*(abs(math.cos(a_*2.5))**2.6));V.append((math.cos(a_)*u*br,math.sin(a_)*u*br,.30*(1-u)**.8*(.55+.45*br)+.025*math.sin(u*40)*math.cos(a_*30)*(1-u)))
F+=[(0,1+j,1+(j+1)%R1) for j in range(R1)]
for i in range(7): F+=[(1+i*R1+j,1+(i+1)*R1+j,1+(i+1)*R1+(j+1)%R1,1+i*R1+(j+1)%R1) for j in range(R1)]
o=objeto('estrella',V,F,es);o.scale=(.085,)*3;o.location=(-.36,-3.98,float(arena(np.array(-.36),np.array(-3.98)))+.002);o.rotation_euler=(0,0,.4)
# ---------- avión
av=D.objects.new('avion',None);sc.collection.objects.link(av);bl=mat('bl',(.92,.93,.95),.25);ro=mat('ro',(.88,.05,.28),.3);u=np.linspace(0,1,40);tubo('fus',[(x*38-19,0,1.6*max(0,.18-x)**1.3*4) for x in u],[1.9*min(1,(x/.13)**.6 if x<.13 else ((1-x)/.10)**.55 if x>.90 else 1)+.02 for x in u],bl,28).parent=av
def ala(P,M,e=.25): V=[(a,b,c+s*e) for s in(-1,1) for a,b,c in P];o=objeto('ala',V,[(3,2,1,0),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)],M,False);o.parent=av
for s in(-1,1): ala([(4,s*1.5,-.7),(-4.5,s*18,.9),(-7,s*18,.9),(-3.5,s*1.5,-.7)],bl);ala([(-14.5,s*.6,1.2),(-18,s*6.5,1.6),(-19.5,s*6.5,1.6),(-18.5,s*.6,1.2)],bl,.12);tubo('mot',[(3.2,s*6,-1.7),(2.6,s*6,-1.7),(-.8,s*6,-1.7)],[.95,1.08,.7],ro,20).parent=av
objeto('cola',[(-13.5,-.15,1.6),(-18,-.15,7.6),(-20.5,-.15,7.6),(-18.8,-.15,1.4),(-13.5,.15,1.6),(-18,.15,7.6),(-20.5,.15,7.6),(-18.8,.15,1.4)],[(0,1,2,3),(7,6,5,4),(0,4,5,1),(1,5,6,2),(2,6,7,3)],ro,False).parent=av
ve=mat('vent',(.03,.05,.09),.1);[caja('v',(.32,.05,.45),(-12+i*.95,-1.87,.45),ve,.05,av) for i in range(26)]
# ---------- cielo con nubes y sol
w=D.worlds.new('w');sc.world=w;w.use_nodes=True;n=N(w);n.t=w.node_tree;bg=n.t.nodes['Background'];sk=n.n('TexSky');tt=[i.identifier for i in sk.bl_rna.properties['sky_type'].enum_items];sk.sky_type='MULTIPLE_SCATTERING' if 'MULTIPLE_SCATTERING' in tt else tt[-1];EL,AZ=math.radians(47),math.radians(-142)
sk.sun_elevation=EL;sk.sun_disc=False;sk.sun_rotation=AZ
gen=n.n('TexCoord').outputs['Generated'];sp=n.n('SeparateXYZ',{0:gen});zz=n.ma('ADD',n.ma('MAXIMUM',sp.outputs[2],0),.16);pv=n.n('CombineXYZ',{'X':n.ma('DIVIDE',sp.outputs[0],zz),'Y':n.ma('DIVIDE',sp.outputs[1],zz),'Z':0}).outputs[0]
mp=n.n('Mapping',{'Vector':pv,'Location':(3.1,1.7,0),'Scale':(1,1.0,1)}).outputs[0];nb=n.ruido(1.5,9,.56,mp,.02);nb2=n.ruido(1.5,9,.56,n.n('Mapping',{'Vector':mp,'Location':(.10,-.06,0)}).outputs[0],.02);mk=n.rampa(nb,.50,.635);so=n.rampa(n.ma('SUBTRACT',nb2,nb),-.02,.075);cn=n.mix(so,(8.2,8.4,8.7),(4.6,5.0,5.7));sm=n.n('Mix',data_type='RGBA',blend_type='MULTIPLY');sm.inputs[0].default_value=1;n.l(sk.outputs[0],sm.inputs[6]);sm.inputs[7].default_value=(.60,.84,1.06,1)
FS=n.n('Value');FS.outputs[0].default_value=1;esc=n.n('VectorMath',{0:sm.outputs[2]},operation='SCALE');n.l(FS.outputs[0],esc.inputs['Scale']);n.l(n.mix(n.ma('MULTIPLY',mk,.93),esc.outputs[0],cn),bg.inputs[0]);bg.inputs[1].default_value=.115
su=D.lights.new('sol','SUN');su.energy=5.8;su.angle=.0093;su.color=(1,.90,.74);so_=D.objects.new('sol',su);sc.collection.objects.link(so_);so_.rotation_euler=Vector((-.52,-.62,1.02)).to_track_quat('Z','Y').to_euler()
# ---------- cámara
ca=D.cameras.new('c');cam=D.objects.new('c',ca);sc.collection.objects.link(cam);sc.camera=cam;ca.sensor_fit='VERTICAL';ca.angle=math.radians(50);ca.clip_end=3000;ca.dof.use_dof=True;ca.dof.aperture_fstop=5.6;ca.dof.focus_distance=3.4
pol=[]
for _ in range(90): bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=1,radius=rng.uniform(.002,.006));o=bpy.context.object;o.data.materials.append(S2:=D.materials.get('gr') or mat('gr',(.62,.46,.27),.9));a_=rng.uniform(0,math.tau);pol.append((o,a_,rng.uniform(.5,1.5),rng.uniform(.8,2.0)))
VX,VY=-.05,-3.62;VZ=float(arena(np.array(VX),np.array(VY)))-.012
def escena(u):  # u = segundos desde que aparece la playa
    t=u+1.6;agua(t)
    for q,v in W4: q.default_value=t*v
    for f,q,p in FRN: f.rotation_quaternion=q@(Matrix.Rotation(.045*math.sin(t*1.5+p),4,'Y')@Matrix.Rotation(.05*math.sin(t*1.15+p*2),4,'X')).to_quaternion()
    d=u-.30;k=min(1,max(0,d/.24));b=0 if k<1 else .10*math.exp(-(d-.24)*8)*math.cos((d-.24)*24);val.location=(VX,VY,VZ+(1-k*k)*2.4);val.scale=(1+b*.4,1+b*.4,1-b);val.rotation_euler=(0,(1-k)*.25,.24)
    for o,a_,h,v in pol:
        q=d-.24;r_=.16+v*q*.55;z_=h*2.0*q-4.9*q*q;o.location=(VX+math.cos(a_)*r_,VY+math.sin(a_)*r_*.7,VZ+max(-.05,z_)) if q>0 and z_>0 else (0,-50,0)
    av.location=(-52+u*30,300,84+u*4.5);av.rotation_euler=(.10,-.17,.10)
    e=1-(1-min(1,u/1.1))**3;cam.location=(lerp(.30,-.03,e)+u*.02,lerp(-6.1,-7.15,e)+u*.035,lerp(1.75,1.22,e));al=Vector((lerp(0,0,e),0,lerp(2.6,1.86,e)));cam.rotation_euler=(al-cam.location).to_track_quat('-Z','Y').to_euler()
# ---------- render
r=sc.render;r.engine='CYCLES';c=sc.cycles;c.samples=SP;c.use_adaptive_sampling=True;c.adaptive_threshold=.03;c.use_denoising=True;c.denoiser='OPENIMAGEDENOISE';c.max_bounces=5;c.diffuse_bounces=2;c.glossy_bounces=2;c.transmission_bounces=2;c.transparent_max_bounces=6;c.caustics_reflective=c.caustics_refractive=False;r.use_persistent_data=True;r.resolution_x=W;r.resolution_y=W*16//9;r.image_settings.file_format='JPEG';r.image_settings.quality=96
if len(sys.argv)>5: r.threads_mode='FIXED';r.threads=int(sys.argv[5])
sc.view_settings.view_transform='AgX';sc.view_settings.look='AgX - Medium High Contrast';sc.view_settings.exposure=-.05
os.makedirs(out,exist_ok=True);import time
L=[i for q in FR.split('+') for i in range(*map(int,q.split(':')))] if ':' in FR else [round(float(x)*30) for x in FR.split(',')]
for i in L:
    p=f'{out}/p{i:04d}.jpg'
    if ':' in FR and os.path.exists(p): continue
    a_=time.time();escena(i/30);r.filepath=os.path.abspath(p);bpy.ops.render.render(write_still=True);print('CUADRO',i,round(time.time()-a_,1),flush=True)
