# Propósitos 2027: bl/bin/python prop.py A|B|C|Z ancho muestras (desde hasta | -s t1 t2 …)
import os,sys
D0=os.path.dirname(os.path.abspath(__file__)); K='/home/user/Rumbo/render/kanban3d/escenas.py'; S=open(K).read()
exec(compile(S[:S.index('def A():')].replace('/t_kanban.json','/t.json'),'cab','exec'))
FE=['#ffd23c','#ff6a3d','#ff5fa8','#84e0b6','#8cc6ff','#ffffff']
def cam_(t,Q,B,**k): mira(cam,kf(t,Q,io),kf(t,B,io),**k)

def A():
    """noche del 31: la lista de siempre y el 7 que saca al 6"""
    mundo('#6a5590','#2a1d40',.8); placa(80,80,.4,1,mat('#3b2a55',.42,coat=.25),loc=(0,0,-.22),bisel=0); luz((-9,10,13),4300,4,'#ffe2b8',(0,-1,0)); luz((11,-6,9),520,5,'#ff7fb4',(0,-1,0)); luz((0,-12,15),620,10,'#a9b8ff')
    li=vacio(); placa(8.7,9.4,.1,.14,mat('#fffaf0',.8),frente=mat(ro=.8,img=D+'/tx/lista.jpg'),bisel=.01,padre=li)
    dg=[]
    for i,(c,x) in enumerate((('2',-3.5),('0',-1.18),('2',1.18),('6',3.45),('7',3.45))):
        o=letras(c,4.2,mat(['#ff7a3d','#ff5a6a','#f0408f','#8f8a9c','#ffd23c'][i],.22,coat=1,em=.12),1.0); dg.append((o,x))
    lp=vacio(); cil(.17,5.4,mat('#ffc22e',.35,coat=.6),n=6,rot=(0,pi/2,0),padre=lp); cil(.18,.45,mat('#ff8fb3',.6),rot=(0,pi/2,0),loc=(-2.9,0,0),padre=lp)
    bo=[(esfera(r,mat(c,.15,coat=1,me=.35)),x,y,r) for r,c,x,y in ((.95,'#ff5fa8',-5.0,-7.7),(.62,'#ffd23c',5.0,-7.9),(.5,'#8cc6ff',-4.9,6.4),(.75,'#ff8a4d',5.2,7.0))]
    suelo=papelitos(60,FE,.24); [o.__setitem__('q',(lambda x,y:[x,y if y>1.9 or y<-8 else 6+abs(y)%3.5,i])(R.uniform(-5.6,5.6),R.uniform(-9.8,9.8))) for i,o in enumerate(suelo)]; cf=papelitos(90,FE,.24)
    tg=T[2][0]+.30; te=4.72
    def m(t):
        k=t-tg; j=math.exp(-max(0,k)*7)*sin(max(0,k)*30) if k>0 else 0
        P(li,0,-3.0,.05+abs(j)*.25,rz=-.035+j*.012)
        for i,(o,x) in enumerate(dg[:3]): P(o,x,4.0,.65+abs(j)*.5*(i+1)/3,rx=.02*sin(t*2+i),rz=(-.05,.03,-.02)[i]+j*.05)
        o,x=dg[3]
        if k<0: P(o,x,4.0,.65,rz=.04+.05*sin(t*9)*cl((t-T[1][0])/.4))
        else: P(o,x+9*k,4.0-2.2*k-3*k*k,.65+11*k-6*k*k,rx=5*k,ry=7*k,rz=-6*k,s=1 if k<1.1 else 0)
        o,x=dg[4]; q=cl((k+.26)/.26); sq=math.exp(-max(0,k)*8)*cos(max(0,k)*26) if k>0 else 0
        P(o,x,4.0+(1-q)*2,lerp(19,.65,q*q)+abs(j)*.5,rx=(1-q)*1.6,rz=-.05+(1-q)*.8+j*.06,s=(1+.10*sq,1+.10*sq,1-.25*sq) if k>-.26 else 0)
        P(lp,3.9,-7.2,.2,rz=1.05+j*.02)
        for i,(o,x,y,r) in enumerate(bo): P(o,x+j*.05,y,r)
        for o in suelo:
            a,b,c=o['q']; kk=max(0,k); L=math.hypot(a-3.4,b-4)+.6; w=0 if k<0 else out(k/.5)*min(2.2,6/L); P(o,a+(a-3.4)/L*w,b+(b-4)/L*w,.18+(0 if k<0 else 2.4/L*max(0,sin(min(pi,k*6)))),rx=.15,rz=c+w)
        volar(cf,t,tg,(3.3,4,1),11,6,2.4)
        cam_(t,[(0,(-2.6,-7.5,23.5)),(tg-.2,(-.8,-3.0,26.8)),(tg+.5,(1.0,-2.2,26.2)),(te,(-.4,-6.0,21.5))],[(0,(0,.2,0)),(tg-.2,(0,.1,0)),(tg+.5,(.2,.3,0)),(te,(-.3,-2.4,0))],rz=.004*sin(t*2)+(math.exp(-k*6)*sin(k*42)*.022 if k>0 else 0))
    return 0,te,m

