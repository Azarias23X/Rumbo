# Corta cada bloque de grabar.py en frases (transcribe los trozos numerados y los alinea con el guion) y deja cortes.json y voz_guion.json por video.
# Uso: python alinear.py carpeta [nro de bloque…]
import sys, os, json, hashlib, difflib, re, unicodedata, base64, io, time, urllib.request, urllib.error, concurrent.futures as cf
import numpy as np, soundfile as sf
AQUI = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, AQUI); from grabar import BLOQUES, frases
src = open(AQUI + '/build.py', encoding='utf-8').read()
exec(src[src.index('def api('):src.index('# ---- narración')]); exec('def norm' + src.split('def norm', 1)[1].split("if not os.path.exists(W + '/cortes.json')")[0])
B = os.path.abspath(sys.argv[1]); NS = [int(a) for a in sys.argv[2:]] or range(len(BLOQUES))
sim = lambda a, b: difflib.SequenceMatcher(None, ''.join(norm(a)), ''.join(norm(b)), autojunk=False).ratio()
def oir(x, r, segs, memo):                         # un pedido por trozo (si van juntos los mezcla), al ritmo del cupo gratis; guarda el avance
    o = json.load(open(memo)) if os.path.exists(memo) else {}
    for a, b in segs:
        k = f'{a}-{b}'
        if k not in o: t = time.time(); o[k] = api([parte(x, r, a, b), {'text': 'Transcribí tal cual, solo el texto.'}]); json.dump(o, open(memo, 'w'), ensure_ascii=False); time.sleep(max(0, 4.2 - time.time() + t))
    return [o[f'{a}-{b}'] for a, b in segs]
def bloque(n):
    wav = f'{B}/bloque{n}.wav'; L = [(v, i, t) for v in BLOQUES[n] for i, t in enumerate(frases(v))]
    x, r = sf.read(wav, dtype='float32'); x = x / np.abs(x).max() * .9; p = r // 100
    e = np.array([np.sqrt(np.mean(x[i:i + p] ** 2)) for i in range(0, len(x) - p, p)]) > .012; segs = []; i = 0
    while i < len(e):                                  # trozos con voz, separados por pausas de 0,3 s o más
        if e[i]:
            if segs and i - segs[-1][1] < 30: segs[-1][1] = i + 1
            else: segs.append([i, i + 1])
        i += 1
    segs = [s for s in segs if s[1] - s[0] > 12]; N, m = len(L), len(segs)
    memo = f'{B}/oido{n}.json'
    oido = oir(x, r, [(a / 100, b / 100) for a, b in segs], memo)
    M = [[(-1, 0)] * (m + 1) for _ in range(N + 1)]; M[0][0] = (0, 0)
    for i in range(1, N + 1):
        for j in range(i, m + 1):
            c = [(M[i - 1][k][0] + sim(L[i - 1][2], ' '.join(oido[k:j])), k) for k in range(max(0, j - 9), j) if M[i - 1][k][0] >= 0]
            if c: M[i][j] = max(c)
    R, j = [], m
    for i in range(N, 0, -1): k = M[i][j][1]; R.append((*L[i - 1], [wav, segs[k][0] / 100, segs[j - 1][1] / 100], ' '.join(oido[k:j]))); j = k
    S = [sim(q[2], q[4]) for q in R]; print(f'bloque {n}: {N} frases, {m} trozos, parecido medio {np.mean(S):.3f}, peor {min(S):.2f}', flush=True); return R[::-1]
for n in NS:
    R = bloque(n)
    for v in BLOQUES[n]:
        d = f'{B}/{v}'; os.makedirs(d, exist_ok=True); Q = [q for q in R if q[0] == v]; json.dump([[q[3]] for q in Q], open(d + '/cortes.json', 'w'))
        G = json.load(open(AQUI + ('/estrategia.json' if v == '07-estrategia' else f'/videos/{v}.json'), encoding='utf-8')); it = iter(frases(v))
        json.dump({'titulo': G['titulo'], 'escenas': [{'id': e.get('id', f'e{k}'), 'frases': [[f['d'] if isinstance(f, dict) else f[0], next(it)] for f in e['frases']]} for k, e in enumerate(G['escenas'])]}, open(d + '/voz_guion.json', 'w'), ensure_ascii=False)
    for v, i, t, c, o in R:
        if sim(t, o) < .93: print('  REVISAR', round(sim(t, o), 2), v, i, [round(s, 2) for s in c[1:]], t, '→', o)
