"""Musikk og effekter til Norgesveldet i broderi. python filmer/norgesveldet/lyd.py <stemme.mp3> <orkester.sf2> <ut.wav>
Nyskrevet tema i dorisk på E. Tråden har sitt eget motiv: tre toner opp og én ned (harpe). Det spilles helt når avtalen holder, og mister toner når riket rakner."""
import json, sys; from pathlib import Path
H = Path(__file__).resolve().parent; sys.path.insert(0, str(H.parent.parent / 'motor')); import lyd as M; from lyd import *
BLOKK, FAG, OBO, LUTT, TROMME, HAKKE = 'blokk fagott obo lutt tromme hakkebrett'.split()
for k, prog, niv, pan in [(BLOKK, 74, .42, .2), (FAG, 70, .5, -.2), (OBO, 68, .3, .25), (LUTT, 24, .7, .25), (TROMME, 116, .7, 0), (HAKKE, 15, .5, -.25)]: PROG[k], NIV[k], PAN[k] = prog, niv, pan
class Teppe(Film):
    def orkester(self, sf2):
        with ThreadPoolExecutor(4) as ex: sp = dict(zip(PROG, ex.map(lambda i: self.spill(i, sf2), PROG)))
        myk = filt(sum(sp[k] for k in (CEL, BAS, SLO, FI, KOR, HORN, TREM, FELE, BLOKK, FAG, OBO)), 28, 6500, 1); pi = filt(sum(sp[k] for k in (PI, HARPE, PIZZ, KLOKKE, LUTT, TROMME, HAKKE)), 45, 5600, 1)
        return myk * .62 + pi * .85 + romklang(myk, 3.2) * .48 + romklang(pi, 3.2, 4200) * .5
TL = json.load(open(H / 'data/tidslinje.json')); R = TL['replikker']; SL = TL['slutt']; F = Teppe(SL, 12); n, mel, r = F.n, F.mel, F.r
N = lambda i: R[i]['start']
E = lambda i: R[i]['slutt']
def flate(t, d, ak, v=40, bas=None, i=SLO): n(t, d, i, ak, v); bas and n(t, d, BAS, bas, v + 6)
def rekke(t0, t1, akk, v=38, i=SLO):
    d = (t1 - t0) / len(akk)
    for k, (a, b) in enumerate(akk): flate(t0 + k * d, d * 1.08, a, v, b, i)
def plukk(t0, t1, ak, steg, v=40, ins=HARPE, opp=0):
    t, k, d = t0, 0, (t1 - t0) / len(ak)
    while t < t1 - .05: w = T(ak[min(len(ak) - 1, int((t - t0) / d))]); n(t, steg * 2.2, ins, [w[[0, 2, 1, 3, 2, 1][k % 6] % len(w)] + opp], v - 4 * (k % 3 > 0)); t += steg; k += 1
def tromme(t0, t1, takt, m, v=56):
    t = t0
    while t < t1:
        for a, x, w in m:
            if t + a * takt < t1: n(t + a * takt, .5, TROMME, x, int(v * w))
        t += takt
