# Arma un video tutorial completo a partir de su guion.  Uso: python build.py videos/x.json carpeta_base [--sin-video]
# 1) narración con Gemini (se reutiliza si el texto no cambió)  2) la corta por frase  3) captura  4) anima y codifica
import sys, os, io, json, base64, time, hashlib, difflib, re, unicodedata, subprocess, urllib.request, urllib.error
import numpy as np, soundfile as sf
AQUI = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, AQUI); import gemini
spec_f, base = sys.argv[1], sys.argv[2]
G = json.load(open(spec_f, encoding='utf-8')); nombre = os.path.splitext(os.path.basename(spec_f))[0]
W = os.path.join(base, nombre); os.makedirs(W, exist_ok=True)
estilo = json.load(open(os.path.join(AQUI, 'estrategia.json'), encoding='utf-8'))['estilo']
for i, e in enumerate(G['escenas']): e.setdefault('id', f'e{i}')
frases = [f for e in G['escenas'] for f in e['frases']]
dichas = [(f.get('tts') or f['d']).replace('«', '').replace('»', '') for f in frases]
json.dump(G, open(W + '/guion.json', 'w', encoding='utf-8'), ensure_ascii=False)
it = iter(dichas)
json.dump({'titulo': G['titulo'], 'escenas': [{'id': e['id'], 'frases': [[f['d'], next(it)] for f in e['frases']]} for e in G['escenas']]},
          open(W + '/voz_guion.json', 'w', encoding='utf-8'), ensure_ascii=False)

def api(partes, extra=None):
    body = {'contents': [{'parts': partes}], **(extra or {})}
    for k in range(8):
        q = urllib.request.Request('https://generativelanguage.googleapis.com/v1beta/models/gemini-3.1-flash-lite:generateContent',
                                   json.dumps(body).encode(), {'Content-Type': 'application/json', 'x-goog-api-key': os.environ['GEMINI_API_KEY']})
        try:
            return json.load(urllib.request.urlopen(q, timeout=240))['candidates'][0]['content']['parts'][0]['text'].strip()
        except (urllib.error.URLError, KeyError, IndexError, TimeoutError) as e:
            if k == 7: raise
            time.sleep(20 + 10 * k)

def parte(x, r, a, b):
    f = io.BytesIO(); sf.write(f, x[max(0, int((a - .05) * r)):int((b + .1) * r)], r, format='WAV')
    return {'inlineData': {'mimeType': 'audio/wav', 'data': base64.b64encode(f.getvalue()).decode()}}

# ---- narración
wav, marca = W + '/narracion.wav', hashlib.sha1(('\n'.join(dichas) + estilo).encode()).hexdigest()
if not os.path.exists(wav) or open(W + '/marca.txt').read() != marca:
    gemini.tts('\n\n'.join(dichas), 'Alnilam', estilo + ' Pause clearly (about one second) after each line of the transcript.', wav)
    open(W + '/marca.txt', 'w').write(marca)
    for f in ('cortes.json', 'oido.json'):
        if os.path.exists(W + '/' + f): os.remove(W + '/' + f)

x, r = sf.read(wav, dtype='float32'); x = x / np.abs(x).max() * .9; paso = r // 100
voz = np.array([np.sqrt(np.mean(x[i:i + paso] ** 2)) for i in range(0, len(x) - paso, paso)]) > 0.018

def tramos(a, b, minimo):
    """Trozos con voz entre a y b (en centésimas), separados por silencios de al menos `minimo`."""
    out, i, ini, fin = [], a, None, None
    while i < b:
        j = i
        while j < b and voz[j] == voz[i]: j += 1
        if voz[i]:
            if ini is None: ini = i
            fin = j
        elif j - i >= minimo and ini is not None:
            out.append((ini, fin)); ini = None
        i = j
    if ini is not None: out.append((ini, fin))
    return out

def norm(s):
    s = unicodedata.normalize('NFD', s.lower())
    return re.findall(r'[a-z0-9]+', ''.join(c for c in s if unicodedata.category(c) != 'Mn'))

