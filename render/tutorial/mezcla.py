# Música suave y efectos (sintetizados acá, sin material ajeno) mezclados con la voz. Uso: python mezcla.py carpeta
import sys, json, numpy as np, soundfile as sf
W = sys.argv[1]
v, R = sf.read(W + '/voz.wav', dtype='float32')
ev = json.load(open(W + '/eventos.json'))
rng = np.random.default_rng(7)
tt = lambda d: np.arange(int(d * R)) / R
def env(n, a=.005, d=6.0):
    t = np.arange(n) / R
    return np.minimum(1, t / a) * np.exp(-d * t)
def lp(x, k):                       # suavizado simple
    return np.convolve(x, np.ones(k) / k, 'same')
def whoosh():
    t = tt(.5); n = rng.standard_normal(len(t))
    a, b = lp(n, 40), lp(n, 6); p = t / t[-1]
    return (a * (1 - p) + b * p) * np.sin(np.pi * p) ** 2 * .5
def pop():
    t = tt(.14); f = 320 + 700 * np.exp(-30 * t)
    return np.sin(2 * np.pi * np.cumsum(f) / R) * env(len(t), .002, 30) * .5
def click():
    t = tt(.07)
    return (np.sin(2 * np.pi * 1500 * t) * .5 + lp(rng.standard_normal(len(t)), 3)) * env(len(t), .001, 90) * .55
def tecla():
    t = tt(.04)
    return lp(rng.standard_normal(len(t)), 4) * env(len(t), .001, 130) * .45
def nota(f, d=.9, dec=4.0):
    t = tt(d)
    return (np.sin(2 * np.pi * f * t) + .35 * np.sin(4 * np.pi * f * t) + .12 * np.sin(6 * np.pi * f * t)) * env(len(t), .004, dec)
def arpegio(fs, paso=.09, amp=.2):
    out = np.zeros(int((paso * len(fs) + 1.1) * R))
    for i, f in enumerate(fs):
        n = nota(f, 1.1); a = int(i * paso * R); out[a:a + len(n)] += n * amp
    return out
def subir():
    t = tt(.6); f = 300 + 600 * (t / t[-1])
    return np.sin(2 * np.pi * np.cumsum(f) / R) * np.sin(np.pi * t / t[-1]) ** 2 * .12
SFX = {'whoosh': whoosh, 'pop': pop, 'click': click, 'tecla': tecla, 'ding': lambda: arpegio([1046.5, 1568], .08, .16),
       'sube': subir, 'logro': lambda: arpegio([523.25, 659.25, 783.99, 1046.5], .11, .18)}
n = len(v); fx = np.zeros(n)
def poner(dst, t, x):
    a = int(t * R); b = min(len(dst), a + len(x))
    if 0 <= a < b: dst[a:b] += x[:b - a]
for t, k in ev:
    poner(fx, t, SFX[k]())
# música alegre: cuatro acordes mayores, arpegio tipo laúd, bajo saltarín, bombo y shaker
bpm = 112; beat = 60 / bpm; mus = np.zeros(n)
acordes = [[261.63, 329.63, 392.0], [196.0, 246.94, 293.66], [220.0, 261.63, 329.63], [174.61, 220.0, 261.63]]
patron = [0, 1, 2, 1, 2, 0, 2, 1]
def bombo():
    t = tt(.18); f = 50 + 90 * np.exp(-35 * t)
    return np.sin(2 * np.pi * np.cumsum(f) / R) * env(len(t), .002, 22)
def shaker():
    t = tt(.07); x = rng.standard_normal(len(t))
    return (x - lp(x, 5)) * env(len(t), .008, 70)
i = 0
while i * 4 * beat < n / R:
    ac = acordes[i % 4]; t0 = i * 4 * beat
    for j, k in enumerate(patron):
        poner(mus, t0 + j * beat / 2, nota(ac[k] * 2, .5, 9) * (.19 if j % 2 == 0 else .14))
        poner(mus, t0 + j * beat / 2, shaker() * (.035 if j % 2 == 0 else .07))
    for b4 in range(4):
        poner(mus, t0 + b4 * beat, nota(ac[0] / 2 * (1.5 if b4 == 2 else 1), .5, 7) * .2)
        if b4 % 2 == 0: poner(mus, t0 + b4 * beat, bombo() * .3)
    i += 1
# la música baja cuando habla
hab = (lp(np.abs(v), R // 8) > .015).astype('float32')
duck = 1 - .6 * np.clip(lp(hab, R // 3) * 1.5, 0, 1)
fade = np.minimum(1, np.minimum(np.arange(n) / R / 1.0, (n - np.arange(n)) / R / 1.5))
mix = v * .95 + mus * duck * fade * .38 + fx * .7
mix = np.tanh(mix * 1.05)
sf.write(W + '/mezcla.wav', mix / max(1e-6, np.abs(mix).max()) * .93, R)
print('eventos', len(ev))
