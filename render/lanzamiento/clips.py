# Planos reales (Mixkit, licencia libre de uso) → cuadros verticales. Uso: python clips.py carpeta   (con carpeta/clips/ID.mp4)
# Descarga: https://assets.mixkit.co/videos/ID/ID-1080.mp4 — usar solo los de "Mixkit Stock Video Free License".
import sys, os, subprocess
D = sys.argv[1] + '/clips'
#        id: (desde s, largo s, centro horizontal del recorte 0..1)
CLIPS = {'42897': (0, 3, .30), '39786': (.8, 3, .45), '4908': (1, 3, .66), '25575': (3, 6.5, .33), '4533': (3, 4, .56), '31407': (0, 3, .45),
         '223': (2.5, 3, .53), '52112': (.5, 3, .50), '41174': (0, 3, .5), '4825': (0, 4, .45)}
for c, (a, d, cx) in CLIPS.items():
    os.makedirs(f'{D}/{c}', exist_ok=True)
    w, h = map(int, subprocess.check_output(['ffprobe', '-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=width,height', '-of', 'csv=p=0', f'{D}/{c}.mp4']).decode().strip().split(',')[:2])
    vf = 'fps=30,' + (f'crop={round(h * 9 / 16)}:{h}:{max(0, min(w - round(h * 9 / 16), round(w * cx - h * 9 / 32)))}:0,' if w > h else '') + 'scale=1080:1920:flags=lanczos'
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', str(a), '-t', str(d), '-i', f'{D}/{c}.mp4', '-vf', vf, '-q:v', '3', f'{D}/{c}/%04d.jpg'], check=True)
    print(c, len(os.listdir(f'{D}/{c}')))
