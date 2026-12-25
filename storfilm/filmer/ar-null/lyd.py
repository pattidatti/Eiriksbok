"""Partitur og effekter til År null. python filmer/ar-null/lyd.py <stemme.mp3> <orkester.sf2> <ut.wav>
Alt er nyskrevet. Marimba og små gonger gir klangen fra kambodsjansk skyggeteater. Jentas tema (JENTE) følger nøkkelen: marimba når døra låses, cello på veien, obo på
rismarkene, harpe når ofrene får navn, og marimba igjen når nøkkelen går videre. Ved «år null» og når de 17 000 går inn, er det ingen musikk."""
import json, sys, numpy as np; from pathlib import Path
H = Path(__file__).resolve().parent; sys.path.insert(0, str(H.parent.parent / 'motor')); import lyd as L; from lyd import *
EKSTRA = (('marimba', 12, .8, -.1), ('obo', 68, .42, .15), ('floyte', 73, .4, -.25))
for k, p, n, a in EKSTRA: L.PROG[k] = p; L.NIV[k] = n; L.PAN[k] = a
d = json.load(open(H / 'data/tidslinje.json')); R, SL = d['replikker'], d['slutt']; a = [r['start'] for r in R]; e = [r['slutt'] for r in R]; F = Film(SL, 17); n, mel, r = F.n, F.mel, F.r
JENTE = 'A3:1 C4:1 D4:2 F4:1 D4:1 C4:2 A3:1 G3:1 A3:3'; SVAR = 'D4:1 F4:1 G4:2 A4:1 G4:1 F4:1 D4:1 C4:1 D4:3'; LYS = 'A3:1 C4:1 D4:2 F4:1 G4:1 A4:2 G4:1 F4:1 G4:3'
def flate(t, d_, ak, v=36, bas=None, i=SLO): n(t, d_, i, ak, v); bas and n(t, d_, BAS, bas, v + 4)
def gong(t, g=.05, f=98, p=0): q = np.arange(int(5 * SR)) / SR; F.legg(t, sum(np.sin(2 * np.pi * f * k * q + .2 * np.sin(q * 5)) * w * np.exp(-q * c) for k, w, c in ((1, 1, .8), (1.51, .5, 1.2), (2.02, .45, 1.5), (2.74, .25, 2.4), (3.9, .12, 4))) * np.minimum(1, q * 60), g, p)
def skritt(t0, t1, dt, g, lo=70, hi=420, spre=.3):
    t = t0
    while t < t1: F.legg(t + r.uniform(-.025, .025), F.slag(.11, lo, hi, 38), g * r.uniform(.6, 1), r.uniform(-spre, spre)); t += dt
def plukk(t, til, toner, steg, ins, v):
    N = [T(x)[0] for x in toner.split()]; i = 0
    while t < til - .05: n(t, steg * 1.8, ins, [N[i % len(N)]], v + (5 if i % 4 == 0 else 0)); t += steg; i += 1
def natt(t0, t1, g=.0022):
    t = t0
    while t < t1: f = r.choice([3900, 4300, 4700]); p = r.uniform(-.8, .8); [F.legg(t + j * .055, np.sin(2 * np.pi * f * (q := np.arange(int(.035 * SR)) / SR)) * np.sin(np.pi * q / .035) ** 2, g, p) for j in range(int(r.integers(3, 7)))]; t += r.uniform(.25, .7)
