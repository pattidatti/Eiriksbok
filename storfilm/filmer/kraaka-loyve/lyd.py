# Kråkas klang: fagott og pizzicato som lister seg i d-moll. Kant får cembalo, damen med vekta får trekkspill og fløyte i dur, og skogen får bare bassklarinett og stryk.
import json, sys, numpy as np; from pathlib import Path; H = Path(__file__).parent; sys.path.insert(0, str(H.parent.parent / 'motor')); import lyd as L; from lyd import *
NYE = (('fag', 70, .75, .2), ('cemb', 6, .42, -.2), ('spill', 21, .3, .15), ('floy', 73, .42, -.25), ('klar', 71, .42, -.1), ('cela', 8, .6, .25))
for k, p, n, a_ in NYE: L.PROG[k] = p; L.NIV[k] = n; L.PAN[k] = a_
d = json.load(open(H / 'data/tidslinje.json')); O = json.load(open(H / 'data/ord.json')); R, SL = d['replikker'], d['slutt']; F = Film(SL); r = np.random.default_rng(5)
a = lambda n, s=0: R[n]['start'] + s
e = lambda n, s=0: R[n]['slutt'] + s
o = lambda n, w, s=0, k=0: R[n]['start'] + [t for x, t in O[n] if x == w][k] + s
AK = {'Dm': 'D2 A2 F3 A3 D4', 'Gm': 'G2 D2 G3 Bb3 D4', 'A7': 'A2 E2 G3 C#4 E4', 'Bb': 'Bb2 F2 F3 Bb3 D4', 'F': 'F2 C2 F3 A3 C4', 'C7': 'C2 G2 E3 Bb3 C4', 'D': 'D2 A2 F#3 A3 D4', 'G': 'G2 D2 G3 B3 D4', 'Em': 'E2 B2 G3 B3 E4', 'Eb': 'Eb2 Bb2 G3 Bb3 Eb4'}
def liste(t0, t1, akk, s, v=40, ins=PIZZ):
    """Lister seg fram: bass på en og tre, akkord kort på to og fire. s: en åttedel."""
    N = akk.split(); i = 0; t = t0
    while t < t1 - s * 3.5:
        k = AK[N[(i // 2) % len(N)]].split(); F.n(t, s * 1.3, PIZZ, k[i % 2], v + 16); F.n(t + s * 2, s * .6, ins, ' '.join(k[2:]), v); F.legg(t + s * 2, F.slag(.04, 2500, 8000, 80), .003, .2); t += s * 4; i += 1
def teppe(t, l, navn, ins=SLO, v=30):
    for x in navn.split(): F.n(t, l * 1.1, ins, ' '.join(AK[x].split()[2:]), v); F.n(t, l * 1.1, BAS, AK[x].split()[0], v); t += l
TEMA = 'D4:1 -:1 F4:1 E4:1 D4:1 -:1 A3:2 Bb3:1 -:1 D4:1 C#4:1 A3:4 D4:1 -:1 F4:1 G4:1 A4:2 G4:1 F4:1 E4:1 C#4:1 E4:1 G4:1 D4:4'; TEMA2 = 'A4:2 G4:1 F4:1 E4:2 D4:2 Bb3:1 D4:1 F4:1 E4:1 C#4:4 D4:1 E4:1 F4:1 G#4:1 A4:3 F4:1 E4:1 G4:1 C#4:1 E4:1 D4:4'
KANT = 'D5:1 A4:.5 B4:.5 C#5:.5 D5:.5 E5:1 D5:1 A4:1 G5:1 F#5:.5 E5:.5 D5:1 C#5:1 D5:2 F#5:1 E5:.5 D5:.5 B4:1 E5:1 A4:.5 B4:.5 C#5:1 D5:2'; VALS = 'F#4:1 A4:1 D5:1 F#5:2 E5:1 D5:1 B4:1 G4:1 A4:3 E4:1 G4:1 C#5:1 E5:2 D5:1 C#5:1 B4:1 A4:1 D5:3'
# ---- effekter: papir, bank, dunk
def sus(t, l, g=.012, lo=400, hi=3000, p=0): x = F.slag(l, lo, hi, .5); F.legg(t, x * np.sin(np.pi * np.linspace(0, 1, len(x))) ** 2, g, p)
def opp(t, g=.02, p=0): sus(t, .22, g * .7, 900, 6000, p); F.legg(t + .16, F.slag(.09, 220, 1800, 45), g, p)  # et klipp spretter opp
def glid(t, l, f0, f1, g=.012, p=0): q = np.linspace(0, 1, int(l * SR)); F.legg(t, np.sin(2 * np.pi * np.cumsum(f0 * (f1 / f0) ** q) / SR) * np.sin(np.pi * q) ** .7, g, p)
def bank(t, g=.075, p=.4, f=150): q = np.arange(int(.2 * SR)) / SR; F.legg(t, (np.sin(2 * np.pi * f * q) + .5 * np.sin(2 * np.pi * f * 2.6 * q) * np.exp(-q * 35)) * np.exp(-q * 30), g, p); F.legg(t, F.slag(.05, 300, 2600, 80), g * .25, p)
def dunk(t, g=.09, p=0): F.dunk(t, g, 92, 44, .5); F.legg(t, F.slag(.1, 200, 1600, 40), g * .2, p)
def blad(t): sus(t, 1.0, .02, 500, 5000, .2); sus(t + .5, .9, .018, 300, 3500, -.3); F.legg(t + 1.38, F.slag(.16, 80, 900, 26), .045, -.3)
def hopp(t, p=0): [F.legg(t + i * .13, F.slag(.05, 700, 3200, 60), .008, p) for i in range(3)]
T1, T2, T3, T4, T5, T6 = o(6, 'slår', .1), e(11, .05), o(18, 'blar', .05), e(22, .05), o(24, 'og', .1), e(29, .05)
[blad(t) for t in (T1, T2, T3, T4, T5, T6)]; [sus(t - .5, .5, .012, 1200, 6000) for t in (T1, T2, T3, T4, T5, T6)]
S = .21
# ---- banking på døra
opp(.3, .03); F.n(.2, 1.8, TREM, 'D3 A3', 34); F.mel(.4, .22, 'fag', 'D3:1 -:1 F3:1 E3:1 D3:2', 50); [bank(1.95 + i * .45) for i in range(3)]; F.n(a(0, 1.9), 5.5, SLO, 'D3 A3 D4', 26); F.mel(a(0, 2), .34, 'cela', 'A5:1 F5:1 D5:1 E5:1 C#5:3', 36)
glid(o(0, 'utenfor', .1), .8, 260, 180, .01, .4); F.mel(o(0, 'reven'), S, 'fag', 'D3:1 Eb3:1 D3:1 Eb3:1 A2:4', 56); liste(a(1), e(1), 'Dm A7', S, 34); F.mel(a(1), S, 'klar', 'F4:2 E4:1 F4:1 D4:2 A3:2 Bb3:1 A3:1 G#3:1 A3:4', 34)
F.n(a(2, .2), 4.6, TREM, 'A3 D4 F4', 30); [F.legg(a(2, .2) + i * .185, F.slag(.05, 150, 900, 50), .012, -.6) for i in range(26)]
F.mel(a(3, .5), .3, PIZZ, 'D3:1 -:1 D3:1 -:1 Eb3:1', 48); F.n(o(3, 'nei', .5), .5, 'fag', 'D3', 62); F.n(o(3, 'nei', .5), .5, PIZZ, 'D2 A2 D3', 60); opp(o(3, 'skogen', -.3), .02, .3); F.mel(o(3, 'haren'), S, 'fag', 'A3:1 Bb3:1 A3:1 F3:1 D3:4', 46)
F.mel(o(4, 'bukket'), .16, 'klar', 'A4:1 F4:1 D4:3', 40); [F.legg(o(4, 'løp') + i * .1, F.slag(.05, 300, 1600, 60), .013, .4 + .04 * i) for i in range(10)]; glid(o(4, 'løp'), 1.0, 300, 800, .01, .5); dunk(o(4, 'løp', 1.5), .035, .4); teppe(o(4, 'men', -.2), 2.2, 'Bb A7', SLO, 28); hopp(e(4, -.2), -.2)
teppe(a(5, .1), 2.0, 'Dm Gm A7', SLO, 26); F.mel(a(5, .2), .44, 'cela', 'D5:1 F5:1 A5:2 G5:1 F5:1 E5:1 C#5:1 E5:3', 34); opp(o(5, 'er', -.3), .035, .3)
# ---- Kant: cembalo
F.n(T1 + .4, 1.3, HARPE, 'D3 A3 D4 F#4', 44); opp(o(6, 'spretter', -.3), .035, .4); F.n(o(6, 'spretter'), .6, 'cemb', 'D4 F#4 A4 D5', 62); F.mel(o(6, 'mann'), .3, 'cemb', KANT, 46); teppe(o(6, 'mann'), 2.4, 'D A7 G A7 D', SLO, 24)
opp(o(7, 'knigsberg', -.45), .03, -.1); F.mel(o(7, 'knigsberg'), .3, 'cemb', KANT, 40); teppe(o(7, 'knigsberg'), 2.0, 'G D', SLO, 24)
opp(a(8, .25), .025, -.1); opp(o(8, 'morder', -.35), .025, .1); F.n(o(8, 'morder', -.2), 6.5, TREM, 'D3 Ab3', 34); F.mel(o(8, 'morder'), .42, 'fag', 'D3:1 -:1 C#3:1 -:1 D3:1 -:1 F3:1 E3:3', 48); opp(o(8, 'vennen', -.6), .02, -.4); F.mel(o(8, 'vennen'), .16, 'klar', 'A5:1 G#5:1 A5:2', 34); [bank(o(8, 'døra', .1) + i * .22, .03, .1, 190) for i in range(3)]
F.mel(o(9, 'sannheten'), .24, 'cemb', 'D4:1 F#4:1 A4:1 D5:2', 56); opp(o(9, 'alltid', -.25), .035, .4); F.n(o(9, 'alltid'), 1.2, 'cemb', 'D3 A3 D4 F#4 A4', 64); dunk(o(9, 'alltid'), .05, .4)
F.mel(a(10), S, 'fag', 'F3:1 -:1 G#3:1 A3:3', 56); hopp(a(10, -.4)); P = o(10, 'parykken', -.15); glid(P, .7, 300, 1100, .02, .3); glid(P + .75, .7, 1100, 280, .018, .3); F.legg(P + 1.5, F.slag(.12, 100, 700, 35), .035, .3); F.mel(P + 1.5, .1, 'cemb', 'A5:1 G5:1 F5:1 E5:1 D5:3', 48)
F.mel(a(11), .3, 'cemb', KANT, 42); teppe(a(11), 2.1, 'D G A7 D', SLO, 26); dunk(o(11, 'plikt'), .06, .4); F.sus(500, 2600, .007, (o(11, 'uansett', -.4), 0), (o(11, 'uansett', .8), 1), (o(11, 'uansett', 2.4), .7), (o(11, 'uansett', 3), 0), bob=6); opp(o(11, 'pliktetikk', -.3), .035); F.n(o(11, 'pliktetikk', .3), 1.4, 'cemb', 'D3 A3 D4 F#4 A4 D5', 58)
# ---- prøven: marsj for alle på rekke
liste(a(12, .2), o(12, 'tenk') - .1, 'Dm Gm A7 Dm', S, 36); F.mel(a(12, .2), S, 'fag', TEMA, 40); opp(o(12, 'tenk', -.35), .03); liste(o(12, 'tenk'), a(13), 'F Bb C7 F', S * .95, 44, 'spill'); F.mel(o(12, 'tenk'), S * .95, 'floy', 'F5:1 A5:1 C6:1 A5:1 Bb5:1 G5:1 A5:2 F5:1 A5:1 C6:1 D6:1 C6:4', 38)
opp(o(13, 'ny', -.25), .035, .2); F.n(o(13, 'ny'), .8, 'spill', 'F3 A3 C4', 50); liste(o(13, 'alle'), a(14, -.2), 'Bb C7', S, 40); opp(a(14, -.3), .03, .1)
[F.klokke(o(14, 'åtte', .1) + i * .3, .012, .2) for i in range(2)]; F.mel(o(14, 'sover', -.2), .3, 'fag', 'D3:1 A2:1 D3:1 A2:2', 40); [glid(o(14, 'han', .2) + i * .75, .5, 190, 110, .012, .1) for i in range(3)]; F.mel(o(14, 'grisen'), S, PIZZ, 'F3:1 C3:1 F3:1 C3:1 A3:1 F3:1', 50)
g0 = o(14, 'stikker', -.1); [F.legg(g0 + i * .12, F.slag(.05, 200, 1300, 60), .012, .3 - i * .08) for i in range(15)]; F.mel(g0, .1, 'floy', 'F5:1 G5:1 A5:1 Bb5:1 C6:1 D6:1 E6:1 F6:1 E6:1 F6:3', 42); [glid(g0 + .3 + i * .4, .16, 700, 1000, .009, -.2) for i in range(3)]
[opp(a(15, .05 + i * .12), .018, i * .3) for i in range(3)]; F.mel(a(15, .4), .3, 'klar', 'F4:1 A4:1 C5:2 Bb4:1 G4:1', 32); teppe(a(15, .2), 2.2, 'F', SLO, 24); [glid(o(15, 'stakkars', -.4 + i * .22), .9, 620 - 60 * i, 210, .012, .1 + .25 * i) for i in range(3)]; F.mel(o(15, 'stakkars'), .32, 'fag', 'F3:1 E3:1 Eb3:1 D3:3', 46)
[(opp(a(16, .1 + i * .12), .02, -.3 + .2 * i), F.n(a(16, .15 + i * .12), .4, 'cela', x, 46)) for i, x in enumerate('D5 F5 A5 D6 F6'.split())]; F.n(o(16, 'ingen'), 3.6, TREM, 'D3 Ab3 B3', 34); [(dunk(o(16, 'ødelagt', .12 + i * .22), .045, -.3 + .2 * i), F.n(o(16, 'ødelagt', .12 + i * .22), .4, PIZZ, x, 60)) for i, x in enumerate('A3 F3 D3 B2 G#2'.split())]
hopp(a(17, -.1), -.2); F.mel(a(17, .3), S * 1.1, 'fag', TEMA, 44); liste(a(17, .3), T3 - .3, 'Dm Bb A7 Dm', S * 1.1, 32)
# ---- damen med vekta: vals
Q = .24
def vals(t0, t1, akk, v=36):
    i, t = 0, t0
    while t < t1 - Q * 2.5: k = AK[akk.split()[i % len(akk.split())]].split(); F.n(t, Q * 1.4, PIZZ, k[0], v + 18); [F.n(t + Q * j, Q * .6, 'spill', ' '.join(k[2:]), v) for j in (1, 2)]; t += Q * 3; i += 1
vals(T3 + .9, a(20) - .2, 'D D G A7 A7 A7 G D'); F.mel(T3 + .9, Q, 'floy', VALS, 36); opp(o(18, 'dame', -.3), .025, .5); opp(o(18, 'vekt', -.4), .03, .1); opp(o(19, 'regelen', -.2), .02, -.1); sus(o(19, 'hun', .1, 2), .3, .012); F.mel(o(19, 'lykke', -.6), .14, 'cela', 'D5:1 F#5:1 A5:1 D6:1 F#6:3', 46); F.n(o(19, 'lykke'), 1.6, SLO, 'D3 F#3 A3 D4', 30)
F.legg(o(20, 'løgnen', .1), F.slag(.1, 300, 1800, 45), .02, -.2); glid(o(20, 'løgnen', .2), .6, 420, 260, .012, -.2); D = o(20, 'dunk', -.05); glid(D - .8, .75, 1300, 300, .016, .3); dunk(D, .14, .3); F.n(D, 1.4, 'spill', 'D3 F#3 A3 D4', 56); F.n(D, 1, PIZZ, 'D2 A2 D3', 74); [glid(D + .1 + i * .32, .25, 300 + 40 * i, 380 + 40 * i, .008) for i in range(4)]
vals(a(21), a(22) - .1, 'G D A7 D'); F.mel(a(21, .1), Q, 'floy', 'B4:1 D5:1 G5:1 F#5:2 D5:1 E5:1 C#5:1 A4:1 D5:3', 34); opp(o(21, 'da', -.25), .03, .5); F.mel(a(22), .11, 'floy', 'A5:1 B5:1 C#6:1 D6:3 A5:1 D6:3', 46); F.n(a(22, .3), 1.5, 'spill', 'D3 F#3 A3 D4', 48); [hopp(a(22, .2 + i * .39), -.4) for i in range(4)]
# ---- tomt under senga
F.mel(a(23, .2), .32, 'cela', 'D5:1 F5:1 A5:2 G5:1 F5:1', 34); F.n(o(23, 'hare', .3), 5.5, TREM, 'A3 Bb3', 28); F.mel(o(23, 'tomt'), .3, 'fag', 'D3:1 C#3:1 C3:1 B2:3', 48); F.sus(300, 1500, .007, (o(23, 'vinduet', -.4), 0), (o(23, 'vinduet', .6), 1), (T5, .8), (T5 + .8, 0), bob=2)
F.mel(o(24, 'snek', -.2), .16, PIZZ, 'D4:1 -:1 E4:1 -:1 F4:1 -:1 G4:1 -:1 A4:1', 44); F.n(a(24), 3.0, SLO, 'D3 F3', 26)
# ---- skogen: nesten stille
F.n(T5 + .9, a(26) - T5 - 1, BAS, 'D2', 30); F.n(a(25, .4), 5.4, TREM, 'D3 A3 Bb3', 28); F.mel(e(25, .1), .5, 'klar', 'D4:1 -:1 F4:1 E4:1 C#4:2 D4:1', 38); [F.n(e(25, .2) + i * .55, .3, PIZZ, x, 42) for i, x in enumerate('D3 A2 D3 A2 Bb2 A2'.split())]; F.sus(200, 700, .005, (T5 + .6, 0), (T5 + 2, 1), (T6 - 1, 1), (T6, 0), bob=.6); [glid(e(25, .8) + i * 1.3, .5, 420, 380, .006, .6) for i in range(2)]
opp(o(26, 'kant', -.5), .03, .6); F.n(o(26, 'kant'), .8, 'cemb', 'D4 F4 A4', 50); teppe(o(26, 'du'), 2.6, 'Dm Bb', SLO, 26); F.mel(o(26, 'du'), .42, 'cemb', 'A4:1 F4:1 D4:1 E4:1 F4:1 D4:1 C#4:2', 36); F.n(o(26, 'rett', -.2), 2.0, TREM, 'E3 Bb3 C#4', 38); opp(e(26, -1.4), .02, -.2); [F.legg(e(26, .5) + i * .11, F.slag(.05, 300, 1500, 60), .01, -.2 - .05 * i) for i in range(12)]
F.mel(a(27), .42, 'cemb', 'D4:1 F4:1 A4:2 G4:1 F4:1 E4:2 F4:1 D4:1 Bb3:1 C#4:1 D4:3', 38); teppe(a(27), 2.1, 'Dm Gm A7', SLO, 26)
F.n(a(28), .8, 'fag', 'F3', 60); F.n(a(28), .8, PIZZ, 'D2 A2 F3', 60); F.n(a(28, 1), 2.4, TREM, 'D3 G#3', 32); opp(o(28, 'reven', -.3), .035, .2); [F.klokke(o(28, 'dekker') + i * .23, .009, .3) for i in range(5)]; F.mel(o(28, 'reven'), S, 'fag', 'D3:1 Eb3:1 D3:1 Eb3:1 D3:1 A2:3', 46)
opp(o(29, 'uenige', -.6), .025, -.3); [(F.n(a(29, .3) + i * .84, .3, 'cemb', x, 46), F.n(a(29, .72) + i * .84, .3, 'spill', y, 46)) for i, (x, y) in enumerate((('D4 A4', 'E4 B4'), ('F4 A4', 'F#4 C#5'), ('G4 Bb4', 'G#4 D5'), ('A4 C#5', 'Bb4 E5'), ('A4 D5', 'B4 F5'), ('A4 E5', 'C5 F#5')))]
# ---- haren, og flaks
[bank(a(30, .05) + i * .42, .04, -.1, 330) for i in range(2)]; F.mel(o(30, 'haren'), .16, 'floy', 'D5:1 F#5:1 A5:1 D6:4', 44); liste(o(30, 'haren', .3), a(31), 'D G A7 D', S, 38); F.mel(o(30, 'han'), S, 'klar', 'F#4:1 -:1 A4:1 G4:1 F#4:2 E4:1 D4:1 E4:1 G4:1 F#4:3', 34); glid(o(30, 'tøflene', -.1), .6, 300, 700, .014, -.2); [F.legg(o(30, 'tøflene', .5) + i * .1, F.slag(.08, 120, 700, 40), .02, -.2) for i in range(2)]
teppe(a(31), 1.9, 'G D', SLO, 28); opp(o(31, 'flaks', -.2), .03, .4); F.mel(o(31, 'flaks'), .13, 'cela', 'D5:1 F#5:1 A5:1 D6:3', 44); F.mel(o(31, 'ikke'), S, 'fag', 'D3:1 -:1 F3:1 E3:1 D3:2', 44)
teppe(a(32), 1.75, 'G D', SLO, 28); F.mel(o(32, 'ja'), .12, 'floy', 'A5:1 D6:3', 46); teppe(o(32, 'vil', 0, 1), 1.5, 'Gm A7', SLO, 28); hopp(o(32, 'gjemmer', -.4), -.4); F.n(o(32, 'nei'), .7, 'fag', 'D3', 58); F.n(o(32, 'nei'), .6, PIZZ, 'D2 A2 D3', 58)
[bank(a(33, .05) + i * .42) for i in range(3)]; F.n(a(33, .1), 3.0, TREM, 'D3 A3', 34); F.n(o(33, 'nei', .4), .5, 'fag', 'D3', 60)
[F.legg(e(33, .5) + i * .62, F.slag(.03, 1500, 5000, 90), .009) for i in range(4)]; F.mel(e(33, 1.0), .5, 'fag', 'F3:1 E3:1 D#3:2', 44)
opp(o(34, 'er', -.2), .035, .3); teppe(o(34, 'er'), 2.1, 'Dm Gm', SLO, 28); F.mel(o(34, 'er'), .36, 'cela', 'D5:1 F5:1 A5:2 G5:1 F5:1 E5:1', 36); opp(o(34, 'jeg', -.05), .03, .1); opp(o(34, 'ikke'), .03, .5); F.mel(e(34, .1), S * 1.15, 'fag', 'D4:1 -:1 F4:1 E4:1 D4:1 -:1 A3:2 C#4:5', 46); F.n(e(34, .1), 2.4, SLO, 'A2 E3 A3', 28); F.n(e(34, 2.0), 1.6, 'cela', 'E5 A5', 38)
mus = F.orkester(sys.argv[2]); st, env = F.stemme(sys.argv[1], R); u = np.interp(F.t, [0, .1, SL - 1.0, SL], [0, 1, 1, 0])[:, None]; F.fx *= u
F.miks(mus * u, st, env, sys.argv[3], [('døra', 0, a(5)), ('spørsmålet', a(5), T1), ('Kant', T1, T2), ('prøven', T2, T3), ('vekta', T3, T4), ('tomt', T4, T5), ('skogen', T5, T6), ('slutt', T6, SL)])
