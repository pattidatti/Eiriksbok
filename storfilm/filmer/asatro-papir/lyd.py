"""Partitur og papirlyder til Åsatru-utbrettsboka. python filmer/asatro-papir/lyd.py <stemme.mp3> <orkester.sf2> <ut.wav>
Norrøn stemning: droner i kvint, ramme-tromme, fele som ligner tagelharpe, dyp mannssang og harpe. Dorisk på D."""
import json, sys; from pathlib import Path
H = Path(__file__).resolve().parent; sys.path.insert(0, str(H.parent.parent / 'motor')); from lyd import *
TL = json.load(open(H / 'data/tidslinje.json')); R = TL['replikker']; F = Film(TL['slutt']); s = lambda i: R[i]['start']; e = lambda i: R[i]['slutt']; n, mel, r = F.n, F.mel, F.r; SL = TL['slutt']

# ---------- egne lyder: ramme-tromme, papir, bris ----------
def tromme(t, g=.2, f=74, p=0):
    q = np.arange(int(1.5 * SR)) / SR; x = np.sin(2 * np.pi * np.cumsum(f * (1 + .55 * np.exp(-q * 34))) / SR) * np.exp(-q * 5.2) + .45 * np.sin(2 * np.pi * np.cumsum(f * 1.59 * (1 + .3 * np.exp(-q * 30))) / SR) * np.exp(-q * 8.5); k = F.slag(1.5, 180, 1500, 42); T_[int(t * SR):int(t * SR) + len(x)] += np.stack([x + .10 * k] * 2, 1)[:max(0, F.N - int(t * SR))] * g * np.array([1 - p * .4, 1 + p * .4])
def pust(d, lo, hi, form):
    x = filt(r.standard_normal(int(d * SR)), lo, hi); return x / x.std() * np.interp(np.linspace(0, 1, len(x)), *zip(*form))
def blad(t, d=1.7, g=.05):
    """Ei stor side: løftes med et rasp, suser gjennom lufta fra høyre til venstre, og legger seg med et mykt klask."""
    F.legg(t, pust(.45, 1400, 7200, [(0, 0), (.15, 1), (.5, .35), (1, 0)]) * (.6 + .4 * np.sign(np.sin(np.arange(int(.45 * SR)) / SR * 2 * np.pi * 47))), g * .55, .6)
    x = pust(d * .8, 260, 3400, [(0, 0), (.35, .5), (.62, 1), (.85, .6), (1, 0)]); a = np.linspace(.65, -.65, len(x)); fl = 1 + .35 * filt(r.standard_normal(len(x)), None, 22) / .03 * .03; F.legg(t + .15, np.stack([x * np.sqrt((1 - a) / 2), x * np.sqrt((1 + a) / 2)], 1) * fl[:, None], g)
    F.legg(t + d * .86, F.slag(.4, 90, 900, 17), g * 1.5, -.35); F.legg(t + d * .87, F.slag(.25, 1200, 5200, 26), g * .6, -.4)
def opp(t, g=.03, p=0., tung=0):
    """Et klipp som vipper opp: kort sus, og et lite tapp når det står."""
    F.legg(t, pust(.42, 500, 5200, [(0, 0), (.6, 1), (.8, .6), (1, 0)]), g * .55, p); F.legg(t + .36, F.slag(.16, 300, 2600, 40), g * 1.1, p)
    if tung: F.legg(t + .36, F.slag(.4, 70, 380, 16), g * 1.6, p)
def ned(t, g=.022, p=0.): F.legg(t, pust(.5, 350, 3600, [(0, 0), (.7, 1), (1, 0)]), g * .6, p); F.legg(t + .5, F.slag(.2, 200, 1600, 30), g, p)
def knepp(t, g=.02, p=0.): F.legg(t, F.slag(.06, 1200, 5200, 90), g, p); F.legg(t + .012, F.slag(.09, 350, 1400, 60), g * .8, p)
T_ = np.zeros((F.N, 2))
def ravn(t, g=.012, p=.3):
    for j in range(2): q = np.arange(int(.26 * SR)) / SR; x = np.sign(np.sin(2 * np.pi * np.cumsum(560 - 420 * q) / SR)) * (.6 + .4 * np.sin(2 * np.pi * 71 * q)); F.legg(t + j * .36, filt(x, 700, 2600) * np.sin(np.pi * q / .26) ** .7, g, p)

