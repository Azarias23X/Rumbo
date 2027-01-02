# Voz con Gemini TTS. La clave se lee de GEMINI_API_KEY y nunca se guarda ni se muestra.
# Muestras: python gemini.py muestras carpeta Voz1 Voz2 ...
import os, sys, json, base64, time, wave, urllib.request, urllib.error

MODELO = os.environ.get('TTS_MODEL', 'gemini-3.8-flash-tts')

def audio(o):                               # busca el audio en la respuesta, esté donde esté
    if isinstance(o, dict):
        if isinstance(o.get('data'), str) and len(o['data']) > 5000: return o
        o = list(o.values())
    for x in (o if isinstance(o, list) else []):
        try: return audio(x)
        except KeyError: pass
    raise KeyError('audio')

def tts(texto, voz, estilo, out):
    # en los modelos 3.8 el texto se lee tal cual: el estilo va aparte, en speech_metadata (si va en el texto, lo lee en voz alta)
    body = {'model': MODELO, 'input': [{'type': 'text', 'text': texto, 'annotations': [{'type': 'speech_metadata', 'style': estilo}]}],
            'response_format': {'type': 'audio'}, 'generation_config': {'speech_config': [{'voice': voz}]}}
    req = urllib.request.Request('https://generativelanguage.googleapis.com/v1beta/interactions', json.dumps(body).encode(),
                                 {'Content-Type': 'application/json', 'x-goog-api-key': os.environ['GEMINI_API_KEY']})
    for intento in range(5):
        try:
            r = json.load(urllib.request.urlopen(req, timeout=180))
            p = audio(r)
            break
        except urllib.error.HTTPError as e:
            todo = e.read().decode(); msg = todo[:600]
            if 'PerDay' in todo: raise SystemExit('CUPO DEL DIA AGOTADO ' + todo[-900:])
            if e.code in (429, 500, 503) and intento < 4:
                print('reintento', e.code, msg[:200]); time.sleep(30); continue
            raise SystemExit(f'{e.code}: {msg}')
        except (KeyError, IndexError):
            if intento >= int(os.environ.get('SIN_AUDIO', 1)) - 1: raise SystemExit('respuesta sin audio: ' + json.dumps(r)[:600])
    data, mime = base64.b64decode(p['data']), p.get('mime_type') or p.get('mimeType') or ''
    if data[:4] == b'RIFF':
        open(out, 'wb').write(data)
    else:                                   # PCM de 16 bits
        rate = int(mime.split('rate=')[1].split(';')[0]) if 'rate=' in mime else 24000
        with wave.open(out, 'wb') as w:
            w.setnchannels(1); w.setsampwidth(2); w.setframerate(rate); w.writeframes(data)
    return mime

if __name__ == '__main__' and sys.argv[1] == 'muestras':
    estilo = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'estrategia.json'), encoding='utf-8'))['estilo']
    texto = 'Muchos tienen metas. Pocos saben si se están acercando. Soy Aldo, y hoy te enseño a medirlo.'
    for v in sys.argv[3:]:
        print(v, tts(texto, v, estilo, f'{sys.argv[2]}/{v}.wav'))

# Narración completa: python gemini.py guion guion.json salida.wav Voz
if __name__ == '__main__' and sys.argv[1] == 'guion':
    g = json.load(open(sys.argv[2], encoding='utf-8'))
    lineas = [f[-1].replace('«', '').replace('»', '') for e in g['escenas'] for f in e['frases']]
    estilo = g['estilo'] + ' Pause clearly (about one second) after each line of the transcript.'
    print(tts('\n\n'.join(lineas), sys.argv[4], estilo, sys.argv[3]))
