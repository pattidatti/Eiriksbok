# TV-shop: en liten jingle på vibrafon, orgel og bass, publikum som sier «ooh», og lyd til alt som dukker opp. Musikken er gladest når noe er til salgs.
import json, sys, numpy as np; from pathlib import Path; H = Path(__file__).parent; sys.path.insert(0, str(H.parent.parent / 'motor')); import lyd as L; from lyd import *
nye = (('vibra', 11, .7, -.2), ('orgel', 16, .3, .25), ('ebass', 33, .8, 0), ('mal', 12, .7, .3), ('tuba', 58, .6, -.1), ('ukul', 24, .5, .3))
for k, p, n, a in nye: L.PROG[k] = p; L.NIV[k] = n; L.PAN[k] = a
d = json.load(open(H / 'data/tidslinje.json')); R, SL = d['replikker'], d['slutt']; a = [r['start'] for r in R]; e = [r['slutt'] for r in R]; F = Film(SL); r = F.r; S = .15
sw = lambda n: np.sin(np.pi * np.linspace(0, 1, n)) ** 2
def sus(t, l, g=.012, lo=400, hi=3000, p=0): x = F.slag(l, lo, hi, .5); F.legg(t, x * sw(len(x)), g, p)
def plopp(t, g=.03, p=0, f=380): q = np.arange(int(.12 * SR)) / SR; F.legg(t, np.sin(2 * np.pi * np.cumsum(f * (1 + 4 * q)) / SR) * np.exp(-q * 34), g, p)
def papir(t, p=0, g=.02): sus(t, .35, g, 1500, 7000, p)
def stempel(t, g=.1): F.dunk(t, g * .6, 120, 60, .3); F.legg(t, F.slag(.09, 200, 2400, 45), g * .5)
def ooh(t, l=1.1, g=.01, opp=1):
    for _ in range(22): f = r.uniform(170, 420); q = np.arange(int(l * SR)) / SR; ph = 2 * np.pi * np.cumsum(f * (1 + opp * .18 * np.sin(np.pi * q / l) + .01 * np.sin(q * r.uniform(28, 38)))) / SR; x = (np.sin(ph) + .5 * np.sin(2 * ph) + .2 * np.sin(3 * ph)) * sw(len(q)); F.legg(t + r.uniform(0, .15), x, g * r.uniform(.1, .25), r.uniform(-.9, .9))
def klapp(t, l, g=.018):
    for _ in range(int(l * 95)): x = r.uniform(0, l); F.legg(t + x, F.slag(.03, 900, 5000, 110), g * r.uniform(.2, 1) * (1 - x / l) ** .5, r.uniform(-.9, .9))
AK = {'C': 'C2 E3 G3 A3', 'Am': 'A1 E3 G3 C4', 'Dm': 'D2 F3 A3 C4', 'G': 'G1 F3 B3 D4', 'F': 'F1 E3 A3 C4', 'E': 'E2 G#3 B3 D4'}
def beat(t, t1, akk, v=36):
    i = 0; N = akk.split()
    while t < t1 - S * 7:
        k = AK[N[i % len(N)]].split()
        for j in (0, 3, 6): F.n(t + S * j, S * 1.4, 'ebass', k[0], v + 16 - j)
        for j in (2, 5, 7): F.n(t + S * j, S * .9, 'ukul', ' '.join(k[1:]), v - 2)
        for j in range(8): F.legg(t + S * j, F.slag(.03, 6000, 12000, 100), .0045 if j % 2 else .0025, -.2)
        for j in (2, 6): F.legg(t + S * j, F.slag(.07, 1200, 4500, 50), .006, .1)
        t += S * 8; i += 1
