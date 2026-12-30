cd "$(dirname "$0")"
cola(){ for i in $(seq 0 40 235) ; do echo A $i $((i+40)); done; for i in $(seq 235 40 372); do echo B $i $((i+40)); done; for i in $(seq 372 40 734); do echo C $i $((i+40)); done; echo D 730 780; echo D 780 830; echo E 820 890; echo Z 880 930; echo Z 930 990; }
cola | xargs -P 4 -L 1 sh -c 'SP=8; case $0 in C|D|E) SP=7;; esac; bl/bin/python escenas.py $0 720 $SP $1 $2 >> r_$0$1.log 2>&1'
echo LISTO > listo
