"""Partitur og effekter til Kommunen. python filmer/kommunen/lyd.py <stemme.mp3> <orkester.sf2> <ut.wav>
Alt er nyskrevet. Klubbas tema (KL) er en liten vals: fele på Utsira, pizzicato i kommunestyret, fulle strykere langs rekka. Til slutt stopper det på en åpen akkord, fordi spørsmålet ikke er besvart."""
import json, sys, numpy as np; from pathlib import Path
H = Path(__file__).resolve().parent; sys.path.insert(0, str(H.parent.parent / 'motor')); from lyd import *
d = json.load(open(H / 'data/tidslinje.json')); R, SL = d['replikker'], d['slutt']; a = [r['start'] for r in R]; e = [r['slutt'] for r in R]; F = Film(SL, 31); n, mel, r = F.n, F.mel, F.r
KL = 'D4:1 G4:2 A4:1 B4:2 D5:1 C5:1 B4:1 A4:1 G4:3'; KL2 = 'B4:1 E5:2 D5:1 B4:2 A4:1 G4:1 A4:1 B4:1 A4:3'; MOLL = 'E4:2 G4:1 F#4:2 E4:1 D4:2 B3:1 E4:3'
G_, C_, D_, EM, AM, BM = ('G3 B3 D4', 'G2'), ('G3 C4 E4', 'C2'), ('F#3 A3 D4', 'D2'), ('G3 B3 E4', 'E2'), ('A3 C4 E4', 'A2'), ('F#3 B3 D4', 'B2')
def fl(t, d_, ak, v=28, i=SLO): n(t, d_, i, ak[0], v); n(t, d_, BAS, ak[1], v + 3)
def rekke(t, til, aks, v=28, i=SLO):
    s = (til - t) / len(aks); [fl(t + k * s, s + .4, x, v, i) for k, x in enumerate(aks)]
