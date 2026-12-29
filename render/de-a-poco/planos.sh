# planos reales → 24 cuadros verticales: nombre id desde largo centro
cd "$(dirname "$0")"; mkdir -p pl
while read n i a d cx; do mkdir -p pl/$n; f=clips/$i.mp4; [ -f $f ] || f=../lanz/clips/$i.mp4; ffmpeg -nostdin -v error -y -ss $a -t $d -i $f -vf "scale=-2:1920:flags=lanczos,fps=24,crop='min(iw,1080)':1920:'max(0,min(iw-1080,iw*$cx-540))':0" -q:v 3 pl/$n/%04d.jpg; echo $n $(ls pl/$n | wc -l); done <<'E'
estira 31407 0.6 2.4 .48
cafe 223 3.6 2.4 .55
escribe 4953 0.3 2.4 .33
lee 4542 3.5 1.8 .47
camina 4825 2.6 1.8 .50
gasto 4533 2.4 1.8 .60
llama 41174 0.1 1.8 .5
riega 1780 6.5 1.8 .52
luz 1709 1.0 1.8 .38
E
