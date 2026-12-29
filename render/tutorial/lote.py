# Genera la voz de varios videos con un solo pedido (el plan gratis de Gemini permite pocos por día)
# y deja cada carpeta lista para build.py.  Uso: python lote.py carpeta_base videos/a.json videos/b.json
import sys, os, json, hashlib, difflib
AQUI = os.path.dirname(os.path.abspath(__file__))
base, specs = sys.argv[1], sys.argv[2:]
# las funciones de corte son las de build.py
src = open(AQUI + '/build.py', encoding='utf-8').read()
cab = 'import sys, os, io, json, base64, time, hashlib, difflib, re, unicodedata, subprocess, urllib.request, urllib.error\nimport numpy as np, soundfile as sf\n'
exec(cab + src[src.index('def api('):src.index('# ---- narración')])
exec('def tramos' + src.split('def tramos', 1)[1].split("if not os.path.exists(W + '/cortes.json')")[0])
sys.path.insert(0, AQUI); import gemini
estilo = json.load(open(AQUI + '/estrategia.json', encoding='utf-8'))['estilo']
def dichas(f):
    G = json.load(open(f, encoding='utf-8'))
    return [(x.get('tts') or x['d']).replace('«', '').replace('»', '') for e in G['escenas'] for x in e['frases']]
grupos = [dichas(f) for f in specs]
junto = base + '/lote_' + '_'.join(os.path.basename(f)[:2] for f in specs) + '.wav'
if not os.path.exists(junto):
    gemini.tts('\n\n'.join(sum(grupos, [])), 'Alnilam', estilo + ' Pause clearly (about one second) after each line of the transcript.', junto)
x, r = sf.read(junto, dtype='float32'); x = x / np.abs(x).max() * .9; paso = r // 100
voz = np.array([np.sqrt(np.mean(x[i:i + paso] ** 2)) for i in range(0, len(x) - paso, paso)]) > 0.018
segs, oido = tramos(0, len(voz), 70), []
for a, b in segs:
    oido.append(api([parte(x, r, a / 100, b / 100), {'text': 'Transcribí tal cual, solo el texto.'}])); time.sleep(4)
A = ''.join(''.join(norm(s)) for s in sum(grupos, []))
B, seg_de = '', []
for n, s in enumerate(oido):
    t = ''.join(norm(s)); B += t; seg_de += [n] * len(t)
mapa = {}
for m in difflib.SequenceMatcher(None, A, B, autojunk=False).get_matching_blocks():
    for k in range(m.size): mapa[m.a + k] = m.b + k
ini, letras = 0, 0
for i, (f, g) in enumerate(zip(specs, grupos)):
    letras += len(''.join(''.join(norm(s)) for s in g))
    if i < len(specs) - 1:
        s1 = seg_de[max(mapa[k] for k in mapa if k < letras)]; s2 = seg_de[min(mapa[k] for k in mapa if k >= letras)]
        if s1 == s2: raise SystemExit(f'los videos quedaron pegados sin pausa: revisar {junto}')
        fin, sig = segs[s1][1] / 100 + .3, segs[s1 + 1][0] / 100 - .2
    else:
        fin, sig = len(x) / r, None
    W = os.path.join(base, os.path.splitext(os.path.basename(f))[0]); os.makedirs(W, exist_ok=True)
    sf.write(W + '/narracion.wav', x[int(ini * r):int(fin * r)], r)
    open(W + '/marca.txt', 'w').write(hashlib.sha1(('\n'.join(g) + estilo).encode()).hexdigest())
    for n in ('cortes.json', 'oido.json'):
        if os.path.exists(W + '/' + n): os.remove(W + '/' + n)
    print('listo', W, round(fin - ini, 1), 's')
    ini = sig
