#!/bin/bash
# Lager bare tidsrommene med tekst på nytt (ut/tekst/FRA-TIL.mp4). monter.py legger dem oppå bitene.
# Bruk når bare tekst() i film.js er endret. Slett ut/tekst/ når alle bitene er rendret på nytt.
cd "$(dirname "$0")"; mkdir -p ut/tekst
printf '%s\n' "197 211" "112 124" "61 74" "180 193" "211 224" "226 236" "124 133" "160 168" "265 272" "38 44" | xargs -P 2 -L 1 bash -c 'f=ut/tekst/$0-$1.mp4; [ -f $f ] || { node render.mjs film $0 $1 $f.del.mp4 --n 10 && mv $f.del.mp4 $f && echo "FERDIG $f"; }'
