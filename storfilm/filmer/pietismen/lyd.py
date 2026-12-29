"""Partitur og effekter til Pietismen. python filmer/pietismen/lyd.py <stemme.mp3> <orkester.sf2> <ut.wav>
Alt er nyskrevet, 112 slag i minuttet. Sporet (SP) er en vandremelodi på fele og plukkede strykere, og følger føttene og bøkene. Kongen (KO) er de samme tonene, stive og i moll, på horn og cembalo.
Hauge får sporet alene på cello, og til slutt spiller hele orkesteret det i dur mens bokstavene flyr."""
import json, sys, numpy as np; from pathlib import Path
H = Path(__file__).resolve().parent; sys.path.insert(0, str(H.parent.parent / 'motor')); from lyd import *
PROG[PI] = 6; NIV[PI] = .6  # cembalo i stedet for piano
d = json.load(open(H / 'data/tidslinje.json')); W = json.load(open(H / 'data/ord.json')); R, SL = d['replikker'], d['slutt']; a = [r['start'] for r in R]; e = [r['slutt'] for r in R]; F = Film(SL, 31); n, mel, r = F.n, F.mel, F.r
def O(i, w, k=0): return a[i] + [x[1] for x in W[i] if x[0].startswith(w)][k]
C = {'D': ('D3', 'F#3 A3 D4'), 'G': ('G2', 'G3 B3 D4'), 'A': ('A2', 'E3 A3 C#4'), 'Bm': ('B2', 'F#3 B3 D4'), 'Em': ('E2', 'G3 B3 E4'), 'Am': ('A2', 'E3 A3 C4'), 'C': ('C3', 'E3 G3 C4'), 'Dm': ('D3', 'F3 A3 D4'), 'Gm': ('G2', 'G3 Bb3 D4'), 'Bb': ('Bb2', 'F3 Bb3 D4'), 'F#m': ('F#2', 'F#3 A3 C#4')}
SP = 'D4:1 F#4:.5 A4:.5 B4:1 A4:1 G4:.5 F#4:.5 E4:1 F#4:2 D4:1 F#4:.5 A4:.5 D5:1 B4:1 A4:.5 G4:.5 E4:1 D4:2'; SP2 = 'F#5:1 E5:.5 D5:.5 B4:1 D5:1 A4:.5 B4:.5 D5:1 E5:2 F#5:1 E5:.5 D5:.5 G5:1 F#5:1 E5:.5 D5:.5 E5:1 D5:3'; KO = 'D4:1.5 F4:.5 A4:1 A4:1 Bb4:1.5 A4:.5 G4:1 E4:1 F4:1 E4:.5 D4:.5 C#4:1 A3:1 D4:3'
S = 60 / 112
def gang(t, til, aks, v=38, st=18, tr=0):
    """Vandring: bass på en og tre, plukk på to og fire, åttendeler i harpa."""
    i = 0
    while t < til - S:
        b, k = C[aks[i % len(aks)]]; K = T(k); L = min(4 * S, til - t)
        for q in range(4):
            if q * S < L: n(t + q * S, S * .8, PIZZ, b if q % 2 == 0 else K[1:], v + 4 - q * 2)
        for j in range(8):
            if j * S / 2 < L and j % 2: n(t + j * S / 2, S * .6, HARPE, [K[[0, 1, 2, 1, 2, 0, 1, 2][j]] + 12], v - 12)
        if st: n(t, L * .98, SLO, k, st); n(t, L * .98, CEL, b, st + 5)
        if tr:
            for q in range(4):
                if q * S < L: F.dunk(t + q * S, .036 * tr, 92, 55, .4) if q % 2 == 0 else F.legg(t + q * S, F.slag(.1, 900, 5200, 34), .010 * tr)
        t += 4 * S; i += 1
def ligg(t, til, aks, v=22, i=SLO):
    s = (til - t) / len(aks); [(n(t + k * s, s + .3, i, C[x][1], v), n(t + k * s, s + .3, BAS, C[x][0], v + 2)) for k, x in enumerate(aks)]
