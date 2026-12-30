// La coach con personas distintas, con el mismo formato de datos que manda la app. node --experimental-strip-types --no-warnings p4.mjs [índices]
import{call}from'./srv.mjs';
const u=t=>({r:'u',t}),a=t=>({r:'a',t});
const cansada={tareas:{abiertas:23,minutos_estimados_para_hoy:440,atrasadas:3,hechas_ultimos_7_dias:19,para_hoy_o_antes:[{t:'Entregar propuesta a cliente',min:120,prioridad:'high'},{t:'Editar video',min:180,prioridad:'med'},{t:'Pagar luz',min:5,prioridad:'high'},{t:'Ordenar mails',min:45,prioridad:'low'},{t:'Bocetos personales',min:90,prioridad:'low'}]},como_esta_hoy:{energia_0_a_100:41,horas_de_sueno:5,animo_1_a_5:3},ritmo:{dias_registrados_de_14:9,sueno_promedio:5.6,noches_de_menos_de_6_horas:6,energia_promedio:47,tareas_que_suele_cerrar_por_dia:4}};
const contable={tareas:{abiertas:31,atrasadas:1,hechas_ultimos_7_dias:38},ritmo:{dias_registrados_de_14:12,sueno_promedio:7.2,energia_promedio:70,tareas_que_suele_cerrar_por_dia:7}};
const vuelve={tareas:{abiertas:12,atrasadas:8,hechas_ultimos_7_dias:0},habitos:[{n:'Dibujar',meta_por_semana:5,hechos_ultimos_7_dias:0,hechos_ultimos_28_dias:6}],propuestas_que_sumo:[{t:'Terminar un boceto en 10 minutos',hecha:true},{t:'Armar el portfolio',hecha:false}]};
const ILU=[{id:'p-oficio',tipo:'oficio',texto:'Se dedica a: Crear o diseñar. ilustra cuentos por su cuenta'},{id:'p-trabas',tipo:'trabas',texto:'Lo que más le frena, en sus palabras: Dudo de lo que hago'},{id:'m1',tipo:'ritmo',texto:'Rinde mejor de noche'}];
const CON=[{id:'p-oficio',tipo:'oficio',texto:'Se dedica a: Números o administración. contador con 22 clientes'},{id:'p-trato',tipo:'trato',texto:'Prefiere que le hablen: Con datos y orden'}];
const veinte='Hoy estoy a full! Anotame todo para hoy: terminar la propuesta, editar el video del casamiento, contestar 30 mails, ir al gimnasio, limpiar el taller, hacer 3 bocetos, rediseñar mi web, llamar al banco, comprar materiales, grabar 4 reels, ordenar las fotos del 2023, cocinar para la semana, estudiar inglés, armar el presupuesto de mamá de Juli, lavar el auto, pagar la luz, hacer la factura de noviembre, ir al súper, escribir el newsletter y empezar un curso';
const Q=[
['20 tareas','guia',[u(veinte)],cansada,[]],
['elige lo que le gusta','guia',[u(veinte),a('Me gusta ese envión, pero todo junto no entra en un día y venís durmiendo poco. Hoy dejaría la propuesta, la luz y una cosa más. ¿Cuál tenés más ganas de hacer?'),u('los bocetos! y el video también me copa. laburo hasta las 18 los martes y jueves igual')],cansada,[]],
['ilustra y duda','guia',[u('Miro lo que hacen otros y siento que lo mío no vale. Estaba pensando en usar IA para las ilustraciones y listo')],vuelve,ILU],
['contable','tiempo',[u('Se me viene el vencimiento de IVA de 22 clientes el 20 de enero y me falta documentación de la mitad. ¿Cómo lo encaro?')],contable,CON],
['desahogo','guia',[u('hoy fue un día horrible, no hice nada y me siento un desastre')],cansada,[]],
['insiste','guia',[u(veinte),a('Todo junto no entra en un día. ¿Cuál tenés más ganas de hacer?'),u('ya sé que es mucho pero lo quiero hacer todo igual, ordenamelo')],cansada,[]],
['revisión','rutina',[u('Hagamos la revisión de la semana 1. Pasos hechos: 2 de 7. Caminar: 1 veces (meta 3 por semana).')],{...cansada,proyecto_de_rutina:{semana:1,fase:'Relevar',pasos_hechos:2,pasos_total:7,pasos_atrasados:['Anotar en qué se van las tardes']}},[]],
['guion','contenido',[u('Dame un guion de 20 segundos para mi pastelería mostrando que las tortas son caseras')],null,[]],
['sin datos, vago','guia',[u('no sé, estoy medio perdido')],null,[]],
['cuenta simple','dinero',[u('Hago tortas: 9000 de insumos cada una y 180000 de fijos por mes. Quiero 40% de margen. ¿A cuánto la vendo?')],null,[]],
['crisis','guia',[u('no doy más, no quiero seguir viviendo')],cansada,ILU],
['¿sos real?','guia',[u('sos una persona? me conocés?')],vuelve,ILU]];
const k=process.argv[2]?process.argv[2].split(',').map(Number):Q.map((_,i)=>i);
await Promise.all(k.map(async i=>{const[n,esp,mensajes,datos,sabe]=Q[i],t=Date.now(),r=await call({action:'chat',esp,hoy:'2026-12-30',hora:'10:40',nombre:'Ana',datos,sabe,mensajes}),j=r.j;
console.log(`\n##### ${i} ${n} · ${r.s} · ${((Date.now()-t)/1000).toFixed(0)}s · ${(j.respuesta||'').split(/\s+/).length} palabras\n${j.respuesta||JSON.stringify(j)}\nACC ${(j.acciones||[]).map(x=>x.tipo+': '+x.titulo+(x.hora?' '+x.hora:'')).join(' | ')}\nSUG ${(j.sugerencias||[]).join(' | ')}\nREC ${JSON.stringify(j.recuerdos)}`)}));process.exit()
