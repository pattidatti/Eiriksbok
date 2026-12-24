# Sjøvals på trekkspill og pizzicato, undring på klokkespill, og lav treblås når mammuten reiser seg.
import json, sys, numpy as np; from pathlib import Path; H = Path(__file__).parent; sys.path.insert(0, str(H.parent.parent / 'motor')); import lyd as L; from lyd import *
for k, p, n, a in (('trekk', 21, .34, -.2), ('klar', 71, .6, .25), ('fagott', 70, .75, .1), ('fløyte', 73, .5, -.3)): L.PROG[k], L.NIV[k], L.PAN[k] = p, n, a
d = json.load(open(H / 'data/tidslinje.json')); R, SL = d['replikker'], d['slutt']; F = Film(SL); B = .46
V = [('D3', 'A3 D4 F4'), ('D3', 'A3 D4 F4'), ('C3', 'G3 C4 E4'), ('A2', 'A3 C4 E4'), ('Bb2', 'F3 Bb3 D4'), ('F2', 'F3 A3 C4'), ('G2', 'G3 Bb3 D4'), ('A2', 'G3 C#4 E4')]
for i in range(11):
    t = .3 + i * 3 * B; b, a = V[i % 8]
    if t < 15.2: F.n(t, .6, PIZZ, b, 74); [F.n(t + k * B, .3, PIZZ, a, 48) for k in (1, 2)]; F.n(t, 3 * B, 'trekk', a, 40)
F.mel(.3 + 3 * B, B, 'klar', 'A4:2 D5:1 F5:2 E5:1 D5:1 C5:1 G4:1 A4:3 Bb4:1 D5:1 F5:1 E5:1 C5:1 A4:1 Bb4:2 A4:.5 G4:.5 A4:3', 52, bind=1.02)
F.mel(10.9, B * .8, 'trekk', 'D4:1 E4:1 F4:1 G4:1 A4:1 Bb4:1 C5:1 D5:3', 56); F.n(14.3, 1.6, FI, 'D4 F4 A4', 44)
# på dekk: hva er dette?
F.mel(16.8, .5, 'fagott', 'D3:1 F3:.5 A3:.5 G#3:2 -:.5', 58); F.n(16.6, 2.4, PIZZ, 'D2', 60)
for t, a in ((18.95, 'D5 A5'), (19.35, 'E5 B5'), (19.75, 'F#5 C#6'), (20.2, 'A5 E6')): F.n(t, 2.6, KLOKKE, a, 48); F.n(t, 2, HARPE, a, 40)
F.n(19.0, 6.9, FI, 'D4 F#4 A4', 34); F.n(19.0, 3.6, CEL, 'D3 A3', 40); F.n(22.6, 3.5, CEL, 'B2 F#3', 40); F.mel(22.9, .52, 'fløyte', 'F#5:1 E5:.5 F#5:.5 A5:1.5 B5:.5 A5:2', 46)
# mammuten
F.mel(26.3, .42, 'fagott', 'G2:1 -:.5 G2:.5 Bb2:1 A2:1 F#2:1.5', 54)
for k in (27.5, 27.92, 28.34, 28.76): F.n(k, .2, PIZZ, 'D4 Eb4', 44)
for t, a, m in ((29.9, 'G2 D3 Bb3', 'D4 G4'), (31.1, 'Eb2 Bb2 G3', 'Eb4 Bb4'), (32.3, 'C2 G2 C3 Eb3', 'G4 C5'), (33.2, 'D2 A2 D3 F#3', 'F#4 A4 D5')): dd = 1.35 if t < 33 else 1.7; F.n(t, dd, HORN, a, 66); F.n(t, dd, BAS, a.split()[0], 66); F.n(t, dd, FI, m, 56); F.n(t, dd, KOR, m, 40)
for i in range(8): F.n(29.9 + i * .13, .2, PIZZ, ['G3', 'A3', 'Bb3', 'C4', 'D4', 'F4', 'G4', 'Bb4'][i], 56)
# effekter
F.sus(150, 1100, .030, (0, 0), (1, 1), (16, 1), (16.4, .4), (25.7, .4), (26.1, 0), bob=.35); F.sus(1200, 5000, .008, (0, 0), (1, 1), (16, 1), (16.5, .3), (26, 0), bob=.5)
for t in np.arange(.4, 15.6, .30): F.legg(t, F.slag(.13, 60, 340, 30), .030, .25)
F.maake(1.1, .5); F.maake(7.6, -.4); F.maake(24.2, .3); F.klukk(9.8, 12.2, 22); F.sus(500, 4500, .040, (11.8, 0), (12.4, 1), (13.4, .8), (15.4, 0), bob=5)
for t in np.arange(10.3, 14.5, .24): F.legg(t, F.slag(.06, 900, 3400, 55), .014, -.2)
for t in (16.5, 17.1, 17.35, 17.7, 18.0, 18.2): F.legg(t, F.slag(.12, 200, 1500, 34), .040, F.r.uniform(-.4, .4))
for t in np.arange(27.5, 29.1, .42): F.legg(t, F.slag(.07, 300, 1600, 40), .024, -.3)
F.legg(29.35, F.slag(.4, 500, 4200, 9), .030, -.6)
for i in range(16): F.legg(29.9 + i * .10, F.slag(.09, 140, 1100, 38), .045, F.r.uniform(-.3, .4))
for t in (30.15, 30.3, 30.45): F.dunk(t, .08, 70, 34, .7)
q = np.arange(int(1.5 * SR)) / SR; f0 = np.interp(q, [0, .2, .9, 1.5], [170, 330, 300, 160]); ph = 2 * np.pi * np.cumsum(f0 * (1 + .015 * np.sin(q * 40))) / SR; tr = sum(np.sin(ph * k) / k ** .7 for k in range(1, 9)); F.legg(32.35, filt((tr * np.interp(q, [0, .12, 1, 1.5], [0, 1, .8, 0]))[:, None], 180, 2400)[:, 0], .030)
F.sus(200, 900, .012, (26, 0), (27, 1), (34.4, 1), (35.4, 0), bob=.3)
ek = filt(sum(F.spill(k, sys.argv[2]) for k in ('trekk', 'klar', 'fagott', 'fløyte')), 60, 6800, 1); mus = F.orkester(sys.argv[2]) + ek + romklang(ek, 1.5, 5000) * .2
st, env = F.stemme(sys.argv[1], R); ut = np.interp(F.t, [0, .2, SL - 1, SL], [0, 1, 1, 0])[:, None]; F.fx *= ut * .85
F.miks(mus * ut, st, env, sys.argv[3], [('havet', 0, 16.3), ('dekk', 16.3, 26), ('mammut', 26, SL)])
