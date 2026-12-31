# Videos 3D con frascos: `fin` «Así organizás tus finanzas» (32 s) y `via` «Mi viaje» (8 s)
3D en tiempo real con three.js dentro del navegador (sin Blender): 1080x1920, cerca de 1 s por cuadro con 4 procesos; 32 s de video tardan unos 4 minutos.
En una carpeta con `base.*`, `cuadros.js` y `enc.sh` de `../utiles`, `arma.py` de `../tutoriales-cortos`, tipografías en `f/`, `sfx/`, `img/logo.png` y `npm i three`:
1. Pantallas reales (datos de ejemplo, fecha fija de enero 2027): `node pan.js pasos.js` → `img/`.
2. Voz (Gemini, Alnilam): `voz.py` → `arma.py fin voz/a.wav 1.1`; `voz8.py` → `arma.py via voz/b.wav 1.12`.
3. `cuadros.js NOMBRE NOMBRE_f desde hasta` por tandas → `mix.py NOMBRE` → `enc.sh NOMBRE salida.mp4`. Portada: `cuadros.js portada pq 0`.
- `mundo.js`: cuarto, velador, frasco, monedas, billetera, papeles, celular, pesa, calendario, campana, negocio; `dia(0..1)` pasa de noche a día. `playa.js`: mar, palmeras, valija, avión, sombrilla.
- En la app: anotar lo que entra y sale es gratis; categorías, deudas, previstos y emprendimiento son de la versión completa (rotulado).
- Playa realista de `via`: `playa_real.py` (Blender 5.1 por `pip install --target ../bpylib bpy==5.1.2`, Cycles). `PYTHONPATH=../bpylib python3 playa_real.py playa_f 720 18 29:88:2+0:29`, unos 33 s por cuadro con 4 núcleos (media hora); después `medio.py` (pide `opencv-python-headless`) completa los intermedios. `img/logo_r.png` es el logo con esquinas redondeadas. `via.js` usa esos cuadros en lugar de `playa.js`, del que solo queda el avión que sale del frasco. Prueba rápida: `playa_real.py pr 360 16 2.2` (segundos desde que aparece la playa).
