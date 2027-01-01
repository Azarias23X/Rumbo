# Los guiones de los videos, en formato corto. Genera videos/*.json:  python guiones.py
import json, os
V = {}
def P(txt, tts=None): return {'d': txt, **({'tts': tts} if tts else {})}
def A(txt, marca=None, tts=None, **v):
    if marca: v['marca'] = marca
    return {**P(txt, tts), 'v': v}
def portada(a, b): return {'tipo': 'portada', 'frases': [P(a), P(b)]}
def tarjeta(titulo, frases, items): return {'tipo': 'tarjeta', 'titulo': titulo, 'frases': [f if isinstance(f, dict) else P(f) for f in frases], 'items': items}
def app(*frases): return {'tipo': 'app', 'frases': list(frases)}
def cierre(titulo, caja, *frases): return {'tipo': 'cierre', 'titulo': titulo, 'items': [{'en': 0, 't': 'Hacé esto', 'd': caja}], 'pie': '¡Nos vemos en el próximo tramo!', 'frases': [P(f) for f in frases]}
def I(en, d, t=None, s=None, letra=None, bar=None):
    return {k: v for k, v in dict(en=en, d=d, t=t, s=s, letra=letra, bar=bar).items() if v is not None}
def video(nombre, titulo, sub, escenas, glosario, datos=None):
    V[nombre] = {'titulo': titulo, 'sub': sub, 'glosario': glosario, **({'datos': datos} if datos else {}), 'escenas': escenas}

FIN = """[['Sueldo','ingreso','Sueldo',900000,'necesario',0],['Supermercado','egreso','Comida',180000,'necesario',1],['Alquiler','egreso','Vivienda',300000,'necesario',2],['Cafés','egreso','Comida',24000,'hormiga',3],['Salidas','egreso','Ocio',60000,'opcional',4]].forEach(x=>S.finance.push({id:'px'+x[5],title:x[0],type:x[1],scope:'personal',category:x[2],amount:x[3],nature:x[4],kind:'variable',status:'pagado',date:day(-x[5])}))"""
LOGS = """for(let i=1;i<=20;i++){S.dailyLogs.push({date:day(-i),energy:2+(i*7)%4,mood:2+(i*5)%4,sleep:6+(i%3),openDone:true,closeDone:i%2==0});S.habits.forEach((h,k)=>{if((i+k)%3)h.checks.push(day(-i))})}"""

video('01-bienvenida', 'Bienvenida a Rumbo', 'Tu vida y tus proyectos, en un solo lugar', [
  portada('Si tenés mil cosas en la cabeza y no sabés por dónde empezar, llegaste al lugar justo.', 'Soy Aldo, y te voy a mostrar Rumbo.'),
  tarjeta('¿Qué es Rumbo?', ['Es tu sistema para organizar la vida y el trabajo.', 'Tareas, hábitos, plata, clientes y metas: todo conectado.', 'Y cada cosa que hacés hace avanzar tu aventura.'],
          [I(1, '✅ Tareas · 🌿 Hábitos · 💰 Plata · 🎯 Metas', t='Todo conectado'), I(2, '🗺️ Ganás experiencia y avanzás por el mapa', t='Como un juego')]),
  app(A('Abajo tenés el menú, con lo que más vas a usar.', '#mobNavInner', ir='today', fijos=True),
      A('En «Más» están todas las secciones.', '.sheet, #modalRoot .grid', clic=['#mobMoreBtn'], fijos=True),
      A('Con el botón «más» de arriba creás una tarea en segundos.', '#quickBtn', tts='Con el botón más de arriba creás una tarea en segundos.', ir='today'),
      A('Y con el micrófono anotás lo que sea, hablando.', '#capFab', ir='today', fijos=True),
      A('Además, deslizando el dedo a los costados pasás de una sección a otra.', '.hero', ir='today')),
  cierre('No hace falta usar todo', '🌱 Empezá por Hoy, tus tareas y un par de hábitos.', 'No hace falta que uses todo de golpe.', 'Empezá de a poco, y el rumbo aparece solo.')],
  [['Sección', 'Cada parte de la app: Tareas, Hábitos, Finanzas, etc.'], ['XP', 'Puntos de experiencia que ganás al hacer cosas. Suben tu nivel en el Reino.']])

