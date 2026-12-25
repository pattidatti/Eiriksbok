# En liten jingle i 60-tallsstil på vibrafon, klarinett og bass, og ellers lyden av en flyplass: ding-dong, trillekofferter, stempel og bom.
import json, sys, numpy as np; from pathlib import Path; H = Path(__file__).parent; sys.path.insert(0, str(H.parent.parent / 'motor')); import lyd as L; from lyd import *
nye = (('vibra', 11, .7, -.2), ('klar', 71, .4, .2), ('kbass', 32, .9, 0), ('gitar', 24, .5, .3), ('tuba', 58, .6, .1), ('xylo', 13, .6, -.3))
for k, p, n, a in nye: L.PROG[k] = p; L.NIV[k] = n; L.PAN[k] = a
d = json.load(open(H / 'data/tidslinje.json')); R, SL = d['replikker'], d['slutt']; a = [r['start'] for r in R]; e = [r['slutt'] for r in R]; F = Film(SL)
AK = {'F': 'F2 A3 C4 E4', 'D7': 'D2 A3 C4 F#4', 'Gm': 'G2 Bb3 D4 F4', 'C7': 'C2 Bb3 E4 A4', 'Bb': 'Bb2 A3 D4 F4', 'Dm': 'D2 A3 C4 F4', 'Eb': 'Eb2 G3 Bb3 D4'}
sw = lambda n: np.sin(np.pi * np.linspace(0, 1, n)) ** 2; S = .2
def bossa(t, t1, akk, v=36):
    i = 0; N = akk.split()
    while t < t1 - S * 7:
        k = AK[N[i % len(N)]].split(); F.n(t, S * 2.6, 'kbass', k[0], v + 16); F.n(t + S * 3, S, 'kbass', k[0], v + 6); F.n(t + S * 4, S * 3, 'kbass', [T(k[0])[0] + 7], v + 12)
        for j in (0, 3, 6): F.n(t + S * j, S * 1.3, 'gitar', ' '.join(k[1:]), v - (0 if j == 0 else 6))
        for j in range(8): F.legg(t + S * j, F.slag(.04, 5500, 11000, 80), .0045 if j % 2 else .0028, -.3)
        for j in (0, 3, 6): F.legg(t + S * j, F.slag(.05, 1400, 3200, 90), .004, .25)
        t += S * 8; i += 1
    return t
def sus(t, l, g=.012, lo=400, hi=3000, p=0): x = F.slag(l, lo, hi, .5); F.legg(t, x * sw(len(x)), g, p)
def stempel(t, g=.13): F.dunk(t, g * .7, 120, 60, .3); F.legg(t, F.slag(.09, 200, 2400, 45), g * .5); F.legg(t + .16, F.slag(.05, 900, 3500, 80), g * .12)
def plopp(t, g=.03, p=0, f=380): q = np.arange(int(.12 * SR)) / SR; F.legg(t, np.sin(2 * np.pi * np.cumsum(f * (1 + 4 * q)) / SR) * np.exp(-q * 34), g, p)
def dingdong(t, g=.02): [F.klokke(t + i * .42, g * (1 - .15 * i), .2 * i) for i in range(2)]; F.n(t, 1.2, 'vibra', 'A5', 40); F.n(t + .42, 1.6, 'vibra', 'F5', 40)
def tripp(t, t1, p0, p1): 
    n = int((t1 - t) * 3.6); [F.legg(t + i / 3.6, F.slag(.05, 300, 2600, 70), .016, p0 + (p1 - p0) * i / n) for i in range(n)]