def B():
    """lo que le falta: día, hora y plan de repuesto"""
    mundo('#fff6e8','#dcc7a4',.7); cam.data.dof.aperture_fstop=.16; placa(80,80,.4,.1,mat('#efe2cb',.85),loc=(0,0,-.3),bisel=0); luz((-9,11,14),2900,3.2,'#ffe4be',(0,-1,0)); luz((10,-6,13),800,8,'#ffc9dc')
    g=nota('gym.jpg',8.6,3.5,.55); tp=t0=4.72; tag=vacio()
    pa=placa(3.5,1.25,.34,.3,mat('#8d879c',.4,coat=.3),bisel=.06,padre=tag); letras('DESEO',.78,mat('#ffffff',.35),.1,loc=(0,-.01,.21),padre=tag)
    a2=vacio(padre=tag); a2.rotation_euler=(pi,0,0); placa(3.5,1.25,.02,.3,mat('#13a34a',.35,coat=.4),bisel=.0,padre=a2,loc=(0,0,.185)); letras('PLAN',.86,mat('#ffffff',.35),.1,loc=(0,-.01,.24),padre=a2)
    Y=[-.55,-3.25,-5.95]; hu=[]; fi=[]; ic=[]
    for i in range(3):
        v=vacio(); tubo([(x,y,0) for x,y in contorno(8.7,2.3,.5)],.05,mat('#b9a37e',.6),padre=v); letras('?',1.5,mat('#c9b48f',.6),.08,peso=800,loc=(0,0,.06),padre=v); hu.append(v)
        f=vacio(); placa(8.9,2.45,.42,.5,mat('#fffdf8',.5,coat=.15),bisel=.08,padre=f); cara(6.3,2.1,.1,mat(ro=.6,img=f'{D}/tx/f{i}.jpg'),loc=(1.12,0,.225),padre=f); fi.append(f); w=vacio(padre=f); w.location=(-3.2,0,.25); ic.append(w)
    placa(1.7,1.7,.4,.25,mat('#ffffff',.35,coat=.6),bisel=.07,padre=ic[0],loc=(0,-.05,.15)); placa(1.72,.55,.44,.2,mat('#ff4a4a',.3,coat=1),bisel=.07,padre=ic[0],loc=(0,.58,.17)); letras('7',.95,mat('#2b2030',.4),.08,padre=ic[0],loc=(0,-.32,.38)); [cil(.07,.4,mat('#5a5266',.3,me=.8),bisel=.02,rot=(pi/2,0,0),padre=ic[0],loc=(x,.85,.25)) for x in (-.45,.45)]
    cil(.92,.4,mat('#ffc22e',.25,coat=1),bisel=.08,padre=ic[1],loc=(0,0,.15)); cil(.74,.06,mat('#fffdf6',.4),bisel=.01,padre=ic[1],loc=(0,0,.37)); hm=[vacio((0,0,.44+.05*i),ic[1]) for i in (0,1)]; placa(.13,.46,.05,.04,mat('#2b2030',.4),bisel=.01,padre=hm[0],loc=(0,.2,0)); placa(.09,.64,.05,.03,mat('#ff4a4a',.4),bisel=.01,padre=hm[1],loc=(0,.28,0)); cil(.09,.16,mat('#2b2030',.4),bisel=.02,padre=ic[1],loc=(0,0,.5))
    cil(.92,.4,mat('#2f7df6',.25,coat=1),bisel=.08,padre=ic[2],loc=(0,0,.15)); fl=mat('#ffffff',.35); tubo([(.5*cos(a),.5*sin(a),.42) for a in [math.radians(60+i*10) for i in range(29)]],.085,fl,False,padre=ic[2]); prisma([(-.3,0),(.3,0),(0,.42)],.12,fl,padre=ic[2],loc=(.5,-.12,.42),rot=(0,0,.1))
    tk=[boton(.52) for _ in range(3)]; cf=papelitos(80,FE[:5],.24); tv=T[10][1]-.42
    def m(t):
        k=spring(t-t0+.05,9,7); j=math.exp(-max(0,t-tv)*7)*sin(max(0,t-tv)*32) if t>tv else 0
        P(g,0,3.05,lerp(9,.12,cl(k,0,1.04))+abs(j)*.3,rx=(1-k)*.8,rz=-.03+(1-k)*.5+j*.015)
        kt=spring(t-T[4][1]+.1,10,7) if t>T[4][1]-.1 else 0; vu=io((t-tv+.22)/.3); P(tag,2.6,1.35,.75+2.2*sin(pi*vu),rx=pi*vu,rz=(-.09 if vu<.5 else .09) ,s=max(0,kt)*(1+.25*sin(pi*vu)+.12*abs(j)))
        for i in range(3):
            a=T[5][0]+.12+i*.32; s=spring(t-a,11,7) if t>a else 0; e=T[6+i][0]-.12; q=cl((t-e)/.34); q3=1-(1-q)**3; im=math.exp(-max(0,t-e-.3)*8)*sin(max(0,t-e-.3)*30) if t>e+.3 else 0
            P(hu[i],0,Y[i],.02,s=max(0,s) if q<.95 else 0)
            P(fi[i],(1-q3)*(-1)**i*7,Y[i]-(1-q3)*2,lerp(9,.25,q3)+abs(im)*.4,rx=(1-q3)*-1.2,ry=(1-q3)*(-1)**i*1.6,rz=(1-q3)*.6+im*.02,s=1 if q>0 else 0)
            z=t-T[9][0]-.1-i*.28; d=spring(z,12,7) if z>0 else 0; P(tk[i],4.15,Y[i]+.95,.75,rz=(1-cl(z/.3))*2,s=max(0,d))
        ic[0].rotation_euler=(0,0,.06*sin(t*3)); ic[2].rotation_euler=(0,0,-6.283*io((t-T[8][0]-.1)/.8)); u=io((t-T[7][0]+.05)/.9); hm[1].rotation_euler=(0,0,-lerp(0,2*pi*2.5,u)); hm[0].rotation_euler=(0,0,-lerp(pi*2*.55,pi*2*(18.5/12),u))
        volar(cf,t,tv,(2.6,1.4,1),10,6,2.2)
        cam_(t,[(t0,(-2.4,-1.0,17.5)),(T[4][1],(-.8,-1.6,22)),(T[6][0]-.1,(.4,-3.4,27.2)),(T[8][1],(1.6,-3.8,26.4)),(T[9][0]+.3,(-.4,-3,27.2)),(T[11][0]-.2,(-1.4,-2.0,25.6))],[(t0,(0,2.4,0)),(T[4][1],(0,1.6,0)),(T[6][0]-.1,(0,-.2,0)),(T[8][1],(0,-.6,0)),(T[9][0]+.3,(0,0,0)),(T[11][0]-.2,(0,.1,0))],rz=.004*sin(t*1.8)+j*.01)
    return t0,T[11][0]-.25,m