video('02-hoy', 'Hoy y Anotar rápido', 'Tu punto de partida cada día', [
  portada('El día se gana o se pierde en cómo lo empezás.', 'Por eso Rumbo abre en la pantalla Hoy.'),
  app(A('Arrancá con tu check-in: un minuto para contar cómo estás.', 'card:Empezá el día', ir='today'),
      A('En «Ideas sueltas» dejás todo lo que se te cruce, sin ordenar nada.', 'card:Ideas sueltas', tts='En Ideas sueltas dejás todo lo que se te cruce, sin ordenar nada.', ir='today'),
      A('Después lo convertís en tarea o en nota, con un toque.', 't:→ Tarea', toca=True),
      A('El Top 3 son las tres cosas que sí o sí querés terminar hoy.', 'card:Top 3 Prioridades'),
      A('Y con «Foco» trabajás por bloques, con un reloj y sin distracciones.', 'card:Foco', tts='Y con Foco trabajás por bloques, con un reloj y sin distracciones.')),
  tarjeta('¿Por qué anotar todo?', ['¿Y por qué anotar todo? Porque la cabeza se olvida.', 'La idea es simple: sacalo de tu cabeza y anotalo.', 'Después, con calma, decidís qué hacer.'],
          [I(1, '📥 Anotá primero', t='Paso 1'), I(2, '🧭 Ordená después', t='Paso 2')]),
  app(A('Y lo más rápido: tocá el micrófono y hablá.', '#capFab', toca=True, ir='today', fijos=True),
      A('Decí «gasté 15 mil en el súper», y Rumbo lo anota donde corresponde.', '.capmic', tts='Decí gasté quince mil en el súper, y Rumbo lo anota donde corresponde.', js='openCapture({listen:false})')),
  cierre('Vaciá la cabeza', '🎤 Anotá todo apenas se te ocurra.', 'Tu cabeza está para pensar, no para acordarse de todo.', '¡A empezar el día!')],
  [['Ideas sueltas', 'El lugar donde anotás todo rápido para ordenarlo después.'], ['Top 3', 'Las tres prioridades del día.'], ['Foco', 'Un rato con reloj para hacer una sola tarea.']])

video('03-proyectos', 'Proyectos y Tareas', 'Ver todo el trabajo de un vistazo', [
  portada('Un proyecto grande asusta. Partido en tareas, se camina.', 'Vení, te muestro cómo.'),
  app(A('Cada tarea es una tarjeta, y cada columna es un estado.', '.col', ir='projects'),
      A('Cambiá el estado y la tarjeta avanza: por hacer, en curso, hecho.', '.tcard select', ir='projects'),
      A('Con «más Tarea» sumás una nueva.', 't:+ Tarea', tts='Con más tarea sumás una nueva.', toca=True, ir='projects'),
      A('Y la misma información la podés ver como tabla, lista, calendario o línea de tiempo.', 't:Kanban', ir='projects')),
  tarjeta('Dos ideas clave', ['Kanban es este tablero de columnas, nacido en las fábricas japonesas.', 'Y «en curso» es lo que empezaste y todavía no terminaste.', 'Rumbo te avisa si abrís demasiado: terminar vale más que empezar.'],
          [I(0, 'Tablero de columnas por estado', t='Kanban'), I(1, 'Lo que ya empezaste y no terminaste', t='En curso'), I(2, '⚠️ Máximo sugerido: 3', t='Límite')]),
  app(A('En Proyectos agrupás tareas con una misma meta y una fecha.', 't:+ Proyecto', ir='projects')),
  cierre('Terminá antes de empezar', '✅ Pocas cosas en curso, y bien terminadas.', 'No premies lo que empezás. Premiá lo que terminás.', '¡Seguimos!')],
  [['Kanban', 'Tablero de columnas donde cada tarjeta avanza según su estado.'], ['En curso', 'Lo que empezaste y todavía no terminaste. Conviene que sean pocas cosas a la vez.'], ['Gantt', 'Línea de tiempo que muestra cuándo empieza y termina cada tarea.']])

