"""Musikk og effekter til Jugoslavia. python filmer/jugoslavia/lyd.py <stemme.mp3> <orkester.sf2> <ut.wav>
Nyskrevet, e-moll, 72 slag i minuttet: klarinett, trekkspill, gitar og cello. Naboene har en liten vals på gitar og klarinett. Den er hel i 1980-årene, faller fra hverandre når landet rakner,
er borte i Srebrenica, og kommer tilbake til slutt, langsommere. Frykten er to toner i dyp klarinett og cello som ligger en liten sekund fra hverandre."""
import json, sys; from pathlib import Path
H = Path(__file__).resolve().parent; sys.path.insert(0, str(H.parent.parent / 'motor')); import lyd as M; from lyd import *
KLAR, GIT, TREKK, TROMME = 'klar git trekk tromme'.split()
for k, prog, niv, pan in [(KLAR, 71, .42, .18), (GIT, 24, .75, -.25), (TREKK, 21, .22, -.1), (TROMME, 116, .7, 0)]: PROG[k], NIV[k], PAN[k] = prog, niv, pan
class Teppe(Film):
    def orkester(self, sf2):
        with ThreadPoolExecutor(4) as ex: sp = dict(zip(PROG, ex.map(lambda i: self.spill(i, sf2), PROG)))
        myk = filt(sum(sp[k] for k in (CEL, BAS, SLO, FI, KOR, HORN, TREM, FELE, KLAR, TREKK)), 28, 6200, 1); pi = filt(sum(sp[k] for k in (PI, HARPE, PIZZ, KLOKKE, GIT, TROMME)), 45, 5600, 1)
        return myk * .62 + pi * .85 + romklang(myk, 3.4) * .5 + romklang(pi, 3.4, 4200) * .5
TL = json.load(open(H / 'data/tidslinje.json')); R = TL['replikker']; SL = TL['slutt']; ORD = json.load(open(H / 'data/ord.json')); F = Teppe(SL, 33); n, mel, r = F.n, F.mel, F.r
N = lambda i: R[i]['start']
E = lambda i: R[i]['slutt']
def O(i, w, nr=0): return N(i) + [s for x, s in ORD[i] if x == w][nr]
S = 60 / 72
def flate(t, d, a, v=36, bas=None, i=SLO): n(t, d, i, a, v); bas and n(t, d, BAS, bas, v + 6)
def rekke(a, b, ak, v=34, i=SLO):
    d = (b - a) / len(ak)
    for k, (x, y) in enumerate(ak): flate(a + k * d, d * 1.08, x, v, y, i)
def vals(a, b, ak, v=36, s=S * .62):
    """Gitar i tretakt: bass og to anslag."""
    t, k, d = a, 0, (b - a) / len(ak)
    while t < b - .1:
        x, y = ak[min(len(ak) - 1, int((t - a) / d))]; w = T(x); n(t, s * 2, GIT, [T(y)[0] + 12], v + 6); [n(t + s * j, s * 1.3, GIT, w[1:], v - 6) for j in (1, 2) if t + s * j < b]; t += 3 * s; k += 1