def C():
    """la app de verdad"""
    mundo('#fff4f6','#ff9fc0',.95); cam.data.dof.aperture_fstop=.16; placa(80,80,.4,.1,mat('#ffc3d6',.7),loc=(0,0,-3.2),bisel=0); luz((-9,10,14),2300,3.5,'#fff0dc',(0,-2,0)); luz((10,-2,10),1100,5,'#ff8ab0',(0,-2,0))
    dc=[(esfera(r,mat(c,.25,coat=1),loc=l),l) for r,c,l in ((1.5,'#ff8a5a',(-5.2,-7.4,-1.6)),(1.0,'#ff5f9e',(5.3,-1.5,-1.9)),(.6,'#ffd23c',(-4.9,.8,-2.2)),(.8,'#8cc6ff',(5.0,-8.6,-1.2)))]
    f=vacio(); W,H=7.2,15.48; placa(W+.5,H+.5,.8,1.0,mat('#1b1722',.2,me=.6,coat=1),bisel=.14,padre=f); tubo([(x,y,0) for x,y in contorno(W+.5,H+.5,1.0)],.09,mat('#cfc6d6',.18,me=1),padre=f,loc=(0,0,.12))
    def pantalla(n):
        mm=mat('#000000',.35,em=1,img=f'{D}/tx/{n}'); b=mm.node_tree.nodes['Principled BSDF']; [mm.node_tree.links.remove(l) for l in list(mm.node_tree.links) if l.to_socket==b.inputs['Base Color']]; return mm
    pt=[cara(W,H,.78,pantalla(n+'.png'),loc=(0,0,.41),padre=f) for n in ('ph0','ph1','ph2')]
    av=vacio(padre=f); placa(7.5,1.98,.26,.5,mat('#ffffff',.4,coat=.3),bisel=.06,padre=av); cara(7.2,1.8,.42,pantalla('aviso.png'),loc=(0,0,.14),padre=av)
    ck=boton(.55,padre=f); ra=vacio(padre=f); placa(3.9,1.25,.34,.55,mat('#ff8a1f',.3,coat=.7),bisel=.07,padre=ra); letras('5 seguidos',.62,mat('#ffffff',.35),.08,loc=(0,-.01,.21),padre=ra)
    cf=papelitos(70,FE[:5],.24); t4=T[11][0]-.25; c1=T[12][1]+.12; ta=T[13][0]-.08; tc=T[14][0]+.55; tr=T[15][0]-.05
    def m(t):
        for i,(o,l) in enumerate(dc): o.location=(l[0],l[1]+.25*sin(t*1.3+i*2),l[2])
        k=spring(t-t4-.02,6.5,5); w=math.exp(-max(0,t-ta)*6)*sin(max(0,t-ta)*42)*.025 if t>ta else 0; w+=math.exp(-max(0,t-tc)*7)*sin(max(0,t-tc)*34)*.02 if t>tc else 0
        P(f,0,-3.75-(1-k)*12,0,rx=-.08+(1-k)*.5,ry=kf(t,[(t4,.75),(t4+.9,-.2),(c1,-.12),(ta+.5,.12),(T[16][0],-.1)])+w,rz=(1-k)*.25+w)
        s=0 if t<c1 else 1 if t<tc else 2
        for i,o in enumerate(pt): o.hide_render=i!=s; o['oculto']=i!=s
        ka=spring(t-ta,9,6) if t>ta else 0; sa=1-io((t-T[14][0]-.05)/.3); P(av,0,lerp(9.4,5.6,cl(ka,0,1.1))+(1-sa)*3,1.5,s=(1.08*sa) if t>ta else 0)
        kc=t-tc; q=cl((kc+.16)/.16); P(ck,-2.92,2.80,lerp(8,.62,q*q),s=(1-.0) if kc>-.16 else 0,rx=(1-q)*2)
        kr=spring(t-tr,10,6) if t>tr else 0; P(ra,1.75,1.15,1.3,rz=.07,rx=(1-cl(kr,0,1.1))*1.4,s=max(0,kr))
        volar(cf,t,tc,(-2.6,-1.0,1),8,6,2.0)
        cam_(t,[(t4,(3.0,-5,24)),(t4+.75,(-1.0,-3.4,22.5)),(c1,(-.6,-3.6,21.5)),(ta+.3,(.8,-1.8,25.6)),(tc-.15,(-1.4,-1.8,22.4)),(T[16][0],(1.0,-1.4,23.2))],[(t4,(0,0,0)),(t4+.75,(0,-.75,0)),(c1,(0,-.85,0)),(ta+.3,(0,0,0)),(tc-.15,(-.35,.2,0)),(T[16][0],(0,.2,0))],foco=kf(t,[(t4,24),(t4+.75,22),(c1,21.2),(ta+.3,25),(tc-.15,21.6)]))
    return t4,T[16][0]-.18,m