video('04-habitos', 'Hábitos y Métricas', 'La constancia, a la vista', [
  portada('No te cambia la vida lo que hacés una vez. Te cambia lo que repetís.', 'De eso se tratan los hábitos.'),
  app(A('Acá están tus hábitos de hoy: un toque y queda marcado.', 'card:Hábitos de hoy', ir='habits'),
      A('El registro del día guarda ánimo, energía y sueño, con colores.', 'card:Registro de hoy'),
      A('En «Hábitos» ves tu racha: cuántas semanas seguidas venís cumpliendo.', 'card:racha', tts='En la pestaña Hábitos ves tu racha: cuántas semanas seguidas venís cumpliendo.', tab='Hábitos'),
      A('En «Métricas» medís lo que quieras: peso, ahorro, lecturas.', 't:+ Métrica', tts='En Métricas medís lo que quieras: peso, ahorro, lecturas.', ir='habits', clic=['t:Métricas']),
      A('Y en «Análisis» descubrís qué hábitos te dan más energía.', 'card:influyen', tts='Y en Análisis descubrís qué hábitos te dan más energía.', ir='habits', clic=['t:Análisis'])),
  cierre('Chico y constante', '🌱 Empezá con uno o dos hábitos, no con diez.', 'Mi consejo: arrancá con uno solo, tan fácil que no puedas decir que no.', 'La constancia hace el resto.')],
  [['Hábito', 'Algo que querés repetir, con una meta de veces por semana.'], ['Racha', 'Períodos seguidos cumpliendo sin cortar.'], ['Métrica', 'Cualquier número que quieras seguir en el tiempo.']], datos=LOGS)

video('05-reino', 'El Reino de Aldo', 'Tus tareas hacen avanzar la aventura', [
  portada('Este es mi mundo. Y avanza solo si avanzás vos.', 'Te cuento cómo se juega.'),
  tarjeta('Cómo se juega', ['Cada tarea y cada hábito te dan experiencia, o XP.', 'Con XP subís de nivel y yo camino por el mapa.', 'Y con las monedas me comprás equipo.'],
          [I(0, '⭐ Experiencia', t='XP'), I(1, '🗺️ Subís de nivel y avanzás', t='Nivel'), I(2, '🪙 Para el mercado', t='Monedas')]),
  app(A('Arriba ves mi nivel, mi salud y mi racha.', '.rtop', ir='rpg'),
      A('La salud baja si dejás tareas vencidas. Cuidame.', '.rtop', ir='rpg'),
      A('Este es el mapa. Hay jefes, y cada XP que ganás les quita vida.', '.mapwrap', ir='rpg'),
      A('En el mercado me conseguís sombreros, capas y amuletos.', '[data-h="shop"]', ir='rpg', toca=True),
      A('Y podés hablarme para pedirme tus pendientes o sumar una tarea.', 't:Hablar con Aldo', ir='rpg', toca=True)),
  cierre('Jugá con tu vida real', '⚔️ Para vencer a un jefe: hacé tus tareas.', 'No hay atajos: acá se gana haciendo.', 'Te espero en el camino.')],
  [['XP', 'Experiencia: puntos por tareas, hábitos y foco.'], ['Jefe', 'Enemigo que bloquea el mapa; pierde vida con la XP que ganás.'], ['Temporada', 'Período de 90 días de aventura.'], ['RPG', 'Juego de rol: tu personaje crece a medida que avanzás.']])

video('06-sprints', 'Sprints', 'Trabajar en tramos cortos', [
  portada('¿Y si en vez de pensar en todo el año, pensás en dos semanas?', 'A eso se le llama sprint.'),
  tarjeta('¿Qué es un sprint?', ['La idea es trabajar en tramos cortos.', 'Cada tramo es un sprint: elegís qué entra y lo terminás.', 'Los puntos miden cuánto cuesta cada tarea, no cuántas horas.'],
          [I(0, 'Pensar en semanas, no en el año', t='La idea'), I(1, 'Un tramo corto con tareas elegidas', t='Sprint'), I(2, 'Chica: 2 · Mediana: 5 · Grande: 8', t='Puntos')]),
  app(A('Arriba ves tu sprint, sus fechas y los puntos que cargaste.', 'card:Sprint 12', ir='sprints'),
      A('Si te pasás de tu capacidad, aparece «Sobrecarga».', 'x:Sobrecarga', tts='Si te pasás de tu capacidad, aparece el aviso de sobrecarga.', ir='sprints'),
      A('El «burndown» muestra cuánto trabajo te queda día a día.', 'card:Burndown', tts='El gráfico burndown muestra cuánto trabajo te queda día a día.'),
      A('Y al final, la retrospectiva: qué salió bien y qué vas a mejorar.', 'card:Retrospectiva'),
      A('Las tareas terminadas quedan acá un tiempo, y vos elegís cuánto.', 'card:Backlog')),
  cierre('Prometé menos, cumplí más', '🏁 Cargá solo lo que de verdad podés terminar.', 'Un sprint liviano que se termina vale oro.', '¡Al próximo tramo!')],
  [['Sprint', 'Tramo de una o dos semanas con un objetivo.'], ['Puntos', 'Medida del esfuerzo de una tarea.'], ['Burndown', 'Gráfico del trabajo que falta.'], ['Retrospectiva', 'Repaso de qué salió bien y qué mejorar.'], ['Backlog', 'Lista de tareas del tramo.']])