TEMA = 'G5:1 E5:1 G5:1 A5:2 G5:1 E5:1 C5:1 D5:1 E5:1 F5:1 A5:2 G5:3 E5:1 D5:1 C5:1 D5:2 B4:1 G4:2 C5:4'
F.sus(200, 900, .004, (0, 1), (SL, 1), bob=.4)
beat(.1, a[1] - .2, 'C Am Dm G', 38); F.mel(.1, S, 'vibra', TEMA, 54); klapp(.2, 1.7); ooh(a[0] + 1.5, .7); F.klokke(a[0] + 2.3, .012, .2); ooh(e[0], .7)
F.mel(a[1], .1, 'mal', 'C5:1 E5:1 G5:2', 46); [plopp(a[1] + .1 + i * .06, .02, .4, 260 + 30 * i) for i in range(5)]; F.mel(a[2] + .05, .16, 'tuba', 'E3:1 Eb3:1 D3:3', 46); papir(a[2] + .55, -.6, .03); ooh(e[2] - .1, .7, .008, -1)
F.mel(e[3] - .1, .18, 'tuba', 'C3:1 B2:1 Bb2:1 A2:3', 44)
# runden
g0 = a[5]; beat(g0 - .2, a[6] - .4, 'Am Dm E Am', 34)
for i, x in enumerate((-.3, 1.46, 3.12, 4.92)): papir(g0 + x, .3 * i - .4); F.n(g0 + x + .1, .5, 'mal', ('A4', 'C5', 'D5', 'E5')[i], 56); plopp(g0 + x + .55, .02)
sus(g0 + 5.8, .7, .012); stempel(g0 + 6.05, .06); stempel(g0 + 6.28, .07)
F.klokke(a[6] + .2, .014, 0); F.mel(e[7] + .05, .14, PIZZ, 'E4:1 -:1 E4:1 A3:2', 50); papir(a[8] + .35, -.5); F.n(a[8] + .5, .8, 'orgel', 'C3 G3', 40)
plopp(a[9] + .55, .03, .5, 300); plopp(a[9] + 2.3, .03, .6, 380); F.mel(a[10], .1, 'vibra', 'C5:1 E5:1 G5:1 C6:3', 48); F.mel(e[10] + .05, .2, 'tuba', 'C3:1 G2:2', 42)
# skjellet
F.mel(a[11] + .1, .13, 'vibra', 'E5:1 G#5:1 B5:1 E6:3', 46); F.mel(a[12], .16, PIZZ, 'E4:1 -:1 C4:1 -:1 A3:2', 44); beat(a[13], a[14] - .3, 'Am F Dm E', 30)
for x in (1.2, 3.5): plopp(a[13] + x, .03, .2, 340); F.n(a[13] + x + .35, .5, 'vibra', 'E6', 48)
F.mel(e[14], .15, PIZZ, 'B3:1 E4:1', 42); beat(a[15] - .1, a[16] - .3, 'F G', 30)
# lukta, og bakeren
F.mel(a[16] + 1.1, .2, 'vibra', 'C5:1 D5:1 E5:1 G5:1 A5:1 C6:4', 46); F.n(a[16] + 1.1, 3, SLO, 'F3 A3 C4', 34); sus(a[16] + 1, 1.2, .008, 300, 1500, .5)
for i in range(4): F.dunk(a[17] - .1 + i * .28, .04, 90, 50, .25)
F.mel(a[17] + .2, .14, 'orgel', 'C4:1 E4:1 G4:3', 44); ooh(a[18] + .2, .9); F.mel(a[18] + .4, .12, 'mal', 'C5:1 D5:1 E5:1 F5:1 G5:3', 50)
F.mel(a[19] + .3, .11, PIZZ, 'E4:1 G4:1 B4:1 D5:2', 50); [F.legg(a[19] + .35 + i * .08, F.slag(.12, 2500, 9000, 25), .02, .4) for i in range(4)]
F.n(a[20], 1.1, 'tuba', 'E2 A#2', 50); F.n(a[20], 1.1, TREM, 'E3 A#3', 32); ooh(a[20] + .3, 1, .01, -1)
[F.legg(a[21] - .1 + i * .05, F.slag(.03, 2500, 8000, 120), .025, .1) for i in range(10)]
stempel(a[22] + .1, .14); klapp(a[22] + .2, 1.6, .024); F.mel(a[22] + .1, .1, 'vibra', 'C5:1 E5:1 G5:1 C6:4', 58); F.n(a[22] + .1, .9, 'orgel', 'C3 E3 G3 C4', 46); papir(a[22] + .25)
# penger, og så en diger stein
beat(a[23], a[24] + 2.1, 'C Am F G', 30); x = a[24] + 2.2; q = np.arange(int(1.5 * SR)) / SR; w = filt(r.standard_normal(len(q)), 30, 260); w /= w.std(); F.legg(x, w * (1 + .6 * np.sin(2 * np.pi * 3.2 * q)) * sw(len(q)), .06, .5); F.dunk(x + 1.4, .14, 70, 30, .9)
F.mel(e[25], .16, PIZZ, 'E4:1 Eb4:2', 46); F.mel(a[26], .22, 'mal', 'G4:1 A4:1 C5:2 A4:1 G4:3', 44); F.mel(e[26] + .2, .16, PIZZ, 'C4:1 -:1 G3:2', 44); papir(a[27] + .3, -.2)
z = e[27]; ooh(z + .05, .8); klapp(z + .3, 2.2, .02); F.dunk(z + .95, .16, 70, 30, .9); F.legg(z + .95, F.slag(.2, 100, 900, 20), .05, .3); beat(z + .3, SL, 'C G C', 38); F.mel(z + .3, S, 'vibra', 'G5:1 E5:1 G5:1 A5:2 G5:1 E5:1 C5:1 D5:1 B4:1 G4:1 C5:5', 56)
navn = [x[0] for x in nye]; sp = sum(F.spill(k, sys.argv[2]) for k in navn); L.PROG = {k: v for k, v in L.PROG.items() if k not in navn}; sp = filt(sp, 40, 7500, 1)
mus = F.orkester(sys.argv[2]) + sp * .8 + romklang(sp, 1.2, 5000) * .18; st, env = F.stemme(sys.argv[1], R); ut = np.interp(F.t, [0, .05, SL - .6, SL], [0, 1, 1, 0])[:, None]; F.fx *= ut
F.miks(mus * ut, st, env, sys.argv[3], [('tilbud', 0, a[5]), ('runden', a[5], a[6]), ('regel', a[6], a[11]), ('skjell', a[11], a[16]), ('brød', a[16], a[22]), ('veksel', a[22], SL)])