EM, AM, B7, C_, G_, D_, FS, E_ = ('E3 G3 B3 E4', 'E2'), ('A2 E3 A3 C4', 'A1'), ('B2 F#3 A3 D#4', 'B1'), ('C3 G3 C4 E4', 'C2'), ('G2 D3 G3 B3', 'G1'), ('D3 A3 D4 F#4', 'D2'), ('F#2 C3 E3 A3', 'F#1'), ('E3 G#3 B3 E4', 'E2')
NABO = 'B4:1 E5:1 D5:.5 C5:.5 B4:1 G4:1 A4:1 B4:3'; SVAR = 'C5:1 B4:.5 A4:.5 G4:1 F#4:1 A4:1 G4:.5 F#4:.5 E4:3'
FRYKT = 'E3:1.5 F3:1.5 E3:3'
skudd = [N(1) + s for s in (1.9, 2.6, 3.5, 4.2, 5.0, 5.6)] + [N(2) + .5] + [N(20) + s for s in (3.5, 4.1, 4.9, 5.7, 6.6)]
# 1 OL og kanonene
ks = O(1, 'kanoner') - .9; rekke(.3, ks, [G_, C_, D_, G_], 34); vals(.3, ks, [G_, C_, D_, G_], 38); mel(.8, S * .62, KLAR, NABO, 38, 0)
n(ks, 6.5, CEL, 'E2 F2', 34); n(ks, E(2) - ks + 1, BAS, 'E1', 38); n(N(2), 5, TREM, 'E3 B3', 26); mel(E(2) + .2, S, KLAR, 'B3:1 E4:1 D4:1 C4:2', 32)
# 2 lappeteppet
a, b = N(3) - .4, N(6) - .6; ak = [EM, C_, G_, D_, AM, C_, D_, G_]; rekke(a, b, ak, 32); vals(N(4) - .3, b, ak[3:], 34); mel(O(3, 'jugoslavia') - .3, S * .7, TREKK, 'E4:1 G4:1 B4:1 A4:.5 G4:.5 D4:3', 40); mel(O(5, 'tito'), S, HORN, 'G3:1 D4:2 C4:1 B3:2', 34)
a, b = N(6) - .5, N(8) - .6; ak = [G_, C_, D_, G_, EM, C_, D_, G_]; rekke(a, b, ak, 32); vals(a, b, ak, 40); mel(N(6) + .2, S * .62, KLAR, NABO, 38); mel(N(6) + 6.4, S * .62, KLAR, SVAR, 36); mel(N(7) + .2, S * .62, TREKK, NABO, 42); mel(N(7) + .2, S * .62, KLAR, NABO, 34); mel(E(7) - .4, S * .62, FELE, 'G4:1 B4:1 D5:2', 34)
# 3 krisa og frykten
td = O(8, 'dør'); n(td, 2.6, KLOKKE, 'E4', 30); rekke(N(8), N(10), [EM, AM, B7, EM], 30); mel(td + .4, S, CEL, 'E3:1 D3:1 C3:1 B2:2', 40); [n(O(8, w, k) + d, .4, PIZZ, x, 44) for w, k, d, x in (('stiger', 0, 0, 'E3 B3'), ('stiger', 0, .4, 'F#3 C4'), ('stiger', 1, 0, 'G3 D4'), ('stiger', 1, .4, 'A3 E4'))]; n(N(9), E(9) - N(9) + .5, TREM, 'B2 F#3', 34)
a = O(10, 'farlig') - .3; n(N(10), 3.4, BAS, 'E1', 36); [mel(a + i * 6 * S * .72, S * .72, ins, FRYKT, v) for i in range(4) for ins, v in ((KLAR, 40), (CEL, 38)) if a + i * 6 * S * .72 < N(12) - 3]; n(a, N(12) - a - 1.4, TREM, 'E3 F3', 24)
t = a
while t < E(11): n(t, .5, TROMME, 'E2', 36); t += S * 1.44
a, b = N(12) - .8, N(13) - .1; ak = [G_, C_, D_, G_]; vals(a, b, ak, 34); rekke(a, b, ak, 24); mel(N(12) + 1.0, S * .62, KLAR, SVAR, 32); [n(O(12, w) - .1, .6, PIZZ, x, 46) for w, x in (('jobb', 'G3 D4'), ('alder', 'A3 E4'), ('musikk', 'B3 F#4'))]
a = O(13, 'folkegruppe') - .2; rekke(N(13), a, [AM], 26); n(a, 1, TROMME, 'E2', 54); n(a, N(14) - a - .4, CEL, 'E2 F2', 40); n(a, N(14) - a - .4, BAS, 'E1', 38); mel(E(13) + .2, S * .9, KLAR, 'B3:1 -:.5 E4:1 -:1 D4:.5', 28)
# 4 landet rakner
a, b = N(14) - .3, O(14, 'rakner') - .2; rekke(a, b, [EM, C_, AM, B7], 36); [n(x, .7, PIZZ, 'E3 F3 B3', 58) or n(x, .8, TROMME, 'E2', 58) for x in (O(14, 'slovenia'), O(14, 'kroatia'), O(14, 'bosnia'), O(14, 'rakner'))]; mel(b + .2, S, CEL, 'B3:1 A3:.5 G3:.5 F3:1 E3:2', 40)
rekke(N(15) - .2, N(16) - .2, [C_, EM], 26); mel(N(15) + .2, S, KLAR, 'E4:1 G4:1 F#4:1 D4:2', 26); a = N(16) - .2; rekke(a, O(16, 'der') - .2, [G_, C_], 26); vals(a, O(16, 'der') - .2, [G_, C_], 30); n(O(16, 'der') - .2, N(17) - O(16, 'der'), TREM, 'E3 F3', 28); n(N(17), N(18) - N(17), CEL, 'E2 F2', 36); mel(N(17) + .6, S * .9, KLAR, FRYKT, 38)
t = O(17, 'bruker') - .4
while t < N(18): n(t, .4, TROMME, 'E2', 42); t += .52
rekke(N(18), N(20) - .5, [EM, AM, FS, B7, EM, AM, B7], 32); mel(N(18) + .6, S, FELE, 'E4:1.5 G4:.5 F#4:1 E4:1 D#4:1 E4:3', 34); mel(N(19) + .4, S, CEL, 'B3:1.5 A3:.5 G3:1 F#3:1 E3:3', 36)
# 5 Sarajevo
a = N(20) - .3; n(a, N(21) - a, CEL, 'E2 B2', 34); n(a, N(21) - a, BAS, 'E1', 36); mel(O(20, 'stenger') - .2, S, KLAR, 'E3:1.5 F3:1.5 E3:2', 38)
a, b = N(21) - .2, N(22) - .3; rekke(a, b, [AM, C_, G_, D_, EM], 28); mel(O(21, 'her') - .6, S * .8, GIT, NABO, 42); t = N(21) + .8
while t < b - .4: n(t, .3, PIZZ, 'E2 B2', 36); t += S * .5
a = N(22); rekke(a, E(22) + 1.4, [EM, C_, AM, EM], 24); mel(a + .6, S * 1.2, FELE, 'B4:1 G4:1 F#4:1 E4:2', 28); [n(E(22) + 1 + i * .42, 2, KLOKKE, x, 26) for i, x in enumerate('B5 G5 F#5 E5 B4'.split())]
# 6 Srebrenica: lite musikk, så ingenting
rekke(N(23) - .8, N(24) - .2, [C_, G_, AM], 24); mel(O(23, 'fn') - .2, S, KLAR, 'G4:1 B4:1 A4:1 G4:2', 24); a = N(24) - .1; n(a, E(24) - a + .2, CEL, 'E2 F2', 34); n(O(24, 'byen'), .8, TROMME, 'E2', 48)
a = N(26) - .8; n(a, E(26) - a + .6, KOR, 'E3 B3', 24); n(a + 2, E(26) - a - 1.6, CEL, 'E2', 28)
a = N(27) - .2; rekke(a, N(28) - .6, [C_, G_, AM, EM], 24); mel(O(27, 'elleve') - 1.0, .37, HARPE, 'E4:1 G4:1 A4:1 B4:1 D5:1 E5:1 D5:1 B4:1 A4:1 G4:1 E5:3', 36); mel(E(27) + .2, S, FELE, 'B4:1 E5:1 D5:.5 C5:.5 B4:2', 30)
# 7 fred, tallet og sju land
rekke(N(28) - .4, N(29) - .2, [AM, C_, D_, EM, G_], 30); [n(O(28, 'bomber') + i * .35, .8, TROMME, 'E2', 46 - 4 * i) for i in range(4)]; mel(O(28, 'desember') - .1, S, HORN, 'E3:1 G3:1 B3:1 A3:2', 34); n(N(29) - .1, 3.4, CEL, 'E2 B2', 32); rekke(N(30), N(31) - .3, [EM, C_, D_, G_], 28); [n(O(30, 'sju') - 1.5 + i * .24, .8, HARPE, x, 40) for i, x in enumerate('E4 G4 A4 B4 D5 E5 G5'.split())]
a, b = O(31, 'nei') - .1, N(32) - .1; vals(a, b, [G_, C_, D_], 38); rekke(N(31), a, [AM], 24); rekke(a, b, [G_, C_, D_], 28); mel(a + .1, S * .62, KLAR, NABO, 36)
a = N(32); m = O(32, 'makt') + .1; n(a, m - a, CEL, 'E2 F2', 34); mel(a + .3, S * .8, KLAR, FRYKT, 34); n(m, .8, PIZZ, 'E3 B3 E4', 52)
a = m + .3; ak = [C_, G_, AM, EM, C_, D_, G_]; rekke(a, SL - .6, ak, 30); vals(N(33) - .1, SL - 2.4, ak, 34, S * .72); mel(N(33) + .3, S * .8, KLAR, NABO, 36); mel(N(33) + .3, S * .8, TREKK, NABO, 34); mel(E(33) + .1, S * .9, FELE, 'D5:1 C5:.5 A4:.5 B4:3', 32)
# ---------- effekter
q_ = lambda d: np.arange(int(d * SR)) / SR
def traad(t, d=.16, g=.014, p=0): x = filt(r.standard_normal(int(d * SR)), 900, 3800); u = q_(d) / d; F.legg(t, x / x.std() * np.sin(np.pi * u) ** 1.4 * (.6 + .4 * np.sin(u * 95)), g, p)
def sy(a, b, hver=.2, g=.011):
    t = a
    while t < b: traad(t, .13, g * r.uniform(.6, 1.1), r.uniform(-.3, .3)); t += hver * r.uniform(.85, 1.15)