def dunk(t, g=1.): F.legg(t, F.slag(.14, 140, 1500, 26), .045 * g); F.dunk(t, .12 * g, 84, 40, 1.)
def papir(t, g=.014, p=0, d_=.4): x = F.slag(d_, 1800, 7500, 5); q = np.linspace(0, 1, len(x)); F.legg(t, x * np.sin(np.pi * q) * (1 + .6 * np.sin(q * 60)), g, p)
def sus(t0, t1, lo, hi, g, bob=.35): F.sus(lo, hi, g, (0, 0), (max(.01, t0), 0), (t0 + .8, 1), (t1 - .6, .9), (t1, 0), (SL + 1, 0), bob=bob)
def sving(t, d_=1.5, g=.010): x = F.slag(d_, 300, 2600, .1); F.legg(t, x * np.sin(np.pi * np.linspace(0, 1, len(x))) ** 2, g)
def kling(t, g=.007, p=0, f=None): q = np.arange(int(.4 * SR)) / SR; f = f or r.uniform(2200, 3400); F.legg(t, (np.sin(2 * np.pi * f * q) + .5 * np.sin(2 * np.pi * f * 1.51 * q)) * np.exp(-q * 13), g, p)
def flis(t, g=.006, p=0): q = np.arange(int(.09 * SR)) / SR; F.legg(t, np.sin(2 * np.pi * r.uniform(1500, 2600) * q) * np.exp(-q * 60) + F.slag(.09, 1500, 7000, 60) * .3, g, p)
def steg(t0, t1, dt=.37, g=.011, p=0): [F.legg(t, F.slag(.07, 150, 1400, 46), g, p) for t in np.arange(t0, t1, dt)]
def ring(t, toner, v=40, s=.09, i=KLOKKE, L=1.4): [n(t + k * s, L, i, x, v) for k, x in enumerate(toner.split())]
def snu(t): [flis(t + i * .018, .005, r.uniform(-.8, .8)) for i in range(60)]
def hopp(t, v=44): n(t, .4, PIZZ, 'A3 D4', v); flis(t, .004)
# ---- søndagen i 1740: øksa, kortene, klokka
se = O(0, 'ser'); gang(.3, se - .2, ['D', 'G', 'A', 'D', 'Bm'], 40, 18); mel(.8, S, FELE, SP, 42)
for i in range(12):
    t = (i + .67) * 1.25
    if t < se - .1: F.legg(t, F.slag(.16, 200, 3600, 28), .055, -.2); F.dunk(t, .05, 120, 70, .3); [F.legg(t + .3 + k * .07, F.slag(.05, 500, 3000, 50), .014, -.2 + k * .2) for k in (0, 1)]