video('08-revisiones', 'Revisiones y Decisiones', 'Frenar un rato para ajustar el rumbo', [
  portada('El que nunca frena a mirar el mapa, camina en círculos.', 'Para eso están las revisiones.'),
  app(A('Cuando toca una revisión, Rumbo te lo recuerda.', 'card:Toca hacer', ir='reviews'),
      A('Respondés unas preguntas y queda guardada con tus números.', 't:Hacerla ahora', ir='reviews', toca=True),
      A('Abajo ves tu energía, tu ánimo y tus tareas en el tiempo.', 'card:Energía, ánimo', ir='reviews'),
      A('En «Decisiones» anotás por qué elegiste algo importante.', 't:+ Decisión', tts='En Decisiones anotás por qué elegiste algo importante.', ir='reviews', clic=['t:Decisiones']),
      A('Y más adelante la auditás: ¿acertaste o no?', 't:Auditar', ir='reviews', clic=['t:Decisiones'])),
  cierre('Aprendé de vos', '🗓️ Reservá 15 minutos cada semana.', 'Tu mejor maestro sos vos, si te tomás el tiempo de mirarte.', '¡Hasta la próxima!')],
  [['Revisión', 'Repaso diario, semanal, mensual o anual de cómo venís.'], ['Auditar una decisión', 'Volver a mirarla después y anotar si salió bien.']], datos=LOGS)

video('09-cerebro', 'Segundo Cerebro', 'Lo que aprendés, guardado y conectado', [
  portada('Las buenas ideas se escapan. Acá no.', 'Te presento tu Segundo Cerebro.'),
  tarjeta('¿Qué es un Segundo Cerebro?', ['Es un lugar fuera de tu cabeza para guardar lo que aprendés.', 'Notas, libros, cursos, ideas y procedimientos.', 'Y se conectan entre sí, como los recuerdos.'],
          [I(1, '📝 Notas · 📚 Libros · 🎓 Cursos · 💡 Ideas', t='Qué guardás'), I(2, '🔗 Una página lleva a otra', t='Conectado')]),
  app(A('En el editor escribís tus páginas, organizadas como un árbol.', 'card:Árbol de páginas', ir='knowledge'),
      A('Armás cada página con bloques: texto, títulos, listas y más.', 't:+ Checklist', ir='knowledge'),
      A('En «Biblioteca» buscás todo lo que guardaste.', 't:Biblioteca', tts='En Biblioteca buscás todo lo que guardaste.', ir='knowledge', clic=['t:Biblioteca']),
      A('Y el «Grafo» te muestra cómo se conectan tus ideas.', 't:Grafo', tts='Y el Grafo te muestra cómo se conectan tus ideas.', ir='knowledge', clic=['t:Grafo'])),
  cierre('Escribilo hoy', '💡 Si te sirvió, anotalo con tus palabras.', 'Lo que anotás con tus palabras, lo aprendés dos veces.', '¡Seguimos!')],
  [['Segundo Cerebro', 'Sistema de notas fuera de tu cabeza para guardar y conectar lo que aprendés.'], ['Bloque', 'Cada pieza de una página: un texto, un título, una lista.'], ['Grafo', 'Dibujo de puntos y líneas que muestra cómo se enlazan las páginas.'], ['Notas que apuntan acá', 'Páginas que enlazan hacia la que estás leyendo.']])

CEREBRO = """S.knowledge.unshift({id:'pg_h',title:'Notas: Hábitos Atómicos',parentId:null,format:'libro',status:'en_curso',areaId:'',projectId:'',tags:['Libro','Hábitos'],updatedAt:day(),blocks:[{id:'b1',type:'callout',content:'Idea central: mejorar 1% por día.'},{id:'b2',type:'h',content:'Lo que me llevo'},{id:'b3',type:'text',content:'Si es fácil, lo repito. Ver [[Arquitectura Rumbo OS]].'},{id:'b4',type:'check',content:'Probar la regla de los dos minutos',checked:false}],versions:[{ts:'20/12/2026',blocks:[{id:'v1',type:'text',content:'Primer borrador del resumen.'}]}]});UI.kId='pg_h';UI.kTab='editor';"""

