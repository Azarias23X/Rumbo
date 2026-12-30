# «Mirá lo que pasa cuando cumplís una tarea» (12 s, en bucle)

Una sola toma 3D de 286 cuadros a 24 por segundo (26 pulsos de 11 cuadros). Termina con el llamado en pantalla, la voz cerrada y un acorde final; la imagen enlaza con el primer cuadro (solo cambia el texto).

1. `voz.py a` (narración). 2. `pantallas.js` (pantalla real del modo sencillo, datos de ejemplo). 3. `toma.py 720 12 -a 0 286` (Blender). 4. `cuadros.js out 0 11.9167` (textos). 5. `mix.py mezcla.wav` (música original en bucle). 6. `G=-1.0 bash enc.sh`.

Usa los modelos y fuentes de `render/pelicula`.
El cierre de voz «Descargala gratis» sale de `render/plata` (voz/b.wav); con otra toma: `CIERRE="(ini,fin,lugar)"` y voz/c.wav.
