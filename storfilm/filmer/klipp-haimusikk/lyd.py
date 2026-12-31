# Musikken er halve klippet: Haidis skumle ledemotiv, den samme stranda med glad ukulele, cellistens eget motiv, og så helt stille før anda sier pip.
import json, sys, numpy as np; from pathlib import Path; H = Path(__file__).parent; sys.path.insert(0, str(H.parent.parent / 'motor')); import lyd as L; from lyd import *
nye = (('ukul', 24, .7, .3), ('ebass', 32, .7, 0), ('floy', 72, .5, -.3), ('mal', 12, .6, .2))
for k, p, n, a in nye: L.PROG[k] = p; L.NIV[k] = n; L.PAN[k] = a
L.NIV[CEL] = .95
d = json.load(open(H / 'data/tidslinje.json')); R, SL = d['replikker'], d['slutt']; a = [r['start'] for r in R]; e = [r['slutt'] for r in R]; F = Film(SL); r = F.r
S1, G1, S2, ST, PIP = e[0] + .15, e[10] + .25, e[17] + .25, e[20] - .2, e[22] + .95; sw = lambda n: np.sin(np.pi * np.linspace(0, 1, n)) ** 2
def sus(t, l, g=.012, lo=400, hi=3000, p=0): x = F.slag(l, lo, hi, .5); F.legg(t, x * sw(len(x)), g, p)
def skrik(t, ant=9, g=.012):
    for _ in range(ant): l = r.uniform(.5, 1.1); f = r.uniform(520, 1150); q = np.arange(int(l * SR)) / SR; ph = 2 * np.pi * np.cumsum(f * (1 + .35 * np.sin(np.pi * q / l) + .03 * np.sin(q * 40))) / SR; F.legg(t + r.uniform(0, 1.1), (np.sin(ph) + .5 * np.sin(2 * ph) + .25 * np.sin(3 * ph)) * sw(len(q)), g * r.uniform(.3, 1), r.uniform(-.8, .8))
def jubel(t, ant=12, g=.007):
    for _ in range(ant): l = r.uniform(.4, .8); f = r.uniform(300, 640); q = np.arange(int(l * SR)) / SR; ph = 2 * np.pi * np.cumsum(f * (1 + .3 * q / l)) / SR; F.legg(t + r.uniform(0, 1.6), (np.sin(ph) + .5 * np.sin(2 * ph)) * sw(len(q)), g * r.uniform(.3, 1), r.uniform(-.8, .8))
def plask(t, g=.03, p=0): F.legg(t, F.slag(.35, 500, 5000, 9), g, p)
def lop(t, l, p):
    for i in range(int(l * 9)): F.legg(t + i / 9 + r.uniform(0, .04), F.slag(.06, 200, 1600, 50), .016 * (1 - i / (l * 10)), p + (.6 if p < .3 else -.2) * i / (l * 9))
# bølgene er borte når det blir helt stille
F.sus(200, 1400, .011, (0, 1), (ST, 1), (ST + .7, .08), (PIP, .08), (PIP + .6, 1), (SL, 1), bob=.25); F.maake(1.2, .5); F.maake(a[7] + .3, -.5); F.maake(a[15], .6); F.maake(e[24] + 1.6, -.4)
sus(.1, 1.8, .03, 250, 2200, -.6); plask(1.7, .03, -.4)
# Haidis motiv: mørkt, med skjelvende strykere under
def skummel(t, t1, opp=0):
    F.mel(t, .42, CEL, 'D2:2 Ab2:1 G2:1 D2:2 Eb2:2', 92, opp); F.mel(t, .42, BAS, 'D1:4 Eb1:4', 80, opp) if opp >= 0 else None; F.n(t + .5, t1 - t - .3, TREM, [50 + opp, 56 + opp, 62 + opp], 66); F.n(t + 1.7, t1 - t - 1.5, FI, [74 + opp, 75 + opp], 50)
    for i in range(int((t1 - t) / .84)): F.dunk(t + i * .84, .09, 60, 34, .7)
skummel(S1, a[1] - .1); skrik(S1 + .6); lop(S1 + .8, 2.2, 0); F.n(a[1] - .12, .5, CEL, 'D2', 60)
F.mel(e[2] + .05, .14, CEL, 'D3:1 Ab2:2', 46); F.mel(a[4] + .9, .3, CEL, 'D2:1 Ab2:.5 G2:.5 D2:2', 52); F.mel(e[6] + .05, .3, CEL, 'D2:2 Ab2:2', 56); F.mel(e[8], .15, PIZZ, 'D3:1 C3:1', 44)
# glad: ukulele, fløyte og cello som danser
SL8 = .19
def glad(t, t1, v=62):
    N = ['G2 G3 B3 D4', 'C3 G3 C4 E4', 'D3 F#3 A3 D4', 'G2 G3 B3 D4']; i = 0
    while t < t1 - .3:
        k = N[i % 4].split(); F.n(t, .3, 'ebass', k[0], v + 6); F.n(t + SL8 * 4, .3, 'ebass', k[0], v)
        for j in (2, 3, 6, 7): F.n(t + SL8 * j, .16, 'ukul', ' '.join(k[1:]), v)
        for j in range(8): F.legg(t + SL8 * j, F.slag(.03, 5000, 11000, 90), .005)
        t += SL8 * 8; i += 1
