# Genera la narración (una frase por archivo) y los tiempos. Uso: python voz.py guion.json carpeta_modelo salida
import sys, json, glob, numpy as np, soundfile as sf, sherpa_onnx
guion, model, out = sys.argv[1:4]
tts = sherpa_onnx.OfflineTts(sherpa_onnx.OfflineTtsConfig(model=sherpa_onnx.OfflineTtsModelConfig(vits=sherpa_onnx.OfflineTtsVitsModelConfig(
    model=glob.glob(model + '/*.onnx')[0], tokens=model + '/tokens.txt', data_dir=model + '/espeak-ng-data'), num_threads=4)))
g = json.load(open(guion, encoding='utf-8'))
FPS, t, audio, escenas, rate = 24, 0.0, [], [], None
def silencio(s):
    global t
    audio.append(np.zeros(int(s * rate), dtype=np.float32)); t += s
for e in g['escenas']:
    ini, frases = t, []
    for f in e['frases']:
        r = tts.generate(f[-1], sid=0, speed=0.96)
        rate = r.sample_rate
        if not audio: silencio(0.5); ini = 0.0
        a = np.array(r.samples, dtype=np.float32)
        nz = np.nonzero(np.abs(a) > 0.01)[0]
        if len(nz): a = a[max(0, nz[0] - rate // 50): nz[-1] + rate // 12]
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
