# Arma los videos de lanzamiento: cuadros con motor.html y música + efectos sintetizados (originales).
# Uso: python hacer.py carpeta_de_trabajo 1 2 3   (la carpeta ya tiene img/, ver pantallas.js)
import sys, os, json, shutil, subprocess, numpy as np, soundfile as sf
AQUI = os.path.dirname(os.path.abspath(__file__)); W = os.path.abspath(sys.argv[1]); R = 44100
shutil.copy(AQUI + '/motor.html', W + '/motor.html'); shutil.copytree(AQUI + '/fuentes', W + '/fuentes', dirs_exist_ok=True)
# duración de cada frase narrada (voz/V_N.wav, ver voz.py)
durs = {}
for v in (1, 2, 3, 4):
    n = 0
    while os.path.exists(f'{W}/voz/{v}_{n}.wav'):
        durs.setdefault(v, []).append(sf.info(f'{W}/voz/{v}_{n}.wav').duration); n += 1
os.makedirs(W + '/voz', exist_ok=True); json.dump(durs, open(W + '/voz/durs.json', 'w'))
rng = np.random.default_rng(7)

def t_(d): return np.arange(int(d * R)) / R
def env(x, a=.005, c=4.0):
    t = np.arange(len(x)) / R; return x * np.minimum(1, t / a) * np.exp(-t * c)
def nota(m): return 440 * 2 ** ((m - 69) / 12)
def tono(f, d, c=4, arm=(1, .3, .1)):
    t = t_(d); return env(sum(a * np.sin(2 * np.pi * f * (i + 1) * t) for i, a in enumerate(arm)), .008, c)
def ruido(d): return rng.uniform(-1, 1, int(d * R))
def suave(x, n): return np.convolve(x, np.ones(n) / n, 'same')
def barre(f0, f1, d):
    t = t_(d); return np.sin(2 * np.pi * np.cumsum(f0 * (f1 / f0) ** (t / d)) / R)

def efecto(k):
    if k == 'click': return np.concatenate([env(ruido(.012), .001, 300), env(barre(2400, 900, .07), .001, 60)]) * .55
    if k == 'tecla': return env(barre(1300, 700, .06), .001, 55) * .4
    if k == 'pop': return env(barre(300, 900, .09), .003, 30) * .5
    if k == 'tic': return env(ruido(.03), .001, 150) * .25
    if k == 'ding': return (tono(nota(88), .5, 8) + tono(nota(95), .5, 9)) * .22
    if k == 'moneda': return np.concatenate([tono(nota(83), .06, 20), tono(nota(90), .3, 10)]) * .2
    if k == 'impacto': return env(barre(150, 40, .6), .002, 6) * .8 + np.pad(env(ruido(.12), .001, 40), (0, int(.48 * R))) * .25
    if k == 'golpe': return env(barre(110, 35, .45), .002, 8) * .9
    if k == 'barrido':
        x = suave(ruido(.42), 6); t = t_(.42); return x * np.sin(np.pi * t / .42) ** 2 * .42
    if k == 'subida':
        t = t_(1.1); return (barre(200, 1400, 1.1) * .18 + suave(ruido(1.1), 4) * .25) * (t / 1.1) ** 2
    if k == 'magia':
        o = np.zeros(int(1.0 * R))
        for i, m in enumerate([76, 79, 83, 88, 91]):
            y = tono(nota(m), .5, 7) * .16; a = int(i * .07 * R); o[a:a + len(y)] += y
        return o
    if k == 'nivel':
        o = np.zeros(int(1.1 * R))
        for i, m in enumerate([72, 76, 79, 84]):
            y = tono(nota(m), .6 if i == 3 else .14, 4, (1, .5, .3)) * .3; a = int(i * .11 * R); o[a:a + len(y)] += y[:len(o) - a]
        return o
    if k == 'tachar': return suave(ruido(.22), 3) * np.sin(np.pi * t_(.22) / .22) * .3
    if k == 'fuegos': return env(suave(ruido(.7), 12), .002, 6) * 1.2 + env(barre(1500, 500, .7), .01, 7) * .08
    raise ValueError(k)