K = dict(ir='knowledge')
EDITOR = ['t:Editor', 't:Notas: Hábitos']
video('09b-cerebro-detalle', 'Entender Segundo Cerebro', 'La guía completa, paso a paso', [
  portada('Leés algo buenísimo, y a la semana ya no te acordás de nada.', 'Hoy te enseño a que eso no te pase más.'),
  tarjeta('¿Qué es un Segundo Cerebro?', ['Es un lugar fuera de tu cabeza donde guardás lo que aprendés.', 'Tu cabeza tiene ideas. No está hecha para almacenarlas.', 'Funciona en tres pasos: capturar, ordenar y usar.'],
          [I(0, '🧠 Tu memoria, por escrito', t='La idea'), I(2, '📥 Capturar → 🗂️ Ordenar → 🚀 Usar', t='El método')]),
  app(A('Todo empieza con una página. Con «más Nueva página» creás una.', 't:+ Nueva página', tts='Todo empieza con una página. Con el botón más nueva página, creás una.', toca=True, clic=EDITOR, **K),
      A('Una página puede ser una nota, un libro, un curso, una idea o un recurso.', '#kFmt', clic=EDITOR, **K),
      A('El título está arriba: tocalo y escribí el que quieras.', '#kTitle', clic=EDITOR, **K),
      A('En el árbol ves todas tus páginas, y saltás de una a otra.', 'card:Árbol de páginas', clic=EDITOR, **K)),
  tarjeta('Los bloques', ['Cada página se arma con bloques, como piezas.', 'Usá texto para explicar, y títulos para separar temas.', 'La lista de control es para lo que tenés que hacer.', 'Y el desplegable esconde los detalles hasta que los abrís.'],
          [I(1, '📝 Texto · 🔠 Título · 💬 Destacado', t='Para explicar'), I(2, '☑️ Checklist', t='Para hacer'), I(3, '▸ Desplegable · ➗ Fórmula · ▥ Columnas', t='Para ordenar')]),
  app(A('Los agregás con estos botones, al final de la página.', '[data-addb="text"]', clic=EDITOR, **K),
      A('Con las flechas subís o bajás un bloque, y con la cruz lo borrás.', '.blk-ctl', clic=EDITOR, **K),
      A('Para cambiar una página entera, tocá «Editar página».', 't:Editar página', tts='Para cambiar una página entera, tocá Editar página.', toca=True, clic=EDITOR, **K),
      A('Ahí elegís el título, el tipo, el estado y las etiquetas.', '#fm_status', clic=EDITOR + ['t:Editar página'], **K),
      A('Y con «Dentro de» la metés en otra página, como una carpeta.', '#fm_parentId', tts='Y con la opción Dentro de, la metés en otra página, como una carpeta.', clic=EDITOR + ['t:Editar página'], **K),
      A('Si ya no la querés, «Eliminar página». Siempre te pregunta antes.', 't:Eliminar página', tts='Si ya no la querés, tocá Eliminar página. Siempre te pregunta antes.', clic=EDITOR, **K)),
  tarjeta('Conectar ideas', ['Acá está la magia.', 'Escribí el nombre de otra página entre dobles corchetes, y quedan enlazadas.', 'Si le cambiás el nombre, el enlace la sigue.'],
          [I(1, '[[Nombre de la página]]', t='Así se enlaza'), I(2, '🔗 No se rompe al renombrar', t='Tranquilo')]),
  app(A('Abajo ves las notas que apuntan acá: son las páginas que llevan a esta.', 'x:Notas que apuntan acá', clic=['t:Editor', 't:Arquitectura Rumbo'], **K),
      A('En «Biblioteca» ves todo junto, y desde ahí también editás o eliminás.', 't:Biblioteca', tts='En Biblioteca ves todo junto, y desde ahí también editás o eliminás.', clic=['t:Biblioteca'], **K),
      A('Y el «Grafo» dibuja tus ideas y las líneas que las unen.', 't:Grafo', tts='Y el Grafo dibuja tus ideas y las líneas que las unen.', clic=['t:Grafo'], **K),
      A('Antes de un cambio grande, tocá «Guardar versión».', '#kSnap', tts='Antes de un cambio grande, tocá Guardar versión.', clic=EDITOR, **K),
      A('Si te arrepentís, la recuperás desde «Ver versiones».', 't:Ver versiones', tts='Si te arrepentís, la recuperás desde Ver versiones.', toca=True, clic=EDITOR, **K),
      A('Y con «Exportar» te llevás la página en un archivo.', '#kMd', tts='Y con Exportar, te llevás la página en un archivo.', clic=EDITOR, **K)),
  tarjeta('Un ejemplo', ['Terminás un capítulo de un libro.', 'Anotás tres ideas, con tus palabras.', 'Las enlazás con un proyecto, y creás una tarea para probar una.'],
          [I(0, '📚 Leés', t='Paso 1'), I(1, '✍️ Anotás con tus palabras', t='Paso 2'), I(2, '🔗 Enlazás y ponés en práctica', t='Paso 3')]),
  cierre('Empezá con una sola', '💡 Escribí hoy una página sobre lo último que aprendiste.', 'No busques que quede perfecto. Buscá que te sirva.', 'Lo que anotás y conectás, se queda con vos.')],
  [['Segundo Cerebro', 'Sistema de notas fuera de tu cabeza para guardar y conectar lo que aprendés.'], ['Bloque', 'Cada pieza de una página: un texto, un título, una lista.'], ['Destilado', 'Página que ya resumiste en lo esencial.'], ['Enlace', 'El nombre de otra página entre dobles corchetes: [[así]].'], ['Notas que apuntan acá', 'Páginas que enlazan hacia la que estás leyendo.'], ['Grafo', 'Dibujo de puntos y líneas que muestra cómo se conectan.']], datos=CEREBRO)

