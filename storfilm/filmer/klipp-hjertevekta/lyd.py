# Talkshow i dødsriket: harpe, fløyte, tamburin og trommer, 42 guder som sier «ååå», ei vekt som knirker, og en hale som avslører alt.
import json, sys, numpy as np; from pathlib import Path; H = Path(__file__).parent; sys.path.insert(0, str(H.parent.parent / 'motor')); import lyd as L; from lyd import *
nye = (('floy', 73, .6, -.25), ('obo', 68, .55, .2), ('kbass', 32, .8, 0), ('sitar', 107, .55, .3), ('fag', 70, .7, .1))
for k, p, n, a in nye: L.PROG[k] = p; L.NIV[k] = n; L.PAN[k] = a
d = json.load(open(H / 'data/tidslinje.json')); R, SL = d['replikker'], d['slutt']; a = [r['start'] for r in R]; e = [r['slutt'] for r in R]; F = Film(SL); r = F.r; S = .16
AV, GA, PAA = e[23] + .15, a[26] + .9, a[14] + .2; sw = lambda n: np.sin(np.pi * np.linspace(0, 1, n)) ** 2
def sus(t, l, g=.012, lo=400, hi=3000, p=0): x = F.slag(l, lo, hi, .5); F.legg(t, x * sw(len(x)), g, p)
def ooh(t, l=1.1, g=.011, opp=1):
    for _ in range(26): f = r.uniform(150, 400); q = np.arange(int(l * SR)) / SR; ph = 2 * np.pi * np.cumsum(f * (1 + opp * .18 * np.sin(np.pi * q / l) + .01 * np.sin(q * r.uniform(28, 38)))) / SR; x = (np.sin(ph) + .5 * np.sin(2 * ph) + .2 * np.sin(3 * ph)) * sw(len(q)); F.legg(t + r.uniform(0, .15), x, g * r.uniform(.1, .25), r.uniform(-.9, .9))
def klapp(t, l, g=.018):
    for _ in range(int(l * 95)): x = r.uniform(0, l); F.legg(t + x, F.slag(.03, 900, 5000, 110), g * r.uniform(.2, 1) * (1 - x / l) ** .5, r.uniform(-.9, .9))
def tromme(t, g=.05, f=110): F.dunk(t, g, f, f * .55, .35); F.legg(t, F.slag(.04, 300, 2500, 90), g * .25)
def rasle(t, g=.008):
    for i in range(3): F.legg(t + i * .025, F.slag(.05, 5000, 12000, 60), g, .35)
def knirk(t, l, g=.012, f=310, p=.2): q = np.arange(int(l * SR)) / SR; h = f * (1 + .25 * np.sin(q * 5) + .06 * np.sin(q * 47)); F.legg(t, np.tanh(3 * np.sin(2 * np.pi * np.cumsum(h) / SR)) * (.5 + .5 * np.sin(2 * np.pi * np.cumsum(h * .11) / SR)) * sw(len(q)), g, p)
def stempel(t): F.dunk(t, .07, 120, 60, .3); F.legg(t, F.slag(.08, 200, 2400, 45), .05)
def groove(t, t1, v=40):
    i = 0
    while t < t1 - S * 7:
        for j, f in ((0, 95), (3, 150), (4, 95), (6, 150)): tromme(t + S * j, .03, f)
        for j in (2, 6, 7): rasle(t + S * j)
        b = ('D2', 'D2', 'Eb2', 'C2')[i % 4]; F.n(t, S * 2.5, 'kbass', b, v + 12); F.n(t + S * 4, S * 1.5, 'kbass', b, v)
        for j, x in enumerate((('D4', 'A4', 'D5', 'A4'), ('D4', 'F#4', 'A4', 'D5'), ('Eb4', 'G4', 'Bb4', 'G4'), ('C4', 'G4', 'C5', 'G4'))[i % 4]): F.n(t + S * 2 * j, S * 2, HARPE, x, v)
        t += S * 8; i += 1
