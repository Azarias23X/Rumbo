cd "$(dirname "$0")"
cola(){ for i in $(seq 0 38 112);do echo A $i $((i+38));done; for i in $(seq 112 43 372);do echo B $i $((i+43));done; for i in $(seq 370 44 535);do echo C $i $((i+44));done; for i in $(seq 528 40 688);do echo Z $i $((i+40));done; }
cola | xargs -P 4 -L 1 sh -c 'bl/bin/python prop.py $0 720 6 $1 $2 >> r_$0$1.log 2>&1'
echo LISTO > listo
