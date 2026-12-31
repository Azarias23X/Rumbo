# Tutoriales cortos (vertical, 30 cps): `proy` «¿Tarea o proyecto?» 51 s, `mic` «Tus gastos, hablando» 27 s, `volver` «¿Dejaste todo?» 27 s
En una carpeta con `base.*`, `cuadros.js` y `enc.sh` de `../utiles`, tipografías en `f/`, `sfx/`, `img/` y `voz/` (igual que `../videotutorial`):
1. Pantallas reales sin red: `pan_proy.js`, `pan_mic.js`, `pan_volver.js`.
2. Voz (Gemini, Alnilam): `voz.py` (proy → `voz/a.wav`), `voz2.py mic|volver`. Cortes: `arma.py NOMBRE voz.wav VELOCIDAD` (1.1 proy, 1.08 las otras) → `t_NOMBRE.json`. Con otra toma cambian los índices de las frases.
3. `cuadros.js NOMBRE NOMBRE_f desde hasta` por tandas a la vez → `mix.py NOMBRE` → `enc.sh NOMBRE salida.mp4`. Portadas: `portadas.js`.
- `motor.js` es lo común: `telefono` (pantallas, cámara, toques, recuadros), `paso`, `ejemplo`, `cierre`. Para otro tutorial basta un HTML nuevo.
- `oir.py`: 20 usos por día y 5 por minuto con el modelo por defecto; `STT_MODEL=gemini-3.1-flash-lite` tiene cupo aparte. «rumbopa» lo escriben distinto según el modelo; por eso la dirección va grande en pantalla.
