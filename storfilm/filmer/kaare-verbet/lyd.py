# Kåres melodi: en liten marsj i F-dur for tuba, trombone og xylofon. Sakte på celesta når Lille Er kommer, og som vuggevise til slutt.
import json, sys, numpy as np; from pathlib import Path; H = Path(__file__).parent; sys.path.insert(0, str(H.parent.parent / 'motor')); import lyd as L; from lyd import *
NYE = (('tuba', 58, .9, .15), ('trb', 57, .42, .25), ('xyl', 13, .62, -.3), ('klar', 71, .4, -.1), ('cela', 8, .7, .2), ('tpt', 59, .3, -.2))
for k, p, n, a in NYE: L.PROG[k] = p; L.NIV[k] = n; L.PAN[k] = a
d = json.load(open(H / 'data/tidslinje.json')); R, SL = d['replikker'], d['slutt']; a = [r['start'] for r in R]; e = [r['slutt'] for r in R]; F = Film(SL)
AK = {'F': 'F2 C2 F3 A3 C4', 'Bb': 'Bb1 F2 F3 Bb3 D4', 'C': 'C2 G2 E3 G3 C4', 'Dm': 'D2 A1 F3 A3 D4', 'Gm': 'G1 D2 G3 Bb3 D4', 'C7': 'C2 G1 E3 Bb3 C4', 'Am': 'A1 E2 E3 A3 C4', 'Fm': 'F2 C2 F3 Ab3 C4'}
TEMA = 'C5:1 F5:1 F5:1 A5:1 G5:1 E5:1 C5:2 D5:1 F5:1 Bb5:1 A5:1 G5:4 C5:1 F5:1 F5:1 A5:1 C6:2 A5:1 G5:1 F5:1 D5:1 E5:1 G5:1 F5:4'; SVAR = 'A4:2 Bb4:1 C5:1 D5:2 F5:2 E5:1 D5:1 C5:1 Bb4:1 A4:4 G4:2 A4:1 Bb4:1 C5:2 E5:2 D5:1 C5:1 Bb4:1 G4:1 F4:4'
def marsj(t0, t1, akk, s, v=44, tromme=True):
    """Tuba på en og tre, trombone på to og fire, og små trommeslag. s: en åttedel."""
    N = akk.split(); i = 0; t = t0
    while t < t1 - s * 3.5:
        k = AK[N[(i // 2) % len(N)]].split(); F.n(t, s * 1.4, 'tuba', k[i % 2], v + 14); F.n(t + s * 2, s * .8, 'trb', ' '.join(k[2:]), v - 4); F.n(t + s * 2, s * .5, PIZZ, ' '.join(k[2:]), v)
        if tromme: F.legg(t, F.slag(.12, 50, 260, 28), .014); [F.legg(t + s * j, F.slag(.05, 1800, 7000, 70), .0055 if j == 2 else .003, .15) for j in (1, 2, 3)]
        t += s * 4; i += 1
def teppe(t, l, navn, ins, v):
    for x in navn.split(): F.n(t, l * 1.1, ins, ' '.join(AK[x].split()[2:]), v); F.n(t, l * 1.1, BAS, AK[x].split()[0], v); t += l
def tre(t, g=.05, p=0, f=210): q = np.arange(int(.22 * SR)) / SR; F.legg(t, (np.sin(2 * np.pi * f * q) + .6 * np.sin(2 * np.pi * f * 2.76 * q) * np.exp(-q * 30) + .3 * np.sin(2 * np.pi * f * 5.4 * q) * np.exp(-q * 60)) * np.exp(-q * 24), g, p); F.legg(t, F.slag(.05, 500, 3000, 90), g * .16, p)
def dunk(t, g=.09, p=0): F.dunk(t, g, 92, 44, .5); tre(t, g * .7, p, 130)
def sus(t, l, g=.012, lo=400, hi=3000, p=0): x = F.slag(l, lo, hi, .5); F.legg(t, x * np.sin(np.pi * np.linspace(0, 1, len(x))) ** 2, g, p)
def glid(t, l, f0, f1, g=.02, p=0, vib=0): q = np.linspace(0, 1, int(l * SR)); f = f0 * (f1 / f0) ** q * (1 + vib * np.sin(q * l * 38)); F.legg(t, np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * q) ** .7, g, p)
def fanfare(t, v=54, opp=0): F.mel(t, .13, 'tpt', 'C5:1 F5:1 A5:1 C6:4', v, opp=opp); F.n(t + .39, 1.0, 'trb', 'F3 A3 C4', v - 6); F.n(t + .39, .8, 'tuba', 'F2', v + 6)
S = .235
# ---- setningen som velter
F.n(.2, 1.9, TREM, 'C4 F4', 34); F.mel(.3, .3, 'tuba', 'F2:1 -:1 C2:1 -:1 F2:1 G2:1', 58); q0 = a[0] + 2.2; glid(q0, 1.2, 620, 330, .012, .2, .03); F.mel(q0, .2, 'trb', 'C4:1 B3:1 Bb3:1 A3:1 Ab3:1', 54)
dunk(a[0] + 3.8, .08, .6); dunk(a[0] + 4.02, .11, .1); dunk(a[0] + 4.52, .09, -.4); F.n(a[0] + 4.02, .5, PIZZ, 'C2 F#3', 74); [glid(a[0] + 4.2 + i * .604, .3, 300, 520, .012, 0) for i in range(5)]
F.mel(e[0] + .3, S, 'klar', 'C5:1 -:1 B4:1 -:1 Bb4:1 -:1 A4:2', 38); F.mel(a[1] + 1.4, S, PIZZ, 'C3:1 -:1 F3:1 -:1 F#3:1 -:1 G3:2', 46)
marsj(a[2] - .2, a[3] + .5, 'F Bb C7 F', S, 40); F.mel(a[2] - .2, S, 'xyl', TEMA, 40)
# bjella som henger stille: nesten ingenting, og en edderkopp
F.n(a[3] + 1.2, 7, SLO, 'F3 C4', 26); F.mel(a[3] + 1.4, .45, 'cela', 'C5:1 F5:1 A5:1 C6:4', 38); [F.n(a[3] + 3.8 + i * .24, .3, PIZZ, x, 40) for i, x in enumerate('C5 B4 Bb4 A4 Ab4 G4'.split())]; F.mel(e[3] + .9, .3, PIZZ, 'G4:1 -:2 G4:1 -:1 C5:1', 36); sus(a[4] - 1.5, 1.8, .012)
# ---- plassene telles
marsj(a[4] + .3, a[6] - .2, 'F C7 F Bb', S * 1.12, 34, False); F.mel(a[4] + .3, S * 1.12, 'klar', SVAR, 30)
for t, x in ((a[5] + 1.25, 'F5'), (a[5] + 6.3, 'A5'), (a[5] + 8.3, 'C6'), (a[5] + 2.5, 'C5'), (a[5] + 3.6, 'C5')): F.n(t, .7, 'xyl', x, 58); tre(t, .025)
F.n(a[6], 1.6, TREM, 'F#3 C4', 36); F.n(a[6] + 7.6, 1.6, 'tpt', 'C5 F5', 44); F.n(a[6] + 7.6, 1.2, 'tuba', 'F2', 56); teppe(a[7] - .1, 3.2, 'Bb F', SLO, 32); F.mel(a[7] + .2, .4, 'klar', 'D5:1 C5:1 Bb4:1 A4:2 C5:1 F5:3', 30)
h = a[8] + 4.3; F.n(a[8] + 1.2, .4, 'xyl', 'C5', 50); F.n(a[8] + 2.4, .4, 'xyl', 'A4', 50); [F.legg(h - .8 + i * .08, F.slag(.05, 1800, 7000, 70), .003 + i * .0008) for i in range(9)]; glid(h, .5, 280, 760, .022); dunk(h + .85, .08); F.n(h + .85, .8, 'xyl', 'F5 A5', 60); sus(h + .1, .7, .01)
for i in range(3): tre(e[8] + .5 + i * .36, .03, 0, 160)
glid(a[9] + .3, .7, 200, 420, .01); fanfare(a[9] + 2.0); marsj(a[9] + 2.9, a[10] - .2, 'F Bb C7 F', S, 42); F.mel(a[9] + 2.9, S, 'xyl', TEMA, 44)
teppe(a[10], 2.6, 'Bb F Gm C7', SLO, 32); F.n(a[10] + .8, 1, 'xyl', 'F5 C6', 54); F.mel(a[10] + 1.2, .32, 'klar', 'A4:1 C5:1 F5:2 E5:1 C5:1 D5:3', 30); F.n(a[10] + 4.7, .6, 'xyl', 'A5', 50); F.n(a[10] + 6.2, .6, 'xyl', 'C6', 50); F.mel(e[10] + .5, .2, 'tuba', 'C2:1 -:1 D2:1 -:1 E2:1 -:1 F2:1', 60)
# ---- ti på rad: en tone høyere for hver
REP = [(11, 1.56, (2.14, 2.42, 3.0), 3.4), (11, 3.98, (4.6, 4.95, 5.5, 5.8), 6.2), (12, .32, (1.0, 1.4, 2.05), 2.35), (12, 2.88, (3.62, 4.12, 4.5, 4.75), 5.6), (13, .05, (.95, 1.6, 2.3), 2.85), (13, 3.45, (4.1, 4.65, 5.2, 5.42), 5.95), (14, .09, (.6, .9, 1.25, 1.52), 1.85), (16, .12, (.9, 1.1, 1.75), 2.15), (16, 2.68, (3.38, 3.58, 4.12), 4.55)]
SK = 'F4 G4 A4 Bb4 C5 D5 E5 F5 G5'.split(); marsj(a[11] - .2, a[14] - .3, 'F F Bb F Gm C7 F C7', S, 40)
for i, (r, n, w, l) in enumerate(REP):
    F.n(a[r] + n, .5, 'xyl', SK[i], 62); F.legg(a[r] + n, F.slag(.06, 900, 3600, 60), .012); [tre(a[r] + x, .05, -.4 + .27 * j, 190 + 14 * j) for j, x in enumerate(w)]
    if i != 6: sus(a[r] + l, .5, .009, 300, 2200); F.n(a[r] + l + .35, .5, 'trb', 'F3 A3 C4' if i % 2 == 0 else 'E3 Bb3 C4', 48)
F.mel(e[12] + .2, S, 'xyl', 'C5:1 F5:1 F5:1 A5:1 G5:1 E5:1 C5:2', 42); m = e[12] + .9; glid(m, .28, 520, 820, .013, .5, .02); glid(m + .24, .5, 820, 430, .014, .5, .03)
[glid(e[13] + .6 + i * .5, .16, 700 + 60 * i, 900 + 60 * i, .008) for i in range(3)]; F.mel(e[13] + .1, S, 'klar', 'D5:1 F5:1 Bb5:1 A5:1 G5:3', 36)
F.n(a[14] + 1.9, 3.4, TREM, 'B3 F4 Ab4', 40); [F.mel(a[14] + 2.3 + i * .9, .15, 'trb', 'C4:1 B3:1 Bb3:1 B3:1', 46) for i in range(3)]; k = a[14] + 5.12; glid(k, .5, 280, 760, .02); dunk(k + .85, .08); fanfare(a[15] + .5, 48); F.n(a[15] + 5.3, .6, 'xyl', 'F5 A5', 54); teppe(a[15] + 2.8, 2.6, 'Bb C7', SLO, 30)
F.n(a[16] - .1, 5.5, TREM, 'C4 G4', 34); [F.legg(a[16] + 3.4 + i * .09, F.slag(.03, 1500, 5000, 90), .0025) for i in range(34)]; F.mel(e[16] + .5, .28, 'tuba', 'C3:1 Bb2:1 A2:1 G2:1 F2:3', 56); dunk(e[16] + 1.75, .06)
# ---- Lille Er: bare celesta og stryk
teppe(a[17] - .2, 2.6, 'Dm Bb', SLO, 26); F.n(a[17] + 2, 2.6, CEL, 'D3 F3', 34); E1 = 'C5:1 -:1 A4:1 C5:1 F5:3 E5:1 D5:2 Bb4:1 D5:1 C5:4'; F.mel(a[18] + 1.4, .42, 'cela', E1, 40); teppe(a[18] + 1.4, 3.36, 'F Bb', SLO, 24)
[F.n(a[19] + .95 + i * .26, .2, PIZZ, x, 40) for i, x in enumerate(('F4 A4 C5 A4 ' * 5).split())]; [tre(a[19] + 1.0 + i * .26, .012, .5 - .04 * i, 300) for i in range(20)]
T0 = e[19]; [F.n(T0 + .5 + i * .62, .3, PIZZ, x, 42) for i, x in enumerate('C4 E4 G4 Bb4 G4'.split())]; pb = T0 + 3.3; glid(pb, .45, 300, 640, .014, .5); tre(pb + .55, .05, .6); F.n(pb + .9, .9, 'trb', 'B3 F4', 38); pf = a[20] + .5; glid(pf, .5, 300, 760, .014); tre(pf + .55, .05, -.4); p2 = a[20] + 1.4; glid(p2, .45, 340, 900, .014); dunk(p2 + .55, .07); F.n(p2 + .55, 1, 'xyl', 'F5 A5 C6', 56)
[F.n(a[21] + x, .7, 'cela', y, 50) for x, y in ((.2, 'F4'), (.7, 'A4'), (1.28, 'C5'), (1.44, 'F5'))]; lf = e[21] - .15; F.n(lf, 2.2, TREM, 'C4 E4 Bb4', 36); [F.n(lf + i * .16, .5, HARPE, [53 + [0, 4, 7][i % 3] + 12 * (i // 3)], 44) for i in range(11)]
ti = e[21] + 1.7; F.n(ti, .6, 'xyl', 'F5 C6', 64); fanfare(ti + .1, 58); F.n(ti + .5, 6, SLO, 'F3 A3 C4 F4', 40); F.n(ti + .5, 6, KOR, 'A3 C4 F4', 38); F.mel(ti + 1.2, .5, 'cela', E1, 40); teppe(a[22] + 1.6, 2.0, 'Bb F', SLO, 28); [glid(a[22] + 2.2 + i * .7, .2, 480, 380, .006, -.3, .05) for i in range(3)]
# ---- bjella
[F.n(e[23] + .35 + i * .13, .15, PIZZ, x, 44) for i, x in enumerate(('C4 F4 A4 C5 ' * 4).split())]; rg = e[23] + 2.5
for i in range(7): F.klokke(rg + .3 + i * .924, .05 * (.98 if i < 4 else .5 ** (i - 3)), -.1)
glid(rg + .15, .8, 900, 300, .008, .4); marsj(rg + .4, a[24] - .1, 'F Bb C7 F', S, 44); F.mel(rg + .4, S, 'tpt', TEMA, 40); F.mel(rg + .4, S, 'xyl', TEMA, 42)
teppe(a[24], 3.2, 'Bb F', SLO, 30); F.mel(a[24] + .3, S * 1.3, 'klar', SVAR, 28); F.n(a[24] + 5.6, 1.2, 'xyl', 'F5 A5', 54); F.n(a[24] + 5.6, 1.2, 'tuba', 'F2', 52)
# ---- hvile
V = e[24] + 1.0; F.mel(V, .48, 'cela', 'C5:1 F5:1 F5:1 A5:1 G5:1 E5:1 C5:2 D5:1 F5:1 A4:1 G4:1 F4:5', 38, opp=0); teppe(V, 3.84, 'F Bb', SLO, 26); F.n(V + 7.0, 3, SLO, 'F3 A3 C4', 28); F.sus(120, 420, .006, (e[25] + .2, 0), (e[25] + 1.0, 1), (e[25] + 1.6, .1), (e[25] + 2.5, 1), (SL, 0))
nye = [k for k, *_ in NYE]; sp = sum(F.spill(k, sys.argv[2]) for k in nye); L.PROG = {k: v for k, v in L.PROG.items() if k not in nye}; sp = filt(sp, 36, 7500, 1)
mus = F.orkester(sys.argv[2]) + sp * .8 + romklang(sp, 1.3, 5000) * .22; F.fx += romklang(F.fx, 1.2, 4500) * .2; st, env = F.stemme(sys.argv[1], R); u = np.interp(F.t, [0, .3, SL - .9, SL], [0, 1, 1, 0])[:, None]; F.fx *= u * .8
F.miks(mus * u, st, env, sys.argv[3], [('velter', 0, a[1]), ('bjella', a[3], a[4]), ('plasser', a[4], a[8]), ('bytte', a[8], a[11]), ('ti', a[11], a[17]), ('Er', a[17], ti), ('gråt', ti, e[23]), ('ringer', e[23], a[24]), ('hvile', V, SL)])
