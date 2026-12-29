# «Mirá lo que pasa cuando cumplís una tarea» (11 s, en bucle)

Una sola toma 3D de 264 cuadros a 24 por segundo (24 pulsos de 11 cuadros). El último cuadro enlaza con el primero en imagen, música y frase: «Descargá Rumbo gratis, y…» → «Mirá lo que pasa…».

1. `voz.py a` (narración). 2. `pantallas.js` (pantalla real del modo sencillo, datos de ejemplo). 3. `toma.py 720 12 -a 0 264` (Blender). 4. `cuadros.js out 0 11` (textos). 5. `mix.py mezcla.wav` (música original en bucle). 6. `G=-1.2 bash enc.sh`.

Usa los modelos y fuentes de `render/pelicula`.
