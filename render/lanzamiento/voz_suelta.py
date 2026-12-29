# Una frase por pedido, solo el texto (sin indicaciones: este modelo las lee en voz alta).
# Uso: python voz_suelta.py carpeta video [escena…]  → carpeta/voz/V_N.wav
import sys, os, json
AQUI = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, AQUI + '/../tutorial'); import gemini, base64, urllib.request, urllib.error, wave, time
D = os.path.abspath(sys.argv[1]) + '/voz'; v = sys.argv[2]; T = json.load(open(AQUI + '/voces.json', encoding='utf-8'))[v]
for i in (map(int, sys.argv[3:]) if sys.argv[3:] else range(len(T))):
    body = {'contents': [{'parts': [{'text': T[i]}]}], 'generationConfig': {'responseModalities': ['AUDIO'], 'speechConfig': {'voiceConfig': {'prebuiltVoiceConfig': {'voiceName': 'Alnilam'}}}}}
    req = urllib.request.Request('https://generativelanguage.googleapis.com/v1beta/models/gemini-3.8-flash-tts:generateContent', json.dumps(body).encode(), {'Content-Type': 'application/json', 'x-goog-api-key': os.environ['GEMINI_API_KEY']})
    for intento in range(4):
        try:
            p = json.load(urllib.request.urlopen(req, timeout=180))['candidates'][0]['content']['parts'][0]['inlineData']; break
        except urllib.error.HTTPError as e:
            msg = e.read().decode()[:300]
            if intento == 3: raise SystemExit(f'{e.code}: {msg}')
            print('reintento', e.code, msg); time.sleep(35)
        except (KeyError, IndexError):
            if intento == 3: raise SystemExit('respuesta sin audio')
    data = base64.b64decode(p['data'])
    if data[:4] == b'RIFF': open(f'{D}/{v}_{i}.wav', 'wb').write(data)
    else:
        with wave.open(f'{D}/{v}_{i}.wav', 'wb') as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(24000); w.writeframes(data)
    print(v, i, 'ok', flush=True)
