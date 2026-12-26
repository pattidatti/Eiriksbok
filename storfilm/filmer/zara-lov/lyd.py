# Zaras klang: en gammel spillkonsoll. To pulsstemmer, trekantbass og støytrommer, laget her, med litt harpe, kor og klokkespill fra orkesteret under.
import json, sys, numpy as np; from pathlib import Path; H = Path(__file__).parent; sys.path.insert(0, str(H.parent.parent / 'motor')); import lyd as L; from lyd import *
d = json.load(open(H / 'data/tidslinje.json')); R, SL = d['replikker'], d['slutt']; F = Film(SL); C = np.zeros((F.N, 2))
a = lambda n, s=0: R[n]['start'] + s
e = lambda n, s=0: R[n]['slutt'] + s
def tone(t, l, m, g=.1, form='puls', duty=.25, pan=0., vib=0., til=None):
    """Én konsolltone. form: puls, trekant. til: glir til denne tonen."""
    q = np.arange(int((l + .03) * SR)) / SR; f = 440 * 2 ** ((np.interp(q, [0, l], [m, til if til is not None else m]) + vib * np.sin(q * 34) * np.minimum(1, q * 5) - 69) / 12); ph = np.cumsum(f) / SR
    x = sum(np.sin(2 * np.pi * k * ph) * np.sin(np.pi * k * duty) / k for k in range(1, 12)) if form == 'puls' else sum((-1) ** i * np.sin(2 * np.pi * (2 * i + 1) * ph) / (2 * i + 1) ** 2 for i in range(5))
    x = x * np.minimum(1, q * 300) * np.interp(q, [0, .05, l, l + .03], [1, .72, .5, 0]) * g; i = int(t * SR); n = min(len(x), F.N - i)
    if n > 0 and i >= 0: C[i:i + n] += x[:n, None] * [np.sqrt((1 - pan) / 2), np.sqrt((1 + pan) / 2)]
def mel(t, s, linje, g=.1, opp=0, kort=.85, **o):
    for w in linje.split():
        n, l = w.split(':'); l = float(l) * s
        if n != '-': tone(t, l * kort, T(n)[0] + opp, g, **o)
        t += l
    return t
