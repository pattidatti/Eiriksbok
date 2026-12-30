"""Setter sammen en lydprøve av et land slik eleven hører det: hjemme på basen, ute på tur, i full fart, i kamp og stille igjen.

    python scripts/spill-lyd/taakelandet_prove.py skog skogkanten ut.mp3

Etterligner blandingen i src/lib/spillyd/dirigent.ts.
"""
import json
import subprocess
import sys
from pathlib import Path

import numpy as np

ROT = Path(__file__).resolve().parents[2]
MUS = ROT / 'public/audio/taakelandet/musikk'
SR, FORSLAG = 24000, .2
PAN = dict(tema=-.18, svar=.2)


def les(fil):
    r = subprocess.run(['ffmpeg', '-loglevel', 'error', '-i', str(fil), '-f', 'f32le', '-ac', '2', '-ar', str(SR), '-'], capture_output=True, check=True).stdout
    return np.frombuffer(r, np.float32).reshape(-1, 2)


def prove(stykke, bit, ut):
    p = json.loads((ROT / 'src/features/taakelandet/musikkplan.json').read_text())[stykke]
    lengde = p['takt'] * 8
    deler = [(bit, 'tema'), ('tema-a', 'tema'), ('tema-b', 'svar'), ('side-a', 'tema'), ('tema-b', 'begge'), ('stille', 'tema')]
    n = int((len(deler) * lengde + 3) * SR)
    t = np.arange(n) / SR / lengde  # tida målt i biter
    # Slik beveger eleven seg: rolig hjemme, går, løper, møter et monster midt i den fjerde biten, vinner midt i den femte
    fart = np.interp(t, [1, 1.3, 2, 2.3, 4.9, 5.1], [0, .3, .3, 1, 1, 0])
    kamp = np.interp(t, [3.25, 3.27, 4.6, 4.75], [0, 1, 1, 0])
    alt = np.zeros((n, 2))
    for i, (d, mel) in enumerate(deler):
        for l in p['lag']:
            fil = MUS / f'{stykke}-{d}-{l}.mp3'
            if not fil.exists():
                continue
            x = les(fil)
            a = max(0, int((i * lengde + (0 if i == 0 else 0) - FORSLAG + .2) * SR))
            m = min(len(x), n - a)
            q = slice(a, a + m)
            g = {'bunn': 1.0, 'tema': 1.0 if mel == 'tema' else .72 if mel == 'begge' else 0, 'svar': 1.0 if mel == 'svar' else .72 if mel == 'begge' else 0,
                 'fyll': .45 + .3 * fart[q] + .35 * kamp[q], 'puls': fart[q] * (1 - .5 * kamp[q]), 'kamp': kamp[q]}[l]
            v = PAN.get(l, 0)
            alt[q] += x[:m] * (g if np.isscalar(g) else g[:, None]) * np.array([min(1, 1 - v), min(1, 1 + v)])
    alt *= .9 / np.abs(alt).max()
    subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', '-', '-b:a', '128k', ut], input=alt.astype(np.float32).tobytes(), check=True)
    print(ut, f'{n / SR:.0f} s', 'skiller:', [round(i * lengde) for i in range(len(deler))], 'kamp', round(3.25 * lengde), round(4.65 * lengde))


if __name__ == '__main__':
    prove(*sys.argv[1:])
