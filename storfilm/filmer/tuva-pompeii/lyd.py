# Tuvas melodi er ny, i G-dur: hoppende på plystring og marimba i Pompeii, borte når Vesuv våkner, og sakte på harpe når hun tenker på de vanlige dagene.
import json, sys, numpy as np; from pathlib import Path; H = Path(__file__).parent; sys.path.insert(0, str(H.parent.parent / 'motor')); import lyd as L; from lyd import *
for k, p, n, a in (('mar', 12, .7, -.25), ('plystre', 78, .3, .15), ('klar', 71, .42, .2), ('uku', 24, .75, .28), ('kbass', 32, .85, 0)): L.PROG[k] = p; L.NIV[k] = n; L.PAN[k] = a
d = json.load(open(H / 'data/tidslinje.json')); R, SL = d['replikker'], d['slutt']; a = [r['start'] for r in R]; e = [r['slutt'] for r in R]; F = Film(SL)
AK = {'G': 'G2 D3 B3', 'C': 'C3 G3 E4', 'D': 'D3 A3 F#4', 'Em': 'E2 B2 G3', 'Am': 'A2 E3 C4', 'Bm': 'B2 F#3 D4', 'Cm': 'C3 G3 Eb4', 'Dm': 'D2 A2 F3', 'Gm': 'G2 D3 Bb3', 'Eb': 'Eb2 Bb2 G3', 'A7': 'A2 G3 C#4'}
TEMA = 'D5:1 -:1 B4:1 D5:1 G5:2 E5:1 -:1 D5:1 -:1 B4:1 G4:1 A4:4 C5:1 -:1 A4:1 C5:1 E5:2 D5:1 -:1 B4:1 A4:1 F#4:1 A4:1 G4:4'; SVAR = 'B4:2 C5:1 D5:1 E5:2 G5:2 F#5:1 E5:1 D5:1 C5:1 B4:4 A4:2 B4:1 C5:1 D5:1 E5:1 F#5:1 A5:1 G5:2 D5:2 G5:4'
sw = lambda n: np.sin(np.pi * np.linspace(0, 1, n)) ** 2
def gang(t0, t1, akk, s, v=40, tromme=True):
    """Ukulele, bass og små klapp i fire. s: en åttedel."""
    N = akk.split(); i = 0; t = t0
    while t < t1 - s * 4:
        k = AK[N[(i // 2) % len(N)]].split(); F.n(t, s * 1.8, 'kbass', [T(k[0] if i % 2 == 0 else k[1])[0] - (0 if T(k[0])[0] < 43 else 12)], v + 14); u = [x + 12 for y in k for x in T(y)]
        for j, w in ((2, 0), (3, -8), (6, 2), (7, -6)): F.n(t + s * j / 2, s * .8, 'uku', u, v - 4 + w)
        if tromme: F.legg(t, F.slag(.12, 60, 320, 30), .016); F.legg(t + s * 2, F.slag(.07, 900, 4200, 55), .008, .1); [F.legg(t + s * j, F.slag(.04, 5000, 11000, 90), .004, -.3) for j in (1, 3)]
        t += s * 4; i += 1
    return t
def teppe(t, l, navn, ins, v):
    for x in navn.split(): F.n(t, l * 1.1, ins, AK[x], v); t += l
def pling(t, toner='G5 B5 D6', v=54): [F.n(t + i * .07, 1.6, KLOKKE, x, v) for i, x in enumerate(toner.split())]
def plopp(t, g=.05, p=0, f=420): q = np.arange(int(.12 * SR)) / SR; F.legg(t, np.sin(2 * np.pi * np.cumsum(f * (1 + 5 * q)) / SR) * np.exp(-q * 34), g, p)
def sus(t, l, g=.012, lo=400, hi=3000, p=0): x = F.slag(l, lo, hi, .5); F.legg(t, x * sw(len(x)), g, p)
def virvel(t, l, opp=True): n = int(l * SR); q = np.linspace(0, 1, n); f = 180 * 2 ** (2.6 * (q if opp else 1 - q)); ph = 2 * np.pi * np.cumsum(f * (1 + .03 * np.sin(q * 60))) / SR; F.legg(t, (np.sin(ph) + .4 * np.sin(1.5 * ph)) * sw(n), .03); sus(t, l, .02, 300, 5000); [F.n(t + l * i / 16, 1.2, HARPE, [55 + [0, 4, 7, 9][i % 4] + 12 * (i // 4)] if opp else [103 - [0, 3, 5, 8][i % 4] - 12 * (i // 4)], 34) for i in range(16)]
S = .27
# ---- kjøkkenet: mikrobølgeovnen summer
q = np.arange(int(31 * SR)) / SR; F.legg(0, (np.sin(2 * np.pi * 100 * q) + .5 * np.sin(2 * np.pi * 200 * q)) * np.interp(q, [0, 3, 5, e[3], e[3] + 2, 31], [0, .5, 1, 1, 2.2, 0]), .0022, .3)
gang(.4, a[1] - .2, 'G C G D', S, 34); F.mel(.4, S, 'mar', 'D5:1 -:1 B4:1 D5:1 G5:4', 44); F.mel(4.6, S, 'mar', 'E5:1 G5:1 -:2 E5:1 G5:1', 40); [plopp(4.4 + i * .52, .03, .3, 200) for i in range(3)]; pling(8.6)
F.mel(e[1] - .3, .2, PIZZ, 'G3:1 -:1 D3:1 G2:2', 50); gang(a[2], a[3] - .2, 'C G Am D', S, 32)
for i in range(8): plopp(a[2] + 2 + i * .33, .022, .35, 700 + i * 40)
pling(a[2] + 4.5, 'D6 G6'); F.mel(a[3], S, PIZZ, 'G3:2 B3:2 C4:2 C#4:2 D4:2 -:2 D3:2', 46); VR = e[3] + 2.6; plopp(e[3] + .55, .06, .35, 500); virvel(VR, 2.6); pling(VR + 2.7, 'G5 D6 G6 B6', 48)
# ---- gata og veggen: hele melodien
P0 = VR + 2.5; gang(P0, a[5] - .3, 'G C Am D G C D G', S, 40); t = F.mel(P0, S, 'plystre', TEMA, 46); F.mel(P0, S, 'mar', TEMA, 40); F.mel(t, S, 'klar', SVAR, 34, opp=-12)
F.sus(300, 1800, .006, (P0, 0), (P0 + 1.5, 1), (a[13], .8), (a[17] - 1, .5), (a[17], 0), bob=.35)
def folk(t0, t1, g=.004):
    for _ in range(int((t1 - t0) * 2.2)): n = F.r.uniform(.12, .3); f = F.r.uniform(110, 260); w = np.arange(int(n * SR)) / SR; ph = 2 * np.pi * np.cumsum(f * (1 + .15 * np.sin(w * 20))) / SR; F.legg(F.r.uniform(t0, t1), (np.sin(ph) + .6 * np.sin(2 * ph) + .3 * np.sin(4 * ph)) * sw(len(w)), g, F.r.uniform(-.8, .8))
folk(P0 + 1, a[7]); folk(a[11] - 1, a[16], .003); teppe(a[5] - .2, 2.6, 'C G', SLO, 34); F.mel(a[5] + .4, .4, HARPE, 'G4:1 C5:1 E5:1 G5:3', 40); F.n(a[6] - .2, 3.2, SLO, AK['Em'], 32); F.n(e[6] - .1, 2.2, CEL, 'E2 B2', 34)
sus(e[6] + .9, 1.7, .016); G0 = a[7] - .5; gang(G0, a[9] - .4, 'G Em C D', S, 36); F.mel(G0, S, 'mar', SVAR, 42, opp=-12)
for x, y in ((.9, 'E5 G5'), (2.25, 'B4 B5'), (3.1, 'C5 E5'), (3.75, 'D#4 A4'), (5.4, 'G4 D5')): F.n(a[8] + x, .8, 'mar', y, 56); plopp(a[8] + x, .025, .3)
teppe(a[9] - .3, 2.0, 'C D G', SLO, 32); pling(a[9] + 3.7, 'G5 B5 D6 G6'); F.mel(a[10], S, PIZZ, 'G3:2 -:2 D3:2 -:2 E3:2 -:2 D3:2', 44); [plopp(a[10] + 1 + i * .13, .024, -.7 + i * .09, 420 + 60 * (i % 5)) for i in range(16)]
# ---- disken: litt frekkere, i e-moll
sus(e[10] + .9, 1.7, .016); s2 = .3; D0 = e[10] + 1.6; gang(D0, a[14] - .3, 'Em Am Em D', s2, 38); F.mel(D0, s2, 'klar', 'E4:2 G4:1 F#4:1 E4:2 B4:2 A4:1 G4:1 F#4:1 A4:1 G4:4 A4:2 C5:1 B4:1 A4:2 E4:2 F#4:1 G4:1 A4:1 F#4:1 E4:4', 40); pling(a[11] + 2.5, 'E5 B5', 50); F.mel(a[13] + 1.2, .22, 'klar', 'B4:1 -:1 B4:1 D5:1 -:1 B4:3', 36); F.mel(a[13] + 3.4, .26, 'klar', 'E4:1 D#4:1 E4:1 -:1 E4:1 D#4:1 E4:2', 36, opp=-12)
for x, y in zip((2.8, 3.67, 4.67, 5.67, 6.55), 'E4 G4 A4 B4 E5'.split()): F.n(a[14] + x, 1, 'mar', f'{y} {y}', 62); F.n(a[14] + x, .8, PIZZ, 'E2 E3', 58); plopp(a[14] + x, .045, 0, 260)
F.mel(e[14] + .2, .2, PIZZ, 'E3:1 -:1 D#3:1 -:1 E3:2', 46); [plopp(a[15] + .5 + i * .16, .03, 0, 500 - i * 50) for i in range(5)]; b = e[16] + .3; F.n(e[16] - .6, 1.4, TREM, 'B2 F#3', 34)
for i in range(5): F.legg(b + .5 + i * .48, F.slag(.05, 700, 3200, 60), .012); F.n(b + .5 + i * .48, .3, PIZZ, 'E3' if i % 2 else 'B2', 40)
pling(b + 2.8, 'E5 G#5 B5 E6', 60); F.n(b + 2.8, 2.6, SLO, 'E3 B3 G#4', 40)
# ---- 2020: penselen, og litt undring
for i in range(8): sus(b + 4.2 + i * .27, .24, .012, 1500, 7000, -.6 + i * .17)
for i in range(26): sus(a[17] - .6 + i * .34, .2, .0035, 2500, 8000, .3)
teppe(a[17] - .2, 3.2, 'C G Am D', SLO, 30); F.mel(a[17] + .2, .55, HARPE, 'G4:1 C5:1 E5:2 D5:1 B4:1 G4:2 A4:1 C5:1 E5:2 D5:3', 36); [pling(a[18] + 1.75 + i * 1.08, x, 44) for i, x in enumerate(('C6 E6', 'D6 G6', 'E6 A6'))]
F.n(a[19], 4.6, SLO, AK['Em'], 32); F.n(a[19] + 2, 4.6, CEL, 'E2 B2', 40); F.n(a[20], 4, SLO, 'C3 G3 E4', 28)
# ---- Vesuv: ingen melodi, ingen spøk
TOPP, STR = a[22] + .7, a[23] + .4; F.sus(60, 260, .012, (a[20], 0), (a[21], .6), (TOPP, 1), (a[24], .7), (a[25] + 1, .2), (a[26] - 1, 0), bob=.6); F.n(a[21] - .3, 5, BAS, 'D2 A2', 40); F.n(a[21] + 1, 3.4, TREM, 'D3 A3', 26)
F.dunk(TOPP, .17, 74, 26); F.dunk(TOPP + .9, .08, 56, 24); x = F.slag(5, 40, 900, 1.0); F.legg(TOPP, x, .05); F.n(TOPP, 6, HORN, 'D2 A2', 46); F.n(TOPP, 11, BAS, 'D1 D2', 46); teppe(TOPP + .6, 5, 'Dm Gm', TREM, 34)
F.sus(1800, 7000, .0035, (TOPP + 2, 0), (TOPP + 6, 1), (a[24] - 2, 1), (a[24] + 1, .25), (a[25], 0), bob=2.5); [F.dunk(TOPP + 3.2 + i * 2.6, .035, 50, 26) for i in range(4)]
F.n(STR - .3, 7.4, BAS, 'C1 C2', 44); F.n(STR, 7, TREM, 'C3 Eb3', 34); F.sus(50, 420, .022, (STR, 0), (STR + 4, 1), (e[23] + 1, .8), (a[24] - .5, 0), bob=.9); F.mel(a[24] - 2.6, 1.0, CEL, 'G2:2 Bb2:1 A2:1 G2:2 D3:4', 42)
F.n(a[24], 6.4, SLO, 'Eb2 Bb2 G3', 28); F.n(a[25] - .2, 7, SLO, 'C3 G3 Eb4', 28); F.mel(a[25] + .4, .8, HARPE, 'G4:2 Eb4:2 D4:2 C4:3', 32); [F.legg(a[25] + 1 + i * .3, F.slag(.14, 3000, 8000, 14), .0035, .1) for i in range(14)]
# ---- asken
F.sus(1500, 5000, .003, (a[26] - 2, 0), (a[26], 1), (a[26] + 3, 0)); F.n(a[26] - .8, 6.4, SLO, AK['Am'], 28); F.n(a[26] - .8, 6.4, BAS, 'A1 A2', 34); [F.n(a[27] + x, 3.4, HARPE, y, 42) for x, y in ((.9, 'A3 E4 C5'), (2.4, 'G3 D4 B4'), (4.1, 'F#3 D4 A4'))]; F.n(a[27] + .4, 6.4, SLO, AK['Em'], 28); F.n(e[27] + .4, 4.6, SLO, 'C3 G3 E4', 34)
# ---- de vanlige dagene: melodien, sakte
M = 'D5:2 B4:1 D5:1 G5:3 E5:1 D5:2 B4:1 G4:1 A4:4 C5:2 A4:1 C5:1 E5:3 D5:1 B4:1 A4:1 F#4:1 A4:1 G4:4'; F.mel(a[28] - .5, .52, HARPE, M, 46, opp=-12); teppe(a[28] - .5, 4.16, 'G Am C G', SLO, 34); F.mel(a[29] + 5.2, .52, CEL, 'C4:2 D4:1 E4:1 D4:3', 40, opp=-12); F.n(a[29] + 5.6, 5.2, KOR, 'G3 D4 B4', 36); F.sus(300, 1800, .004, (a[28], 0), (a[29], 1), (e[30], .6), (e[30] + 1, 0), bob=.35)
# ---- hjem
virvel(e[30] + .4, 1.9, False); z = e[30] + 2.4; F.mel(z, .3, 'mar', 'D5:1 -:1 B4:1 D5:1 G5:4', 42); F.n(z, 3, SLO, AK['G'], 34); F.n(z + 1.2, 2, 'uku', 'G3 B3 D4 G4', 46); pling(SL - 1.5, 'D6', 60)
nye = ('mar', 'plystre', 'klar', 'uku', 'kbass'); sp = sum(F.spill(k, sys.argv[2]) for k in nye); L.PROG = {k: v for k, v in L.PROG.items() if k not in nye}; sp = filt(sp, 40, 7500, 1)
mus = F.orkester(sys.argv[2]) + sp * .8 + romklang(sp, 1.6, 5000) * .22; F.fx += romklang(F.fx, 2.0, 4500) * .22; st, env = F.stemme(sys.argv[1], R); ut = np.interp(F.t, [0, .3, SL - .9, SL], [0, 1, 1, 0])[:, None]; F.fx *= ut * .8
F.miks(mus * ut, st, env, sys.argv[3], [('hjemme', 0, P0), ('gata', P0, a[7]), ('vegg', a[7], a[11]), ('disk', a[11], a[17]), ('2020', a[17], a[21]), ('Vesuv', a[21], a[24]), ('Plinius', a[24], a[26]), ('aske', a[26], a[28]), ('minnet', a[28], e[30]), ('hjem', e[30], SL)])
