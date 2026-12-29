#!/bin/sh
# Hoja de revisión: un cuadro por frase. Uso: sh hoja.sh carpeta_del_video.mp4 hoja.jpg
D="${1%.mp4}"; python3 - "$D" "$1" "$2" <<'PY'
import sys, json, subprocess, io
from PIL import Image
D, mp4, out = sys.argv[1:4]; T = json.load(open(D + '/tiempos.json'))
ts = [f['t0'] + (f['t1'] - f['t0']) * .88 for e in T['escenas'] for f in e['frases']]
w, h, cols = 240, 427, 7
o = Image.new('RGB', (cols * (w + 8), ((len(ts) + cols - 1) // cols) * (h + 8)))
for i, t in enumerate(ts):
    png = subprocess.run(['ffmpeg', '-v', 'error', '-ss', str(t), '-i', mp4, '-frames:v', '1', '-f', 'image2pipe', '-vcodec', 'png', '-'], capture_output=True).stdout
    o.paste(Image.open(io.BytesIO(png)).convert('RGB').resize((w, h)), ((i % cols) * (w + 8), (i // cols) * (h + 8)))
o.save(out, quality=85)
PY
