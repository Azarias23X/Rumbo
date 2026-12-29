cd "$(dirname "$0")"; for s in "$@"; do bl/bin/python tomas.py $s 720 10 >> render.log 2>&1; done; echo FIN >> render.log