TEMA = 'E4:1 B4:1.5 A4:.5 G4:1 F#4:1 A4:1.5 G4:.5 E4:2'; SVAR = 'B4:1 D5:1.5 C#5:.5 B4:1 A4:1 G4:.5 F#4:.5 E4:3'; TRAAD = 'E4:.5 G4:.5 B4:1 A4:2'; DUR = 'E4:1 B4:1.5 A4:.5 G#4:1 F#4:1 A4:1.5 B4:.5 E5:3'
EM, D_, A_, G_, C_, HM = ('E3 B3 E4 G4', 'E2'), ('D3 A3 D4 F#4', 'D2'), ('A2 E3 A3 C#4', 'A1'), ('G2 D3 G3 B3', 'G1'), ('C3 G3 C4 E4', 'C2'), ('B2 F#3 B3 D4', 'B1'); EM_ = 'E3 B3 E4 G4'
# 1 tinget
n(.3, 11, CEL, 'E2 B2', 30); mel(.6, .66, HARPE, TEMA, 46); rekke(6.5, N(2) - .3, [EM, D_, EM], 32); mel(N(1), .7, OBO, SVAR, 30); n(N(2), 3.4, TREM, 'E3 F3', 34); n(N(2), 3.2, BAS, 'E1', 40); tromme(N(2) + .2, E(2), .9, [(0, 'D2', 1), (.5, 'D2', .5)], 38)
n(N(3) + .7, 2.4, KOR, 'E4 B4', 40); mel(N(3) + .7, .6, HARPE, TRAAD, 48)
# tråden over havet
a, b = E(3) + .2, N(4) + .2; tromme(a, b, 1.1, [(0, 'D2', 1), (.33, 'A2', .4), (.66, 'A2', .55)], 50); rekke(a, b, [EM, D_, A_, EM], 44); mel(a, .55, FELE, 'E4:1 B4:1.5 A4:.5 G4:1 F#4:1 A4:1.5 B4:.5 E5:3', 52); mel(a, .55, BLOKK, 'E4:1 B4:1.5 A4:.5 G4:1 F#4:1 A4:1.5 B4:.5 E5:3', 36, 12)
# 2 gutten, striden og kronen
plukk(N(4) + .4, E(4) + .6, [EM_, 'D3 A3 D4 F#4'], .3, 30, LUTT); mel(N(4) + .4, .5, BLOKK, 'E5:1 F#5:.5 G5:.5 B5:1 A5:1 G5:2', 28)
n(N(5), 4.2, TREM, 'E3 Bb3', 42); n(N(5), 4.2, BAS, 'E1 E2', 48); tromme(N(5), N(5) + 4.2, .77, [(0, 'D2', 1), (.4, 'D2', .5), (.7, 'D2', .6)], 54); flate(N(5) + 4.5, N(6) - N(5) - 4.5, 'E3 B3 E4', 34, 'E2')
for k, (ak, bs) in enumerate([EM, A_, D_]): flate(N(6) - .2 + k * 1.2, 1.35, ak, 46, bs); n(N(6) - .2 + k * 1.2, 1.3, HORN, ak.split()[1] + ' ' + ak.split()[3], 42)
n(N(6) + 2.2, 1.6, KLOKKE, 'E6', 26); n(N(6) + 2.2, 2.4, KOR, 'E4 G#4 B4', 46); mel(N(6) + 3.5, .6, HORN, 'E3:1 B3:2 A3:1 B3:2', 42)
# kappen blir havet
a, b = E(6) + .2, N(7) + 1; rekke(a, b, [('E3 B3 E4 G#4', 'E2'), ('A2 E3 A3 C#4', 'A1'), ('E3 B3 E4 G#4', 'E2')], 48); mel(a, .56, FI, DUR, 48, 12); mel(a, .56, HORN, DUR, 44); n(a, .8, TROMME, 'D2', 60); plukk(a, b, ['E3 B3 E4 G#4', 'A3 C#4 E4 A4', 'E3 B3 E4 G#4'], .17, 34, HARPE, 12)
# 3 øyene, én tråd om gangen
rekke(N(7) + 1, N(9) - .3, [EM, D_, G_, A_, EM], 30)
for k, d in enumerate([.1, 1.0, 2.4, 3.2, 4.5]): mel(N(8) + d, .3, HARPE, ['E4:1 B4:2', 'G4:1 D5:2', 'A4:1 E5:2', 'B4:1 F#5:2', 'E4:1 G5:2'][k], 42)
a, b = N(9) - .2, N(11) - .5; rekke(a, b, [C_, G_, D_, EM, C_, D_, ('E3 B3 E4 G#4', 'E2')], 42); mel(a + .5, .68, FI, 'E4:1 B4:2 A4:1 G4:1 A4:1 B4:2 D5:1 C5:1 B4:1 G4:2 A4:1 B4:3', 40, 12); mel(N(10) + .2, .5, HORN, DUR, 46); tromme(N(10), b, 1.2, [(0, 'D2', 1), (.5, 'A2', .5)], 44)
n(N(11), 6, CEL, 'E2 B2', 30); mel(N(11) + 3.7, .55, HARPE, TRAAD, 46)
# 4 avtalen: varmt og jordnært
a, b = N(12) - 1.2, E(15) + 1; ak = [EM, G_, D_, A_] * 4; rekke(a, b, ak, 26); plukk(a, b, [x[0] for x in ak], .33, 30, LUTT); mel(N(13) + 5.4, .5, BLOKK, 'B4:1 E5:2 D5:1 B4:1 A4:1 B4:2 G4:1 A4:1 F#4:1 E4:3', 36, 12); mel(E(13) + .6, .5, HAKKE, 'E5:1 F#5:.5 G5:.5 B5:1 A5:1 G5:.5 F#5:.5 E5:2', 34); tromme(N(13) + 5.4, N(14) - .4, .99, [(0, 'D2', 1), (.5, 'A2', .5)], 40)
mel(E(14) + .2, .5, FELE, 'G4:1 A4:1 B4:1 D5:1 B4:2', 32); mel(N(15) + .4, .5, HARPE, TRAAD, 46); mel(E(15) - .2, .55, HARPE, 'E5:.5 G5:.5 B5:1 A5:1 E5:3', 40); n(E(15), 3.4, KOR, 'E4 G#4 B4', 38)
# 5 havet er stort
a, b = N(16) - .4, N(18) - 1.6; rekke(a, b, [EM, D_, EM, C_, G_, EM], 30); mel(N(16) + .4, .8, CEL, 'E3:1 B3:2 A3:1 G3:1 F#3:1 A3:2 E3:3', 34); mel(E(16) + .4, .7, FELE, SVAR, 34); mel(E(17) + .2, .55, KLOKKE, 'B5:1 E6:1 D6:1 B5:2', 22)
# kranglen og brevet som kom for sent
t = N(18) - .3; k = 0
while t < N(18) + 3.6: x = 'E3 F#3 G3 E3 B3 A3 G3 F#3'.split()[k % 8]; n(t, .2, FAG, x, 42); n(t, .25, PIZZ, x, 36); t += .24; k += 1
plukk(N(18) + 3.8, E(18), [EM_, 'A2 E3 A3 C#4', 'E3 B3 E4 G#4'], .24, 32, LUTT); mel(E(18) + .3, .32, FAG, 'E3:1 G3:1 F#3:1 -:1 D#3:1 -:1 E3:3', 42); mel(E(18) + .3, .32, PIZZ, 'E4:1 G4:1 F#4:1 -:1 D#4:1 -:1 E4:2', 40); rekke(N(19) - 1.4, N(20) - .4, [G_, D_, EM], 32); mel(N(19), .5, BLOKK, SVAR, 30)
# 6 flåten vestover
a, b = N(20) - .3, N(22) - .4; n(a, N(21) - a, TREM, 'E3 B3', 32); n(a, N(21) - a, BAS, 'E1', 40); tromme(N(21) - .2, b, .8, [(0, 'D2', 1), (.375, 'D2', .45), (.5, 'A2', .6), (.75, 'A2', .45)], 54); rekke(N(21) - .2, E(21), [EM, D_, C_, HM], 42); mel(N(21), .42, HORN, 'E3:1 B3:1.5 A3:.5 G3:1 F#3:1 A3:1.5 B3:.5 E4:3', 50); n(E(21), 4.6, TREM, 'C3 F#3 B3', 48); n(E(21), 4.4, BAS, 'C2', 50)
# Kirkwall: nesten ingenting, og stille når lyset slukker
n(N(22) + 2.2, E(22) + 1.0 - N(22) - 2.2, CEL, 'E2 B2', 28); mel(N(22) + 2.4, .8, HARPE, 'E4:1 B4:1.5 A4:.5 G4:1 F#4:2', 34); mel(E(22) + 2.7, .8, KOR, 'E3:3', 26)
# Magnus
rekke(N(23), N(24) - .3, [G_, D_, C_, D_, G_], 30); mel(N(23) + .3, .6, OBO, 'D5:1 B4:1 G4:1 A4:2 B4:1 G4:2', 30); mel(E(23) + .3, .5, HARPE, 'G4:.5 B4:.5 D5:1 -:1 B4:2', 34)
# 7 det rakner: temaet mister toner
rekke(N(24), N(26) - .4, [EM, HM, EM, C_, HM, EM], 30); mel(N(24) + 1, .5, FAG, 'E2:1 E2:1 G2:1 F#2:1 E2:1 E2:1 A2:1 F#2:1 E2:2 G2:1 F#2:1 E2:2', 44); tromme(N(24) + 1, N(25) + 2.9, 1.0, [(0, 'D2', 1), (.5, 'D2', .4)], 40); n(N(25) + 3.0, .8, TROMME, 'D2', 66); mel(E(25) + .4, .6, FELE, 'E4:1 B4:1.5 -:.5 G4:1 -:1 A4:2', 32)
rekke(N(26), N(27) - .3, [C_, EM, HM], 26); mel(N(26) + .4, .6, HARPE, 'E4:1 -:1.5 A4:.5 G4:1 -:1 A4:1.5 -:.5 E4:2', 36)
rekke(N(27), N(28) - .5, [EM, C_, G_, D_, EM], 26); n(N(27) + 3.2, .6, PIZZ, 'E3 B3', 46); n(N(27) + 4.2, .6, PIZZ, 'D3 A3', 46); mel(N(27) + 6, .8, OBO, 'B4:1 A4:1 G4:2 F#4:1 E4:3', 28); mel(E(27) + .3, .7, HARPE, 'E4:1 B4:2 -:1 A4:2', 34)
n(N(28), E(28) - N(28) + 1, CEL, 'E2 B2', 28); [n(N(28) + .4 + k * 1.0, .7, PIZZ, x, 44) for k, x in enumerate(('B3', 'G3', 'E3'))]
a = E(28) + .3; rekke(a, N(30) - .4, [C_, G_, A_, EM], 34); mel(a, .72, CEL, 'E3:1 B3:1.5 A3:.5 G3:1 F#3:1 A3:1.5 G3:.5 E3:2', 40); mel(a + 5.6, .62, FELE, SVAR, 34)
n(N(30) - .3, 4, CEL, 'E3', 24); mel(E(30) + .3, .7, HARPE, 'E4:.5 G4:.5 B4:4', 38); n(E(30) + .5, 4.4, SLO, 'E3 B3', 22)
# ---------- effekter
q_ = lambda d: np.arange(int(d * SR)) / SR
def traad(t, d=.16, g=.014, p=0): x = filt(r.standard_normal(int(d * SR)), 900, 3800); u = q_(d) / d; F.legg(t, x / x.std() * np.sin(np.pi * u) ** 1.4 * (.6 + .4 * np.sin(u * 95)), g, p)
def sy(a, b, hver=.24, g=.012):
    t = a
    while t < b: traad(t, .13, g * r.uniform(.6, 1.1), r.uniform(-.3, .3)); t += hver * r.uniform(.85, 1.15)
