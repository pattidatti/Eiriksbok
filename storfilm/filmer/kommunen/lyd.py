"""Musikk og effekter til Kommunen. Klubbas tema i jevn puls, 116 slag i minuttet, med pizzicato og fele. Hver hendelse i bildet får sitt eget lille slag. Pulsen stopper i pausene."""
import json, sys, numpy as np; from pathlib import Path
H = Path(__file__).resolve().parent; sys.path.insert(0, str(H.parent.parent / 'motor')); from lyd import *
d = json.load(open(H / 'data/tidslinje.json')); R, SL = d['replikker'], d['slutt']; F = Film(SL, 7); n, mel, r = F.n, F.mel, F.r; B = 60 / 116
KL = 'D4:1 G4:1 A4:.5 B4:1 D5:.5 C5:.5 B4:.5 A4:1 G4:2'; KL2 = 'B4:1 E5:1 D5:.5 B4:1 A4:.5 G4:.5 A4:.5 B4:1 A4:2'
A = {'G': ('G3 B3 D4', 'G2'), 'C': ('G3 C4 E4', 'C2'), 'D': ('F#3 A3 D4', 'D2'), 'E': ('G3 B3 E4', 'E2'), 'A': ('A3 C4 E4', 'A2'), 'B': ('F#3 B3 D4', 'B2')}
def puls(t, til, aks, v=40, tromme=1, flate=0):
    k = 0
    while t < til - .1:
        ak = A[aks[(k // 8) % len(aks)]]; q = k % 8
        if q in (0, 3, 6): n(t, B * .6, PIZZ, ak[1], v + (6 if q == 0 else 0))
        if q in (2, 5, 7): n(t, B * .4, PIZZ, ak[0], v - 8)
        if flate and q == 0: n(t, B * 4.2, SLO, ak[0], flate); n(t, B * 4, BAS, ak[1], flate)
        if tromme:
            if q in (0, 4): F.dunk(t, .035, 90, 48, .3)
            if q in (2, 6): F.legg(t, F.slag(.09, 900, 5000, 36), .010)
            F.legg(t, F.slag(.04, 5000, 11000, 80), .003, .3)
        t += B / 2; k += 1
def plopp(t, h, g=.02, p=0): q = np.arange(int(.13 * SR)) / SR; F.legg(t, np.sin(2 * np.pi * np.cumsum(h * (1 + 5 * q)) / SR) * np.exp(-q * 24), g, p)
def svisj(t, d_=.6, g=.02): x = F.slag(d_, 400, 4200, .1); F.legg(t, x * np.sin(np.pi * np.linspace(0, 1, len(x))) ** 2, g)
def bank(t, g=1.0): F.legg(t, F.slag(.14, 160, 2200, 30), .06 * g); F.dunk(t, .11 * g, 110, 55, .6)
def treff(t, ak, v=52): n(t, .5, SLO, A[ak][0], v); n(t, .5, HORN, A[ak][0], v - 10); n(t, .5, BAS, A[ak][1], v)
# ---- første minutt ble skrevet til prøven (filmer/kommunen-prove). m() flytter tidene dit de samme ordene ligger nå
GML = [0, 2.0, 4.23, 6.98, 8.75, 10.2, 12.51, 15.24, 19.33, 20.5, 21.37, 22.3, 22.95, 24.53, 26.95, 28.82, 30.7, 32.24, 34.3, 36.81, 38.39, 39.12, 40.3, 43.23, 46.09, 49.35, 51.19, 52.44, 54.21, 55.5, 56.82, 57.6, 58.49, 59.24, 60.89, 62.07, 64.78, 65.78, 66.75, 68.67, 70.75]
NYE = [0, 2.0, 4.94, 7.04, 9.3, 11.66, 12.9, 15.5, 19.98, 20.82, 21.58, 22.32, 23.22, 24.9, 27.6, 29.6, 31.1, 33.2, 35.0, 37.54, 38.92, 39.72, 40.8, 44.7, 47.15, 51.4, 53.38, 54.42, 56.2, 57.55, 58.86, 59.74, 60.68, 61.5, 63.6, 64.9, 66.95, 67.94, 69.3, 71.1, 72.6]
m = lambda t: float(np.interp(t, GML, NYE))
def minutt(n, mel, puls, plopp, svisj, bank, treff, legg):
    # øya
    puls(1.0, 6.9, 'GCGD', 36, 0, 24); mel(.9, B, FELE, KL, 44); plopp(2.15, 380); plopp(4.05, 480); plopp(5.0, 620); n(6.95, 1.2, TREM, 'D4 F#4', 26); n(7.0, 1.2, KLOKKE, 'D6 A6', 26); svisj(7.4, 1.0, .02)
    # plassene
    bank(8.75, .7); treff(8.75, 'G', 46); puls(8.75, 15.0, 'GEC', 40, 1, 22)
    for i in range(12): plopp(10.2 + i * .12, 330 * 2 ** ([0, 2, 4, 5, 7, 9, 11, 12, 14, 16, 17, 19][i] / 12), .016, r.uniform(-.5, .5))
    t = 12.6
    while t < 14.9: x = F.slag(.12, 2600, 8000, 6); legg(t, x * np.sin(np.pi * np.linspace(0, 1, len(x))), .009, .1); t += .15
    n(14.75, .5, TREM, 'D4 A4', 30); treff(15.36, 'G', 60); svisj(15.3, .7, .03); [plopp(15.36 + i * .07, 500 + i * 60, .016, r.uniform(-.6, .6)) for i in range(12)]; puls(15.36 + B, 17.6, 'G', 46, 1, 28); mel(15.4, B * .75, FI, KL2, 50); svisj(17.1, .7, .024)
    # tellingen
    puls(17.8, 19.2, 'D', 38, 1, 22)
    for i, (t, ak) in enumerate(zip((19.33, 20.5, 21.37, 22.3), 'GACD')): bank(t, .6); treff(t, ak, 50 + i * 3); plopp(t, 400 + i * 90, .02)
    [(plopp(22.95 + i * .085, 520 * 2 ** (i * 2 / 12), .018, -.6 + i * .2)) for i in range(7)]; treff(23.55, 'G', 62); n(23.55, .8, KOR, 'G3 D4 B4', 34); n(24.55, 1.6, CEL, 'D3', 40); n(24.95, 1.2, CEL, 'C#3', 38); plopp(24.53, 200, .03); [n(25.5 + i * .3, .3, PIZZ, x, 34) for i, x in enumerate(('D3', 'C#3', 'C3', 'B2'))]
    [n(26.95 + i * .2, .2, PIZZ, x, 42) for i, x in enumerate('G4 F#4 G4 F#4 G4 D4'.split())]; svisj(28.4, .4, .02); treff(28.85, 'C', 54); puls(28.85 + B, 31.9, 'CD', 44, 1, 30); mel(28.9, B * .8, FI, KL, 52); [plopp(29.27 + i * .16, 600 + 70 * i, .014, -.6 + i * .24) for i in range(6)]; bank(30.6, .7); svisj(31.6, .8, .022)
    # klubba
    puls(32.4, 34.1, 'G', 34, 0, 22); plopp(32.8, 420); svisj(34.2, .5, .016); n(34.5, 2.3, TREM, 'B3 D4', 26); [n(34.6 + i * B, .4, PIZZ, x, 34) for i, x in enumerate(('B2', 'D3', 'F#3', 'A3'))]; svisj(36.5, 1.1, .018); treff(38.4, 'E', 42); legg(39.02, F.slag(.3, 700, 5000, 9), .02); bank(39.25, .5); mel(39.1, B * .55, FELE, 'B4:1 D5:1 G5:3', 50); svisj(40.15, .6, .022)
    # portrettene
    puls(40.4, 43.1, 'CD', 42, 1, 28); [bank(40.25 + i * .05, .16) for i in range(10)]; treff(41.3, 'G', 60); mel(41.3, B * .7, HORN, 'D4:1 G4:1 B4:2', 46); [n(43.25 + i * .35, .33, CEL, x, 44) for i, x in enumerate('E3 D#3 E3 D#3 E3 D#3 E3'.split())]; n(43.2, 2.4, TREM, 'E3 G3', 22); svisj(45.6, .8, .018)
    # spørsmålet og slaget
    n(46.0, 3.1, SLO, 'E3 B3', 24); [plopp(46.1 + x, 380 + i * 50, .012, r.uniform(-.6, .6)) for i, x in enumerate((.25, .85, 1.0, 1.3, 1.6, 1.9))]; [n(46.1 + i * B, .4, PIZZ, x, 36 + 2 * i) for i, x in enumerate(('E3', 'G3', 'A3', 'B3', 'D4'))]; n(48.6, .75, TREM, 'D4 A4 D5', 34); bank(49.35, 2.0); treff(49.35, 'G', 70); [n(49.4 + i * .07, 2.5, HARPE, x, 46) for i, x in enumerate('G3 B3 D4 G4 B4 D5 G5'.split())]
    # byen
    puls(49.35 + B, 61.8, 'GCED', 44, 1, 28); mel(50.2, B, FI, KL, 44); [plopp(49.7 + i * .11, 300 + 45 * i, .012, r.uniform(-.7, .7)) for i in range(9)]; [n(53.8 + i * .09, .8, KLOKKE, x, 26) for i, x in enumerate('G5 A5 B5 D6 E6 G6'.split())]
    [svisj(t, .8, .014) for t in (54.4, 57.3, 59.0)]; [(bank(t, 1.0), treff(t, ak, 56)) for t, ak in ((56.82, 'G'), (58.49, 'C'), (60.89, 'D'))]; legg(60.65, F.slag(.2, 200, 1400, 18), .03)
    # kongen, og naboen
    [plopp(62.95 + i * .22, 420 + 80 * i, .014, -.4 + .4 * i) for i in range(3)]; n(62.0, 2.6, TREM, 'E3 G3', 26); treff(64.72, 'E', 60); n(64.72, 1.0, HORN, 'E3 B3 E4', 56); bank(64.75, 1.6); svisj(65.9, .7, .026); [n(65.95 + i * .07, .3, PIZZ, x, 40) for i, x in enumerate('E4 F#4 G4 A4 B4 C5 D5'.split())]
    puls(66.6, 70.4, 'GCD', 48, 1, 34); mel(66.65, B * .85, FI, KL, 54); [plopp(66.6 + i * .09, 420 + 60 * i, .014, -.6 + .24 * i) for i in range(6)]; plopp(68.95, 300, .024); n(70.02, .15, KLOKKE, 'G6', 40); treff(70.75, 'G', 60)
fl = lambda f: lambda t, *x: f(m(t), *x)
minutt(fl(n), fl(mel), lambda t, til, *x: puls(m(t), m(til), *x), fl(plopp), fl(svisj), fl(bank), fl(treff), fl(F.legg))
F.sus(200, 1300, .012, (0, 0), (.2, 1), (6.8, .8), (8.6, 0), (184.6, 0), (185.6, .9), (189.2, .8), (190, 0), (SL, 0), bob=.35); F.maake(1.0, .4); F.maake(185.6, .4); F.maake(188.4, -.4)
F.sus(1500, 7000, .008, (0, 0), (57.6, 0), (57.8, 1), (59, 1), (59.6, 0), (SL, 0), bob=9)
def mynt(t, g=.006, p=0): q = np.arange(int(.22 * SR)) / SR; F.legg(t, (np.sin(2 * np.pi * 2350 * q) + .6 * np.sin(2 * np.pi * 3720 * q)) * np.exp(-q * 22), g, p)
def saks(t, g=.02): F.legg(t - .12, F.slag(.1, 3000, 9000, 18), g * .6); F.legg(t, F.slag(.09, 2500, 10000, 45), g); bank(t, .5)
def stempel(t, ak='G', v=56): bank(t + .2, 1.1); treff(t + .2, ak, v)
def penn(t, til, g=.008):
    while t < til: x = F.slag(.12, 2600, 8000, 6); F.legg(t, x * np.sin(np.pi * np.linspace(0, 1, len(x))), g, r.uniform(-.3, .1)); t += .15
def gli(t, ned=1): [n(t + i * .06, .3, PIZZ, x, 40) for i, x in enumerate(('D5 C5 B4 A4 G4 F#4 E4' if ned else 'E4 F#4 G4 A4 B4 C5 D5').split())]
def blinke(t): [n(t + i * .05, 1.0, KLOKKE, x, 30) for i, x in enumerate('G5 B5 D6'.split())]
# kongens menn: marsj i moll
svisj(72.5, .9); n(73.35, 4.0, HORN, 'E3 B3', 44); treff(73.4, 'E', 50); puls(73.9, 79.4, 'EAEB', 40, 1, 28); [plopp(74.3 + i * .12, 300 + 40 * i, .014, -.6 + .4 * i) for i in range(4)]; [bank(75.65 + i * .13, .5) for i in range(3)]; [bank(t, 1.1) for t in (77.4, 78.02)]; mel(75.7, B, CEL, 'E3:1 G3:1 B3:1 A3:1 G3:1 F#3:1', 40)
# loven faller, og alt snur
n(79.2, 1.1, TREM, 'B3 D4 F#4', 34); svisj(79.6, .8, .026); bank(80.35, 2.0); treff(80.35, 'E', 66); svisj(80.95, 1.2, .032); [n(81.05 + i * .1, .5, HARPE, x, 40) for i, x in enumerate('D3 G3 A3 B3 D4 G4 A4 B4 D5 G5'.split())]
treff(82.1, 'G', 66); puls(82.1 + B, 85.6, 'GC', 46, 1, 34); mel(82.1, B * .85, FI, KL, 54); [plopp(82.4 + i * .09, 420 + 50 * i, .013, -.6 + .17 * i) for i in range(8)]; [n(84.15 + i * .06, .3, PIZZ, x, 42) for i, x in enumerate('G4 B4 D5 G5'.split())]; bank(84.7, .6)
# skoleveien
svisj(85.45, .8, .02); puls(86.2, 91.9, 'CGDG', 40, 1, 24); blinke(86.3); mel(87.5, B, FELE, KL, 42); plopp(88.35, 260, .03); n(88.3, 1.3, TREM, 'D#4 F#4', 26); [plopp(90.6 + i * .2, 520 + 80 * i, .018, -.5) for i in range(2)]; [n(91.2 + i * .3, .3, CEL, x, 38) for i, x in enumerate(('D3', 'C#3', 'C3'))]; treff(92.45, 'G', 60); bank(92.45, 1.0); mel(92.45, B * .7, FI, 'G4:1 B4:1 D5:2', 50)
# kartet: et slag for hver kommune som lyser opp
svisj(94.0, 1.4, .02); n(94.2, 3.4, SLO, 'G3 C4 E4', 30); n(94.2, 3.4, BAS, 'C2', 32); [plopp(95.1 + i * .075, 300 + 24 * i, .010, r.uniform(-.5, .5)) for i in range(28)]; n(95.1, 2.0, HARPE, 'G4 C5 E5', 32); svisj(97.8, .5, .02); treff(98.4, 'G', 62); bank(98.4, 1.2); mel(98.5, B * .8, FELE, KL2, 42)
# ordføreren med knappene
svisj(99.75, .8, .022); puls(100.5, 104.7, 'DG', 42, 1, 26); [(bank(t, .7), plopp(t + .12, 480 + 120 * i, .024, -.5 + .5 * i), n(t + .1, .4, PIZZ, x, 44)) for i, (t, x) in enumerate(zip((101.35, 102.1, 102.8), ('G4 B4', 'A4 C5', 'B4 D5')))]; n(103.7, .5, TREM, 'D4 F#4 A4', 32); blinke(104.15); stempel(105.2, 'E', 60); gli(105.25)
# kommunestyret
plopp(112.35, 460, .022)
svisj(105.9, .7); puls(106.6, 111.8, 'GCED', 40, 1, 26); [plopp(107.1 + i * .33, 330 + 30 * i, .014, r.uniform(-.6, .6)) for i in range(11)]; mel(107.2, B, HORN, 'D3:1 G3:1 A3:1 B3:2 D4:1 C4:1 B3:1', 38); [n(110.2 + i * .28, .4, PIZZ, x, 44) for i, x in enumerate(('G4', 'A4', 'B4', 'D5'))]
puls(111.9, 113.6, 'C', 36, 0, 22); n(113.5, 2.8, TREM, 'D4 A4', 30); [plopp(113.6 + i * .42, 330 * 2 ** (i * 2 / 12), .022, -.4 + .1 * i) for i in range(7)]; [n(113.6 + i * .42, .4, PIZZ, x, 38 + 2 * i) for i, x in enumerate('D3 E3 F#3 G3 A3 B3 C4'.split())]
stempel(116.4, 'G', 68); mel(116.65, B * .75, FI, KL2, 56); puls(116.6 + B, 118.4, 'G', 46, 1, 32); svisj(118.2, 1.0, .022)
# skal: bolter i jorda
puls(119.4, 129.0, 'GCED', 40, 1, 24); mel(119.6, B, FELE, KL, 40); [mynt(121.15 + i * .06, .005, r.uniform(.2, .6)) for i in range(26)]
for i, (t, ak) in enumerate(((123.62, 'G'), (126.75, 'C'), (128.5, 'D'))): stempel(t, ak, 58 + 3 * i); F.dunk(t + .25, .16, 80, 34, 1.0); [mynt(t + .15 + j * .08, .004, .3) for j in range(4)]
[plopp(t, 420, .02) for t in (125.2, 127.5)]; n(129.3, 1.2, HORN, 'G3 B3 D4', 46); bank(129.3, 1.0)
# klubben står på mynter
svisj(130.3, .9); puls(130.9, 132.6, 'E', 48, 1, 0); [mynt(131.0 + i * .02, .003, r.uniform(-.4, .4)) for i in range(26)]; n(132.7, 2.0, TREM, 'D#4 F#4', 28); plopp(132.75, 240, .03); [mynt(135.0 + i * .045, .005, r.uniform(-.2, .6)) for i in range(30)]; [n(135.1 + i * .22, .3, CEL, x, 40) for i, x in enumerate('G3 F#3 E3 D3 C3 B2'.split())]
[saks(t, .024) for t in (137.35, 137.85, 138.3, 138.85)]; [n(t, .25, KLOKKE, 'E6', 34) for t in (137.35, 137.85, 138.3)]; n(138.85, .7, PI, 'E2 B2', 44)
# Oslo 2024
svisj(138.9, .7); n(139.6, 6.2, SLO, 'E3 G3 B3', 30); n(139.6, 6.2, BAS, 'E2', 32); treff(139.65, 'E', 52); mel(140.0, B * 1.4, CEL, 'E3:1 G3:1 B3:2 A3:1 G3:1 F#3:2', 40); bank(141.0, .8); [saks(t, .022) for t in (143.1, 143.8, 144.5)]; [n(t, .6, PI, x, 38) for t, x in ((143.1, 'B3'), (143.8, 'A3'), (144.5, 'G3'))]
F.sus(280, 1900, .020, (0, 0), (145.2, 0), (146.4, 1), (152.0, .9), (153.4, 0), (SL, 0), bob=6); puls(145.6, 152.2, 'ECGD', 44, 1, 34); [bank(145.6 + i * B, .5) for i in range(12)]; mel(147.65, B * .8, HORN, KL, 48); treff(148.95, 'G', 58); n(149.9, 2.4, KOR, 'B3 E4 G4', 32)
# klossene
svisj(152.3, 1.0, .02); n(153.2, 8.0, SLO, 'E3 B3', 24); [(bank(t, .9), n(t, .7, SLO, ' '.join('G3 B3 D4 E4 G4 B4'.split()[:6 - i]), 34), n(t, .5, BAS, 'E2', 38)) for i, t in enumerate((155.85, 157.55, 158.25, 158.95, 159.65, 160.35))]; mel(160.7, B, PI, 'B4:1 A4:1 E4:3', 34)
# valget
svisj(162.3, 1.2, .018); puls(163.7, 169.6, 'GDCD', 36, 0, 22); plopp(164.6, 300, .028); [F.legg(165.8 + i * .34, F.slag(.1, 150, 1100, 40), .014, .2) for i in range(6)]; blinke(167.0); F.legg(168.0, F.slag(.5, 500, 3500, 7), .012, .3); mel(168.2, B * .7, FELE, KL, 44)
# ungdomsrådet
svisj(169.9, .7); puls(170.5, 176.6, 'CGAD', 42, 1, 28); [plopp(170.45 + i * .16, 420 + 70 * i, .018, -.6 + .3 * i) for i in range(4)]; mel(171.9, B, FI, KL, 42); plopp(173.4, 520, .02); [n(175.05 + i * .3, .3, CEL, x, 44) for i, x in enumerate(('E3', 'D#3', 'E3', 'D#3'))]; svisj(176.7, .5, .018)
treff(177.45, 'G', 68); n(177.45, 1.2, HORN, 'G3 B3 D4 G4', 60); F.legg(177.45, F.slag(1.0, 300, 3000, 4), .02); bank(177.45, 1.4)
# tre hundre navn
svisj(178.95, .7); puls(179.7, 182.6, 'D', 40, 1, 26); penn(180.7, 182.5, .010); [n(180.75 + i * .085, .2, PIZZ, [T('G3')[0] + [0, 2, 4, 7, 9, 12, 14, 16, 19][min(8, i // 2)]], 34 + i) for i in range(20)]; treff(182.45, 'G', 58); [plopp(182.65 + i * .1, 380 + 80 * i, .018, .2 + .2 * i) for i in range(3)]; [F.legg(183.75 + i * .15, F.slag(.07, 300, 2600, 45), .022) for i in range(6)]
# Utsira: fem navn
svisj(184.8, .7); mel(185.3, B, HARPE, KL, 40); n(185.2, 3.6, SLO, 'G3 B3 D4', 26); [penn(186.45 + i * .22, 186.6 + i * .22, .012) for i in range(5)]; [plopp(187.45 + i * .13, 420 + 60 * i, .018, .1 + .12 * i) for i in range(5)]; blinke(187.5); mel(187.7, B * .7, FELE, KL2, 42)
# hvordan gikk det? avisa snurrer inn
svisj(189.3, .8); n(190.2, 4.4, SLO, 'E3 G3', 24); [plopp(190.65 + i * .25, 300 + 50 * i, .024, -.5 + i) for i in range(2)]; [n(192.1 + i * .32, .3, CEL, x, 42) for i, x in enumerate('E3 D#3 E3 D#3 E3 D#3 E3'.split())]; svisj(194.7, .8, .03); bank(195.5, .8); puls(195.5, 197.2, 'D', 38, 0, 22); treff(196.15, 'G', 64); mel(196.15, B * .7, HORN, 'D4:1 G4:1 B4:2', 48)
[F.legg(197.6 + i * .06, F.slag(.03, 1500, 7000, 90), .010, .3) for i in range(25)]; n(197.6, 1.5, TREM, 'D4 A4', 28); blinke(199.12); treff(199.12, 'G', 58); bank(199.12, .7)
# 1928
svisj(199.95, .7); puls(200.7, 203.2, 'CD', 42, 1, 26); [F.legg(200.8 + i * .22, F.slag(.05, 900, 5000, 60), .010) for i in range(10)]; bank(201.95, 1.0); treff(201.95, 'C', 56); [plopp(203.35 + i * .1, 200 + 12 * i, .020, -.6 + .12 * i) for i in range(11)]; n(203.4, 1.0, HORN, 'E3 G3', 42); svisj(204.5, 1.4, .02); n(204.6, 1.3, TREM, 'B3 D4 F#4', 30); bank(205.95, 1.2); treff(205.97, 'E', 58); mel(206.0, B * .7, FELE, 'B4:1 D5:1 G5:2', 44)
# bildene snur seg
svisj(207.4, .8); plopp(208.1, 420, .024); puls(208.7, 216.0, 'GDECGCDG', 40, 1, 30); mel(208.6, B, FI, KL, 48); [plopp(210.4 + i * .07, 400 + 40 * i, .014, r.uniform(-.6, .6)) for i in range(10)]; [(F.legg(212.95 + i * .2, F.slag(.08, 900, 6000, 35), .012, r.uniform(-.5, .5)), n(213.1 + i * .2, .25, PIZZ, x, 42)) for i, x in enumerate('G3 A3 B3 D4 E4 G4 A4 B4 D5 E5 G5'.split())]
# hvem skal holde klubba? pulsen stopper før «Kanskje»
svisj(216.0, 1.2, .022); puls(217.2, 220.2, 'CD', 44, 1, 32); mel(217.3, B * .85, FI, KL2, 48); [plopp(217.35 + i * .1, 420 + 60 * i, .016, -.6 + .24 * i) for i in range(6)]; n(219.4, 2.2, TREM, 'D4 F#4 A4', 28); n(220.4, 1.2, SLO, 'D3 A3', 28); treff(221.55, 'G', 58); blinke(221.6); bank(222.45, 1.8)
n(221.6, 3.6, SLO, 'G3 B3 D4 G4', 44); n(221.6, 3.6, BAS, 'G2', 42); n(221.6, 3.0, HORN, 'G3 D4', 40); [n(222.45 + i * .07, 2.2, HARPE, x, 46) for i, x in enumerate('G3 B3 D4 G4 B4 D5 G5'.split())]; mel(222.5, B * .8, FELE, 'D4:1 G4:1 B4:1 D5:1 G5:2', 46)
mus = F.orkester(sys.argv[2]); st, env = F.stemme(sys.argv[1], R)
u = np.interp(F.t, [0, .4, SL - .9, SL], [0, 1, 1, 0])[:, None]; F.fx *= u * 1.1
F.miks(mus * u, st, env, sys.argv[3], [('øya', 0, 9), ('valget', 9, 32), ('klubba', 32, 51), ('byen', 51, 73), ('loven', 73, 86), ('veien', 86, 100), ('styret', 100, 119), ('skal', 119, 139), ('oslo', 139, 153), ('klosser', 153, 163), ('valg', 163, 179), ('navn', 179, 190), ('avisa', 190, 200), ('1928', 200, 208), ('bildene', 208, 217), ('slutt', 217, SL)])
