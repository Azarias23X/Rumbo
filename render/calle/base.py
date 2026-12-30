import bpy, math, random, os, sys, time
from mathutils import Vector, Euler
D=os.path.dirname(os.path.abspath(__file__)); FPS=24
def srgb(h):
    h=h.lstrip('#'); return tuple(((int(h[i:i+2],16)/255+.055)/1.055)**2.4 if int(h[i:i+2],16)>10 else int(h[i:i+2],16)/255/12.92 for i in (0,2,4))
def escena(w=720,spp=16,blur=True):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    sc=bpy.context.scene; sc.render.engine='CYCLES'; sc.render.fps=FPS; c=sc.cycles
    sc.render.resolution_x=w; sc.render.resolution_y=w*16//9; c.samples=spp; c.use_adaptive_sampling=True; c.adaptive_threshold=.06; c.adaptive_min_samples=6
    c.use_denoising=True; c.denoiser='OPENIMAGEDENOISE'; c.denoising_quality='FAST'
    c.max_bounces=4; c.diffuse_bounces=1; c.glossy_bounces=2; c.transmission_bounces=3; c.transparent_max_bounces=6; c.caustics_reflective=c.caustics_refractive=False
    c.sample_clamp_indirect=4; sc.render.use_persistent_data=True; sc.render.use_motion_blur=blur; sc.render.motion_blur_shutter=.5
    sc.view_settings.view_transform='Khronos PBR Neutral'
    sc.render.image_settings.file_format='JPEG'; sc.render.image_settings.quality=95
    return sc
def mundo(arriba,abajo,f=1):
    """cielo en degradado: ilumina y se refleja"""
    w=bpy.data.worlds.new('w'); bpy.context.scene.world=w; w.use_nodes=True; n=w.node_tree.nodes; l=w.node_tree.links
    tc=n.new('ShaderNodeTexCoord'); s=n.new('ShaderNodeSeparateXYZ'); r=n.new('ShaderNodeValToRGB'); m=n.new('ShaderNodeMapRange'); m.inputs[1].default_value=-.4; m.inputs[2].default_value=.8
    l.new(tc.outputs['Generated'],s.inputs[0]); l.new(s.outputs[2],m.inputs[0]); l.new(m.outputs[0],r.inputs[0]); r.color_ramp.elements[0].color=(*srgb(abajo),1); r.color_ramp.elements[1].color=(*srgb(arriba),1)
    l.new(r.outputs[0],n['Background'].inputs[0]); n['Background'].inputs[1].default_value=f
def mat(c='#ffffff',ro=.35,me=0,coat=0,em=0,img=None,ec=None,alpha=False,trans=0):
    m=bpy.data.materials.new('m'); m.use_nodes=True; b=m.node_tree.nodes['Principled BSDF']; I=b.inputs
    I['Base Color'].default_value=(*srgb(c),1); I['Roughness'].default_value=ro; I['Metallic'].default_value=me; I['Coat Weight'].default_value=coat; I['Coat Roughness'].default_value=.08; I['Transmission Weight'].default_value=trans
    if em: I['Emission Color'].default_value=(*srgb(ec or c),1); I['Emission Strength'].default_value=em
    if img:
        t=m.node_tree.nodes.new('ShaderNodeTexImage'); t.image=bpy.data.images.load(img,check_existing=True); t.extension='EXTEND'; L=m.node_tree.links
        L.new(t.outputs[0],I['Base Color'])
        if em: L.new(t.outputs[0],I['Emission Color'])
        if alpha: L.new(t.outputs[1],I['Alpha'])
    return m
def grad(c0,c1,ro=.28,coat=1,em=0,eje='X',a=-1,b=1,me=0):
    """material con degradado en coordenadas del objeto"""
    m=mat('#ffffff',ro,me,coat); N=m.node_tree; tc=N.nodes.new('ShaderNodeTexCoord'); s=N.nodes.new('ShaderNodeSeparateXYZ'); mr=N.nodes.new('ShaderNodeMapRange'); r=N.nodes.new('ShaderNodeValToRGB'); L=N.links
    cs=[c0,c1] if isinstance(c0,str) else c0
    e=r.color_ramp.elements; e[0].color=(*srgb(cs[0]),1); e[1].color=(*srgb(cs[-1]),1)
    if len(cs)==3: x=e.new(.5); x.color=(*srgb(cs[1]),1)
    mr.inputs[1].default_value=a; mr.inputs[2].default_value=b
    L.new(tc.outputs['Object'],s.inputs[0]); 
    if eje=='XY':
        ad=N.nodes.new('ShaderNodeMath'); ad.operation='SUBTRACT'; L.new(s.outputs[0],ad.inputs[0]); L.new(s.outputs[1],ad.inputs[1]); L.new(ad.outputs[0],mr.inputs[0])
    else: L.new(s.outputs['XYZ'.index(eje)],mr.inputs[0])
    L.new(mr.outputs[0],r.inputs[0]); B=N.nodes['Principled BSDF']; L.new(r.outputs[0],B.inputs['Base Color'])
    if em: L.new(r.outputs[0],B.inputs['Emission Color']); B.inputs['Emission Strength'].default_value=em
    return m
