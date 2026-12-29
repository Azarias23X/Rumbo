# Narración de los videos de lanzamiento (voz de Aldo). Uso: python voces.py carpeta 1 2 3
# Un pedido por video; las frases se separan por los silencios y cada una arranca en su escena.
import sys, os, json, numpy as np, soundfile as sf
AQUI = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, AQUI + '/../tutorial'); import gemini
W = sys.argv[1]
G = {   # (segundo en que entra, segundos disponibles, texto)
    1: [(.25, 2.8, '¿Cuántas apps usás para organizar tu vida?'), (3.3, 4.0, 'Hábitos acá, gastos allá... ¿y lo importante?'), (7.6, 2.2, 'Todo eso, en una sola.'),
        (10.0, 8.0, 'Tu día, tus hábitos, tu plata y tus proyectos: todo junto.'), (18.4, 3.0, 'Y cada avance mueve tu mundo.'), (21.7, 3.7, 'Rumbo. Tu vida en orden, como en un juego.')],
    2: [(.3, 3.0, '¿Cuántos días de racha tenés?'), (3.6, 3.9, 'Muy bien. ¿Y qué cambió en tu vida?'), (7.75, 2.2, 'Imaginá una racha que te haga progresar.'),
        (10.1, 5.4, 'Cada hábito cumplido te da experiencia, y subís de nivel.'), (15.9, 3.4, 'Tu constancia te hace avanzar en tu propio mundo.'), (19.6, 3.8, 'Que tu racha te lleve a algún lado. Rumbo.')],
    3: [(.3, 3.1, '¿Otra vez los mismos propósitos?'), (3.8, 4.4, 'Gimnasio, ahorrar, leer... y en enero, chau.'), (8.45, 2.6, 'No te falta voluntad. Te falta un sistema.'),
        (11.25, 3.8, 'Con Rumbo, cada propósito tiene un plan.'), (15.4, 3.3, 'Y lo seguís día a día.'), (19.1, 3.0, 'Como en un juego.'), (22.4, 4.0, 'Arrancá tu dos mil veintisiete con Rumbo.')]}
estilo = json.load(open(AQUI + '/../tutorial/estrategia.json', encoding='utf-8'))['estilo']
for v in map(int, sys.argv[2:]):
    crudo = f'{W}/voz{v}-crudo.wav'
    if not os.path.exists(crudo):
        gemini.tts('\n\n'.join(t for _, _, t in G[v]), 'Alnilam', estilo + ' This is a punchy social media ad: energetic. Pause clearly (more than one second) after each line of the transcript.', crudo)
    x, r = sf.read(crudo, dtype='float32'); x = x / np.abs(x).max()
    p = r // 100; on = np.array([np.sqrt(np.mean(x[i:i + p] ** 2)) for i in range(0, len(x) - p, p)]) > .02
    tr, i = [], 0
    while i < len(on):
        if on[i]:
            j = i
            while j < len(on) and on[j]: j += 1
            if tr and i - tr[-1][1] < 12: tr[-1][1] = j
            else: tr.append([i, j])
            i = j
        else: i += 1
    tr = [t for t in tr if t[1] - t[0] > 8]
    n = len(G[v])
    if len(tr) < n: raise SystemExit(f'video {v}: solo {len(tr)} tramos para {n} frases')
    # las n-1 pausas más largas separan las frases
    cortes = sorted(sorted(range(len(tr) - 1), key=lambda k: tr[k + 1][0] - tr[k][1], reverse=True)[:n - 1])
    grupos, a = [], 0
    for c in cortes + [len(tr) - 1]: grupos.append((tr[a][0] * p, tr[c][1] * p)); a = c + 1
    json.dump({'wav': crudo, 'frases': [[t, d, s / r, e / r, txt] for (t, d, txt), (s, e) in zip(G[v], grupos)]}, open(f'{W}/voz{v}.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    for (t, d, txt), (s, e) in zip(G[v], grupos): print(v, round((e - s) / r, 2), 'de', d, '|', txt)
