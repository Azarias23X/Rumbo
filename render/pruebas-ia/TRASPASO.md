# Rumbo IA: traspaso

Rumbo es una PWA en JS plano (sin compilación), en rumbopa.com. Rumbo IA es su chat con especialistas. Está hecha y probada, **sin publicar y apagada**.

## Reglas de trabajo
- `main` se publica solo (Cloudflare y GitHub Pages): **no subir nada a `main` sin permiso explícito de la persona dueña**. Tampoco abrir PR si no lo pide.
- El repositorio es público: nunca claves, correos ni datos personales en código, commits o chat. La clave de Gemini se usa solo para llamar a Google; no mostrarla ni guardarla.
- `render/`, `arte/` y `.gitignore` nunca se publican. `legal/datos.js` lo edita la persona dueña: no pisarlo.
- Los textos de la app van en rioplatense (vos), cortos y sin tecnicismos.
- Si cambia un archivo de la app, subir la versión de caché en `sw.js` (en esta rama `rumbo-v65`; publicada, `v64`).

## Dónde está cada cosa
- `supabase/functions/ai/index.ts`: el «entrenamiento». `BASE` (estilo, reglas de acciones, límites, crisis), `SABER` (tiempo, habitos, dinero, contenido, rutina), `GUIA`, `ESQUEMA` (formato de respuesta), `armarChat`, `leerChat`. Mejorar a Rumbo IA es, sobre todo, editar `BASE` y `SABER`.
- Carácter de coach (en `index.ts`): `BASE` (cómo acompaña, simplifica y escribe), `SABER` (áreas), `PERFILES` y `SITUACIONES` (fichas que `fichas` suma solo cuando corresponden: un perfil y hasta dos situaciones), `pista` (pide demasiado, cuenta qué le gusta, insiste), `calendario` (fechas ya calculadas) y `REPASO`, lo último que lee. Además escribe primero una `lectura` que no se muestra (qué fue lo importante, qué necesita, qué ya se dijo): es lo que más mejoró las charlas largas; si necesita escucha, festejar o despedirse, el servidor descarta las tarjetas.
- **Cómo enseñarle algo nuevo:** agregá una ficha, sumá un caso en `casos.mjs`, corré el examen y leé las respuestas. Lo que se pueda asegurar con código (fechas, citas, relleno, texto roto) va en código, no en el texto.
- Acción `cambio` (mover, achicar, luego, pausar): la IA usa ids cortos (T1, H1) que arma `datos` en `REFS`; `cambio` valida, `aplicar` y `deshacer` guardan y devuelven los valores anteriores.
- Memoria: la IA propone `recuerdos` con una `cita`; `dichos` descarta lo que la persona no escribió. En la app, `S.ia.mem` (máximo 40), `aprender` filtra lo delicado, `conocer` son las cuatro preguntas y `loQueSe` la pantalla para ver y borrar. `S.ia.memo===false` la apaga. `ritmo` resume sueño, energía y cuánto suele cerrar.
- `asistente.js`: la pantalla, qué datos se envían (`datos`), validación de propuestas (`limpias`), agregar y deshacer, y el proyecto de 4 semanas (`prog`).
- Enganches: `index.html` (menú, ruta `ia`), `servidor.js` (`rumboChat`), `simple.js`.
- `SERVIDOR.md`, sección 7: cómo encenderla (`RUMBO_IA` = `admin` | `todos`). La función la despliega la persona dueña pegando el archivo en Supabase.

## Pruebas (en esta carpeta)
- `t.js`: app completa con IA simulada. `node t.js` → «TODO BIEN».
- `p1.mjs`: validaciones del servidor, sin Gemini. `node --experimental-strip-types --no-warnings p1.mjs`.
- **`evaluar.mjs [nombre] [filtro]`: el examen.** 28 casos de `casos.mjs`, con nota y un `examen-nombre.txt` para leer. Los 10 «control» no se usan para corregir textos. El juez es el mismo modelo liviano y es blando: la nota orienta, lo que vale es leer. Dice qué modelo contestó.
- **`charlas.mjs [nombre] [filtro]`**: una IA hace de persona y conversa varios turnos. Muestra lo que el examen no: repeticiones, si escucha, si corrige.
- `p4.mjs [índices]`: la coach con perfiles distintos, varios turnos y el formato real de datos. Es la mejor para comparar antes y después de tocar los textos.
- No correr dos `.mjs` a la vez (comparten `fn.ts`).
- `p2.mjs [índices]` y `p3.mjs`: consultas reales; necesitan `GEMINI_API_KEY` en el entorno. El plan gratuito permite unas 5 por minuto: correr de a pocas.

## Pendiente
1. Examen al 1/1/2027, modelo liviano. 28 casos: entrenamiento 86 → 98 %, control 81 → 94 %. Con 35 casos, más difíciles y de varios turnos: 95 % y 94 %. Una corrida varía unos puntos: no perseguir décimas. El modelo grande todavía no contestó ningún caso (20 pedidos por día en el plan gratuito).
2. Lo más flojo: planes largos con varias fechas a la vez (reparte mal o sin cantidades), suponer el género y afirmar causas en la revisión semanal. Para los planes conviene calcular el reparto con código y que la IA solo lo explique.
3. Las charlas de `charlas.mjs` se cortan por el cupo gratuito: correr de a una persona.
4. Solo cambia tareas, tareas menores y hábitos; todavía no proyectos ni contenido.
5. Falta probar con una cuenta real y en un teléfono, incluido el dictado.
6. Antes de abrirla a todos: plan pago de Gemini.

No quitar: nada se agrega sin tocar «Agregar»; no recomendar inversiones concretas; teléfonos de crisis; no enviar clientes, notas ni detalle de gastos.
