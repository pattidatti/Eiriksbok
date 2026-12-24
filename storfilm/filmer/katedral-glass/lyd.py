# Orgel og kor i et stort steinrom. Hvert vindu som tennes legger en tone til akkorden.
import json, sys, numpy as np; from pathlib import Path; H = Path(__file__).parent; sys.path.insert(0, str(H.parent.parent / 'motor')); import lyd as L; from lyd import *
L.PROG['orgel'] = 19; L.NIV['orgel'] = .5; L.PAN['orgel'] = 0
d = json.load(open(H / 'data/tidslinje.json')); R, SL = d['replikker'], d['slutt']; F = Film(SL)
F.n(.2, 9.6, 'orgel', 'D2', 48); F.n(.4, 5, KOR, 'D3 A3', 38); F.mel(1.2, 1.15, HARPE, 'D4:1 A4:1 E5:2 -:1 C5:1 G4:1 A4:2', 40); F.n(4.8, 5.2, KOR, 'F3 C4 E4', 46); F.n(5, 5, SLO, 'D3 A3', 36); F.mel(5.6, 1.1, FI, 'A4:1 C5:1 E5:2.4', 40)
F.n(9.9, 3.4, 'orgel', 'Bb1 Bb2', 46); F.n(9.9, 3.4, KOR, 'D4 F4', 44); F.n(13.1, 3.7, 'orgel', 'C2 C3', 46); F.n(13.1, 3.7, KOR, 'E4 G4', 48); F.mel(10.2, .42, HARPE, 'Bb3:1 D4:1 F4:1 A4:1 D5:1 F5:1 -:1 C4:1 E4:1 G4:1 C5:1 E5:1 G5:2', 46); F.n(10, 6.5, SLO, 'G3 D4', 34)
F.n(16.6, 11.4, 'orgel', 'D2', 40)
for t, a, o in ((18.2, 'A3 A4', 'A5'), (18.85, 'D4', 'D6'), (19.45, 'F#4 F#5', 'F#6')): F.n(t, 28 - t, KOR, a, 46); F.n(t, 3, KLOKKE, o, 44); F.n(t, 4, HARPE, a, 52)
F.n(23.9, 4.2, SLO, 'G3 B3 D4', 46); F.mel(24.2, .8, FI, 'D5:1 E5:1 F#5:1 A5:2', 50); F.mel(24.2, .8, CEL, 'B3:2 D4:3', 44)
for t, dd, a, k in ((28.2, 2.3, 'G1 G2 D3 B3 D4 G4', 'B4 D5'), (30.4, 2.1, 'A1 A2 E3 C#4 E4 A4', 'C#5 E5'), (32.4, 2.4, 'D1 D2 A2 D3 A3 D4 F#4 A4', 'D5 F#5')): F.n(t, dd, 'orgel', a, 58); F.n(t, dd, KOR, k, 54); F.n(t, dd, BAS, a[:2], 50)
for i in range(12): F.n(28.3 + i * .10, 2.5, HARPE, ['G4', 'B4', 'D5', 'G5', 'A5', 'B5', 'D6', 'E6', 'F#6', 'A6', 'B6', 'D7'][i], 38)
F.sus(40, 180, .010, (0, 0), (1.5, 1), (28, 1), (SL - 1, 0), bob=.3); F.sus(1800, 7000, .006, (11.8, 0), (13.8, 1), (16.2, .8), (16.7, 0), bob=2.5)
for t in (12.7, 14.1, 15.3): [F.legg(t + j * .13, np.sin(2 * np.pi * np.cumsum(2900 + 700 * np.sin((q := np.arange(int(.09 * SR)) / SR) * 60 + j)) / SR) * np.sin(np.pi * q / .09) ** 2, .010, .5) for j in range(4)]
F.dunk(17.95, .05); [F.legg(t, F.slag(.5, 700, 5000, 9), .010) for t in (18.2, 18.85, 19.45)]
for i, t in enumerate(np.arange(20.9, 27.3, .7854)): F.legg(t, F.slag(.12, 160, 1900, 48), .040, .05 + i * .02)
sp = F.spill('orgel', sys.argv[2]); sp = filt(sp, 30, 4600, 1); mus = F.orkester(sys.argv[2]) + sp * .55 + romklang(sp, 6, 4200) * .55; F.fx += romklang(F.fx, 5, 4200) * .8
st, env = F.stemme(sys.argv[1], R); st = st + romklang(st, 2.6, 3600, 240, .03, 7) * .05; ut = np.interp(F.t, [0, .3, SL - 1.2, SL], [0, 1, 1, 0])[:, None]; F.fx *= ut * .55
F.miks(mus * ut, st, env, sys.argv[3], [('opp', 0, 9.9), ('skog', 9.9, 16.5), ('farger', 16.5, 28.2), ('rose', 28.2, SL)])
