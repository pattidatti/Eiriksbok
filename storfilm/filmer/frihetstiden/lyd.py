"""Partitur og effekter til Frihetstiden. python filmer/frihetstiden/lyd.py <stemme.mp3> <orkester.sf2> <ut.wav>
Alt er nyskrevet: en marsj for cembalo, fele og fagottaktig bass, 116 slag i minuttet. Kongens tema (KO) er tungt og går i moll. Riksdagens tema (RI) er de samme tonene snudd oppover, i dur, og fordelt på mange stemmer.
Skuddet i 1718 og skuddet i 1792 får samme stillhet og samme klokke etterpå. De trykte arkene er et lite klokkespill som får siste ord."""
import json, sys, numpy as np; from pathlib import Path
H = Path(__file__).resolve().parent; sys.path.insert(0, str(H.parent.parent / 'motor')); from lyd import *
PROG[PI] = 6; NIV[PI] = .62  # cembalo i stedet for piano
d = json.load(open(H / 'data/tidslinje.json')); W = json.load(open(H / 'data/ord.json')); R, SL = d['replikker'], d['slutt']; a = [r['start'] for r in R]; e = [r['slutt'] for r in R]; F = Film(SL, 23); n, mel, r = F.n, F.mel, F.r
def O(i, w, k=0): return a[i] + [x[1] for x in W[i] if x[0].startswith(w)][k]
C = {'D': ('D3', 'F#3 A3 D4'), 'G': ('G2', 'G3 B3 D4'), 'A': ('A2', 'E3 A3 C#4'), 'Bm': ('B2', 'F#3 B3 D4'), 'Em': ('E2', 'G3 B3 E4'), 'Am': ('A2', 'E3 A3 C4'), 'C': ('C3', 'E3 G3 C4'), 'Dm': ('D3', 'F3 A3 D4'), 'Gm': ('G2', 'G3 Bb3 D4'), 'Bb': ('Bb2', 'F3 Bb3 D4'), 'F': ('F2', 'F3 A3 C4'), 'E': ('E2', 'E3 G#3 B3'), 'Eb': ('Eb3', 'G3 Bb3 Eb4'), 'D7': ('D3', 'F#3 A3 C4')}
KO = 'G4:1.5 A4:.5 Bb4:1 G4:1 D5:2 C5:1 Bb4:1 A4:1.5 Bb4:.5 A4:1 F#4:1 G4:3'; RI = 'G4:1 B4:.5 D5:.5 G5:1 F#5:.5 E5:.5 D5:1 B4:1 C5:1 A4:1 B4:1 D5:.5 C5:.5 B4:1 A4:1 G4:2'; RI2 = 'D5:1 E5:.5 F#5:.5 G5:1 B5:1 A5:1 G5:.5 F#5:.5 E5:1 D5:1 E5:.5 D5:.5 C5:.5 B4:.5 A4:1 G4:3'
S = 60 / 116
def marsj(t, til, aks, v=40, st=20, trom=0, s=S):
    """Fire slag per akkord: bass på en og tre, brutte åttendeler i cembaloen."""
    i = 0
    while t < til - s:
        b, k = C[aks[i % len(aks)]]; K = T(k); L = min(4 * s, til - t)
        for q in (0, 2):
            if q * s < L: n(t + q * s, s * 1.4, PIZZ, b, v + 4 - q * 2); n(t + q * s, s * 1.1, PI, b, v + 2)
        for j in range(8):
            if j * s / 2 < L and j % 4: n(t + j * s / 2, s * .55, PI, [K[[0, 1, 2, 1, 0, 2, 1, 2][j]]], v - 8 - (j % 2) * 5)
        st and n(t, L * .98, SLO, k, st); st and n(t, L * .98, CEL, b, st + 6)
        if trom:
            for q in range(4):
                if q * s < L: F.dunk(t + q * s, .042 * trom, 92, 55, .4) if q % 2 == 0 else F.legg(t + q * s, F.slag(.1, 900, 5200, 34), .012 * trom); F.legg(t + (q + .5) * s, F.slag(.05, 1500, 6500, 60), .006 * trom)
        t += 4 * s; i += 1