CLI = """S.crm.forEach(c=>{c.nextFollowUp=day(4)});const dp=S.crm.find(c=>/Diego/.test(c.name))||S.crm[0];dp.nextFollowUp=day();dp.tel='11 2345 6789';dp.notes='Quedó en confirmar la fecha.';"""
video('10-crm', 'Clientes', 'Que ningún cliente se te pierda', [
  portada('Un cliente que no llamás es plata que se enfría.', 'Para eso está la sección Clientes.'),
  tarjeta('¿Para qué sirve?', ['Es tu agenda de clientes, pero con memoria.', 'Anotás qué quiere cada uno, y en qué quedaron.', 'Cada uno está en una etapa, de interesado a ganado.'],
          [I(0, '📒 Tu agenda, con memoria', t='Clientes'), I(1, '💬 Qué quiere y en qué quedaron', t='De cada uno'), I(2, 'Interesado → Propuesta → Negociando → Ganado', t='Las etapas')]),
  app(A('Arriba ves cuánta plata hay en juego, sumando todas tus ventas abiertas.', 'x:En juego', ir='crm'),
      A('El día que toca escribirle a alguien, te aparece en Hoy, con su WhatsApp.', '#crmHoy', ir='today'),
      A('Con «más Contacto» sumás a alguien.', 't:+ Contacto', tts='Con más contacto sumás a alguien.', ir='crm', toca=True),
      A('Y movés su tarjeta a medida que la venta avanza.', 'x:Diego Paredes', ir='crm')),
  cierre('Seguí a tiempo', '📞 Cada contacto con su próxima fecha.', 'La venta casi nunca está en el primer mensaje. Está en el seguimiento.', '¡A vender!')],
  [['Interesado', 'Persona que preguntó o mostró interés, pero todavía no compró.'], ['En juego', 'La plata que suman las ventas que todavía no se cerraron.'], ['Etapas', 'Los pasos por los que pasa un cliente, de interesado a ganado.'], ['Seguimiento', 'Volver a escribirle a alguien para que la venta no se enfríe.']], datos=CLI)

video('11-finanzas', 'Finanzas', 'Saber a dónde se va tu plata', [
  portada('¿Fin de mes y no sabés en qué se fue la plata?', 'Vamos a ponerle luz.'),
  app(A('Arriba elegís cómo llevarla: simple, solo lo que entra y sale, o detallada.', '.fin-modo', ir='finance'),
      A('El resumen separa tu plata personal de la de tu emprendimiento.', '.card', ir='finance'),
      A('En «Personal» cargás ingresos y egresos, y ves en qué gastás.', 'card:¿En qué gasto', tts='En Personal cargás ingresos y egresos, y ves en qué gastás.', clic=['t:Personal'], ir='finance'),
      A('En el emprendimiento ves tu margen: lo que queda después de los gastos.', 'card:Margen neto', ir='finance', clic=['t:Emprendimiento']),
      A('En «Deudas» anotás cuánto debés y cuándo vence.', 't:+ Nueva deuda', tts='En Deudas anotás cuánto debés y cuándo vence.', ir='finance', clic=['t:Deudas']),
      A('Y en «Previstos», lo que vas a cobrar o pagar.', 't:+ Ingreso o egreso previsto', tts='Y en Previstos, lo que vas a cobrar o pagar.', ir='finance', clic=['t:Previstos'])),
  tarjeta('Palabras de plata', ['Ingreso es lo que entra, y egreso lo que sale.', 'Balance es lo que queda.', 'Y los gastos hormiga son esos chiquitos que se comen el sueldo.'],
          [I(0, 'Entra ↑ · Sale ↓', t='Ingreso y egreso'), I(1, 'Ingresos − egresos', t='Balance'), I(2, '🐜 El café, la app, el delivery...', t='Gasto hormiga')]),
  cierre('Anotá en el momento', '🎤 Decí «gasté 5 mil en café» y listo.', 'Lo que no se anota, se olvida. Y lo que se olvida, se repite.', '¡Cuidá tu bolsa, viajero!')],
  [['Ingreso / egreso', 'Plata que entra / plata que sale.'], ['Balance', 'Lo que queda al restar egresos de ingresos.'], ['Margen neto', 'Qué parte de lo que facturás te queda después de gastos.'], ['Gasto hormiga', 'Gastos chicos y frecuentes que suman mucho.'], ['Mora', 'Recargo por pagar fuera de término.']], datos=FIN)