# kjenningsmelodien i en skala med store sprang, slik mange ser for seg gamle Egypt. Ingen vet hvordan musikken egentlig hørtes ut.
TEMA = 'D5:2 Eb5:1 F#5:1 G5:2 F#5:1 Eb5:1 D5:2 C5:1 D5:1 Eb5:1 D5:3'
F.sus(150, 700, .003, (0, 1), (SL, 1), bob=.3); groove(.1, a[1] - .1, 44); F.mel(.1, S, 'obo', TEMA, 58); klapp(.2, 2); ooh(e[0], .8); F.klokke(.1, .018)
F.mel(a[1], .1, HARPE, 'D5:1 F#5:1 A5:1 D6:2', 50); F.n(a[2] + .95, 1.3, 'fag', 'D2 G#2', 60); tromme(a[2] + .95, .11, 80); ooh(e[2], .8, .011, -1); sus(a[3] + .1, .5, .014, 1500, 6000, -.4); F.mel(e[3] + .05, .14, PIZZ, 'D4:1 -:1 A3:2', 50); klapp(e[3] + .1, .9, .008)
F.n(a[4], 3, SLO, 'D3 A3 D4', 36); F.n(a[4] + .3, .7, 'fag', 'A2', 42); F.mel(a[4] + 2.1, .16, 'floy', 'A5:1 Bb5:1 A5:1 F#5:3', 46); knirk(a[4] + .2, .7, .007)
F.n(a[6], 2, 'kbass', 'D2 Eb2', 46); F.dunk(a[6] + 1.7, .06, 60, 34, 1.2)
for i in range(3): F.legg(a[6] + 2.3 + i * .42, F.slag(.05, 1200, 5000, 90), .04, .6); tromme(a[6] + 2.3 + i * .42, .03, 200)
q = np.arange(int(.7 * SR)) / SR; F.legg(e[6] - .1, filt((r.standard_normal(len(q)) * (1 + np.sin(2 * np.pi * 27 * q)) * sw(len(q)))[:, None], 70, 420)[:, 0], .13, .6)
groove(a[7], a[8] - .1, 30); F.mel(e[8] + .02, .12, 'floy', 'A5:1 G#5:1 G5:1 F#5:3', 50); ooh(e[8] - .1, .6, .008, -1)
for i, t in enumerate(np.arange(a[10], a[14] + .1, .62)): tromme(t, .045, 95 if i % 2 else 80)
F.n(a[10], a[13] - a[10], TREM, 'D3 A3', 34); [stempel(a[i] + .15) for i in (11, 13, 15)]
sus(PAA, .9, .022, 300, 1800, .1); F.mel(PAA + .1, .16, 'fag', 'D3:1 Eb3:1 D3:2', 44); F.mel(a[15] + .5, .16, HARPE, 'D4:1 F#4:1 A4:1 D5:1', 40)
knirk(a[16] - .1, 1.8, .022, 260); F.n(a[16], 2.6, 'fag', 'D2 G#2', 58); F.n(a[16], 2.8, TREM, 'D3 G#3 C4', 46); [tromme(a[16] + i * .16, .03 + .004 * i, 90) for i in range(16)]; ooh(a[16] + 1, 1.5, .015); ooh(e[16] - .2, 1, .011, -1)
# hun ser det. Musikken stopper, bare en fløyte som lister seg
F.mel(a[17], .3, PIZZ, 'D3:1 -:1 Eb3:1 -:1 D3:1 -:1 A2:1', 50); F.mel(e[17] + .2, .2, 'floy', 'D5:1 Eb5:1 F#5:3', 46); F.n(a[19], .5, 'fag', 'D3', 50); tromme(a[19], .09, 85); ooh(a[19] + 1.2, 1, .013); F.mel(e[19] + .05, .14, 'obo', 'A4:1 G#4:1 G4:1 F#4:3', 48)
for i in range(6): sus(a[20] + .1 + i * .24, .2, .016, 500, 2500, .2 * (-1) ** i)
F.mel(e[20] + .2, .18, 'fag', 'D3:1 C#3:1 C3:3', 52); ooh(a[21] + .5, 1.2, .012); F.mel(e[21] + .05, .1, HARPE, 'A5:1 F#5:1 Eb5:1 D5:1 A4:2', 44); F.mel(e[22], .16, PIZZ, 'D4:1 -:1 A3:1', 48)
# halen bort, og vekta finner balansen
sus(AV - .1, .7, .03, 300, 2200, .2); knirk(AV + .35, .8, .014, 330); F.mel(AV + .5, .11, HARPE, 'D4:1 F#4:1 A4:1 D5:1 F#5:1 A5:1 D6:5', 60); F.klokke(AV + 1.15, .035, .2); F.n(AV + .9, 4, SLO, 'D3 A3 D4 F#4', 46); F.n(AV + 1.1, 3.6, KOR, 'D4 F#4 A4', 44)
klapp(e[24] - .5, 1.6, .02); ooh(e[24] - .3, .9); F.mel(e[24] - .2, S * .8, 'obo', 'D5:1 F#5:1 G5:1 A5:3', 50); F.n(a[25] + .6, 1.4, 'kbass', 'D2', 44); F.mel(e[25] + .15, .22, PIZZ, 'D3:1 Eb3:1 D3:2', 58); ooh(e[25] + .1, 1, .012); F.mel(a[26], .1, 'floy', 'A5:1 G5:1 F#5:1 Eb5:1 D5:2', 48)
[F.legg(GA + i * .35, F.slag(.06, 200, 1400, 55), .035, -.4 + i * .15) for i in range(7)]; groove(GA, SL - .6, 40)
for i in range(7): F.legg(e[27] + .2 + i * .24, F.slag(.08, 700, 5000, 45), .05, .6)
F.mel(e[27] + .3, S, 'obo', TEMA, 60); klapp(e[27] + .5, 2.4, .02)
navn = [x[0] for x in nye]; sp = sum(F.spill(k, sys.argv[2]) for k in navn); L.PROG = {k: v for k, v in L.PROG.items() if k not in navn}; sp = filt(sp, 40, 7500, 1)
mus = F.orkester(sys.argv[2]) + sp * .8 + romklang(sp, 1.6, 5000) * .2; st, env = F.stemme(sys.argv[1], R); ut = np.interp(F.t, [0, .05, SL - .7, SL], [0, 1, 1, 0])[:, None]; F.fx *= ut
F.miks(mus * ut, st, env, sys.argv[3], [('gjest', 0, a[7]), ('vitnet', a[7], a[16]), ('synker', a[16], a[17]), ('halen', a[17], a[23]), ('balanse', a[23], a[25]), ('slutt', a[25], SL)])
