# Spionjazz: kontrabass, dempet trompet, vibrafon og visper. Pumpene knirker i bunnen.
import json, sys, numpy as np; from pathlib import Path; H = Path(__file__).parent; sys.path.insert(0, str(H.parent.parent / 'motor')); import lyd as L; from lyd import *
for k, p, n, a in (('kbass', 32, .95, 0), ('vibra', 11, .8, .3), ('demp', 59, .5, -.25), ('gitar', 26, .8, -.35), ('mess', 61, .5, .15)): L.PROG[k], L.NIV[k], L.PAN[k] = p, n, a
d = json.load(open(H / 'data/tidslinje.json')); R, SL = d['replikker'], d['slutt']; F = Film(SL); B = .5; T0 = .2; hat = np.zeros((F.N, 2)); sw = lambda b: T0 + (int(b) + (.64 if b % 1 else 0)) * B
def visp(t, g, lo=4500, hi=11000, dec=38, p=.2):
    x = F.slag(.16, lo, hi, dec); i = int(t * SR); m = min(len(x), F.N - i)
    if m > 0: hat[i:i + m] += x[:m, None] * g * np.sqrt([(1 - p) / 2, (1 + p) / 2])
def bass(b, linje, v=74):
    for w in linje.split():
        a, l = w.split(':'); l = float(l)
        if a != '-': F.n(sw(b), l * B * .92, 'kbass', a, v)
        b += l
# feltet 0-15 og jorda 15-32 (slag)
G = ['G1:1 D2:1 F2:1 D2:1', 'Eb2:1 D2:1 C2:1 A1:1']
for i in range(8): bass(i * 4, G[i % 2] if i < 4 else ['C2:1 G2:1 Bb2:1 G2:1', 'Ab1:1 Eb2:1 G2:1 F#2:1', 'G1:1 D2:1 F2:1 D2:1', 'D2:2 D1:2'][i - 4], 66 + min(i, 3) * 4)
for b in range(4, 30): visp(sw(b), .10 if b % 2 else .05); visp(sw(b + .5), .035) if b % 2 else 0
for b, a in ((4, 'Bb3 D4 F4 A4'), (6.5, 'Bb3 D4 F4 A4'), (12, 'C4 Eb4 G4 A4'), (14.5, 'C4 Eb4 F#4 A4'), (20, 'C4 Eb4 G4 Bb4'), (22.5, 'C4 Eb4 Ab4 Bb4')): F.n(sw(b), 1.2, 'vibra', a, 46)
for b, m, l in ((8, 'D4', .5), (8.5, 'G4', 1.5), (10, 'Bb4', .5), (10.5, 'A4', 2.5), (16, 'Eb4', .5), (16.5, 'G4', 1.5), (18, 'C5', 1), (19, 'Bb4', .5), (19.5, 'F#4', 2.5)): F.n(sw(b), l * B, 'demp', m, 66)
F.n(sw(24), 3.6, TREM, 'G2 D3 Ab3', 44); F.n(sw(28), 1.8, TREM, 'F#2 D3 A3 Eb4', 46)
# arbeideren: et slag per rute, 16.45 / 18.35 / 19.85
for t, a in ((16.45, 'C3 G3 Bb3 Eb4'), (18.35, 'Db3 Ab3 B3 F4'), (19.85, 'D3 A3 C4 F#4')): F.n(t + .12, .35, 'mess', a, 84); F.n(t + .12, 1.3, 'gitar', a, 64); F.dunk(t + .1, .05, 80, 40, .8); visp(t + .1, .22, 2500, 9000, 14)
T0 = 16.5 + .0; bass(0, 'C2:1 G2:1 Bb2:1 G2:1 Db2:1 Ab2:1 B2:1 Ab2:1 D2:1 A2:1 C3:1 A2:1', 70); [visp(sw(b), .09 if b % 2 else .04) for b in range(1, 12)]
# hvem eier den? nesten stille: én bass, vibrafon, stikk
T0 = 23; bass(0, 'G1:2 -:1 G1:1 Ab1:2 -:2 G1:2 -:1 D2:1 Eb2:1 D2:1 Ab1:2 G1:1', 60); F.n(23.0, 5, TREM, 'G3 Bb3', 26); F.n(27.96, .3, PIZZ, 'G3 Db4', 60); F.n(28.0, 4, TREM, 'Ab3 D4', 36)
for t, a in ((25.1, 'F#4 Bb4'), (28.3, 'D5'), (29.0, 'Db5'), (29.7, 'Bb4'), (30.4, 'Ab4 D4 F#4')): F.n(t, 1.8, 'vibra', a, 46)
for t in np.arange(23, 32, 1.0): visp(t, .028, 6000, 12000, 60)
# tittelen
for t, a, l in ((32.25, 'G2 D3 G3 Bb3', .3), (33.6, 'C3 G3 Eb4 G4', .4), (34.2, 'G2 D3 Bb3 D4 F#4 A4', 1.8)): F.n(t, l, 'mess', a, 92); F.n(t, l, HORN, a, 70); F.n(t, 1.4, 'kbass', a.split()[0].replace('3', '2').replace('G2', 'G1'), 90); visp(t, .30, 2500, 10000, 7 if l > 1 else 16); F.dunk(t, .10, 90, 38, 1.4)
F.n(35.4, 2.4, 'vibra', 'G4 Bb4 D5 F#5 A5', 44); T0 = 35.2; bass(0, 'G1:1 D2:1 F2:1 Ab1:1 G1:1', 66)
# effekter
for k in range(9):
    t = .3 + k * 1.848
    if t < 7.4: q = np.arange(int(.8 * SR)) / SR; F.legg(t, np.sin(2 * np.pi * np.cumsum(330 + 160 * np.sin(q * 3.6) + 14 * np.sin(q * 210)) / SR) * np.sin(np.pi * q / .8) ** 2, .018, -.3); F.legg(t + .85, F.slag(.4, 60, 700, 12), .06, -.3)
