# Película de lanzamiento (55 s, vertical, 24 cuadros/s)

Se trabaja en una carpeta aparte (`film/`, junto a `lanz/`, la de `render/lanzamiento`) con copias de estos archivos.

1. `exportar.js` (three@0.170 en `exp/`): lleva a GLB a Aldo y las islas de `render/personajes.js` y `render/mapa.html` → `glb/`.
2. `tex.js`: tarjetas y pantallas de la app → `tex/`. Las fuentes de `render/lanzamiento/fuentes` se convierten a `pjs500/700/800.ttf` con fonttools.
3. `tomas.py s1 720 12` (Python 3.13 con `bpy`): cada toma 3D en Cycles → `r/sN/`. Se puede cortar y retomar. Tomas: s1 s3 s4 s5 s6 s7 s8 s9 s10. Con segundos sueltos al final hace vistas previas.
4. `planos.sh`: planos reales de Mixkit (Stock Video Free License) → `pl/`.
5. `../lanzamiento/voz_toma.py lanz 5`: narración.
6. `cuadros.js salida 0 55.2`: composición de `film.html` cuadro a cuadro.
7. `mix.py mezcla.wav`: música «Driving Ambition» (Ahjay Stelino, Mixkit, licencia libre: redes sí; TV, radio, CD y videojuegos no), efectos de Mixkit y voz. 100 pulsos por minuto; la caída cae en 14,4 s.
8. `enc.sh`: une cuadros y sonido en `rumbo-pelicula.mp4` (color bt709, grano leve, -15 LUFS).