def ligg(t, til, aks, v=24, i=SLO):
    s = (til - t) / len(aks); [(n(t + k * s, s + .3, i, C[x][1], v), n(t + k * s, s + .3, BAS, C[x][0], v + 2)) for k, x in enumerate(aks)]
def dunk(t, g=1.): F.legg(t, F.slag(.14, 140, 1500, 26), .045 * g); F.dunk(t, .12 * g, 84, 40, 1.)
def papir(t, g=.014, p=0, d_=.4): x = F.slag(d_, 1800, 7500, 5); q = np.linspace(0, 1, len(x)); F.legg(t, x * np.sin(np.pi * q) * (1 + .6 * np.sin(q * 60)), g, p)
def penn(t0, t1, g=.008, p=.1):
    while t0 < t1: x = F.slag(.12, 2600, 8000, 6); F.legg(t0, x * np.sin(np.pi * np.linspace(0, 1, len(x))), g * r.uniform(.5, 1), p); t0 += r.uniform(.11, .2)
def sus(t0, t1, lo, hi, g, bob=.35): F.sus(lo, hi, g, (0, 0), (max(.01, t0), 0), (t0 + 1.2, 1), (t1 - 1, .9), (t1, 0), (SL + 1, 0), bob=bob)
def sving(t, d_=1.5, g=.010): x = F.slag(d_, 300, 2600, .1); F.legg(t, x * np.sin(np.pi * np.linspace(0, 1, len(x))) ** 2, g)
def kling(t, g=.007, p=0, f=None): q = np.arange(int(.4 * SR)) / SR; f = f or r.uniform(2200, 3400); F.legg(t, (np.sin(2 * np.pi * f * q) + .5 * np.sin(2 * np.pi * f * 1.51 * q)) * np.exp(-q * 13), g, p)
def flis(t, g=.006, p=0): q = np.arange(int(.09 * SR)) / SR; F.legg(t, np.sin(2 * np.pi * r.uniform(1500, 2600) * q) * np.exp(-q * 60) + F.slag(.09, 1500, 7000, 60) * .3, g, p)
def steg(t0, t1, dt=.27, g=.012, p=0): [F.legg(t, F.slag(.07, 150, 1400, 46), g, p) for t in np.arange(t0, t1, dt)]
def skudd(t, g=1.): F.legg(t, F.slag(.5, 60, 3800, 9), .085 * g); F.dunk(t, .2 * g, 110, 34, 1.6); F.legg(t + .16, F.slag(1.5, 90, 900, 2.6), .02 * g); [F.klokke(t + 1.5 + i * 2.2, .03) for i in range(1)]
def ring(t, toner, v=40, s=.09, i=KLOKKE, L=1.4): [n(t + k * s, L, i, x, v) for k, x in enumerate(toner.split())]
# ---- skuddet i mørket
SM = O(0, 'smeller') + .15; sus(0, a[2] - .8, 180, 750, .022); ligg(.2, SM - .3, ['Gm', 'Eb', 'Gm', 'D7'], 24); mel(1.0, .62, CEL, KO, 40, opp=-12); steg(O(0, 'kongen') - .3, O(0, 'kongen') + 2.8, .39, .011); n(SM - 1.6, 1.5, TREM, 'D4 F#4 A4', 26)
skudd(SM); n(SM + 1.9, 3.2, SLO, 'G2 D3 Bb3', 18); [n(O(1, w) + .1, 1.2, PIZZ, x, 40) for w, x in (('festningen', 'D3 A3'), ('soldater', 'Eb3 Bb3'))]; mel(O(1, 'det'), .5, CEL, 'D4:1 C4:1 A3:2', 32); sving(e[1] + .3, 1.3, .016)
# ---- kongen på krigstokt over kartet
marsj(a[2] - .5, O(2, 'styrt'), ['Gm'], 36, 18); marsj(O(2, 'styrt'), O(2, 'han', 1) - .1, ['Gm', 'Eb', 'Gm', 'D7'], 44, 24, 1.2, S * .82); mel(O(2, 'styrt'), S * .82, HORN, KO, 44, opp=-12); x0, x1 = O(2, 'styrt'), O(2, 'krig'); [(kling(x0 + (i + 1) / 6 * (x1 - x0), .02, r.uniform(-.5, .6), 2500 + i * 90), F.legg(x0 + (i + 1) / 6 * (x1 - x0), F.slag(.12, 300, 3000, 25), .02)) for i in range(6)]
n(O(2, 'ingen') - .1, 1.8, SLO, 'G3 Bb3 Eb4', 26); ring(O(2, 'ingen'), 'G5 Eb5 D5', 30, .3); hv = O(3, 'hvem') - .5; [n(hv + i * .22, .5, PIZZ, x, 46) for i, x in enumerate(('D4', 'F#4', 'A4'))]; n(hv + .6, a[4] - hv - .6, TREM, 'D4 F#4', 20); [n(hv + 1.6 + i * .5, .4, PI, x, 36) for i, x in enumerate(('D5', 'C5', 'A4', 'F#4', 'A4', 'C5'))]
# ---- prislappen
marsj(a[4] - .1, O(4, 'henger'), ['G', 'C', 'G', 'D'], 38, 20); mel(a[4] + .4, S, FELE, RI, 40); pr = O(4, 'prislapp') - .15; n(pr, .5, PI, 'F#3 C4 Eb4', 50); kling(pr, .016, .1, 1900); papir(pr, .016, .1, .3); ligg(pr + .4, a[5] - .1, ['D7', 'Gm', 'D7'], 24); mel(O(4, 'kongen'), .5, CEL, 'D3:1 Eb3:1 D3:1 C3:1 Bb2:1 A2:2', 42)
marsj(a[5], e[5] + .3, ['G', 'C', 'D', 'G'], 38, 20); ring(O(5, 'med') + .3, 'D5 G5 B5', 40); sving(O(5, 'kronen'), 1.1, .013); ring(O(5, 'kronen') + .95, 'G5 B5 D6', 38); [papir(O(5, 'prislappen') + i * .35, .009, .3, .2) for i in range(3)]; sving(e[5] - .4, 1.6)
# ---- riksdagen: temaet fordeles på fire
marsj(a[6] - .3, e[6] + .4, ['G', 'C', 'D', 'G', 'Em', 'C', 'D'], 44, 26, 1); st = O(6, 'styrer') - .3; ring(st, 'D5 G5 B5 D6', 42, .12); [(n(O(6, w) - .1, 1.0, HORN if i % 2 else FELE, x, 46), F.dunk(O(6, w) - .1, .06, 100, 60, .4), F.legg(O(6, w) - .1, F.slag(.1, 300, 2600, 30), .02, -.6 + i * .4)) for i, (w, x) in enumerate((('adelen', 'G4 B4'), ('prestene', 'A4 C5'), ('folk', 'B4 D5'), ('bønder', 'D5 G5')))]; mel(st + .4, S, FI, RI, 40); sus(O(6, 'adelen'), e[6] + .4, 300, 1600, .012, 5); sving(e[6] - .6, 2)
# ---- rådet på seksten, og kongen som rekker opp hånda
marsj(a[7], O(7, 'der') - .1, ['C', 'G', 'D'], 38, 20); q0 = O(7, 'seksten') - .8; [kling(q0 + i * .075, .008, -.7 + i * .09, 1700 + i * 95) for i in range(16)]; [(kling(O(7, 'to') - .1 + i * .32, .02, .7, 1500 + i * 300), n(O(7, 'to') - .1 + i * .32, .6, PIZZ, ('C3', 'G2')[i], 52)) for i in range(2)]; n(O(7, 'stemmer') + .4, .8, CEL, 'D3 F#3', 34)
tl = O(7, 'lærer') - .1; [F.legg(tl + .3 + i * .16, F.slag(.05, 1800, 7000, 50), .012, -.3) for i in range(5)]; mel(tl, .3, PIZZ, 'G4:1 -:1 G4:1 -:1 A4:1 B4:1 C5:1 C#5:1 D5:3', 46); n(O(7, 'rekke') + .7, 1.6, TREM, 'D5', 18); ring(e[7] + .1, 'D4 B3 G3', 40, .16, PIZZ, .5)
# ---- de som står utenfor
sus(a[8] - .8, a[9] - 1.4, 180, 750, .020); ute = O(8, 'ikke') - .1; marsj(a[8] - .3, ute, ['G', 'C', 'G', 'D'], 40, 22, .6); mel(O(8, 'frihetstiden') - .2, S, FI, 'G5:1 F#5:.5 E5:.5 D5:1 B4:1', 42); ligg(ute, a[9] - 1.6, ['Em', 'Am', 'Bm', 'Em'], 24); mel(ute + .4, .62, FELE, 'B4:2 G4:1 A4:2 F#4:1 G4:1 E4:3', 36); steg(ute, ute + 1.6, .22, .008, -.5); ig = O(8, 'ingen') - .1; dunk(ig + .75, 1.1); sving(e[8] + .6, 1.8)
# ---- krangel, hatter og luer
kr = O(9, 'krangel') - .5; marsj(a[9] - .6, kr, ['Gm', 'Eb'], 38, 20); [n(kr + i * .13, .3, PI, x, 46) for i, x in enumerate('D4 Eb4 F#4 G4 A4 Bb4 C5 C#5 D5 C5 Eb5 D5'.split())]; sus(kr, O(9, 'arvid') + .2, 300, 1900, .02, 7); ho = O(9, 'arvid'); ligg(ho, a[10] + .8, ['G', 'C', 'D', 'G'], 24); mel(ho + .2, S, HORN, 'G4:2 B4:1 A4:1 G4:2 D4:2', 36); [F.legg(O(9, 'fred') - 1.4 + i * .1, F.slag(.07, 900, 4000, 40), .007, -.5 + i * .09) for i in range(11)]; ring(O(9, 'fred') - .1, 'G5 D6', 34, .14)
kg = O(10, 'krig') - .2; marsj(kg, O(10, 'horn') - .1, ['Gm', 'D7', 'Gm'], 46, 24, 1.3); mel(kg, S, HORN, 'G4:1 G4:.5 A4:.5 Bb4:1 G4:1 D5:2', 46, opp=-12); [kling(kg + .1 + i * .12, .016, .5, 2600 + i * 150) for i in range(2)]; mel(O(10, 'feig') - .3, .24, PIZZ, 'D4:1 C#4:1 C4:1 B3:1', 44); nl = O(10, 'nattlue') - .25; F.legg(nl - .15, np.sin(2 * np.pi * np.cumsum(np.linspace(1150, 330, int(.5 * SR))) / SR) * np.sin(np.pi * np.linspace(0, 1, int(.5 * SR))), .010); F.legg(nl + .38, F.slag(.16, 150, 900, 22), .03); n(nl + .4, .6, PIZZ, 'G2 D3', 54)
hh = O(11, 'hattene') - .15; marsj(a[11], a[12] - .6, ['G', 'C', 'D', 'G', 'Em', 'Am', 'D', 'G'], 44, 24, 1); mel(hh, S, FELE, RI, 46); [(F.legg(hh + .15 + i * .13, F.slag(.1, 200, 1600, 30), .024, .5), n(hh + .15 + i * .13, .35, PIZZ, x, 48)) for i, x in enumerate(('G3', 'B3', 'D4'))]; lu = O(11, 'luene') - .2; [(F.legg(lu + .15 + i * .14, F.slag(.12, 150, 1000, 26), .024, -.5), n(lu + .15 + i * .14, .35, PIZZ, x, 48)) for i, x in enumerate(('E3', 'C3', 'A2'))]; ring(O(11, 'partier') - .2, 'G4 B4 D5 G5', 44, .1); sving(e[11], 1.6)
# ---- krigen
ma = O(12, 'krigen') - .9; ga = O(12, 'galt') - .35; marsj(a[12] - .2, ga - .4, ['Gm', 'Eb', 'D7'], 44, 24, 1.5, S * .82); mel(a[12] + .5, S * .82, HORN, 'G4:1 A4:.5 Bb4:.5 C5:1 D5:1 Eb5:1 D5:1', 46, opp=-12); steg(ma, ga, .145, .012); sving(ga - .5, .6, .03); F.legg(ga, F.slag(.2, 200, 2400, 18), .06); [F.legg(ga + .1 + i * .17, F.slag(.1, 300, 2400, 32), .018, .3 - i * .12) for i in range(9)]; mel(ga + .1, .16, PI, 'D5:1 C5:1 Bb4:1 A4:1 G4:1 F#4:1 Eb4:1 D4:2', 48)
mi = O(12, 'mister') - .1; F.legg(mi, F.slag(1.3, 70, 700, 1.3), .05); dunk(mi, 1.); n(mi, 2.6, SLO, 'G2 D3 Bb3', 28); mel(e[12] + .3, .55, CEL, 'D4:1 Bb3:1 A3:1 G3:3', 36)
# ---- trykkeriet
[flis(e[12] + .6 + i * .02, .005, r.uniform(-.8, .8)) for i in range(60)]; marsj(a[13] - .4, a[14] - .1, ['G', 'C', 'D'], 38, 20, .5); [(F.legg(t, F.slag(.1, 200, 1300, 28), .022, -.5), F.legg(t + .5, F.slag(.07, 700, 3000, 40), .010, -.5)) for t in np.arange(a[13] - .6, a[14] - .2, .98)]; mel(a[13] + .3, S, FELE, 'D5:1 B4:.5 C5:.5 D5:1 E5:1 D5:2', 38)
ligg(a[14], a[15] - .1, ['Gm', 'Eb', 'D7'], 22); [n(t, .3, PIZZ, x, 38) for t, x in zip(np.arange(a[14] + .2, O(14, 'nei') - .5, S), ('G3', 'D3') * 9)]; papir(O(14, 'lest') - .3, .014, .4); mel(O(14, 'likte'), S, CEL, 'G3:1 F#3:1 Eb3:1 D3:2', 40); nei = O(14, 'nei'); F.legg(nei - .02, F.slag(.2, 100, 1500, 20), .09, .4); dunk(nei - .02, 1.3); n(nei, .7, PI, 'D3 F#3 C4', 54)
ut = O(15, 'ikke') - .15; ligg(a[15], ut, ['D7'], 26); sving(ut, 1.4, .024); [papir(ut + .1 + i * .12, .012, .4 + i * .05, .3) for i in range(6)]; mel(ut, .11, FI, 'D4:1 E4:1 F#4:1 G4:1 A4:1 B4:1 C5:1 D5:1 E5:1 F#5:1', 42); marsj(ut + 1.1, a[16] - .1, ['G', 'C', 'D', 'G'], 44, 28, 1); lv = O(15, 'lov') - .9; papir(lv, .02, .4, 1.1); penn(lv + .5, lv + 2.4, .009, .4); mel(O(15, 'verdens') - .1, S, FI, RI2, 48); mel(O(15, 'verdens') - .1, S, HORN, RI2, 38, opp=-12); ring(O(15, 'trykkefrihet') + .3, 'G5 B5 D6 G6', 42)
marsj(a[16] - .1, a[17] - .8, ['G', 'Em', 'C', 'D', 'G', 'C', 'D', 'G'], 44, 26, 1); mel(a[16] + 2.2, S, FELE, RI, 44); [(n(t, .9, KLOKKE, x, 26), papir(t, .006, r.uniform(-.7, .7), .25)) for t, x in zip(np.arange(a[16], a[17] - 1.2, S / 2), ('G5', 'D6', 'B5', 'G6', 'A5', 'E6', 'C6', 'D6') * 9)]; fe = O(16, 'tar') - .25; n(fe, .9, HORN, 'G3 D4 G4', 48); dunk(fe, .7); sus(fe + .5, a[17] - 1.0, 400, 1900, .016, 6); sving(a[17] - 1.8, 1.8)
# ---- stemmer til salgs
marsj(a[17] - .2, O(17, 'når', 1) - .3, ['Em', 'Am', 'D7', 'G'], 34, 18); mel(O(17, 'én'), S, HORN, 'G3:1.5 A3:.5 B3:1 G3:1', 40); mel(O(17, 'overtale') - .6, S / 2, PIZZ, 'E4:1 F#4:1 G4:1 A4:1 G4:1 F#4:1 E4:2', 40); sl = O(17, 'når', 1) - .1; [n(sl + k * .05, .5, PIZZ, x, 42) for k, x in enumerate('G3 A3 B3 C4 D4 E4 F#4 G4 A4 B4 C5 D5'.split())]; marsj(sl + .7, a[18], ['C', 'D', 'G'], 38, 22, .6); vr = O(17, 'verdt') - .3; [kling(vr + k * .09, .010, r.uniform(0, .8), 1600 + k * 120) for k in range(12)]
kj = O(18, 'kjøpes') - .15; ligg(a[18], kj + 1.2, ['Em', 'D7'], 24); [papir(kj + k * .06, .006, r.uniform(0, .8), .15) for k in range(12)]; [kling(kj + .3 + i * .11, .009, .7, r.uniform(2300, 3600)) for i in range(18)]; n(kj, .8, PI, 'D3 F#3 C4 Eb4', 46)
# ---- trådene
for w, x, p_ in (('frankrike', 'D4 G4 Bb4', -.5), ('russland', 'C4 Eb4 A4', .5)): t = O(19, w) - .3; sving(t, .8, .014); n(t + .4, 1.4, SLO, x, 30); [F.legg(t + .7 + i * .07, F.slag(.05, 900, 4200, 50), .010, p_) for i in range(4)]
marsj(a[19], O(19, 'snart') - .1, ['Gm', 'D7'], 38, 18); pe = O(19, 'penger') - .3; marsj(O(19, 'snart') - .1, a[20] - 1.4, ['Gm', 'Eb', 'Gm', 'D7'], 44, 22, .8, S * .82); mel(O(19, 'snart'), S * .82, PIZZ, KO, 46); [kling(pe + .9 + i * .13, .010, r.uniform(-.8, .8)) for i in range(24)]; sving(e[19] + .2, 1.8)
# ---- kongen under glasset
[n(t, 1.0, KLOKKE, x, 32) for t, x in zip(np.arange(a[20] - .5, O(20, 'gustav'), S), 'G5 D5 B5 D5 A5 D5 C6 D5'.split() * 2)]; gu = O(20, 'gustav') - .2; ligg(a[20] - .4, gu, ['G', 'D'], 18); [kling(t, .013, .1, 3100) for t in np.arange(gu + .2, O(20, 'ingen') - .3, .45)]; marsj(gu, O(20, 'ingen') - .2, ['Gm', 'Eb'], 36, 18); ing = O(20, 'ingen') - .2; mel(ing, S, HORN, KO, 44, opp=-12); ligg(ing, a[21] - .3, ['Gm', 'D7', 'Gm'], 28); sving(ing + .5, 1., .012); [kling(ing + 1.35 + i * .06, .012, .5, r.uniform(2500, 4600)) for i in range(7)]; dunk(O(20, 'pynt') + .6, .8)
# ---- kuppet
marsj(a[21] - .3, O(21, 'andre') - .2, ['Gm', 'Eb', 'Bb', 'D7'], 40, 22, 1.2); steg(O(21, 'går') - .9, O(21, 'går') + 1.3, .36, .013, -.4); mel(a[21] + .4, S, FELE, KO, 40); ligg(O(21, 'andre') - .1, O(21, 'er') - .1, ['Eb', 'Bb', 'C', 'D7'], 28); mel(O(21, 'andre'), .5, CEL, 'G3:1 A3:1 Bb3:1 C4:1 D4:3', 42); er = O(21, 'er'); n(er, a[22] - er + .1, TREM, 'D4 A4', 24); [F.dunk(t, .05, 80, 55, .4) for t in np.arange(er + .2, a[22], .3)]
med = O(22, 'med') - .25; dunk(med, 1.2); marsj(med, O(22, 'to') - .3, ['Bb', 'F', 'Gm', 'D'], 46, 28, 1.3); mel(med, S, HORN, 'Bb4:1 C5:.5 D5:.5 F5:1 D5:1 C5:1 Bb4:1 A4:2', 48, opp=-12); sus(med, med + 2.2, 400, 1900, .020, 6); ar = O(22, 'arrestert') - .3; F.legg(ar + .25, F.slag(.3, 300, 4200, 14), .04, .6); [F.legg(ar + .5 + x, F.slag(.06, 900, 5000, 50), .03, .6) for x in (0, .13)]; sk = O(22, 'skudd') - .4; [F.legg(sk - .6 + i * .1, F.slag(.07, 900, 4000, 40), .008, .2) for i in range(8)]
ligg(O(22, 'to') - .2, O(22, 'over') - .8, ['C', 'G', 'D'], 26); ja = O(22, 'ja') - .2; [kling(ja + i * .1, .012, .6, 1700 + i * 200) for i in range(4)]; sl2 = O(22, 'over') - .7; papir(sl2, .035, -.4, .35); dunk(sl2 + .1, 1.); ligg(sl2, a[23] - 1.0, ['Gm', 'Eb', 'Gm'], 32); mel(sl2 + .2, S, HORN, KO, 50, opp=-12); mel(sl2 + .2, S, FELE, KO, 42); sus(sl2 + .3, a[23] - 1.0, 400, 1900, .016, 6)
# ---- Gustav styrer
[flis(e[22] + 1.5 + i * .02, .005, r.uniform(-.8, .8)) for i in range(60)]; marsj(a[23] - .3, O(23, 'men') - .1, ['G', 'C', 'D', 'G'], 38, 22, .5); to = O(23, 'tortur') - .05; F.legg(to, F.slag(.2, 700, 6000, 18), .035, -.6); [kling(to + x, .03, -.6, f) for x, f in ((.02, 900), (.5, 700), (.62, 1100))]; ring(O(23, 'velge') + .1, 'D5 G5 B5', 38, .35); n(O(23, 'velge'), 1.8, KOR, 'G3 B3 D4', 30)
tl = O(23, 'tåler') - .2; marsj(tl, O(23, 'fengsel') - .3, ['Gm', 'Eb', 'D7'], 42, 22, 1); mel(tl, S, CEL, KO, 44, opp=-12); sus(O(23, 'adelen') - .1, O(23, 'fengsel'), 300, 1900, .018, 7); fg = O(23, 'fengsel') - .1; F.legg(fg, F.slag(.5, 150, 3800, 8), .06, .6); dunk(fg, 1.5); [kling(fg + x, .02, .6, f) for x, f in ((.02, 620), (.05, 870))]; n(fg, 1.4, SLO, 'G2 D3 G3', 30)
# ---- maskeballet: en menuett som stopper
S2 = O(24, 'smeller') + .12; sus(a[24] - .4, S2 - .1, 400, 1700, .010, 5); s3 = .42
for i, k in enumerate(['G', 'D', 'Em', 'C', 'G']):
    t = a[24] - .5 + i * 3 * s3
    if t + 3 * s3 < S2 - .2: b, q = C[k]; n(t, s3, PIZZ, b, 42); [n(t + j * s3, s3 * .7, PI, q, 32) for j in (1, 2)]; n(t, 3 * s3, SLO, q, 16)