def tre(t, g=.05, f=180, p=0): d = .35; F.legg(t, np.sin(2 * np.pi * f * q_(d)) * np.exp(-q_(d) * 22) + .5 * F.slag(d, 300, 1800, 28), g, p)
def skrap(t, d, g=.02, lo=500, hi=2600): x = filt(r.standard_normal(int(d * SR)), lo, hi); u = q_(d) / d; F.legg(t, x / x.std() * np.sin(np.pi * u) * (.7 + .3 * np.sin(q_(d) * 60)), g)
def pling(t, f=1900, g=.02, p=0): F.legg(t, sum(np.sin(2 * np.pi * f * m * q_(1.2)) * a * np.exp(-q_(1.2) * d) for m, a, d in [(1, 1, 5), (2.42, .5, 8), (4.1, .3, 12)]), g, p)
def ryk(t, g=.06): F.legg(t, F.slag(.12, 500, 5200, 30), g); traad(t + .04, .7, g * .4)
def skritt(a, b, steg=.42, g=.012, lo=300, hi=2200):
    while a < b: F.legg(a, F.slag(.16, lo, hi, 26), g * r.uniform(.7, 1.1), r.uniform(-.3, .3)); a += steg * r.uniform(.9, 1.1)
# jubel, som dør ut når kanonene kommer
F.sus(350, 2400, .020, (0, .3), (1.4, 1), (4, .8), (5.4, 1.2), (N(1), .6), (ks, 0), (SL, 0), bob=6); sy(.5, 3.6); [skrap(t, 1.3, .018, 1200, 6000) for t in (1.4, 5.6)]; sy(O(1, 'fjellene') - .4, O(1, 'skyter'))
for i, t in enumerate(skudd): F.dunk(t, .10 if i < 7 else .085, 70, 30, 1.4); F.legg(t, F.slag(.8, 90, 1200, 8), .04, (-.4, .4)[i % 2])
sy(N(2) + .8, E(2) + 1, .12, .016); sy(O(3, 'jugoslavia') - .7, E(3) + .9, .12); sy(O(4, 'seks') - .5, E(4), .1, .012); [traad(O(5, 'holdt') - .3 + i * .1, .4, .012) for i in range(5)]; tre(O(7, 'giftet') - .5, .05, 130); [F.legg(N(7) + 5.0 + i * .8, F.slag(.09, 200, 1400, 40), .03, .4) for i in range(3)]
skritt(O(8, 'mange') - .5, N(9) + 1.4); [pling(O(8, 'prisene') - .2 + i * .26, 1700 + 90 * i, .013) for i in range(9)]; F.sus(250, 1500, .012, (0, 0), (N(9) - .3, 0), (E(9), 1), (N(10) + 1, .5), (O(10, 'truet'), 1.2), (E(11), 1.5), (N(12), 0), (SL, 0), bob=5); tre(N(10) - .2, .06, 90); [tre(O(11, 'snart') + x, .05, 100) for x in (.2, .75)]
[tre(O(12, w) - .2 + i * .06, .016, 420) for w in ('jobb', 'alder', 'musikk') for i in range(6)]; [tre(O(13, 'én') + .3 + i * .06, .02, 260) for i in range(6)]; sy(O(13, 'folkegruppe'), E(13) + .4, .1, .012); [skrap(E(13) + .2 + i * .2, .4, .012, 900, 4200) for i in range(11)]
[ryk(x, .07) for x in (O(14, 'slovenia'), O(14, 'kroatia'), O(14, 'bosnia'), O(14, 'rakner'), O(14, 'rakner') + .35)]; [tre(O(15, 'nesten') - .1 + i * .12, .02, 300) for i in range(7)]; [tre(O(16, 'bor') - .2 + i * .056, .012, 340 + 40 * (i % 3)) for i in range(27)]; sy(O(16, 'tegne') - .4, E(16), .12); sy(O(17, 'vil') - .3, O(17, 'område') + .4, .12); skritt(O(17, 'bruker') - .4, N(18) - .2, .26, .018)
def ild(a, b, g=1):
    while a < b: F.legg(a, F.slag(.06, 900, 5000, 60), r.uniform(.006, .016) * g, r.uniform(-.4, .4)); a += r.uniform(.05, .2)
