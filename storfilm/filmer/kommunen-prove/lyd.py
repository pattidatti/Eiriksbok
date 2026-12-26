"""Musikk og effekter til prøven. Klubbas tema fra Kommunen, men i jevn puls: 116 slag i minuttet, pizzicato og fele. Slagene i bildet får hvert sitt lite smell."""
import json, sys, numpy as np; from pathlib import Path
H = Path(__file__).resolve().parent; sys.path.insert(0, str(H.parent.parent / 'motor')); from lyd import *
d = json.load(open(H / 'data/tidslinje.json')); R, SL = d['replikker'], d['slutt']; F = Film(SL, 7); n, mel, r = F.n, F.mel, F.r; B = 60 / 116
KL = 'D4:1 G4:1 A4:.5 B4:1 D5:.5 C5:.5 B4:.5 A4:1 G4:2'; KL2 = 'B4:1 E5:1 D5:.5 B4:1 A4:.5 G4:.5 A4:.5 B4:1 A4:2'
A = {'G': ('G3 B3 D4', 'G2'), 'C': ('G3 C4 E4', 'C2'), 'D': ('F#3 A3 D4', 'D2'), 'E': ('G3 B3 E4', 'E2'), 'A': ('A3 C4 E4', 'A2'), 'B': ('F#3 B3 D4', 'B2')}
def puls(t, til, aks, v=40, tromme=1, flate=0):
    k = 0
    while t < til - .1:
        ak = A[aks[(k // 8) % len(aks)]]; q = k % 8
        if q in (0, 3, 6): n(t, B * .6, PIZZ, ak[1], v + (6 if q == 0 else 0))
        if q in (2, 5, 7): n(t, B * .4, PIZZ, ak[0], v - 8)
        if flate and q == 0: n(t, B * 4.2, SLO, ak[0], flate); n(t, B * 4, BAS, ak[1], flate)
        if tromme:
            if q in (0, 4): F.dunk(t, .035, 90, 48, .3)
            if q in (2, 6): F.legg(t, F.slag(.09, 900, 5000, 36), .010)
            F.legg(t, F.slag(.04, 5000, 11000, 80), .003, .3)
        t += B / 2; k += 1
def plopp(t, h, g=.02, p=0): q = np.arange(int(.13 * SR)) / SR; F.legg(t, np.sin(2 * np.pi * np.cumsum(h * (1 + 5 * q)) / SR) * np.exp(-q * 24), g, p)
def svisj(t, d_=.6, g=.02): x = F.slag(d_, 400, 4200, .1); F.legg(t, x * np.sin(np.pi * np.linspace(0, 1, len(x))) ** 2, g)
def bank(t, g=1.0): F.legg(t, F.slag(.14, 160, 2200, 30), .06 * g); F.dunk(t, .11 * g, 110, 55, .6)
def treff(t, ak, v=52): n(t, .5, SLO, A[ak][0], v); n(t, .5, HORN, A[ak][0], v - 10); n(t, .5, BAS, A[ak][1], v)
# øya
F.sus(200, 1300, .012, (0, 0), (.2, 1), (6.8, .8), (8, 0), (SL, 0), bob=.35); F.maake(1.0, .4); puls(1.0, 6.9, 'GCGD', 36, 0, 24); mel(.9, B, FELE, KL, 44); plopp(2.15, 380); plopp(4.05, 480); plopp(5.0, 620); n(6.95, 1.2, TREM, 'D4 F#4', 26); n(7.0, 1.2, KLOKKE, 'D6 A6', 26); svisj(7.4, 1.0, .02)
# plassene
bank(8.75, .7); treff(8.75, 'G', 46); puls(8.75, 15.0, 'GEC', 40, 1, 22)
for i in range(12): plopp(10.2 + i * .12, 330 * 2 ** ([0, 2, 4, 5, 7, 9, 11, 12, 14, 16, 17, 19][i] / 12), .016, r.uniform(-.5, .5))
t = 12.6
while t < 14.9: x = F.slag(.12, 2600, 8000, 6); F.legg(t, x * np.sin(np.pi * np.linspace(0, 1, len(x))), .009, .1); t += .15
n(14.75, .5, TREM, 'D4 A4', 30); treff(15.36, 'G', 60); svisj(15.3, .7, .03); [plopp(15.36 + i * .07, 500 + i * 60, .016, r.uniform(-.6, .6)) for i in range(12)]; puls(15.36 + B, 17.6, 'G', 46, 1, 28); mel(15.4, B * .75, FI, KL2, 50); svisj(17.1, .7, .024)
# tellingen
puls(17.8, 19.2, 'D', 38, 1, 22)
for i, (t, ak) in enumerate(zip((19.33, 20.5, 21.37, 22.3), 'GACD')): bank(t, .6); treff(t, ak, 50 + i * 3); plopp(t, 400 + i * 90, .02)
[(plopp(22.95 + i * .085, 520 * 2 ** (i * 2 / 12), .018, -.6 + i * .2)) for i in range(7)]; treff(23.55, 'G', 62); n(23.55, .8, KOR, 'G3 D4 B4', 34); n(24.55, 1.6, CEL, 'D3', 40); n(24.95, 1.2, CEL, 'C#3', 38); plopp(24.53, 200, .03); [n(25.5 + i * .3, .3, PIZZ, x, 34) for i, x in enumerate(('D3', 'C#3', 'C3', 'B2'))]
[n(26.95 + i * .2, .2, PIZZ, x, 42) for i, x in enumerate('G4 F#4 G4 F#4 G4 D4'.split())]; svisj(28.4, .4, .02); treff(28.85, 'C', 54); puls(28.85 + B, 31.9, 'CD', 44, 1, 30); mel(28.9, B * .8, FI, KL, 52); [plopp(29.27 + i * .16, 600 + 70 * i, .014, -.6 + i * .24) for i in range(6)]; bank(30.6, .7); svisj(31.6, .8, .022)
# klubba
puls(32.4, 34.1, 'G', 34, 0, 22); plopp(32.8, 420); svisj(34.2, .5, .016); n(34.5, 2.3, TREM, 'B3 D4', 26); [n(34.6 + i * B, .4, PIZZ, x, 34) for i, x in enumerate(('B2', 'D3', 'F#3', 'A3'))]; svisj(36.5, 1.1, .018); treff(38.4, 'E', 42); F.legg(39.02, F.slag(.3, 700, 5000, 9), .02); bank(39.25, .5); mel(39.1, B * .55, FELE, 'B4:1 D5:1 G5:3', 50); svisj(40.15, .6, .022)
# portrettene
puls(40.4, 43.1, 'CD', 42, 1, 28); [bank(40.25 + i * .05, .16) for i in range(10)]; treff(41.3, 'G', 60); mel(41.3, B * .7, HORN, 'D4:1 G4:1 B4:2', 46); [n(43.25 + i * .35, .33, CEL, x, 44) for i, x in enumerate('E3 D#3 E3 D#3 E3 D#3 E3'.split())]; n(43.2, 2.4, TREM, 'E3 G3', 22); svisj(45.6, .8, .018)
# spørsmålet og slaget
n(46.0, 3.1, SLO, 'E3 B3', 24); [plopp(46.1 + x, 380 + i * 50, .012, r.uniform(-.6, .6)) for i, x in enumerate((.25, .85, 1.0, 1.3, 1.6, 1.9))]; [n(46.1 + i * B, .4, PIZZ, x, 36 + 2 * i) for i, x in enumerate(('E3', 'G3', 'A3', 'B3', 'D4'))]; n(48.6, .75, TREM, 'D4 A4 D5', 34); bank(49.35, 2.0); treff(49.35, 'G', 70); [n(49.4 + i * .07, 2.5, HARPE, x, 46) for i, x in enumerate('G3 B3 D4 G4 B4 D5 G5'.split())]
# byen
puls(49.35 + B, 61.8, 'GCED', 44, 1, 28); mel(50.2, B, FI, KL, 44); [plopp(49.7 + i * .11, 300 + 45 * i, .012, r.uniform(-.7, .7)) for i in range(9)]; [n(53.8 + i * .09, .8, KLOKKE, x, 26) for i, x in enumerate('G5 A5 B5 D6 E6 G6'.split())]
F.sus(1500, 7000, .008, (0, 0), (55.6, 0), (55.8, 1), (57, 1), (57.6, 0), (SL, 0), bob=9); [svisj(t, .8, .014) for t in (54.4, 57.3, 59.0)]; [(bank(t, 1.0), treff(t, ak, 56)) for t, ak in ((56.82, 'G'), (58.49, 'C'), (60.89, 'D'))]; F.legg(60.65, F.slag(.2, 200, 1400, 18), .03)
# kongen, og naboen
[plopp(62.95 + i * .22, 420 + 80 * i, .014, -.4 + .4 * i) for i in range(3)]; n(62.0, 2.6, TREM, 'E3 G3', 26); treff(64.72, 'E', 60); n(64.72, 1.0, HORN, 'E3 B3 E4', 56); bank(64.75, 1.6); svisj(65.9, .7, .026); [n(65.95 + i * .07, .3, PIZZ, x, 40) for i, x in enumerate('E4 F#4 G4 A4 B4 C5 D5'.split())]
puls(66.6, 70.4, 'GCD', 48, 1, 34); mel(66.65, B * .85, FI, KL, 54); [plopp(66.6 + i * .09, 420 + 60 * i, .014, -.6 + .24 * i) for i in range(6)]; plopp(68.95, 300, .024); n(70.02, .15, KLOKKE, 'G6', 40); treff(70.75, 'G', 60); n(70.75, 1.9, SLO, 'G3 B3 D4 G4', 40)
mus = F.orkester(sys.argv[2]); st, env = F.stemme(sys.argv[1], [{**k, 'til': k['til'] - max(0, .33 - (R[i + 1]['start'] - k['slutt']))} if i + 1 < len(R) else k for i, k in enumerate(R)])  # tette replikker: halen skal ikke gå inn i den neste
u = np.interp(F.t, [0, .4, SL - .9, SL], [0, 1, 1, 0])[:, None]; F.fx *= u * 1.5
F.miks(mus * u, st, env, sys.argv[3], [('øya', 0, 8), ('plassene', 8, 17.6), ('telling', 17.6, 32), ('klubba', 32, 40), ('vegg', 40, 46), ('slaget', 46, 51), ('byen', 51, 62), ('slutt', 62, SL)])
