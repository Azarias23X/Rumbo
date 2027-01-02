# Voz con Gemini TTS. La clave se lee de GEMINI_API_KEY y nunca se guarda ni se muestra.
# Muestras: python gemini.py muestras carpeta Voz1 Voz2 ...
import os, sys, json, base64, time, wave, urllib.request, urllib.error

MODELO = os.environ.get('TTS_MODEL', 'gemini-3.1-flash-tts-preview')

def tts(texto, voz, estilo, out):
    body = {'contents': [{'parts': [{'text': "### DIRECTOR'S NOTES\n" + estilo + '\n\n### TRANSCRIPT\n' + texto}]}],
            'generationConfig': {'responseModalities': ['AUDIO'],
                                 'speechConfig': {'voiceConfig': {'prebuiltVoiceConfig': {'voiceName': voz}}}}}
    req = urllib.request.Request(f'https://generativelanguage.googleapis.com/v1beta/models/{MODELO}:generateContent',
                                 json.dumps(body).encode(), {'Content-Type': 'application/json', 'x-goog-api-key': os.environ['GEMINI_API_KEY']})
    for intento in range(5):
        try:
            r = json.load(urllib.request.urlopen(req, timeout=180))
            p = r['candidates'][0]['content']['parts'][0]['inlineData']
            break
        except urllib.error.HTTPError as e:
            todo = e.read().decode(); msg = todo[:600]
            if 'PerDay' in todo: raise SystemExit('CUPO DEL DIA AGOTADO ' + todo[-900:])
            if e.code in (429, 500, 503) and intento < 4:
                print('reintento', e.code, msg[:200]); time.sleep(30); continue
            raise SystemExit(f'{e.code}: {msg}')
        except (KeyError, IndexError):
            if intento == 4: raise SystemExit('respuesta sin audio: ' + json.dumps(r)[:600])
    data, mime = base64.b64decode(p['data']), p['mimeType']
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