def vals(t, til, aks, slag=.42, v=36, ins=PIZZ):
    k = 0
    while t < til - slag:
        ak = aks[(k // 3) % len(aks)]; q = k % 3; n(t, slag, ins, ak[1] if q == 0 else ak[0], v if q == 0 else v - 8); t += slag; k += 1
def plukk(t, til, toner, steg, ins, v):
    N = [T(x)[0] for x in toner.split()]; i = 0
    while t < til - .05: n(t, steg * 2, ins, [N[i % len(N)]], v + (4 if i % 4 == 0 else 0)); t += steg; i += 1
def klubbe(t, g=1.0): F.legg(t, F.slag(.16, 260, 2600, 34), .075 * g); F.dunk(t, .11 * g, 130, 70, .5)
def dunk(t, g=1.0): F.legg(t, F.slag(.14, 140, 1500, 26), .045 * g); F.dunk(t, .12 * g, 84, 40, 1.0)
def papir(t, g=.014, p=0, d_=.4): x = F.slag(d_, 1800, 7500, 5); q = np.linspace(0, 1, len(x)); F.legg(t, x * np.sin(np.pi * q) * (1 + .6 * np.sin(q * 60)), g, p)
def penn(t0, t1, g=.007, p=.1):
    t = t0
    while t < t1: x = F.slag(.12, 2600, 8000, 6); F.legg(t, x * np.sin(np.pi * np.linspace(0, 1, len(x))), g * r.uniform(.5, 1), p); t += r.uniform(.11, .2)
def sus(t0, t1, lo, hi, g, bob=.35): F.sus(lo, hi, g, (0, 0), (max(.01, t0), 0), (t0 + 1.5, 1), (t1 - 1.2, .9), (t1, 0), (SL + 1, 0), bob=bob)
def sving(t, d_=1.6, g=.012): x = F.slag(d_, 300, 2600, .1); F.legg(t, x * np.sin(np.pi * np.linspace(0, 1, len(x))) ** 2, g)
def bil(t, d_=1.7, g=.03): x = F.slag(d_, 90, 1300, .1); q = np.linspace(-1, 1, len(x)); m = np.stack([x * np.sqrt(np.clip((1 - q) / 2, 0, 1)), x * np.sqrt(np.clip((1 + q) / 2, 0, 1))], 1); F.legg(t, m * np.exp(-(q * 3) ** 2)[:, None], g)
def mynt(t, g=.006, p=0): q = np.arange(int(.35 * SR)) / SR; f = r.uniform(2300, 3500); F.legg(t, (np.sin(2 * np.pi * f * q) + .5 * np.sin(2 * np.pi * f * 1.51 * q)) * np.exp(-q * 15), g, p)
# ---- Utsira
sus(0, a[1] - .6, 200, 1300, .013); [F.maake(t, p) for t, p in ((1.4, -.5), (8.6, .4))]; fl(.3, 5.4, G_, 26); fl(5.4, 4, C_, 26); fl(9, 5, D_, 26); mel(.9, .56, FELE, KL, 46); mel(8.2, .56, FELE, KL2, 38); sving(e[0], 2.8, .010)
penn(a[1] - .7, e[1] + 1.6, .010); vals(a[1] - .4, a[2] - .3, [G_, EM, C_, D_], .44, 34)
for i in range(12): t = a[2] - .2 + i * .33 + (.75 if i == 11 else 0); n(t, .5, PIZZ, [T('G3')[0] + [0, 2, 4, 5, 7, 9, 11, 12, 14, 16, 17, 19][i]], 44); papir(t - .2, .010, r.uniform(-.4, .4), .25)
rekke(a[2], a[3] - .2, [G_, C_, D_], 24); n(a[3] + .2, 2.2, PIZZ, 'E3 G3', 34); n(a[3] + 1.2, 1, PIZZ, 'D3 F#3', 32); rekke(a[3] + 2.6, a[4] - .4, [G_, EM, C_, D_], 32); mel(a[3] + 3, .5, FI, KL, 38); [n(a[3] + 5.1 + i * .3, 2, KLOKKE, x, 32) for i, x in enumerate(('B5', 'D6', 'G6', 'F#6', 'D6'))]
sus(a[4] - 1, e[6] + 2.6, 250, 1100, .009); rekke(a[4] - .3, a[5] - 2.6, [EM, C_, AM, D_], 26); mel(a[4] + 3.4, .5, HORN, KL, 36); mel(e[4] - .4, .46, FELE, KL2, 42); rekke(a[5] - 2.6, a[5] + 3, [G_, D_], 32); [n(a[5] + 3 + i * .62, .5, PIZZ, x, 40) for i, x in enumerate(('E3', 'D3', 'C3', 'B2', 'E3', 'B2'))]; n(a[5] + 3, 5, SLO, 'E3 G3 B3', 24); S = e[6] + .9; n(a[6], S - a[6], TREM, 'A3 D4', 22)
klubbe(S, 1.5); n(S, 4, HARPE, 'G3 D4 G4 B4 D5', 46); [n(S + .12 * i, 3, KLOKKE, x, 30) for i, x in enumerate(('G5', 'B5', 'D6', 'G6'))]
# ---- kartet
rekke(S + .2, a[8] - .6, [G_, C_, G_, D_], 30); plukk(S + 1, a[8] - .8, 'G4 B4 D5 B4 C5 E5 G5 E5', .28, HARPE, 32); F.legg(a[7] + 5.1, F.slag(.1, 300, 2500, 40), .03)
kv = a[8] - .2; lov = a[9] + .5; n(kv, lov - kv, BAS, 'E1 E2', 40); n(kv, lov - kv, TREM, 'E3 G3', 26); mel(kv + .4, .52, HORN, MOLL, 44, opp=-12); [(dunk(kv + 1.6 + i * .42, .8), n(kv + 1.6 + i * .42, .4, CEL, 'E2 B2', 46)) for i in range(int((lov - kv - 1.6) / .42))]
papir(lov, .03, 0, .7); dunk(lov + .25, .7); rekke(lov + .4, a[10] - .2, [G_, C_, EM, D_], 36); mel(lov + 1.2, .48, FI, KL, 46); mel(lov + 5.6, .42, HORN, KL2, 38); [n(lov + 1.5 + i * .16, .5, PIZZ, x, 38) for i, x in enumerate('G3 A3 B3 D4 E4 G4 A4 B4 D5 E5 G5'.split())]
rekke(a[10] - .2, a[11] - .4, [C_, D_, G_], 40); n(a[10] + .6, 3, KOR, 'G3 D4 B4', 34); plukk(a[10] + .5, a[10] + 2.7, 'G4 A4 B4 D5 E5 G5 A5 B5 D6', .11, KLOKKE, 26); sving(e[10] + .8, 3.2, .013)
# ---- skoleveien
vals(a[11], a[11] + 4.6, [EM, AM], .36, 38); [bil(t) for t in (a[11] - 1, a[11] + 1.0, a[11] + 3.0)]; bil(a[11] + 4.7, 1.8, .024); n(a[11] + 4.6, 1.2, TREM, 'B3 F#4', 26); mel(a[11] + 5.9, .34, FELE, KL, 42); vals(a[11] + 5.9, a[12] - .4, [G_, C_, D_, G_], .34, 38); sving(e[11] + 1.8, 2.8, .010)
# ---- kommunestyret
[n(a[12] - .4 + i * .16, .4, PIZZ, x, 40) for i, x in enumerate('G3 B3 D4 G4 A4 B4 D5 E5 F#5 G5'.split())]; vals(a[12] + 1.4, a[13] - .4, [G_, C_, AM, D_], .4, 34); [n(a[12] + 3.6 + i * .35, 1.4, KLOKKE, x, 34) for i, x in enumerate(('D5', 'E5', 'F#5', 'G5'))]
klubbe(a[13] + .15, .9); fl(a[13] + .4, 2.4, G_, 26); n(a[13] + 2.8, 3.4, SLO, 'E3 B3', 20); [n(a[13] + 3 + i * .8, .5, PIZZ, x, 30) for i, x in enumerate(('E3', 'E3', 'E3', 'B2'))]
n(a[14], 2, SLO, 'D3 A3', 24); [n(t, 1.4, PI, x, 42 + i * 2) for i, (t, x) in enumerate([(a[14] + 1.3, 'D4'), *[(a[14] + 2 + i * .42, x) for i, x in enumerate('E4 F#4 G4 A4 B4'.split(), 1)]])]; n(a[14] + 4.2, 2, SLO, 'G3 B3 D4 G4', 40); n(a[14] + 4.2, 2, HORN, 'G3 D4', 38); mel(e[14] + .4, .3, FI, KL, 46); rekke(e[14] + .2, a[15] - .2, [C_, G_], 36); F.legg(e[14] + .3, F.slag(.3, 200, 2000, 10), .02); sving(e[14] + 1.6, 3, .009)
# ---- skal og kan
rekke(a[15], a[15] + 3.8, [G_, C_], 28)
for t, x in ((a[15] + 3.9, 'G1 G2'), (a[15] + 4.9, 'C2 C3'), (a[15] + 6, 'D2 D3')): dunk(t + .2, 1.3); n(t + .2, 1.6, BAS, x, 50); n(t + .2, 1.2, HORN, x.split()[1], 40)
b = .25
for i in range(int((a[17] + 6.3 - a[16] + .3) / b)): # klubben: trommer og bass som blir borte når lyset går
    t = a[16] - .3 + i * b; u = .5 if a[17] - .5 < t else 1
    if i % 4 == 0: F.dunk(t, .055 * u, 95, 48, .3)
    if i % 4 == 2: F.legg(t, F.slag(.1, 900, 5200, 32), .014 * u)
    F.legg(t, F.slag(.04, 5000, 11000, 80), .004 * u, .3); i % 2 == 0 and n(t, .22, PIZZ, ['E2', 'E2', 'G2', 'A2', 'C3', 'C3', 'B2', 'D3'][(i // 2) % 8], 48 * u)
[mynt(a[17] - .4 + i * .045 + r.uniform(0, .03), .006, r.uniform(-.2, .7)) for i in range(26)]; [mynt(a[17] + 3.7 + i * .09, .004, r.uniform(0, .7)) for i in range(26)]; n(a[17] + 3, 5.2, TREM, 'E3 G3 B3', 26); n(e[17] + .2, .8, PI, 'E2 B2', 40); F.legg(e[17] + .2, F.slag(.1, 1500, 7000, 40), .02); F.dunk(e[17] + .9, .07, 60, 30, 1.6)
rekke(a[18] - .8, a[19] - .4, [EM, C_, AM, BM], 28); mel(a[18] - .4, .62, CEL, MOLL, 42); mel(a[18] + 4, .5, PI, 'B4:1 G4:1 E4:2 D4:1 B3:3', 34); sus(a[18] - .8, a[19] + .5, 70, 500, .010, 1)
for t in (a[18] + 3.7, a[18] + 4.4, a[18] + 5.1): F.legg(t, F.slag(.22, 1200, 6000, 14), .011)
T0 = a[19] - .9; F.sus(280, 1900, .020, (0, 0), (T0, 0), (T0 + 1.4, 1), (e[19] + 1.4, .9), (a[20] - .4, 0), (SL, 0), bob=6); [(F.dunk(t, .06 if i % 2 == 0 else .04, 90, 55, .5), F.legg(t, F.slag(.08, 200, 1600, 36), .014)) for i, t in enumerate(np.arange(T0 + .5, e[19] + 1.8, .42))]; rekke(T0 + .4, e[19] + 2, [EM, C_, G_, D_], 34); n(T0 + .6, 6.4, KOR, 'B3 E4 G4', 30); mel(a[19] + .6, .42, HORN, KL, 44)
# ---- klossene: harmoniene mister én tone for hvert stempel
for i, x in enumerate((.9, 2.6, 3.3, 4.0, 4.7, 5.4)): t = a[20] + x; dunk(t, 1.0); papir(t + .15, .008, 0, .2); n(t, .7 if i else 1.6, SLO, ' '.join('G3 B3 D4 E4 G4 B4'.split()[:6 - i]), 34); n(t, .6, BAS, 'E2', 36)
n(a[20] - .6, 1.6, SLO, 'G3 D4', 24); n(e[20] - .4, 3.4, SLO, 'E3 B3', 24); mel(e[20], .5, PI, 'B4:1 A4:1 E4:3', 34)
# ---- valget og ungdomsrådet
vals(a[21] - .2, a[21] + 3.2, [EM, D_], .42, 32); [F.legg(a[21] + .5 + i * .34, F.slag(.1, 150, 1100, 40), .014, .2) for i in range(6)]; n(a[21] + 1.7, 1.6, KLOKKE, 'D5 F#5', 34); F.legg(a[21] + 2.6, F.slag(.5, 500, 3500, 7), .010, .3); mel(a[21] + 3.6, .36, FELE, KL, 40); vals(a[21] + 3.6, a[22] - .2, [G_, C_, D_], .36, 36)
rekke(a[22] - .2, a[23] - .4, [C_, G_, AM, D_, C_, D_], 30); plukk(a[22] + .4, a[23] - .8, 'G4 B4 D5 G5 E5 C5 A4 C5', .3, HARPE, 32); mel(a[22] + 3.6, .42, FI, KL2, 36)
penn(a[23] + .2, a[23] + 4.6, .012); [n(a[23] + 1.2 + 3.2 * (i / 26) ** .8, .3, PIZZ, [T('G3')[0] + [0, 2, 4, 7, 9, 12, 14, 16, 19][i % 9]], 34 + i // 2) for i in range(26)]; n(a[23], 4.6, SLO, 'D3 A3 D4', 26); [(F.legg(a[23] + 5.1 + i * .36, F.slag(.07, 300, 2600, 45), .022), n(a[23] + 5.1 + i * .36, .4, PIZZ, x, 42)) for i, x in enumerate('D4 E4 F#4 G4 A4 B4'.split())]
dunk(e[23] + .06, 1.4); n(e[23] + .06, 2.4, SLO, 'G3 B3 D4 G4', 42); n(e[23] + .06, 2.2, HORN, 'G3 B3', 42); papir(e[23] + 1.4, .016, 0, .8)
sus(a[24] - 1, a[25] - .4, 250, 1500, .010); F.maake(a[24] + .4, .5); F.maake(e[24] + .6, -.4); rekke(a[24] - .8, a[25] - .4, [G_, C_, G_, D_], 28); mel(a[24], .52, HARPE, KL, 40); [penn(a[24] + .6 + i * .95, a[24] + 1.3 + i * .95, .007) for i in range(5)]; mel(e[24] + .5, .44, FELE, KL2, 40)
# ---- 1926 og 1928
vals(a[25] - .2, a[26] - .6, [G_, EM, C_, D_], .44, 34); papir(a[25] + 1.6, .02, -.4, .8); papir(a[25] + 7.4, .014, -.4, .5); mel(a[25] + 3.6, .44, FELE, KL, 36); F.legg(a[25] + 6.6, F.slag(.2, 700, 4000, 18), .016, .3); n(a[25] + 6.9, 1.8, KLOKKE, 'G5 B5 D6', 32); papir(a[26] - .4, .016, .4, .3)
rekke(a[26], e[26] + 1, [EM, C_, AM, BM], 28); [n(a[26] + .7 + i * .2, .4, PIZZ, x, 38) for i, x in enumerate('B4 A4 G4 F#4 E4 D4 C4 B3 A3 G3 F#3 E3'.split())]; mel(a[26] + 3.4, .52, CEL, KL, 44, opp=-12); klubbe(a[26] + 5.0, .35); sving(e[26] + .9, 3, .010)
# ---- rekka, og klubba som venter
sus(a[27] - 1.6, SL, 220, 1400, .010); rekke(a[27] - 1, a[29] - .4, [G_, D_, EM, C_, G_, AM, D_], 38); rekke(a[27] - 1, a[29] - .4, [G_, D_, EM, C_, G_, AM, D_], 26, HORN) if 0 else None; mel(a[27] - .8, .56, FI, KL, 48); mel(a[27] + 6.4, .52, FI, KL2, 48); mel(a[27] + 6.4, .52, CEL, KL2, 40, opp=-12); plukk(a[27] - .8, a[29] - .6, 'G4 B4 D5 G5 D5 B4 A4 D5', .28, HARPE, 30)
fl(a[29] - .3, 3.4, C_, 26); n(e[29] - .3, SL - e[29], SLO, 'D3 A3 D4 E4', 26); n(e[29] - .3, SL - e[29], BAS, 'D2', 28); mel(e[29] + .1, .56, FELE, 'D4:1 G4:2 A4:1 B4:2 D5:1 E5:4', 40)
mus = F.orkester(sys.argv[2]); st, env = F.stemme(sys.argv[1], R); ut = np.interp(F.t, [0, .5, SL - 1.6, SL], [0, 1, 1, 0])[:, None]; F.fx *= ut * 1.5
F.miks(mus * ut, st, env, sys.argv[3], [('utsira', 0, a[4]), ('klubba', a[4], S), ('kartet', S, a[11]), ('veien', a[11], a[12]), ('styret', a[12], a[15]), ('gata', a[15], a[18]), ('oslo', a[18], a[20]), ('klosser', a[20], a[21]), ('valg', a[21], a[23]), ('navn', a[23], a[25]), ('1926', a[25], a[27]), ('rekka', a[27], SL)])
