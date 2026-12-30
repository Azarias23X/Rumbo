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
- `asistente.js`: la pantalla, qué datos se envían (`datos`), validación de propuestas (`limpias`), agregar y deshacer, y el proyecto de 4 semanas (`prog`).
- Enganches: `index.html` (menú, ruta `ia`), `servidor.js` (`rumboChat`), `simple.js`.
- `SERVIDOR.md`, sección 7: cómo encenderla (`RUMBO_IA` = `admin` | `todos`). La función la despliega la persona dueña pegando el archivo en Supabase.

## Pruebas (en esta carpeta)
- `t.js`: app completa con IA simulada. `node t.js` → «TODO BIEN». Tiene la ruta `/home/user/Rumbo` escrita.
- `p1.mjs`: validaciones del servidor, sin Gemini. `node --experimental-strip-types --no-warnings p1.mjs`.
- `p2.mjs [índices]` y `p3.mjs`: consultas reales; necesitan `GEMINI_API_KEY` en el entorno. El plan gratuito permite unas 5 por minuto: correr de a pocas.

## Pendiente
1. A veces inventa detalles en los guiones (horas, tiempos), aunque la regla pide `[completar]`.
2. Las revisiones semanales pueden atribuir causas que los datos no muestran («el cuello de botella fue…»). Pedir que pregunte en vez de afirmar.
3. A veces promete tareas en plural y propone una sola, o usa un tono algo rebuscado.
4. Ampliar los casos reales de `p2.mjs`: varios turnos, preguntas vagas, personas sin datos, emprendimientos distintos.
5. Falta probar con una cuenta real y en un teléfono, incluido el dictado.
6. Antes de abrirla a todos: plan pago de Gemini.

No quitar: nada se agrega sin tocar «Agregar»; no recomendar inversiones concretas; teléfonos de crisis; no enviar clientes, notas ni detalle de gastos.