ild(O(18, 'brenner') - .2, N(20) - .4); F.sus(120, 700, .016, (0, 0), (O(18, 'brenner') - .3, 0), (O(18, 'husene'), 1), (E(19), 1), (N(20) + .6, 0), (SL, 0), bob=4); skritt(N(18) - .4, N(20) - .4, .3, .01); sy(O(18, 'etnisk') - .6, E(18) + .5)
sy(O(20, 'stenger') - .4, E(20), .11, .014); [tre(t, .045, 120, .1) or F.legg(t, F.slag(.3, 300, 2000, 14), .02) for t in np.arange(O(21, 'under') - .2, O(21, 'hånd') + 1, .78)]; skritt(O(21, 'hånd') - 1, N(22) - .4, .36, .012); F.sus(80, 420, .010, (0, 0), (N(21), 0), (N(21) + 1.5, 1), (E(21), 1), (N(22) + .4, 0), (SL, 0), bob=2)
sy(O(23, 'lovet') - .6, E(23) + .2, .12, .013); skritt(N(23) - 1, O(23, 'dit') + 1, .28, .010); ryk(O(24, 'byen') - .2, .08); skritt(O(24, '1995') - .3, O(24, 'fnsoldatene'), .3, .014)
F.sus(260, 900, .016, (0, 0), (N(24), 0), (E(24), .7), (N(25) + 1, 1.2), (E(25) + 3, 1.2), (N(26), .4), (N(27), 0), (SL, 0), bob=.7)
sy(O(26, 'folkemord') - .8, O(26, 'folkemord') + .9, .14); [tre(t, .05, 100) for t in (O(26, 'to') + .6, O(26, 'domstoler') + .1)]; sy(O(27, 'elleve') - 1, E(27) - .3, .2, .010); sy(E(27), E(27) + 2.4, .08, .007)
F.sus(150, 900, .03, (0, 0), (O(28, 'forsvarsalliansen'), 0), (O(28, 'nato'), 1), (O(28, 'serbiske'), .7), (O(28, 'desember') + .6, 0), (SL, 0)); [F.dunk(O(28, 'bomber') + i * .35, .06, 66, 30, 1.2) for i in range(4)]; sy(O(28, 'desember') - .3, E(28), .1, .012); sy(N(29) + .1, E(29) + .5, .05, .010); ryk(O(30, 'kosovo') - .1, .05); [tre(O(30, 'sju') - 1.5 + i * .24, .022, 260) for i in range(7)]
[skrap(O(31, 'nei') - .2 + i * .09, .4, .010, 900, 4200) for i in range(11)]; [traad(N(32) + .4 + i * .12, .4, .010) for i in range(11)]; ryk(O(32, 'makt') + .1, .06); [tre(O(32, 'makt') + .75 + i * .06, .022, 300) for i in range(12)]; sy(E(33) + .4, SL - 1, .25, .007)
F.sus(300, 1000, .007, (0, 0), (N(33), 0), (N(33) + 3, 1), (SL, .6), bob=.8)
stem, env = F.stemme(sys.argv[1], R); stille = (E(24) + .2, N(26) - 1.0); mus = F.orkester(sys.argv[2]) * F.kurve((0, 1), (stille[0], 1), (stille[0] + 1.2, 0), (stille[1], 0), (stille[1] + 1, 1), (SL - 1.8, 1), (SL - .05, 0)); F.fx *= F.kurve((0, 2.1), (SL - 1.2, 2.1), (SL - .05, 0))
F.miks(mus, stem, env, sys.argv[3], [('ol', 0, E(0)), ('kanoner', N(1), E(2)), ('teppet', N(3), E(7)), ('frykt', N(8), E(13)), ('rakner', N(14), E(19)), ('sarajevo', N(20), E(22)), ('srebrenica', N(23), E(25)), ('minnet', N(26), E(27)), ('sju', N(28), SL)])