if not os.path.exists(W + '/cortes.json'):
    segs = tramos(0, len(voz), 70)
    oido = []
    for a, b in segs:
        oido.append(api([parte(x, r, a / 100, b / 100), {'text': 'Transcribí tal cual, solo el texto.'}])); time.sleep(4)
    json.dump(list(zip(segs, oido)), open(W + '/oido.json', 'w'), ensure_ascii=False, default=int)
    # se alinea lo oído con el guion, letra por letra
    A, frase_de = '', []
    for n, s in enumerate(dichas):
        t = ''.join(norm(s)); A += t; frase_de += [n] * len(t)
    B, seg_de = '', []
    for n, s in enumerate(oido):
        t = ''.join(norm(s)); B += t; seg_de += [n] * len(t)
    mapa = {}
    for m in difflib.SequenceMatcher(None, A, B, autojunk=False).get_matching_blocks():
        for k in range(m.size): mapa[m.a + k] = m.b + k
    cortes_en = []                      # para cada límite entre frases: (segmento, posición en letras dentro de lo oído)
    for n in range(len(dichas) - 1):
        ult = max((mapa[i] for i in mapa if frase_de[i] <= n), default=0)
        pri = min((mapa[i] for i in mapa if frase_de[i] > n), default=len(B) - 1)
        cortes_en.append((seg_de[ult], seg_de[pri], (ult + pri + 1) / 2))
    limites = []                        # tiempo de fin de una frase e inicio de la siguiente
    for n, (s1, s2, pos) in enumerate(cortes_en):
        if s1 != s2:                    # cae en una pausa larga
            limites.append((segs[s1][1], segs[s1 + 1][0])); continue
        a, b = segs[s1]; ini_b = seg_de.index(s1); largo = seg_de.count(s1)
        objetivo = a + (b - a) * (pos - ini_b) / max(1, largo)
        sub = tramos(a, b, 12)
        huecos = [(sub[k][1], sub[k + 1][0]) for k in range(len(sub) - 1)]
        huecos = [h for h in huecos if not limites or h[0] > limites[-1][1]]
        if not huecos: raise SystemExit(f'no encuentro dónde cortar después de «{dichas[n]}» (revisar oido.json)')
        limites.append(min(huecos, key=lambda h: abs((h[0] + h[1]) / 2 - objetivo) - (h[1] - h[0]) * 1.5))
    inicios = [segs[0][0]] + [l[1] for l in limites]; fines = [l[0] for l in limites] + [segs[-1][1]]
    C = [[[wav, a / 100, b / 100]] for a, b in zip(inicios, fines)]
    for n, c in enumerate(C):
        if c[0][2] - c[0][1] < .5: raise SystemExit(f'corte raro en «{dichas[n]}» (revisar oido.json)')
    json.dump(C, open(W + '/cortes.json', 'w'))
py = sys.executable
subprocess.run([py, '-I', AQUI + '/voz.py', W + '/voz_guion.json', W + '/cortes.json', W], check=True)

# ---- control: cada frase cortada tiene que parecerse a su texto
T = json.load(open(W + '/tiempos.json')); y, ry = sf.read(W + '/voz.wav', dtype='float32')
oida = api([parte(y, ry, 0, T['dur']), {'text': 'Transcribí palabra por palabra todo lo que se dice.'}])
pares = difflib.SequenceMatcher(None, ' '.join(norm(' '.join(dichas))), ' '.join(norm(oida)), autojunk=False).ratio()
dur = [round(f['t1'] - f['t0'], 2) for e in T['escenas'] for f in e['frases']]
ritmo = [len(s) / d for s, d in zip(dichas, dur)]; med = float(np.median(ritmo))
raros = [dichas[i] for i, v in enumerate(ritmo) if v > med * 1.7 or v < med / 1.7]
print(f'{nombre}: {T["dur"]} s, parecido {pares:.3f}, frases con ritmo raro: {raros}')
open(W + '/transcripcion.txt', 'w').write(oida)
env = dict(os.environ, PY=py)
if not os.path.exists(W + '/shots.json') or '--recapturar' in sys.argv:
    subprocess.run(['node', AQUI + '/captura.js', W + '/guion.json', W], check=True, env=env)
if '--sin-video' not in sys.argv:
    subprocess.run(['node', AQUI + '/render.js', W, os.path.join(base, nombre + '.mp4')], check=True, env=env)
