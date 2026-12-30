"""Musikk og effekter til De nasjonale minoritetene. 72 slag i minuttet, d-moll og F-dur.
REISE er melodien til dem som har sitt eget: åpen, i tretakt, på fele. MAL er statens: fire like toner på pizzicato, som en saks. Når noen blir gjort like, mister REISE toner til bare MAL er igjen.
Musikken er borte mens hullene kommer. Til slutt spilles REISE hel, i dur, av flere instrumenter som ikke spiller det samme. Nyskrevet, og etterligner ikke musikken til noen av gruppene."""
import json, sys, numpy as np; from pathlib import Path
H = Path(__file__).resolve().parent; sys.path.insert(0, str(H.parent.parent / 'motor')); from lyd import *
d = json.load(open(H / 'data/tidslinje.json')); W = json.load(open(H / 'data/ord.json')); R, SL = d['replikker'], d['slutt']; F = Film(SL, 31); n, mel, r = F.n, F.mel, F.r; B = 60 / 72
S = [x['start'] for x in R]; E = [x['slutt'] for x in R]
def O(i, w, k=0): return S[i] + [s for o, s in W[i] if o == w][k]
AK = {'d': ('D4 F4 A4', 'D3 A3', 'D2'), 'B': ('D4 F4 Bb4', 'Bb2 F3', 'Bb1'), 'F': ('C4 F4 A4', 'F2 C3', 'F2'), 'C': ('C4 E4 G4', 'C3 G3', 'C2'), 'g': ('D4 G4 Bb4', 'G2 D3', 'G2'), 'A': ('C#4 E4 A4', 'A2 E3', 'A1')}
REISE = 'D4:1 F4:.5 A4:1 G4:.5 F4:1 E4:.5 F4:1.5 A4:1 C5:.5 Bb4:1 A4:.5 G4:1 F4:.5 G4:1.5'
REISE2 = 'A4:1 Bb4:.5 C5:1 A4:.5 G4:1 F4:.5 E4:1.5 D4:1 E4:.5 F4:1 E4:.5 D4:3'
DUR = 'C4:1 F4:.5 A4:1 G4:.5 F4:1 G4:.5 A4:1.5 C5:1 D5:.5 C5:1 A4:.5 G4:1 A4:.5 F4:3'
def flate(t, d_, ak, v=28, bass=1): x = AK[ak]; n(t, d_, SLO, x[0], v); (n(t, d_, CEL, x[1], v), n(t, d_, BAS, x[2], v)) if bass else None
def gang(t, til, aks, v=36, ins=HARPE):
    """Rolig brutt akkord i tretakt"""
    aks = aks.split(); k = 0
    while t < til - .2:
        x = AK[aks[(k // 6) % len(aks)]]; T_ = x[1].split() + x[0].split(); n(t, B * .9, ins, T_[[0, 2, 3, 4, 3, 2][k % 6]], v - 4 * (k % 3 > 0))
        if k % 6 == 0: n(t, B * 3.1, SLO, x[0], 24); n(t, B * 3, CEL, x[1], 24)
        t += B / 2; k += 1
def mal(t, til, tone='D3', v=36, dt=B / 2):
    """Statens fire like slag"""
    while t < til: n(t, .16, PIZZ, tone, v); t += dt
def papir(t, g=.02, p=0): F.legg(t, F.slag(.24, 1800, 9000, 15), g, p)
def riv(t, d_=1.2, g=.03, p=0): q = int(d_ * SR); x = filt(r.standard_normal(q), 900, 7000); u = np.linspace(0, 1, q); F.legg(t, x / x.std() * np.sin(np.pi * u) ** .6 * (.45 + .55 * (filt(r.standard_normal(q), None, 45) > 0)), g, p)
def svisj(t, d_=1., g=.016, lo=300, hi=3000, p=0): x = F.slag(d_, lo, hi, .1); F.legg(t, x * np.sin(np.pi * np.linspace(0, 1, len(x))) ** 2, g, p)
def bank(t, g=1.): F.legg(t, F.slag(.15, 150, 1900, 28), .05 * g); F.dunk(t, .09 * g, 105, 52, .6)
def klipp(t, g=.022, p=0): [F.legg(t + k, F.slag(.05, 2500, 9500, 70), g, p) for k in (0, .09)]
def lapp(t, p=0): papir(t, .016, p); F.legg(t + .1, F.slag(.06, 300, 1800, 50), .02, p)
def stempel(t): bank(t, 1.5); papir(t + .02, .02)
def hov(a, b, g=.02): [F.legg(t + k, F.slag(.05, 350, 1500, 60), g, -.3) for t in np.arange(a, b, .62) for k in (0, .14)]
def steg(a, b, g=.012): [F.legg(t, F.slag(.09, 300, 2200, 38), g * r.uniform(.7, 1.1), r.uniform(-.3, .3)) for t in np.arange(a, b, .42)]
def spill_(t, linje, v=46): mel(t, B * .5, FELE, linje, v)
v = lambda *p: [(0, 0), *p, (SL, 0)]
# 0-3 kontoret: en klokke som tikker, og et ark som skyves fram
[F.legg(t, F.slag(.03, 1800, 5200, 120), .012 * (1 if i % 2 else .7), .3) for i, t in enumerate(np.arange(.6, S[3] + 1.2, 1.))]
flate(.3, 6, 'd', 24); mel(1.2, B * 1.4, FELE, 'D4:1 F4:.5 A4:1.5 G4:.5 F4:1 E4:2', 38); lapp(O(0, 'svanviken') - .2, .4); k = O(0, 'kontrakt') - .6; papir(k, .03); papir(k + .5, .02); mal(k + .4, S[1] + 5.2, 'D3', 34); m = O(1, 'miste'); [klipp(m - .3 + i * .36, .02, -.3 + .2 * i) for i in range(5)]; n(m - .3, 3.4, TREM, 'D3 A3', 28); flate(O(1, 'hva') - .2, 2.6, 'A', 26)
re = O(2, 'reist') - .9; flate(S[2], re - S[2] + .4, 'B', 24); svisj(re, 1.3); riv(re, .9, .016); gang(re + .5, S[3] + 1.3, 'F C d B', 36); mel(re + .8, B, FELE, REISE, 48); hov(re + .7, S[3] + 1.7); lapp(O(2, 'varer') - .1, .5); lapp(O(2, 'varer') + .15, .6); lapp(O(2, 'håndverk') - .2, .6)
st = O(3, 'slutte') - .2; flate(st, 3.6, 'g', 28); mel(st + .2, B * 1.4, CEL, 'F3:1 E3:1 D3:2', 38); riv(st + 1.6, 1.1, .016); mal(O(3, 'under') - .3, S[4] - 1, 'D3', 36); [lapp(O(3, w) - .1, -.5) for w in ('hus', 'arbeid', 'mat')]; [F.legg(O(3, 'under', 1) - .4 + i * .17, F.slag(.12, 2200, 7000, 22), .014) for i in range(7)]; svisj(S[4] - 2.8, 2.4, .02); flate(E[3], 3.4, 'A', 26)
# 4-6 kartet
gang(S[4], O(4, 'mange') - .1, 'd B F C', 34); mel(S[4] + .3, B, FELE, REISE, 42); hov(S[4], O(4, 'ett') - .4, .012); svisj(O(4, 'land') - .3, .6); mel(O(4, 'land') - .2, B, HORN, 'F3:.5 A3:.5 C4:1.5', 40)
e = O(4, 'ett') - .3; [klipp(e + i * .34, .024, -.5 + .25 * i) for i in range(5)]; mal(e, S[5] - .1, 'D3', 40, B / 2); [lapp(O(4, 'språk') - .4 + i * .07, -.4 + .2 * i) for i in range(5)]
papir(S[5] - .1, .03); [F.legg(S[5] + .1 + i * .06, F.slag(.1, 600, 3000, 30), .014) for i in range(5)]; gang(S[5] + .3, O(6, 'noen') - .3, 'F C B F g C', 34); lapp(O(5, 'samene') - .2); [lapp(O(5, 'fem') - .1 + i * .13, -.4 + .2 * i) for i in range(5)]; mel(O(5, 'nasjonale') - .2, B, FELE, DUR, 42)
[(n(O(6, w), 1.4, HARPE, x, 42), lapp(O(6, w) - .15, p)) for w, x, p in (('kvener', 'F4', -.3), ('skogfinner', 'A4', -.1), ('romanifolk', 'C5', .1), ('rom', 'D5', .3), ('jøder', 'F5', .5))]
b = O(6, 'bli') - .5; papir(b, .03); mal(b, O(6, 'slippe') - .4, 'D3', 40); flate(b, 2.8, 'd', 28); sl = O(6, 'slippe') - .6; bank(sl + .2, 1.7); flate(sl, 3, 'A', 28); svisj(S[7] - 2.6, 2.6, .022, 200, 2200)
# 7 Finnskogen
gang(S[7] - .4, S[8] - .6, 'd C B F', 34); mel(S[7] + .1, B, FELE, REISE, 44); F.sus(400, 2400, .006, *v((S[7] - 1, 0), (S[7], 1), (E[7], 1), (S[8] + .6, 0)), bob=.5); [bank(O(7, 'hogg') - .4 + i * .42, .8) for i in range(3)]; [(F.legg(O(7, 'hogg') + .1 + i * .32, F.slag(.5, 300, 2400, 7), .022)) for i in range(3)]
br = O(7, 'brente') - .3; F.sus(200, 3500, .012, *v((br, 0), (br + .6, 1), (O(7, 'rug'), .5), (S[8], 0)), bob=8); [F.legg(r.uniform(br, br + 2.4), F.slag(.03, 1500, 7000, 110), .02 * r.uniform(.4, 1), r.uniform(-.4, .4)) for _ in range(34)]; [n(O(7, 'rug') + i * .16, .8, HARPE, x, 36) for i, x in enumerate('D4 F4 A4 C5 D5'.split())]
# 8-9 Varanger
F.sus(220, 1100, .012, *v((S[8] - .5, 0), (S[8] + .5, 1), (E[9], .7), (S[10], 0)), bob=.3); F.maake(S[8] + .2, -.4); F.maake(S[8] + 3.3, .5); svisj(E[7] - .1, 1.6); gang(S[8] + .2, S[9] - .1, 'F C d B', 34); mel(S[8] + .3, B, FELE, DUR, 44); [lapp(O(8, 'fjerde') - .3 + i * .16, -.2 + .2 * i) for i in range(4)]; lapp(O(8, 'snakket') + .1, -.3)
flate(S[9], 3.2, 'g', 28); riv(O(9, 'grensa') - .4, .8, .016, .4); bank(O(9, 'grensa'), .8); lapp(O(9, 'finland') - .2, .5); svisj(O(9, 'russland') - .3, .8, .016); mel(O(9, 'russland'), B, HORN, 'D3:1 A3:1 F3:1.5', 38); rd = O(9, 'redd') - .6; mal(rd, S[10] - .2, 'D3', 36); n(rd, 2.8, TREM, 'D3 G#3', 26)
# 10-11 jorda og skolen
svisj(E[9] - .1, 1.6); flate(S[10], 3.4, 'd', 26); bank(O(10, 'derfor') + .1, 1); stempel(O(10, 'norsk') - .5); mal(O(10, 'norsk') - .4, S[11], 'D3', 38); mel(O(10, 'kjøpe') - .3, B * 1.3, CEL, 'A3:1 G3:1 F3:1 E3:2', 40)
flate(S[11], 3.6, 'B', 26); bank(O(11, '1936') - .2, .8); [F.legg(O(11, 'forbudt') - .6 + i * .11, F.slag(.09, 900, 4500, 26), .016, .1) for i in range(8)]; [F.legg(O(11, 'forbudt') + .3 + i * .12, F.slag(.05, 2500, 8000, 60), .012, .1) for i in range(5)]; sk = O(11, 'skjulte') - .5; papir(sk, .024); papir(sk + .4, .02); mel(sk, B * 1.2, FELE, 'D4:1 F4:.5 A4:1.5', 36); do = O(11, 'døde') - .5; [n(do + i * .3, 1.6, HARPE, x, 38 - 3 * i) for i, x in enumerate('A4 G4 F4 E4 D4'.split())]; flate(do, 4.4, 'd', 24); n(do + 1.9, 2.4, CEL, 'D3', 30)
# 12-13 Grunnloven
svisj(S[12] - 2.1, 1.8, .018); riv(S[12] - 2, 1.2, .012); steg(S[12] - .4, S[12] + 1.9); flate(S[12] - .3, 4.8, 'd', 26); papir(O(12, 'grunnloven') - .3); stempel(O(12, 'ikke', 1) - .1); flate(O(12, 'ikke', 1) - .2, 3.6, 'A', 28); mel(O(12, 'ikke', 1), B * 1.3, CEL, 'A3:1 F3:1 E3:2', 40)
gang(S[13], O(13, 'døde') - .5, 'g C F d', 34); steg(S[13] - .3, S[13] + 1.4); mel(S[13] + .3, B, HORN, 'D4:1 F4:.5 A4:1 G4:.5 F4:1 G4:2', 42); [F.legg(O(13, 'kjempet') - .2 + i * .24, F.slag(.13, 2200, 7000, 22), .013, .3) for i in range(9)]; dd = O(13, 'døde') - .3; flate(dd, 2.8, 'd', 24, 0); n(dd, 2.4, HARPE, 'D4', 34); [F.legg(O(13, 'seks') - .1 + i * .25, F.slag(.05, 1200, 6000, 50), .016, .4) for i in range(6)]; fj = O(13, 'fjernet') - 1; riv(fj, 1.5, .05); flate(fj + .5, 3.4, 'F', 32); mel(fj + .6, B * .8, FELE, 'C4:1 F4:.5 A4:1 C5:2', 48); steg(fj + .8, fj + 2.4)
# 14-15 grensa
svisj(S[14] - 1.9, 1.7); gang(S[14] - .3, O(14, '1927') - .5, 'F C', 34); mel(S[14] - .2, B, FELE, REISE, 42); lo = O(14, '1927') - .5; svisj(lo, .6); bank(lo + .4, 1.2); mal(lo + .5, S[15] - .2, 'D3', 36); flate(lo + .3, 3.8, 'g', 26); stempel(O(14, 'ikke') - .2)
nr = O(15, '68') - 1; gang(nr, O(15, 'nei') - .5, 'F C B C', 36); mel(nr + .2, B, FELE, DUR, 46); mel(nr + .2, B, HORN, 'F3:1.5 E3:1.5 D3:1.5 E3:3', 34); [steg(nr + i * .13, O(15, 'nei') - .4, .007) for i in range(4)]; ne = O(15, 'nei') - .3; stempel(ne); flate(ne, 6.4, 'd', 28); so = O(15, 'stoppet') - .3; svisj(so - .2, .5); bank(so + .3, 1.9); mel(so + .4, B * 1.5, CEL, 'A3:1 G3:1 F3:1 E3:1 D3:3', 40)
# 16-17 hullene: ett dypt slag, og nesten ingenting
F.dunk(S[16] - 1.4, .12, 66, 34, 2.6); svisj(S[16] - 2.1, 2, .018, 150, 900); n(S[16] - .6, 6.8, BAS, 'D2', 26); n(S[16] - .6, 6.6, CEL, 'D3', 22)
for a, z, N in ((O(16, 'leirer') - .1, O(16, 'overlevde') + .3, 26), (O(17, 'sendt') - .1, O(17, 'overlevde') + .3, 60)): [F.legg(t, F.slag(.05, 900, 4200, 60), .009 * r.uniform(.5, 1), r.uniform(-.7, .7)) for t in np.sort(r.uniform(a, z, N))]
n(O(16, 'fire'), 4, HARPE, 'A4', 30); n(O(17, '38'), 4.4, HARPE, 'A4', 30); n(E[17] + .5, 5, KOR, 'D4 A4', 22); mel(E[17] + 1, B * 1.6, FELE, 'D4:1 F4:.5 A4:2', 30)
# 18-19 Svanviken
svisj(S[18] - 2.3, 2, .018); flate(S[18] - .8, 3.8, 'd', 24); mal(S[18], O(18, 'snakke') - .5, 'D3', 36); [bank(O(18, 'like') - .3 + i * .13, .6) for i in range(6)]; sn = O(18, 'snakke') - .5; mel(sn, B * .9, FELE, 'D4:1 F4:.5 A4:1', 44); stempel(O(18, 'romani') + .6); mu = O(18, 'musikken') - 1; mel(mu + .4, B * .62, FELE, 'A4:.5 C5:.5 Bb4:.5 A4:.5 G4:.5 F4:.5 G4:.5', 48); mel(mu + .4, B * .62, HORN, 'F3:1.5 G3:1.5', 34); fo = O(18, 'forbudt', 1); stempel(fo + .1); flate(fo + .2, 4, 'g', 24)
ba = O(19, '1500') - .4; [lapp(ba + i * .06, -.6 + .13 * i) for i in range(10)]; flate(ba - .4, 2.6, 'B', 26); ta = O(19, 'tatt') - .4; [[klipp(ta + j * .28 + i * .16, .026, -.4 + .4 * j) for i in range(4)] for j in range(3)]; [riv(ta + .9 + j * .28, 1.2, .012, -.4 + .4 * j) for j in range(3)]; flate(ta + .4, 5.2, 'd', 28); mel(ta + .5, B * 1.5, CEL, 'F4:1 E4:1 D4:1 A3:2', 44)
# 20-21 sykehuset
svisj(E[19] - .1, 1.6); flate(S[20], 3.2, 'g', 22, 0); papir(O(20, 'sterilisert') - .4, .024); n(O(20, 'sterilisert') - .3, 2.6, CEL, 'D3 G3', 30); [svisj(O(20, 'operert') - .5, 1.2, .02, 1200, 6000, p) for p in (-.5, .5)]; mel(O(20, 'så') - .2, B * 1.5, HARPE, 'A4:1 F4:1 D4:2', 36); flate(O(20, 'så'), 3.4, 'A', 22, 0)
papir(O(21, 'ja') - .4, .02, .4); mel(S[21] + .8, B * 1.4, CEL, 'D3:1 F3:1 E3:1 D3:3', 40); flate(S[21] + .8, 5.4, 'd', 24, 0)
# 22 1973
svisj(S[22] - 2.8, 2.4, .016); F.sus(900, 5000, .003, *v((S[22] - 1.2, 0), (S[22], 1), (E[22], .6), (S[23] - 1, 0))); flate(S[22] - .3, 4.2, 'g', 26); flate(S[22] + 4, 3.2, 'C', 26); [lapp(O(22, w) - .4, p) for w, p in (('spørre', -.5), ('om', .4), ('riktig', .6))]; mel(O(22, 'spørre') - .6, B, FELE, 'D4:1 F4:.5 G4:1.5', 40); bt = O(22, 'betale') - .4; [F.legg(bt + i * .08, F.slag(.05, 3000, 9000, 60), .012, 0) for i in range(7)]; [F.legg(bt + .5 + i * .22, F.slag(.04, 600, 2500, 70), .022, -.4 + .2 * i) for i in range(5)]; bank(O(22, 'stengt') - .1, 1.3); flate(O(22, '1989') - .3, 5, 'F', 26)
# 23-24 unnskyldningen
a = S[23] - 1.6; svisj(a, 1.7); gang(a + 1, S[24] - .2, 'F C d B F C', 36); mel(S[23] - .2, B, FELE, DUR, 48); [n(O(23, 'godkjent') - .3 + i * .16, 1, HARPE, x, 42) for i, x in enumerate('F4 A4 C5 D5 F5'.split())]; [lapp(O(23, 'språket') - .3 + i * .2, -.4 + .3 * i) for i in range(3)]; [lapp(O(23, 'kulturen') - .3 + i * .1, -.4 + .2 * i) for i in range(5)]
flate(S[24] - .2, 4.2, 'B', 26); lapp(O(24, 'unnskyld') - .2, .5); mel(O(24, 'unnskyld'), B * 1.3, HORN, 'D4:1 C4:.5 A3:2', 38); gang(S[24] + 4, E[24] + .2, 'g C F', 32); lapp(O(24, 'ba') - .1, -.5); mel(O(24, 'samer') - .2, B * .9, FELE, 'F4:1 A4:.5 G4:1 F4:2', 42)
# 25-26 til slutt
svisj(E[24], 1.7); flate(S[25] - .3, 4, 'd', 22, 0); mel(S[25] + .3, B * 1.6, CEL, 'D4:1 F4:.5 E4:1.5', 38); hy = O(25, 'høyt') - .4; flate(hy, 5, 'F', 34); n(hy, 4.6, KOR, 'F4 A4 C5', 26); [n(hy + i * .2, 1.4, HARPE, x, 40) for i, x in enumerate('F4 A4 C5 F5'.split())]; svisj(E[25] + .1, 2)
mal(S[26], O(26, 'hva') - .3, 'D3', 38); flate(S[26], 4.4, 'd', 24); hv = O(26, 'hva') - .1; [(papir(hv + i * .2, .02, -.6 + .2 * i), n(hv + i * .2, 1.6, HARPE, x, 42)) for i, x in enumerate('C4 F4 G4 A4 C5 D5 F5'.split())]; gang(hv + .2, SL - 2, 'F C B F', 38); mel(hv + .3, B * .8, FELE, DUR, 52); mel(hv + .3 + B * 1.2, B * .8, HORN, 'F3:1.5 A3:1.5 G3:1 A3:3', 42); mel(hv + .3 + B * 2.4, B * .8, FI, 'C5:1 D5:.5 F5:1 E5:.5 C5:3', 36); n(SL - 2.6, 2.4, SLO, 'F3 C4 A4', 40); n(SL - 2.6, 2.4, BAS, 'F2', 38); n(SL - 2.6, 2.2, KOR, 'F4 C5', 26)
if __name__ == '__main__':
    mus = F.orkester(sys.argv[2]); st_, env = F.stemme(sys.argv[1], R); u = np.interp(F.t, [0, .3, SL - .8, SL], [0, 1, 1, 0])[:, None]; F.fx *= u * 2.2
    F.miks(mus * u, st_, env, sys.argv[3], [('kontoret', 0, S[4] - 2), ('kartet', S[4] - 2, S[7]), ('skogen', S[7], S[8]), ('nord', S[8], S[12]), ('loven', S[12], S[14]), ('grensa', S[14], S[16] - 2), ('hullene', S[16] - 2, S[18] - 2), ('svanviken', S[18] - 2, S[22]), ('1973', S[22], S[23]), ('unnskyld', S[23], S[25]), ('slutt', S[25], SL)])