[F.legg(t, F.slag(.05, 1800, 7000, 55), .009, .2) for t in np.arange(O(0, 'låven'), se, .43)]; n(se - .05, 1.8, TREM, 'D4 F4 G#4', 24); [n(se + .1 + i * .12, .4, PIZZ, x, 46) for i, x in enumerate(('G#4', 'B4', 'D5', 'F5'))]
rk = O(1, 'kirkeklokka') - .3; [F.klokke(rk + i * 1.21, .04 * (.92 ** i), .4) for i in range(6)]; gang(rk + .4, e[1], ['Dm', 'Gm', 'Dm'], 36, 20); steg(O(1, 'alle'), e[1] + .6, .19, .009, -.2)
for i, w in enumerate(('kortspill', 'dans', 'handel')): t = O(1, w) - .12; n(t, .6, HORN, ('D4', 'F4', 'A4')[i], 46); F.legg(t + .3, F.slag(.22, 900, 5200, 16), .03, -.4 + i * .4); dunk(t + .34, .5)
# ---- boten og gapestokken
ligg(e[1] - .2, a[2] + .4, ['Gm'], 20); gang(a[2], O(2, 'penger') - .3, ['Dm', 'Gm'], 38, 18); [kling(O(2, 'bot') - .1 + i * .12, .016, -.1) for i in range(4)]; mel(O(2, 'penger') - .1, .3, PIZZ, 'A4:1 G#4:1 G4:1 F4:1 E4:1 D4:2', 46); le = O(2, 'lenket') - .1; F.legg(le + .3, F.slag(.3, 500, 4600, 14), .05, .3); [kling(le + .3 + x, .024, .3, f) for x, f in ((0, 700), (.06, 980), (.2, 620), (.3, 840))]; dunk(le + .3, 1.)
ligg(O(2, 'mens') - .2, a[3] - .4, ['Dm', 'Gm', 'A'], 24); mel(O(2, 'mens'), .5, CEL, 'D4:2 C4:1 Bb3:1 A3:3', 36); steg(O(2, 'mens'), a[3] + 3, .21, .010)
hv = O(3, 'hvorfor') - .6; mel(hv, S, HORN, KO, 46, opp=-12); gang(hv, O(3, 'svaret') - .8, ['Dm', 'Bb', 'A'], 38, 22, .8); sv = O(3, 'svaret') - .9; snu(sv); gang(sv + .9, a[4] - 1.2, ['D', 'G', 'A', 'D'], 40, 18); mel(sv + 1.0, S / 1.5, FELE, SP, 44); [hopp(t, 34) for t in np.arange(sv + .8, sv + 3.4, .2)]
# ---- stua i Tyskland: rolig og varmt
sving(a[4] - 1.0, 1.1, .012); ligg(a[4] - .6, O(4, 'ber', 1), ['D', 'G', 'D'], 24); mel(a[4] - .3, S * 1.3, FELE, SP, 36); steg(O(4, 'folk') - 2.8, O(4, 'folk'), .24, .009, -.5); n(O(4, 'ber', 1) - .1, 2.4, KOR, 'D3 A3 D4 F#4', 30); ligg(O(4, 'snakker') - .3, O(5, 'døpt') - .4, ['G', 'A', 'D'], 22)
dp = O(5, 'døpt') - .6; mel(dp + .1, .36, PIZZ, 'D4:1 -:1 C#4:1 -:1 C4:1 -:1 B3:2', 40); [F.legg(t, F.slag(.9, 120, 700, 3) * np.sin(np.pi * np.linspace(0, 1, int(.9 * SR))) ** 2, .014, -.4) for t in np.arange(O(5, 'sitte'), O(5, 'troen') - .8, 1.2)]; F.legg(O(5, 'kirken') + .4, F.slag(.22, 900, 5200, 16), .03, -.3)
eg = O(5, 'troen'); ring(eg, 'D5 F#5 A5 D6', 42, .13); ligg(eg - .1, e[5] + .5, ['D', 'Bm', 'G', 'A'], 28); mel(eg + .5, S, FI, SP2, 40)
v = O(6, 'vokser') - .2; gang(a[6] - .5, O(6, 'mektig') - .3, ['D', 'G', 'A', 'Bm'], 40, 20); pn = O(6, 'pietismen') - .15; ring(pn, 'A4 D5 F#5', 44, .08); [ring(v + x, f, 34, .1, HARPE, .9) for x, f in ((0, 'D5'), (.2, 'E5'), (.4, 'F#5'), (.6, 'A5'), (.85, 'B5'), (1.1, 'D6'), (1.35, 'E6'), (1.5, 'F#6'))]; mk = O(6, 'mektig') + .4; dunk(mk, 1.2); kling(mk, .02, 0, 1500); n(mk, 1.4, HORN, 'D3 A3 D4', 48); sving(e[6] - .1, 1., .012)
# ---- kongen
ko = O(7, 'konge'); gang(a[7] - .1, O(7, 'pietist') - .3, ['Dm', 'Bb', 'Gm', 'A'], 42, 24, 1); mel(a[7], S, HORN, KO, 48, opp=-12); mel(a[7], S, PI, KO, 40); kling(ko + .15, .03, 0, 1300); dunk(ko + .15, .8); [(dunk(O(7, w), .6), n(O(7, w), .5, PIZZ, x, 48)) for w, x in (('danmark', 'A3 D4'), ('norge', 'C4 F4'))]; ring(O(7, 'pietist') - .1, 'D5 F#5 A5', 40)
al = O(7, 'alene') - .3; gang(O(7, 'pietist') + .4, O(7, 'egen') - .4, ['Gm', 'Dm'], 38, 20); steg(al, al + 1.2, .11, .012, .4); sving(O(7, 'egen') - .3, 1.1, .014); papir(O(7, 'egen') - .3, .018, .4, .7); lo = O(7, 'lov'); dunk(lo, 1.4); n(lo, 1.4, HORN, 'D3 A3 D4 F4', 50)
for t in (O(8, 'søndagsloven') - .2, O(8, 'konfirmeres') - 1.1): papir(t, .03, .4, .5); dunk(t + .45, .7); n(t + .45, .6, PI, 'D3 A3 D4', 46)
gang(a[8], O(8, 'vise') - .4, ['Dm', 'Gm', 'Bb', 'A', 'Dm'], 38, 20, .6); F.klokke(O(8, 'søndagsloven') + .5, .02, .4); vi = O(8, 'vise') - .4; n(vi, a[9] - vi, KOR, 'D3 A3 D4', 24); [n(t, .3, PIZZ, x, 36) for t, x in zip(np.arange(vi, a[9] - .1, S), ('A3', 'D4', 'F4') * 5)]
kl = O(9, 'klarer') - .1; mel(kl, .2, PIZZ, 'D5:1 C5:1 Bb4:1 A4:1 G4:1 F4:1 E4:2', 46); gi = O(9, 'gifte') - .7; n(gi, 1.8, SLO, 'D3 F3 G#3 B3', 30); F.legg(gi + .4, F.slag(.22, 900, 5200, 16), .034, .3); dunk(gi + .4, 1.); mel(e[9] + .2, .5, FELE, 'D5:1 C5:1 A4:2', 34)
# ---- boka som er litt stor
bk = O(10, 'lære') + .1; gang(a[10] - .9, bk - .4, ['D', 'G'], 38, 16); x = np.arange(int(.5 * SR)) / SR; F.legg(bk - .1, np.sin(2 * np.pi * np.cumsum(np.interp(x, [0, .5], [1500, 380])) / SR) * np.sin(np.pi * x / .5), .012); dunk(bk + .42, 2.4); F.legg(bk + .42, F.slag(.6, 60, 900, 7), .07); n(bk + .42, 1.6, BAS, 'D2 D3', 60)
ta = O(10, '759') - .2; [flis(t, .009, .1) for t in np.arange(bk + .6, ta + .3, .055)]; mel(bk + .7, .13, PIZZ, 'D4:1 E4:1 F#4:1 G4:1 A4:1 B4:1 C#5:1 D5:1 E5:1 F#5:1 G5:1 A5:1', 40); ring(ta + .3, 'D5 F#5 A5 D6', 44, .06); sq = O(10, 'svar') - .35; dunk(sq + .38, 1.9); F.legg(sq + .38, F.slag(.5, 70, 1200, 8), .06); n(sq + .5, 1., PIZZ, 'D3 A3', 56); gang(ta + .8, sq - .1, ['G', 'A'], 36, 16)
pr = O(11, 'problem') - .3; gang(a[11] - .4, O(11, 'bygdene') - .5, ['Dm', 'Gm', 'A'], 38, 18); mel(pr - .4, S, HORN, 'D4:1 F4:1 E4:.5 D4:.5 C#4:2', 42, opp=-12); [n(O(11, 'lese') - .8 + i * .16, .3, PIZZ, x, 40) for i, x in enumerate(('A4', 'Bb4', 'G#4', 'C5', 'B4', 'F#4'))]; ing = O(11, 'ingen') - .3; n(ing, 1.6, CEL, 'D3 G#3', 34); [flis(t, .008) for t in np.arange(ing, a[12] - .2, .3)]
# ---- skolen
lv = O(12, 'lov') - .3; papir(lv, .035, 0, .6); dunk(lv + .55, .9); gang(lv + .5, O(12, 'rike') - 1.2, ['Dm', 'A'], 40, 20); mel(O(12, 'rike') - 1.1, S * .9, PI, 'A4:.5 B4:.5 C#5:1 D5:.5 C#5:.5 B4:1 A4:2', 46); steg(O(12, 'rike') - 1.2, O(12, 'rike') + .5, .36, .011, .4)
al = O(12, 'alle') - .35; gang(al, a[13] - .6, ['D', 'G', 'A', 'D'], 44, 26, .8); mel(al, S, FI, SP2, 46); [(papir(al + .1 + i * .14, .010, r.uniform(-.7, .7), .3), hopp(al + .3 + i * .16)) for i in range(8)]
sk = O(13, 'skolen') - .7; st = O(13, 'stua') - .35; gang(a[13] - .6, st, ['D', 'Bm', 'G', 'A'], 42, 18); mel(sk + .1, S, FELE, SP, 46); steg(sk, st, .37, .016); [F.legg(t, F.slag(.05, 400, 2400, 60), .010) for t in np.arange(sk + .1, st, .75)]; ring(sk + 1.1, 'A4 D5', 34); ring(sk + 3.2, 'B4 E5', 34); sving(st, 1.1, .012); [hopp(O(13, 'klasserom') - .3 + i * .1, 46) for i in range(5)]
sus(st + .6, O(14, 'starten'), 200, 900, .010, 4); ik = O(14, 'ikke') - .3; gang(a[14] - .2, ik, ['G', 'D'], 34, 14); mel(ik + .1, .2, PIZZ, 'F#4:1 F4:1 E4:1 Eb4:1 D4:2', 44); [mel(ik + .6 + i * .1, .08, FELE, f'{x}:1 {x}:1', 26) for i, x in enumerate(('A5', 'B5', 'F#5'))]; kr = O(14, 'kristendom') - .5; n(kr, O(14, 'starten') - kr, KOR, 'D3 A3 D4 F#4', 34)
nu = O(14, 'starten') - .3; F.legg(nu, F.slag(1.5, 900, 6000, .4) * np.sin(np.pi * np.linspace(0, 1, int(1.5 * SR))), .014); ring(nu, 'D4 F#4 A4 D5 F#5 A5 D6 F#6', 44, .16, HARPE, 1.6); gang(nu + 1.2, a[15] - 1.1, ['D', 'G', 'A', 'D'], 46, 30, 1); mel(nu + 1.2, S, FI, SP2, 50); mel(nu + 1.2, S, FELE, SP2, 42, opp=-12); snu(a[15] - 1.1)
# ---- lyset som slukkes
ligg(a[15] - .1, O(15, 'forbyr') - .6, ['D', 'Bm'], 22); mel(a[15] + .2, S, HORN, KO, 40, opp=-12); fo = O(15, 'forbyr') - .1; F.legg(fo, F.slag(.5, 1500, 7000, 9), .03); kling(fo, .026, 0, 900); dunk(fo, 1.2); ligg(fo + .2, O(15, 'presten') - .4, ['Gm', 'Dm', 'Gm'], 22); pp = O(15, 'presten') - .5; steg(pp - .3, pp + .7, .3, .013, -.5); ring(pp + .5, 'D5 A5', 34); ligg(pp + .3, a[16] - .1, ['A'], 22)
hu = O(16, 'husker') - .1; ring(hu, 'A4 D5 F#5 A5', 40, .08); ligg(hu, O(16, 'slike') - .3, ['D', 'G'], 26); mel(hu + .3, S, FELE, SP, 42); sl = O(16, 'slike') - .3; ring(sl, 'F#5 A5 D6', 42); mel(sl + .3, .2, HORN, 'A3:1 G#3:1 G3:1 F3:2', 46)
st = O(17, 'stoppe') - .45; gang(a[17] - .7, st, ['D', 'A'], 38, 16); sving(st, .4, .02); dunk(st + .4, 1.6); F.legg(st + .4, F.slag(.2, 300, 3200, 20), .05); n(st + .42, 1., HORN, 'D3 G#3', 48); ut = O(17, 'utdanning') - .6; papir(ut, .016, .4); mel(ut + .1, .22, PIZZ, 'A3:1 A3:1 Bb3:1 A3:2', 44); mo = O(17, 'motsatt') - .9; gang(mo, a[18] - 1., ['D', 'G', 'A'], 46, 26, 1.3); mel(mo, S, FELE, SP, 50); steg(mo - .4, mo + 1.2, .08, .012, -.5); [F.legg(mo + .2 + i * .22, F.slag(.16, 90, 700, 14), .03, .1) for i in range(4)]
# ---- Hauge: sporet alene på cello, og så lyset
op = O(18, 'opplever') - .4; ligg(a[18] - .7, op, ['Bm', 'G', 'D', 'A'], 22); mel(a[18] - .3, S * 1.35, CEL, SP, 48, opp=-12); [F.legg(t, F.slag(.12, 100, 900, 30), .016, .3) for t in np.arange(a[18] - .8, op - .1, .52)]; sus(a[18] - .8, op, 150, 800, .016, 3)
ring(op, 'D4 A4 D5 F#5 A5 D6 F#6', 42, .14, HARPE, 2.4); n(op + .2, a[19] - op - 1.2, KOR, 'D3 A3 D4 F#4', 38); ligg(op, O(18, 'gud') - .3, ['D', 'G'], 30); gu = O(18, 'gud') - .3; ligg(gu, a[19] - .9, ['A', 'D', 'G', 'D'], 32); mel(gu, S * 1.1, FI, SP2, 46); F.klokke(gu, .022)
sving(a[19] - 1, 1.2, .014); ar = [O(19, 'arrestert') - .25, O(19, 'flere') - .1, O(19, 'ganger') - .05]; gang(a[19] - .3, ar[0] - .1, ['D', 'G', 'Bm', 'A'], 44, 22, .9); mel(a[19], S, FELE, SP + ' ' + SP2, 46); steg(a[19] - .2, ar[0], .3, .012)
for i, t in enumerate(ar): F.legg(t, F.slag(.35, 300, 4600, 11), .055); [kling(t + x, .022, 0, f) for x, f in ((0, 640), (.05, 910))]; dunk(t, 1.2); n(t, .5, PI, ('D3 F3 A3', 'E3 G3 Bb3', 'F3 G#3 B3')[i], 52)
# ---- fengselet, og lysene utenfor
ut = O(20, 'utenfor') - .5; ligg(e[19] + .1, ut, ['Dm', 'Gm', 'Dm'], 22); mel(a[20], .7, CEL, 'D4:2 C4:1 A3:2 G3:1 A3:2 F3:1 D3:3', 40); [F.legg(O(20, 'årevis') - .7 + i * .11, F.slag(.05, 1500, 6000, 50), .010, -.5) for i in range(20)]
gang(ut, e[20] + .3, ['D', 'Bm', 'G', 'A'], 40, 28, .6); mel(ut + .2, S, FELE, SP, 40); mel(ut + .2, S, FI, SP, 36); steg(ut, e[20], .15, .008, .5); [ring(ut + .5 + i * .27, x, 30) for i, x in enumerate('D5 F#5 A5 B5 D6 A5 F#5 D6 E6 F#6'.split())]
# ---- mølla og Stortinget
gang(a[21] - .5, O(21, 'noen') - .3, ['D', 'G', 'D', 'A', 'Bm'], 44, 22, 1); mel(a[21] - .1, S, FELE, SP2, 44, opp=-12); sus(a[21] - .6, O(21, 'etter') + .3, 300, 2200, .016, 4); [F.dunk(t, .03, 90, 60, .3) for t in np.arange(a[21] - .5, O(21, 'etter'), .48)]; [papir(O(21, 'papirmøller') - .4 + i * .3, .010, .3, .25) for i in range(6)]; [kling(O(21, 'handel') + .3 + i * .12, .014, .5) for i in range(6)]
no = O(21, 'noen') - .7; steg(no, no + 1.8, .37, .013, -.3); ligg(no + .3, O(21, '1842') - .3, ['G', 'A', 'Bm'], 28); mel(no + .5, S, HORN, SP, 42, opp=-12); q = O(21, '1842') - .5; papir(q, .025, .4, .5); fj = O(21, 'fjernet') - .25; F.legg(fj, F.slag(.5, 900, 7000, 6), .06, .4); n(fj, 1.4, HORN, 'D3 A3 D4 F#4', 50); gang(fj + .1, e[21] + 1.6, ['D', 'G', 'D'], 48, 32, 1.2); mel(fj + .1, S, FI, SP2, 50); snu(e[21] + 1.6)
# ---- i dag
gang(a[22] - .6, O(22, 'halvparten') - .4, ['D', 'Bm', 'G', 'A'], 40, 18, .7); [F.klokke(a[22] - .6 + i * 2.09, .014, .4) for i in range(4)]; ha = O(22, 'halvparten') - .4; [(hopp(ha + i * .14 + .1, 48), papir(ha + i * .28, .010, 0, .25)) for i in range(5)]; gang(ha + .9, a[23] - .2, ['D', 'G', 'A', 'D'], 42, 22, .8); mel(ha + 1, S, FELE, SP, 44); [F.dunk(t, .035, 140, 80, .2) for t in np.arange(O(22, 'velger'), e[22], .52)]
bu = O(23, 'bukse') - .3; gang(a[23] - .2, bu + .5, ['G', 'D'], 40, 18, .7); ring(bu, 'A5 D6 F#6', 36, .07); st = O(23, 'stengt') - .35; [F.legg(t, F.slag(.08, 200, 1800, 40), .024, .1) for t in np.arange(bu + .8, st, .19)]; dunk(st, 1.5); F.legg(st, F.slag(.2, 300, 3600, 18), .05); mel(st + .1, .26, PIZZ, 'A3:1 G#3:1 G3:1 F#3:2', 48)
re = O(24, 'regjeringen') - 1.3; gang(a[24] - .2, O(24, 'protesterte') - .3, ['Bm', 'G', 'Em', 'A'], 40, 18, .7); steg(re, re + 1.2, .35, .012, -.4); [kling(re + 1.2 + i * .1, .012, -.2) for i in range(4)]; pt = O(24, 'protesterte') - .2; steg(O(24, 'idrettslag') - .4, pt + .4, .12, .010, .5); sus(pt, e[24], 300, 1700, .012, 7); gang(pt, O(24, 'ikke') - .2, ['D', 'G', 'A', 'D', 'Bm'], 46, 24, 1.3); mel(pt, S, FELE, SP2, 46); [hopp(O(24, w), 50) for w in ('fritid', 'arbeidstid')]; ligg(O(24, 'ikke') - .1, a[25], ['G', 'A'], 24)
rg = O(25, 'regelen'); ligg(rg - .1, O(25, 'grunnen') - .3, ['D', 'G'], 26); gr = O(25, 'grunnen') - .3; flis(gr, .02); sving(gr, .7, .014); ring(gr + .6, 'D5 F#5 A5 D6', 44); gang(gr + .7, a[26] - .8, ['D', 'A'], 42, 22, .7)
# ---- én bok, og alle bøkene
sving(a[26] - .9, 1.1, .013); ligg(a[26] - .2, a[27] - .4, ['Dm', 'Bb', 'G', 'A'], 26); mel(O(26, 'kongen'), S, HORN, 'D4:1.5 F4:.5 A4:1 A4:1 G4:1 F#4:2', 42, opp=-12); en = O(26, 'én'); papir(en, .014); kling(en + .3, .012, .1, 1500)
Z = a[27] - .3; ring(Z, 'A4 D5 F#5 A5 D6', 46, .07); m0 = a[27] + .2; gang(m0, SL - 2.4, ['D', 'G', 'A', 'D'], 48, 34, 1); mel(m0, S, FI, SP2, 54); mel(m0, S, FELE, SP2, 48, opp=-12); mel(m0, S, HORN, SP, 40, opp=-12); [(flis(t, .007, r.uniform(-.8, .8)), n(t, .8, KLOKKE, x, 28)) for t, x in zip(np.arange(Z + .4, SL - 2.6, .16), ('D5', 'A5', 'F#5', 'D6', 'B5', 'E6', 'A5', 'F#6') * 9)]; [F.legg(t, F.slag(.08, 150, 1300, 40), .010, r.uniform(-.8, .8)) for t in np.arange(Z + 1, Z + 3.4, .06)]; ring(SL - 2.4, 'D2 A2 D3 F#3 A3 D4 F#4 A4 D5', 46, .05, HARPE, 2.2); n(SL - 2.4, 2., SLO, 'D3 F#3 A3 D4', 34)
mus = F.orkester(sys.argv[2]); st, env = F.stemme(sys.argv[1], R); ut_ = np.interp(F.t, [0, .4, SL - 1.2, SL], [0, 1, 1, 0])[:, None]
for t in (se - .1, fo): mus *= np.interp(F.t, [0, t - .06, t, t + .5, t + .9, SL], [1, 1, .15, .3, 1, 1])[:, None]  # alt stivner når vi blir sett, og når lyset slukkes
F.fx *= ut_ * 1.5
F.miks(mus * ut_, st, env, sys.argv[3], [('søndag', 0, a[2]), ('gapestokk', a[2], a[4]), ('stua', a[4], a[7]), ('kongen', a[7], a[10]), ('boka', a[10], a[12]), ('skolen', a[12], a[15]), ('forbud', a[15], a[18]), ('hauge', a[18], a[21]), ('stortinget', a[21], a[22]), ('i dag', a[22], a[26]), ('bøkene', a[26], SL)])
