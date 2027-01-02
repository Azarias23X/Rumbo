# Empareja la voz ENTRE videos: corre cada grabación entera al mismo tono y color de base. No toca la entonación ni el énfasis de cada frase.
# Uso: python emparejar.py carpeta_base salida video…   → salida/video/f00.wav… y cortes.json
import sys, os, json, numpy as np, soundfile as sf, parselmouth
from parselmouth.praat import call
from scipy.signal import firwin2, fftconvolve
TONO = 154        # tono de base de Aldo, en Hz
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
def parejo(X, r, ref):
    """Mismo corrimiento de tono, color y volumen para todas las frases de una grabación."""
    st = 12 * np.log2(np.median([m for m in (tono(x, r) for x in X) if m]) / TONO); Y = []
    for x in X:
        m = tono(x, r)
        Y.append(call(parselmouth.Sound(x, r), 'Change gender', 70, 400, 1.0, m * 2 ** (-st / 12), 1.0, 1.0).values[0] if m and abs(st) > .3 else x)
    d = np.clip((ref - np.median([color(y, r) for y in Y], 0)) * .8, -6, 6)
    h = firwin2(513, np.r_[0, BANDAS, r / 2] / (r / 2), 10 ** (np.r_[d[0], d, d[-1]] / 20)); g = .11 / np.median([volumen(y, r) for y in Y]); S = []
    for y in Y:
        y = fftconvolve(y, h, 'same') * g; pico = np.abs(y).max()
        S.append(np.tanh(y / pico * 1.3) / np.tanh(1.3) * .95 if pico > .95 else y)
    return S, st
if __name__ == '__main__':
    base, sal, vids = sys.argv[1], sys.argv[2], sys.argv[3:]
    fref = f'{base}/color_ref.json'
    if not os.path.exists(fref):
        C = [color(x, r) for v in sorted(os.listdir(base)) if os.path.exists(f'{base}/{v}/cortes.json') for X, r in [cargar(base, v)] for x in X if len(x) > r]
        json.dump(list(np.median(C, 0)), open(fref, 'w'))
    ref = np.array(json.load(open(fref)))
    for v in vids:
        X, r = cargar(base, v); os.makedirs(f'{sal}/{v}', exist_ok=True); C = []; Y, st = parejo(X, r, ref)
        for i, y in enumerate(Y):
            f = os.path.abspath(f'{sal}/{v}/f{i:02}.wav'); sf.write(f, y, r); C.append([[f, .04, round(len(y) / r - .1, 3)]])
        json.dump(C, open(f'{sal}/{v}/cortes.json', 'w')); print(v, len(X), 'frases; corrimiento', round(-st, 1), 'semitonos')
