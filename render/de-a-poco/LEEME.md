# «De a poco» (57 s, vertical): una planta de plastilina que crece con lo chiquito de cada día

Carpeta de trabajo aparte (`org/`, junto a `film/` y `lanz/`), con `glb/`, `tex/` y `bl/` (Python 3.13 con `bpy`) de `render/pelicula`.

1. `tomas.py s1 720 10`: tomas en Cycles, 12 poses por segundo → `r/sN/`. Se puede cortar y retomar. Tomas s1 a s7. Con segundos sueltos al final hace vistas previas.
2. `papel.py`: texturas. `planos.sh`: planos reales de Mixkit (Stock Video Free License; no usar los de licencia restringida).
3. Voz: `voces.json` clave 6, en tandas cortas (0-3 a, 3-8 b, 8-13 c, 6-8 d); los cortes están en `mix.py`.
4. `mix.py mezcla.wav`: música «Our Journey» (Mixkit 1073, 120 pulsos; se abre en el segundo 16) y sonidos de Mixkit. Redes sí; TV, radio, CD y videojuegos no.
5. `cuadros.js out 0 57.5` y `enc.sh`. Letra manuscrita: Shantell Sans (OFL).
