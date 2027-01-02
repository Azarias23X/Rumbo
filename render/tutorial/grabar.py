# Graba TODOS los videos de nuevo con la misma voz (entusiasta y enfática, como siempre): pocos pedidos largos, y se puede retomar si se corta el cupo diario.
# Uso: python grabar.py carpeta   → carpeta/bloqueN.wav (lo que ya existe no se vuelve a pedir)
import sys, os, json
AQUI = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, AQUI); import gemini
ESTILO = ("Bright, higher-pitched tenor, youthful and adventurous: an explorer mentor who loves what he teaches. Very enthusiastic, excited and upbeat, big smile in the voice, "
          "lively brisk pace, lots of melody, strong emphasis on key words, confident. Keep exactly the same voice and energy from the first line to the last. "
          "Natural Rioplatense Spanish accent from Buenos Aires, Argentina. Pause clearly (about one second) after each line.")
BLOQUES = [['10-crm', '14-kpis', '15-automatizaciones'], ['01-bienvenida', '02-hoy', '03-proyectos', '04-habitos'], ['05-reino', '06-sprints', '07-estrategia', '08-revisiones'],
           ['09-cerebro', '11-finanzas', '12-operaciones', '13-marketing'], ['09b-cerebro-detalle', '16-cuenta']]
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
