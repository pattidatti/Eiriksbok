"""Bytter lydsporet i en ferdig film uten å røre bildet. python lydbytte.py <film> <gammel.mp4> <miks.wav> <ny.mp4>
Stopper hvis bildet eller lengden endres, eller hvis musikk og effekter i pausene ikke er de samme som før."""
import json, os, subprocess, sys; from pathlib import Path
import numpy as np
FF = os.environ.get('FFMPEG', 'ffmpeg'); film, gml, miks, ny = sys.argv[1:5]; SR = 16000
kjor = lambda *a: subprocess.run([FF, '-loglevel', 'error', '-y', *a], stdout=subprocess.PIPE, check=True).stdout
kjor('-i', gml, '-i', miks, '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '160k', '-movflags', '+faststart', ny)
bilde = lambda f: kjor('-i', f, '-map', '0:v', '-c', 'copy', '-f', 'streamhash', '-hash', 'md5', '-').decode().strip(); lyd = lambda f: np.frombuffer(kjor('-i', f, '-map', '0:a', '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'), np.float32).astype(float)
assert bilde(gml) == bilde(ny), 'bildet er endret'
a, b = lyd(gml), lyd(ny); assert abs(len(a) - len(b)) < SR * .1, 'lengden er endret'; n = min(len(a), len(b)); a, b = a[:n], b[:n]
R = json.loads((Path(__file__).parent.parent / 'filmer' / film / 'data/tidslinje.json').read_text('utf8'))['replikker']; stille = np.ones(n, bool)
for r in R: stille[int(max(0, r['start'] - .1) * SR):int((r['slutt'] + 1.5) * SR)] = False
db = lambda x: 10 * np.log10((x ** 2).mean() + 1e-12); s = stille.sum() / SR; avvik = db((a - b)[stille]) - db(a[stille]) if s > 2 else None; tale = db((a - b)[~stille]) - db(a[~stille])
print(f'{film}: bildet er uendret, {n / SR:.1f} s. Pauser {s:.0f} s, avvik i musikk og effekter {avvik if avvik is None else round(avvik, 1)} dB. Under tale {tale:.1f} dB')
assert avvik is None or avvik < -12, 'musikken eller effektene er ikke som før'
assert tale < -10, 'stemmen er ikke det samme opptaket, eller den ligger feil i tid'