def tre(t, g=.1, f=180, p=0): d = .35; F.legg(t, np.sin(2 * np.pi * f * q_(d)) * np.exp(-q_(d) * 22) + .5 * F.slag(d, 300, 1800, 28), g, p)
def pling(t, f=1900, g=.02, p=0): F.legg(t, sum(np.sin(2 * np.pi * f * m * q_(1.2)) * a * np.exp(-q_(1.2) * d) for m, a, d in [(1, 1, 5), (2.42, .5, 8), (4.1, .3, 12)]), g, p)
def stoff(a, d, g=.03): x = filt(r.standard_normal(int(d * SR)), 110, 1300); u = q_(d) / d; F.legg(a, x / x.std() * np.sin(np.pi * u) ** 1.2 * (1 + .5 * np.sin(q_(d) * 23)), g)
def ryk(t, g=.05): F.legg(t, F.slag(.09, 700, 5200, 40), g); traad(t + .03, .5, g * .4)
sy(.5, 4.6); sy(E(6) + .4, E(6) + 4.2, .16); sy(N(8) + .1, N(8) + 5, .2, .009); sy(N(9) + .3, N(9) + 5.1, .15, .011); sy(N(15) + .5, N(15) + 1.8, .16)
stoff(N(6) + 3.6, 2.0); stoff(E(6) + .6, 3.2, .022); stoff(E(28) + .2, 3.6, .022)
# vann, vind og folk
F.sus(180, 1100, .012, (0, 0), (N(2) - 1, 0), (N(2) + .6, .8), (N(3), .2), (E(3) + .5, .4), (E(3) + 2.5, 1.2), (N(4), .3), (N(5), 0), (N(12) - .5, 0), (N(12) + .5, .5), (N(13) + 6, 1), (E(15) + 1, .6), (N(16) + 1, .45), (N(18) - 1, .4), (N(18), .5), (N(19), .2), (N(21), .5), (E(21) + 1.5, 1.5), (N(22) + 2.4, 0), (N(23) - .5, 0), (N(23) + 1, .3), (N(27), .3), (N(28), .2), (N(30) - 3, .2), (N(30), 1), (SL, .8), bob=3)
F.sus(300, 900, .010, (0, .5), (N(2), .5), (N(3), .3), (N(4), 0), (N(17) + 3, 0), (N(17) + 5, 1.1), (N(18) - 1, 0), (E(21), .1), (E(21) + 1.5, 1.4), (N(22) + 3.5, .55), (E(22) + 3.4, .5), (N(23), 0), (N(30) - 1, 0), (N(30) + .5, .9), (SL, .9), bob=.8)
for t in (2.8, 8.2, N(2) + 1, N(12) + 1, N(13) + 7, N(18) + 1, N(30) + .6, E(30) + 1.4): F.maake(t, r.uniform(-.5, .5), .005)
[F.legg(N(3) + .75 + i * .17, F.slag(.22, 180, 900, 14), .016, -.5 + i * .2) for i in range(6)]
F.klukk(E(3) + 1, N(4) - .5, 14); F.klukk(N(13) + 5.5, N(14) + 3, 18); F.klukk(N(24) + 1, N(25) + 2, 14); F.klukk(N(30), SL - .5, 8)
t = N(5) + .3
while t < N(5) + 4.2: pling(t, r.uniform(1300, 1900), .020, r.uniform(-.5, .5)); F.legg(t, F.slag(.12, 900, 5000, 40), .022, r.uniform(-.5, .5)); t += r.uniform(.42, .7)
[tre(E(5) + .7 + j * .42, .026, 95, -.4 + j * .06) for j in range(7)]; pling(N(6) + 2.2, 2100, .02)
[tre(N(14) + 3.2 + .8 + j * .4, .06, [90, 100, 140, 120][j], .2) for j in range(4)]; [tre(N(14) + 6.5 + j * .34, .045, 170 + 9 * j, .35) for j in range(7)]; F.dunk(N(12) + 2.1, .05, 90, 60, .4); F.dunk(N(13) + 1, .06, 90, 55, .4)
for t in (N(18) + .6, N(18) + 2.1, E(18) + .9, E(18) + 2.6): # sauene
    q = q_(.55); F.legg(t, filt(((np.sign(np.sin(2 * np.pi * 330 * q + 2.2 * np.sin(2 * np.pi * 9 * q)))) * np.sin(np.pi * q / .55) ** .7)[:, None], 500, 2100)[:, 0], .010, r.uniform(-.4, .4))