def musica(v, dur, giro):
    """Base propia: cuatro acordes, bombo, palmas, hi-hat, bajo y arpegio."""
    desde = giro
    bpm, acordes = {1: (116, [[57, 60, 64], [53, 57, 60], [48, 52, 55], [55, 59, 62]]),
                           2: (122, [[52, 55, 59], [48, 52, 55], [55, 59, 62], [50, 54, 57]]),
                           3: (108, [[48, 52, 55], [55, 59, 62], [57, 60, 64], [53, 57, 60]]),
                           4: (104, [[50, 53, 57], [46, 50, 53], [53, 57, 60], [48, 52, 55]])}[v]
    beat = 60 / bpm; n = int((dur + 1) * R); o = np.zeros(n)
    def pon(x, t, g=1.0):
        a = int(t * R)
        if 0 <= a < n: o[a:a + len(x)] += x[:n - a] * g
    kick = env(barre(120, 45, .22), .002, 16); palma = env(ruido(.14) - suave(ruido(.14), 8), .002, 30); hat = env(np.diff(ruido(.05), prepend=0), .001, 90)
    b = 0
    while b * beat < dur:
        t = b * beat; ac = acordes[(b // 4) % 4]; lleno = t >= desde    # antes del giro suena apagada; después entra todo
        if b % 4 == 0:
            for m in ac:
                x = tono(nota(m), beat * 4, .5, (1, .2, .05)); x *= np.minimum(1, (beat * 4 - t_(beat * 4)[:len(x)]) / .15)
                pon(x, t, .075)
        if lleno:
            pon(kick, t, .5)
            if b % 2 == 1: pon(palma, t, .18)
            for k in range(2):
                pon(hat, t + k * beat / 2, .09 if k else .05)
                pon(tono(nota(ac[0] - 12), beat * .45, 7, (1, .4)), t + k * beat / 2, .2)
            for k in range(4):
                pon(tono(nota(ac[[0, 1, 2, 1][k]] + 24), beat * .24, 16, (1, .15)), t + k * beat / 4, .055)
        else:
            if b % 2 == 0: pon(kick, t, .22)
            pon(hat, t + beat / 2, .04)
        b += 1
    return o

def capturar(v, d):
    subprocess.run(['node', AQUI + '/cuadros.js', W, str(v), d], check=True)
    return json.load(open(d + '/info.json'))

for v in map(int, sys.argv[2:]):
    d = f'{W}/v{v}'; shutil.rmtree(d, ignore_errors=True); os.makedirs(d)
    info = capturar(v, d)
    dur = info['dur']; o = musica(v, dur, info['giro'])
    habla, gana = np.zeros(int(dur * R)), np.zeros(int(dur * R))
    for i, a in enumerate(info['escenas'][:len(durs.get(v, []))]):
        if a is None: continue
        x, r = sf.read(f'{W}/voz/{v}_{i}.wav')
        x = np.interp(np.arange(int(len(x) * R / r)) * r / R, np.arange(len(x)), x)     # a 44,1 kHz
        x *= .14 / max(1e-6, np.sqrt(np.mean(x ** 2)))
        ini = int((a + .25) * R); habla[ini:ini + len(x)] += x[:len(habla) - ini]; gana[ini:ini + len(x)] = 1
    o = o[:len(habla)]
    for t, k in info['sfx']:
        x = efecto(k); a = int(t * R); o[a:a + len(x)] += x[:len(o) - a]
    k = int(.25 * R); gana = np.convolve(gana, np.ones(k) / k, 'same')      # la música baja mientras habla Aldo
    o = o * (1 - .6 * gana[:len(o)]) + habla[:len(o)] * 1.6
    o[-int(.8 * R):] *= np.linspace(1, 0, int(.8 * R))
    o = np.tanh(o * 1.25); o *= .89 / np.abs(o).max()
    sf.write(d + '/audio.wav', o, R)
    out = f'{W}/rumbo-lanzamiento-{v}.mp4'
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-framerate', '30', '-i', d + '/f%05d.jpg', '-i', d + '/audio.wav', '-c:v', 'libx264', '-preset', 'medium', '-crf', '20',
                    '-pix_fmt', 'yuv420p', '-af', 'loudnorm=I=-15:TP=-1.5:LRA=11', '-c:a', 'aac', '-b:a', '192k', '-ar', '44100', '-shortest', '-movflags', '+faststart', out], check=True)
    print('listo', out, round(dur, 1), 's', flush=True)