def obj(me,m=None,loc=(0,0,0),rot=(0,0,0),padre=None):
    o=bpy.data.objects.new('o',me); bpy.context.scene.collection.objects.link(o); o.location=loc; o.rotation_euler=rot
    if m: me.materials.append(m)
    if padre: o.parent=padre
    return o
def vacio(loc=(0,0,0),padre=None):
    o=bpy.data.objects.new('e',None); bpy.context.scene.collection.objects.link(o); o.location=loc
    if padre: o.parent=padre
    return o
def contorno(w,h,r,n=10):
    p=[]
    for cx,cy,a in ((w/2-r,h/2-r,0),(-w/2+r,h/2-r,90),(-w/2+r,-h/2+r,180),(w/2-r,-h/2+r,270)):
        for i in range(n+1): t=math.radians(a+90*i/n); p.append((cx+r*math.cos(t),cy+r*math.sin(t)))
    return p
def placa(w,h,d,r,m,frente=None,bisel=.02,**k):
    """caja redondeada, frente hacia +Z; el frente lleva textura con UV de 0 a 1"""
    P=contorno(w,h,r); n=len(P); V=[(x,y,d/2) for x,y in P]+[(x,y,-d/2) for x,y in P]
    F=[list(range(n)),list(range(2*n-1,n-1,-1))]+[(i,n+i,n+(i+1)%n,(i+1)%n) for i in range(n)]
    me=bpy.data.meshes.new('p'); me.from_pydata(V,[],F); me.update(); o=obj(me,m,**k)
    for f in me.polygons[2:]: f.use_smooth=True
    if bisel: b=o.modifiers.new('b','BEVEL'); b.width=bisel; b.segments=3; b.limit_method='ANGLE'; b.angle_limit=math.radians(50)
    if frente: cara(w-bisel*2,h-bisel*2,max(.001,r-bisel),frente,loc=(0,0,d/2+.0015),padre=o)
    return o
def cara(w,h,r,m,**k):
    P=contorno(w,h,r); me=bpy.data.meshes.new('c'); me.from_pydata([(x,y,0) for x,y in P],[],[list(range(len(P)))]); u=me.uv_layers.new()
    for l in me.loops: x,y=P[l.vertex_index]; u.data[l.index].uv=(x/w+.5,y/h+.5)
    return obj(me,m,**k)
def cil(r,d,m,bisel=.02,n=64,**k):
    P=[(r*math.cos(2*math.pi*i/n),r*math.sin(2*math.pi*i/n)) for i in range(n)]; V=[(x,y,d/2) for x,y in P]+[(x,y,-d/2) for x,y in P]
    me=bpy.data.meshes.new('y'); me.from_pydata(V,[],[list(range(n)),list(range(2*n-1,n-1,-1))]+[(i,n+i,n+(i+1)%n,(i+1)%n) for i in range(n)]); o=obj(me,m,**k)
    for f in me.polygons[2:]: f.use_smooth=True
    b=o.modifiers.new('b','BEVEL'); b.width=bisel; b.segments=3; b.limit_method='ANGLE'; b.angle_limit=math.radians(50); return o
def aro(R,r,m,**k):
    bpy.ops.mesh.primitive_torus_add(major_radius=R,minor_radius=r,major_segments=96,minor_segments=20); o=bpy.context.object; o.data.materials.append(m); bpy.ops.object.shade_smooth()
    o.location=k.get('loc',(0,0,0)); o.rotation_euler=k.get('rot',(0,0,0)); o.parent=k.get('padre'); return o
def esfera(r,m,**k):
    bpy.ops.mesh.primitive_uv_sphere_add(radius=r,segments=48,ring_count=24); o=bpy.context.object; o.data.materials.append(m); bpy.ops.object.shade_smooth(); o.location=k.get('loc',(0,0,0)); o.parent=k.get('padre'); return o
def prisma(P,d,m,bisel=.015,**k):
    n=len(P); V=[(x,y,d/2) for x,y in P]+[(x,y,-d/2) for x,y in P]; me=bpy.data.meshes.new('q'); me.from_pydata(V,[],[list(range(n)),list(range(2*n-1,n-1,-1))]+[(i,n+i,n+(i+1)%n,(i+1)%n) for i in range(n)]); me.update(); o=obj(me,m,**k)
    b=o.modifiers.new('b','BEVEL'); b.width=bisel; b.segments=3; return o