# ---------- musikk ----------
def drone(t0, t1, v=40, i=CEL, toner='D2 A2'): n(t0, t1 - t0, i, toner, v)
def kor(t0, d, toner, v): n(t0, d, KOR, toner, v)
def puls(t0, t1, slag, v, mønster=(1, 0, .45, .3)):
    k, t = 0, t0
    while t < t1: a = mønster[k % len(mønster)]; a and tromme(t, v * a, 74 if k % len(mønster) == 0 else 92, .3 if k % 2 else -.1); t += slag; k += 1
B1, B2, B3 = e(2) + .72, e(5) + .42, e(10) + .5  # sidene som blas
# 1 treet: bare drone, så vokser det
drone(.4, 13.6, 36); n(.4, 13, BAS, 'D1', 40); mel(2.4, .92, FELE, 'D4:1.5 E4:.5 F4:1 A4:2 G4:1 F4:.5 E4:.5 D4:3', 40); kor(3.4, 4.6, 'D3 A3', 34)
for j, x in enumerate('D4 A4 D5 E5 F5 A5'.split()): n(7.3 + j * .24, 2.4, HARPE, x, 42 - j)
mel(8.8, .9, FELE, 'A4:1 C5:.5 B4:.5 A4:1 G4:1 E4:1', 36); n(11.5, 3, HORN, 'D3 A3', 48); n(11.5, 4, KOR, 'D3 A3 D4', 48); n(11.5, 3, HARPE, 'D3 A3 D4 A4', 50); tromme(11.55, .20, 62)
drone(13.6, 22.4, 42); n(13.6, 8.8, BAS, 'D2', 42); puls(13.9, 22.0, .62, .13); mel(14.1, .62, FELE, 'D4:1 F4:1 G4:1 A4:2 C5:1 A4:1 G4:1 F4:1 G4:2 E4:1 D4:2', 46); n(19.0, 3.4, SLO, 'D3 A3 D4 F4', 44); n(19.0, 3.4, KOR, 'A3 D4', 42)
# 2 tittelen
n(B1 + 1.0, 1.4, TREM, 'D3 A3', 46); t = 25.5; tromme(t, .34, 58); tromme(t + .02, .2, 80); n(t, 3.2, HORN, 'D3 A3 D4', 66); n(t, 3.4, KOR, 'D3 A3 D4 A4', 64); n(t, 3.6, SLO, 'D3 A3 D4', 58); n(t, 4, BAS, 'D1 D2', 66); mel(t + .1, .5, FELE, 'A4:1 D5:1.5 E5:.5 F5:1 E5:1 D5:2', 56)
drone(28.0, 33.4, 42); puls(28.1, 33.2, .62, .14); n(28.7, 2, HARPE, 'D4 F4 A4', 46); n(29.5, 2.4, HORN, 'D2 A2', 58); n(29.5, 2.4, BAS, 'C2 D2', 58); n(30.5, 3.2, KOR, 'F4 A4 D5', 42); mel(30.6, .5, HARPE, 'D5:1 C5:1 A4:1 F4:1 E4:1 D4:2', 42)
drone(33.5, B2, 46); n(33.5, 5.6, BAS, 'D2', 50); puls(33.6, 39.0, .5, .17, (1, 0, .5, 0, .8, .4)); mel(33.8, .5, FELE, 'D4:1 A4:1 G4:.5 F4:.5 G4:1 A4:2 C5:1 D5:1 A4:2', 48); n(37.6, 2, HORN, 'D3 A3', 56); n(37.6, 1.9, SLO, 'D3 F3 A3 D4', 50)
# 3 gudene, hver med sin klang
drone(41.2, 44.4, 38); [(n(41.7 + j * .75, 2.2, HARPE, x, 46), n(41.7 + j * .75, 1.8, SLO, x, 36)) for j, x in enumerate(('D3 A3 D4', 'F3 C4 F4', 'G3 B3 D4'))]
n(44.7, 3.0, BAS, 'D1 D2', 64); n(44.8, 2.6, HORN, 'D3 A3', 60); tromme(45.1, .24, 58); tromme(45.95, .42, 48); tromme(46.67, .26, 52); n(45.95, 2, TREM, 'D3 A3', 50)
n(47.7, 2.5, SLO, 'C3 G3 E4', 46); n(47.7, 2.4, BAS, 'C2', 54); mel(47.9, .3, HORN, 'G3:1 C4:1 D4:2.5', 56); puls(48.5, 49.9, .24, .18, (1, .4, .6, .4))
drone(50.0, 57.0, 38, CEL, 'G2 D3'); n(50.0, 7, BAS, 'G1', 38); [n(50.2 + k * 1.7, 2, SLO, x, 40) for k, x in enumerate(('G3 B3 D4', 'C4 E4 G4', 'D4 F#4 A4', 'G3 B3 D4 G4'))]; mel(50.4, .42, FELE, 'D5:1 B4:1 G4:1 A4:1 B4:2 D5:1 E5:1 D5:2 B4:1 A4:1 G4:3', 46); mel(51.5, .21, HARPE, 'G4:1 B4:1 D5:1 G5:1 E5:1 C5:1 A4:1 F#4:1 G4:1 B4:1 D5:1 B4:1 C5:1 E5:1 G5:1 E5:1 D5:1 B4:1 G4:1 D4:1', 34)
# ulven: alt synker
n(57.3, 1.6, HORN, 'D3 A3 D4', 56); n(57.3, 1.7, SLO, 'D3 A3 D4', 48); n(58.9, 4.6, BAS, 'D1 D#1', 66); n(59.2, 4.0, TREM, 'D3 D#3 A3', 52); n(59.6, 3.6, KOR, 'D3 G#3', 48); tromme(60.55, .34, 44); [tromme(61.3 + j * .86, .13, 46) for j in range(3)]
# 4 blotet: rolig, så frykt
drone(65.2, SL - 1, 38); n(65.4, 3.4, SLO, 'D3 F3 A3', 38); mel(65.6, .62, FELE, 'A4:1 G4:1 F4:1 E4:1 D4:2', 42); n(67.0, 2.2, KOR, 'D3 A3 D4', 48); tromme(67.1, .2, 62); n(68.7, 3.4, KOR, 'D3 D#3', 44); n(68.7, 3.4, BAS, 'D1', 58); [tromme(69.25 + j * .9, .17 - .02 * j, 46) for j in range(4)]; n(70.6, 2.6, FELE, 'D4', 34)