[tre(N(18) + 5.2 + j * .26, .026, 100, .5 - j * .04) for j in range(8)]
a = N(22) + 2.6
while a < E(22) + 1: F.legg(a, F.slag(.06, 1200, 5000, 60), r.uniform(.003, .009), .2); a += r.uniform(.12, .5)
F.legg(E(22) + 1.1, F.slag(.7, 900, 4200, 7), .02, .2)
[pling(N(23) + 4.4 + i * .16, f, .012, .2) for i, f in enumerate(r.uniform(2700, 3700, 12))]; [pling(N(27) + 6.7 + i * .14, f, .010, .4) for i, f in enumerate(r.uniform(2700, 3700, 10))]
for t in (N(23) + 2.6, N(23) + 3.4, N(27) + 3.2, N(27) + 4.2, N(28) + .6, N(28) + 1.6, N(28) + 2.4): ryk(t)
sy(N(28) + .4, N(28) + 5, .09, .013)
stem, env = F.stemme(sys.argv[1], R); mus = F.orkester(sys.argv[2]) * F.kurve((0, 1), (E(22) + .9, 1), (E(22) + 1.3, .12), (E(22) + 2.6, .12), (N(23) - .3, 1), (SL - 1.5, 1), (SL - .05, 0)); F.fx *= F.kurve((0, 1.6), (SL - 1.2, 1.6), (SL - .05, 0))
F.miks(mus, stem, env, sys.argv[3], [('tinget', 0, E(3)), ('tråden', E(3), N(4)), ('kongen', N(4), E(6)), ('kappen', E(6), N(7)), ('øyene', N(7), E(11)), ('avtalen', N(12), E(15)), ('havet', N(16), E(17)), ('brevet', N(18), E(19)), ('flåten', N(20), E(21)), ('Kirkwall', N(22), N(23)), ('Magnus', N(23), N(24)), ('rakner', N(24), E(27)), ('slutt', N(28), SL)])
