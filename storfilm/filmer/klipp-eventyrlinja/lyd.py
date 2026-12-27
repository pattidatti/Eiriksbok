# Ventemusikk fra en eventyrskog: en liten halling på fagott, pizzicato og klokkespill. Ellers telefon, penn, papir, stein, dryppende hule og en saks.
import json, sys, numpy as np; from pathlib import Path; H = Path(__file__).parent; sys.path.insert(0, str(H.parent.parent / 'motor')); import lyd as L; from lyd import *
nye = (('fagott', 70, .6, -.3), ('spill', 9, .45, .3), ('klar', 71, .4, .2), ('kbass', 32, .8, 0), ('tuba', 58, .6, -.2))
for k, p, n, a in nye: L.PROG[k] = p; L.NIV[k] = n; L.PAN[k] = a
d = json.load(open(H / 'data/tidslinje.json')); R, SL = d['replikker'], d['slutt']; a = [r['start'] for r in R]; e = [r['slutt'] for r in R]; F = Film(SL); r = F.r; S = .19
sw = lambda n: np.sin(np.pi * np.linspace(0, 1, n)) ** 2
def sus(t, l, g=.012, lo=400, hi=3000, p=0): x = F.slag(l, lo, hi, .5); F.legg(t, x * sw(len(x)), g, p)
def ring(t, l=1.0, g=.02): q = np.arange(int(l * SR)) / SR; F.legg(t, (np.sin(2 * np.pi * 1180 * q) + .7 * np.sin(2 * np.pi * 1490 * q)) * (.5 + .5 * np.sign(np.sin(2 * np.pi * 21 * q))) * np.minimum(1, (l - q) * 8), g, .35)
def tone(t, l, f, g=.02, p=-.1): q = np.arange(int(l * SR)) / SR; F.legg(t, np.sin(2 * np.pi * f * q) * np.minimum(1, np.minimum(q, l - q) * 200), g, p)
def plopp(t, g=.03, p=0, f=380): q = np.arange(int(.12 * SR)) / SR; F.legg(t, np.sin(2 * np.pi * np.cumsum(f * (1 + 4 * q)) / SR) * np.exp(-q * 34), g, p)
def penn(t, t1, p=.4):
    while t < t1: F.legg(t, F.slag(r.uniform(.05, .11), 2200, 7000, 25), .013, p); t += r.uniform(.09, .16)
def stempel(t, g=.1): F.dunk(t, g * .6, 120, 60, .3); F.legg(t, F.slag(.09, 200, 2400, 45), g * .5, .3)
def papir(t, p=0, g=.02): sus(t, .4, g, 1500, 7000, p)
AK = {'D': ('D2', 'F#3 A3 D4'), 'A': ('A2', 'E3 A3 C#4'), 'G': ('G2', 'G3 B3 D4'), 'Em': ('E2', 'G3 B3 E4'), 'Bm': ('B2', 'F#3 B3 D4')}
def gang(t, t1, akk, v=34):
    N = akk.split(); i = 0
    while t < t1 - S * 4: b, k = AK[N[i % len(N)]]; F.n(t, S * 1.5, 'kbass', b, v + 14); F.n(t + S * 2, S, PIZZ, k, v); F.n(t + S * 3, S * .8, PIZZ, k, v - 8); t += S * 4; i += 1