# ---------- effekter ----------
F.sus(60, 420, .010, (0, 0), (1, 1), (13, 1), (22, .8), (24, .25), (44, .3), (46, 1.2), (48, .4), (58, .3), (60.4, 1.6), (63, .8), (65, .3), (SL - 1, .2), (SL, 0), bob=2)
opp(.65, .034, 0, 1); opp(1.35, .036, 0, 1); [opp(3.2 + (i >> 1) * .6 + (i % 2) * .12, .020, -.4 if i % 2 else .4) for i in range(8)]; opp(1.9, .024); [knepp(7.5 + j * .21, .010, .1) for j in range(9)]; opp(11.45, .030)
[opp(t, .022, p) for t, p in ((14.0, -.5), (14.35, .5), (14.7, .3), (15.0, -.2), (15.3, 0), (15.6, .1), (17.6, 0), (17.8, .1))]; F.sus(250, 1600, .006, (0, 0), (17.6, 0), (18.6, 1), (22, 1), (22.6, 0), (33.6, 0), (34.6, 1.6), (39, 1.4), (39.5, 0), (SL, 0), bob=1.2); opp(18.2, .02, .6); opp(19.1, .018, -.6); opp(19.2, .018, .6); F.klukk(34, 39, 12)
for b, t0 in ((B1, e(2) - .35), (B2, e(5) - .62), (B3, e(10) - .5)): ned(t0, .024, .2); ned(t0 + .25, .026, -.2); blad(b, 1.7, .052)
opp(24.5, .036, 0, 1); [knepp(25.5 + i * .13, .030, -.5 + i * .2) for i in range(6)]; opp(26.35, .024)
[opp(t, .024, p) for t, p in ((28.2, -.5), (28.4, -.6), (28.6, -.4), (29.3, 0), (30.25, .5), (33.75, 0), (33.85, 0), (34.1, -.3), (37.5, -.6), (37.8, .6))]; F.legg(29.6, F.slag(.9, 40, 220, 7), .05); ned(33.15, .022)
[opp(41.3 + i * .75, .032, -.5 + i * .5, 1) for i in range(3)]; opp(44.6, .032, -.2, 1); opp(47.45, .032, 0, 1); opp(49.65, .032, .2, 1); knepp(45.35, .024, -.3); [opp(48.45 + i * .13, .016, -.3 + i * .2) for i in range(4)]; [opp(52.7 + i * .7, .022, .1 + .1 * i) for i in range(3)]; opp(54.6, .022, -.1)
# torden: smell og rulling
F.legg(45.93, F.slag(.5, 700, 6500, 15), .05, -.2); F.dunk(45.97, .20, 70, 30); q = np.arange(int(3.2 * SR)) / SR; g = np.abs(filt(r.standard_normal(len(q)), None, 11)); x = filt(r.standard_normal(len(q)), 35, 260); F.legg(46.0, x / x.std() * np.interp(q, [0, .15, 1.2, 3.2], [0, 1, .5, 0]) * (.4 + g / g.std() * .5), .07, -.2); F.legg(46.65, F.slag(.4, 900, 6000, 18), .03, .3)
F.sus(1800, 7000, .0045, (0, 0), (46.2, 0), (46.9, 1), (47.6, .3), (48.4, 0), (SL, 0)); ravn(48.75, .010, .4); [F.legg(47.8 + j * .16, F.slag(.1, 300, 1800, 34), .016, .3 - j * .06) for j in range(9)]
F.sus(500, 3000, .0035, (0, 0), (52.6, 0), (53.6, 1), (56.4, .8), (57.2, 0), (SL, 0), bob=1.5)
# ulven: slipende papir, og en lav knurring
F.legg(58.6, pust(2.1, 120, 1100, [(0, 0), (.5, 1), (.95, .8), (1, 0)]), .03); F.dunk(60.6, .22, 55, 26); q = np.arange(int(2.6 * SR)) / SR; k = np.sign(np.sin(2 * np.pi * np.cumsum(43 + 5 * np.sin(q * 2.2)) / SR)) * (.6 + .4 * np.sin(2 * np.pi * 23 * q)); F.legg(60.3, filt(k + .5 * r.standard_normal(len(q)), 60, 420) * np.sin(np.pi * q / 2.6) ** 1.2, .035); F.legg(62.85, pust(.8, 150, 1400, [(0, 0), (.4, 1), (1, 0)]), .022)
opp(65.2, .034, 0, 1); opp(65.5, .034, 0, 1); [opp(65.8 + i * .25, .020, p) for i, p in enumerate((0, -.6, .3, .6, -.3))]
F.sus(300, 2600, .009, (0, 0), (66.3, 0), (66.8, 1), (68.5, 1), (69.5, .55), (SL - 1, .5), (SL, 0), bob=14); [F.legg(r.uniform(66.5, SL - 1.5), F.slag(.05, 1200, 6000, 130), r.uniform(.012, .035), r.uniform(-.25, .25)) for _ in range(46)]; F.stonn(68.6, 55, 2.4, .014)
stem, env = F.stemme(sys.argv[1], R); mus = F.orkester(sys.argv[2]) + (T_ + romklang(T_, 1.8, 2600, 60) * .22) * .55; mus *= F.kurve((0, 1), (SL - 1.8, 1), (SL - .1, 0))
F.miks(mus, stem, env, sys.argv[3], [('treet', 0, 13.6), ('midgard', 13.6, B1), ('tittel', B1, 28), ('vesener', 28, 33.5), ('skipet', 33.5, B2), ('gudene', 41, 44.6), ('tor', 44.6, 47.4), ('odin', 47.4, 49.8), ('frøy', 49.8, 57.2), ('ulven', 57.2, B3), ('blotet', B3, 68.5), ('frykt', 68.5, SL)])