# ---- byen: morgen og glede, helt til ordren kommer
F.sus(90, 700, .006, (0, 0), (2, .8), (a[1], .6), (a[3], .4), (a[3] + 1.5, 0), bob=.4); F.sus(350, 1500, .007, (a[0] + 1, 0), (e[0], .5), (a[1] + 2, 1), (a[2], .9), (a[3] - .5, .7), (a[3] + .8, 0), bob=3.5)
gong(.7, .04); n(.6, 8, BAS, 'D2 A2', 28); n(2, 7, SLO, 'D3 A3', 24); mel(3.2, .5, 'floyte', LYS, 30, opp=12); S_ = .27
plukk(e[0] + .2, a[3] - .2, 'D4 A3 F4 A3 C4 G3 E4 G3 D4 A3 F4 A3 G4 C4 A4 C4', S_, 'marimba', 40); plukk(e[0] + .2, a[3] - .2, 'D3 A2 C3 A2', S_ * 4, PIZZ, 42); mel(a[1] - .4, S_ * 2, 'floyte', SVAR + ' ' + LYS, 36, opp=12); mel(a[2] - .2, S_ * 2, FELE, LYS, 36); flate(a[1], a[2] - a[1], 'D3 A3 F4', 28); flate(a[2], 6, 'F3 C4 A4', 30, 'F2'); skritt(a[1] - 1, a[3] + 2, .27, .012, 80, 600)
F.dunk(a[3] - .1, .07); n(a[3] - .1, 5.6, BAS, 'D2 Eb2', 40); n(a[3] + .3, 5.4, TREM, 'D3 A3', 28); F.sus(500, 2400, .004, (a[3], 0), (a[3] + .3, 1), (e[3], .8), (e[3] + .3, 0), bob=8); n(a[4], 6, SLO, 'Bb2 F3', 30); n(a[4], 6.4, BAS, 'Bb1', 36)
# døra låses: to klikk, og temaet for første gang
for t, g in ((a[4] + 3.9, .03), (a[4] + 4.15, .045)): F.legg(t, F.slag(.07, 1400, 6000, 60), g, .1); F.legg(t, F.slag(.1, 180, 700, 40), g, .1)
mel(e[4] - .5, .5, 'marimba', JENTE, 50, opp=12); n(e[4] - .4, 6, SLO, 'D3 A3', 24); n(e[4] + .2, 3, KLOKKE, 'A5', 26)
# ---- veien: skritt i bassen, temaet i cello
skritt(e[4] + 2.6, a[6] + 1.2, .2, .012, 60, 380, .7)
for i, t in enumerate(np.arange(a[5] - .6, a[6], 1.1)): F.dunk(t, .022, 58, 40, 1.1); n(t, 1, BAS, 'D2' if i % 2 == 0 else 'A1', 38)
flate(a[5] - .4, 3.6, 'D3 F3 A3', 30); flate(a[5] + 3.2, 3.6, 'Bb2 D3 F3', 30); flate(a[5] + 6.8, 4.2, 'G2 D3 Bb3', 30); mel(a[5] - .2, .72, CEL, JENTE, 46); mel(e[5] - .6, .62, FELE, 'A4:1 C5:1 D5:2 C5:1 A4:3', 34)
# ---- himmelen: vind, fugler, tre dager og så alle de andre
F.sus(200, 1000, .007, (a[6], 0), (a[6] + 2, 1), (a[7], .6), (a[8], .3), (a[9], 0), bob=.3); t0 = a[6] + 2
for i in range(3): n(t0 + i * .45, 3, KLOKKE, 'D5', 44); F.klokke(t0 + i * .45, .012, -.3 + .1 * i)
for i in range(20): u = (((i + .5) * 68) / 1357) ** (1 / 1.7); t = t0 + 1.7 + u * 5.2; n(t, 1.2, 'marimba', [62 + [0, 3, 5, 7, 10][i % 5] + 12 * (i // 10)], 28 + i); n(t, 1.6, HARPE, [50 + [0, 3, 5, 7, 10][i % 5] + 12 * (i // 10)], 26 + i // 2)
n(t0 + 1.6, 5.4, SLO, 'D3 A3 C4', 26); n(t0 + 3.4, 4, KOR, 'D3 A3', 28); n(a[7] - .2, 4.5, SLO, 'E3 A3', 24); mel(a[7] + .4, .7, 'floyte', 'E4:1 G4:1 A4:3', 26)
# ---- plata
n(a[8] - .6, 6.4, BAS, 'D2 D3', 40)
for i, t in enumerate(np.arange(a[8] - .3, a[9] - .6, .54)): F.dunk(t, .02, 66, 45, .7); F.legg(t, F.slag(.05, 900, 3500, 60), .004); n(t, .3, PIZZ, 'D3' if i % 4 else 'A2', 34)
F.sus(38, 170, .030, (a[9] + .2, 0), (a[9] + 2.6, 1), (a[9] + 4.6, .8), (a[9] + 6.5, 0), bob=6); n(a[9], 6, TREM, 'D3 Eb3', 26); n(a[9], 9, BAS, 'D2', 34); [F.dunk(a[9] + 3.3 + i * .4, .035, 52, 26, 1.8) for i in range(5)]; mel(e[9] - 2.4, .5, CEL, 'D3:1 F3:1 G3:1 A3:3', 42)
plukk(a[10] - .3, a[11] + .3, 'D4 A3 F4 A3 C4 G3 E4 G3', S_, 'marimba', 36); plukk(a[10] - .3, a[11] + .3, 'D3 A2 C3 A2', S_ * 4, PIZZ, 36); F.sus(400, 1700, .005, (a[10] - .4, 0), (a[10] + .6, 1), (a[11] + .3, .8), (a[11] + 1.5, 0), bob=3.5)
F.sus(300, 3200, .016, (a[11] + .3, 0), (a[11] + .8, 1), (a[11] + 2.1, .7), (a[11] + 2.6, 0)); gong(a[11] + 3.2, .08, 73); n(a[11] + 3.2, 6, BAS, 'D1 D2', 30)
F.sus(1500, 6000, .0045, (a[12] - .6, 0), (a[12] + .4, 1), (a[12] + 3, .5), (a[13], 0), bob=7)
for t, x in ((a[12] + 2.2, 'A2'), (a[12] + 2.75, 'G2'), (a[12] + 4.9, 'D2')): n(t, 4, PI, x, 46); F.dunk(t, .025, 60, 35, 1.4)
n(a[12], 9, SLO, 'D3 A3', 22)
# ---- rismarkene: samme fire toner om og om igjen
plukk(a[13] - 1, a[15] - .4, 'D3 F3 D3 G3', .56, 'marimba', 34); n(a[13], 9, BAS, 'D2 A2', 28); F.klukk(a[12] + 4, a[15] - .5, 46); mel(e[13] - .8, .62, 'obo', JENTE, 34, opp=12); flate(e[13] - .6, 5, 'D3 A3', 24)
flate(a[14], 3.6, 'Bb2 F3 D4', 28, 'Bb1'); flate(a[14] + 3.6, 3.4, 'G2 D3 Bb3', 28, 'G1'); flate(a[14] + 7, 3.2, 'A2 E3', 26); mel(a[14] + .9, .66, CEL, 'A3:1 C4:1 D4:2 F4:1 D4:1 C4:2', 44); skritt(a[14] + .9, a[14] + 5.2, .22, .009, 200, 1100)
n(a[15] - .5, 9.6, BAS, 'D1 D2', 46); n(a[15] + .2, 8, TREM, 'D2 Ab2', 32); n(a[15] + .4, 7.6, HORN, 'D2', 34); gong(a[15] + .6, .06, 65); n(a[16], 7, TREM, 'D3 Eb3', 26); n(a[16] - .2, 7, BAS, 'Bb1', 42); F.dunk(a[16] + 3.4, .05)
# ---- natta: tre ting i jorda, og så hendene til faren
natt(a[17] - .5, a[18] + 3); F.sus(120, 600, .004, (a[17] - 1, 0), (a[17] + 1, 1), (a[19], .8), (a[20], 0), bob=.3)
for q, x in ((.6, 'A4'), (1.05, 'F4'), (1.6, 'D4')): n(a[17] + q - .2, 4.5, KLOKKE, x, 40); n(a[17] + q - .2, 4, HARPE, x, 38)
n(a[17], 8.6, SLO, 'D3 F3', 22); mel(a[17] + 3.2, .74, FELE, 'A4:1 C5:1 D5:2 C5:1 A4:3', 30); [F.legg(a[17] + 4.8 + i * .36, F.slag(.24, 250, 1500, 14), .010, .25) for i in range(4)]; n(e[17] + 1.7, 3, PI, 'D3', 34)
# ---- skolen
n(a[18] - .4, 5, HARPE, 'F4 A4', 26); n(a[18], 7.6, BAS, 'D2', 34); n(a[18] + 2.4, 5.6, SLO, 'D3 Eb3', 26); F.legg(a[18] + 2.9, F.slag(.5, 300, 3000, 9), .022); F.dunk(a[18] + 3.0, .05)
for i in range(34): F.legg(a[18] + 4.9 + i * .083, F.slag(.07, 260, 1900, 55), .0085 * r.uniform(.5, 1), r.uniform(-.5, .5))
skritt(a[19] - 1.4, a[19] + 3.6, .19, .012, 60, 420, .6); n(a[19] - .6, 4.2, BAS, 'D1 D2', 30)
for i in range(7): t = a[19] + 3.2 + i * .62 + .1; n(t, 3.2, KLOKKE, ['D5', 'F5', 'G5', 'A5', 'C6', 'D6', 'F6'][i], 40); F.klokke(t, .010, -.4 + i * .13)
n(a[19] + 4, 6, SLO, 'D3 A3', 22)
# ---- arkivet
def lukker(t, g, p=0): F.legg(t, F.slag(.03, 1800, 7000, 90), g, p); F.legg(t + .07, F.slag(.05, 700, 3500, 60), g * .7, p)
lukker(a[20] + .35, .045); [lukker(a[20] + 1.3 + i * .42 + r.uniform(0, .1), .016, r.uniform(-.7, .7)) for i in range(9)]; [F.legg(a[20] + 2.4 + i * .17, F.slag(.13, 2500, 8000, 10) * np.sin(np.pi * np.linspace(0, 1, int(.13 * SR))), .005 * r.uniform(.5, 1), .2) for i in range(17)]
n(a[20], 8.4, BAS, 'D2', 30); n(a[20] + 1, 7, CEL, 'D3 A2', 28)
mel(a[21], .5, HARPE, JENTE + ' ' + SVAR, 42, opp=12); flate(a[21], 2.8, 'Bb2 F3 D4', 30); flate(a[21] + 2.8, 2.8, 'F3 C4 A4', 34, 'F2'); flate(a[21] + 5.6, 3.8, 'C3 G3 E4', 36, 'C2'); n(a[21] + 3.4, 6, KOR, 'F3 A3 C4', 34)
# ---- slutten på regimet
F.sus(120, 700, .007, (a[22] - 1, 0), (a[22] + 1, 1), (e[22], .7), (a[23], .2), (a[24], 0), bob=.4); skritt(a[22] - .5, e[22] + 1, .24, .012, 70, 500); flate(a[22] - .4, 3.8, 'D3 A3 F4', 30, 'D2'); flate(a[22] + 3.4, 4, 'G2 D3 Bb3', 30, 'G1'); mel(a[22], .72, HORN, 'D3:2 F3:1 G3:1 A3:4 G3:2', 36)
n(a[23] - .3, 4.2, SLO, 'D3 A3', 24); g0 = a[23] + 3.8; gong(g0, .05, 87); n(g0, 3, KLOKKE, 'D5', 44); n(g0, 7.4, KOR, 'D3 F3 A3', 42); n(g0 + .4, 7, SLO, 'Bb2 F3 D4', 34); n(g0 + .2, 7.4, BAS, 'Bb1', 36)
mel(a[24] + .4, .8, CEL, JENTE, 46); flate(a[24], 4, 'G2 D3 Bb3', 26); flate(a[24] + 4, 4.4, 'A2 E3', 26, 'A1')
F.klukk(a[25] - 1, a[26] - 1, 40); mel(a[25] + .2, .62, 'obo', SVAR, 34, opp=0); flate(a[25], 5, 'D3 A3', 24); n(a[25] + 5, 5.4, BAS, 'D2', 32); n(a[25] + 5, 5, SLO, 'D3 Eb3', 22); n(e[25] - 1.2, 4.6, PI, 'D2 A2', 44); gong(e[25] - 1.2, .045, 73)
for i, x in enumerate(('A2', 'G2', 'F2')): n(a[26] + 1 + i * .4, 5, PI, x, 42)
n(a[26] + .4, 6.4, BAS, 'D2', 30); n(a[26] + 3.4, 4.8, FELE, 'A4', 26); n(a[26] + 3.2, 4, PI, 'D3', 34)
# ---- i dag
F.sus(300, 1600, .004, (a[27] - 1, 0), (a[27] + 1, 1), (SL - 3, .7), (SL, 0), bob=.4)
for i in range(13): t = r.uniform(a[27], SL - 4); p = r.uniform(-.7, .7); f0 = r.uniform(2400, 3700); [F.legg(t + j * .12, np.sin(2 * np.pi * np.cumsum(f0 + 600 * np.sin((q := np.arange(int(.08 * SR)) / SR) * 55 + j)) / SR) * np.sin(np.pi * q / .08) ** 2, .0040, p) for j in range(int(r.integers(2, 5)))]
flate(a[27] - .6, 5.4, 'F3 C4 A4', 28, 'F2'); mel(a[27], .5, 'marimba', LYS, 40, opp=12); flate(a[28] - .4, 4.6, 'D3 A3', 26, 'D2'); n(a[28] + 1, 4, HARPE, 'D4 A4', 28); n(e[28] - 4.4, 5, BAS, 'D1 D2', 32); n(e[28] - 2, 3.6, SLO, 'D3 Eb3', 22)
mel(a[29] - .2, .62, 'marimba', JENTE, 46, opp=12); flate(a[29], 3.6, 'Bb2 F3 D4', 28, 'Bb1'); flate(a[29] + 3.6, 3.4, 'F3 C4 A4', 32, 'F2'); z = e[29] + .5; n(z, SL - z - .3, SLO, 'G2 D3 B3', 34); n(z, SL - z - .3, KOR, 'D3 G3 B3', 34); n(z, SL - z - .3, BAS, 'G1 G2', 34); mel(z, .42, HARPE, 'D4:1 G4:1 A4:1 B4:1 D5:4', 38); n(z + 1.9, 3.6, KLOKKE, 'D6', 34)
sp = sum(F.spill(k, sys.argv[2]) for k, *_ in EKSTRA[:1]); bl = sum(F.spill(k, sys.argv[2]) for k, *_ in EKSTRA[1:]); L.PROG = {k: v for k, v in L.PROG.items() if k not in [x[0] for x in EKSTRA]}
sp = filt(sp, 60, 5200, 1); bl = filt(bl, 120, 5200, 1); mus = F.orkester(sys.argv[2]) + sp * .85 + romklang(sp, 3.2, 4600) * .45 + bl * .6 + romklang(bl, 4.2, 4400) * .5
st, env = F.stemme(sys.argv[1], R); ut = np.interp(F.t, [0, .5, SL - 1.8, SL], [0, 1, 1, 0])[:, None]; F.fx *= ut * 1.7
F.miks(mus * ut, st, env, sys.argv[3], [('byen', 0, a[5]), ('veien', a[5], a[6]), ('himmel', a[6], a[8]), ('plata', a[8], a[13]), ('ris', a[13], a[17]), ('natt', a[17], a[18]), ('skolen', a[18], a[20]), ('arkiv', a[20], a[22]), ('fire', a[22], a[25]), ('elv', a[25], a[26]), ('rett', a[26], a[27]), ('i dag', a[27], SL)])
