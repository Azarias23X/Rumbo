import sys; sys.argv=['x','A','200','1','-s']; s=open('escenas.py').read().split("def val(o,p)")[0].replace("LF=[int(float(x)*FPS) for x in sys.argv[5:]]","LF=[]")
exec(compile(s,'escenas.py','exec')); import json; from bpy_extras.object_utils import world_to_camera_view as w
ob=[o for o in bpy.data.objects if o.type=='EMPTY' and any(len(c.children)==0 and c.type=='CURVE' for c in o.children)][0]; Z=[]
for f in range(fa,fb):
    mover(f/FPS); bpy.context.view_layer.update(); p=[w(sc,cam,ob.matrix_world@Vector(v)) for v in ((0,0,.1),(0,2,.1))]; Z.append([round(p[0].x*1080,1),round((1-p[0].y)*1920,1),round((p[1].y-p[0].y)*1920/200,3)])
json.dump(Z,open('bat.json','w')); print(Z[80],Z[150],Z[-1])
