# Transcribe un audio con Gemini, para comprobar qué dice la voz generada. Uso: python oir.py audio.mp3 ...
import os, sys, json, base64, time, urllib.request, urllib.error
M = os.environ.get('STT_MODEL', 'gemini-3.8-flash')
for f in sys.argv[1:]:
    body = {'contents': [{'parts': [{'inlineData': {'mimeType': 'audio/mp3', 'data': base64.b64encode(open(f, 'rb').read()).decode()}},
            {'text': 'Transcribí palabra por palabra todo lo que se dice. Después, en una línea, describí la voz (género, acento, tono).'}]}]}
    req = urllib.request.Request(f'https://generativelanguage.googleapis.com/v1beta/models/{M}:generateContent',
                                 json.dumps(body).encode(), {'Content-Type': 'application/json', 'x-goog-api-key': os.environ['GEMINI_API_KEY']})
    try:
        r = json.load(urllib.request.urlopen(req, timeout=180))
        print('==', os.path.basename(f), '\n', ''.join(p.get('text', '') for p in r['candidates'][0]['content']['parts']))
    except urllib.error.HTTPError as e:
        print(e.code, e.read().decode()[:700])
