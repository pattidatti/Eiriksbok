# Middelhavet: lyre, fløyte og håndtromme i 6/8. Sitarklang og ku-zheng-farge når varene fra øst kommer.
import json, sys, numpy as np; from pathlib import Path; H = Path(__file__).parent; sys.path.insert(0, str(H.parent.parent / 'motor')); import lyd as L; from lyd import *
for k, p, n, a in (('lut', 24, .75, -.3), ('fløyte', 73, .55, .2), ('obo', 68, .4, -.15), ('sitar', 104, .5, .35), ('koto', 107, .7, -.35), ('dulcimer', 15, .55, .3)): L.PROG[k], L.NIV[k], L.PAN[k] = p, n, a
d = json.load(open(H / 'data/tidslinje.json')); R, SL = d['replikker'], d['slutt']; F = Film(SL); B = .27; tr = np.zeros((F.N, 2))
def tromme(t, g, lav=False):
    q = np.arange(int(.35 * SR)) / SR; x = np.sin(2 * np.pi * np.cumsum((92 if lav else 210) * (1 + .5 * np.exp(-q * 40))) / SR) * np.exp(-q * (11 if lav else 26)); i = int(t * SR); m = min(len(x), F.N - i)
    if m > 0: tr[i:i + m] += x[:m, None] * g; F_ = F.slag(.05, 1500, 6000, 80); tr[i:i + min(len(F_), F.N - i)] += F_[:F.N - i, None] * g * .12
A = ['D3 A3 D4 F#4', 'D3 A3 D4 F#4', 'Eb3 Bb3 Eb4 G4', 'D3 A3 D4 F#4', 'G2 D3 Bb3 D4', 'C3 G3 C4 Eb4', 'Eb3 Bb3 Eb4 G4', 'D3 A3 D4 F#4']
def takt(t, a, v=50, slag=True):
    x = a.split(); [F.n(t + i * B, .9, 'lut', x[k], v + (8 if i in (0, 3) else 0)) for i, k in enumerate((0, 2, 3, 1, 3, 2))]
    if slag: tromme(t, .34, True); tromme(t + 2 * B, .12); tromme(t + 3 * B, .22); tromme(t + 5 * B, .12)
F.n(.2, 3.2, SLO, 'D3 A3', 38); F.n(.3, 3, 'dulcimer', 'D4', 40)
for i in range(6): takt(.4 + i * 6 * B, A[i % 8], 44 + min(i, 3) * 3, i >= 1)
F.mel(.4 + 6 * B, B, 'fløyte', 'A4:2 Bb4:1 A4:3 G4:1 F#4:1 Eb4:1 D4:3 F#4:2 G4:1 A4:3 Bb4:1 A4:1 G4:1 D4:3', 56, bind=1.02)
for i in range(6): takt(10.12 + i * 6 * B, A[(i + 4) % 8], 46, i < 4)
F.n(10.1, 9.4, CEL, 'G2 D3', 34); F.mel(16.6, B * 1.5, 'obo', 'D5:1 Eb5:1 D5:1 C5:1 Bb4:1 A4:3', 50)
for i, m in enumerate('D4 G4 A4 D5'.split()): F.n(12.4 + i * .5, 1.4, HARPE, m, 46)
for i in range(4): takt(19.9 + i * 6 * B * .86, A[(i * 2) % 8], 56); 
F.mel(19.9, B * .86, 'fløyte', 'D5:1 C5:1 Bb4:1 A4:2 F#4:1 G4:1 A4:1 Bb4:1 A4:3', 58, bind=1); F.mel(19.9 + 12 * B * .86, B * .86, 'obo', 'D5:1 C5:1 Bb4:1 A4:2 F#4:1 G4:1 F#4:1 Eb4:1 D4:3', 52)
# silke fra Kina (koto, femtone), pepper fra India (sitar)
F.n(25.4, 4, FI, 'D4 A4', 34); F.n(25.4, 8.4, CEL, 'D2 A2', 36); F.mel(26.0, .24, 'koto', 'A5:1 F#5:1 E5:1 D5:1 B4:1 A4:2 D5:1 E5:2', 58)
F.n(28.6, 4.6, 'sitar', 'D3 A3', 42); F.mel(28.9, .25, 'sitar', 'D4:1 Eb4:1 F#4:2 G4:1 F#4:1 Eb4:1 D4:3', 54); [tromme(28.9 + i * .5, .16 if i % 2 else .26, i % 4 == 0) for i in range(8)]
F.n(31.6, 2.3, FI, 'F#4 A4 D5', 42); F.mel(31.5, .30, 'fløyte', 'A4:1 Bb4:1 A4:1 D5:4', 54); F.n(32.4, 1.6, 'lut', 'D3 A3 D4 F#4 A4', 58); tromme(32.4, .3, True)
# effekter
F.sus(120, 900, .026, (0, 0), (1, 1), (10, .9), (18, .5), (19.8, 0), bob=.4); F.sus(1500, 6000, .010, (0, 0), (1, 1), (7, .4), (12, .1), (13, 0), bob=.8); F.maake(.9, -.5); F.maake(5.2, .4); F.maake(11.0, .2); F.klukk(1, 9.5, 14)
for t in (3.1, 6.4, 8.8, 11.9): q = np.arange(int(.9 * SR)) / SR; F.legg(t, np.sin(2 * np.pi * np.cumsum(150 + 40 * np.sin(q * 5) + 20 * np.sin(q * 170)) / SR) * np.sin(np.pi * q / .9) ** 2, .015)
F.sus(2500, 7500, .010, (12.6, 0), (13.4, 1), (16.2, 1), (16.7, 0), bob=20); F.sus(3500, 8500, .007, (28.8, 0), (29.2, 1), (31.7, 1), (32.1, 0), bob=26); F.sus(1800, 5200, .007, (25.7, 0), (26.4, 1), (27.6, 0), bob=5)
for f, g in ((260, .012), (520, .010), (900, .006)): F.sus(f * .8, f * 1.4, g, (19.6, 0), (20.4, 1), (25.2, 1), (26, .45), (33.4, .45), (34.2, 0), bob=5)
for t in (20.7, 22.2, 23.4, 24.6): F.legg(t, F.slag(.2, 2200, 7000, 22), .010, F.r.uniform(-.6, .6))
ek = filt(sum(F.spill(k, sys.argv[2]) for k in ('lut', 'fløyte', 'obo', 'sitar', 'koto', 'dulcimer')), 60, 7200, 1); mus = F.orkester(sys.argv[2]) + ek + romklang(ek, 1.8, 5000) * .25; mus /= np.sqrt((mus[np.abs(mus).max(1) > .002] ** 2).mean()); mus = mus * .052 + (tr + romklang(tr, .9, 5000) * .15) * .26
st, env = F.stemme(sys.argv[1], R); ut = np.interp(F.t, [0, .2, SL - 1, SL], [0, 1, 1, 0])[:, None]; F.fx *= ut * .9
F.miks(mus * ut, st, env, sys.argv[3], [('havna', 0, 9.8), ('dekk', 9.8, 19.8), ('torget', 19.8, 25.3), ('romer', 25.3, SL)])
