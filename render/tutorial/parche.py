# Cambia solo algunas frases de videos ya narrados, con la misma voz, y deja el resto de la grabación como estaba.
# Uso: python parche.py carpeta_base 01-bienvenida 10-crm …   (07-estrategia usa estrategia.json)
import sys, os, json, hashlib, difflib, concurrent.futures as cf
AQUI = os.path.dirname(os.path.abspath(__file__)); base, vids = os.path.abspath(sys.argv[1]), sys.argv[2:]
src = open(AQUI + '/build.py', encoding='utf-8').read()
exec('import io, base64, time, re, unicodedata, urllib.request, urllib.error\nimport numpy as np, soundfile as sf\n' + src[src.index('def api('):src.index('# ---- narración')])
exec('def norm' + src.split('def norm', 1)[1].split("if not os.path.exists(W + '/cortes.json')")[0])
TR = 'def tramos' + src.split('def tramos', 1)[1].split('def norm')[0]
sys.path.insert(0, AQUI); import gemini
estilo = json.load(open(AQUI + '/estrategia.json', encoding='utf-8'))['estilo']
def dichas(G): return [((x.get('tts') or x['d']) if isinstance(x, dict) else x[-1]).replace('«', '').replace('»', '') for e in G['escenas'] for x in e['frases']]
def guion(v): return json.load(open(AQUI + ('/estrategia.json' if v == '07-estrategia' else f'/videos/{v}.json'), encoding='utf-8'))
def leer(p): return json.load(open(p, encoding='utf-8'))
def viejas(v): return dichas(leer(f'{base}/{v}/voz_guion.json'))
P = [(v, i, t) for v in vids for i, (t, o) in enumerate(zip(dichas(guion(v)), viejas(v), strict=True)) if t != o]
sim = lambda a, b: difflib.SequenceMatcher(None, ''.join(norm(a)), ''.join(norm(b)), autojunk=False).ratio()
def tanda(L):
    wav = f"{base}/parche_{hashlib.sha1(chr(10).join(t for *_, t in L).encode()).hexdigest()[:10]}.wav"
    if not os.path.exists(wav): gemini.tts('\n\n'.join(t for *_, t in L), 'Alnilam', estilo + ' Pause clearly (about one second) after each line of the transcript.', wav)
    x, r = sf.read(wav, dtype='float32'); x = x / np.abs(x).max() * .9; paso = r // 100
    g = {'voz': np.array([np.sqrt(np.mean(x[i:i + paso] ** 2)) for i in range(0, len(x) - paso, paso)]) > 0.018}; exec(TR, g)
    segs = g['tramos'](0, len(g['voz']), 30); oido = [api([parte(x, r, a / 100, b / 100), {'text': 'Transcribí tal cual, solo el texto.'}]) for a, b in segs]
    # cada frase se queda con uno o más trozos seguidos: se busca el reparto que mejor coincide con los textos
    n, m = len(L), len(segs); M = [[(-1, 0)] * (m + 1) for _ in range(n + 1)]; M[0][0] = (0, 0)
    for i in range(1, n + 1):
        for j in range(i, m + 1):
            M[i][j] = max((M[i - 1][k][0] + sim(L[i - 1][2], ' '.join(oido[k:j])), k) for k in range(max(0, j - 7), j) if M[i - 1][k][0] >= 0) if any(M[i - 1][k][0] >= 0 for k in range(max(0, j - 7), j)) else (-1, 0)
    out, j = [], m
    for i in range(n, 0, -1):
        k = M[i][j][1]; out.append((L[i - 1], [wav, segs[k][0] / 100, segs[j - 1][1] / 100], ' '.join(oido[k:j]))); j = k
    return out[::-1]
T = [P[i:i + 13] for i in range(0, len(P), 13)]
with cf.ThreadPoolExecutor(2) as ex: R = sum(ex.map(tanda, T), [])
mal = 0
for (v, i, t), c, o in R:
    s = sim(t, o); mal += s < .9; print('REVISAR' if s < .9 else 'ok', round(s, 2), v, i, f'{c[2]-c[1]:.1f}s', t, '' if s > .97 else '→ ' + o)
    if s < .9: continue
    d = f'{base}/{v}'; C = leer(d + '/cortes.json'); C[i] = [c]; json.dump(C, open(d + '/cortes.json', 'w'))
    open(d + '/marca.txt', 'w').write(hashlib.sha1(('\n'.join(dichas(guion(v))) + estilo).encode()).hexdigest())
sys.exit(1 if mal else 0)
