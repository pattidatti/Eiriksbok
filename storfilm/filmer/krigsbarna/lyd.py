"""Partitur og effekter til Krigsbarna. python filmer/krigsbarna/lyd.py <stemme.mp3> <orkester.sf2> <ut.wav>
Alt er nyskrevet, i a-moll, 84 slag i minuttet. Jenta har en liten vise på celeste (BARN). Skyggen av soldaten er dype strykere og to pukeslag. Når noen endelig sier unnskyld, kommer visa tilbake i A-dur.
Musikken er nesten borte når jenta må reise seg i klasserommet."""
import json, sys, numpy as np; from pathlib import Path
H = Path(__file__).resolve().parent; sys.path.insert(0, str(H.parent.parent / 'motor')); import lyd as L; from lyd import *
EKSTRA = (('klar', 71, .5, .12), ('pauke', 47, .7, .1), ('trekk', 21, .42, -.2))
for k, p, n_, a_ in EKSTRA: L.PROG[k] = p; L.NIV[k] = n_; L.PAN[k] = a_
d = json.load(open(H / 'data/tidslinje.json')); ORD = json.load(open(H / 'data/ord.json')); R, SL = d['replikker'], d['slutt']; a = [r['start'] for r in R]; e = [r['slutt'] for r in R]; F = Film(SL, 41); n, mel, r = F.n, F.mel, F.r; B = .714
def O(i, w, k=0): return a[i] + [x for x in ORD[i] if x[0].startswith(w)][k][1]
BARN = 'E5:1 A5:1 G5:.5 E5:.5 D5:1 C5:1 D5:1 E5:2'; BARN2 = 'E5:1 A5:1 B5:.5 A5:.5 G5:1 E5:1 D5:1 C5:2'; DUR = 'E5:1 A5:1 G#5:.5 E5:.5 D5:1 C#5:1 D5:1 E5:2'; DUR2 = 'E5:1 A5:1 B5:.5 A5:.5 G#5:1 E5:1 B4:1 A4:3'; SORG = 'A3:2 C4:1 B3:1 A3:2 G3:1 E3:3'
def flate(t, d_, ak, v=30, bas=None, i=SLO): n(t, d_, i, ak, v); bas and n(t, d_, BAS, bas, v + 4)
def gang(t, til, ak, slag=B, v=34, ins=HARPE):
    N = T(ak); i = 0
    while t < til - .1: n(t, slag * 1.2, ins, [N[0]] if i % 4 == 0 else [N[(i * 2) % len(N)] + (0 if i % 2 else 12)], v + (5 if i % 4 == 0 else 0)); t += slag / 2; i += 1
def runde(t, til, AK, v=30, takt=4, slag=B, ins=HARPE, sl=26):
    i = 0
    while t < til - .3: q, b = AK[i % len(AK)]; m = min(takt * slag, til - t); gang(t, t + m, q, slag, v, ins); sl and flate(t, m + .5, q, sl, b); t += m; i += 1
def skritt(t0, t1, dt, g, lo=70, hi=420, spre=.3):
    t = t0
    while t < t1: F.legg(t + r.uniform(-.02, .02), F.slag(.11, lo, hi, 38), g * r.uniform(.6, 1), r.uniform(-spre, spre)); t += dt
