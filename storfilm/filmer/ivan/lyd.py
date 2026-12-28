"""Partitur og effekter til Ivan den grusomme. python filmer/ivan/lyd.py <stemme.mp3> <orkester.sf2> <ut.wav>
Alt er nyskrevet, i d-moll. Dypt kor og klokker hører til tronen, og et hakkebrett spiller temaet til Ivan (IVAN). Når et «nei» slukner, faller en tone ut av akkorden. Rytterne har galopp i trommer og bass.
Når Ivan slår, stopper musikken helt. Til slutt er temaet igjen alene, uten akkorder."""
import json, sys, numpy as np; from pathlib import Path
H = Path(__file__).resolve().parent; sys.path.insert(0, str(H.parent.parent / 'motor')); import lyd as L; from lyd import *
EKSTRA = (('brett', 15, .62, -.15), ('klar', 71, .5, .12), ('pauke', 47, .7, .1))
for k, p, n_, a_ in EKSTRA: L.PROG[k] = p; L.NIV[k] = n_; L.PAN[k] = a_
d = json.load(open(H / 'data/tidslinje.json')); ORD = json.load(open(H / 'data/ord.json')); R, SL = d['replikker'], d['slutt']; a = [r['start'] for r in R]; e = [r['slutt'] for r in R]; F = Film(SL, 31); n, mel, r = F.n, F.mel, F.r
def O(i, w, k=0): return a[i] + [x for x in ORD[i] if x[0].startswith(w)][k][1]
IVAN = 'D4:1 A4:1 G4:1 F4:1 E4:1 F4:1 D4:2'; SVAR = 'F4:1 A4:1 Bb4:1 A4:1 G4:1 E4:1 A4:2'; STOR = 'D4:1 F#4:1 A4:2 B4:1 A4:1 F#4:1 D4:1 E4:2 A4:2'; SORG = 'A3:2 Bb3:1 A3:1 F3:2 E3:2 D3:4'
def flate(t, d_, ak, v=30, bas=None, i=SLO): n(t, d_, i, ak, v); bas and n(t, d_, BAS, bas, v + 4)
def gang(t, til, ak, slag=.55, v=34, ins='brett'):
    N = T(ak); i = 0
    while t < til - .05: n(t, slag * .9, PIZZ if i % 2 == 0 else ins, [N[0] - 12] if i % 4 == 0 else [N[(i * 2) % len(N)]], v + (6 if i % 4 == 0 else 0)); t += slag / 2; i += 1
def galopp(t, til, slag=.36, v=40, g=.028):
    i = 0
    while t < til - .05:
        for x in (0, .5, .75): n(t + x * slag, .16, 'pauke', 'D2' if i % 4 < 3 else 'A1', v + (8 if x == 0 else -6))
        F.legg(t, F.slag(.10, 60, 420, 40), g, r.uniform(-.4, .4)); F.legg(t + slag * .5, F.slag(.08, 90, 600, 45), g * .7, r.uniform(-.4, .4)); t += slag; i += 1
def skritt(t0, t1, dt, g, lo=70, hi=420, spre=.3):
    t = t0
    while t < t1: F.legg(t + r.uniform(-.025, .025), F.slag(.11, lo, hi, 38), g * r.uniform(.6, 1), r.uniform(-spre, spre)); t += dt
