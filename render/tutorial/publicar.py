# Copia los videos terminados a tutorial/ (la carpeta que usa la app) y arma tutorial/lista.js.
# Uso: python publicar.py carpeta_con_videos  (acepta NN-nombre.mp4)
import sys, os, json, shutil, subprocess, hashlib
B = sys.argv[1]; AQUI = os.path.dirname(os.path.abspath(__file__)); DEST = os.path.join(AQUI, '../../tutorial'); os.makedirs(DEST, exist_ok=True)
ORDEN = [('01-bienvenida', ['settings_no'], None), ('02-hoy', ['today'], None), ('03-proyectos', ['projects'], None), ('04-habitos', ['habits'], None), ('05-reino', ['rpg'], None),
         ('06-sprints', ['sprints'], None), ('07-estrategia', ['strategy'], {'titulo': 'Estrategia y OKRs', 'sub': 'Cómo pasar de «quiero» a «lo estoy logrando»', 'glosario': [
             ['OKR', 'Objetivos y Resultados Clave: a dónde querés llegar y cómo sabés que llegás.'], ['Resultado clave', 'Una marca que se puede medir.'],
             ['Check-in', 'Anotar cada tanto cuánto avanzaste.'], ['Índice Rumbo', 'Puntaje de 0 a 100 que resume cómo venís en todo.']]}),
         ('08-revisiones', ['reviews'], None), ('09-cerebro', ['knowledge'], None), ('09b-cerebro-detalle', ['settings_no'], None), ('10-crm', ['crm'], None), ('11-finanzas', ['finance'], None), ('12-operaciones', ['ops'], None),
         ('13-marketing', ['marketing'], None), ('14-kpis', ['kpis'], None), ('15-automatizaciones', ['automations'], None), ('16-cuenta', ['settings'], None)]
L, faltan = [], []
for vid, mods, meta in ORDEN:
    src = os.path.join(B, vid + '.mp4')
    if not os.path.exists(src): faltan.append(vid); continue
    m = meta or json.load(open(f'{AQUI}/videos/{vid}.json', encoding='utf-8'))
    shutil.copy(src, f'{DEST}/{vid}.mp4')
    d = float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', src]))
    L.append({'id': vid, 'mods': [x for x in mods if x != 'settings_no'], 'titulo': m['titulo'], 'sub': m['sub'], 'dur': round(d), 'glosario': m['glosario'],
              'v': hashlib.sha1(open(src, 'rb').read()).hexdigest()[:8],
              'texto': [' '.join(f['d'] if isinstance(f, dict) else f[0] for f in e['frases']) for e in json.load(open(f'{AQUI}/' + ('estrategia.json' if meta else f'videos/{vid}.json'), encoding='utf-8'))['escenas']]})
open(f'{DEST}/lista.js', 'w', encoding='utf-8').write('/* Generado por render/tutorial/publicar.py */\nwindow.RUMBO_TUTORIAL=' + json.dumps(L, ensure_ascii=False, indent=1) + ';\n')
print(len(L), 'videos en tutorial/; faltan:', faltan)
