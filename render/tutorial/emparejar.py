# Empareja la voz: lleva todas las frases a un mismo tono, volumen y color, sin cambiar lo que dice ni los tiempos.
# Uso: python emparejar.py carpeta_base salida video…   → salida/video/f00.wav… y cortes.json
import sys, os, json, numpy as np, soundfile as sf, parselmouth
from parselmouth.praat import call
from scipy.signal import firwin2, fftconvolve
TONO, QUEDA, RANGO = 166, .22, .85        # tono de Aldo en Hz; cuánto de la diferencia se conserva; cuánto sube y baja al hablar
BANDAS = np.array([120, 200, 350, 600, 1000, 1700, 2800, 4500, 7000, 10000])
def tono(x, r):
    f = parselmouth.Sound(x, r).to_pitch_ac(pitch_floor=70, pitch_ceiling=400).selected_array['frequency']; f = f[f > 0]
    return float(np.median(f)) if len(f) > 8 else None
def color(x, r):
    S = np.abs(np.fft.rfft(x)) ** 2; q = np.fft.rfftfreq(len(x), 1 / r)
    c = np.array([10 * np.log10(S[(q >= b / 1.3) & (q < b * 1.3)].mean() + 1e-12) for b in BANDAS]); return c - c.mean()
def volumen(x, r):
    k = r // 50; e = np.array([np.mean(x[i:i + k] ** 2) for i in range(0, len(x) - k, k)]); return np.sqrt(e[e > e.max() * .01].mean())
def cargar(base, v):
    G = json.load(open(f'{base}/{v}/cortes.json')); W, out = {}, []
    for c in G:
        p = []
        for w, a, b in c:
            if w not in W: W[w] = sf.read(w, dtype='float64')
            x, r = W[w]; p += [x[max(0, int((a - .04) * r)):int((b + .1) * r)], np.zeros(int(.22 * r))]
        out.append(np.concatenate(p[:-1]))
    return out, r
def parejo(x, r, ref):
    m = tono(x, r); st = 12 * np.log2(m / TONO) if m else 0
    if m:
        s = parselmouth.Sound(x, r); y = call(s, 'Change gender', 70, 400, 1.0, TONO * 2 ** (st * QUEDA / 12), RANGO, 1.0).values[0]
    else: y = x
    d = np.clip((ref - color(y, r)) * .7, -6, 6)                                   # color: se acerca al de referencia, con tope
    h = firwin2(513, np.r_[0, BANDAS, r / 2] / (r / 2), 10 ** (np.r_[d[0], d, d[-1]] / 20)); y = fftconvolve(y, h, 'same')
    y *= .11 / volumen(y, r); pico = np.abs(y).max()
    if pico > .95: y = np.tanh(y / pico * 1.3) / np.tanh(1.3) * .95
    return y, st
if __name__ == '__main__':
    base, sal, vids = sys.argv[1], sys.argv[2], sys.argv[3:]
    fref = f'{base}/color_ref.json'
    if not os.path.exists(fref):
        C = [color(x, r) for v in sorted(os.listdir(base)) if os.path.exists(f'{base}/{v}/cortes.json') for X, r in [cargar(base, v)] for x in X if len(x) > r]
        json.dump(list(np.median(C, 0)), open(fref, 'w'))
    ref = np.array(json.load(open(fref)))
    for v in vids:
        X, r = cargar(base, v); os.makedirs(f'{sal}/{v}', exist_ok=True); C = []; fuertes = []
        for i, x in enumerate(X):
            y, st = parejo(x, r, ref); f = os.path.abspath(f'{sal}/{v}/f{i:02}.wav'); sf.write(f, y, r); C.append([[f, .04, round(len(y) / r - .1, 3)]])
            if abs(st) > 5: fuertes.append((i, round(st, 1)))
        json.dump(C, open(f'{sal}/{v}/cortes.json', 'w')); print(v, len(X), 'frases; corrección grande en', fuertes)