TEMA = 'D5:1 F#5:1 A5:1 F#5:1 G#5:1 A5:2 F#5:1 E5:1 F#5:1 D5:2 A4:2 B4:2 D5:1 F#5:1 A5:1 F#5:1 B5:1 A5:2 F#5:1 E5:1 D5:1 C#5:1 E5:1 D5:4'
# hula til venstre drypper, kontoret til høyre summer
F.sus(90, 420, .005, (0, 1), (SL, 1), bob=.3)
t = .8
while t < SL - 1: plopp(t, .006, -.7, r.uniform(700, 1100)); t += r.uniform(2.2, 4.5)
# han ringer
for i in range(3): tone(.1 + i * .17, .12, (697, 770, 852)[i], .02, -.4)
ring(.8, .75); F.legg(1.7, F.slag(.06, 300, 2500, 50), .05, .35); F.mel(e[0] + .1, .13, 'fagott', 'D3:1 A2:1 D3:2', 44)
for i in range(5): F.dunk(a[1] + .17 + i * .349, .05, 90, 45, .3)
penn(a[3] + .3, a[3] + 1.3); penn(a[5] + .3, a[5] + 1.4); stempel(a[6] + 1.12, .11); F.mel(e[3] + .05, .14, PIZZ, 'A3:1 D4:1', 42); F.mel(e[5] + .1, .14, PIZZ, 'A3:1 D4:1 F#4:1', 42)
gang(a[6] + 1.6, a[7] - .3, 'D A Bm G A D')
# stor, sterk og dum
x = a[7] + 1.1; F.dunk(x, .12, 80, 34, .7); [F.legg(x + .1 + i * .07, F.slag(.09, 150, 1500, 35), .05 * (1 - i / 9), -.5) for i in range(8)]; F.mel(a[7], .3, 'tuba', 'D2:1 E2:1 F#2:1 A2:2', 44)
papir(a[7], .4); [penn(a[8] + k * (e[8] - a[8]), a[8] + k * (e[8] - a[8]) + .15) for k in (.476, .63, .81)]
F.mel(a[9] + .4, .14, 'spill', 'A5:1 C#6:1 E6:1 A6:3', 44); plopp(a[9] + .6, .03, -.3); F.mel(a[10] + .25, .13, PIZZ, 'E4:1 D4:1 C4:1 G#3:3', 52); [F.legg(a[10] + 1.0 + i * .06, F.slag(.05, 2500, 8000, 70), .025, -.3) for i in range(3)]
[stempel(a[10] + k * (e[10] - a[10]), .06) for k in (.56, .79)]; [F.dunk(a[11] + .15 + i * .314, .05, 90, 45, .3) for i in range(6)]; F.n(a[11], 1.8, TREM, 'D3 F3', 30); F.mel(e[11] + .02, .16, 'tuba', 'D3:1 C#3:2', 44)
# fra munn til munn, og de tre brødrene
x = a[12] + 1.1; papir(x); D5 = (a[13] - a[12] - 1.6) / 5; F.mel(x + .2, .28, 'klar', 'D4:2 F#4:1 A4:2 F#4:1 G4:2 E4:1 D4:3', 36)
for i in range(4): plopp(a[12] + 1.5 + i * D5, .02, -.5 + i * .3, 420 + 60 * i)
F.n(a[14] + .02, 1.4, 'tuba', 'D2 A2', 50); F.n(a[14] + .02, 1.4, KLOKKE, 'D5', 44); papir(a[14] + .9); L14 = e[14] - a[14]
for i, n in enumerate(('D4 F#4', 'E4 G4', 'F#4 A4')): F.n(a[14] + L14 * .24 + i * .35, .4, PIZZ, n, 54)
F.mel(a[14] + L14 * .6, .12, 'spill', 'D5:1 F#5:1 A5:1 D6:4', 52); F.mel(a[14] + L14 * .6, .12, HORN, 'D4:1 F#4:1 A4:1 D5:4', 40)
# han teller, og hun teller etter
for i in range(3): plopp(a[15] + .5 + i * .6, .025, -.6, 300 + i * 70)
papir(a[15], .4); L16 = e[16] - a[16]
for k, n in ((.3, 'D4'), (.62, 'E4')): stempel(a[16] + L16 * k, .07); F.n(a[16] + L16 * k, .5, PIZZ, n, 54)
F.n(a[16] + L16 * .82, e[16] - a[16] - L16 * .82 + .6, TREM, 'A2 E3 G3', 34); stempel(a[17] + .1, .1); F.n(a[17] + .1, .6, PIZZ, 'F#4 A4 D5', 60); F.n(a[18], .8, 'tuba', 'G#2 D3', 46)
# han har vunnet: hele hallingen
F.mel(a[19] - .1, S * .8, 'spill', TEMA, 46); F.mel(a[19] - .1, S * .8, 'fagott', TEMA, 46, -24); gang(a[19] - .1, a[21] - .2, 'D D A D G D A D', 38)
for i, n in enumerate(('D4', 'E4', 'F#4')): F.n(a[21] + .4 + i * .45, .4, PIZZ, n, 58)
F.mel(e[21] + .1, .16, 'fagott', 'A2:1 D3:3', 48)
# kongeriket
stempel(a[22] + .3, .08); papir(a[22] + .5); F.legg(a[22] + 1.2, F.slag(.55, 900, 6000, 3), .035); F.mel(a[23] + .1, .15, PIZZ, 'E4:1 G4:2', 46); F.mel(a[24] - .1, .1, 'spill', 'D6:1 A5:1 D6:1 F#6:2', 46); F.mel(e[24] + .05, .17, 'tuba', 'D3:1 C#3:1 C3:1 B2:3', 52)
for i in range(6): F.dunk(a[25] + .15 + i * .314, .05, 90, 45, .3)
# snipp, snapp, snute
L26 = e[26] - a[26]
for k, g in ((.02, .06), (.17, .08)):
    x = a[26] + k * L26 + .1; F.legg(x, F.slag(.12, 3000, 9000, 25), g * .5, .1); F.legg(x + .1, F.slag(.05, 1500, 6000, 80), g, .1)
x = a[26] + .17 * L26 + .2; F.mel(x, .07, PIZZ, 'A4:1 F#4:1 D4:1 A3:1', 50); sus(e[26] + .25, .9, .02, 300, 1800)
for i in range(3): tone(e[26] + .35 + i * .32, .18, 425, .022, .2)
# og så er det ventemusikk igjen
F.mel(e[26] + 1.4, S * .72, 'spill', TEMA, 48); gang(e[26] + 1.4, SL, 'D D A D G D A D', 34)
navn = [x[0] for x in nye]; sp = sum(F.spill(k, sys.argv[2]) for k in navn); L.PROG = {k: v for k, v in L.PROG.items() if k not in navn}; sp = filt(sp, 40, 7500, 1)
mus = F.orkester(sys.argv[2]) + sp * .8 + romklang(sp, 1.4, 5000) * .2; st, env = F.stemme(sys.argv[1], R); ut = np.interp(F.t, [0, .05, SL - .7, SL], [0, 1, 1, 0])[:, None]; F.fx *= ut
F.miks(mus * ut, st, env, sys.argv[3], [('klagen', 0, a[7]), ('reglene', a[7], a[13]), ('tredje', a[13], a[19]), ('vinner', a[19], a[22]), ('riket', a[22], a[26]), ('slutt', a[26], SL)])
