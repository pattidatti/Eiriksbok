# Én melodi i dorisk, nyskrevet, følger boka gjennom hele filmen: munkene synger den om natta, lutten har den i skriverommet, strykerne bærer den gjennom århundrene,
# celloen har den når bøkene forsvinner, og harpa finner den igjen på slutten. Bjella slår til 1536. Da blir den stille, og kommer tilbake med ett slag helt til slutt.
import json, sys, numpy as np; from pathlib import Path; H = Path(__file__).parent; sys.path.insert(0, str(H.parent.parent / 'motor')); import lyd as L; from lyd import *
for k, p, n, a in (('orgel', 19, .42, 0), ('blokk', 74, .5, -.25), ('lutt', 24, .8, .2), ('mann', 52, .5, 0)): L.PROG[k] = p; L.NIV[k] = n; L.PAN[k] = a
d = json.load(open(H / 'data/tidslinje.json')); R, SL = d['replikker'], d['slutt']; a = [r['start'] for r in R]; e = [r['slutt'] for r in R]; F = Film(SL)
TEMA = 'D4:2 F4:1 E4:1 D4:1 C4:1 D4:2 F4:1 G4:1 A4:2 G4:1 F4:1 E4:2 F4:1 E4:1 D4:1 C4:1 D4:3'; TEMA2 = 'A4:2 C5:1 B4:1 A4:1 G4:1 A4:2 F4:1 G4:1 A4:1 F4:1 E4:2 D4:3'
LYST = 'D4:2 F#4:1 E4:1 D4:1 E4:1 F#4:2 G4:1 A4:1 B4:2 A4:1 G4:1 F#4:2 E4:1 F#4:1 D4:3'
AK = {'Dm': 'D3 A3 F4', 'C': 'C3 G3 E4', 'F': 'F2 C3 A3', 'G': 'G2 D3 B3', 'Am': 'A2 E3 C4', 'D': 'D3 A3 F#4', 'Bb': 'Bb2 F3 D4', 'A': 'A2 E3 C#4', 'Bm': 'B2 F#3 D4', 'Gm': 'G2 D3 Bb3', 'Em': 'E2 B2 G3'}
def teppe(t, lengder, navn, ins, v):
    for x in navn.split(): F.n(t, lengder * 1.08, ins, AK[x], v); t += lengder
    return t