video('12-operaciones', 'Manuales y Stock', 'Que el trabajo salga igual de bien siempre', [
  portada('Si cada vez lo hacés distinto, cada vez te cuesta de nuevo.', 'La solución es escribirlo una vez, en un manual.'),
  tarjeta('¿Qué es un manual?', ['Un manual es la receta de cómo se hace algo.', 'Con sus pasos, en orden, y sin vueltas.', 'La escribís una vez, y cualquiera puede seguirla.'],
          [I(0, '🍳 Como una receta de cocina', t='Qué es'), I(1, 'Paso 1, paso 2, paso 3…', t='En orden'), I(2, '🤝 Vos, o quien te ayude', t='Lo sigue cualquiera')]),
  app(A('En «Manuales» guardás cada uno, con sus pasos.', 'card:Recibir a un cliente', tts='En la pestaña Manuales guardás cada uno, con sus pasos.', ir='ops', clic=['t:Manuales (']),
      A('Con «Instanciar tareas», cada paso se convierte en una tarea.', 't:Instanciar tareas', tts='Con el botón instanciar tareas, cada paso se convierte en una tarea.', ir='ops', clic=['t:Manuales ('], toca=True),
      A('En «Stock» llevás tu mercadería, y te avisa si queda poca.', 'card:Bajo mínimo', tts='En Stock llevás tu mercadería, y te avisa si queda poca.', ir='ops', clic=['t:Stock']),
      A('Y en el «Panel» ves el valor del inventario y qué reponer.', 'card:Reposición', tts='Y en el Panel ves el valor del inventario y qué reponer.', ir='ops', clic=['t:Panel'])),
  cierre('Escribí tu primera receta', '📋 Elegí algo que repetís y anotá sus pasos.', 'Empezá por eso que siempre tenés que explicar de nuevo.', '¡Manos a la obra!')],
  [['Manual', 'Los pasos para hacer algo siempre igual.'], ['Instanciar', 'Convertir cada paso del manual en una tarea tuya.'], ['Stock', 'La mercadería o insumos que tenés.'], ['Stock mínimo', 'Cantidad a partir de la cual conviene reponer.'], ['Proveedor', 'Quien te vende lo que necesitás.']])

video('13-marketing', 'Marketing y Contenido', 'De la idea a la publicación', [
  portada('Las ideas para publicar siempre aparecen cuando no podés anotarlas.', 'Acá tienen su lugar.'),
  app(A('Cada pieza de contenido es una tarjeta.', 'x:Caso de éxito', ir='marketing'),
      A('Avanza por etapas: idea, borrador, programado y publicado.', 't:→ borrador', ir='marketing'),
      A('Con «más Idea» sumás una nueva, con su canal y su objetivo.', 't:+ Idea', tts='Con más idea sumás una nueva, con su canal y su objetivo.', ir='marketing', toca=True),
      A('Y arriba ves cuánto publicaste y cuánto ganaste con eso.', 'card:Publicadas este mes', ir='marketing')),
  cierre('Constancia antes que perfección', '📅 Elegí un día fijo para publicar.', 'Publicado y sencillo le gana a perfecto y guardado.', '¡Que se escuche tu voz!')],
  [['Contenido', 'Lo que publicás: videos, posteos, newsletters.'], ['Canal', 'Dónde lo publicás: Instagram, YouTube, etc.'], ['Newsletter', 'Boletín que se envía por correo.']])