F.sus(200, 1500, .012, (0, 0), (1, 1), (7.3, 1), (9.3, 0), bob=.4); F.sus(40, 190, .035, (8, 0), (11, 1), (15.8, 1.3), (16.4, 0), bob=.5); F.klukk(12.8, 16.2, 16)
for t in (16.45, 18.35, 19.85, 7.6, 22.85, 32.05): F.legg(t - .05, F.slag(.4, 700, 5200, 11), .035)
for t in (19.1, 20.9): [F.legg(t + j * .16, F.slag(.09, 900, 3600, 45), .022, .4) for j in range(5)]
for t in np.arange(20, 22.8, .46): F.legg(t, F.slag(.1, 150, 1200, 45), .030, .4)
F.sus(500, 1500, .020, (27.0, 0), (27.4, 1), (28.9, 1), (29.2, 0), bob=9); F.sus(90, 400, .008, (23, 0), (24, 1), (31, 1), (32, 0))
ek = [F.spill(k, sys.argv[2]) for k in ('kbass', 'vibra', 'demp', 'gitar', 'mess')]; x = filt(sum(ek), 38, 7500, 1); mus = F.orkester(sys.argv[2]) * .9 + x + romklang(x, 1.6, 5000) * .22; m0 = np.sqrt((mus[np.abs(mus).max(1) > .002] ** 2).mean()); hat = hat + romklang(hat, .9, 8000) * .15; mus = mus / m0 * .052 + hat * .11
st, env = F.stemme(sys.argv[1], R); ut = np.interp(F.t, [0, .1, SL - 1, SL], [0, 1, 1, 0])[:, None]; F.fx *= ut * 1.1
F.miks(mus * ut, st, env, sys.argv[3], [('feltet', 0, 7.7), ('jorda', 7.7, 16.4), ('arbeider', 16.4, 23), ('hvem', 23, 32.2), ('tittel', 32.2, SL)])
