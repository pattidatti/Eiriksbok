"""Musikk og effekter til Korona. En lys hverdagsmelodi som blir borte når alt stenger, viruset i kromatiske knips, og melodien tilbake når Norge åpner. Hendelsene følger ordene i data/ord.json."""
import json, re, sys, numpy as np; from pathlib import Path
H = Path(__file__).resolve().parent; sys.path.insert(0, str(H.parent.parent / 'motor')); from lyd import *
d = json.load(open(H / 'data/tidslinje.json')); R, SL = d['replikker'], d['slutt']; W = json.load(open(H / 'data/ord.json')); F = Film(SL, 11); n, mel, r = F.n, F.mel, F.r; B = 60 / 108
S = lambda i: R[i]['start']; E = lambda i: R[i]['slutt']
def O(i, w, k=0): return S(i) + [s for o, s in W[i] if re.sub('[^a-zæøåé0-9]', '', o) == w][k]
TM = 'E4:1 G4:.5 A4:.5 C5:1 B4:.5 A4:.5 G4:1 E4:1 D4:2'; TM2 = 'E4:1 G4:.5 A4:.5 C5:1 D5:.5 E5:.5 D5:1 B4:1 C5:2'
A = {'C': ('E3 G3 C4', 'C2'), 'F': ('F3 A3 C4', 'F2'), 'G': ('G3 B3 D4', 'G2'), 'a': ('E3 A3 C4', 'A2'), 'd': ('F3 A3 D4', 'D2'), 'e': ('E3 G3 B3', 'E2'), 'E': ('E3 G#3 B3', 'E2'), 'b': ('F3 Bb3 D4', 'Bb2')}
def puls(t, til, aks, v=40, tromme=1, flate=0):
    k = 0
    while t < til - .1:
        ak = A[aks[(k // 8) % len(aks)]]; q = k % 8
        if q in (0, 3, 6): n(t, B * .6, PIZZ, ak[1], v + (6 if q == 0 else 0))
        if q in (2, 4, 7): n(t, B * .4, PIZZ, ak[0], v - 8)
        if flate and q == 0: n(t, B * 4.2, SLO, ak[0], flate); n(t, B * 4, BAS, ak[1], flate)
        if tromme:
            if q in (0, 5): F.dunk(t, .034, 92, 48, .3)
            if q in (2, 6): F.legg(t, F.slag(.09, 1200, 6000, 38), .009)
            F.legg(t, F.slag(.035, 6000, 12000, 90), .0028, .3)
        t += B / 2; k += 1
def plopp(t, h, g=.018, p=0): q = np.arange(int(.13 * SR)) / SR; F.legg(t, np.sin(2 * np.pi * np.cumsum(h * (1 + 5 * q)) / SR) * np.exp(-q * 24), g, p)
def svisj(t, d_=.7, g=.02): x = F.slag(d_, 400, 4200, .1); F.legg(t, x * np.sin(np.pi * np.linspace(0, 1, len(x))) ** 2, g)
def bank(t, g=1.0): F.legg(t, F.slag(.14, 160, 2200, 30), .055 * g); F.dunk(t, .10 * g, 110, 55, .6)
def treff(t, ak, v=52): n(t, .5, SLO, A[ak][0], v); n(t, .5, HORN, A[ak][0], v - 10); n(t, .5, BAS, A[ak][1], v)
def blinke(t): [n(t + i * .05, 1.0, KLOKKE, x, 30) for i, x in enumerate('G5 C6 E6'.split())]
def virus(t, v=44, k=4): [n(t + i * .11, .14, PIZZ, x, v) for i, x in enumerate('E4 F4 E4 Eb4 E4 F4 F#4 G4'.split()[:k])]
def rull(t, L=1.2, g=.010): [F.legg(t + i * .055, F.slag(.03, 1800, 7000, 90), g, r.uniform(-.3, .3)) for i in range(int(L / .055))]
def ned(t): [n(t + i * .16, .3, CEL, x, 40) for i, x in enumerate('E3 D#3 D3 C#3'.split())]
# 0-3: blokka
puls(.4, S(1) - .2, 'CaFG', 38, 1, 22); mel(.5, B, FI, TM, 46); [plopp(O(0, 'i') + .2 + i * .07, 420 + 40 * (i % 7), .010, r.uniform(-.6, .6)) for i in range(16)]
n(S(1), 2.2, TREM, 'E3 A3', 28); [(bank(t + .12, 1.2), treff(t + .12, a, 58)) for t, a in ((O(1, 'skoler'), 'a'), (O(1, 'kinoer'), 'F'), (O(1, 'frisører'), 'E'))]; n(O(1, 'alt'), 2.0, SLO, 'E3 G#3 B3', 26)
svisj(S(2) - .4, 1.4, .014); [plopp(S(2) + .1 + i * .06, 500 + 60 * i, .012, -.5 + .1 * i) for i in range(10)]; rull(O(2, 'regningen') - .25, 1.2); n(S(2), 2.8, TREM, 'E4 B4', 24)
puls(S(3) - .2, O(3, 'blir') - .2, 'aF', 38, 1, 22); mel(O(3, 'blir') - .2, B * .55, HARPE, 'A3:1 C4:1 E4:1 A4:1 G3:1 B3:1 D4:1 G4:1', 42); svisj(O(3, 'blir'), 1.6, .018)
# 4-8: viruset
svisj(E(3) + .1, 1.1); [F.legg(S(4) + .25 + i * .5, F.slag(.09, 700, 4000, 30), .016) for i in range(3)]; puls(S(4) + .4, E(4), 'ae', 36, 0, 22); [plopp(O(4, 'syke') + i * .09, 300 - 12 * i, .014, r.uniform(-.5, .5)) for i in range(9)]; virus(O(4, 'koronavirus') - .2, 52, 8); treff(O(4, 'covid19') - .1, 'E', 52); bank(O(4, 'covid19') - .1, .6)
puls(S(5), O(5, 'da'), 'aFdE', 40, 1, 26); [(svisj(O(5, w) - .6, .6, .013), plopp(O(5, w) + .1, h, .024), virus(O(5, w) + .1, 40)) for w, h in (('italia', 420), ('iran', 480), ('sørkorea', 560))]; [plopp(O(5, 'hele') + i * .05, 300 + 14 * i, .008, r.uniform(-.7, .7)) for i in range(34)]; treff(O(5, 'pandemi') - .05, 'a', 66); bank(O(5, 'pandemi') - .05, 1.6)
n(S(6), 4.0, SLO, 'A3 E4', 24); plopp(O(6, 'funnet'), 520, .026); [n(O(6, 'funnet') + i * 1.1, .8, KLOKKE, 'E6', 26) for i in range(4)]; svisj(O(6, 'én') - .3, 1.0, .016); mel(O(6, 'det'), B * .8, PI, 'E4:1 G4:1 E4:2', 34)
for i, (w, k, ak) in enumerate((('ti', 0, 'a'), ('tjue', 0, 'F'), ('førti', 0, 'd'), ('åtti', 0, 'E'))): t = O(7, w, k); [plopp(t + j * .028, 380 + 50 * i + 20 * j, .011, r.uniform(-.6, .6)) for j in range(6 + 6 * i)]; treff(t + .25, ak, 48 + 5 * i); F.dunk(t + .25, .06 + .02 * i, 90, 45, .5)
puls(S(7) + .4, E(7), 'aFdE', 38 , 1, 24); [n(S(8) + .3 + i * .19, .2, PIZZ, 'A3', 32) for i in range(11)]; t0 = O(8, 'går'); [n(t0 + i * .085, .25, PIZZ, 45 + i, 34 + i) for i in range(0)]
[n(t0 + i * .12, .4, FI, x, 36 + 2 * i) for i, x in enumerate('A3 B3 C4 D4 E4 F4 G4 A4 B4 C5 D5 E5 F5 G5 A5'.split())]; n(t0, 2.0, TREM, 'A3 E4', 34); treff(t0 + 1.95, 'a', 66); bank(t0 + 1.95, 1.2); virus(t0 + 2.3, 50, 8); n(t0 + 2.0, 3.4, SLO, 'A3 C4 E4', 34); mel(t0 + 2.9, B, HORN, 'A3:1 C4:1 B3:1 E3:2', 40)
# 9-13: sykehuset og bremsen
svisj(S(9) - .8, .8); puls(S(9), O(9, 'doble') - .2, 'C', 36, 0, 22); n(O(9, 'doble') - .2, .6, TREM, 'C4 F#4', 38); F.floyte(O(9, 'doble') + .35, .004); bank(O(9, 'doble') + .35, .8); [n(O(9, 'doble') + .4 + i * .13, .2, PIZZ, x, 42) for i, x in enumerate('G4 E4 G4 E4 F4 E4'.split())]
[plopp(O(9, w) - .1 + i * .1, b + 40 * i, .018, -.5 + .2 * i) for w, b in (('pustemaskiner', 420), ('sykepleiere', 560)) for i in range(6)]; puls(O(9, 'det'), E(9), 'CF', 36, 1, 24); [n(O(9, 'pustemaskiner') + i * .8, .12, KLOKKE, 'A5', 24) for i in range(5)]
puls(S(10) - .1, O(10, 'legene') - .3, 'd', 42, 1, 30); [F.legg(S(10) + i * .16, F.slag(.12, 250, 1600, 22), .010, r.uniform(-.7, .7)) for i in range(12)]; n(O(10, 'legene') - .3, 2.6, SLO, 'D3 A3 C4', 34); n(O(10, 'legene') - .3, 2.6, TREM, 'D4 F4', 24); [n(O(10, 'legene') + i * .46, .3, CEL, x, 44) for i, x in enumerate('D3 A2 D3 A2 D3'.split())]
svisj(S(11) - .6); [plopp(S(11) - .3 + i * .045, 260 + 10 * i, .007, r.uniform(-.3, .3)) for i in range(32)]; F.legg(O(11, 'syke'), F.slag(.25, 900, 6000, 10), .02); m = O(11, 'planen', 1); bank(m + .1, .8); n(m + .4, 2.2, HORN, 'C3 G3', 40); [n(m + .5 + i * .15, .4, HARPE, x, 38) for i, x in enumerate('C5 B4 A4 G4 F4 E4 D4 C4 G3 E3 C3'.split())]; treff(m + 2.3, 'C', 56); blinke(O(11, 'én') - .1)
s = S(12) - .7; [plopp(s + i * .44 + .35, 420 + 80 * i, .024, -.4 + .3 * i) for i in range(2)]; puls(S(12), O(12, 'hoppe'), 'CF', 38, 1, 24); mel(S(12), B * .8, FI, TM, 38); h = O(12, 'hoppe'); [n(h + i * .08, .2, PIZZ, x, 42) for i, x in enumerate('G5 F5 E5 D5 C5 B4 A4 G4'.split())]; F.legg(h + .8, F.slag(.2, 200, 1400, 18), .035)
b = O(12, 'bremsen') - .12; svisj(O(12, 'tråkke') - .4, .6); bank(b + .16, 2.2); F.legg(b + .2, F.slag(.7, 1800, 4200, 6), .018); treff(b + .16, 'G', 66)
svisj(S(13) - .6); puls(S(13), O(13, 'faktisk') - .3, 'CG', 38, 1, 26); svisj(O(13, 'faktisk') - .9, .9, .014); treff(O(13, '73'), 'C', 60); blinke(O(13, '73')); mel(O(13, '73') + .1, B * .8, HORN, 'E3:1 G3:1 C4:2', 44); n(O(13, 'viruset') - .2, 2.4, SLO, 'A3 C4 E4', 30); n(O(13, 'viruset') - .2, 1.8, CEL, 'A2', 38)
# 14-17: regningen
svisj(S(14) - .8); rull(S(14) - .5, 1.0); n(S(14) + .5, .4, KLOKKE, 'C6 E6', 40); bank(S(14) + .5, .6); m = O(14, 'mister'); puls(S(14) + .7, m, 'a', 38, 1, 24)
for i, x in enumerate(('E3 A3 C4', 'D3 G3 B3', 'C3 F3 A3', 'B2 E3 G#3')): t = m + .35 + i * .55; F.legg(t, F.slag(.05, 900, 5000, 60), .04); bank(t, .7); n(t, .9, SLO, x, 42); n(t, .9, PI, x.split()[0], 40)
rull(m, 1.5, .008); n(E(14) - .3, 1.0, CEL, 'E2', 40); puls(S(15), E(15), 'ad', 32, 0, 22); [(bank(t - .1, .6), n(t - .1, .5, PIZZ, x, 46)) for t, x in ((O(15, 'jobb'), 'C4 E4'), (O(15, 'møte'), 'B3 D4'), (O(15, 'lønn') - .1, 'A3 C4'))]; ned(O(15, 'lønn') + .3)
svisj(S(16) - .5); puls(S(16), O(16, 'men') - .3, 'CF', 42, 1, 26); mel(S(16) + .1, B * .75, FI, TM2, 46); bank(O(16, 'tar') + .15, .4); svisj(O(16, 'men') - .3, 1.1); [F.legg(O(16, 'frisør') + i * .27, F.slag(.08, 3000, 10000, 50), .016, -.1) for i in range(4)]; k = O(16, 'klippe') + .15; n(k, .6, KLOKKE, 'C5 F#5', 52); bank(k, 1.4); [n(k + .3 + i * .12, .2, PIZZ, x, 44) for i, x in enumerate('E4 Eb4 D4 Db4'.split())]
svisj(S(17) - .6); [rull(O(17, 'skjevt') - .2 + i * .14, .8 + .1 * i, .005) for i in range(6)]; n(S(17), 4.2, SLO, 'A3 C4 E4', 30); n(S(17), 4.2, BAS, 'A2', 32); mel(O(17, 'folk'), B, CEL, 'A3:1 G3:1 F3:1 E3:2', 42)
# 18-21: de unge
svisj(S(18) - .9, 1.1); n(S(18), 3.4, SLO, 'F3 A3 C4', 26); plopp(O(18, 'uten'), 460, .022); b = O(18, 'barn') - .2; [plopp(b + .1 + i * .13, 480 + 80 * i, .02, -.5 + .5 * i) for i in range(3)]; puls(b, O(19, 'klassen') - .2, 'FCGa', 42, 1, 28); mel(b, B * .8, FI, TM2, 44); v = O(19, 'syke'); svisj(v - .5, .5, .014); plopp(v, 620, .03)
for i, (w, x) in enumerate((('klassen', 'C4 E4 G4'), ('treningen', 'B3 D4 G4'), ('vennene', 'A3 C4 E4'), ('festene', 'G3 B3 E4'))): t = O(19, w); n(t, 1.1, PI, x, 42 - 3 * i); n(t, 1.2, SLO, x, 30 - 3 * i); svisj(t - .1, .5, .014); F.dunk(t, .05, 80, 40, .4)
svisj(S(20) - .5); puls(S(20), E(20), 'ad', 34, 0, 20); [n(O(20, 'halvparten') + i * .13, .25, CEL, x, 42) for i, x in enumerate('E3 D#3 E3 D#3 E3 D#3'.split())]; [(plopp(O(20, 'delvis') + .45 + (i * 5 % 12) * .12, 560 - 25 * i, .016, r.uniform(-.5, .5)), F.legg(O(20, 'delvis') + 1.1 + (i * 5 % 12) * .12, F.slag(.1, 250, 1500, 30), .014)) for i in (1, 3, 5, 6, 7, 9, 11)]
[bank(t, .7) for t in (S(21) - .4, S(21) + .1)]; ne = O(21, 'nei') - .1; bank(ne + .05, 1.8); treff(ne + .05, 'E', 58); [plopp(S(21) + 2.0 + i * .06, 280 + 20 * i, .010, -.4) for i in range(16)]; [plopp(S(21) + 2.03 + i * .022, 220 + 8 * i, .005, .4) for i in range(45)]; t = O(21, 'større') - .1; F.legg(t, F.slag(.4, 300, 2200, 8), .03); n(t, 1.2, TREM, 'E4 Bb4', 32); [n(t + .4 + i * .2, .2, PIZZ, x, 36 - 2 * i) for i, x in enumerate('E4 Eb4 E4 Eb4 E4 Eb4'.split())]; mel(O(21, '16'), B, PI, 'A3:1 E4:1 C4:2', 36)
# 22-25: vaksinen
svisj(S(22) - .8, .9, .016); [n(S(22) + i * .22, 1.0, KLOKKE, x, 24) for i, x in enumerate('G5 E5 C6 G5 E6 C6 G5 E6'.split())]; n(S(22) - .1, 4.6, SLO, 'E3 G3 C4', 28); sa = O(22, 'satt') - .1; plopp(sa, 700, .024); mel(sa + .2, B * .7, HARPE, 'C4:1 E4:1 G4:1 C5:2', 44); i0 = O(22, 'en') - .3; F.floyte(i0, .008); puls(i0 + .5, E(22), 'dFCG', 38, 1, 22); [plopp(i0 + .7 + i * .11, 420 + 40 * i, .014, -.4 + .2 * i) for i in range(5)]; virus(O(22, 'igjen') + .2, 50, 8); st = O(22, 'færre') + .1; bank(st, 1.8); treff(st, 'C', 64); F.legg(st, F.slag(.5, 300, 2500, 8), .025)
svisj(S(23) - .7); F.sus(250, 1700, .010, (0, 0), (S(23) - .5, 0), (S(23) + .3, 1), (E(23), 1), (S(24) + .3, .25), (S(25) + 4, .25), (S(25) + 4.4, 0), (SL, 0), bob=5); treff(O(23, 'fem') - .1, 'F', 52); puls(S(23), O(23, 'hvem') - .2, 'FC', 40, 1, 26); om = O(23, 'kommer') - .4; [n(om + i * .13, .3, HARPE, x, 38) for i, x in enumerate('C6 B5 A5 G5 F5 E5 D5 C5 B4 G4'.split())]; bank(om + 1.3, 1.0); [plopp(O(23, 'hvem') - .15 + i * .18, 420 + 90 * i, .022, -.4 + .4 * i) for i in range(3)]; n(O(23, 'hvem') - .1, 1.4, TREM, 'D4 G4', 28)
puls(S(24), E(24), 'aFCG', 36, 1, 22); [(plopp(t, 460, .02, p), treff(t + .1, a, 46)) for t, p, a in ((O(24, 'lettest') - .4, -.4, 'a'), (O(24, 'jobber') - .6, .4, 'C'))]
[n(S(25) + i * .14, .4, FI, x, 32 + i) for i, x in enumerate('E4 F4 F#4 G4 G#4 A4 A#4 B4 C5 C#5'.split())]; puls(S(25), O(25, 'hvis') - .5, 'dE', 42, 1, 30); treff(O(25, 'gå') + .2, 'C', 54); svisj(O(25, 'hvis') - .5); [n(O(25, 'hvis') + i * .3, .3, CEL, x, 42) for i, x in enumerate('E3 D#3 E3 D#3 D3'.split())]; plopp(O(25, 'hvis') + .15, 360, .026)
# 26-28: åpningen, og de som mangler
svisj(S(26) - .7); do, fe = S(26) + .1, S(27); C_ = [T('C4')[0] + x for x in (0, 4, 7, 12, 16, 19, 24)]; [n(do + i * (fe - do - .8) / 32, .5, HARPE, [C_[(i * 3) % 7]], 24 + i // 3) for i in range(32)]; puls(do + .5, O(26, 'reglene') - .4, 'CFaG', 36, 1, 24); t = O(26, 'reglene'); bank(t - .8, .5); n(t - .2, 2.4, SLO, 'G3 B3 D4', 30); F.legg(t + .1, F.slag(.7, 200, 900, 5), .012); treff(t + 1.0, 'G', 48)
n(S(27), 2.9, TREM, 'G3 D4 G4', 32); ap = O(27, 'forsvinner'); rull(ap - .1, .6, .012); bank(ap, 1.6); treff(ap, 'C', 72); puls(ap, S(28) - 1.0, 'CFGC', 50, 1, 38); mel(ap, B * .8, FI, TM2, 60); mel(ap, B * .8, HORN, TM2, 44); no = O(27, 'norge'); [blinke(no + i * .9) for i in range(4)]; F.sus(400, 2600, .016, (0, 0), (ap, 0), (ap + .6, 1), (S(28) - 1.6, .9), (S(28) - .4, 0), (SL, 0), bob=7); mel(ap + B * .8 * 9, B * .8, FI, TM2, 56)
n(S(28) - .6, 4.5, SLO, 'A3 E4', 24); n(S(28) + 1.0, 2.5, PI, 'A3', 38); mel(O(28, 'før'), B * 1.7, PI, 'E4:1 G4:1 A4:1 E4:2 D4:1 C4:1 A3:3', 38, 0, 1.5); n(O(28, 'rundt') - .4, 7.0, KOR, 'A3 C4 E4', 32); n(O(28, 'rundt') - .4, 7.0, SLO, 'A2 E3 C4', 28); [n(O(28, 'rundt') - .3 + i * .21, 1.6, KLOKKE, [76 + [0, 3, 5, 8, 12, 15][int(r.integers(6))]], 15) for i in range(24)]
# 29-30: etterpå
svisj(S(29) - .7); puls(S(29) + .2, O(29, 'godt') - .3, 'aFCG', 34, 1, 22); [F.legg(S(29) - .5 + i * .07, F.slag(.05, 700, 4000, 60), .009, r.uniform(-.5, .5)) for i in range(16)]; g = O(29, 'godt') - .1; bank(g, 1.6); treff(g, 'C', 60); svisj(O(29, 'men') - .3, .9); t = O(29, 'ikke') - .3; F.legg(t, F.slag(.4, 500, 1800, 6), .016); n(t + .2, 1.6, TREM, 'E4 Bb4', 28); [n(t + .4 + i * .22, .25, CEL, x, 42) for i, x in enumerate('E3 Eb3 D3 Db3'.split())]
svisj(S(30) - .6); puls(S(30), O(30, 'når') - .2, 'CFaG', 38, 1, 26); mel(S(30), B, FI, TM, 42); rull(O(30, 'men') - .2, 1.2); [plopp(O(30, 'vet') - .1 + i * .12, 420 + 60 * i, .014, -.6 + .3 * i) for i in range(5)]; b = O(30, 'bremse') - .1; bank(b, 1.8); n(b + .1, 1.0, SLO, 'D3 G3 C4', 30); n(O(30, 'hvem') - .1, 1.2, TREM, 'G3 D4', 28); plopp(O(30, 'hvem') + .05, 520, .026)
t = E(30) - .2; mel(t, B, PI, 'E4:1 G4:.5 A4:.5 C5:1 D5:3', 46, 0, 1.6); n(t, 3.6, SLO, 'G3 C4 D4', 38); n(t, 3.6, BAS, 'G2', 36); [n(t + .3 + i * .09, 2.4, HARPE, x, 38) for i, x in enumerate('G3 C4 D4 G4 C5 D5'.split())]
mus = F.orkester(sys.argv[2]); st_, env = F.stemme(sys.argv[1], R); u = np.interp(F.t, [0, .4, SL - .9, SL], [0, 1, 1, 0])[:, None]; F.fx *= u
F.miks(mus * u, st_, env, sys.argv[3], [('blokka', 0, S(4)), ('viruset', S(4), S(9)), ('sykehuset', S(9), S(14)), ('regningen', S(14), S(18)), ('unge', S(18), S(22)), ('vaksinen', S(22), S(26)), ('åpent', S(26), S(28)), ('lysene', S(28), S(29)), ('slutt', S(29), SL)])