video('15-automatizaciones', 'Automatizaciones e IA', 'Que la app trabaje por vos', [
  portada('Hay cosas que no deberías tener que hacer a mano.', 'Para eso están las automatizaciones.'),
  tarjeta('¿Qué es una automatización?', ['Es una regla: si pasa esto, hacé aquello.', 'La activás una vez y se cumple sola.'],
          [I(0, 'Si → Entonces', t='La regla'), I(1, '🤖 Sin que te acuerdes', t='Automático')]),
  app(A('Por ejemplo: ganás un cliente y se crea el proyecto con sus tareas y el cobro.', 'in:Cliente ganado', ir='automations'),
      A('O una tarea lleva días trabada, y te avisa.', 'in:días', tts='O una tarea lleva días trabada, y te avisa.', ir='automations'),
      A('Abajo está el asistente: te ayuda a partir un objetivo en pasos.', 't:Desglosar Objetivo', ir='automations'),
      A('O revisa si tenés demasiada carga encima.', 't:Auditoría de Carga', ir='automations')),
  cierre('La IA propone, vos decidís', '🧭 Revisá siempre lo que te sugiere.', 'La inteligencia artificial te da una mano, pero el rumbo lo ponés vos.', '¡Seguimos!')],
  [['Automatización', 'Regla que hace algo sola cuando pasa otra cosa.'], ['IA', 'Inteligencia artificial: acá ayuda a planificar y responder. Puede equivocarse.']])

video('16-cuenta', 'Tu cuenta, avisos y plan', 'Lo último antes de salir a caminar', [
  portada('Último tramo: cuidar lo tuyo.', 'Tu cuenta, tus avisos y tus datos.'),
  tarjeta('Tu cuenta', ['Entrá con tu correo o con Google para guardar tu progreso.', 'Así podés seguir desde otro dispositivo.', 'Si ves un candado, esa sección es parte de Rumbo completo.'],
          [I(0, '✉️ Correo o Google', t='Ingreso'), I(1, '📱 💻 Tu progreso te sigue', t='En todos lados'), I(2, '🔒 Rumbo completo', t='El candado')]),
  app(A('En «Datos y Ajustes» podés instalar Rumbo como una app.', 'card:Instalar', tts='En Datos y Ajustes podés instalar Rumbo como una app.', ir='settings', js="document.querySelectorAll('#view details').forEach(d=>d.open=d.dataset.aj==='instalar')"),
      A('Activá las notificaciones para que te recuerde lo importante.', 't:Activar notificaciones', ir='settings', toca=True, js="document.querySelectorAll('#view details').forEach(d=>d.open=d.dataset.aj==='notif')"),
      A('Poné tu nombre, así sé cómo llamarte.', 'card:Tu perfil', ir='settings', js="document.querySelectorAll('#view details').forEach(d=>d.open=d.dataset.aj==='perfil')"),
      A('Y de vez en cuando, exportá una copia de tus datos.', 't:Exportar JSON', ir='settings', toca=True, js="document.querySelectorAll('#view details').forEach(d=>d.open=d.dataset.aj==='datos')")),
  tarjeta('Para tener en cuenta', ['Invitá a alguien, y los dos ganan dos semanas completas.', 'Podés pagar por suscripción o una sola vez, con Mercado Pago.', 'Y tu tarjeta, Rumbo nunca la ve.'],
          [I(0, '🎁 Con tu enlace, 14 días para los dos', t='Invitá'), I(1, '💳 Se renueva sola, o pago único', t='Tu plan'), I(2, '🔒 Pago en Mercado Pago', t='Seguridad')]),
  cierre('Ya tenés el mapa', '🗺️ Volvé a estos videos cuando quieras.', 'Ya conocés el camino. Ahora te toca andarlo.', 'Yo voy con vos. ¡Buen rumbo!')],
  [['Exportar JSON', 'Descargar un archivo con todos tus datos como copia de respaldo.'], ['Notificación', 'Aviso que aparece en tu celular aunque la app esté cerrada.'], ['Instalar como app', 'Agregar Rumbo a la pantalla de inicio para abrirla como cualquier app.']])

os.makedirs('videos', exist_ok=True)
for n, v in V.items():
    json.dump(v, open(f'videos/{n}.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
# glosario de los dos videos escritos aparte
for n, g in {'14-kpis': [['Número clave', 'Un número que te muestra, de un vistazo, si vas bien.'], ['Margen neto', 'Qué parte de tus ingresos queda después de gastos.'], ['Rentabilidad por hora', 'Cuánto ganás por cada hora trabajada.']]}.items():
    j = json.load(open(f'videos/{n}.json', encoding='utf-8')); j['glosario'] = g
    json.dump(j, open(f'videos/{n}.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print(len(V), 'guiones')
