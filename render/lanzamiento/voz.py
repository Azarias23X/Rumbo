# Narración de Aldo para los videos de lanzamiento, en un solo pedido; se corta por las pausas.
# Uso: python voz.py carpeta   → carpeta/voz/V_N.wav (V = video, N = escena)
import sys, os, json, numpy as np, soundfile as sf
AQUI = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, AQUI + '/../tutorial'); import gemini
D = os.path.abspath(sys.argv[1]) + '/voz'; os.makedirs(D, exist_ok=True)
T = json.load(open(AQUI + '/voces.json', encoding='utf-8')); claves = [(v, i) for v in T for i in range(len(T[v]))]
estilo = json.load(open(AQUI + '/../tutorial/estrategia.json', encoding='utf-8'))['estilo']
toda = D + '/toda.wav'
if not os.path.exists(toda):
    gemini.tts('\n\n'.join(T[v][i] for v, i in claves), 'Alnilam', estilo + ' This is a punchy social media ad: energetic and catchy. Leave a long silence of two full seconds between lines of the transcript, and only very short pauses inside a line.', toda)
x, r = sf.read(toda, dtype='float32'); x = x / np.abs(x).max() * .9; p = r // 100
v = np.array([np.sqrt(np.mean(x[i:i + p] ** 2)) for i in range(0, len(x) - p, p)]) > 0.015
ini, fin = np.argmax(v), len(v) - np.argmax(v[::-1])
huecos, i = [], ini
while i < fin:
    j = i
    while j < fin and v[j] == v[i]: j += 1
    if not v[i]: huecos.append((j - i, i, j))
    i = j
cortes = sorted(sorted(huecos, reverse=True)[:len(claves) - 1], key=lambda h: h[1])
print('pausa más corta usada:', min(h[0] for h in cortes) / 100, '| más larga no usada:', sorted(huecos, reverse=True)[len(claves) - 1][0] / 100 if len(huecos) >= len(claves) else 0)
bordes = [ini] + [c for h in cortes for c in (h[1], h[2])] + [fin]
for n, (vid, i) in enumerate(claves):
    a, b = bordes[2 * n], bordes[2 * n + 1]
    s = x[max(0, a * p - int(.04 * r)):b * p + int(.12 * r)]
    sf.write(f'{D}/{vid}_{i}.wav', s, r)
    print(vid, i, round(len(s) / r, 2), T[vid][i])
