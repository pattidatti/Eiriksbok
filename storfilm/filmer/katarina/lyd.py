"""Musikk og effekter til Katarina den store. En liten hoffdans på cembalo-aktig harpe og stryk for fasaden, og en langsom, mørk melodi på cello for bøndene bak.
Når slottet snus, tar cellomelodien over den samme dansen. Hendelsene følger ordene i data/ord.json."""
import json, sys, numpy as np; from pathlib import Path
H = Path(__file__).resolve().parent; sys.path.insert(0, str(H.parent.parent / 'motor')); from lyd import *
d = json.load(open(H / 'data/tidslinje.json')); R, SL = d['replikker'], d['slutt']; W = json.load(open(H / 'data/ord.json')); F = Film(SL, 31); n, mel, r = (lambda t, d, i, x, v=60: F.n(t, d, i, [x] if isinstance(x, (int, np.integer)) else x, v)), F.mel, F.r; B = 60 / 116
S = lambda i: R[i]['start']; E = lambda i: R[i]['slutt']
def O(i, w, k=0): return S(i) + [s for o, s in W[i] if o == w][k]
# Hoffdansen i G-dur, og bondemelodien i e-moll (de samme tonene, langsomt)
TM = 'D4:.5 G4:.5 B4:1 A4:.5 G4:.5 A4:.5 B4:.5 G4:1 D4:1 G4:2'; TM2 = 'B4:.5 C5:.5 D5:1 C5:.5 B4:.5 A4:.5 C5:.5 B4:1 A4:1 G4:2'; BM = 'E3:1.5 G3:.5 B3:2 A3:1 G3:1 F#3:2 E3:3'; BM2 = 'B2:1.5 E3:.5 G3:2 F#3:1 E3:1 D#3:2 E3:3'
A = {'G': ('G3 B3 D4', 'G2'), 'C': ('G3 C4 E4', 'C3'), 'D': ('F#3 A3 D4', 'D3'), 'e': ('G3 B3 E4', 'E2'), 'a': ('A3 C4 E4', 'A2'), 'b': ('F#3 B3 D4', 'B2'), 'B': ('F#3 B3 D#4', 'B2'), 'E': ('G#3 B3 E4', 'E2')}
def puls(t, til, aks, v=38, tromme=1, flate=0):
    k = 0
    while t < til - .1:
        ak = A[aks[(k // 8) % len(aks)]]; q = k % 8; tr = T(ak[0])
        if q in (0, 4): n(t, B * .6, PIZZ, ak[1], v + (6 if q == 0 else 0))
        if q in (2, 6): n(t, B * .4, PIZZ, ak[0], v - 8)
        n(t, B * .45, HARPE, tr[[0, 1, 2, 1][k % 4]] + 12, v - 10)
        if flate and q == 0: n(t, B * 4.2, SLO, ak[0], flate); n(t, B * 4, BAS, ak[1], flate)
        if tromme:
            if q in (0, 4): F.dunk(t, .03, 92, 48, .3)
            if q in (2, 6): F.legg(t, F.slag(.08, 1200, 6000, 40), .008)
        t += B / 2; k += 1
def marsj(t, til, g=1.0):
    k = 0
    while t < til: F.legg(t, F.slag(.09, 700, 5000, 34), (.028 if k % 4 == 0 else .014) * g, .15); (k % 4 == 0) and F.dunk(t, .05 * g, 88, 46, .35); t += B / 2; k += 1
def plopp(t, h, g=.018, p=0): q = np.arange(int(.13 * SR)) / SR; F.legg(t, np.sin(2 * np.pi * np.cumsum(h * (1 + 5 * q)) / SR) * np.exp(-q * 24), g, p)
def svisj(t, d_=.8, g=.018): x = F.slag(d_, 300, 3400, .1); F.legg(t, x * np.sin(np.pi * np.linspace(0, 1, len(x))) ** 2, g)
def bank(t, g=1.0): F.legg(t, F.slag(.14, 160, 2200, 30), .055 * g); F.dunk(t, .10 * g, 110, 55, .6)
def treff(t, ak, v=52): n(t, .5, SLO, A[ak][0], v); n(t, .5, HORN, A[ak][0], v - 10); n(t, .5, BAS, A[ak][1], v)
def blinke(t, v=30): [n(t + i * .05, 1.0, KLOKKE, x, v) for i, x in enumerate('B5 D6 G6'.split())]
def opp(t, dt=.07, v=36): [n(t + i * dt, .4, HARPE, x, v + i) for i, x in enumerate('G3 B3 D4 G4 B4 D5 G5 B5'.split())]
def ned(t, v=40): [n(t + i * .16, .3, CEL, x, v) for i, x in enumerate('B2 A#2 A2 G#2'.split())]
def papir(t, g=.02, p=0): F.legg(t, F.slag(.22, 1800, 9000, 16), g, p)
def kulisse(t): svisj(t, .95, .022); [F.legg(t + i * .11, F.slag(.05, 400, 1900, 60), .008) for i in range(8)]; bank(t + .9, .7)  # taljer og tau, og et dunk når kulissen er på plass
def steg(t, k=5, dt=.17, p=0): [F.legg(t + i * dt, F.slag(.05, 250, 1300, 60), .014, p) for i in range(k)]
for t in (S(2) - .95, S(5) - .7, S(7) - 1, S(9) - .85, S(12) - .75, S(13) - 1.05, S(14) - .45, S(15) - .7, S(16) - .5, O(16, 'han') - .55, S(17) - .75, S(20) - .75, S(21) - .8, S(22) - .8, O(24, 'men') - .25, S(25) - .9, S(26) - .5, S(27) - .6, S(28) - .55): kulisse(t)
# 0-1 kronen
svisj(.2, 1.8, .03); opp(.5, .12, 34); puls(2.0, O(0, 'makten') - .3, 'GDeC', 40, 1, 24); mel(2.1, B, FI, TM, 46); marsj(O(0, 'sommeren'), O(0, 'sommeren') + 2.2, .5); m = O(0, 'makten') - .1; bank(m, 1.4); [n(m + i * .07, .5, KLOKKE, x, 34) for i, x in enumerate('G5 B5 D6 G6 B6 G6 D6 B5'.split())]; treff(m + .75, 'G', 60); puls(m + .8, S(1) - .1, 'Ce', 38, 1, 24); papir(O(0, 'hennes'), .04); ned(O(0, 'hennes'))
puls(S(1), O(1, 'så') - .2, 'GCD', 42, 1, 30); mel(S(1) + .1, B, HORN, TM, 46); treff(O(1, 'store'), 'G', 56); blinke(O(1, 'fornuft') - .2); plopp(O(1, 'lover') - .3, 480, .024); n(O(1, 'så'), 3.4, TREM, 'E3 B3', 34); st = O(1, 'mindre') - .2; [F.legg(st + i * .08, F.slag(.06, 500, 2400, 40), .014) for i in range(7)]; bank(st + .6, 1.2); mel(E(1) - .1, B * 1.1, CEL, BM, 46)
# 2-4 kartet
puls(S(2), S(3) - .3, 'GeCD', 38, 1, 24); mel(S(2) + .2, B, HARPE, TM2, 38); s = O(2, 'russisk'); opp(s, .06, 30); bank(O(2, 'stettin') + .2, 1); plopp(O(2, 'polen') - .1, 420, .024); papir(O(2, 'heter')); plopp(O(2, 'sophie') - .1, 620, .022)
puls(S(3), S(4) - .3, 'eaCD', 38, 1, 26); [F.legg(O(3, 'makt') + .1 + i * .17, F.slag(.1, 2400, 8000, 30), .018 - .003 * i) for i in range(4)]; steg(O(3, 'giftet'), 7); plopp(O(3, 'bort') - .1, 330, .022); n(O(3, 'bort'), 2, CEL, 'E3 B3', 34); treff(O(3, 'russland') - .1, 'D', 56); bank(O(3, 'russland') - .1, 1)
puls(S(4), S(5) - .3, 'GCDG', 42, 1, 28); mel(S(4) + .1, B, FI, TM2, 46); [plopp(O(4, 'russisk') - .2 + i * .13, 440 + 90 * i, .022) for i in range(3)]; svisj(O(4, 'kirke') - .1, .5); F.klokke(O(4, 'kirke') + .4, .045); papir(O(4, 'navn')); blinke(O(4, 'katarina') + .1, 40); treff(O(4, 'katarina') + .1, 'G', 56)
# 5-6 vennene
n(S(5), 2.8, SLO, 'E3 G3 B3', 28); mel(S(5) + .1, B, CEL, 'E3:1 G3:1 F#3:1 D#3:2', 42); papir(O(5, 'ulykkelig') + .1, .045); a = O(5, 'gjør'); puls(a, S(6) - .2, 'GCDG', 42, 1, 28); steg(O(5, 'offiserene') - .5, 6, .17, -.4); steg(O(5, 'adelen') - .2, 7, .15, -.4); mel(O(5, 'venner'), B, FELE, TM, 44); plopp(O(5, 'jorda') - .3, 380, .024)
puls(S(6), O(6, 'velger') - .2, 'DG', 40, 1, 26); bank(O(6, 'keiser') + .05, 1); treff(O(6, 'keiser') + .05, 'D', 52); f = O(6, 'velger') - .05; [n(f + i * .08, .5, KLOKKE, x, 34) for i, x in enumerate('D6 B5 G5 B5 D6 G6 B6'.split())]; treff(f + .8, 'G', 60); g = O(6, 'gå') - .1; [n(g + i * .06, .2, HARPE, 78 - 3 * i, 40) for i in range(14)]; bank(g, 1.6); bank(g + .75, 1)
n(O(6, 'kort'), 7.2, SLO, 'E2 B2 E3', 30); n(O(6, 'kort'), 7.2, KOR, 'E3 G3', 22); F.stonn(O(6, 'fangenskap') - .6, 95, 1.0, .02); bank(O(6, 'fangenskap') - .05, 1.8); F.legg(O(6, 'ingen'), F.slag(.8, 900, 5000, 6), .012); mel(O(6, 'vet'), B * 1.4, CEL, 'E3:1 F#3:1 G3:1.5 F#3:.5 D#3:3', 40); F.klokke(E(6) + 1.2, .018)
# 7-8 filosofene
puls(S(7), S(8) - .3, 'GDCG', 40, 1, 28); mel(S(7) + .1, B, FI, TM, 46); papir(O(7, 'leser') - .2); [papir(O(7, 'filosofene') + i, .012) for i in (.2, 1.0, 1.9)]; bank(O(7, 'filosofene') - .1, .5); bank(O(7, 'nye') + .2, .5); blinke(O(7, 'fornuft') - .3, 34); [plopp(O(7, 'folket') - .3 + i * .1, 480 + 70 * i, .018) for i in range(3)]
puls(S(8), S(9) - .7, 'CGaD', 44, 1, 30); mel(S(8) + .1, B, FELE, TM2, 46); [papir(O(8, 'skriver') + .25 + i * .28, .02, .1 * i) for i in range(4)]; blinke(O(8, 'skryter') - .1, 38); [F.legg(O(8, 'skryter') + i * .09 + r.uniform(0, .03), F.slag(.04, 900, 4500, 60), .016, r.uniform(0, .6)) for i in range(12)]; bank(O(8, 'skoler') - .1, 1); F.klokke(O(8, 'skoler') + .2, .03, .3); [bank(O(8, 'trykt') - .1 + i * .1, .35) for i in range(8)]
# 9-11 lovene
puls(S(9), S(10) - .2, 'GCGD', 42, 1, 28); mel(S(9) + .2, B, HORN, TM, 44); [steg(O(9, 'utsendinger') - .6 + i * .28, 4, .15, -.4 + .2 * i) for i in range(5)]; [F.legg(O(9, 'skriver') - .2 + i * .06, F.slag(.05, 2500, 8000, 50), .006) for i in range(20)]
n(S(10), 1.6, TREM, 'D3 A3', 30); f = O(10, 'forbudt') - .1; bank(O(10, 'blir') + .1, 1); bank(f, 2.4); treff(f, 'B', 62); k = O(10, 'aldri') - .3; puls(O(10, 'men') - .2, O(10, 'det') - .1, 'ea', 40, 1, 24); [n(k + i * .11, .12, [PIZZ, FELE][i % 2], 55 + int(r.integers(0, 14)), 36) for i in range(22)]; svisj(O(10, 'kommer') - .1, .5); treff(O(10, 'én') - .05, 'e', 56); ned(O(10, 'ny'))
n(S(11), 4.6, SLO, 'E2 B2 G3', 28); mel(S(11) + .1, B * 1.2, CEL, BM, 46); F.legg(O(11, 'bordet') - .2, F.slag(.2, 300, 1500, 18), .03); bank(O(11, 'ikke'), 1)
# 12 Montesquieu
puls(S(12), O(12, 'nei') - .1, 'aDGC', 40, 1, 26); mel(S(12) + .2, B, PIZZ, TM2, 44); s = O(12, 'deles') - .2; [n(s + i * .14, .5, KLOKKE, x, 34) for i, x in enumerate('G5 B5 D6'.split())]; papir(s, .04); q = O(12, 'nei') - .05; bank(q, 2); treff(q, 'B', 64); [n(q + .1 + i * .06, .3, KLOKKE, x, 34) for i, x in enumerate('D6 B5 G5'.split())]
st = O(12, 'russland'); puls(st, S(13) - 1.1, 'GCDGe', 44, 1, 34); F.sus(80, 600, .02, (0, 0), (st - .2, 0), (st + .8, 1), (st + 1.6, 0), (SL, 0)); mel(st, B, HORN, TM, 52); treff(O(12, 'én', 1) - .1, 'G', 60); blinke(O(12, 'hvem') + .2, 42)
# 13 slottet snus
v = O(13, 'hvem') - .15; F.stonn(v, 72, 1.5, .045); F.stonn(v + .1, 109, 1.3, .03, .2); svisj(v, 1.1, .035); bank(v + 1.05, 1.8); n(v, 9.6, SLO, 'E2 B2 E3', 34); n(v + .4, 9, KOR, 'E3 G3 B3', 26); mel(v + 1, B * 1.25, CEL, BM + ' ' + BM2, 56); [F.legg(O(13, 'millioner') + i * .06, F.slag(.05, 250, 1300, 60), .012, r.uniform(-.7, .7)) for i in range(26)]; [papir(O(13, 'bundet') + i * .12, .014) for i in range(5)]; steg(O(13, 'får'), 6, .15); F.legg(O(13, 'uten') + .02, F.slag(.3, 200, 1800, 12), .06); bank(O(13, 'uten') + .02, 1.4)
# 14-15 adelen og greina
puls(S(14), S(15) - .4, 'CGeD', 40, 1, 28); mel(S(14) + .2, B, FI, TM2, 42); papir(O(14, 'slutt') + .05, .04); [bank(O(14, 'adelen') + i * .48, .45) for i in range(6)]; opp(O(14, 'adelen', 1) - .2, .08, 38); treff(O(14, 'makten') - .1, 'G', 58)
puls(S(15), O(15, 'sager') - .2, 'C', 38, 0, 24); g0 = O(15, 'sager') - .15; [F.legg(g0 + i * .157, F.slag(.13, 900 + 500 * (i % 2), 5200, 12), .024) for i in range(6)]; k = O(15, 'greina') + .1; F.legg(k, F.slag(.35, 300, 5200, 16), .09); bank(k, 1.6); n(k + .1, 2.0, TREM, 'E4 A#4', 32)
# 16 klagen
n(S(16), 3.8, SLO, 'E3 G3 B3', 30); mel(S(16), B * 1.1, CEL, 'B3:1 A3:1 G3:1 F#3:1 E3:2', 46); papir(O(16, 'klage') - .1, .05); bank(O(16, 'klage'), 2.2); treff(O(16, 'klage'), 'B', 58); h = O(16, 'han'); n(h - .3, 6, SLO, 'E2 B2 E3', 34); mel(h, B * 1.3, CEL, BM, 54); F.sus(300, 1500, .010, (0, 0), (h, 0), (h + 1, 1), (E(16) + .6, 1), (S(17) - .2, 0), (SL, 0), bob=.5); [F.legg(h + .4 + i * .42, F.slag(.1, 300, 2400, 26), .018) for i in range(9)]; [F.legg(h + .55 + i * .42, F.slag(.16, 2600, 8000, 30), .007) for i in range(9)]
# 17-19 opprøret
n(S(17), 3.6, TREM, 'E3 B3', 32); p0 = O(17, 'keiseren') - .3; bank(p0, 1.4); svisj(p0, 1.0, .035); [n(p0 + i * .12, .4, FI, x, 40 + i) for i, x in enumerate('E4 F4 F#4 G4 G#4 A4 A#4 B4'.split())]; treff(p0 + .9, 'e', 60); [n(O(17, 'sier') + i * B, B * .5, PIZZ, x, 44) for i, x in enumerate('E3 G3 F#3 D#3 E3'.split())]; plopp(O(17, 'sier') - .1, 300, .024)
svisj(O(18, 'heter') - .1, .6, .03); F.legg(O(18, 'heter') + .8, F.slag(.1, 2400, 8000, 30), .02); puls(S(18), O(18, 'frihet') - .3, 'e', 40, 1, 24); f = O(18, 'frihet') - .2; puls(f, E(18) + .6, 'eCGDeaB', 48, 1, 38); mel(f, B, HORN, 'E4:1 G4:1 B4:2 A4:1 G4:1 F#4:1 D4:1 E4:3', 56); mel(f, B, FELE, 'E4:1 G4:1 B4:2 A4:1 G4:1 F#4:1 D4:1 E4:3', 50); treff(f, 'e', 62); steg(O(18, 'strømmer') - .2, 16, .11); F.sus(200, 2600, .022, (0, 0), (O(18, 'opprøret'), 0), (O(18, 'brenner'), 1), (S(19) + .4, 1), (S(19) + 1.2, 0), (SL, 0), bob=8); [F.legg(x, F.slag(.05, 800, 5000, 60), .02, r.uniform(-.6, .6)) for x in r.uniform(O(18, 'sprer'), S(19) + .4, 40)]
m = S(19) - .1; marsj(m, O(19, 'pugatsjov') + .4, 1.4); mel(m + .2, B, HORN, 'G3:1 G3:.5 G3:.5 D4:1 B3:1 G3:2', 50); b_ = O(19, 'blir'); bank(b_, 3); F.legg(b_, F.slag(.7, 1500, 7000, 8), .035); [F.legg(O(19, 'ført') + i * .13, F.slag(.07, 200, 1200, 40), .016, min(.8, .1 * i)) for i in range(11)]; h = O(19, 'henrettet'); F.dunk(h + .5, .12, 60, 30, 2.4); F.klokke(h + 1.6, .03); F.klokke(h + 3.2, .02); mel(h + 1.0, B * 1.5, CEL, 'E3:1 G3:1 F#3:1 E3:2', 38); F.sus(250, 1200, .008, (0, 0), (h, 0), (h + 1, 1), (S(20) - .5, 1), (S(20), 0), (SL, 0), bob=.4)
# 20 redd
n(S(20), 2.6, TREM, 'B3 F4', 32); [n(S(20) + .2 + i * .3, .2, PIZZ, 'B3' if i % 2 else 'C4', 40) for i in range(8)]; ta = O(20, 'strammer') - .1; [F.legg(ta + i * .09, F.slag(.07, 400, 2200, 36), .02) for i in range(9)]; [bank(ta + .5 + i * .12, .8) for i in range(3)]; treff(O(20, 'mer'), 'B', 56); puls(O(20, 'adelen') - .2, O(20, 'bøndene', 1) - .2, 'GD', 42, 1, 28); mel(O(20, 'adelen') - .1, B, FI, TM, 46); papir(O(20, 'eget')); blinke(O(20, 'frihetsbrev'), 40); mel(O(20, 'bøndene', 1) - .1, B, CEL, 'E3:1 D#3:1 E3:2', 48)
# 21 riket
puls(S(21), S(22) - .6, 'eCDGeB', 42, 1, 32); mel(S(21) + .1, B, HORN, TM, 48); bank(O(21, 'krim') - .1, 1.4); plopp(O(21, 'ukraina') - .3, 440, .024); [(papir(x, .05), F.legg(x + .1, F.slag(.09, 3000, 9000, 40), .03), bank(x + .3, 1)) for x in (O(21, 'deler') - .1, O(21, 'to') + .1, O(21, 'til') - .1)]; b_ = O(21, 'borte') - .1; [n(b_ + i * .07, .2, HARPE, 80 - 3 * i, 38) for i in range(12)]; bank(b_ + .9, 1.2)
# 22-23 reisen
F.sus(200, 1300, .012, (0, 0), (S(22) - .6, 0), (S(22) + .2, 1), (O(24, 'men') - .4, 1), (O(24, 'men') + .1, 0), (SL, 0), bob=.5); puls(S(22), O(23, 'ingenting') - .3, 'GCGDeCGD', 42, 1, 32); mel(S(22) + .1, B, FELE, TM + ' ' + TM2, 48); [F.maake(x, y) for x, y in ((S(22) + .4, .4), (O(22, 'landet') + .1, -.4))]; F.klukk(S(22), O(24, 'men') - .5, 34); blinke(O(22, 'potemkin') - .2, 38); [F.legg(S(23) + i * .23, F.slag(.12, 2600, 7000, 26), .005, -.5) for i in range(8)]; [plopp(O(23, 'falske') - .2 + i * .3, 360 + 70 * i, .028, -.6 + .3 * i) for i in range(5)]; [bank(O(23, 'ingenting') - .1 + i * .1, .6) for i in range(5)]; n(O(23, 'ingenting') - .2, 2.6, TREM, 'E4 A#4', 28)
s = O(24, 'ikke') - .1; bank(s, 3); treff(s, 'B', 64); [F.legg(s + .3 + i * .1, F.slag(.2, 200, 2600, 18), .035, -.6 + .3 * i) for i in range(5)]; puls(O(24, 'men') - .1, O(24, 'fint') - .3, 'CGD', 42, 1, 28); mel(O(24, 'men'), B, HARPE, TM2, 42); blinke(O(24, 'potemkinkulisser') - .1, 36); a = O(24, 'fint') - .25; plopp(a, 260, .03); svisj(a, .5); ned(a + .2, 46)
# 25-26 døden og vekta
n(S(25), 3.2, SLO, 'G3 C4 E4', 30); n(S(25), 3.2, KOR, 'G3 C4', 24); F.klokke(O(25, 'dør') + .1, .03); mel(S(25) + .2, B * 1.3, FI, 'G4:1 E4:1 D4:1 C4:2', 40); puls(O(25, 'riket'), S(26) - .3, 'GDC', 42, 1, 32); mel(O(25, 'riket'), B, HORN, TM, 50); opp(O(25, 'større') - .1); blinke(O(25, 'rikere') - .1); bank(O(25, 'skolene') - .1, 1); bank(O(25, 'bøkene'), 1); [plopp(O(25, 'ekte') - .2 + i * .15, 620 + 120 * i, .024) for i in range(2)]
n(S(26), 2.0, SLO, 'G3 B3 D4', 28); mel(S(26) + .1, B, HARPE, 'D5:1 B4:1 G4:1', 38); n(O(26, 'men') - .1, 3.0, TREM, 'E3 B3', 32); F.stonn(O(26, 'truet') - .2, 120, .9, .025); v = O(26, 'valgte') - .05; F.stonn(v, 88, .6, .04); bank(v + .42, 3); treff(v + .42, 'e', 64); [F.legg(v + .42 + i * .09, F.slag(.1, 2400, 8000, 26), .02 - .003 * i, .5) for i in range(5)]
# 27 friheten
a, b_ = O(27, 'måtte') - .3, O(27, '1861') + .5; [F.legg(x, F.slag(.03, 1500, 6000, 90), .02) for x in np.linspace(a, b_, 26)]; mel(S(27) - .1, B, CEL, 'E3:1 G3:1 A3:1 B3:1.5', 50); f = O(27, 'fri') - .1; treff(f, 'G', 64); blinke(f, 46); opp(f, .05, 42); [bank(f + .55 + x, .7) for x in (0, .1)]; mel(f, B, FELE, 'D4:.5 G4:.5 B4:1 D5:1', 54)
# 28 baksiden igjen
puls(S(28), O(28, 'gå') - .1, 'GD', 44, 1, 32); mel(S(28), B, FI, 'D4:.5 G4:.5 B4:1 A4:.5 G4:.5', 48); blinke(O(28, 'flott') - .1, 40); v = O(28, 'gå') - .1; F.stonn(v, 72, 1.9, .045); F.stonn(v + .1, 109, 1.7, .03, .2); svisj(v, 1.7, .03); bank(v + 1.7, 1.8); n(v + .2, 9.3, SLO, 'E2 B2 E3', 34); n(v + .6, 8.8, KOR, 'E3 G3 B3', 28); mel(v + .8, B * 1.45, CEL, 'E3:1.5 G3:.5 B3:2 A3:1 G3:1 F#3:1 D3:1 E3:4', 58); mel(E(28) + .7, B * 1.5, HARPE, 'D5:.5 G5:.5 B5:1 A5:.5 G5:.5 B5:3', 36); svisj(SL - 2.6, 1.6, .025); bank(SL - 1.0, .8)
if __name__ == '__main__':
    mus = F.orkester(sys.argv[2]); st_, env = F.stemme(sys.argv[1], R); u = np.interp(F.t, [0, .3, SL - .7, SL], [0, 1, 1, 0])[:, None]; F.fx *= u
    F.miks(mus * u, st_, env, sys.argv[3], [('kronen', 0, S(2)), ('kart', S(2), S(5)), ('venner', S(5), S(7)), ('brev', S(7), S(9)), ('lover', S(9), S(13)), ('bønder', S(13), S(17)), ('opprør', S(17), S(20)), ('redd', S(20), S(22)), ('reise', S(22), S(25)), ('slutt', S(25), SL)])
