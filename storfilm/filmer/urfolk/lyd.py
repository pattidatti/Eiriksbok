"""Partitur og effekter til Nord-Amerikas urfolk. python filmer/urfolk/lyd.py <stemme.mp3> <orkester.sf2> <ut.wav>
Alt er nyskrevet. Veiens tema (VEI) hører til jenta med det røde sjalet: cello i åpningen, fele på Tårenes vei, og harpe og dur helt til slutt. Papiret har sitt eget lille motiv i piano (PAPIR).
Musikken etterligner ikke urfolks egen musikk. Under powwowen høres bare en stor tromme og bjellene på kjolene. Ved Wounded Knee er det ingen musikk, bare vind."""
import json, sys, numpy as np; from pathlib import Path
H = Path(__file__).resolve().parent; sys.path.insert(0, str(H.parent.parent / 'motor')); import lyd as L; from lyd import *
d = json.load(open(H / 'data/tidslinje.json')); R, SL = d['replikker'], d['slutt']; a = [r['start'] for r in R]; e = [r['slutt'] for r in R]; F = Film(SL, 23); n, mel, r = F.n, F.mel, F.r
VEI = 'A3:2 C4:1 E4:3 D4:1 C4:2 A3:1 B3:2 G3:1 A3:4'; SVAR = 'E4:2 G4:1 A4:3 G4:1 E4:2 D4:1 C4:2 B3:1 A3:4'; LYS = 'C4:2 E4:1 G4:3 A4:1 G4:2 E4:1 F4:2 D4:1 C4:4'; PAPIR = 'E5:1 D5:1 E5:1 B4:3'
def flate(t, d_, ak, v=30, bas=None, i=SLO): n(t, d_, i, ak, v); bas and n(t, d_, BAS, bas, v + 4)
def plukk(t, til, toner, steg, ins, v):
    N = [T(x)[0] for x in toner.split()]; i = 0
    while t < til - .05: n(t, steg * 1.9, ins, [N[i % len(N)]], v + (4 if i % 4 == 0 else 0)); t += steg; i += 1
def skritt(t0, t1, dt, g, lo=300, hi=2600, spre=.6):
    t = t0
    while t < t1: F.legg(t + r.uniform(-.04, .04), F.slag(.16, lo, hi, 22), g * r.uniform(.5, 1), r.uniform(-spre, spre)); t += dt
def papir(t, g=.014, p=0, d_=.5): x = F.slag(d_, 1800, 7500, 5); q = np.linspace(0, 1, len(x)); F.legg(t, x * np.sin(np.pi * q) * (1 + .6 * np.sin(q * 60)), g, p)
def penn(t0, t1, g=.006, p=.1):
    t = t0
    while t < t1: x = F.slag(.13, 2600, 8000, 6); F.legg(t, x * np.sin(np.pi * np.linspace(0, 1, len(x))), g * r.uniform(.5, 1), p); t += r.uniform(.12, .22)
def vind(t0, t1, g=.012, lo=180, hi=900): F.sus(lo, hi, g, (0, 0), (max(.01, t0), 0), (t0 + 2.5, 1), (t1 - 2, .8), (t1, 0), (SL + 1, 0), bob=.35)
def tog(t0, t1, g=.02):
    t = t0; i = 0
    while t < t1: u = np.sin(np.pi * (t - t0) / (t1 - t0)); F.legg(t, F.slag(.17, 160, 1700, 17), g * u * (1.2 if i % 4 == 0 else .7), .7 - 1.0 * (t - t0) / (t1 - t0)); t += .21; i += 1
def hover(t0, t1, g=.013):
    t = t0
    while t < t1:
        u = np.sin(np.pi * (t - t0) / (t1 - t0)) ** .7
        for k in (0, .09, .19): F.legg(t + k + r.uniform(-.02, .02), F.slag(.12, 60, 380, 30), g * u * r.uniform(.6, 1), r.uniform(-.7, .7))
        t += .23
