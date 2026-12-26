"""Partitur og effekter til Bill of Rights. python filmer/bill-of-rights/lyd.py <stemme.mp3> <orkester.sf2> <ut.wav>
Alt er nyskrevet. Cembalo og strykere, som en dans fra slutten av 1600-tallet. Kronens tema (KT) går i dur for det nye og i moll for Jakob. «Spør først» er tre toner opp (SP): spørsmålet står åpent hver gang kongen prøver alene, og får svar når parlamentet sier ja."""
import json, sys, numpy as np; from pathlib import Path
H = Path(__file__).resolve().parent; sys.path.insert(0, str(H.parent.parent / 'motor')); from lyd import *
PROG[PI] = 6; NIV[PI] = .62  # cembalo i stedet for piano
d = json.load(open(H / 'data/tidslinje.json')); R, SL = d['replikker'], d['slutt']; a = [r['start'] for r in R]; e = [r['slutt'] for r in R]; F = Film(SL, 17); n, mel, r = F.n, F.mel, F.r; o = lambda i, u: a[i] + (e[i] - a[i]) * u
KT = 'D5:1.5 E5:.5 F#5:1 A5:2 G5:.5 F#5:.5 E5:1.5 F#5:.5 G5:1 E5:3'; KT2 = 'F#5:1.5 G5:.5 A5:1 D6:2 B5:1 A5:1 G5:.5 F#5:.5 E5:1 D5:3'; MO = 'D5:1.5 E5:.5 F5:1 A5:2 G5:.5 F5:.5 E5:1.5 D5:.5 C#5:1 D5:3'; MO2 = 'A4:2 Bb4:1 A4:2 G4:1 F4:2 E4:1 D4:3'
C = {'D': ('D3', 'F#3 A3 D4'), 'G': ('G2', 'G3 B3 D4'), 'A': ('A2', 'E3 A3 C#4'), 'Bm': ('B2', 'F#3 B3 D4'), 'Em': ('E2', 'G3 B3 E4'), 'Dm': ('D3', 'F3 A3 D4'), 'Gm': ('G2', 'G3 Bb3 D4'), 'Bb': ('Bb2', 'F3 Bb3 D4'), 'F': ('F2', 'F3 A3 C4'), 'E': ('E2', 'E3 G#3 B3')}
def dans(t, til, aks, s=.36, v=40, st=20, trom=0):
    """Cembalo i tretakt: bass på eneren, brutte akkorder på resten. Strykerne holder."""
    i = 0
    while t < til - s:
        b, k = C[aks[i % len(aks)]]; K = T(k); n(t, s * 1.6, PI, b, v + 6); n(t, s * 1.2, PIZZ, b, v - 4); [n(t + s * (1 + j * .5), s * .7, PI, [K[[1, 2, 1, 0][j]]], v - 6 - (j % 2) * 5) for j in range(4)]; st and n(t, s * 3.1, SLO, k, st); st and n(t, s * 3.1, CEL, b, st + 6)
        if trom: F.dunk(t, .05 * trom, 95, 55, .5); [F.legg(t + s * x, F.slag(.09, 900, 5200, 36), .010 * trom) for x in (1, 2, 2.5)]
        t += 3 * s; i += 1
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
def spor(t, svar): n(t, .3, PI, 'A4', 50); n(t + .22, .3, PI, 'D5', 52); n(t + .44, .9, PI, 'E5', 54); n(svar, .9, SLO, 'D4 F#4 A4', 36); [n(svar + i * .05, 1.3, PI, x, 50) for i, x in enumerate(('D4', 'F#4', 'A4', 'D5'))]; n(svar, 1.6, KLOKKE, 'D6 A6', 36); dunk(svar, .5)
# ---- flåten
sus(0, a[1] - .5, 160, 900, .024); [F.maake(t, p) for t, p in ((1.2, -.4), (7.6, .4))]; ligg(.2, 4.2, ['D', 'A'], 26); mel(.6, .4, HORN, 'D4:1 A4:2 F#4:1 D4:2', 44); dans(3.6, a[1] - .8, ['D', 'G', 'A', 'D', 'Bm', 'A'], .36, 40, 22, 1); mel(3.6, .36, FELE, KT, 44); [n(o(0, .6) + i * .13, .3, PIZZ, x, 40) for i, x in enumerate('D3 E3 F#3 G3 A3 B3 C#4 D4 E4 F#4 G4 A4'.split())]; sving(e[0] - .3)
# ---- hæren som går
ligg(a[1] - .4, o(1, .4), ['Dm'], 26, HORN); [F.legg(a[1] + .2 + i * .07, F.slag(.08, 200, 1800, 40), .02) for i in range(6)]
for i in range(6): t = o(1, .42) + i * .42; n(t, .35, PIZZ, 'A3 G3 F3 E3 D3 C#3'.split()[i], 46); F.legg(t + .5, F.slag(.12, 250, 2600, 30), .03, -.6 + i * .2); steg(t + .4, t + 1.6, .16, .006, -.5)
kling(e[1] + .55, .02, .4, 1900); n(e[1] + .3, 1.4, TREM, 'D4 F4', 24); sving(a[2] - 1)
# ---- Vilhelm
sus(a[2] - 1.2, a[3] - .5, 160, 900, .018); dans(a[2] - .3, a[3] - .4, ['D', 'Bm', 'G', 'A', 'D', 'G', 'A', 'D'], .36, 38, 22); mel(o(2, .3), .36, FELE, KT2, 42); [n(t, 1.6, KLOKKE, x, 34) for t, x in ((o(2, .66), 'A5 D6'), (o(2, .86), 'F5 Bb5'))]
# ---- Jakob vil ikke tro det, og stivner
dans(a[3] - .3, o(3, .72), ['Dm', 'Gm', 'A', 'Dm'], .4, 38, 0); mel(a[3], .4, CEL, MO2, 42, opp=-12); fr = o(3, .76); n(fr, 4, TREM, 'D4 G#4 B4', 32); dunk(fr, 1.1); n(fr, 1.2, PI, 'D3 G#3 B3 F4', 54); q = np.arange(int(1.9 * SR)) / SR; F.legg(e[3] + .35, np.sign(np.sin(2 * np.pi * np.cumsum(190 + 25 * np.sin(q * 9)) / SR)) * np.sin(np.pi * q / 1.9) * .5, .009, .2)
FL = a[4] - .55; [flis(FL - .4 + i * .021, .006, r.uniform(-.8, .8)) for i in range(62)]; [n(FL - .4 + i * .09, .3, PI, x, 40) for i, x in enumerate('D6 C6 Bb5 A5 G5 F5 E5 D5 C5 Bb4 A4 G4 F4 E4 D4'.split())]
# ---- Jakob blir konge
ligg(a[4] + .9, a[5] - .5, ['Dm', 'Bb', 'A', 'Dm'], 28); mel(o(4, .5), .4, HORN, MO, 42, opp=-12); [n(o(4, .85) + i * .1, 2.4, KLOKKE, x, 34) for i, x in enumerate(('D5', 'A5', 'D6'))]; sving(a[5] - .7)
ligg(a[5], a[6] - .4, ['F', 'Bb', 'Gm', 'A', 'Dm'], 22); mel(o(5, .16), .56, FELE, 'F5:2 E5:1 D5:2 C5:1 D5:3', 30); n(o(5, .14), 3, KOR, 'D4 A4', 30); n(o(5, .68), 4.2, TREM, 'D4 F4 A4', 28); mel(o(5, .78), .4, CEL, 'D3:1 E3:1 F3:1 G#3:1 A3:3', 46); sving(a[6] - .6)
dunk(o(6, .12) + .1, 1.6); ligg(a[6], o(6, .72), ['Dm', 'Gm', 'A'], 26); k = o(6, .76); [n(k - .5 + i * .07, .2, FI, x, 40) for i, x in enumerate('A4 B4 C#5 D5 E5 F5 G5'.split())]; sving(k, 1.1, .022); dunk(k + 1.05, 1.5); papir(k + 1.05, .02, -.6, .6); steg(k + .6, e[6] + .6, .17, .009, .3); mel(k + .2, .22, FELE, 'D5:1 A4:1 F4:1 D4:2', 42); sving(e[6] - .1, 1.3)
sus(a[7] - .4, a[8] - 1, 250, 1300, .014, 4); [n(a[7] + i * .5, .4, PIZZ, x, 40) for i, x in enumerate('A3 C#4 E4 A3 C#4 G4 E4 C#4 A3'.split())]; n(a[7], 4.6, SLO, 'E3 A3', 20)
dans(a[8] - .6, a[9] - .3, ['F', 'Bb', 'F', 'C' if 'C' in C else 'Gm', 'F', 'Bb', 'A'], .38, 36, 22); mel(o(8, .5), .38, FELE, 'F5:1.5 G5:.5 A5:1 C6:2 A5:1 Bb5:1 A5:1 G5:1 F5:3', 40)
n(a[9], 1.9, TREM, 'A3 E4', 28); b = o(9, .42); [F.legg(b - .8 + i * .055, F.slag(.05, 700, 5000, 60), .006 + i * .0008) for i in range(14)]; dunk(b, 1.1); n(b, 1, SLO, 'D4 F4 A4', 40); g = o(9, .55); mel(g, .16, FI, 'A5:1 G5:1 F5:1 E5:1 D5:1 C#5:1 D5:2', 42); kling(g + .9, .02, 0, 1700); [F.legg(g + 1.4 + i * .5, np.sin(2 * np.pi * np.cumsum(560 + 160 * np.sin(np.pi * np.linspace(0, 1, int(.36 * SR)))) / SR) * np.sin(np.pi * np.linspace(0, 1, int(.36 * SR))) , .007) for i in range(3)]
rk = o(10, .1); [(n(rk + .3 + i * .42, .9, HORN, x, 44 + i * 4), dunk(rk + .3 + i * .42, .5 + i * .25)) for i, x in enumerate(('D3 A3', 'F3 C4', 'G3 D4', 'A3 E4 A4'))]; sving(o(10, .46)); penn(o(10, .52) + 1, o(10, .52) + 3.6, .011, .3); n(o(10, .52), 4, TREM, 'D4 A4', 22); plk = [n(o(10, .52) + i * .25, .3, PIZZ, x, 34) for i, x in enumerate('D4 F4 A4 F4 G4 Bb4 D5 Bb4 A4 C#5 E5 C#5'.split())]
f = e[10] - .1; [F.legg(f + i * .24, F.slag(.13, 500, 3200, 18), .012, .6 - i * .1) for i in range(11)]; ligg(f, a[11] - .7, ['D', 'G', 'A'], 32); mel(f + .1, .34, FI, KT, 46); sus(f, a[11] - .4, 160, 900, .012); n(f + 2.7, 1.6, KLOKKE, 'D6 F#6', 34)
# ---- slaget som ikke kommer, og kronen som triller
sus(a[11] - .8, o(11, .6), 200, 900, .012); [F.legg(a[11] - .4 + i * .17, F.slag(.07, 700, 4600, 45), .012) for i in range(9)]; n(a[11] - .4, 1.8, TREM, 'D4 A4', 28); n(a[11] + 1.8, .4, PIZZ, 'D4', 40); [F.legg(a[11] + 2 + i * .2, np.sin(2 * np.pi * np.cumsum(np.linspace(2600, 3300, int(.11 * SR))) / SR) * np.sin(np.pi * np.linspace(0, 1, int(.11 * SR))), .007, -.2) for i in range(3)]
l = o(11, .62); steg(l - 1.7, l + 1.8, .15, .014); mel(l - 1.7, .13, PIZZ, 'D4:1 F4:1 A4:1 D5:1 C5:1 A4:1 F4:1 D4:1 E4:1 G4:1 Bb4:1 E5:1 D5:1 C#5:1', 44)
for i in range(4): t = l + 2.5 * ((i / 3.5) ** (1 / .9)) if i else l; kling(t, .02, .6 - i * .3, 1500 + i * 90); kling(t + .03, .01, .5 - i * .3, 2300)
dunk(l + 2.5, .6); kling(l + 2.5, .018, 0, 1400); n(l + 2.5, 2.2, SLO, 'D3 A3', 24)
# ---- hvem skal ha kronen
ligg(a[12], o(12, .6), ['Dm', 'Bb', 'F', 'Gm'], 22); mel(a[12] + .4, .5, FELE, 'D5:1 F5:1 A5:2 G5:1 F5:1', 32); [n(a[12] + 1.4 + i * .11, .3, KLOKKE, x, 26) for i, x in enumerate('D6 C6 A5 G5 F5 D5'.split())]; G = o(12, .62); steg(G - .9, G, .13, .014, -.4); dunk(G + .15, 1.4); n(G + .1, .8, HORN, 'D3 A3 D4', 48); dans(G + .3, a[13] - .3, ['D', 'A'], .34, 42, 26); sving(a[13] - .6, 1)
dans(a[13] - .2, o(13, .5), ['D', 'G', 'A'], .36, 38, 22); rr = o(13, .52); papir(rr, .024, 0, 1.2); n(rr, 2.6, TREM, 'E4 A4', 26); [n(rr + i * .16, .3, PI, x, 42) for i, x in enumerate('A5 G5 F#5 E5 D5 C#5 B4 A4'.split())]
KR = o(14, .35); n(a[14], 1.2, SLO, 'A3 C#4 E4', 28); T1 = KR + 1.2; ligg(KR, a[15] - 1, ['A', 'D', 'G', 'D', 'A', 'D'], 40); mel(T1, .42, HORN, KT, 52, opp=-12); mel(T1, .42, FI, KT, 48); [(F.klokke(T1 + i * .84, .05, -.3 + (i % 2) * .6), F.dunk(T1 + i * .84, .09, 90, 60, .8)) for i in range(6)]; sus(T1, a[15] - 1.2, 700, 3500, .009, 8)
# ---- loven og de to nøklene
sving(a[15] - 1.2, 1.6); papir(a[15] - .5, .026, -.4, 1.5); dans(a[15] - .1, a[16] - .2, ['G', 'D', 'Em', 'A', 'D', 'G', 'A'], .36, 34, 20); penn(o(15, .36), o(15, .36) + 4.2, .010, -.4); dunk(o(15, .62) + .15, 1.2); n(o(15, .62) + .1, 2, KLOKKE, 'D5 A5 D6', 36)
k1, k2 = o(16, .2), o(16, .72); ligg(a[16], k2 - 1.2, ['Em', 'A'], 20); [F.legg(t, F.slag(.05, 900, 5000, 60), .016, .1) for t in np.arange(k1, k2 - 1.4, .19)]; steg(k2 - 1.2, k2 - .3, .16, .012, .5); [F.legg(k2 + x, F.slag(.08, 400, 3500, 40), .034) for x in (.55, .8)]; n(k2 + 1, 2.4, SLO, 'D3 A3 D4 F#4', 38); [n(k2 + 1 + i * .08, 1.6, HARPE, x, 44) for i, x in enumerate('D4 F#4 A4 D5 F#5 A5'.split())]; n(k2 + 1, 2.4, KOR, 'D4 A4', 32); F.legg(k2 + 1, F.slag(.9, 90, 700, 3), .014); sving(a[17] - 1)
# ---- tre prøver
for i in (17, 18): spor(o(i, .2), o(i, .8) + .05); dans(a[i], o(i, .5), ['G', 'Em'], .34, 30, 18); n(o(i, .56), .5, TREM, 'E4 A4', 28); sving(e[i] - .1, 1.3)
dunk(o(17, .56) + .45, 1.1); [kling(a[18] + .5 + i * .12, .007, -.3) for i in range(9)]; [kling(o(18, .56) + .4 + i * .06, .007, .2) for i in range(9)]
[F.legg(a[19] - .2 + i * .17, F.slag(.07, 700, 4600, 45), .012) for i in range(10)]; dans(a[19], o(19, .58), ['Em', 'A'], .34, 32, 18); [F.legg(o(19, .6) + i * .1, F.slag(.05, 300, 2600, 50), .02) for i in range(4)]; n(o(19, .62), 1.6, TREM, 'E4 A4', 24); spor(e[19] - .1, e[19] + .85); sving(a[20] - .7, 1.5)
# ---- valget
dans(a[20], o(20, .6), ['Dm', 'Gm', 'A', 'Dm'], .32, 38, 18); mel(a[20], .32, CEL, MO2, 40); kl = o(20, .62); [F.legg(kl + x, F.slag(.16, 1800, 9000, 22), .028) for x in (-.05, .12)]; [n(kl + .6 + i * .16, .5, PIZZ, x, 46) for i, x in enumerate('D4 F#4 A4 D5 F#5'.split())]; n(kl + .4, 1.8, SLO, 'D3 A3 D4 F#4', 34); sus(kl + .5, a[21] - .3, 400, 1800, .014, 6); sving(a[21] - .7)
# ---- alene på sokkelen
ligg(a[21], o(21, .72), ['Dm', 'Gm', 'Bb', 'A'], 26); [(sving(o(21, u), 1.1, .013), n(o(21, u), .8, PIZZ, x, 46)) for u, x in ((.02, 'A3 D4'), (.13, 'G3 C4'), (.24, 'F3 Bb3'))]; mel(o(21, .3), .5, CEL, MO2, 40); dunk(o(21, .48), 1.); s = o(21, .74); [F.legg(s + .6 + i * .11, F.slag(.09, 200, 3000, 35), .03) for i in range(4)]; ned = o(21, .86); F.legg(ned, F.slag(1.3, 60, 600, 1.2), .045); dunk(ned + 1.15, 2.0); n(ned + 1.2, 2.2, SLO, 'D3 F#3 A3', 30); mel(ned + 1.6, .3, PI, 'D5:1 A4:1 F#4:1 D4:2', 40); sving(a[22] - 1.3, 1.5)
# ---- ikke for alle
sus(a[22] - .3, o(22, .3), 400, 1900, .016, 6); dans(a[22] - .2, o(22, .28), ['D', 'A'], .34, 40, 24); n(o(22, .3), 1.2, SLO, 'E3 G3 Bb3', 34); ligg(o(22, .34), a[23] - .7, ['Gm', 'Dm', 'A', 'Dm'], 24); [n(o(22, .32) + i * .9 + .3, 1.2, KLOKKE, x, 28) for i, x in enumerate(('D6', 'C6', 'A5'))]; [n(o(22, .62) + .5 + i * .22, .4, PIZZ, x, 42) for i, x in enumerate(('D4', 'F4', 'A4'))]
sus(a[23] - .6, a[24] - .8, 1500, 7000, .008, 3); mel(a[23] - .4, .8, CEL, 'D4:2 C4:1 Bb3:2 A3:3', 34); pt = o(23, .22); F.legg(pt, F.slag(1., 80, 500, 1.6), .03); dunk(pt + .95, 2.2); n(pt + 1, 4, SLO, 'D3 A3', 18)
# ---- salen, havet, Stortinget
f0 = o(24, .4); ligg(a[24] - .9, f0, ['G', 'A'], 26); [n(f0 + ((j * 7) % 18) * .085, 1.2, KLOKKE, x, 26 + j // 2) for j, x in enumerate('D5 F#5 A5 D6 E5 G5 B5 D6 F#5 A5 D6 F#6 A5 D6 E6 F#6 A6 D6'.split())]; [kling(f0 + ((j * 7) % 18) * .085, .006, r.uniform(-.7, .7)) for j in range(18)]; ligg(f0, a[25] - .4, ['D', 'G'], 36); mel(f0, .3, FI, KT, 42)
sus(a[25] - .5, a[26] - .8, 160, 900, .018); dans(a[25] - .2, a[26] - .4, ['D', 'Bm', 'G', 'A', 'D', 'G', 'A', 'D'], .36, 40, 26); mel(o(25, .1), .36, FI, KT2, 44); n(o(25, .36), 1.8, KLOKKE, 'A5 D6', 36); dunk(o(25, .36) + .1, .8); papir(o(25, .62), .02, -.5, 1.1); penn(o(25, .7), o(25, .95), .01, -.5)
dans(a[26] - .2, a[27] - .5, ['G', 'A', 'D'], .36, 40, 26); mel(a[26], .36, FELE, 'B5:1 A5:1 G5:1 F#5:1 E5:1 F#5:1 D5:3', 42); [kling(a[26] + .3 + i * .2, .008, -.6 + (i % 2) * 1.2) for i in range(14)]
# ---- spør først, og hele veggen
sus(a[27] - .8, o(27, .4), 200, 900, .012); n(a[27] - .4, 2.6, TREM, 'D4 A4', 24); [F.legg(a[27] - .3 + i * .17, F.slag(.07, 700, 4600, 45), .010) for i in range(8)]; ligg(o(27, .38), e[27] - .2, ['G', 'Em', 'A'], 24); V = e[27]; spor(o(27, .66), V + .05)
Z = V + 1.0; ligg(Z, SL - 1, ['D', 'Bm', 'G', 'A', 'D'], 42); mel(Z, .46, FI, KT2, 52); mel(Z, .46, HORN, KT2, 44, opp=-12); mel(Z, .46, FELE, KT2, 38); dans(Z, SL - 2, ['D', 'Bm', 'G', 'A', 'D'], .46, 44, 0); [flis(Z + i * .03, .004, r.uniform(-.8, .8)) for i in range(100)]; [F.klokke(Z + i * 1.38, .035) for i in range(4)]; n(SL - 2.2, 2.4, HARPE, 'D3 A3 D4 F#4 A4 D5', 40)
mus = F.orkester(sys.argv[2]); st, env = F.stemme(sys.argv[1], R); ut = np.interp(F.t, [0, .4, SL - 1.4, SL], [0, 1, 1, 0])[:, None]; F.fx *= ut * 1.5
F.miks(mus * ut, st, env, sys.argv[3], [('flåten', 0, a[1]), ('hæren', a[1], a[3]), ('stivner', a[3], a[4]), ('jakob', a[4], a[7]), ('arven', a[7], a[10]), ('brevet', a[10], a[11]), ('kronen', a[11], a[14]), ('kroning', a[14], a[15]), ('loven', a[15], a[17]), ('prøvene', a[17], a[20]), ('valg', a[20], a[22]), ('ikke alle', a[22], a[24]), ('videre', a[24], a[27]), ('veggen', a[27], SL)])
