# Rumbo IA: traspaso

Rumbo es una PWA en JS plano (sin compilación), en rumbopa.com. Rumbo IA es su chat con especialistas. Está hecha y probada, **sin publicar y apagada**.

## Reglas de trabajo
- `main` se publica solo (Cloudflare y GitHub Pages): **no subir nada a `main` sin permiso explícito de la persona dueña**. Tampoco abrir PR si no lo pide.
- El repositorio es público: nunca claves, correos ni datos personales en código, commits o chat. La clave de Gemini se usa solo para llamar a Google; no mostrarla ni guardarla.
- `render/`, `arte/` y `.gitignore` nunca se publican. `legal/datos.js` lo edita la persona dueña: no pisarlo.
- Los textos de la app van en rioplatense (vos), cortos y sin tecnicismos.
- Si cambia un archivo de la app, subir la versión de caché en `sw.js` (ahora `rumbo-v56`, todavía sin publicar).

## Dónde está cada cosa
- `supabase/functions/ai/index.ts`: el «entrenamiento». `BASE` (estilo, reglas de acciones, límites, crisis), `SABER` (tiempo, habitos, dinero, contenido, rutina), `GUIA`, `ESQUEMA` (formato de respuesta), `armarChat`, `leerChat`. Mejorar a Rumbo IA es, sobre todo, editar `BASE` y `SABER`.
- Carácter de coach (en `index.ts`): `BASE` tiene cómo acompaña, cómo simplifica, los perfiles por ocupación y los ejemplos de tono; `REPASO` es lo último que lee antes de contestar; `pista` detecta tres momentos (pide demasiado, cuenta qué le gusta, insiste) y le recuerda qué hacer. El modelo liviano olvida las reglas largas: lo importante conviene ponerlo en `REPASO` o `pista`.
- Memoria: la IA propone `recuerdos` con una `cita`; `dichos` descarta lo que la persona no escribió. En la app, `S.ia.mem` (máximo 40), `aprender` filtra lo delicado, `conocer` son las cuatro preguntas y `loQueSe` la pantalla para ver y borrar. `S.ia.memo===false` la apaga. `ritmo` resume sueño, energía y cuánto suele cerrar.
- `asistente.js`: la pantalla, qué datos se envían (`datos`), validación de propuestas (`limpias`), agregar y deshacer, y el proyecto de 4 semanas (`prog`).
- Enganches: `index.html` (menú, ruta `ia`), `servidor.js` (`rumboChat`), `simple.js`.
- `SERVIDOR.md`, sección 7: cómo encenderla (`RUMBO_IA` = `admin` | `todos`). La función la despliega la persona dueña pegando el archivo en Supabase.

## Pruebas (en esta carpeta)
- `t.js`: app completa con IA simulada. `node t.js` → «TODO BIEN».
- `p1.mjs`: validaciones del servidor, sin Gemini. `node --experimental-strip-types --no-warnings p1.mjs`.
- `p4.mjs [índices]`: la coach con perfiles distintos, varios turnos y el formato real de datos. Es la mejor para comparar antes y después de tocar los textos.
- No correr dos `.mjs` a la vez (comparten `fn.ts`).
- `p2.mjs [índices]` y `p3.mjs`: consultas reales; necesitan `GEMINI_API_KEY` en el entorno. El plan gratuito permite unas 5 por minuto: correr de a pocas.

## Pendiente
1. Todavía se le escapa algún detalle inventado en los guiones y alguna frase en femenino o brusca, sobre todo con el modelo liviano.
2. Todo lo probado en `p4.mjs` salió del modelo liviano (el grande estaba sin cupo): repetir con el grande.
3. No puede mover ni achicar tareas que ya existen: solo lo aconseja.
4. Sumar casos: emprendimientos, estudiantes, personas que cuidan, charlas de más de tres turnos.
5. Falta probar con una cuenta real y en un teléfono, incluido el dictado.
6. Antes de abrirla a todos: plan pago de Gemini.

No quitar: nada se agrega sin tocar «Agregar»; no recomendar inversiones concretas; teléfonos de crisis; no enviar clientes, notas ni detalle de gastos.