mel(a[24] - .5, s3, FI, 'B4:1 D5:1 G5:1 F#5:2 D5:1 E5:1 G5:1 B5:1 A5:2 G5:1', 40); n(O(24, 'og') - .5, S2 - O(24, 'og') + .4, CEL, 'D3 Eb3', 28); steg(O(24, 'og') - 1, O(24, 'og') + .3, .4, .008, .6)
skudd(S2); [kling(S2 + .6 + i * .32, .012 * .8 ** i, .2 + i * .1, 1500) for i in range(7)]; n(S2 + 2.2, 3.6, SLO, 'G2 D3 Bb3', 20); mel(O(24, 'skutt'), .7, CEL, 'D4:1 C4:1 Bb3:1 A3:1 G3:3', 34); n(e[24] - .2, 2.4, KOR, 'G3 Bb3 D4', 22); sving(e[24] + 1.4, 1.6)
# ---- vekta
e1, s1, s2, sd = O(25, 'én'), O(25, 'til'), O(25, 'tilbake'), O(25, 'den'); n(a[25], s1 - a[25], SLO, 'G2 D3 G3', 26); [n(t, .5, PIZZ, x, 40) for t, x in zip(np.arange(a[25] - .3, a[26] - .2, S), ('G3', 'D3') * 12)]; mel(e1 - .3, S, HORN, 'G3:1 Bb3:1', 44); sving(s1 - .1, 1.2, .016); n(s1 + .5, s2 - s1 - .5, SLO, 'G3 B3 D4 G4', 32); mel(s1 + .3, S, FELE, 'G4:.5 B4:.5 D5:1 G5:1', 42); sving(s2 - .2, 1.4, .016); n(s2 + .6, sd - s2 - .4, SLO, 'G2 D3 Bb3', 30); mel(s2 + .5, S, HORN, 'D4:1 Bb3:1 G3:2', 44); ligg(sd, a[26], ['Eb', 'D7'], 24)
# ---- arkene og ovnen
Z = O(26, 'var') - .6; ligg(a[26], O(26, 'at') - .2, ['G', 'C'], 26); ring(O(26, 'løs') - .2, 'D5 G5 B5 D6 G6', 40, .12); m0 = O(26, 'at') - .1; marsj(m0, SL - 2.1, ['G', 'C', 'D', 'G', 'Em', 'D', 'G'], 42, 32, .8); mel(m0, S, FI, RI2, 48); mel(m0, S, HORN, RI2, 40, opp=-12); mel(m0 + 14 * S, S, FI, 'G4:.5 B4:.5 D5:1 G5:1', 46); [(n(t, .9, KLOKKE, x, 28), papir(t, .005, r.uniform(-.8, .8), .25)) for t, x in zip(np.arange(m0 + .5, SL - 2.2, S / 2), ('G5', 'D6', 'B5', 'G6', 'A5', 'E6', 'C6', 'D6') * 9)]; ring(SL - 2.1, 'G2 D3 G3 B3 D4 G4 B4 D5 G5', 44, .05, HARPE, 2.); [F.legg(t, F.slag(.05, 700, 4000, 60), .009 * r.uniform(.4, 1), r.uniform(-.3, .3)) for t in np.arange(m0, SL - .6, .23)]
mus = F.orkester(sys.argv[2]); st, env = F.stemme(sys.argv[1], R); ut_ = np.interp(F.t, [0, .4, SL - 1.2, SL], [0, 1, 1, 0])[:, None]
for t in (SM, S2): mus *= np.interp(F.t, [0, t - .06, t, t + 1.5, t + 2.1, SL], [1, 1, .06, .06, 1, 1])[:, None]  # musikken stopper når det smeller
F.fx *= ut_ * 1.5
F.miks(mus * ut_, st, env, sys.argv[3], [('skuddet', 0, a[2]), ('kartet', a[2], a[4]), ('prislapp', a[4], a[6]), ('riksdag', a[6], a[8]), ('utenfor', a[8], a[9]), ('partier', a[9], a[12]), ('krig', a[12], a[13]), ('trykk', a[13], a[17]), ('salg', a[17], a[19]), ('tråder', a[19], a[20]), ('gustav', a[20], a[23]), ('regler', a[23], a[24]), ('ball', a[24], a[25]), ('ovnen', a[25], SL)])