# ---- rekka i snøen
vind(0, a[4] - .5); skritt(.6, a[4] - 2, .19, .007); n(.4, 9, BAS, 'A2', 26); n(1, 9, SLO, 'A2 E3', 22); mel(a[0] + 1.5, .62, CEL, VEI, 42); flate(a[1] - .4, 4, 'F3 A3 C4', 26, 'F2'); flate(a[1] + 3.6, 4.4, 'C3 G3 E4', 26, 'C2'); mel(a[1] + 1, .6, FELE, SVAR, 28)
papir(a[2] + 1.5); mel(a[2] + 1.8, .46, PI, PAPIR, 40); flate(a[2], 5, 'D3 A3 F4', 26, 'D2'); flate(a[2] + 5, 6.6, 'E3 B3', 26, 'E2'); mel(a[2] + 6, .5, PI, PAPIR, 36, opp=-5); n(a[3] - .2, 4, SLO, 'F3 A3', 24); n(e[3] - .4, 4.6, SLO, 'E3 G#3 B3', 28); F.sus(500, 3200, .010, (0, 0), (e[3] + .2, 0), (e[3] + 1.6, 1), (e[3] + 3.6, .4), (a[4] + .4, 0), (SL, 0), bob=5); papir(e[3] + .4, .018, -.2, 1.2); papir(e[3] + 2.4, .02, 0, 1.3)
# ---- kartet blir til: fargene får hver sin tone
flate(a[4] - .2, 5, 'C3 G3 E4', 28, 'C2'); flate(a[4] + 4.4, 5, 'F3 C4 A4', 28, 'F2'); flate(a[5] + 4.6, 5.4, 'G3 D4 B4', 28, 'G2'); plukk(a[4] + .8, a[6] - .8, 'C4 E4 G4 C5 A4 G4 E4 D4 F4 A4 C5 F5 D5 C5 A4 G4', .31, HARPE, 34); mel(a[5], .5, FELE, LYS, 34)
penn(a[6] + .3, a[6] + 2.7, .009); mel(a[6] + .2, .44, PI, PAPIR, 42); flate(a[6], 5, 'A2 E3 C4', 28, 'A1'); flate(a[6] + 5, 5.4, 'D3 A3 F4', 30, 'D2'); [penn(a[6] + 4.4 + i * .7, a[6] + 5.7 + i * .7, .007, -.2) for i in range(3)]
for i in range(16): t = a[7] + 1.2 + i * .24; n(t, 1.6, KLOKKE, ['E6', 'B5', 'G6', 'D6', 'A5'][i % 5], 24)
plukk(a[7] + 1.2, a[8] - 1.6, 'A2 E3 A2 C3', .28, PIZZ, 40); flate(a[7], 7.6, 'A3 E4', 28, 'A2'); skritt(a[7] + 2.5, a[8] - 1.4, .15, .006, 150, 900)
# ---- retten: ærlig glede, før den blir liggende på et bord
flate(a[8] - .8, 4.6, 'F3 C4 A4', 32, 'F2'); n(a[8] + 1.9, 5, HORN, 'C4 E4', 36); flate(a[8] + 3.3, 3.6, 'C3 G3 E4', 36, 'C2'); mel(a[8] + 2, .36, FELE, LYS, 40, opp=12); papir(a[8] + 1.9, .022, .2, 1.0)
n(a[9] + .6, 7.4, SLO, 'D3 F3', 24); n(a[9] + .6, 8.6, BAS, 'D2', 34); [n(a[9] + 1.8 + i * 1.5, 1.6, PIZZ, x, 38) for i, x in enumerate(('A2', 'F2', 'E2', 'D2'))]; [n(e[9] - 3 + i * .28, 2.4, PI, x, 34 - i) for i, x in enumerate('E5 D5 B4 A4 G4 E4 D4 B3 A3 G3 E3'.split())]
F.legg(a[10] - .9, F.slag(.1, 1800, 6000, 40), .006); papir(a[10] + 1.2, .024, .3, .9); mel(a[10] + 2.6, .46, PI, PAPIR, 42, opp=-12); flate(a[10], 7, 'A2 C3 E3', 26, 'A1')
# ---- tjue underskrifter: pennen er hele musikken
t0 = a[11] - .2; dt = (e[11] + 2.6 - t0) / 20
for i in range(20): q0, q1 = (t0 + i * 1.05, .78) if i < 4 else (t0 + 4.3 + (i - 4) * .21, .3); penn(q0, q0 + q1, .013 if i < 4 else .008, -.3 + .15 * (i % 4)); n(q0, .5, PIZZ, ['A2', 'A2', 'B2', 'C3'][i % 4], 32 + i // 2)
n(t0, 8.4, TREM, 'A2 E3', 22); F.sus(260, 1500, .016, (0, 0), (a[12] - .6, 0), (a[12] + .6, 1), (a[12] + 3.3, .9), (a[12] + 4.4, 0), (SL, 0), bob=5); flate(a[12] - .4, 3.8, 'D3 F3 A3', 36, 'D2'); F.dunk(a[12] + 3.62, .16, 80, 38, 1.4); F.legg(a[12] + 3.62, F.slag(.14, 200, 2400, 28), .05); n(a[12] + 3.7, 3.6, BAS, 'E1 E2', 40)
# ---- Tårenes vei
vind(a[13] - 2, a[16] - 1, .014); skritt(a[13] - 1.4, a[16] - 1.6, .2, .008); mel(a[13] - .3, .74, FELE, VEI, 40); flate(a[13] - .4, 4.8, 'A2 E3 C4', 30, 'A1'); flate(a[13] + 4.4, 5, 'F2 C3 A3', 30, 'F1'); mel(e[13] - .5, .6, CEL, 'E3:2 D3:1 C3:3 B2:1 A2:4', 44)
n(a[14] - .3, 6.5, SLO, 'D3 F3 A3', 24); [n(a[14] + 1.6 + i * .62, 3.6, KLOKKE, x, 32) for i, x in enumerate(('E5', 'D5', 'C5', 'B4', 'A4'))]; n(a[14] + 2, 6, KOR, 'A3 E4', 30); mel(a[15] - .6, .68, CEL, VEI, 48); n(a[15] - .4, 4, SLO, 'F3 A3 C4', 28); n(a[15] + 3.4, 4.6, SLO, 'E3 G#3 B3', 28); n(a[15] - .4, 8, BAS, 'F1 F2', 30)
# ---- sletta: vidt og varmt
S5 = a[16] - 1; vind(S5, a[20], .007, 300, 1400); flate(S5, 6, 'C3 G3 E4', 32, 'C2'); flate(S5 + 5.6, 5.6, 'F3 C4 A4', 32, 'F2'); flate(S5 + 11, 4, 'G3 D4 B4', 32, 'G2'); mel(a[16], .58, HORN, LYS, 34); plukk(a[17] - .2, e[17] + .6, 'C4 G4 E4 G4 F4 A4 C5 A4', .3, HARPE, 32); F.sus(900, 4800, .005, (0, 0), (S5 + 1, 0), (S5 + 3, 1), (e[17] + 1, .8), (e[17] + 3.5, 0), (SL, 0), bob=14)
flate(e[17] + 1.4, 4.2, 'C3 G3 C4 E4', 38, 'C1 C2'); flate(a[18] + 2.6, 5.4, 'F3 A3 C4 F4', 42, 'F1 F2'); mel(e[17] + 1.8, .56, FI, SVAR.replace('B3', 'C4'), 44); n(a[18] + 2.8, 5.2, HORN, 'C4 F4', 40); F.sus(45, 190, .020, (0, 0), (e[17] + 1.5, 0), (e[17] + 4.5, 1), (a[19] + 4, .8), (a[21] - 1, .1), (a[21], 0), (SL, 0), bob=5)
tog(a[19] + .4, a[20] + 1.5, .024); F.stonn(a[19] + 2.6, 330, 1.5, .009, .5); n(a[19] - .2, 9, BAS, 'A1 A2', 36); plukk(a[19] + .4, a[20] - .4, 'A2 A2 E3 A2 C3 A2 E3 G2', .21, PIZZ, 36); n(a[19] + 2.6, 7, TREM, 'A3 C4', 26)
for i in range(13): t = a[19] + 4 + i * (a[21] - a[19] - 5) / 13; n(t, 3.4, KLOKKE, ['E5', 'D5', 'B4', 'A4', 'G4', 'E4'][i % 6], 26); 
n(a[20], 9, SLO, 'D3 F3', 24); n(a[20], 9.6, BAS, 'D2', 32); mel(a[20] + .4, .46, PI, PAPIR, 38, opp=-12); tog(a[20] + .5, e[20] + .5, .010); F.legg(a[20] + 6.6, F.slag(.2, 180, 1500, 20), .02); F.klukk(a[20] + 6.7, a[20] + 6.8, 0)
vind(a[21] - 1.5, a[22] - .6, .012); mel(a[21] + .6, .8, CEL, 'E3:2 D3:1 C3:2 B2:1 A2:4', 42); n(a[21], 8, SLO, 'A2 E3', 22)
# ---- Little Bighorn
hover(a[22] - 1.6, a[23] - .6, .017); n(a[22] - 1, 4.6, BAS, 'A1 A2', 42); n(a[22] + 3.4, 5.4, BAS, 'F1 F2', 42); plukk(a[22] - 1, a[23] - 1.4, 'A2 E3 A3 E3 C3 E3 A3 E3', .23, PIZZ, 42); mel(a[22] - .6, .46, FI, SVAR, 46); n(a[22] - .8, 4.4, HORN, 'A3 E4', 38); n(a[22] + 3.5, 5, HORN, 'F3 C4', 38)
# ---- reservatet. Så stopper musikken
vind(a[23] - 1.8, a[25] - .4, .015); skritt(a[23] - 1, e[23] + .8, .23, .007); mel(a[23] - .2, .8, CEL, VEI, 40); flate(a[23] - .4, 5, 'A2 E3', 26, 'A1'); flate(a[23] + 4.6, 6, 'F2 C3 A3', 24, 'F1'); n(a[24] + .2, 4.4, SLO, 'E3', 18)
# ---- linjalen
F.legg(a[25] + 2.0, F.slag(.12, 200, 2000, 30), .03); t0 = a[25] + 2.6; dt = (e[25] + .6 - t0) / 21
for i in range(21): x = F.slag(dt * .85, 1700, 6500, 1); F.legg(t0 + i * dt, x * np.sin(np.pi * np.linspace(0, 1, len(x))), .011, -.6 + 1.2 * (i % 13) / 13); n(t0 + i * dt, .5, PI, 'E5' if i % 2 else 'E4', 26)
n(a[25] + 1, 6.4, BAS, 'E2', 28); flate(a[26] - .3, 5, 'A2 E3 C4', 26, 'A1'); flate(a[26] + 4.7, 6, 'D3 F3 A3', 26, 'D2')
for i in range(22): t = a[26] + 2.5 + i * .29; n(t, 1.6, PI, [[81, 79, 76, 74, 72, 71, 69, 67, 64, 62, 60][i % 11] - 12 * (i // 11)], 30); papir(t, .003, r.uniform(-.6, .6), .18)
n(a[27] - .8, 7.4, SLO, 'E3 B3', 22); n(a[27] - .8, 7.4, BAS, 'E2', 28); [n(a[27] + 1.7 + i * .2, 1.5, HARPE, x, 38 - i) for i, x in enumerate('A4 C5 E5 D5 G5 E5 C5 D5 B4 A4 G4 E4 D4'.split())]; mel(e[27] - .2, .5, CEL, 'C4:1 B3:1 A3:3', 34)
# ---- i dag: samme farger, samme toner som da kartet ble til
flate(a[28] - .8, 5, 'F3 C4 A4', 26, 'F2'); flate(a[28] + 4, 4, 'E3 G#3 B3', 26, 'E2'); flate(a[29] - .4, 5, 'A2 E3 C4', 30, 'A1'); flate(a[29] + 4.4, 6.6, 'F3 C4 A4', 34, 'F2'); mel(a[29] + 1.4, .5, FELE, LYS, 40); plukk(a[29] + 1.9, a[30] - 1.4, 'C4 E4 G4 C5 A4 G4 E4 D4 F4 A4 C5 F5 D5 C5 A4 G4', .26, HARPE, 36)
for i, t in enumerate(np.arange(a[30] - 1.4, a[31] - 1.7, .37)): F.dunk(t, .055 if i % 2 == 0 else .035, 92, 62, .7); F.legg(t, F.slag(.07, 120, 900, 45), .012); F.legg(t + .18, F.slag(.09, 4200, 9000, 30), .0055, r.uniform(-.6, .6)); F.legg(t + .22, F.slag(.09, 4200, 9000, 30), .004, r.uniform(-.6, .6))
F.sus(260, 1600, .007, (0, 0), (a[30] - 1.6, 0), (a[30], 1), (a[31] - 2.4, 1), (a[31] - 1.2, 0), (SL, 0), bob=3)
mel(a[31] - .3, .46, PI, PAPIR, 38, opp=-12); n(a[31] - .4, 3.4, SLO, 'F3 A3 C4', 26); n(a[31] + 2.6, 3, SLO, 'G3 B3 D4', 28); hover(a[31] + 2.6, a[31] + 5.2, .006); n(a[31] + 5, 3, SLO, 'A2 E3', 24); n(a[31] - .4, 8, BAS, 'F1', 26)
mel(a[32] - .4, .5, HARPE, 'A3:2 C4:1 E4:3 D4:1 C4:2', 36); z = e[32] - .2; n(a[32], 4.2, SLO, 'F3 A3 C4', 24); n(z, SL - z - .2, SLO, 'G2 D3 G3 B3', 28); n(z, SL - z - .2, BAS, 'G1 G2', 28); mel(z + .2, .4, HARPE, 'B4:1 D5:1 G5:4', 34)
mus = F.orkester(sys.argv[2]); st, env = F.stemme(sys.argv[1], R); ut = np.interp(F.t, [0, .5, SL - 1.6, SL], [0, 1, 1, 0])[:, None]; stille = np.interp(F.t, [0, a[24] + 2.5, a[24] + 4.5, a[25] - .5, a[25], SL], [1, 1, 0, 0, 1, 1])[:, None]; F.fx *= ut * 1.5
F.miks(mus * ut * stille, st, env, sys.argv[3], [('rekka', 0, a[4]), ('kartet', a[4], a[8]), ('retten', a[8], a[11]), ('avtalen', a[11], a[13]), ('veien', a[13], a[16]), ('sletta', a[16], a[19]), ('toget', a[19], a[21]), ('borte', a[21], a[22]), ('rytterne', a[22], a[23]), ('vinter', a[23], a[25]), ('linjalen', a[25], a[27]), ('skolen', a[27], a[28]), ('i dag', a[28], a[30]), ('powwow', a[30], a[31]), ('slutt', a[31], SL)])
