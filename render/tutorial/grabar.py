# Graba TODOS los videos de nuevo con la misma voz (entusiasta y enfática, como siempre): pocos pedidos largos, y se puede retomar si se corta el cupo diario.
# Uso: python grabar.py carpeta   → carpeta/bloqueN.wav (lo que ya existe no se vuelve a pedir)
import sys, os, json
AQUI = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, AQUI); import gemini
ESTILO = ("A man from Buenos Aires, a seasoned adventurer and mentor who loves what he teaches. Enthusiastic, energetic and upbeat, with a smile in the voice, lively brisk pace, "
          "strong emphasis on key words, but still confident and authoritative, never salesy. Argentine Rioplatense Spanish. "
          "It is always the same man: keep the same voice identity, age, vocal timbre, base pitch and microphone distance from the first line to the last, as if recorded in one sitting; "
          "the expressiveness comes from emphasis and intonation, never from changing into another voice or character. "
          "Pause clearly (about one second) after each line of the transcript.")
BLOQUES = [['10-crm', '14-kpis', '15-automatizaciones'], ['01-bienvenida', '02-hoy', '03-proyectos'], ['04-habitos', '05-reino', '06-sprints'], ['07-estrategia', '08-revisiones'],
           ['09-cerebro', '11-finanzas', '12-operaciones'], ['09b-cerebro-detalle'], ['13-marketing', '16-cuenta']]
def frases(v):
    G = json.load(open(AQUI + ('/estrategia.json' if v == '07-estrategia' else f'/videos/{v}.json'), encoding='utf-8'))
    return [((x.get('tts') or x['d']) if isinstance(x, dict) else x[-1]).replace('«', '').replace('»', '') for e in G['escenas'] for x in e['frases']]
if __name__ == '__main__':
    B = sys.argv[1]; os.makedirs(B, exist_ok=True)
    for n, vs in enumerate(BLOQUES):
        f = f'{B}/bloque{n}.wav'
        if os.path.exists(f): continue
        gemini.tts('\n\n'.join(t for v in vs for t in frases(v)), 'Alnilam', ESTILO, f); print('grabado', n, vs, flush=True)
    print('TODO GRABADO')
