# Graba TODOS los videos de nuevo con una voz pareja: pocos pedidos largos, y se puede retomar si se corta el cupo diario.
# Uso: python grabar.py carpeta   → carpeta/bloqueN.wav (lo que ya existe no se vuelve a pedir)
import sys, os, json
AQUI = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, AQUI); import gemini
ESTILO = ("Same single narrator from the first line to the last: Aldo, a warm adult man from Buenos Aires, a seasoned guide. Argentine Rioplatense Spanish. "
          "Medium-low, steady pitch; relaxed, close and friendly, with a light smile, like a tutorial voice-over recorded in one sitting. "
          "Keep exactly the same pitch, timbre, age, volume, pace and microphone distance on every line, also in questions and exclamations: no character voices, no shouting, no whispering, no excitement peaks. "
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
