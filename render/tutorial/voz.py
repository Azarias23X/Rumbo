# Arma la narración y los tiempos. Uso: python voz.py guion.json cortes.json|carpeta_modelo salida
# Con un .json usa audios ya generados (p. ej. con gemini.py): por cada frase, una lista de [archivo, desde, hasta].
import sys, re, json, glob, numpy as np, soundfile as sf
guion, model, out = sys.argv[1:4]
g = json.load(open(guion, encoding='utf-8'))
FPS, t, audio, escenas, rate = 24, 0.0, [], [], None

def recortar(tramos):
    """Une los tramos [archivo, desde, hasta] de una frase y acorta los silencios largos de adentro."""
    out = []
    for wav, a, b in tramos:
        x, r = sf.read(wav, dtype='float32')
        if not re.search(r'/f\d\d\.wav$', wav): x = x / max(1e-6, np.abs(x).max()) * 0.9   # las de emparejar.py ya vienen parejas
        y = x[max(0, int((a - .04) * r)):int((b + .1) * r)].copy()
        k = r // 100; y[:k] *= np.linspace(0, 1, k); y[-k:] *= np.linspace(1, 0, k)
        paso, quieto, keep = r // 100, 0, []
        for i in range(0, len(y), paso):
            p = y[i:i + paso]
            quieto = quieto + 1 if np.sqrt(np.mean(p ** 2)) < 0.012 else 0
            if quieto <= 35: keep.append(p)
        if out: out.append(np.zeros(int(.22 * r), dtype='float32'))
        out.append(np.concatenate(keep))
    return np.concatenate(out), r
if model.endswith('.json'):              # voz ya generada: una lista de tramos por frase
    partes = json.load(open(model))
    def decir(texto): return recortar(partes.pop(0))
else:
    import sherpa_onnx
    tts = sherpa_onnx.OfflineTts(sherpa_onnx.OfflineTtsConfig(model=sherpa_onnx.OfflineTtsModelConfig(vits=sherpa_onnx.OfflineTtsVitsModelConfig(
        model=glob.glob(model + '/*.onnx')[0], tokens=model + '/tokens.txt', data_dir=model + '/espeak-ng-data'), num_threads=4)))
    def decir(texto):
        r = tts.generate(texto, sid=0, speed=0.96)
        a = np.array(r.samples, dtype=np.float32)
        nz = np.nonzero(np.abs(a) > 0.01)[0]
        return (a[max(0, nz[0] - r.sample_rate // 50): nz[-1] + r.sample_rate // 12] if len(nz) else a), r.sample_rate
def silencio(s):
    global t
    audio.append(np.zeros(int(s * rate), dtype=np.float32)); t += s
for e in g['escenas']:
    ini, frases = t, []
    for f in e['frases']:
        a, rate = decir(f[-1])
        if not audio: silencio(0.5); ini = 0.0
        frases.append({'t0': round(t, 3), 't1': round(t + len(a) / rate, 3), 'txt': f[0]})
        audio.append(a); t += len(a) / rate; silencio(0.28)
    silencio(0.45)
    escenas.append({'id': e['id'], 't0': round(ini, 3), 't1': round(t, 3), 'frases': frases})
silencio(1.2); escenas[-1]['t1'] = round(t, 3)
x = np.concatenate(audio); x = x / max(1e-6, np.abs(x).max()) * 0.9
sf.write(out + '/voz.wav', x, rate)

step = rate // FPS
env = [float(np.sqrt(np.mean(x[i:i + step] ** 2))) for i in range(0, len(x), step)]
json.dump({'titulo': g['titulo'], 'fps': FPS, 'dur': round(t, 3), 'escenas': escenas, 'boca': [1 if v > 0.07 else 0 for v in env]}, open(out + '/tiempos.json', 'w'), ensure_ascii=False)
print('duración', round(t, 1), 's')