def letras(t,s,m,d=.1,peso=800,alin='CENTER',**k):
    c=bpy.data.curves.new('t','FONT'); c.body=t; c.size=s; c.extrude=d/2; c.bevel_depth=.008*s; c.bevel_resolution=2; c.align_x=alin; c.align_y='CENTER'; c.space_character=.96; c.font=bpy.data.fonts.load(f'{D}/pjs{peso}.ttf',check_existing=True); return obj(c,m,**k)
def luz(loc,e,s=3,c='#ffffff',hacia=(0,0,0)):
    l=bpy.data.lights.new('l','AREA'); l.energy=e; l.size=s; l.color=srgb(c); o=bpy.data.objects.new('l',l); bpy.context.scene.collection.objects.link(o); o.location=loc; o.rotation_euler=(Vector(hacia)-Vector(loc)).to_track_quat('-Z','Y').to_euler(); return o
def camara(lente=50,f=2.8):
    c=bpy.data.cameras.new('c'); c.lens=lente; c.sensor_fit='VERTICAL'; c.sensor_height=36; o=bpy.data.objects.new('c',c); bpy.context.scene.collection.objects.link(o); bpy.context.scene.camera=o
    if f: c.dof.use_dof=True; c.dof.aperture_fstop=f
    return o
def mira(o,pos,a,rz=0,foco=None):
    o.location=pos; q=(Vector(a)-Vector(pos)).to_track_quat('-Z','Y'); e=q.to_euler(); o.rotation_euler=(q.to_matrix()@Euler((0,0,rz)).to_matrix()).to_euler(); o.data.dof.focus_distance=foco or (Vector(a)-Vector(pos)).length
def glb(n,padre=None,s=1):
    a=set(bpy.data.objects); bpy.ops.import_scene.gltf(filepath=f'{D}/glb/{n}.glb'); r=vacio(padre=padre); r.scale=(s,s,s)
    for o in set(bpy.data.objects)-a-{r}:
        if o.parent is None: o.parent=r
    return r
# curvas de tiempo
cl=lambda x,a=0,b=1:max(a,min(b,x)); lerp=lambda a,b,k:a+(b-a)*k
out=lambda x:1-(1-cl(x))**3; expo=lambda x:1 if x>=1 else 1-2**(-10*cl(x)); 
def io(x): x=cl(x); return 4*x**3 if x<.5 else 1-(-2*x+2)**3/2
def back(x,s=1.7): x=cl(x); return 1+(s+1)*(x-1)**3+s*(x-1)**2
def kf(t,F,e=io):
    if t<=F[0][0]: return F[0][1]
    for (a,A),(b,B) in zip(F,F[1:]):
        if t<b:
            k=e((t-a)/(b-a)); return tuple(lerp(x,y,k) for x,y in zip(A,B)) if isinstance(A,tuple) else lerp(A,B,k)
    return F[-1][1]
def correr(sc,nombre,dur,mover,args):
    """escribe claves en cada cuadro (para el desenfoque de movimiento) y renderiza: args = cuadros sueltos o 'todo'"""
    n=round(dur*FPS); sale=f'{D}/r/{nombre}'; os.makedirs(sale,exist_ok=True); vistos={}
    for i in range(-1,n+1):
        mover(i/FPS)
        for o in bpy.data.objects:
            v=(tuple(o.location),tuple(o.rotation_euler),tuple(o.scale),o.hide_render)
            if o not in vistos: vistos[o]=[]
            vistos[o].append(v)
        cam=sc.camera.data; vistos.setdefault('foco',[]).append(cam.dof.focus_distance)
    for o,v in vistos.items():
        if o=='foco':
            for i,x in enumerate(v): sc.camera.data.dof.focus_distance=x; sc.camera.data.dof.keyframe_insert('focus_distance',frame=i)
            continue
        for j,p in enumerate(('location','rotation_euler','scale','hide_render')):
            if any(x[j]!=v[0][j] for x in v):
                for i,x in enumerate(v): setattr(o,p,x[j]); o.keyframe_insert(p,frame=i)
    sueltos=[int(float(a)*FPS) for a in args] if args else range(n); pre='p' if args else 'f'
    for i in sueltos:
        f=f'{sale}/{pre}{i+1:04d}.jpg'
        if not args and os.path.exists(f): continue
        sc.frame_set(i+1); t=time.time(); sc.render.filepath=f; bpy.ops.render.render(write_still=True); print('T',nombre,i,round(time.time()-t,1),flush=True)