def papir(t, g=.02, p=0): F.legg(t, F.slag(.3, 1500, 7500, 9) * np.sin(np.pi * np.linspace(0, 1, int(.3 * SR))), g, p)
def smell(t, g=.05, p=0): F.dunk(t, g, 80, 34, 1.2); F.legg(t, F.slag(.5, 60, 1500, 9), g * .7, p)
def vind(t0, t1, g=.007, lo=250, hi=1100): F.sus(lo, hi, g, (max(0, t0 - .8), 0), (t0 + .6, 1), (t1 - .6, .9), (min(SL, t1 + .8), 0), bob=.4)
def skygge(t, d_=5, v=38): n(t, d_, BAS, 'A1 E2', v); n(t, d_, TREM, 'A2 Bb2', v - 10); n(t, .8, 'pauke', 'A1', v + 8); n(t + .8, .8, 'pauke', 'A1', v + 2)
def mumle(t0, t1, g=.010, lo=180, hi=900): F.sus(lo, hi, g, (t0 - .3, 0), (t0 + .4, 1), (t1 - .4, .9), (t1 + .4, 0), bob=5)
AM = [('A3 C4 E4 A4', 'A2'), ('F3 A3 C4 F4', 'F2'), ('C3 G3 C4 E4', 'C2'), ('G3 B3 D4 G4', 'G2')]; DU = [('A3 C#4 E4 A4', 'A2'), ('F#3 A3 C#4 F#4', 'F#2'), ('D3 A3 D4 F#4', 'D2'), ('E3 B3 E4 G#4', 'E2')]; MO = [('A3 C4 E4 A4', 'A2'), ('D3 A3 D4 F4', 'D2'), ('A3 C4 E4 A4', 'A2'), ('E3 B3 E4 G4', 'E2')]
# ---- fødselen og rommet
vind(0, a[1] - .4, .010); n(.3, 6, KOR, 'A3 E4', 28); n(.3, 6, BAS, 'A2', 28); skritt(.5, 6.6, .52, .010, 300, 1800); mel(O(0, 'født') - .3, B, KLOKKE, BARN, 46); runde(O(0, 'født') - .3, a[2] + 1, AM, 32); mel(a[1] + 1.2, B, KLOKKE, BARN2, 38); skritt(O(1, 'faren'), O(1, 'hjem') + .5, .5, .006, 300, 1800)
s = O(2, 'ikke') - .2; skritt(a[2] - 2.6, a[2] - .4, .2, .012); skritt(s, O(2, 'gjøre') + .9, .19, .015); F.legg(O(2, 'hva') - .3, F.slag(.4, 60, 1100, 12), .045, .5); flate(s, 3.6, 'D3 F3 A3', 28, 'D2'); skygge(O(2, 'hva') + .3, a[3] - O(2, 'hva') + .4)
# ---- kartet og soldatene
runde(a[3] + .3, e[3] + .3, AM, 34); mel(a[3] + .5, B, KLOKKE, BARN, 44); mel(a[3] + .5 + 8 * B, B, KLOKKE, 'E5:1 A5:1 B5:1 A5:2', 40); [F.klokke(O(3, 'tusenvis') - .2 + i * .07, .004 * r.uniform(.4, 1), r.uniform(-.6, .6)) for i in range(22)]
[F.legg(e[3] + .9 + i * .46, F.slag(.06, 900, 4000, 60), .020) for i in range(6)]; n(e[3] + .6, 4, TREM, 'A2 E3', 30); n(e[3] + .6, 4, BAS, 'A1', 34)
F.sus(70, 420, .030, (O(4, 'tyskland') - .6, 0), (O(4, 'tyskland') + .6, 1), (e[4] - 1, .8), (a[5] + .6, 0), bob=7); [n(t, .3, 'pauke', 'A1' if i % 2 == 0 else 'E2', 40) for i, t in enumerate(np.arange(a[4], a[5], B / 1))]; flate(a[4], e[4] - a[4], 'A2 E3 A3', 34, 'A1'); n(O(4, 'flere'), 3.2, HORN, 'A2 E3', 40)
x0 = O(5, 'folk') - .6; skritt(a[5] - .3, x0, .13, .020, 70, 500, .7); skritt(x0, e[5], .13, .008, 70, 500, .7); flate(a[5], x0 - a[5], 'A2 E3 A3', 30, 'A1'); runde(x0, a[7] - .6, DU, 34); mel(O(5, 'kjær') - .5, B, FELE, 'E4:1 A4:1 G#4:.5 E4:.5 D4:1 C#4:1 D4:1 E4:2', 40); mel(a[6] + .4, B, KLOKKE, DUR, 42); [F.klokke(a[6] + i * .16, .005 * r.uniform(.4, 1), r.uniform(-.6, .6)) for i in range(16)]
# ---- vekta og hjemmene
n(a[7] - .3, 5, TREM, 'A2 Bb2', 32); n(a[7] - .3, 5, BAS, 'A1', 38); n(a[7] - .3, 4.8, HORN, 'A2 E3', 34); fe = O(7, 'helt') - .1; smell(fe + .1, .030); F.legg(O(7, 'de') - .1, F.slag(.7, 200, 1500, 5), .020); mel(fe + .3, B, 'klar', 'E4:1 F4:1 E4:1 D4:2 E4:2', 36); flate(fe, a[8] - fe, 'F2 C3 A3', 26, 'F1')
runde(a[8], O(8, 'men') - .2, MO, 32); mel(a[8] + .3, B, 'klar', 'A4:1 C5:1 B4:1 A4:1 G4:2 E4:2', 34); skritt(a[8] - .5, e[8] - 1, .3, .008); runde(O(8, 'men') - .2, a[9] - .7, DU, 36); mel(O(8, 'men'), B, KLOKKE, 'E5:1 A5:1 G#5:.5 E5:.5 C#5:2', 44)
# ---- freden
m = O(9, 'men') + .3; mumle(a[9] - .6, m + .3, .016, 300, 1800); t = a[9] - .5; i = 0
while t < m - .2: n(t, .4, 'trekk', ('A3 C#4 E4', 'D3 F#3 A3', 'E3 G#3 B3', 'A3 C#4 E4')[(i // 4) % 4], 42 if i % 2 == 0 else 32); t += .357; i += 1
mel(a[9] - .3, .357, 'trekk', 'A4:1 C#5:1 E5:2 D5:1 C#5:1 B4:2 C#5:1 D5:1 E5:1 C#5:1 A4:3', 46); [F.klokke(a[9] + i * .7, .010, r.uniform(-.4, .4)) for i in range(7)]; skygge(m, a[10] - m + .5, 34); mel(m + .4, B, KLOKKE, 'E5:1 F5:1 E5:2', 30)
flate(a[10], 4.5, 'A2 E3 Bb3', 28, 'A1'); [F.legg(O(10, 'håret') - .5 + i * .42, F.slag(.09, 2500, 9000, 40), .022, .1) for i in range(8)]; [F.legg(O(10, 'håret') - .44 + i * .42, F.slag(.05, 3000, 9000, 60), .016, .1) for i in range(8)]; st = O(10, 'stengt'); F.sus(60, 500, .035, (st - .8, 0), (st - .4, 1), (st + .1, .8), (st + .25, 0), bob=6); smell(st + .2, .075, .2); F.klokke(st + .5, .010, .3); flate(st, 5.4, 'D3 F3 A3', 26, 'D2'); mel(st + .6, .85, CEL, SORG, 40); papir(O(10, 'forbudt') - .9, .04)
# ---- talerne og fireåringen
flate(a[11] - .4, 6, 'A2 E3 C4', 28, 'A1'); mumle(O(11, 'leger') - .3, O(11, 'født'), .010); [papir(O(11, 'født') + .25 + i * .34, .035, .2) for i in range(3)]; [n(O(11, 'født') + .4 + i * .34, .5, 'pauke', 'A1', 42) for i in range(3)]; de = O(12, 'de', 1); skygge(a[12] - .3, de - a[12] + .8, 44); F.sus(50, 300, .022, (a[12], 0), (de - .6, 1), (de + .7, 0)); runde(de + .5, a[13] - .9, DU, 36); mel(de + .9, B, KLOKKE, DUR, 48); [F.legg(x, F.slag(.08, 400, 2600, 45), .030) for x in (de + .7, de + 1.3, de + 1.9, de + 2.6, e[12] + .5, e[12] + 1.2)]; [F.legg(e[12] + 2.3 + i * .09, F.slag(.09, 300, 2600, 40), .032 * r.uniform(.5, 1), .15) for i in range(6)]
# ---- rådet
runde(a[13] - .4, a[14] - .3, MO, 32); mel(a[13], B, 'klar', 'E4:1 A4:1 G4:1 E4:1 F4:2 E4:2', 34); F.sus(120, 900, .006, (O(13, 'skal', 1), 0), (O(13, 'tyskland'), 1), (a[14] + .3, 0)); smell(a[14] + .1, .026); runde(a[14], a[15] - .2, DU, 36); mel(O(14, 'fortell'), B, FELE, DUR, 38, opp=-12); F.legg(O(14, 'fortell'), F.slag(.8, 700, 5000, 4), .018); smell(O(14, 'lag') + .65, .040)
flate(a[15] - .2, 3, 'D3 F3 A3', 28, 'D2'); skritt(a[15] - .2, a[15] + 1.4, .3, .010); F.sus(90, 900, .020, (O(15, 'delene') - .2, 0), (O(15, 'delene'), 1), (O(15, 'delene') + .24, 0)); smell(O(15, 'delene') + .25, .075, .3); f = O(15, 'fire') - .2; [papir(f + i * .4, .030, -.2) for i in range(4)]; gang(f, a[16] - .4, 'A3 C4 E4 A4', B, 28, PIZZ); flate(f, a[16] - f, 'A2 E3 C4', 24, 'A1'); smell(O(15, 'nødvendig') - .05, .055)
runde(a[16] - .2, O(16, 'men') - .1, AM, 30); mel(a[16] + .3, B, KLOKKE, BARN, 38); q = O(16, 'men'); skygge(q, a[17] - q - .4, 36); mumle(O(16, 'ryktene') - .8, a[17] - .4, .013, 500, 3200); [F.legg(O(16, 'ryktene') - .8 + i * .33, F.slag(.16, 2200, 7000, 20), .012, -.7 + i * .16) for i in range(10)]
# ---- klasserommet: nesten uten musikk
n(a[17], 3.4, FI, 'A4', 22); F.legg(O(17, 'reise'), F.slag(.5, 180, 1200, 8), .030, .1); skritt(O(17, 'hele'), O(17, 'hele') + 1, .11, .009, 200, 1500); n(O(17, 'tysk') - .3, 5.6, BAS, 'A1', 40); n(O(17, 'tysk') - .3, 5.6, TREM, 'A2 Bb2', 26); mel(e[17] + .4, .95, KLOKKE, 'E5:1 D5:1 C5:2', 34); mumle(O(18, 'det'), O(18, 'noen') - .2, .010, 500, 3000)
flate(O(18, 'noen') - .3, 6.4, 'F2 C3 A3', 28, 'F1'); mel(O(18, 'noen'), B, CEL, SORG, 40); vind(O(18, 'noen'), e[18] + .6, .006); skritt(O(18, 'der') - .5, e[18] + 1.4, .62, .022, 60, 400); [F.legg(O(18, 'der') + .25 + i * .4, F.slag(.05, 1200, 5000, 60), .030, -.5 + i * .33) for i in range(4)]
gang(a[19] - .3, O(19, 'hemmelig'), 'A3 C4 E4 A4', B, 30); mel(a[19], B, KLOKKE, BARN2, 34); flate(a[19] - .3, 5.4, 'D3 F3 A3', 24, 'D2'); F.legg(O(19, 'hemmelig') + 1.0, F.slag(.3, 90, 1500, 16), .045); F.klokke(O(19, 'hemmelig') + 1.3, .010)
flate(a[20] - .3, 3.6, 'F3 A3 C4', 28, 'F2'); n(a[20] - .3, 4, KOR, 'F3 C4', 32); [F.klokke(O(20, 'døde') + x, .012, p) for x, p in ((-.1, -.4), (.25, .1), (.6, .5))]; runde(O(20, 'men') - .1, a[21] - .8, DU, 38); mel(O(20, 'men') + .2, B, FELE, DUR, 42, opp=-12); [F.legg(O(20, 'hus') - .3 + i * .1, F.slag(.12, 90, 900, 25), .016, -.6 + i * .2) for i in range(7)]
# ---- jenta fra Ballangen
vind(a[21], a[22] - .4, .009); mel(a[21] - .1, B, KLOKKE, BARN, 46); runde(a[21] - .1, O(21, 'mormoren'), AM[:2], 28); runde(O(21, 'mormoren') - .3, a[22] - .4, MO, 34); mel(O(21, 'mormoren'), B, FI, 'A3:1 C4:1 E4:1 D4:1 C4:2 D4:1 E4:3', 38); skritt(O(21, 'mormoren') - .3, e[21], .46, .013, 300, 1900)
mel(a[22] - .1, B, KLOKKE, DUR, 44); flate(a[22] - .1, 3.2, 'A3 C#4 E4', 28, 'A2'); t = O(22, 'abba') - .5; [F.klokke(t + i * .13, .012, -.4 + i * .27) for i in range(4)]; i = 0
while t < a[23] - .2: n(t, .3, 'pauke', 'A1' if i % 4 == 0 else 'E2', 46 if i % 2 == 0 else 30); n(t, .34, PI, ('A3 C#4 E4', 'D3 F#3 A3', 'E3 G#3 B3', 'A3 C#4 E4')[(i // 4) % 4], 44 if i % 2 == 0 else 34); n(t, .3, BAS, ('A1', 'D2', 'E2', 'A1')[(i // 4) % 4], 42); i % 2 and F.legg(t, F.slag(.09, 1500, 7000, 40), .020); t += .302; i += 1
mel(O(22, 'abba') - .5, .604, FELE, 'E5:1 A5:1 G#5:.5 E5:.5 D5:1 C#5:1 D5:1 E5:3', 44); F.sus(400, 2600, .014, (O(22, 'abba') - .4, 0), (O(22, 'verden'), 1), (a[23] + .5, 0), bob=6)
f = O(23, 'først'); skygge(a[23], f - a[23] + .5, 30); mel(a[23] + .2, B, FI, 'A3:1 C4:1 B3:2', 34); skritt(f, e[23] - .3, .5, .012); runde(f + .2, a[24] - 1, DU, 36); mel(f + .6, B, FI, 'E4:1 A4:1 G#4:.5 E4:.5 D4:1 C#4:1 D4:1 E4:2 F#4:1 E4:1 D4:1 C#4:3', 44)
# ---- unnskyldningen
runde(a[24] - .4, a[25] - .3, AM, 36); mel(a[24], B, 'klar', 'E4:1 A4:1 G4:1 E4:1 A4:1 B4:1 C5:2', 40); mumle(O(24, 'flere') - .2, e[24] + .6, .012); skritt(a[24] - .6, a[24] + 2.2, .15, .008, spre=.7)
[F.dunk(a[25] + i * .83 + r.uniform(0, .3), .014, 90, 45, .8) for i in range(9)]; flate(a[25] - .2, O(25, 'ber') - a[25], 'A2 E3 A3', 26, 'A1'); n(a[25] - .2, 4.5, TREM, 'E3 A3', 24); u = O(25, 'unn') - .2; flate(O(25, 'ber') - .2, u - O(25, 'ber') + .3, 'D3 F3 A3', 28, 'D2'); runde(u, a[26] - .5, DU, 40); n(u, 5, KOR, 'A3 C#4 E4', 38); mel(u + .1, B, KLOKKE, DUR, 52)
runde(a[26] - .2, O(26, 'sent') - .8, MO, 34, ins=PIZZ); [F.legg(a[26] + i * .5, F.slag(.05, 1200, 4500, 60), .013, -.6) for i in range(12)]; skritt(a[26], O(26, 'sent') - .4, .26, .009); smell(O(26, 'sent') + .1, .070, .1); flate(O(26, 'sent') - .1, 2, 'A2 E3 Bb3', 28, 'A1')
flate(a[27] - .1, O(27, 'unn') - a[27] - .3, 'D3 F3 A3', 26, 'D2'); mel(a[27] + .3, B, CEL, SORG, 34); un = O(27, 'unn') - .5; F.klokke(un - .2, .014, -.2); F.sus(60, 600, .026, (un, 0), (un + .3, 1), (un + 1.3, .7), (un + 1.7, 0), bob=5); runde(un, a[28] - .8, DU, 40); n(un + .3, 6, KOR, 'A3 E4', 36); mel(un + .6, B, FELE, DUR, 42, opp=-12); skritt(un + .8, un + 4.4, .3, .009); papir(O(27, 'ingen') - .4, .035)
flate(a[28] - .2, 2.6, 'A2 E3 C4', 28, 'A1'); mel(a[28], B, KLOKKE, 'E5:1 A5:1 G5:.5 E5:.5 D5:1', 44); l = O(28, 'likevel') - .3; [n(l + i * .62, .8, 'pauke', 'A1', 36 + i) for i in range(5)]; [n(l + i * .62, 1.2, HARPE, x, 40) for i, x in enumerate(('A3', 'C4', 'D4', 'E4', 'G4', 'A4'))]; flate(l, 3, 'F2 C3 A3', 28, 'F1'); h = O(28, 'høyt'); runde(h, a[29] - .4, DU, 38); mel(h + .1, B, KLOKKE, DUR, 48); n(h, 4.5, KOR, 'A3 C#4 E4', 34)
flate(a[29] - .2, O(29, 'far') - a[29], 'A2 E3 C4', 28, 'A1'); vind(a[29], O(29, 'hva'), .007); mel(a[29] + .2, B, 'klar', 'E4:1 A4:1 G4:1 E4:2', 34); skygge(O(29, 'far') - .2, O(29, 'hva') - O(29, 'far') + .8, 34); z = O(29, 'hva'); mel(z - .1, .85, KLOKKE, 'E5:1 A5:1 G#5:.5 E5:.5 D5:1 C#5:1 B4:1 A4:4', 50); flate(z, SL - z - .8, 'A3 C#4 E4', 30, 'A2'); gang(z, SL - 2.6, 'A3 C#4 E4 A4', .85, 30)
X = [x[0] for x in EKSTRA]; sp = sum(F.spill(x, sys.argv[2]) for x in X); L.PROG = {k: v for k, v in L.PROG.items() if k not in X}; sp = filt(sp, 40, 5200, 1); mus = F.orkester(sys.argv[2]) + sp * .75 + romklang(sp, 3.2, 4400) * .45
st, env = F.stemme(sys.argv[1], R); ut = np.interp(F.t, [0, .5, SL - 1.8, SL], [0, 1, 1, 0])[:, None]; F.fx *= ut * 1.6
F.miks(mus * ut, st, env, sys.argv[3], [('fødsel', 0, a[3]), ('kart', a[3], a[5]), ('nord', a[5], a[7]), ('vekt', a[7], a[9]), ('fred', a[9], a[11]), ('taler', a[11], a[13]), ('råd', a[13], a[17]), ('skole', a[17], a[19]), ('liv', a[19], a[21]), ('abba', a[21], a[24]), ('unnskyld', a[24], a[28]), ('slutt', a[28], SL)])
