"""Musikk og effekter til Velferdsstaten. En liten arbeidsvise i G-dur på fele og klarinettklang (horn), 108 slag i minuttet.
Nett-figuren på fem toner (D G A H D) får én ny stemme for hver tråd som knyttes. Den mangler toner i 1935, og er hel når han faller igjen. Hendelsene følger data/ord.json."""
import json, sys, numpy as np; from pathlib import Path
H = Path(__file__).resolve().parent; sys.path.insert(0, str(H.parent.parent / 'motor')); from lyd import *
d = json.load(open(H / 'data/tidslinje.json')); R, SL = d['replikker'], d['slutt']; W = json.load(open(H / 'data/ord.json')); F = Film(SL, 23); mel, r = F.mel, F.r; B = 60 / 108
n = lambda t, d, i, x, v=60: F.n(t, d, i, [x] if isinstance(x, (int, np.integer)) else x, v)
S = lambda i: R[i]['start']; E = lambda i: R[i]['slutt']
def O(i, w, k=0): return S(i) + [s for o, s in W[i] if o == w][k]
VISE = 'D4:.5 G4:1 A4:.5 B4:1 A4:.5 G4:.5 E4:1 D4:1'; VISE2 = 'G4:.5 B4:1 C5:.5 D5:1 B4:.5 A4:.5 G4:2'; MOLL = 'E4:1 G4:.5 A4:.5 B4:1.5 A4:.5 G4:1 F#4:1 E4:2'; BYGG = 'G4:.5 G4:.5 B4:.5 D5:.5 C5:.5 B4:.5 A4:1 A4:.5 A4:.5 C5:.5 E5:.5 D5:1.5'
A = {'G': ('B3 D4 G4', 'G2'), 'C': ('G3 C4 E4', 'C3'), 'D': ('A3 D4 F#4', 'D3'), 'e': ('G3 B3 E4', 'E2'), 'a': ('A3 C4 E4', 'A2'), 'b': ('B3 D4 F#4', 'B2'), 'H': ('A3 B3 D#4', 'B2'), 'F': ('A3 C4 F4', 'F2')}
NETT = 'D4 G4 A4 B4 D5'.split()
def puls(t, til, aks, v=38, tromme=1, flate=24):
    aks = aks.split(); k = 0
    while t < til - .1:
        a, b = A[aks[(k // 8) % len(aks)]]; q = k % 8; tr = T(a)
        if q in (0, 4): n(t, B * .55, PIZZ, b, v + 6)
        if q in (2, 6): n(t, B * .4, PIZZ, a, v - 7)
        n(t, B * .4, HARPE, tr[[0, 1, 2, 1][k % 4]] + 12, v - 11)
        if flate and q == 0: n(t, B * 4.1, SLO, a, flate); n(t, B * 4, BAS, b, flate)
        if tromme:
            if q in (0, 4): F.dunk(t, .03, 92, 46, .3)
            if q in (2, 6): F.legg(t, F.slag(.07, 1100, 5600, 40), .010)
        t += B / 2; k += 1
def plopp(t, h=460, g=.022, p=0): q = np.arange(int(.13 * SR)) / SR; F.legg(t, np.sin(2 * np.pi * np.cumsum(h * (1 + 5 * q)) / SR) * np.exp(-q * 24), g, p)
def svisj(t, d_=.7, g=.018): x = F.slag(d_, 300, 3400, .1); F.legg(t, x * np.sin(np.pi * np.linspace(0, 1, len(x))) ** 2, g)
def bank(t, g=1.0): F.legg(t, F.slag(.14, 160, 2200, 30), .055 * g); F.dunk(t, .10 * g, 110, 55, .6)
def hamr(t, g=1.0, p=0): F.legg(t, F.slag(.09, 900, 4200, 48), .03 * g, p)
def treff(t, ak, v=54): n(t, .6, SLO, A[ak][0], v); n(t, .6, HORN, A[ak][0], v - 10); n(t, .6, BAS, A[ak][1], v)
def blinke(t, v=34, tn='B5 D6 G6'): [n(t + i * .06, 1.0, KLOKKE, x, v) for i, x in enumerate(tn.split())]
def steg(t, k=5, dt=.2, p=0): [F.legg(t + i * dt, F.slag(.05, 250, 1300, 60), .013, p) for i in range(k)]
def penger(t, k=6, dt=.13): [F.legg(t + i * dt, F.slag(.09, 3200, 9000, 38), .013, r.uniform(-.4, .4)) for i in range(k)]
def papir(t, g=.02, p=0): F.legg(t, F.slag(.22, 1800, 9000, 16), g, p)
def nettet(t, antall=5, v=44, ins=HARPE): [n(t + i * .12, .9, ins, NETT[i], v + 2 * i) for i in range(antall)]
def sprett(t, g=1.0): q = np.arange(int(.7 * SR)) / SR; F.legg(t, np.sin(2 * np.pi * np.cumsum(95 + 60 * np.sin(q * 16) * np.exp(-q * 4)) / SR) * np.exp(-q * 5), .11 * g); F.legg(t, F.slag(.2, 400, 2600, 18), .03 * g)
def skilt(t): svisj(t - .1, .3, .012); hamr(t + .28, .8)
# 0-3 låven
puls(.3, O(0, 'glipper') - .15, 'G C G D', 40); mel(.5, B, FELE, VISE, 50); mel(.5 + 6 * B, B, FELE, VISE2, 48); skilt(.6); steg(.3, 8, .26, .4); a = O(0, 'klatrer'); [hamr(a - .3 + i * .26, .5, .2) for i in range(6)]; [hamr(x, 1, .1) for x in np.arange(O(0, 'tette') - .1, O(0, 'glipper') - .2, .35)]
g = O(0, 'glipper'); svisj(g, 1.1, .03); [n(g + i * .09, .3, TREM, x, 44) for i, x in enumerate('B4 A4 G4 F#4 E4 D#4 C4 B3'.split())]; F.dunk(g + 1.15, .2, 80, 34, 1.4); F.legg(g + 1.15, F.slag(.5, 200, 1800, 9), .05)
n(S(1) - .2, 4.6, SLO, 'E3 B3 G4', 28); mel(S(1), B * 1.3, CEL, 'E3:1.5 G3:.5 F#3:1 E3:2', 46); steg(S(1) - .6, 6, .16, .4); bank(O(1, 'jobbe') + .5, .8); m = O(1, 'mat'); plopp(m - .3, 380); [F.legg(m + .5 + i * .3, F.slag(.2, 600, 3000, 20), .012) for i in range(2)]; n(m, 1.6, TREM, 'B3 D#4', 30)
q = O(2, 'dag') - .3; svisj(q, .8, .024); puls(q + .2, S(3) - .2, 'G C D G', 42, 1, 30); mel(O(2, 'staten') - .2, B, FI, VISE, 46); steg(O(2, 'staten') - .3, 5); nettet(O(2, 'hjulpet') - .2, 5, 46); bank(O(2, 'loven') - .1, 1.2); mel(O(2, 'lover') - .2, B, HORN, VISE2, 46); treff(O(2, 'velferdsstat') - .3, 'G', 56); blinke(O(2, 'velferdsstat') - .2)
o = O(3, 'oljepengene') - .6; F.stonn(o, 55, 1.5, .03); puls(S(3), O(3, 'men') - .1, 'a D', 38, 1, 22); penger(o + .5, 14, .12); f = O(3, 'før') - .1; svisj(f, .7, .028); bank(f + .1, 1); puls(O(3, 'men'), O(3, 'fattig') - .3, 'e C', 38, 0, 22); n(O(3, 'fattig') - .3, 4, SLO, 'E3 B3 G4', 28); nettet(O(3, 'laget') - .3, 5, 40); n(O(3, 'laget') + .6, 2.6, FI, 'D4 G4', 30)
# 4-5 fattigkassa
steg(S(4) - .1, 12, .2, -.4); puls(S(4), O(4, 'fattigkassa') - .5, 'e a', 36, 0, 22); mel(S(4), B * 1.1, FELE, MOLL, 44); papir(O(4, 'hjelp') - .1); f = O(4, 'fattigkassa') - .4; bank(f + .3, 1.3); n(f, 2.4, SLO, 'E3 G3 B3', 34); steg(f, 14, .19, .1)
puls(S(5) + .2, O(5, 'bonden') - .2, 'e H', 36, 1, 24); hamr(O(5, 'bestemmer') - .1, 1.2, .4); penger(O(5, 'penger') - .1, 2); svisj(O(5, 'lua') - .4, .4, .014); mel(O(5, 'bonden'), B * 1.4, CEL, 'E3:1 G3:1 F#3:1 D#3:1 E3:3', 46); n(O(5, 'skammelig') - .3, 4, SLO, 'E3 B3', 28); x = O(5, 'skammelig') + 1.25; [F.legg(x + i * .16, F.slag(.12, 3400, 9000, 30), .02 / (i + 1), .2) for i in range(4)]
# 6-7 nettet med hull
puls(S(6) - .3, S(7) - .2, 'G C G D', 40); skilt(O(6, 'trygder') - .4); mel(S(6), B, HORN, VISE, 44); nettet(O(6, 'trygder') - .2, 2, 44); penger(O(6, 'penger'), 3); [hamr(y, .8, -.4) for y in np.arange(O(6, 'trygder'), O(6, 'skader') - .3, .4)]; s = O(6, 'skader') - .3; svisj(s, .7, .02); sprett(s + .7); sprett(s + 1.35, .5); penger(O(6, 'forsikret') - .2, 6); mel(O(6, 'jobben'), B, FELE, VISE2, 46)
puls(S(7), O(7, 'faller') - .5, 'e a', 36, 1, 22); [plopp(O(7, 'små') - .3 + i * .2, 420 + 60 * i) for i in range(2)]; [plopp(O(7, 'noen') - .3 + i * .1, 240) for i in range(3)]; svisj(O(7, 'nett') - .5, .7); nettet(O(7, 'nett') - .2, 3, 42); [plopp(O(7, 'hull') - .2 + i * .12, 300 - 30 * i, .028) for i in range(3)]; f = O(7, 'faller') - .4; svisj(f, 1.6, .034); [n(f + i * .12, .35, TREM, x, 42) for i, x in enumerate('D5 B4 A4 G4 F#4 E4 D4 C4 B3 A3 G3 E3'.split())]; n(E(7) + .5, 2.4, CEL, 'E3 B2', 40)
# 8-10 krigen og vinteren
k = S(8) - .4; F.sus(60, 420, .045, (0, 0), (k, 0), (k + .6, 1), (O(8, '1945') - .3, .8), (O(8, '1945') + .5, 0), (SL, 0), bob=2); n(k, 3.6, TREM, 'E3 Bb3', 38); F.stonn(k + .4, 48, 2.6, .05); y = O(8, '1945') - .3; skilt(y); treff(O(8, 'fritt') - .2, 'G', 48); [F.klokke(O(8, 'fritt') - .2 + i * .5, .022, .3 * (-1) ** i) for i in range(3)]
F.sus(300, 1500, .010, (0, 0), (y, 0), (y + 1, 1), (E(10), .8), (S(11), 0), (SL, 0), bob=.6); n(O(8, 'fattig') - .1, 7, SLO, 'E3 G3 B3', 28); mel(O(8, 'helt'), B * 1.2, CEL, 'E3:1 G3:.5 A3:.5 B3:1.5 A3:.5 G3:1 F#3:1 E3:2', 46); [bank(O(8, 'brent') - .3 + i * .18, .8) for i in range(3)]; bank(O(8, 'brakker') - .5, .8)
puls(S(9) - .1, S(10) - .1, 'e H', 38, 1, 20); bank(O(9, 'rasjonert') - .1, 1.4); [papir(O(9, 'kuponger') - .5 + i * .28, .026) for i in range(3)]; F.legg(O(9, 'kuponger') + .4, F.slag(.5, 1200, 5000, 8), .024); bank(O(9, 'kuponger') + .9, .9)
puls(S(10), O(10, 'hvem') - .5, 'C D G C G D', 42, 1, 32); mel(O(10, 'enige') - .3, B, HORN, VISE, 52); mel(O(10, 'trygge') - .2, B, FI, VISE2 + ' ' + VISE, 46); bank(O(10, 'mål') - .1, 1); blinke(O(10, 'trygge') - .2); [plopp(O(10, 'født') + i * .22, 420 + 50 * i) for i in range(5)]; h = O(10, 'hvem') - .1; bank(h, .8); [n(h + .1 + i * .22, .18, PIZZ, x, 46) for i, x in enumerate('B3 A3 G3 F#3'.split())]; F.legg(h + .4, F.slag(.4, 300, 900, 8), .014)
# 11-12 bygging
F.floyte(S(11) - .5, .024, -.4); F.sus(180, 1300, .014, (0, 0), (S(11) - 1.5, 0), (S(11), 1), (O(11, 'selv') + .5, 0), (SL, 0), bob=.5); puls(S(11) - .3, O(11, 'selv') - .4, 'G C', 40, 1, 28); [bank(O(11, 'penger') + .1 + i * .17, .7) for i in range(5)]
s = O(11, 'selv') - .4; puls(s, O(11, 'kaffe') - .4, 'G C D G', 46, 1, 32); mel(s, B, FELE, BYGG, 54); mel(O(11, 'kraftverk'), B, HORN, VISE2, 48); [hamr(x, 1.1, r.uniform(-.5, .5)) for x in np.arange(s, O(11, 'kaffe') - .4, B / 2)]; F.stonn(O(11, 'kraftverk') - .4, 60, 1.4, .03); F.sus(500, 3000, .010, (0, 0), (O(11, 'kraftverk'), 0), (O(11, 'kraftverk') + .8, 1), (E(12), .4), (S(13), 0), (SL, 0), bob=5); F.floyte(O(11, 'fabrikker') - .1, .012, .3); [bank(O(11, 'boliger') - .3 + i * .2, .9) for i in range(3)]
k = O(11, 'kaffe') - .4; [plopp(k + i * .2, 300, .024) for i in range(3)]; puls(k, S(12) - .1, 'a D', 38, 0, 18); [n(O(11, 'vente') - .3 + i * .1, .2, PIZZ, x, 44) for i, x in enumerate('D4 E4 F#4 A4 B4'.split())]
puls(S(12), E(12) + .8, 'G C D G', 44, 1, 32); mel(S(12), B, HORN, VISE, 50); [plopp(O(12, 'jobb') - .5 + i * .2, 380 + 40 * i) for i in range(3)]; penger(O(12, 'betaler') - .3, 18, .11); bank(O(12, 'betaler') - .1, .9); nettet(O(12, 'nettet') - .4, 5, 44); mel(O(12, 'skatten'), B, FI, VISE2, 48)
# 13-19 tråd for tråd
c = [(O(13, 'barnetrygden') - .5, 2), (O(14, 'syketrygd') - .5, 3), (O(15, 'alderstrygd') - .5, 4), (O(16, 'uføretrygden') - .5, 5)]
puls(S(13) - .4, S(14) - .2, 'G C G D', 42, 1, 26); mel(S(13) - .2, B, FELE, VISE, 48); [skilt(x) for x in (O(13, '1946') - .3, S(14) - .2, O(15, '1957') - .3, O(16, '1960') - .3)]
for x, a in c: nettet(x, a, 48); n(x + a * .12, 1.6, KLOKKE, NETT[a - 1], 36); svisj(x, .8, .012)
for i in range(6): sprett(O(13, 'rike' if i < 3 else 'fattige') + .15 + (i % 3) * .15, .35)
puls(S(14) - .1, S(15) - .2, 'e C', 42, 1, 26); mel(S(14), B, HORN, VISE, 46); steg(O(14, 'bonden') - .5, 3); sprett(O(14, 'bonden') + .5, .7); puls(S(15) - .1, S(16) - .2, 'G b C D', 42, 1, 28); mel(S(15), B, FI, VISE, 44); [sprett(O(15, 'alderstrygd') + i * .15, .35) for i in range(2)]; m = O(15, 'målte') - .5; [n(m + i * B / 2, .15, PIZZ, x, 46) for i, x in enumerate('E3 G3 F#3 E3 D#3 E3 F#3 B2'.split())]; b = O(15, 'nå') - .2; svisj(b, .7, .034); [n(b + i * .06, .25, HARPE, 60 + 2 * i, 42) for i in range(11)]; mel(b + .3, B, FELE, VISE2, 48)
puls(S(16) - .1, S(17) - .2, 'C G a D', 42, 1, 30); mel(S(16), B, CEL, 'G3:1 B3:.5 C4:.5 D4:1.5 B3:.5 A3:1 G3:2', 50); mel(O(16, 'det'), B, FELE, VISE2, 50); n(O(16, 'trengte') - .5, 2, KOR, 'G3 D4 B4', 34)
puls(S(17), S(18) - .2, 'e C D', 42, 1, 26); [papir(O(17, 'lov') - .3 + i * .14, .024) for i in range(4)]; [papir(O(17, 'stemme') - .4 + i * .13, .022, -.6 + .15 * i) for i in range(9)]; mel(S(17) + .2, B, HORN, VISE, 48); [bank(O(17, 'ingen') + i * .3, .5) for i in range(2)]
puls(S(18), S(19) - .2, 'G C a D G', 46, 1, 34); mel(S(18), B, FI, VISE, 50); [nettet(O(18, 'sammen') - .4 + i * .15, 5, 44 + 2 * i) for i in range(3)]; bank(O(18, 'lov') - .3, 2.2); treff(O(18, 'lov') - .3, 'C', 56); mel(O(18, 'folketrygden') - .3, B, HORN, VISE2, 60); treff(O(18, 'folketrygden') - .3, 'G', 60); [F.klokke(O(18, 'folketrygden') - .2 + i * .4, .024) for i in range(2)]
puls(S(19), O(19, 'begge') - .3, 'e C a D', 40, 1, 26); steg(S(19) - .2, 4); mel(S(19) + .3, B, HORN, 'G3:1 B3:.5 C4:.5 D4:1.5 B3:.5 G3:1', 48); steg(O(19, 'motstanderne') - .5, 4, .16, .5); mel(O(19, 'motstanderne') - .2, B, FELE, VISE, 48); b = O(19, 'begge') - .3; svisj(b, .5, .026); F.legg(b + .25, F.slag(.5, 200, 1200, 9), .035); puls(b, S(20) - .8, 'G D G', 46, 1, 34); mel(b + .2, B, FI, VISE2, 54); mel(b + .2, B, HORN, VISE2, 50)
# 20-22 det samme fallet
puls(S(20) - .6, O(20, 'glipper') - .1, 'G C', 40, 1, 22); mel(S(20) - .4, B, FELE, VISE, 48); [hamr(x, .9, .1) for x in np.arange(O(20, 'gang') - .6, O(20, 'glipper') - .3, .39)]; g = O(20, 'glipper'); svisj(g, 1, .028); [n(g + i * .09, .3, TREM, x, 42) for i, x in enumerate('B4 A4 G4 F#4 E4 D4 C4 B3'.split())]; l = g + .95; sprett(l, 1.6); sprett(l + 1.0, .8); sprett(l + 2.0, .4); nettet(l + .1, 5, 60); nettet(l + .15, 5, 44, KLOKKE); treff(l + .1, 'G', 60); puls(l + .7, S(21) - .1, 'G C G D', 46, 1, 36); mel(l + .8, B, FELE, VISE2 + ' ' + VISE, 56); mel(l + .8, B, FI, VISE2 + ' ' + VISE, 44); n(l + .6, 3, KOR, 'G3 D4 B4', 36)
puls(S(21), S(22) - .2, 'C G a D', 42, 1, 28); steg(S(21) - .4, 4); papir(O(21, 'penger') + .8, .026); penger(O(21, 'penger') + .9, 4); plopp(O(21, 'synes') - .2, 260); papir(O(21, 'synes') + .4, .036); bank(O(21, 'rett') - .2, 1.6); treff(O(21, 'rett') - .2, 'C', 54); blinke(O(21, 'rett') - .1); mel(O(21, 'rett'), B, HORN, VISE2, 52); svisj(O(21, 'lua') - .1, .4, .016); mel(O(21, 'lua') - .1, B, FELE, 'D4:.5 G4:.5 B4:1 G4:1', 52)
puls(S(22), S(23) - .9, 'e C G D', 42, 1, 26); F.stonn(O(22, 'oljen') - .3, 52, 1.6, .03); skilt(O(22, 'finner') - .4); penger(O(22, 'større') - .2, 8); svisj(O(22, 'større') - .3, .7); nettet(O(22, 'henger') - .3, 5, 46); mel(S(22) + .6, B, HORN, MOLL, 40); mel(O(22, 'henger') - .2, B, FI, VISE2, 48)
# 23-26 hvem holder
puls(S(23) - .7, S(24) - .1, 'G C D G', 44, 1, 32); mel(S(23) - .4, B, FELE, VISE, 50); [plopp(O(23, 'alle') - .5 + i * .08, 300 + 50 * i, .024, -.6 + .2 * i) for i in range(7)]; penger(O(23, 'skatt') - .4, 16, .1); mel(O(23, 'alle'), B, HORN, VISE2, 52)
puls(S(24), O(24, 'men') - .1, 'C G', 42, 1, 28); [sprett(O(24, 'få') + i * .2, .4) for i in range(2)]; m = O(24, 'men'); puls(m, S(25) - .1, 'e H', 38, 1, 24); [sprett(O(24, 'gamle') - .3 + i * .12, .3) for i in range(6)]; F.stonn(O(24, 'gamle') - .2, 70, 2.4, .024); [F.legg(O(24, 'færre') - .1 + i * .3, F.slag(.2, 300, 900, 14), .024) for i in range(4)]; mel(m, B, CEL, MOLL.replace('4', '3'), 48)
puls(S(25), O(25, 'uenige') + .5, 'a b C D', 42, 1, 24); [(plopp(x, 420 + 60 * i, .026), hamr(x + .3, .8)) for i, x in enumerate((O(25, 'flere') - .4, O(25, 'lenger') - .7, O(25, 'mer') - .4, O(25, 'færre') - .5))]; [n(O(25, 'det') + i * B / 2, .15, PIZZ, x, 46) for i, x in enumerate('B3 F#4 A3 D4 G3 B3'.split())]
q = S(26) - .3; n(q, 4.6, SLO, 'G3 D4 B4', 30); mel(q + .1, B * 1.2, CEL, 'G3:1 B3:1 D4:1.5 B3:.5 A3:1 G3:2', 48); [n(O(26, 'fattig') - .1 + i * .25, 1.2, KLOKKE, x, 36) for i, x in enumerate(NETT)]; nettet(O(26, 'tråd') - .2, 5, 46); x = O(26, 'snart') - .2; steg(x, 5, .18); puls(x, SL - 1.8, 'C D G C G', 46, 1, 36); mel(x, B, FELE, VISE + ' ' + VISE2, 56); mel(x, B, FI, VISE + ' ' + VISE2, 44); F.legg(O(26, 'du') - .1, F.slag(.4, 200, 1300, 10), .035); n(SL - 2.7, 2.5, SLO, 'G3 B3 D4 G4', 42); n(SL - 2.7, 2.5, KOR, 'D4 G4 B4', 34); nettet(SL - 2.7, 5, 50); blinke(SL - 2.1, 40)
if __name__ == '__main__':
    mus = F.orkester(sys.argv[2]); st_, env = F.stemme(sys.argv[1], R); u = np.interp(F.t, [0, .3, SL - .7, SL], [0, 1, 1, 0])[:, None]; F.fx *= u * 1.4  # effektene lå 26 dB under stemmen, de andre filmene har 22 til 24
    F.miks(mus * u, st_, env, sys.argv[3], [('låven', 0, S(4)), ('kassa', S(4), S(6)), ('hull', S(6), S(8)), ('krigen', S(8), S(11)), ('bygging', S(11), S(13)), ('nettet', S(13), S(20)), ('fallet', S(20), S(23)), ('i dag', S(23), SL)])