def plukk(t, til, navn, steg, ins, v):
    N = navn.split(); i = 0
    while t < til - .05: n = T(AK[N[(i // 6) % len(N)]]); m = [n[0], n[1], n[2], n[1] + 12, n[2], n[1]]; F.n(t, steg * 2.4, ins, [m[i % 6]], v + (4 if i % 6 == 0 else 0)); t += steg; i += 1
def bjelle(t, g=.05, p=.1): F.klokke(t, g, p); F.n(t, 4, KLOKKE, 'D4 D5', 34)
# ---- natta
F.sus(60, 420, .010, (0, 0), (2, 1), (a[3], .8), (a[3] + 3, 0), bob=.25); F.n(.3, e[0] + .6, BAS, 'D2 A2', 26); F.n(2.5, 5, SLO, 'D3 A3', 22); F.mel(1.0, .9, HARPE, 'D4:2 A4:3', 26)
B = a[1] + .35
for i in range(7): bjelle(B + i * 1.745, .055 * .86 ** i)
F.n(a[2] - .6, a[3] - a[2] + 1.5, BAS, 'D2 D3', 34); F.n(a[2] + 1, a[3] - a[2], CEL, 'A2', 34); F.mel(a[2] - .3, .8, PIZZ, 'D3:2 A2:2 C3:2 A2:2 D3:2 A2:2 F3:2 E3:2', 36)
for i, t in enumerate(np.arange(a[2] + 1.0, a[3] + 1.5, .41)): F.legg(t, F.slag(.09, 90, 700 + 200 * (i % 3), 42), .012 + .004 * (i % 2), -.3 + (i % 5) * .12)
sl = .66; q = F.mel(a[3] - .3, sl, 'mann', TEMA, 54, opp=-12); F.mel(q + .1, sl, 'mann', TEMA2, 58, opp=-12); F.n(a[3] + .4, 9.5, 'orgel', 'D2 A2', 28); F.n(a[4] + 1, 7.5, KOR, 'D3 A3', 34); F.n(a[4] + 2, a[5] - a[4] - 3, 'orgel', 'D2 D3 A3', 34)
F.n(e[4] - .4, 2.8, KOR, 'F3 A3 C4', 46); F.n(e[4] + 2.1, 3.2, KOR, 'D3 A3 D4 F4', 52); F.n(e[4] + 1.8, 3.6, SLO, 'D3 A3 D4', 44); F.mel(e[4] + 1.2, .3, HARPE, 'D4:1 F4:1 A4:1 C5:1 D5:1 F5:1 A5:3', 40)
# ---- døgnhjulet: åtte bjeller, en tone for hver bønn
plukk(a[5], a[8] - .4, 'Dm C F Am Dm G', .42, HARPE, 32); teppe(a[5], 5.04, 'Dm F Dm C', SLO, 26); F.mel(a[6] + .2, .55, 'blokk', 'A4:2 C5:1 B4:1 A4:2 -:2 G4:1 A4:1 F4:2 E4:4', 26); F.mel(a[7], .6, CEL, 'D3:3 F3:1 G3:2 A3:4', 38)
for i in (1.5, 2.9, 4.6): F.n(a[6] + i, 2.5, KLOKKE, 'A5', 34)
TI = [2, 3.4, 7, 9, 12, 15, 17.5, 19.4]; SK = 'D5 E5 F5 G5 A5 B5 C6 D6'.split()
for i, h in enumerate(TI): t = a[8] + (h - 2) / 24 * 7; F.n(t, 3.2, KLOKKE, SK[i], 58); F.klokke(t, .014, -.5 + i / 7); F.n(t, a[9] - t - .6, KOR, [T(SK[i])[0] - 24], 24)
F.n(a[8] + .2, 6, 'orgel', 'D2 A2 D3', 26); F.n(a[8] + 6.4, a[9] - a[8] - 6.2, 'orgel', 'G2 D3 B3', 28); F.mel(e[8] + 1, .4, HARPE, 'G4:1 B4:1 D5:1 G5:2 F#5:1 D5:1 B4:1 A4:3', 36)
# ---- skriverommet: lutt, fjær mot ark, vind i vinduet
SK0 = a[11] + 1.2; plukk(a[9], SK0, 'Dm C Dm Am F C Dm G', .47, 'lutt', 34); F.mel(e[9] + .2, .56, 'blokk', 'D5:2 F5:1 E5:1 D5:1 C5:1 D5:3', 26); teppe(a[10], 3.6, 'Am Dm', SLO, 22)
F.sus(300, 1500, .0030, (a[9], 0), (a[10], .6), (a[10] + 2, 1), (a[11], .6), (a[12] + 1, 0), bob=.4)
def fjaer(t0, t1, g=.010):
    t = t0
    while t < t1: n = F.r.uniform(.07, .2); F.legg(t, F.slag(n, 2600, 8200, 7) * np.sin(np.pi * np.linspace(0, 1, int(n * SR))), g * F.r.uniform(.5, 1), .25); t += n + F.r.uniform(.03, .16) + (.35 if F.r.random() < .12 else 0)
fjaer(a[9] + .6, a[10] + 1.1); fjaer(a[10] + 6.4, SK0); fjaer(a[12] - 2.1, a[13] + 2, .009); fjaer(a[13] + 2, a[14] - 1, .006)
for t in (a[10] + 2.0, a[10] + 3.8): F.legg(t, F.slag(1.2, 350, 1700, 2.2) * np.sin(np.pi * np.linspace(0, 1, int(1.2 * SR))) ** 2, .008, -.1)
for i in range(4): bjelle(a[11] + .35 + i * 1.745, .042 * .82 ** i, -.3)
F.legg(SK0 + .7, F.slag(.12, 300, 2600, 40), .03, .2); F.mel(a[12] - 2.0, .5, 'lutt', 'D4:1 F4:1 A4:1 D5:3', 34)
# året og århundrene: melodien bygger seg opp, ett instrument for hver ny munk
for i, (k, x) in enumerate((('Dm', 'A5'), ('G', 'B5'), ('D', 'F#5'), ('Am', 'C5'))): t = a[12] + .2 + i * 1.72; F.n(t, 1.9, SLO, AK[k], 30 + i * 2); F.n(t, 2, HARPE, x, 40); F.mel(t, .215, 'lutt', ' '.join(f'{n}:1' for n in (AK[k] + ' ' + AK[k]).split()) + ' ' + AK[k].split()[0] + ':2', 34)
T0 = a[13] + .2; m = (a[14] - .6 - T0) / 25; q = F.mel(T0, m, CEL, TEMA, 44, opp=-12); F.mel(T0 + m * 8, m, FI, 'F4:1 G4:1 A4:2 G4:1 F4:1 E4:2 F4:1 E4:1 D4:1 C4:1 D4:6', 40); F.n(T0, m * 25, BAS, 'D2 D3', 34); F.n(T0 + m * 10, m * 15, KOR, 'A3 D4', 36); plukk(T0, a[14] - .6, 'Dm C Dm F C Am Dm', m, 'lutt', 34)
for i in range(4): F.legg(T0 + 1.6 + i * 2.35, F.slag(.4, 1200, 6000, 9), .007, -.4 + i * .25)
teppe(a[14] - .4, 2.3, 'D G D A', FI, 40); teppe(a[14] - .4, 4.6, 'D G', KOR, 36); F.mel(a[14] - .2, .5, HORN, LYST.split(' G4')[0], 44, opp=-12); F.n(a[14] - .4, 9, BAS, 'D2 D3', 38); F.sus(200, 1300, .007, (a[14] - 1.5, 0), (a[14] + .5, 1), (a[15] - 3, .8), (a[15] - 1.2, 0), bob=.35)
# ---- storgården: en liten dans i seksdelt takt
S = .235; D0 = a[15] - 1.6; D1 = a[17] - .3
def dans(t0, t1, mel, v, ins='blokk'):
    F.mel(t0, S, ins, mel, v)
i = 0; t = D0; AKK = 'D D G D A D G A'.split()
while t < D1: k = AK[AKK[i % 8]].split(); F.n(t, .6, 'lutt', k[0], 42); F.n(t + S * 3, .5, 'lutt', ' '.join(k[1:]), 34); F.n(t, .5, PIZZ, [T(k[0])[0] - 12], 40); F.legg(t, F.slag(.14, 70, 420, 26), .020, .1); F.legg(t + S * 3, F.slag(.05, 900, 4200, 60), .005, .3); F.legg(t + S * 5, F.slag(.05, 900, 4200, 60), .003, .3); t += S * 6; i += 1
DM = 'F#5:3 E5:1 D5:2 A4:3 D5:3 G5:2 F#5:1 E5:3 F#5:4 -:2 E5:2 D5:1 C#5:2 E5:1 D5:3 A4:3 B4:2 C#5:1 D5:2 B4:1 A4:6'; dans(D0 + S * 12, 0, DM, 30); dans(D0 + S * 60, 0, DM, 34); F.mel(e[15] + .6, S, FELE, 'D5:3 F#5:3 G5:2 F#5:1 E5:3 D5:6', 28); F.n(e[16], a[17] - e[16] + .6, SLO, 'D3 A3 D4', 34)
for i in range(16): t = F.r.uniform(a[15] - 1, a[17]); p = F.r.uniform(-.7, .7); f0 = F.r.uniform(2400, 3900); [F.legg(t + j * .12, np.sin(2 * np.pi * np.cumsum(f0 + 620 * np.sin((q := np.arange(int(.08 * SR)) / SR) * 55 + j)) / SR) * np.sin(np.pi * q / .08) ** 2, .0045, p) for j in range(int(F.r.integers(2, 5)))]
F.sus(500, 5200, .0040, (e[15] + 1.4, 0), (a[16], 1), (a[16] + 2.4, .9), (e[16], 0), bob=9)
G = e[17] - a[17]
for f, x, k in ((.27, 'D3 A3', 'D5'), (.45, 'F#4', 'F#5'), (.60, 'A4', 'A5'), (.72, 'D5', 'D6')): t = a[17] + G * f; F.n(t, e[17] + 2.6 - t, FI, x, 40); F.n(t, e[17] + 2.6 - t, KOR, x, 34); F.n(t, 3, KLOKKE, k, 46); F.n(t, 3, HARPE, k, 44)
F.n(a[17], G + 2.6, BAS, 'D2 D3', 40); F.sus(200, 900, .006, (e[17] + 1.4, 0), (e[17] + 3.4, 1), (a[18] + 1, .2), (a[18] + 2, 0)); F.sus(180, 1100, .005, (a[18], 0), (a[19], .7), (a[20] - 2, .7), (a[20], 0), bob=.3)
teppe(e[17] + 2.6, 2.6, 'G D Em A D', SLO, 36); teppe(e[17] + 2.6, 5.2, 'G Em', KOR, 34)
for i in range(32): F.n(a[18] + i * .085, 1.4, HARPE, [62 + [0, 2, 4, 7, 9, 12, 14, 16, 19, 21][i % 10] + 12 * (i // 16)], 30)
for i in range(5): F.n(a[18] + 2.1 + i * .16, 2.4, KLOKKE, ['F#5', 'A5', 'B5', 'D6', 'F#6'][i], 44)
teppe(a[19] - .3, 2.35, 'G D Bm A', FI, 36); F.mel(a[19] + .1, .56, HORN, LYST, 38, opp=-12); plukk(a[19], a[20] - 1, 'G D Bm A', .39, 'lutt', 30); F.n(a[19], 9, BAS, 'G2', 34)
# ---- jorda
teppe(a[20], 2.9, 'D Bm G A', SLO, 32); F.mel(a[20] + .2, .6, 'blokk', 'A4:2 B4:1 A4:1 F#4:2 E4:1 D4:3', 28); F.mel(a[20] + 4.6, .62, 'mann', TEMA, 46, opp=-12); F.mel(a[20] + 4.6, .62, KOR, TEMA, 38); F.n(a[20] + 4.4, 6.6, 'orgel', 'D2 A2', 28); F.n(e[20] + .3, 3, HARPE, 'D5 A5', 36); F.mel(e[20] + .6, .5, HARPE, 'F5:1 A5:1 D6:3', 32)
g0 = a[21] - .2; g1 = e[21] - .8
for i in range(40): F.n(g0 + (g1 - g0) * i / 40, 1.1, PIZZ if i % 2 else HARPE, [50 + [0, 4, 7, 9, 12, 16][i % 6] + 12 * (i // 20)], 30 + i // 4)
teppe(a[21], 2.6, 'D G A D', FI, 34); F.n(a[21], 10.4, BAS, 'D2 D3', 36); F.n(e[21] - .4, 3.0, HORN, 'D3 A3 F#4', 42)
F.n(a[22], 5.0, SLO, 'Bb2 F3 D4', 32); F.mel(a[22] + .3, .7, CEL, 'D3:2 F3:1 E3:1 D3:2 C#3:3', 38); F.n(a[22] + 4.6, 5.4, TREM, 'A2 E3', 32); F.n(a[22] + 4.6, 5.6, BAS, 'A1 A2', 44)
for i in range(7): F.legg(a[22] + .5 + i * .19 + F.r.uniform(0, .06), F.slag(.16, 3800, 9000, 24), .006, .3)
# ---- kongen
for i, t in enumerate(np.arange(e[22] + .3, a[23] + 1, .98)): F.dunk(t, .05 + .008 * i)
F.n(e[22] + .3, 4.4, HORN, 'D2 A2 D3', 42); F.n(a[23], 5, TREM, 'D2 A2 F3', 34); F.n(a[23] + 4.2, 5.4, TREM, 'Bb1 F2 D3', 34); F.n(a[23] + 1.0, 4, HORN, 'D3 F3 A3', 39); F.n(a[23] + 5.2, 4.2, HORN, 'Bb2 D3 F3', 40); F.n(a[23], 10, BAS, 'D1 D2', 40)
c = a[23] + 1.1; F.dunk(c, .16, 80, 30); [F.legg(c + j * .11 + F.r.uniform(0, .04), F.slag(.22, 1500 + 300 * j, 9000, 20), .034 * (1 - j * .05), F.r.uniform(-.4, .4)) for j in range(12)]
bjelle(a[23] + 3.2, .05); F.klokke(a[23] + 5.0, .024); F.dunk(e[23] - 1.0, .07)
q = F.mel(a[24] - .3, .62, CEL, TEMA, 54, opp=-12); F.mel(a[24] + 1.4, .62, FI, 'A4:3 G4:2 F4:3 E4:2 D4:4', 34); teppe(a[24] - .3, 3.2, 'Dm Bb Gm', SLO, 34); F.n(a[24] - .3, 9.6, BAS, 'D2', 38)
for i in range(13): t = a[24] - .2 + i * .38; [F.legg(t + j * .16, F.slag(.13, 700, 5200, 18) * np.sin(np.pi * np.linspace(0, 1, int(.13 * SR))), .011 * (1 - j * .1), F.r.uniform(-.7, .7)) for j in range(6)]
F.n(a[25] - .2, 6.4, SLO, 'D3 A3', 26); F.mel(a[25] + .2, .9, CEL, 'F3:2 E3:2 D3:4', 36)
for i in range(0, 90, 2): t = a[25] + .4 + i * .045 + 1.5; F.legg(t, F.slag(.12, 120, 900 + 400 * F.r.random(), 34), .016 * F.r.uniform(.6, 1), F.r.uniform(-.5, .2))
# glasset faller, uten musikk
FA = e[25] + 6.3
for i in range(210):
    t = FA + .2 + F.r.uniform(0, 1) * 3.4 + (0 if i % 3 else 1.6); f = F.r.uniform(2600, 7600); n = F.r.uniform(.12, .5); w = np.arange(int(n * SR)) / SR; F.legg(t, sum(np.sin(2 * np.pi * f * k * w) * g for k, g in ((1, 1), (1.52, .6), (2.31, .35))) * np.exp(-w * F.r.uniform(12, 30)), F.r.uniform(.004, .015), F.r.uniform(-.6, .6))
# ---- i dag
F.sus(150, 900, .009, (e[25] + 3, 0), (FA, .5), (a[26] + 1, 1), (a[28], .7), (SL - 2, .4), (SL, 0), bob=.3)
for t in (a[26] + 3.4, a[27] - 1.0, a[27] + 6.2, SL - 6.5): F.maake(t, F.r.uniform(-.5, .5), .0045)
F.mel(a[26] + 1.4, .72, HARPE, 'D4:2 F4:1 E4:1 D4:1 C4:1 D4:3', 38); q = F.mel(a[27] + .4, .62, HARPE, TEMA, 42); F.n(a[27] + 1.6, 6, SLO, 'D3 A3', 28); F.n(a[27] + 4.5, 6, KOR, 'D3 A3 D4', 34); F.n(a[27] + 6.5, 5.5, FI, 'F4 A4', 32)
for i in range(60): t = a[27] + 1.6 + F.r.uniform(0, 5.2); f = F.r.choice([1174.7, 1396.9, 1760, 2093, 2349.3, 2793.8]) * F.r.choice([1, 2]); w = np.arange(int(.7 * SR)) / SR; F.legg(t, np.sin(2 * np.pi * f * w) * np.exp(-w * 9) * np.minimum(1, w * 120), F.r.uniform(.001, .0035), F.r.uniform(-.6, .6))
teppe(a[28] - .4, 2.5, 'Bb C', FI, 38); teppe(a[28] - .4, 2.5, 'Bb C', KOR, 38); F.mel(a[28] - .2, .5, CEL, 'D3:3 F3:1 E3:2 G3:4', 40); z = a[28] + 4.6; F.n(z, SL - z - .4, FI, 'D4 F#4 A4', 42); F.n(z, SL - z - .4, KOR, 'D3 A3 D4 F#4', 44); F.n(z, SL - z - .4, BAS, 'D2 D3', 42); F.n(z, SL - z - .4, 'orgel', 'D2 A2 D3', 30); F.mel(z + .3, .42, HARPE, 'D4:1 F#4:1 A4:1 D5:1 E5:1 F#5:1 A5:4', 42); bjelle(e[28] + 1.4, .05)
sp = sum(F.spill(k, sys.argv[2]) for k in ('orgel', 'mann')); pl = F.spill('lutt', sys.argv[2]) + F.spill('blokk', sys.argv[2]); L.PROG = {k: v for k, v in L.PROG.items() if k not in ('orgel', 'mann', 'lutt', 'blokk')}
sp = filt(sp, 30, 4600, 1); pl = filt(pl, 60, 6000, 1); mus = F.orkester(sys.argv[2]) + sp * .5 + romklang(sp, 5.5, 4200) * .5 + pl * .75 + romklang(pl, 3.2, 4600) * .4; F.fx += romklang(F.fx, 3.5, 4500) * .35
st, env = F.stemme(sys.argv[1], R); ut = np.interp(F.t, [0, .5, SL - 1.6, SL], [0, 1, 1, 0])[:, None]; F.fx *= ut * .8
F.miks(mus * ut, st, env, sys.argv[3], [('natt', 0, a[5]), ('hjul', a[5], a[9]), ('skriver', a[9], a[15]), ('gaard', a[15], a[18]), ('kart', a[18], a[20]), ('jord', a[20], a[23]), ('konge', a[23], e[25]), ('glass', e[25] + 5, a[26]), ('i dag', a[26], SL)])
