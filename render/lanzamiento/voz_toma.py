# Narración completa de un video en un solo pedido, cortada por las pausas largas.
# Uso: python voz_toma.py carpeta video  → carpeta/voz/V_N.wav
import sys, os, json, numpy as np, soundfile as sf
AQUI = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, AQUI + '/../tutorial'); import gemini
D = os.path.abspath(sys.argv[1]) + '/voz'; v = sys.argv[2]; J = json.load(open(AQUI + '/voces.json', encoding='utf-8')); T = J[v]; os.makedirs(D, exist_ok=True)
estilo = json.load(open(AQUI + '/../tutorial/estrategia.json', encoding='utf-8'))['estilo']
toda = f'{D}/toma_{v}.wav'
if not os.path.exists(toda):
    gemini.tts('\n\n'.join(T), 'Alnilam', J.get(v + '_direccion') or estilo + ' This is a premium cinematic brand film: intimate and serious in the first three lines, then warm, confident and inspiring from the fourth line on. Brisk pace. Leave a long silence of two full seconds between lines of the transcript, and only very short pauses inside a line.', toda)
x, r = sf.read(toda, dtype='float32'); x = x / np.abs(x).max() * .9; p = r // 100
e = np.array([np.sqrt(np.mean(x[i:i + p] ** 2)) for i in range(0, len(x) - p, p)]) > .012
d = np.diff(np.r_[0, e.astype(int), 0]); I, F = np.where(d == 1)[0], np.where(d == -1)[0]
h = sorted(((I[k + 1] - F[k], k) for k in range(len(I) - 1)), reverse=True); c = sorted(k for _, k in h[:len(T) - 1])
print('pausa más corta usada', h[len(T) - 2][0] / 100, 'más larga sin usar', h[len(T) - 1][0] / 100)
for n, (a, b) in enumerate(zip([0] + [k + 1 for k in c], c + [len(I) - 1])):
    s = x[max(0, I[a] * p - int(.04 * r)):F[b] * p + int(.12 * r)]; sf.write(f'{D}/{v}_{n}.wav', s, r); print(n, round(len(s) / r, 2), T[n])
