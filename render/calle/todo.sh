cd "$(dirname "$0")"; until [ -f ../k3/listo ]; do sleep 5; done
for i in $(seq 0 28 330); do echo $i $((i+28)); done | xargs -P 4 -L 1 sh -c 'bl/bin/python calle.py 720 8 $0 $1 >> r_$0.log 2>&1'
echo LISTO > listo