def Z():
    """2027 y la marca"""
    mundo('#ff9a70','#b0307a',.55); cam.data.dof.aperture_fstop=.13; fd=placa(90,90,.4,.1,grad(['#ff7a3a','#f0307f','#8a3cf0'],None,.6,0,eje='XY',a=-15,b=15),loc=(0,0,-3),bisel=0); fd.rotation_euler=(0,0,-.35); luz((-8,10,13),2600,3,'#fff2e0',(0,2,0)); luz((9,-4,10),1200,5,'#ff9ad0',(0,0,0))
    ic=vacio(); placa(3.4,3.4,.7,.8,mat('#ff6a4a',.2,coat=1),frente=mat(ro=.5,coat=.15,em=.45,img=D+'/tx/icon.png'),bisel=.1,padre=ic); L=letras('Rumbo',2.65,mat('#ffffff',.4,coat=.3,em=1),.45)
    nu=vacio(); dg=[]
    for c,x,co in (('2',-3.5,'#ffffff'),('0',-1.18,'#ffffff'),('2',1.18,'#ffffff'),('7',3.45,'#ffd23c')): dg.append((letras(c,4.2,mat(co,.25,coat=1,em=.35),1.0,padre=nu),x))
    fo=[(nota(f'q{i}.jpg',2.5,2.15,.5),x,y,z,g) for i,x,y,z,g in ((0,-3.3,5.3,.6,.25),(1,3.4,4.6,.2,-.25),(2,-3.7,-5.9,-1.4,.2),(3,3.6,-6.0,-1.2,.25),(4,-3.3,-8.5,.4,-.2),(5,3.3,-8.7,-.6,.2),(6,.1,-7.5,-1.6,-.1))]; cf=papelitos(90,FE,.24); tk=[boton(.44) for _ in fo]; t6=T[16][0]-.18; t7=T[18][0]-.22
    def m(t):
        k=t-t6; u=io((t-t7)/.6)
        P(nu,0,lerp(.4,7.0,u),lerp(1.6,.6,u),s=lerp(.86,.62,u),ry=.08*sin(t*1.3))
        for i,(o,x) in enumerate(dg): s=spring(k-.03-i*.06,9,6); P(o,x,.0+.12*sin(t*2.4+i),0,rx=(1-cl(s,0,1.1))*-2,rz=(-.05,.04,-.03,.06)[i],s=max(0,s))
        a=t-t7-.15; s=spring(a,8,6) if a>0 else 0; P(ic,0,2.75,1.2+.1*sin(t*2),ry=(1-out(a/.8))*-5.2+.16*sin(t*1.1),rx=-.08,s=max(0,s)); s=spring(a-.12,8,6) if a>.12 else 0; P(L,0,-.45,1.0,rx=(1-cl(s,0,1.2))*-1.4,s=max(0,min(1.1,s)))
        for i,(o,x,y,z,g) in enumerate(fo):
            e=out((k-.1-i*.03)/.8); x1,y1=x*(1+.12*(1-u)),y*(1+.12*(1-u)); P(o,x1*e,y1*e+.2*sin(t*1.1+i),z+.2*sin(t*.8+i*2)-2*(1-e),rx=.2*sin(t*.9+i),ry=.25*sin(t*.7+i*1.7)+(1-e)*3,rz=g+(1-e)*2,s=.95*cl((k-.1)/.2)); d=k-1.0-i*.13
            v=o.location+Euler(o.rotation_euler).to_matrix()@Vector((1.05,.9,.4)); P(tk[i],*v,*o.rotation_euler,s=max(0,spring(d,12,7) if d>0 else 0))
        volar(cf,t,t6,(0,1,1),13,5,3); cam_(t,[(t6,(-2.2,-4.5,22)),(t6+1.2,(.4,-1.6,25.6)),(t7,(.6,-1.4,25.6)),(t7+1,(0,-1.2,26.6)),(30,(1.4,.4,25.4))],[(t6,(0,0,0)),(30,(0,0,0))],foco=25)
    return t6,DURF,m
DURF=28.55
exec(compile(S[S.index('a,b,mover='):].replace('dict(A=A,B=B,C=C,D=D_,E=E,Z=Z)','dict(A=A,B=B,C=C,Z=Z)'),'cola','exec'))