F.mel(G1, SL8, CEL, 'G3:1 B3:1 D4:2 B3:1 D4:1 E4:2 E4:1 D4:1 C4:1 E4:1 D4:4 A3:1 D4:1 F#4:2 E4:1 D4:1 A3:2 B3:4', 84, 0, .9); F.mel(G1 + SL8 * 16, SL8, 'floy', 'F#5:2 A5:1 B5:1 A5:4 G5:4 D5:4', 58); glad(G1, a[11] + 1.4, 66); jubel(G1 + 2); glad(a[11] + 1.5, a[12] - .1, 46); lop(G1 + .8, 1.6, .5)
for i in range(6): F.legg(G1 + 3.1 + i * .29, F.slag(.05, 300, 1500, 60), .03, -.2)
sus(a[12], .3, .02, 1500, 7000, -.4); sus(a[12] + .75, .3, .02, 1500, 7000, 0); F.n(a[12] + .1, 1, CEL, 'D2 Ab2', 48); F.n(a[12] + .95, 1.1, 'ukul', 'G3 B3 D4 G4', 56)
F.mel(a[14] + .1, .16, CEL, 'G2:1 D3:1 G3:3', 58); sus(e[15] + .4, 1.4, .016, 300, 1600, .2); F.mel(e[15] + .5, .14, PIZZ, 'G3:1 B3:1 D4:1 G4:2', 46); F.legg(a[16] + .4, F.slag(.1, 200, 1500, 35), .04, .7); F.mel(a[17], .13, PIZZ, 'E3:1 F3:1', 44)
# cellistens motiv, spilt av en hai: et annet, like mørkt
F.mel(S2, .4, CEL, 'C#2:1 G2:1 F#2:2 C#2:1 A2:1 G2:2', 94); F.n(S2 + .4, a[18] - S2, TREM, 'C#3 G3 A3', 66); F.n(S2 + 1.6, a[18] - S2 - 1, FI, 'C#5 D5', 50); [F.dunk(S2 + i * .8, .09, 60, 34, .7) for i in range(6)]; skrik(S2 + 1); lop(S2 + 1.1, 2, 0); [plask(S2 + 2 + i * .3, .035, -.6) for i in range(5)]
F.n(e[18] + .05, .6, CEL, 'C#2', 60); sus(a[19], .3, .02, 1500, 7000, .1); sus(a[19] + .75, .3, .02, 1500, 7000, .5); F.n(a[19] + .1, 1, CEL, 'C#2 G2', 48); F.n(a[19] + .95, 1.1, 'ukul', 'G3 B3 D4 G4', 56)
# stille. Så: pip!
q = np.arange(int(.3 * SR)) / SR; pip = np.sign(np.sin(2 * np.pi * np.cumsum(1250 + 900 * np.sin(np.pi * q / .3)) / SR)) * .3 + np.sin(2 * np.pi * np.cumsum(1250 + 900 * np.sin(np.pi * q / .3)) / SR); F.legg(PIP, filt((pip * sw(len(q)))[:, None], 600, 5000)[:, 0], .09, .1)
sus(PIP + .1, .5, .02, 500, 3000, .4); skrik(PIP + .2, 4, .008); plask(PIP + 1.0, .05, .4); F.legg(a[24] + .1, filt((pip * sw(len(q)))[:, None], 600, 5000)[:, 0], .03, .1)
F.mel(e[24] + .15, .14, PIZZ, 'D4:1 -:1 G3:2', 60); jubel(e[24] + .5, 9, .006); glad(e[24] + .75, SL - .2, 62); F.mel(e[24] + .75, SL8, 'mal', 'G4:1 B4:1 D5:2 B4:1 D5:1 E5:2 D5:4', 62)
navn = [x[0] for x in nye]; sp = sum(F.spill(k, sys.argv[2]) for k in navn); L.PROG = {k: v for k, v in L.PROG.items() if k not in navn}; sp = filt(sp, 40, 8000, 1)
mus = F.orkester(sys.argv[2]) + sp * .8 + romklang(sp, 1.2, 5000) * .15; stille = np.interp(F.t, [0, .05, ST - .1, ST + .35, PIP - .01, PIP, SL - .7, SL], [0, 1, 1, 0, 0, 1, 1, 0])[:, None]; ut = np.interp(F.t, [0, .05, SL - .7, SL], [0, 1, 1, 0])[:, None]; F.fx *= ut
st, env = F.stemme(sys.argv[1], R); F.miks(mus * stille, st, env, sys.argv[3], [('skummel', S1, a[1]), ('krangel', a[1], G1), ('glad', G1, a[11]), ('bytte', a[13], S2), ('hans', S2, a[18]), ('stille', ST + 1, PIP - .3), ('slutt', PIP, SL)])