def tromme(t, lo, hi, dec, g, p=0.): x = F.slag(.14, lo, hi, dec); i = int(t * SR); n = min(len(x), F.N - i); C[i:i + n] += x[:n, None] * g * [np.sqrt((1 - p) / 2), np.sqrt((1 + p) / 2)]
AK = {'C': (48, 52, 55), 'F': (53, 57, 60), 'G': (43, 59, 62), 'Am': (45, 60, 64), 'Dm': (50, 57, 65), 'Em': (52, 59, 67), 'Bb': (46, 58, 62), 'Ab': (44, 56, 60), 'Cm': (48, 51, 55), 'Fm': (41, 56, 60)}
TEMA = 'E5:1 G5:1 C6:1 G5:1 A5:2 G5:1 E5:1 F5:1 A5:1 D6:1 C6:1 B5:3 -:1 E5:1 G5:1 C6:1 E6:1 D6:2 C6:1 A5:1 G5:1 F5:1 E5:1 D5:1 C5:3 -:1'; SVAR = 'C5:2 E5:1 G5:1 F5:2 A5:2 G5:1 F5:1 E5:1 D5:1 E5:4 A4:2 C5:1 E5:1 D5:2 F5:2 E5:1 D5:1 B4:1 D5:1 C5:4'
def spill(t0, t1, akk, s, g=.05, tr=1., opp=0):
    """Bass på hver fjerdedel, små etterslag og støytrommer. s: en åttedel."""
    t, i = t0, 0; N = akk.split()
    while t < t1 - s * 1.5:
        k = AK[N[(i // 8) % len(N)]]; b = k[0] - 12 + opp
        if i % 2 == 0: tone(t, s * .9, b + (12 if i % 4 == 2 else 0), g * 1.9, 'trekant')
        else: [tone(t, s * .35, x + 12 + opp, g * .45, duty=.5, pan=p) for x, p in zip(k[1:], (-.4, .4))]
        if tr: i % 4 == 0 and tromme(t, 45, 170, 34, .05 * tr); i % 4 == 2 and tromme(t, 900, 4200, 42, .02 * tr, .1); tromme(t, 4000, 9000, 90, .006 * tr, .3)
        t += s; i += 1
# effekter
def pip(t, *m, l=.07, g=.03, p=0):
    for i, x in enumerate(m): q = np.arange(int(l * 2.2 * SR)) / SR; f = 440 * 2 ** ((x - 69) / 12); F.legg(t + i * l, sum(np.sin(2 * np.pi * f * k * q) / k for k in (1, 3, 5)) * np.exp(-q * 14) * np.minimum(1, q * 500), g, p)
def glid(t, l, f0, f1, g=.02, p=0): q = np.linspace(0, 1, int(l * SR)); F.legg(t, np.sin(2 * np.pi * np.cumsum(f0 * (f1 / f0) ** q) / SR) * np.sin(np.pi * q) ** .7, g, p)
def fly(t, l=1.6, g=.014): F.sus(300, 1900, g, (t, 0), (t + l * .45, 1), (t + l, 0)); glid(t, l, 170, 420, .008)
def dunk(t, g=.09, p=0): F.dunk(t, g, 95, 44, .5); F.legg(t, F.slag(.08, 300, 2600, 50), g * .22, p)
S = .19
# ---- krok: for seint, og så en plan
fly(0, 1.5); dunk(1.3, .1); mel(1.5, .16, 'E4:1 Eb4:1 D4:1 Db4:3', .07); mel(a(0, 1.85), .2, 'C4:1 B3:2', .07); spill(a(0, 2.6), a(3) - .1, 'C F Dm G C Am Dm G', S); mel(a(0, 2.6), S, TEMA, .055); mel(a(0, 2.6) + 32 * S, S, SVAR, .045); pip(a(1, -.1), 72, 79)
for i in range(3): pip(a(2, 2.06 + i * .6), 72 if i < 2 else 84, l=.12, g=.035)
# ---- nivå 1
pip(a(3), 67, 72, 76, 79); spill(a(3) + .2, a(4) - .3, 'C G F G', S, .05); mel(a(3) + .3, S, TEMA, .045); glid(a(3, 3.0), .4, 300, 900, .02); dunk(a(3, 3.45), .06, -.3); pip(a(3, 3.98), 72, 76, 79, 84, 88)
dunk(a(4, .55), .1, -.3); mel(a(4, .6), .15, 'Eb4:1 D4:1 Db4:1 C4:4', .08); glid(a(4, 1.7), .8, 700, 260, .014, -.3); [pip(a(4, 3.1) + i * .09, x, g=.02) for i, x in enumerate((67, 72, 76, 79))]; fly(e(4, .4), 2.4)
F.n(a(4, 2.5), 3.4, SLO, 'F3 A3 C4', 40)
# ---- tinget: harpe og kor, som i gamle dager
F.mel(a(5, .4), .3, HARPE, 'D4:1 F4:1 A4:1 D5:2 C5:1 A4:2', 46); F.n(a(5, 2.0), 4.3, KOR, 'D3 A3 D4', 44); F.mel(a(5, 2.3), .34, HARPE, 'D4:1 A4:1 G4:1 F4:1 G4:1 A4:1 F4:1 E4:1 D4:3', 50); [F.legg(a(5, 2.3) + i * .68, F.slag(.2, 60, 320, 20), .014) for i in range(5)]
# ---- nivå 2: alle kommer, alle roper
pip(a(6), 67, 72, 76, 79); spill(a(6, .4), a(6, 5.7), 'C F G C F G', S * .95, .05); mel(a(6, .5), S * .95, TEMA, .045); r = np.random.default_rng(3)
for t in np.sort(r.uniform(a(6, 1.7), a(6, 4.7), 70)): F.legg(t, F.slag(.05, 200, 1800, 70), r.uniform(.003, .009), r.uniform(-.7, .7))
F.sus(260, 1500, .03, (a(6, 5.75), 0), (a(6, 6.2), .7), (a(6, 7.4), 1), (e(6, 3.0), .8), (a(7, .5), .25), (a(8, -.2), .12), (a(8, 1.5), 0), bob=5)
for i, t in enumerate(np.linspace(a(6, 5.8), e(6, 3.4), 46)): pip(t, *((72, 79) if i % 2 == 0 else (65, 60)), l=.06, g=.013, p=r.uniform(-.7, .7))
for i in range(10): glid(a(7, 3.3) + i * .22, .5, 900 - 40 * i, 250, .007, -.6 if i % 2 else .6)
# ---- de 169 og Stortinget
spill(a(8), a(9) - .2, 'F G C Am F G C C', S * 1.15, .045, .7); mel(a(8, .1), S * 1.15, SVAR, .045); [glid(a(8, 2.5) + i * .14, .35, 260 + 30 * (i % 7), 760, .007, i / 9 - 1) for i in range(18)]; fly(a(8, 3.0), 2.8); F.n(a(8, 5.8), 3.6, SLO, 'C3 G3 C4 E4', 46); F.mel(a(8, 6.2), .3, HORN, 'G3:1 C4:1 E4:1 G4:3', 46)
[F.legg(t, filt(r.standard_normal(int(.8 * SR)), 90, 420) * np.sin(np.linspace(0, np.pi, int(.8 * SR))), .012, -.3) for t in (e(8, .1), a(9, 6.7))]
pip(a(9, .95), 72, 76); mel(a(9, 2.2), .16, 'E4:1 -:1 Eb4:1 -:1 D4:3', .06); mel(a(9, 3.55), .13, 'A4:1 Ab4:1 G4:1 Gb4:1 F4:4', .06)
# spoling: fire år på fem sekunder
t0, t1 = a(9, 6.2), e(9, 3.9); F.sus(700, 4200, .009, (t0, 0), (t0 + .4, 1), (t1 - .3, 1), (t1, 0)); t, i = t0, 0
while t < t1 - .05: tone(t, .06, 60 + [0, 4, 7, 12, 16, 19, 24, 19, 16, 12, 7, 4][i % 12] + 2 * int(4 * (t - t0) / (t1 - t0)), .04, duty=.5, pan=.5 * np.sin(i)); t += .075; i += 1
[pip(t0 + (t1 - t0) * k / 4, 79, 84, g=.03) for k in range(1, 5)]
# ---- juksekoden
glid(a(10, .3), .5, 300, 1500, .02); mel(a(10, .5), .11, 'E5:1 G#5:1 B5:1 E6:1 G#6:4', .05, vib=.2); fly(e(10, .2), 2.2, .02); glid(e(10, .3), 1.8, 1400, 180, .012)
pip(a(11, .22), 72, 76, 79, 84); spill(a(11, .5), a(12) - .3, 'C C F G C C F G', S * .9, .055, 1.2, 2); mel(a(11, .5), S * .9, 'D5:1 -:1 F#5:1 A5:1 D6:2 A5:2 B5:1 D6:1 B5:1 G5:1 A5:4 D5:1 -:1 F#5:1 A5:1 D6:2 F#6:2 E6:1 D6:1 C#6:1 E6:1 D6:6', .06); [pip(t, 79, 83, 86, 91) for t in (a(11, 2.15), a(11, 3.75), a(11, 4.6))]
mel(a(12), .17, 'D5:1 C#5:1 C5:1 B4:1 Bb4:2', .06); fly(a(12, .7), 1.2); glid(a(12, 2.05), .65, 900, 500, .02, .2); dunk(a(12, 2.75), .05, .4)
mel(a(12, 2.9), .2, 'G4:1 -:1 G4:1 Ab4:1 B4:1 -:1 D5:1 -:1 C5:1 B4:1 Ab4:1 G4:3', .05); spill(a(12, 2.9), a(13) - .2, 'Cm G', .2, .045, .5)
# klokka fem om morgenen: vuggevise i moll
[pip(a(13, .8) + i * .2, 88, l=.09, g=.022, p=-.5) for i in range(4)]; [pip(a(13, 2.3) + i * .2, 88, l=.09, g=.022, p=-.5) for i in range(4)]; F.n(a(13), 8.5, SLO, 'C3 G3 Eb4', 34); F.mel(a(13, .3), .42, KLOKKE, 'G5:1 Eb5:1 C5:2 Ab5:1 G5:1 Eb5:2 F5:1 D5:1 B4:2 C5:4 G5:1 Eb5:1 C5:2 D5:4', 40)
[F.legg(a(13, 3.4) + i * .27, F.slag(.09, 90, 700, 45), .012, -.4 + i * .035) for i in range(22)]
F.n(a(14), 3.0, SLO, 'Ab2 Eb3 C4', 34); F.n(a(14, 2.6), 3.2, SLO, 'G2 D3 B3', 34); F.mel(a(14, .2), .5, KLOKKE, 'Eb5:2 C5:2 D5:4', 36)
dunk(a(15, .3), .07); mel(a(15, .85), .09, ' '.join(f'{n}:1' for n in 'C6 B5 A5 G5 F5 E5 D5 C5 B4 A4 G4 F4 E4 D4 C4'.split()), .06); [dunk(a(15, 1.1) + i * .16, .03 + .02 * (i % 2), r.uniform(-.6, .6)) for i in range(9)]; glid(a(15, 1.25), 1.5, 900, 120, .015, .2); fly(e(15, .9), 3.0)
# ---- nivå 3: salen
pip(a(16), 67, 72, 76, 79); glid(a(16, .8), 1.5, 160, 420, .012); [F.legg(t, F.slag(.05, 200, 1800, 70), .006, r.uniform(-.6, .6)) for t in np.sort(r.uniform(a(16, 1.8), a(16, 3.2), 34))]
spill(a(16, .5), a(18) - .3, 'C Am F G C Am Dm G', S * 1.05, .045, .7); mel(a(16, .5), S * 1.05, SVAR, .045); mel(a(16, .5) + 32 * S * 1.05, S * 1.05, TEMA, .04); pip(a(17, 4.5), 72, 79)
dunk(a(18, .06), .08); [(pip(a(18, x), n, n + 7, g=.035), tone(a(18, x), .3, n - 24, .1, 'trekant')) for x, n in ((.8, 67), (1.45, 69), (2.13, 71), (2.98, 72), (3.71, 74), (4.39, 76))]; F.n(a(18), 5.2, TREM, 'G3 D4', 38)
mel(a(19, .05), .24, 'C5:1 -:2 Bb4:1 -:1 A4:3', .05); [F.legg(e(19, .15) + i * .5, F.slag(.03, 1500, 5000, 90), .008) for i in range(6)]
spill(a(20, .1), a(21), 'F Am', S * 1.3, .04, .4); F.mel(a(20, .2), .34, PIZZ, 'F4:1 A4:1 C5:1 A4:1 E4:1 G4:1 C5:1 G4:1 F4:1 A4:1', 46); pip(a(20, 2.75), 69, 65, l=.13, g=.03, p=-.5); [F.legg(a(20, 3.1) + i * .16, F.slag(.05, 200, 1200, 60), .007, -.5 + i * .04) for i in range(12)]
pip(a(21, 2.55), 76, 84); [F.legg(a(21, 3.4) + i * .5, F.slag(.03, 1500, 5000, 90), .009) for i in range(11)]; F.n(a(21, 3.2), 5.8, TREM, 'D3 A3 C4', 36); [tone(a(21, 3.4) + i * .5, .1, 48 + (i % 2) * 2, .05, 'trekant') for i in range(11)]
pip(a(22, .05), 79, 84, 88, 91, g=.04); dunk(a(22, .74), .1); spill(a(22, .8), a(23) - .6, 'C F G C F G C C', S * .9, .06, 1.3); mel(a(22, .8), S * .9, TEMA, .06); mel(a(22, .8), S * .9, TEMA, .03, opp=-12, duty=.5); F.sus(500, 3200, .016, (a(22, .7), 0), (a(22, 1.3), 1), (e(22, 1.6), .8), (e(22, 3), 0), bob=7)
# ---- tre tårn: én tone hver, og så klinger de sammen
fly(e(22, 1.7), 2.4); mel(a(23, .1), S, 'C5:1 E5:1 G5:1 -:1 C5:1 E5:1 G5:2', .045); [dunk(a(23, 1.9) + i * .2, .035, .1) for i in range(6)]; mel(a(23, 2.35), .16, 'Eb4:1 D4:1 Db4:3', .06)
for x, n, k in ((.25, 60, 'C3 G3'), (2.25, 64, 'E3 B3'), (4.72, 67, 'G3 D4')): pip(a(24, x), n + 12, n + 24, g=.035); F.n(a(24, x), a(25, 4) - a(24, x), SLO, k, 36); tone(a(24, x), .5, n - 12, .08, 'trekant')
[pip(a(25, x), n, l=.1, g=.04) for x, n in ((.35, 84), (.65, 88), (.95, 91))]; F.mel(a(25, 1.4), .3, HARPE, 'C5:1 E5:1 G5:1 C6:3', 46); glid(a(25, 3.3), .7, 300, 800, .014, -.6); glid(a(25, 4.5), 1.0, 900, 130, .018, -.5); fly(e(25, .3), 2.4)
# ---- målstreken
spill(a(26) - 1.4, a(26, .9), 'G', S * .8, .055); dunk(a(26, .97), .11); pip(a(26, 1.15), 91, l=.3, g=.05); mel(e(26, .15), .12, 'G4:1 C5:1 E5:1 G5:1 -:1 E5:1 G5:5', .06); mel(e(27, .1), .15, 'E5:1 D5:1 C5:3', .05)
spill(a(28, .2), a(29, 1.7), 'F G C Am F G', S * 1.1, .045, .7); mel(a(28, .3), S * 1.1, SVAR, .045); [pip(a(29, 2.0) + i * .5, 84 if i % 2 else 79, g=.02) for i in range(4)]
for i in range(16): F.klokke(a(29, 4.2) + i * .085, .012, -.2)
[F.legg(a(29, 4.5) + i * .15, F.slag(.06, 150, 1200, 60), .014, .3 - i * .06) for i in range(8)]; mel(a(29, 4.35), .1, 'E5:1 F5:1 E5:1 F5:1 E5:1 F5:1 E5:1 F5:1 G5:2', .05); dunk(a(29, 4.85), .09, -.1); [dunk(a(29, 5.75) + i * .22, .05, -.1) for i in range(4)]
# ny rekord. nesten: fanfaren mangler siste tone, og så kommer den likevel, litt sur
q = mel(e(30, .1), .15, 'G4:1 C5:1 E5:1 G5:2 E5:1 G5:2', .06); tone(q + .35, .3, 71, .05); mel(q + .85, .16, 'B4:1 C5:6', .05); tone(q + 1.0, 1.0, 48, .09, 'trekant')
C = filt(C, 45, 6000, 1); mus = F.orkester(sys.argv[2]) * .9 + C * 1.6 + romklang(C, 1.0, 4200) * .18; F.fx += romklang(F.fx, .9, 4500) * .15; st, env = F.stemme(sys.argv[1], R); u = np.interp(F.t, [0, .2, SL - .8, SL], [0, 1, 1, 0])[:, None]; F.fx *= u * .8
F.miks(mus * u, st, env, sys.argv[3], [('skolen', 0, a(5)), ('sletta', a(5), a(8)), ('Stortinget', a(8), a(10)), ('juks', a(10), a(13)), ('fem', a(13), a(15)), ('salen', a(16), a(22)), ('flertall', a(22), a(23)), ('tårn', a(23), a(26)), ('mål', a(26), SL)])
