# Bare lyden av torget, slik et dørkamera ville tatt den opp: vind, duer, steg på brostein, vinger rett i mikrofonen, folk som mumler, kirkeklokker. Ingen musikk.
import json, sys, numpy as np; from pathlib import Path; H = Path(__file__).parent; sys.path.insert(0, str(H.parent.parent / 'motor')); from lyd import *
d = json.load(open(H / 'data/tidslinje.json')); R, SL = d['replikker'], d['slutt']; F = Film(SL); r = F.r
sw = lambda n: np.sin(np.pi * np.linspace(0, 1, n)) ** 2
def sus(t, l, g=.012, lo=400, hi=3000, p=0): x = F.slag(l, lo, hi, .5); F.legg(t, x * sw(len(x)), g, p)
def kurr(t, g=.02, p=0, f=330):
    for a, l, k in ((0, .28, 1), (.36, .62, 1.18), (1.08, .4, .95)): q = np.arange(int(l * SR)) / SR; F.legg(t + a, np.sin(2 * np.pi * np.cumsum(f * k * (1 + .05 * np.sin(np.pi * q / l) + .02 * np.sin(2 * np.pi * 24 * q))) / SR) * np.sin(np.pi * q / l) ** .7 * (1 + .5 * np.sin(2 * np.pi * 24 * q)), g, p)
def steg(t, g=.03, p=0): F.legg(t, F.slag(.07, 120, 1100, 55), g, p); F.legg(t + .05, F.slag(.05, 900, 3500, 80), g * .25, p)
def vinger(t, l, g=.06):
    k = t
    while k < t + l: F.legg(k, F.slag(.09, 180, 2600, 28), g * r.uniform(.7, 1), r.uniform(-.5, .5)); k += .115 * r.uniform(.9, 1.1)
def papir(t, g=.03, n=9): [F.legg(t + i * .05 + r.uniform(0, .03), F.slag(.06, 1800, 8000, 50), g * r.uniform(.3, 1), r.uniform(-.2, .2)) for i in range(n)]
def stemme(t, l, f, g=.01, p=0, opp=0):
    """Mumling: en stemme uten ord."""
    k = t
    while k < t + l:
        n = r.uniform(.11, .24); q = np.arange(int(n * SR)) / SR; ff = f * r.uniform(.88, 1.14) * (1 + opp * (k - t) / l); ph = 2 * np.pi * np.cumsum(ff * (1 + .06 * np.sin(q * 18))) / SR; v = r.uniform(450, 850); x = sum(np.sin(ph * m) * np.exp(-((ff * m - v) / 420) ** 2) for m in range(1, 9)); F.legg(k, x * np.sin(np.pi * q / n) ** .8, g, p); k += n * r.uniform(1, 1.35)
F.sus(150, 900, .012, (0, 0), (.5, 1), (12, .6), (24, 1), (25, .3), (33, .8), (46, .6), (SL - 1, .9), (SL, 0), bob=.25); F.sus(2500, 7000, .0016, (0, 0), (1, 1), (SL - 1, 1), (SL, 0), bob=.4)
[kurr(t, g, p, f) for t, g, p, f in ((.9, .03, -.3, 330), (3.0, .022, .4, 380))]; vinger(5.5, 1.1, .03)
for i in range(13): steg(4.7 + i * .39, .006 + .034 * (i / 12) ** 2, -.2 + .2 * i / 12)
sus(10.4, .6, .02, 500, 2500); stemme(12.2, 1.1, 105, .02, 0, -.15); papir(13.9, .06, 14); papir(17.9, .035, 8)
F.legg(15.1, F.slag(.3, 1500, 7000, 9), .03); q = np.arange(int(1.2 * SR)) / SR; F.legg(16.2, sum(np.sin(2 * np.pi * f * q) * a for f, a in ((3300, 1), (5210, .6), (7100, .3))) * np.exp(-q * 7), .012, .2)
stemme(18.9, 2.6, 110, .016); papir(22.2, .04, 9); sus(22.9, .7, .02, 200, 1200, .3); F.legg(22.5, F.slag(.04, 2500, 7000, 100), .03)
# dua
vinger(24.9, 1.9, .11); F.dunk(25.55, .12, 110, 60, .3); F.legg(25.55, F.slag(.12, 150, 1500, 30), .08); kurr(27.0, .06, 0, 300); kurr(29.2, .055, -.2, 310); kurr(31.0, .06, .2, 290)
[F.legg(t, F.slag(.05, 900, 4500, 80), .05) for t in (28.6, 28.8, 30.8)]; vinger(32.7, 1.4, .1)
for i in range(14): steg(33.6 + i * .42, .016 * (1 - i / 15), .3)
# folk leser
for i, t in enumerate((34.3, 34.65, 35.0, 36.5, 36.85, 37.2, 37.5, 37.85)): steg(t, .028, .3)
stemme(35.8, 1.6, 140, .013, -.1); stemme(37.7, 1.0, 190, .022, -.1, .25); stemme(38.8, 1.3, 98, .016, .4); stemme(39.3, 1.5, 230, .013, -.5, .1)
# dagene går: trykkpressa og klokkene
for i in range(9): t = 41.4 + i * .56; F.dunk(t, .05, 90, 45, .3); F.legg(t, F.slag(.1, 150, 1200, 30), .03, -.3); F.legg(t + .28, F.slag(.16, 300, 1600, 16), .016, .3); papir(t + .4, .02, 3)
for i in range(4):
    q = np.arange(int(3 * SR)) / SR; F.legg(41.7 + i * 1.27, sum(np.sin(2 * np.pi * f * q) * a * np.exp(-q * k) for f, a, k in ((196, .8, 1), (392, 1, 1.4), (470, .6, 1.8), (588, .5, 2.2), (784, .4, 3), (1180, .2, 4))), .013, .5)
for i in range(int(17 * 7)): t = r.uniform(46.3, 62.4); stemme(t, r.uniform(.4, 1.2), r.choice([95, 110, 130, 180, 210, 240]), .0045 * (1 if t < 57.4 else .6), r.uniform(-.9, .9))
for i in range(24): papir(r.uniform(46.3, 62), .012, 4)
for i in range(5): steg(53.5 + i * .4, .03, .4 - .08 * i)
sus(57.4, .5, .02, 500, 2600)  # han trekker pusten
for j in range(3): [F.klokke(58.4 + j * 1.15 + i * .13, .03 / (1 + j * .4), .4) for i in range(2)]
kurr(61.4, .03, -.3, 320)
st, env = F.stemme(sys.argv[1], R); F.fx *= np.interp(F.t, [0, .4, SL - .8, SL], [0, 1, 1, 0])[:, None] * 1.9; F.miks(np.zeros((F.N, 2)), st, env, sys.argv[3], [('torget', 0, 9), ('papiret', 13, 23), ('dua', 25, 33), ('leser', 34, 41), ('dagene', 41, 46), ('mengden', 47, 57), ('slutt', 57, SL)], effekt=0)
