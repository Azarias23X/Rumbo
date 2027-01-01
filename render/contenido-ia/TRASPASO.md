# Contenido con IA para Rumbo: traspaso

Chat dedicado a crear videos, imágenes, carruseles y textos con IA para Instagram y TikTok de Rumbo (rumbopa.com).

## Rumbo en una línea
App web para ordenar la vida (hoy, proyectos, sprints, hábitos, finanzas, clientes, metas) con un juego donde Aldo, el guía, te acompaña. Se empieza gratis; hay suscripción para la versión completa. Precios y planes vigentes: `planes.js`. No inventar funciones: comprobar en la app antes de mostrarlas.

## Qué gusta y qué no
- Sí: gancho en el primer segundo, enseñar algo útil, app real grande y legible, acabado muy profesional, voz cercana.
- Estilo 3D preferido: liso y prolijo, como `render/kanban3d` y `render/propositos`. **No** al modo plastilina del video de los gastos hormiga, salvo que lo pida.
- También gustó el estilo casual realista, como grabado con un celular en la calle (`render/calle-real`).
- Vertical 1080x1920. Textos en rioplatense (vos), cortos. Al hablarle a la persona dueña: español neutro con «tú», simple y sin tecnicismos.
- Mostrar primero una imagen de prueba si el estilo es nuevo, antes de generar todo.

## Ya hecho (no repetir la idea)
Lanzamiento, gastos hormiga (`plata`), tarea, de a poco, película con Aldo, kanban, «Lo pienso y te aviso» (clientes), entrevista en la calle, Propósitos 2027, videotutorial de 4 pasos (`videotutorial`), tarea o proyecto, anotar gastos con el micrófono y volver sin culpa (`tutoriales-cortos`), organizar las finanzas, «Mi viaje» de 8 s, «Te vas a olvidar una», «El juicio», «Empieza por el final», «Che… ¿dormís?», «No sos vago» y «A, B o C» (`frascos3d`).

## Herramientas
- Voz: Gemini TTS, voz Alnilam, `render/tutorial/gemini.py`; `oir.py` transcribe para comprobar lo que se entiende, porque el audio no se puede oír. Revisar siempre el audio ya mezclado, sobre todo «rumbopa punto com». Cuota gratis limitada.
- 3D: Blender por `bpy` (Python 3.13) con Cycles, `render/kanban3d/base.py`. Unos 25 s por imagen a 720 px en 4 núcleos: 28 s de video tardan más de una hora.
- 3D rápido en el navegador con three.js (`render/frascos3d`): 32 s de video en unos 4 minutos, estilo liso.
- Textos encima: HTML + Playwright (`cuadros.js`, `render/utiles/base.*`). Música original: `mix.py`. Codificar: `enc.sh`, cerca de −15 LUFS.
- Pantallas de la app: `render/utiles/pantallas.js`, `render/propositos/pan.js`.
- Video e imagen con IA: conectores de Canva y Figma, si están conectados; mirar límites y costo antes de usarlos. Sonidos y tomas de archivo: Mixkit, solo licencia gratuita.
- Las fuentes de letra, el entorno de Blender y los videos terminados no están en el repositorio: se reinstalan o se piden.

## Videoteca (obligatorio con cada video terminado)
Todos los videos finales se guardan en «Videoteca de Rumbo», página privada de la cuenta (artifact `c53812a3-a68f-4fca-a564-a6f537d57eba`). Al entregar un video nuevo o una versión corregida:
1. `read_file` de `videoteca.json` (y de `index.html` si se va a tocar: cambia desde otros chats).
2. Subir el mp4 original, sin comprimir, con `upload_asset` (hasta 32 MiB por archivo; 1 GiB en total). Si pesa más, cortarlo con `split` y subir las partes.
3. Sumar el video al principio de `videos`: carpeta, archivo (`/_blob/<id>`), nombre (`rumbo-x.mp4`), titulo, segundos, fecha, portada, texto, fijar, nota; y `partes` (lista de `/_blob/<id>` en orden) si se cortó.
4. `publish_files` con el `slug` y la `base_version` vigente: solo la portada y `videoteca.json` (lo no nombrado se conserva). Mantener la declaración `downloads` y `assets`.
Carpetas: `hechos-con-ia`, `tutoriales-redes`, `tutoriales-app`, `organicos` (solo los que grabó la persona dueña, sin IA), `marca` (lanzamiento y fechas). Se pueden sumar en `carpetas`. No subir los videos a este repositorio: es público.

Además, la persona dueña guarda una copia en su computadora, carpeta «Videos Rumbo». Con cada video nuevo entregar también un zip sin compresión, con el original a tamaño completo: «Videos Rumbo/<1 Animados con IA | 2 Tutoriales para redes | 3 Tutoriales dentro de la app | 4 Organicos | 5 Lanzamiento y marca>/<Título>/<Título>.mp4», « - portada.jpg» y « - texto.txt» (sin ¿?¡!:/ en los nombres).

## Reglas
- `main` se publica solo en la web: **no subir nada a `main` sin permiso explícito**. No abrir PR si no lo pide. `render/` no se publica.
- El repositorio es público: nunca claves, correos ni datos personales en archivos, commits o chat. La clave de Gemini solo se usa para llamar a Google.
- Nada de testimonios, usuarios, cifras o reseñas inventadas. Las personas generadas no se presentan como clientes reales. No usar la imagen ni la voz de personas reales. Datos inventados de la app: rotular «Datos de ejemplo».
- Si el contenido parece real, recordarle que active la etiqueta de contenido hecho con IA en TikTok e Instagram.
- No publicar en redes: se entrega el archivo con su texto y la persona lo sube.
