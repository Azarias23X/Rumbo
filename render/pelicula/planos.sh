# planos reales → 24 cuadros verticales: id desde largo centro
C=../lanz/clips; cd "$(dirname "$0")"; mkdir -p pl
while read n i a d cx; do mkdir -p pl/$n; ffmpeg -nostdin -v error -y -ss $a -t $d -i $C/$i.mp4 -vf "fps=24,crop='min(iw,ih*9/16)':ih:'max(0,min(iw-ih*9/16,iw*$cx-ih*9/32))':0,scale=1080:1920:flags=lanczos" -q:v 3 pl/$n/%04d.jpg; done <<'L'
alarma 42897 1.6 2 .36
celu 4908 5 2 .80
estres 25575 5.6 2.6 .40
calcu 4533 2.4 2 .60
bajon 25575 11 2.6 .45
cama 39786 0.2 2 .50
estira 31407 0.1 2 .48
gym 52112 1 2 .50
cafe 223 3.9 2 .55
feliz 41174 0.1 2 .5
sonrie 4825 2.6 2.6 .50
