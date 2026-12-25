"""Munnbevegelser til figurer som snakker. python motor/munn.py <film> [stemme.mp3]   Skriver data/munn.json: ett tall fra 0 (lukket) til 9 (vidt åpen) for hvert bilde i filmen, 24 i sekundet, målt på opptaket.
Kjør på nytt etter pust.py. I film.js: const M = await (await fetch('/filmer/<film>/data/munn.json')).json(); aapen = +M[Math.round(t * 24)] / 9"""
import json, os, subprocess, sys, urllib.request; from pathlib import Path; import numpy as np
D = Path(__file__).resolve().parent.parent / 'filmer' / sys.argv[1] / 'data'; d = json.load(open(D / 'tidslinje.json')); SR = 16000
if len(sys.argv) > 2: kilde = open(sys.argv[2], 'rb').read()
else: kilde = urllib.request.urlopen(urllib.request.Request('https://eiriksbok-lyd.eiriksbok.workers.dev/film/storfilm/' + d['lyd'], headers={'User-Agent': 'storfilm'}), timeout=60).read()
x = np.frombuffer(subprocess.run([os.environ.get('FFMPEG', 'ffmpeg'), '-loglevel', 'error', '-i', '-', '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'], input=kilde, capture_output=True, check=True).stdout, np.float32); n = round(d['slutt'] * 24) + 1; ut = np.zeros(n)
for r in d['replikker']:
    for i in range(int(r['start'] * 24), min(n, int(r['slutt'] * 24) + 2)):
        a = r['fra'] + i / 24 - r['start']; s = x[max(0, int((a - .03) * SR)):int((a + .045) * SR)]; ut[i] = np.sqrt((s ** 2).mean()) if len(s) and a < r['til'] + .08 else 0
topp = np.percentile(ut[ut > .01], 88); v = np.clip(ut / topp, 0, 1) ** .7; v[v < .16] = 0; (D / 'munn.json').write_text(json.dumps(''.join(str(int(round(k * 9))) for k in v)) + '\n'); print('Skrev', n, 'bilder')