# hallen: folk langt unna, og ventilasjon
F.sus(200, 1100, .006, (0, 0), (.6, 1), (SL - 1.5, 1), (SL, 0), bob=.35); r = F.r
for _ in range(int(SL * 1.5)): n = r.uniform(.12, .3); f = r.uniform(110, 240); w = np.arange(int(n * SR)) / SR; ph = 2 * np.pi * np.cumsum(f * (1 + .15 * np.sin(w * 20))) / SR; F.legg(r.uniform(0, SL - 1), (np.sin(ph) + .5 * np.sin(2 * ph)) * sw(len(w)), .0022, r.uniform(-.9, .9))
# åpningen: jingle som stopper brått på «Stopp!»
F.mel(.15, S, 'vibra', 'A4:1 C5:1 F5:1 E5:2 D5:1 C5:2', 58); F.n(.15, 1.2, 'gitar', AK['F'], 40); F.n(.15, .8, 'kbass', 'F2', 54); F.n(.95, .7, 'kbass', 'C2', 50); tripp(.1, 1.75, .8, .3); plopp(2.1, .035, .2, 240); sus(2.02, .35, .018, 900, 4000, .2)
plopp(a[1] + .3, .025, .3); F.n(e[1] + .1, .5, 'klar', 'C4 E4', 34); dingdong(a[3] - .35, .009)
# passet
T1 = bossa(a[4] - .3, a[6] - .4, 'Dm Gm C7 F'); F.mel(a[4] + .2, S, 'xylo', '-:8 A4:1 -:1 C5:1 -:1 D5:2', 30); sus(a[4] + 1.5, .4, .02, 1500, 6000); stempel(a[4] + 2.05, .06)
[plopp(a[5] + x, .04, y, f) for x, y, f in ((.95, .2, 420), (2.0, .4, 520))]
F.mel(e[6] - .2, .16, 'tuba', 'F3:1 E3:1 Eb3:1 D3:4', 50); F.legg(a[6] + 1.05, F.slag(.2, 500, 3000, 14), .012, .3)
# køen: hvert ord har sin egen tone
K0 = a[7]; bossa(K0, a[8] - .2, 'F D7 Gm C7 F', 38)
for x, tone, i in ((2.05, 'C5 F5', 'vibra'), (2.6, 'D5 G5', 'vibra'), (4.15, 'E5 A5', 'xylo'), (4.85, 'F5 C6', 'xylo')): F.n(a[7] + x, .8, i, tone, 58); plopp(a[7] + x, .035, .1, 300); F.legg(a[7] + x + .42, F.slag(.08, 90, 700, 40), .03)
F.klokke(a[7] + 2.6, .018, 0); sus(a[7] + 1.2, .8, .012); sus(a[7] + 3.5, .8, .012); [F.legg(a[7] + 4.3 + i * .16, F.slag(.07, 700, 3000, 60), .02, .1) for i in range(3)]
F.mel(a[8] + .05, .15, PIZZ, 'C4:1 -:1 C4:1 F#4:3', 52); sus(a[8] + .75, .35, .02, 600, 3500)
# tavla
t0 = a[9] - .35
for i in range(44): F.legg(t0 + i * .042 + r.uniform(0, .012), F.slag(.03, 1500, 6000, 130), .02 * (1 - i / 60), r.uniform(-.4, .4))
for i, x in enumerate(('A5', 'C6', 'F6')): F.n(t0 + 1.5 + i * .32, 1, 'vibra', x, 56)
F.n(a[9], 3.8, 'kbass', 'F2', 36)
# sinnet, og så skiltet
[stempel(a[10] + .22 + i * .449, .05) for i in range(4)]; F.n(e[10] + .1, 1.0, 'tuba', 'C3 F#3', 46); [plopp(a[10] + .35 + i * .07, .02, i * .2, 300 + i * 40) for i in range(5)]
F.mel(a[11] + .2, .4, 'klar', 'D4:1 F4:1 A4:1 G#4:3', 32); F.mel(a[12] + .6, .4, 'kbass', 'D2:1 E2:1 F2:1 F#2:1 G2:1 G#2:2', 48)
stempel(a[13] + 2.2, .12); stempel(e[13] - .55, .14); F.n(e[13] + .35, 1.4, 'tuba', 'D2 G#2', 50); F.n(e[13] + .35, 1.4, TREM, 'D3 G#3', 30)
for i in range(9): F.legg(e[13] + .5 + i * .5, F.slag(.03, 2500, 6000, 150), .012, .1)
# forsoning: hele melodien
B = bossa(a[15], a[17] - 1.6, 'F D7 Gm C7 F Bb F C7', 38); F.mel(a[15], S, 'klar', 'A4:3 C5:3 D5:2 F#4:3 A4:3 C5:2 Bb4:3 D5:3 F5:2 E5:4 D5:2 C5:2 A4:6 -:2', 36)
stempel(a[16] - .05, .13); sus(e[16] + .1, .6, .014, 300, 1500, -.1); F.mel(e[16] + .15, .1, 'vibra', 'F4:1 A4:1 C5:1 E5:1 F5:4', 52); tripp(e[16] + 1.1, e[16] + 3.4, .1, -.8); F.legg(e[16] + 3.75, F.slag(.1, 100, 900, 35), .05, -.1)
# Selfie triller forbi køen
t1 = a[17] - 1.5; q = np.arange(int(2.1 * SR)) / SR; x = filt(r.standard_normal(len(q)), 250, 1800); x /= x.std(); F.legg(t1, x * (1 + .8 * np.sign(np.sin(2 * np.pi * 17 * q))) * sw(len(q)), .02, .3); F.mel(e[17] + .5, .11, 'xylo', 'C6:1 E6:1 G6:1 C6:1 E6:1 G6:3', 44)
F.mel(a[18] + .7, .15, PIZZ, 'F4:1 E4:1 Eb4:3', 50); sus(a[18] + .25, .5, .012)
# klikk, lappen på, og siste jingle
z = e[18]; F.legg(z + .05, F.slag(.05, 1200, 7000, 90), .07); F.legg(z + .15, F.slag(.05, 700, 4000, 90), .05); plopp(z + 1.1, .06, .1, 260); F.mel(z + .45, S * .9, 'vibra', 'A4:1 C5:1 F5:1 E5:2 D5:1 C5:2 F5:4', 56); F.n(z + .45, 1.2, 'gitar', AK['F'], 38); F.n(z + .45, .8, 'kbass', 'F2', 52); F.n(z + 1.2, .6, 'kbass', 'C2', 48); F.n(z + 1.9, 1.4, 'kbass', 'F2', 54); F.n(z + 1.9, 1.4, 'gitar', AK['F'], 42)
navn = [x[0] for x in nye]; sp = sum(F.spill(k, sys.argv[2]) for k in navn); L.PROG = {k: v for k, v in L.PROG.items() if k not in navn}; sp = filt(sp, 40, 7500, 1)
mus = F.orkester(sys.argv[2]) + sp * .8 + romklang(sp, 1.4, 5000) * .2; st, env = F.stemme(sys.argv[1], R); ut = np.interp(F.t, [0, .1, SL - .8, SL], [0, 1, 1, 0])[:, None]; F.fx *= ut
F.miks(mus * ut, st, env, sys.argv[3], [('stopp', 0, a[4]), ('passet', a[4], a[7]), ('køen', a[7], a[8]), ('tavla', a[9], a[10]), ('skiltet', a[11], a[14]), ('inn', a[15], a[17]), ('selfie', a[17], SL)])
