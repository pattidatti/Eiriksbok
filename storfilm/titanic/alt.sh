#!/bin/bash
# Hele filmen i 14 biter, to om gangen. Ferdige biter hoppes over; slett en bit for å lage den på nytt.
cd "$(dirname "$0")"
G=(0 20 40 60 80 100 120 140 160 180 200 220 240 256 272)
for i in $(seq 0 13); do echo "$i ${G[$i]} ${G[$((i+1))]}"; done | xargs -P 2 -L 1 bash -c 'f=ut/biter/$(printf %02d $0).mp4; [ -f $f ] || { node render.mjs film $1 $2 $f.del.mp4 --n 10 && mv $f.del.mp4 $f && echo "FERDIG $f"; }'