def papir(t, g=.02, p=0): F.legg(t, F.slag(.3, 1500, 7500, 9) * np.sin(np.pi * np.linspace(0, 1, int(.3 * SR))), g, p)
def kirke(t, g=.03, f=196, p=0): q = np.arange(int(5 * SR)) / SR; F.legg(t, sum(np.sin(2 * np.pi * f * m * q) * w * np.exp(-q * c) for m, w, c in ((.5, .6, .6), (1, 1, .8), (1.19, .5, 1.2), (1.5, .35, 1.5), (2, .4, 1.9), (2.74, .2, 3))) * np.minimum(1, q * 90), g, p)
def smell(t, g=.06, p=0): F.dunk(t, g, 80, 30, 1.6); F.legg(t, F.slag(.7, 60, 1400, 7), g * .7, p)
def vind(t0, t1, g=.007, lo=250, hi=1100): F.sus(lo, hi, g, (max(0, t0 - .8), 0), (t0 + .6, 1), (t1 - .6, .9), (min(SL, t1 + .8), 0), bob=.4)
def slukk(t): F.legg(t, F.slag(.5, 300, 2600, 9), .024); n(t, 4, KLOKKE, 'D5', 34); n(t + .25, 4.5, 'pauke', 'D2', 46); n(t + .25, 4, BAS, 'D1 D2', 34); kirke(t + .1, .024, 147)
# ---- Moskva og gutten
vind(0, O(0, 'på'), .008); [kirke(.6 + i * 1.5, .022, f, p) for i, (f, p) in enumerate(((196, -.3), (247, .3), (220, -.2)))]; n(.4, 6, KOR, 'D3 A3', 34); n(.4, 6, BAS, 'D2', 32); mel(O(0, 'på') - .3, .52, 'brett', IVAN, 40); flate(O(0, 'på') - .3, 5.6, 'D3 F3 A3', 26, 'D2')
flate(a[1], 3.4, 'Bb2 F3 D4', 28, 'Bb1'); [(n(O(1, 'ingen') - .3 + i * .45, 5, KOR, x, 34), n(O(1, 'ingen') - .3 + i * .45, 3, KLOKKE, y, 32)) for i, (x, y) in enumerate((('D3', 'D5'), ('F3', 'F5'), ('A3', 'A5'), ('D4', 'D6')))]
gang(a[2] - .4, O(2, 'krang') - .5, 'D3 F3 A3 D4 A3'); skritt(a[2] - .8, a[2] + 2, .16, .014); flate(a[2] - .2, 5, 'D3 A3', 24, 'D2'); [n(O(2, 'krang') - .6 + i * .28, .3, HORN, 'D3 A3' if i % 2 else 'Eb3 Bb3', 44) for i in range(7)]; n(O(2, 'krang') - .6, 2.4, TREM, 'D3 Eb3', 34); [F.legg(O(2, 'krang') - .3 + i * .33, F.slag(.16, 180, 900, 18), .016, r.uniform(-.6, .6)) for i in range(6)]
flate(a[3] - .2, 2.6, 'G2 D3 Bb3', 26, 'G1'); n(O(3, 'brått'), 5, BAS, 'D1 D2', 38); kirke(O(3, 'brått'), .026, 147); F.klokke(O(3, 'brått') + .75, .012); mel(O(3, 'brått') + .5, .6, CEL, SORG, 44)
gang(a[4], O(4, 'boj') - .3, 'D3 F3 A3 D4 A3', .5, 38); flate(a[4], 3.4, 'D3 F3 A3', 28, 'D2'); skritt(O(4, 'sørger') - .6, e[4] + 2, .27, .020, 60, 380); n(O(4, 'boj') - .4, 3, HORN, 'D3 A3', 44); F.legg(O(4, 'boj') + 1.1, F.slag(.2, 90, 700, 18), .05, .2); n(e[4] + .2, 4, SLO, 'D3 Eb3', 22); mel(e[4] + .5, .62, 'brett', 'D4:1 A4:1 G4:1 F4:2', 34)
# ---- kroningen
flate(a[5] - .6, 3.4, 'G2 D3 B3', 34, 'G1'); K = O(5, 'kronet'); smell(K, .030); [kirke(K + i * .62, .026, f, p) for i, (f, p) in enumerate(((294, -.4), (370, .4), (220, 0), (294, -.4), (440, .4), (370, 0), (294, -.3), (220, .3)))]; n(K, 7, KOR, 'D3 A3 D4 F#4', 46); n(K, 7, SLO, 'D3 F#3 A3', 40); n(K, 7, BAS, 'D1 D2', 42); mel(K + .1, .5, HORN, STOR, 46); n(O(5, 'tsar'), 3, 'pauke', 'D2', 54)
flate(a[6], 4.4, 'G2 D3 B3', 30, 'G1'); gang(a[6], O(6, 'før') - .3, 'D3 F#3 A3 D4 A3', .5, 34); gang(O(6, 'før') - .3, O(6, 'nå') - .2, 'A2 E3 A3 C#4 E3', .5, 34); u = O(6, 'nå') - .2; [n(u + i * .16, 1.4, 'brett', [62 + x], 36 + i) for i, x in enumerate((0, 2, 4, 5, 7, 9, 11, 12))]; F.sus(80, 500, .014, (u, 0), (u + .4, 1), (u + 1.6, 1), (u + 2, 0)); n(u + 1.5, 3, KOR, 'D3 A3 F#4', 42); n(u + 1.5, 3, BAS, 'D1 D2', 40); smell(u + 1.6, .024)
gang(a[7] - .3, e[7] - .8, 'D3 F#3 A3 D4 B3 A3', .46, 40); mel(a[7] - .1, .46, FELE, STOR, 38); flate(a[7] - .3, 4, 'D3 A3 F#4', 28, 'D2'); flate(a[7] + 3.7, 3.4, 'G2 D3 B3', 28, 'G1'); skritt(O(7, 'samler') - .6, O(7, 'samler') + 1.4, .11, .012, 80, 600, .7); papir(O(7, 'lovbok') - .6, .04); papir(O(7, 'lovbok') - .2, .03); n(O(7, 'lovbok'), 3, HARPE, 'D3 A3 D4 F#4', 42)
# ---- hæren
vind(a[8], e[9], .004); 
for i, t in enumerate(np.arange(a[8] - .3, O(8, 'før') - .5, .46)): n(t, .3, 'pauke', 'D2' if i % 2 == 0 else 'A1', 44); n(t, .4, HORN, ('D3 A3', 'D3 A3', 'E3 B3', 'F#3 A3')[i % 4], 40); F.legg(t, F.slag(.1, 60, 420, 40), .024)
gang(O(8, 'før') - .5, a[9] - .4, 'D3 F3 G3 Bb3 G3', .5, 34, 'klar'); [F.legg(O(8, 'høre') - .4 + i * .3, F.slag(.16, 180, 900, 18), .014, r.uniform(-.3, .6)) for i in range(6)]
for i, t in enumerate(np.arange(a[9] - .4, e[9] - .5, .46)): n(t, .3, 'pauke', 'D2' if i % 2 == 0 else 'A1', 50); F.legg(t, F.slag(.1, 60, 420, 40), .030); n(t, .42, HORN, ('D3 A3 D4', 'D3 A3', 'E3 B3 E4', 'F#3 A3 F#4')[i % 4], 46)
[F.klokke(O(9, 'lønn') - .3 + i * .13, .008 * r.uniform(.5, 1), r.uniform(-.5, .3)) for i in range(14)]; n(a[9], 3.2, SLO, 'D3 F#3 A3', 32); slukk(e[9] - .4)
# ---- Volga
F.sus(200, 1100, .010, (a[10] - 1, 0), (a[10], 1), (O(10, 'fire'), .9), (O(10, 'fire') + 1.4, 0), bob=.7); gang(a[10] - .5, O(10, 'fire') + .3, 'D3 A3 D4 E4 F#4 A3', .42, 42); mel(a[10] - .4, .42, FELE, STOR, 44); mel(a[10] + 4.2 - .4, .42, FELE, STOR, 42); flate(a[10] - .5, 3.6, 'D3 A3 F#4', 32, 'D2'); flate(a[10] + 3, 3.2, 'G2 D3 B3', 32, 'G1'); [smell(O(10, 'kazan') - .9 + i * .45, .05, .4) for i in range(3)]; F.sus(60, 500, .03, (O(10, 'kazan') + .2, 0), (O(10, 'kazan') + .5, 1), (O(10, 'kazan') + 1.8, 0))
t0 = O(10, 'astrakhan') - 1.4; [n(t0 + i * .15, 1.6, 'brett', [62 + x], 34 + i) for i, x in enumerate((0, 4, 7, 9, 12, 14, 16, 19, 21, 24))]; gang(t0, a[11], 'A2 E3 A3 C#4 E3', .42, 36); gang(a[11] - .2, e[11] + 1.6, 'D3 A3 D4 E4 F#4 A3', .42, 40); mel(a[11], .42, FELE, STOR, 42); mel(a[11] + 4.8, .42, HORN, STOR, 38); flate(a[11], 4.6, 'D3 A3 F#4', 32, 'D2'); flate(O(11, 'et') - .2, 5.5, 'G2 D3 B3', 34, 'G1'); I = O(11, 'imperium'); n(I, 4.6, KOR, 'D3 A3 D4 F#4', 46); n(I, 4.6, BAS, 'D1 D2', 40); [kirke(I + i * .8, .020, f) for i, f in enumerate((294, 370, 440))]
# ---- det snur
flate(a[12] - .4, 4, 'D3 F3 A3', 26, 'D2'); D = O(12, 'dør'); F.legg(D + .1, F.slag(.5, 300, 2600, 9), .024); kirke(D + .2, .022, 147); mel(D + .3, .62, CEL, SORG, 46); n(O(12, 'boj') - .8, 3.6, TREM, 'D3 Eb3', 34); n(O(12, 'boj') - .8, 3.4, BAS, 'D1', 40)
galopp(a[13] - .8, O(13, 'nå') - .1, .4, 36, .020); vind(a[13] - .5, O(13, 'nå'), .010); mel(a[13] - .4, .4, 'klar', 'D4:1 F4:1 A4:2 G4:1 F4:1 E4:2 F4:1 D4:3', 42); s = O(13, 'ser') - .5; n(s, 4, TREM, 'D3 Eb3 A3', 38); n(s, 3.8, BAS, 'D1', 40); [n(s + .1 + i * .19, .9, 'brett', [r.choice([74, 75, 77, 81, 82])], 28) for i in range(15)]; [F.dunk(s + i * .72, .03, 58, 34, .5) for i in range(5)]
vind(a[14] - .6, a[15] - .5, .009); [F.klokke(t, .0045, r.uniform(.1, .6)) for t in np.arange(a[14] - .6, e[14] + .3, .27)]; gang(a[14] - .5, O(14, 'jeg') - .4, 'D3 F3 A3 D4 A3', .54, 34); mel(a[14] - .3, .54, 'klar', IVAN, 38); flate(a[14] - .4, 4, 'D3 A3', 24, 'D2'); papir(O(14, 'brev') - .3, .03); papir(O(14, 'jeg') - .4, .04); n(O(14, 'jeg'), 3, SLO, 'Bb2 F3 D4', 28)
[kirke(a[15] - .4 + i * .49, .024, 330 if i % 2 else 294, .4) for i in range(11)]; F.sus(300, 1500, .014, (a[15] - .8, 0), (a[15] + .1, 1), (O(15, 'noen'), .9), (a[16] + .1, 0), bob=5); galopp(a[15] - .3, O(15, 'noen') - .2, .5, 34, .012); n(a[15], 4.4, TREM, 'D3 F3 Ab3', 36); mel(O(15, 'noen') - .1, .5, CEL, 'A3:1 Bb3:1 A3:2 G3:2', 40)
flate(a[16] - .3, 2.2, 'D3 A3', 28, 'D2'); q = O(16, 'dele'); F.legg(q, F.slag(1.2, 700, 6000, 2.6) * (1 + .8 * np.sign(np.sin(np.arange(int(1.2 * SR)) / SR * 190))), .022); n(q, 5, BAS, 'D1 Eb2', 42); n(q, 4.4, TREM, 'D3 Eb3', 32)
gang(a[17], a[18] - .2, 'D3 Eb3 A3 D4 A3', .56, 36); n(O(17, 'eget') - .3, 4, KOR, 'D3 Eb3', 36); mel(a[17] + 3.2, .56, 'klar', IVAN, 38); n(O(17, 'skilt') - .3, 3.4, HORN, 'D3 A3', 38); F.sus(80, 500, .010, (O(17, 'skilt') - .4, 0), (O(17, 'skilt'), 1), (O(17, 'skilt') + .9, 0))
flate(a[18] - .2, 4.4, 'G2 D3 Bb3', 28, 'G1'); mel(a[18], .56, CEL, SORG, 44); skritt(O(18, 'tar') + .5, e[18], .21, .013, 70, 420, .4); papir(O(18, 'gir') + .1, .022); slukk(e[18] - .4)
# ---- de svarte rytterne
galopp(a[19] - 1, a[21] - .5, .36, 40, .034); mel(a[19] - .3, .36, HORN, 'D3:2 A3:2 Bb3:1 A3:1 G3:2 F3:2 E3:2 D3:4 D3:2 F3:2 A3:1 G3:1 F3:2 E3:2 C#3:2 D3:4', 40); n(a[19] - .6, 6.6, TREM, 'D3 F3', 28); n(a[19] - .6, 11, BAS, 'D1 D2', 32); n(O(19, 'snuse') - .3, 7, KOR, 'D3 A3 Bb3', 32); [papir(O(19, 'feie') - .3 + i * .7, .035, .3 - i * .1) for i in range(5)]; mel(e[19] + .2, .36, FELE, 'D4:1 F4:1 A4:2 Bb4:1 A4:1 G4:2 F4:2 E4:2', 44); n(a[20] - .2, 3.6, TREM, 'D3 Eb3 A3', 38); n(O(20, 'jaget') - .2, 2.6, HORN, 'D3 Ab3', 44)
vind(a[21] - .6, a[23], .008); galopp(a[21] + .4, a[22] - .2, .42, 34, .016); kirke(O(21, 'novgorod'), .020, 220, .4); kirke(O(21, 'novgorod') + 1.6, .018, 262, .4); mel(a[21] + 1.2, .6, 'klar', SVAR, 38); flate(a[21], 7.4, 'D3 A3', 24, 'D2')
n(a[22] - .2, 4.4, TREM, 'D3 Eb3 A3', 38); n(a[22] - .2, 4.6, BAS, 'D1', 44); n(a[22], 4.4, KOR, 'D3 F3 Ab3', 38); F.sus(90, 900, .020, (a[22], 0), (a[22] + 1.4, 1), (O(22, 'etter') - .3, .8), (e[22] + .4, 0), bob=6); [n(a[22] + i * .72, .4, 'pauke', 'D2', 44) for i in range(6)]
kirke(e[22] + .7, .018, 147, .2); slukk(a[23] - 2.5)
# ---- landet, og slaget
flate(a[23], 3, 'D3 A3', 28, 'D2'); n(a[23], 2.4, KOR, 'D3 A3', 38); q = O(23, 'stykker') - 1.1; F.legg(q, F.slag(1.8, 40, 500, 1.6), .055); [smell(q + i * .4, .022, r.uniform(-.4, .4)) for i in range(4)]; n(q, 4, BAS, 'D1 Eb1', 42); mel(O(23, 'bønder'), .6, CEL, SORG, 46); flate(O(23, 'bønder'), 5, 'G2 D3 Bb3', 26, 'G1'); skritt(O(23, 'bønder'), e[23] + .8, .23, .012, 70, 420, .5); [n(O(23, 'krig') - .3 + i * .42, .4, 'pauke', 'D2' if i % 2 == 0 else 'A1', 42) for i in range(7)]; [F.legg(O(23, 'tap') - .8 + i * .1, F.slag(.2, 80, 600, 16), .020, r.uniform(-.7, .7)) for i in range(10)]
S = O(24, 'slår'); n(a[24] - .2, S - a[24], BAS, 'D2', 32); n(O(24, 'rasende') - .5, S - O(24, 'rasende') + .3, TREM, 'D3 Eb3', 40); [F.dunk(t, .035, 60, 36, .5) for t in np.arange(O(24, 'rasende') - .4, S - .2, .5)]; F.dunk(S - .02, .10, 90, 28, 2.4); F.legg(S + .75, F.slag(.4, 400, 3000, 12), .03, .3); F.legg(S + 1.0, F.slag(.3, 400, 3000, 14), .018, .4)
vind(S + 1.2, a[26] - .4, .0045, 180, 700); mel(a[25] + .2, .8, CEL, SORG, 44); n(e[25] - .3, 3.8, 'brett', 'D4', 32); n(O(25, 'hadde'), 4, SLO, 'D3', 24)
# ---- arven, navnet og den tomme salen
flate(a[26] - .2, 4.6, 'Bb2 F3 D4', 26, 'Bb1'); mel(a[26] + .2, .7, 'klar', 'F4:1 E4:1 D4:2 C4:1 D4:3', 36); U = O(26, 'senere'); galopp(U + .6, e[26] + .2, .44, 42, .024); n(U, 6.4, TREM, 'D3 F3 Ab3', 36); n(U, 6.4, BAS, 'D1 D2', 40); F.sus(200, 1500, .015, (U, 0), (U + 1.4, 1), (e[26], .9), (a[27] + .3, 0), bob=5); [kirke(U + .8 + i * .56, .018, 330 if i % 2 else 294, -.4) for i in range(8)]; n(O(26, 'fremmede') - .3, 3, HORN, 'D3 Ab3 D4', 44)
n(a[27] - .1, 6.6, KOR, 'D3 A3 D4', 42); n(a[27] - .1, 6.8, BAS, 'D1 D2', 40); gang(a[27], e[27] + .4, 'D3 F3 A3 D4 A3', .56, 36); mel(O(27, 'groz') - .2, .56, HORN, IVAN, 44, opp=-12); smell(O(27, 'skrem') - .2, .026); [n(O(27, 'ros') - 1 + i * .28, .3, 'pauke', 'D2', 40 + i * 2) for i in range(5)]
z = a[28]; mel(z - .2, .66, 'brett', IVAN, 56); n(z - .2, 5, BAS, 'D2', 38); vind(z, SL - 1.5, .007, 200, 900); m = O(28, 'men'); F.legg(m, F.slag(2.6, 40, 900, 1.1) * (1 + .7 * np.sign(np.sin(np.arange(int(2.6 * SR)) / SR * 120))), .022, .4); [F.legg(m + i * .45, F.slag(.14, 300, 2600, 30), .024 * r.uniform(.4, 1), .4) for i in range(11)]; mel(m + .2, .7, 'brett', 'F4:1 A4:1 Bb4:1 A4:2', 50); mel(e[28] + .2, .8, 'brett', 'E4:1 F4:1 D4:3', 48); n(e[28] + 1.8, SL - e[28] - 2.2, SLO, 'D3', 34); n(e[28] + 1.8, SL - e[28] - 2.2, KOR, 'D3', 36)
sp = F.spill('brett', sys.argv[2]) + F.spill('pauke', sys.argv[2]) * 1.1; bl = F.spill('klar', sys.argv[2]); L.PROG = {k: v for k, v in L.PROG.items() if k not in [x[0] for x in EKSTRA]}
sp = filt(sp, 40, 5200, 1); bl = filt(bl, 110, 4200, 1); mus = F.orkester(sys.argv[2]) + sp * .8 + romklang(sp, 3.2, 4600) * .45 + bl * .6 + romklang(bl, 4.2, 4000) * .6
still = np.interp(F.t, [S - .05, S + .06, S + 1.6, S + 2.6], [1, 0, 0, 1])[:, None]; st, env = F.stemme(sys.argv[1], R); ut = np.interp(F.t, [0, .5, SL - 1.8, SL], [0, 1, 1, 0])[:, None]; F.fx *= ut * 1.6
F.miks(mus * ut * still, st, env, sys.argv[3], [('gutten', 0, a[5]), ('kroning', a[5], a[7]), ('hær', a[7], a[10]), ('volga', a[10], a[12]), ('snur', a[12], a[14]), ('brev', a[14], a[17]), ('deling', a[17], a[19]), ('ryttere', a[19], a[21]), ('novgorod', a[21], a[23]), ('land', a[23], a[24]), ('slag', a[24], a[26]), ('arv', a[26], a[28]), ('slutt', a[28], SL)])
