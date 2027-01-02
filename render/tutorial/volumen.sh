#!/bin/sh
# Lleva un video terminado a -16 LUFS, para que todos suenen igual de fuerte (no recomprime la imagen). Uso: sh volumen.sh video.mp4
med() { ffmpeg -i "$1" -af ebur128 -f null - 2>&1 | grep 'I:' | tail -1 | sed 's/.*I: *//;s/ LUFS//'; }
for v in "$@"; do a=$(med "$v"); for k in 1 2 3; do i=$(med "$v"); g=$(python3 -c "print(round(-16-($i),2))")
  [ "$(python3 -c "print(int(abs($g)<.4))")" = 1 ] && break
  [ -f "$v.orig" ] || cp "$v" "$v.orig"; t=$(python3 -c "print(round(${t0:-0}+($g),2))"); t0=$t
  ffmpeg -v error -y -i "$v.orig" -map 0:v -map 0:a -c:v copy -af "volume=${t}dB,alimiter=limit=0.85:level=false:attack=3:release=60,aresample=$(ffprobe -v error -select_streams a -show_entries stream=sample_rate -of csv=p=0 "$v.orig")" -c:a aac -b:a 128k -movflags +faststart "$v.tmp.mp4" && mv "$v.tmp.mp4" "$v"; done; t0=; echo "$(basename "$v") $a → $(med "$v")"; done
