"""Musikk og effekter til Fossekraften. En lys dansemelodi på fele og horn, strømmen er en knitrende puls på klokker og knips, og fossen brusher under. Melodien blir stor når byen lyser, tom når fossene selges, og kommer hjem til slutt. Hendelsene følger ordene i data/ord.json."""
import json, sys, numpy as np; from pathlib import Path
H = Path(__file__).resolve().parent; sys.path.insert(0, str(H.parent.parent / 'motor')); from lyd import *
d = json.load(open(H / 'data/tidslinje.json')); R, SL = d['replikker'], d['slutt']; W = json.load(open(H / 'data/ord.json')); F = Film(SL, 23); n, mel, r = (lambda t, d, i, x, v=60: F.n(t, d, i, [x] if isinstance(x, (int, np.integer)) else x, v)), F.mel, F.r; B = 60 / 112
S = lambda i: R[i]['start']; E = lambda i: R[i]['slutt']
def O(i, w, k=0): return S(i) + [s for o, s in W[i] if o == w][k]
# Fossemelodien: D-dur med hevet kvart, som på hardingfele
TM = 'D4:.5 F#4:.5 A4:1 B4:.5 A4:.5 G#4:.5 A4:.5 F#4:1 E4:1 D4:2'; TM2 = 'D4:.5 F#4:.5 A4:1 D5:.5 C#5:.5 B4:.5 A4:.5 B4:1 G4:1 A4:2'; MOL = 'B3:1 D4:1 F#4:1 E4:1 D4:1 C#4:1 B3:2'
A = {'D': ('F#3 A3 D4', 'D2'), 'G': ('G3 B3 D4', 'G2'), 'A': ('E3 A3 C#4', 'A2'), 'b': ('F#3 B3 D4', 'B2'), 'e': ('G3 B3 E4', 'E2'), 'f': ('F#3 A3 C#4', 'F#2'), 'E': ('G#3 B3 E4', 'E2'), 'F': ('F#3 A#3 C#4', 'F#2')}
def puls(t, til, aks, v=38, tromme=1, flate=0):
    k = 0
    while t < til - .1:
        ak = A[aks[(k // 8) % len(aks)]]; q = k % 8
        if q in (0, 3, 6): n(t, B * .6, PIZZ, ak[1], v + (6 if q == 0 else 0))
        if q in (2, 4, 7): n(t, B * .4, PIZZ, ak[0], v - 8)
        if flate and q == 0: n(t, B * 4.2, SLO, ak[0], flate); n(t, B * 4, BAS, ak[1], flate)
        if tromme:
            if q in (0, 5): F.dunk(t, .034, 92, 48, .3)
            if q in (2, 6): F.legg(t, F.slag(.09, 1200, 6000, 38), .009)
            F.legg(t, F.slag(.035, 6000, 12000, 90), .0026, .3)
        t += B / 2; k += 1
def plopp(t, h, g=.018, p=0): q = np.arange(int(.13 * SR)) / SR; F.legg(t, np.sin(2 * np.pi * np.cumsum(h * (1 + 5 * q)) / SR) * np.exp(-q * 24), g, p)
def svisj(t, d_=.7, g=.018): x = F.slag(d_, 400, 4200, .1); F.legg(t, x * np.sin(np.pi * np.linspace(0, 1, len(x))) ** 2, g)
def bank(t, g=1.0): F.legg(t, F.slag(.14, 160, 2200, 30), .055 * g); F.dunk(t, .10 * g, 110, 55, .6)
def treff(t, ak, v=52): n(t, .5, SLO, A[ak][0], v); n(t, .5, HORN, A[ak][0], v - 10); n(t, .5, BAS, A[ak][1], v)
def blinke(t, v=30): [n(t + i * .05, 1.0, KLOKKE, x, v) for i, x in enumerate('A5 D6 F#6'.split())]
def mynter(t, k=8, dt=.09, v=26): [n(t + i * dt, .3, KLOKKE, x, v) for i, x in enumerate((['B5', 'E6', 'F#6', 'B6'] * 9)[:k])]
def knitre(a, b, g=.010, tett=14): [F.legg(x, F.slag(.03, 2500, 9000, 120), g * r.uniform(.4, 1.2), r.uniform(-.4, .4)) for x in r.uniform(a, b, int((b - a) * tett))]
def opp(t, dt=.08, v=36): [n(t + i * dt, .4, HARPE, x, v + i) for i, x in enumerate('D3 F#3 A3 D4 F#4 A4 D5 F#5'.split())]
def ned(t, v=40): [n(t + i * .16, .3, CEL, x, v) for i, x in enumerate('B2 A#2 A2 G#2'.split())]
def foss(a, b, g=.012): F.sus(300, 3200, g, (0, 0), (max(0, a - .01), 0), (a + .5, 1), (b - .4, 1), (b, 0), (SL, 0), bob=6)
# 0-2 laboratoriet
puls(.4, O(0, 'galt') - .5, 'bF', 32, 0, 20); [n(O(0, 'prøver') + i * .33, .2, PIZZ, 47 + i, 34 + 2 * i) for i in range(10)]; knitre(O(0, 'strøm') - .4, O(0, 'galt'), .012, 24); n(O(0, 'det') - .1, .9, TREM, 'B3 F4', 34)
g = O(0, 'galt'); bank(g, 3); F.legg(g, F.slag(1.1, 120, 3500, 5), .05); treff(g, 'F', 62); svisj(g + .2, 1.2); knitre(O(1, 'gnist') - .1, O(1, 'glødende'), .02, 40)
sk = O(1, 'glødende') - .25; svisj(sk - .1, .8, .03); bank(sk + .1, 1.2); n(sk, 5.6, SLO, 'D3 A3 E4', 34); n(sk, 5.6, KOR, 'D4 A4', 26); F.sus(120, 500, .010, (0, 0), (sk, 0), (sk + .5, 1), (S(3) - .8, 1), (S(3), 0), (SL, 0), bob=9); mel(sk + .5, B, KLOKKE, 'D5:1 A5:1 G#5:1 A5:2', 26)
puls(S(2), S(3) - .6, 'DG', 36, 1, 22); [plopp(O(2, 'fabrikker') - .3 + i * .16, 420 + 80 * i, .02) for i in range(3)]; mel(E(2) + .1, B, HORN, 'D4:1 F#4:1 A4:2', 44)
# 3 kull
svisj(S(3) - 1, 1.1, .03); puls(S(3), E(3) + .5, 'ebAD', 42, 1, 26); mynter(O(3, 'rikt'), 12); [F.legg(S(3) - .4 + i * .3, F.slag(.08, 200, 1300, 40), .02) for i in range(12)]; F.legg(O(3, 'kullet'), F.slag(.8, 100, 900, 4), .03); m = O(3, 'maskinene') - .1; [F.legg(m + i * .27, F.slag(.09, 300, 2600, 30), .026, -.1) for i in range(11)]; bank(O(3, 'fabrikkene') - .3, 1); F.floyte(O(3, 'fabrikkene') - .1, .004)
# 4-5 kaia
svisj(S(4) - .6); n(S(4), 5.4, SLO, 'B2 F#3 D4', 28); mel(S(4), B * 1.1, FELE, MOL, 40); [F.legg(S(4) - .3 + i * .45, F.slag(.1, 500, 3000, 24), .014) for i in range(3)]; plopp(O(4, 'ikke'), 300, .02); [svisj(O(4, w) - .1, .8, .01) for w in ('fisk', 'tømmer')]; mynter(O(4, 'tjente'), 14, .06); ned(O(4, 'mest'))
F.sus(150, 900, .010, (0, 0), (S(4) - .5, 0), (S(4), 1), (E(5), 1), (S(6), 0), (SL, 0), bob=.4); puls(S(5) + .6, E(5) + .4, 'beGF', 36, 1, 26); mel(O(5, 'på'), B, FELE, MOL, 42); [F.legg(O(5, 'pakket') - .4 + i * .11, F.slag(.05, 250, 1300, 60), .010, r.uniform(-.7, 0)) for i in range(34)]; F.floyte(O(5, 'dro') - .2, .010); [F.maake(t, p) for t, p in ((S(4) + .4, .4), (O(5, 'havet'), .6))]
# 6 fossen
svisj(S(6) - .7, 1); n(S(6), 3.2, SLO, 'D3 A3 D4', 28); blinke(O(6, 'annet')); treff(O(6, 'bratte'), 'G', 50); k = O(6, 'elver') - .25; foss(k, S(9) - .2, .013); [n(k + i * .07, .5, HARPE, x, 44 - i) for i, x in enumerate('A5 F#5 E5 D5 B4 A4 F#4 E4 D4 B3 A3 F#3 D3'.split())]; bank(k + 1.3, 2); F.legg(k + 1.3, F.slag(1.6, 200, 3000, 2.5), .03); mel(k + 1.5, B, FELE, TM, 52); puls(k + 1.5, S(7) - .3, 'DGAD', 42, 1, 32); mel(k + 1.5, B, HORN, TM, 34)
# 7 saga
puls(S(7), O(7, 'bråk') - .2, 'b', 34, 0, 22); [bank(O(7, 'bråk') + x + .75, 1.6) for x in (0, .5, 1.0)]; n(O(7, 'bråk') - .1, 1.8, TREM, 'B3 F4', 30); a = O(7, 'drive'); puls(a, O(7, 'bare') - .1, 'D', 40, 1); [F.legg(a + i * .13, F.slag(.09, 1500, 5000, 22), .010) for i in range(9)]; mel(a, B * .7, FELE, 'D4:.5 F#4:.5 A4:1 A4:1', 44); [n(O(7, 'bare') + i * .2, .25, PIZZ, x, 42) for i, x in enumerate('A3 G#3 G3 F#3'.split())]; h = O(7, 'helt'); bank(h, .8); [F.legg(h + i * .13, F.slag(.09, 1500, 5000, 22), .010) for i in range(7)]
# 8 strømmen
e = O(8, 'elektrisiteten') - .3; opp(e); [bank(e + x, .8) for x in (.3, .55, .8)]; [F.legg(e + .7 + i * .16, F.slag(.05, 1200, 6000, 60), .02, .1 * i) for i in range(4)]; puls(e + .9, S(9) - .6, 'DbGA', 42, 1, 28); mel(O(8, 'vannet'), B, FI, TM, 44); s = O(8, 'strøm') - .2; blinke(s, 40); knitre(s, O(8, 'ledning'), .008, 18); [n(O(8, 'strømmen') + .1 + i * .11, .2, KLOKKE, x, 24 + i) for i, x in enumerate('D5 E5 F#5 A5 B5 D6 E6 F#6 A6 B6 A6 B6 D6 A6 F#6 A6 B6'.split())]; b = O(8, 'ledning') + .1; blinke(b, 50); treff(b, 'D', 58)
# 9 høyden
svisj(S(9) - .7); [n(O(9, 'høyden') - .3 + i * .045, .2, FI, 62 + i, 36) for i in range(19)]; f = O(9, 'faller') - .55; [n(f + i * .06, .2, HARPE, 86 - 2 * i, 36) for i in range(9)]; plopp(f + .5, 260, .02); t = O(9, 'hardere'); [n(f + i * .06, .2, HARPE, 90 - 2 * i, 34) for i in range(9, 24)]; bank(t, 2.6); F.legg(t, F.slag(1.2, 200, 4000, 4), .045); treff(t, 'D', 64); blinke(t + .2, 46); foss(t, S(10) - .3, .012); puls(S(9), f, 'AD', 34, 1); puls(t, S(10) - .6, 'DG', 42, 1, 28)
# 10 fjellvannet
svisj(S(10) - .7); n(S(10), 3.0, SLO, 'A3 E4', 24); mel(S(10) + .2, B, HARPE, 'A4:1 E5:1 D5:1 E5:1', 36); n(O(10, 'batteri') - .2, .8, KLOKKE, 'E5 A5', 40); bank(O(10, 'batteri') - .2, .6); v = O(10, 'våren'); n(v, 3.6, SLO, 'D3 A3 F#4', 32); F.klukk(v, S(11) - .5, 26); mel(v, B * .8, FELE, TM, 44); l = O(10, 'lades') - .2; [(n(l + i * .36, .8, KLOKKE, x, 38 + 2 * i), plopp(l + i * .36, 400 + 80 * i, .016)) for i, x in enumerate('D5 F#5 A5 D6'.split())]
# 11 verdt penger
svisj(S(11) - .7); foss(S(11) - .4, S(12) - .6, .013); puls(S(11), O(11, 'men') - .1, 'GA', 42, 1, 28); p = O(11, 'verdt') - .15; [bank(p + i * .12, .5) for i in range(5)]; mynter(p + .3, 14, .07, 30); n(O(11, 'hva') - .2, 1.7, TREM, 'E4 A#4', 28); knitre(O(11, 'hva'), S(12) - .6, .01, 16); plopp(O(11, 'strømmen'), 520, .026)
# 12-13 møtet
svisj(S(12) - .8); puls(S(12), O(12, 'møtte') - .9, 'bGeA', 34, 1, 22); mel(S(12) + .2, B * 1.1, PI, 'B3:1 D4:1 F#4:2 E4:1 D4:1', 34); [svisj(O(12, w) - .3, .3, .012) for w in ('skaffet', 'store', 'fosser')]; [F.legg(O(12, 'møtte') - .9 + i * .2, F.slag(.06, 200, 1100, 50), .02, .5 - .06 * i) for i in range(6)]; treff(O(12, 'birkeland') + .1, 'D', 54); blinke(O(12, 'birkeland') + .15)
s = O(13, 'strøm'); knitre(s - .1, E(13) + 1.6, .014, 22); puls(S(13), O(13, 'varm') - .3, 'De', 40, 1, 26); i0 = O(13, 'birkeland'); svisj(i0 - .1, .8, .026); bank(i0 + .2, 1.2); F.sus(120, 500, .010, (0, 0), (i0, 0), (i0 + .4, 1), (S(14) - .5, 1), (S(14), 0), (SL, 0), bob=9); [n(O(13, 'varm') + i * .09, .3, FI, x, 38 + 2 * i) for i, x in enumerate('B3 C#4 D4 E4 F#4 G4 A4 A#4'.split())]; t = O(13, 'rive'); bank(t, 2.4); treff(t, 'b', 66); [plopp(t + .3 + i * .15, 500 + 60 * (i % 5), .013, r.uniform(-.6, .6)) for i in range(14)]; mel(E(13) - .2, B, HORN, 'B3:1 D4:1 F#4:2', 46); n(E(13) - .2, 2.4, SLO, 'B2 F#3 D4', 38)
# 14-15 planten
svisj(S(14) - .8, .9, .02); puls(S(14), O(14, 'planter') - .1, 'GD', 34, 1, 22); mel(S(14) + .1, B, PIZZ, 'D5:.5 B4:.5 G4:1 A4:.5 B4:.5 D5:1', 40); [plopp(O(14, 'full') - .2 + i * .035, 420 + 24 * i, .010, r.uniform(-.6, .6)) for i in range(19)]; blinke(O(14, 'nitrogen')); mel(O(14, 'planter'), B * .8, FELE, 'D4:1 F#4:1 A4:1 D5:1', 38); [n(O(14, 'klarer') + i * .17, .3, CEL, x, 38) for i, x in enumerate('A3 G#3 G3 F#3 F3 E3'.split())]; plopp(O(14, 'ta') + .4, 240, .022)
fl = S(15) - .3; svisj(fl, .7, .024); knitre(fl, O(15, 'mat'), .009, 14); bank(O(15, 'river'), 1.2); [plopp(O(15, 'river') + .5 + i * .045, 700 - 12 * i, .011, r.uniform(0, .8)) for i in range(26)]; puls(O(15, 'så'), S(16) - .5, 'GDAD', 42, 1, 28); [F.legg(O(15, 'kunstgjødsel') + i * .03, F.slag(.04, 800, 4000, 60), .010, .5) for i in range(24)]; bank(O(15, 'kunstgjødsel') + .1, 1); [F.legg(O(15, 'mat') + i * .03, F.slag(.03, 3000, 9000, 90), .008, .4 - .02 * i) for i in range(40)]; [n(O(15, 'planter') + i * .08, .5, HARPE, x, 40) for i, x in enumerate('D4 E4 F#4 A4 B4 D5 E5 F#5 A5 B5 D6'.split())]; treff(O(15, 'luft') - .1, 'G', 54); treff(O(15, 'fossekraft') - .2, 'D', 60); mel(O(15, 'laget'), B, FELE, TM2, 46)
# 16 Notodden og verden
svisj(S(16) - .5); puls(S(16), O(16, 'snart') - .3, 'bGDA', 42, 1, 28); bank(O(16, '1905'), .8); plopp(O(16, 'notodden') - .2, 520, .026); bank(O(16, 'startet') + .9, 1.4); treff(O(16, 'norsk') - .1, 'D', 56); bank(O(16, 'norsk') - .1, 1); svisj(O(16, 'snart') - .3); puls(O(16, 'snart'), E(16), 'GDA', 44, 1, 32); mel(O(16, 'snart') + .1, B * .9, FI, TM2, 50); [plopp(O(16, 'bønder') - .3 + i * .12, 420 + 50 * i, .02, -.7 + .2 * i) for i in range(8)]
# 17 Rjukan
st = O(17, 'større') - .3; [bank(st + x, 1) for x in (0, .35)]; n(O(17, 'i'), 1.8, SLO, 'D3 A3 E4', 26); mel(O(17, 'stille') - .1, B, HARPE, 'E5:1 D5:1 A4:1', 32); vo = O(17, 'vokste'); puls(vo, E(17), 'DGAD', 44, 1, 32); [plopp(vo + i * .055, 340 + (i * 37) % 300, .012, -.6 + .04 * i) for i in range(30)]; [(bank(O(17, w) - .1, 1.2), treff(O(17, w) - .1, a, 54)) for w, a in (('fabrikk', 'G'), ('skole', 'A'), ('butikker', 'D'))]; e = E(17); mel(e - .1, B * 1.15, FELE, TM2, 56); mel(e - .1, B * 1.15, HORN, TM2, 42); n(e, 3.6, SLO, 'D3 A3 F#4', 40); n(e, 3.6, KOR, 'D4 A4', 32); n(e, 3.6, BAS, 'D2', 40); [n(e + .4 + i * .13, 1.2, KLOKKE, [74, 78, 81, 86, 90, 93][int(r.integers(6))], 22) for i in range(24)]
# 18 regningen
svisj(S(18) - .8); puls(S(18), O(18, 'enormt') - .2, 'bF', 36, 1, 24); [F.legg(O(18, 'bygge') - .2 + i * .05, F.slag(.03, 1800, 7000, 90), .010, -.4) for i in range(52)]; treff(O(18, 'enormt') - .1, 'F', 58); bank(O(18, 'enormt') - .1, 1.2); ned(O(18, 'ikke') - .1); plopp(O(18, 'råd'), 260, .02); [n(O(18, 'råd') + .1 + i * .11, .1, PIZZ, 'F#5', 22) for i in range(7)]; puls(O(18, 'pengene') - .1, E(18) + .2, 'GDA', 42, 1, 28)
for w, a in (('sverige', 'G'), ('frankrike', 'D'), ('tyskland', 'A')): t = O(18, w) - .2; treff(t, a, 54); bank(t, .8); mynter(t + .4, 10, .08, 28)
# 19 prosent
svisj(S(19) - .5); puls(S(19), S(20) - .5, 'bbFF', 44, 1, 30); mynter(O(19, 'betaler'), 8, .07, 26); mel(O(19, 'bestemme') - .1, B, CEL, 'B2:1 D3:1 F#3:1 E3:1 C#3:1', 46); a, b = O(19, 'utlendinger') - .6, O(19, 'prosent') + .1; [bank(a + (i + .5) / 17 * (b - a), .5 + .04 * i) for i in range(17)]; treff(b, 'b', 66); bank(b, 1.8)
# 20 foss for foss
svisj(S(20) - .4); foss(S(20) - .2, S(21) - .4, .010); mel(S(20), B, HORN, 'D4:1 F#4:.5 A4:.5 D5:2', 50); n(S(20), 2.3, SLO, 'D3 A3 F#4', 36); n(O(20, 'skulle') - .1, 2.9, TREM, 'B3 F4', 32)
for i, t in enumerate((O(20, 'kjøpt') - .05, O(20, 'opp') - .02, O(20, 'foss') - .05, O(20, 'for') - .02, O(20, 'foss', 1) - .05)): bank(t, 1.8); n(t, .4, CEL, 47 - i, 58); n(t, .4, HORN, 59 - i, 46)
# 21 klemma
svisj(S(21) - .8); n(S(21), 1.3, SLO, 'B2 F#3', 30); k = O(21, 'klemma'); bank(k + .1, 2.2); treff(k + .1, 'F', 58); ne = O(21, 'nei') - .1; F.legg(ne, F.slag(.5, 200, 900, 6), .022, -.5); puls(ne + .2, O(21, 'ja') - .5, 'be', 34, 0, 26); mel(ne + .3, B, FELE, MOL, 38); [F.legg(O(21, 'reise') - .7 + i * .11, F.slag(.05, 250, 1300, 60), .010, -.5) for i in range(12)]; j = O(21, 'ja') - .1; F.legg(j, F.slag(.5, 200, 900, 6), .022, .5); puls(j + .2, E(21) + .1, 'GF', 38, 0, 28); al = O(21, 'alltid') - .15; bank(al, 2); F.legg(al, F.slag(.4, 2500, 8000, 10), .02, .4); treff(al, 'F', 58)
# 22 panikk
svisj(S(22) - .4); st = O(22, 'stoppet'); t = S(22); k = 0
while t < st - .2: n(t, .12, PIZZ, 59 + [0, 3, 7, 6, 5, 7, 3, 1][k % 8], 46); F.dunk(t, .03, 95, 50, .2); F.legg(t, F.slag(.04, 300, 1500, 60), .014, r.uniform(-.5, .7)); t += B / 2.6; k += 1
[n(S(22) + i * .42, .4, FI, 66 + i, 38 + 2 * i) for i in range(7)]; bank(st, 3); F.legg(st, F.slag(.6, 200, 2500, 7), .04); treff(st, 'D', 66); [n(st + .3 + i * .14, .3, CEL, x, 44) for i, x in enumerate('D3 C#3 C3 B2'.split())]; puls(st + .8, E(22), 'GA', 38, 1, 24); q = O(22, 'panikkloven'); bank(q + .01, 1.6); treff(q + .01, 'A', 56)
# 23 avtalen
svisj(S(23) - .3); puls(S(23), O(23, 'dere') - .1, 'GeA', 38, 1, 26); [F.legg(O(23, 'løsningen') - .5 + i * .05, F.slag(.05, 1200, 4500, 50), .008) for i in range(14)]; mel(S(23) + .2, B, HARPE, 'B4:1 D5:1 G5:1 F#5:1 E5:2', 38); y = O(23, 'bygge') - .1; blinke(y, 44); treff(y, 'D', 58); mel(y + .1, B * .6, HORN, 'D4:.5 F#4:.5 A4:1', 48); x = O(23, 'beholde') - .1; bank(x + .1, 1.4); treff(x, 'F', 58); ned(x + .2)
# 24 seksti år
svisj(S(24) - .5); a, b = O(24, 'drive') - .5, O(24, 'år'); foss(S(24) - .4, S(25) - .8, .008); [n(a + i * (b - a) / 30, .15, KLOKKE, 'A5' if i % 2 else 'E6', 22 + i // 3) for i in range(30)]; puls(a, b, 'DGAb', 42, 1, 30); mynter(O(24, 'tjene'), 14, .09, 26); treff(b, 'A', 58); F.klokke(b, .05); m = O(24, 'staten'); [F.legg(m - .4 + i * .13, F.slag(.06, 200, 1100, 50), .02, .3 - .05 * i) for i in range(6)]; puls(O(24, 'staten'), O(24, 'det') - .1, 'GDA', 40, 1, 28); [blinke(O(24, w, k) - .1, 36) for w, k in (('fossen', 0), ('kraftverket', 1))]; bank(O(24, 'gratis') - .1, 1); h = O(24, 'hjemfall') + .02; bank(h, 2.4); treff(h, 'D', 68); mel(h + .1, B, HORN, TM2, 50); mel(h + .1, B, FELE, TM2, 50); n(h, 2.0, SLO, 'D3 A3 F#4', 38)
# 25 jordet
svisj(S(25) - .8); puls(S(25), O(25, 'ute') - .1, 'GDe', 36, 1, 24); mel(S(25), B, FELE, TM, 44); [bank(O(25, 'jorde') + .1 + i * .17, .6) for i in range(5)]; F.klokke(O(25, 'ute') - .1, .03); mel(O(25, 'får'), B, FELE, TM2, 48); puls(O(25, 'får'), S(26) - .8, 'DGAD', 42, 1, 28); [bank(O(25, 'låven') + x, 1.2) for x in (-.05, .35)]; blinke(O(25, 'låven'), 40)
# 26-27 landet og fellesskapet
svisj(S(26) - .9, 1); puls(S(26) - .2, S(27) - .7, 'DbGA', 46, 1, 34); mel(S(26), B, HORN, TM, 52); mel(S(26), B, FI, TM, 46); [bank(O(26, 'industriland') - .3 + i * .28, 1) for i in range(3)]; foss(O(26, 'uten') - .4, S(27) - .6, .010); treff(O(26, 'fossene'), 'D', 60)
svisj(S(27) - .8); n(S(27), 3.0, SLO, 'B2 F#3 D4', 26); [svisj(O(27, 'endret') - .3 + i * .34, .4, .012) for i in range(3)]; mel(O(27, 'men'), B, PI, 'D4:1 F#4:1 A4:2', 36); bank(O(27, 'loven') - .1, .8); fe = O(27, 'fellesskapet') - .3; puls(fe, E(27) + .2, 'GAD', 44, 1, 34); [n(fe + i * .12, .5, FI, x, 40 + i) for i, x in enumerate('D4 E4 F#4 G4 A4 B4 C#5 D5'.split())]; treff(fe + 1, 'D', 60); mel(fe + 1, B, FELE, 'A4:.5 B4:.5 D5:1 C#5:1 D5:2', 50); n(fe + .2, 2.6, KOR, 'D4 F#4 A4', 30)
# 28 oljen
svisj(S(28) - .4); F.sus(150, 800, .010, (0, 0), (S(28) - .3, 0), (S(28), 1), (E(28), 1), (S(29), 0), (SL, 0), bob=.4); puls(S(28), E(28), 'eGAb', 42, 1, 28); F.legg(S(28) - .2, F.slag(.95, 100, 700, .5), .014); o = O(28, 'olje') - .2; bank(o, 2); F.legg(o, F.slag(1.4, 150, 1800, 3), .03); mel(O(28, 'samme') - .1, B, FELE, TM, 46); F.floyte(O(28, 'slipp') - .3, .006, .5); be = O(28, 'behold') + .1; bank(be, 1.8); F.legg(be + .05, F.slag(.2, 2500, 8000, 18), .02); treff(be, 'A', 58); blinke(O(28, 'selv'), 40)
# 29 lyset
svisj(S(29) - .4); n(S(29), 1.6, SLO, 'A3 E4', 22); tn = O(29, 'tenner') + .12; F.legg(tn, F.slag(.05, 1500, 7000, 70), .06); n(tn, 4.2, SLO, 'D3 A3 F#4', 32); blinke(tn + .05, 38); mel(O(29, 'kan'), B * 1.1, PI, 'D4:.5 F#4:.5 A4:1 B4:.5 A4:.5', 38); iv = O(29, 'ikke'); F.legg(iv, F.slag(.4, 600, 3500, 9), .02, -.3); plopp(iv, 220, .02); fo = O(29, 'fosser') - .3; foss(fo, SL - .6, .012); n(fo, 3.5, KOR, 'D4 A4', 28); n(fo, 3.5, SLO, 'G2 D3 B3', 32); knitre(O(29, 'hjem') - .5, SL - 1.2, .005, 8)
e = E(29) - .15; mel(e, B * 1.25, FELE, 'D4:.5 F#4:.5 A4:1 D5:.5 C#5:.5 A4:.5 B4:.5 A4:3', 52, 0, 1.5); mel(e, B * 1.25, HORN, 'D3:2 G3:1 A3:1 D3:4', 40); n(e, 5.8, SLO, 'D3 A3 F#4', 38); n(e, 5.8, BAS, 'D2', 38); n(e, 5.8, KOR, 'D4 A4', 30); [n(e + 2.2 + i * .1, 2.4, HARPE, x, 36) for i, x in enumerate('D3 A3 D4 F#4 A4 D5 F#5 A5'.split())]
if __name__ == '__main__':
    mus = F.orkester(sys.argv[2]); st_, env = F.stemme(sys.argv[1], R); u = np.interp(F.t, [0, .4, SL - .9, SL], [0, 1, 1, 0])[:, None]; F.fx *= u
    F.miks(mus * u, st_, env, sys.argv[3], [('uhellet', 0, S(3)), ('kull', S(3), S(6)), ('fossen', S(6), S(12)), ('luft', S(12), S(16)), ('byen', S(16), S(18)), ('penger', S(18), S(21)), ('stortinget', S(21), S(24)), ('hjemfall', S(24), S(26)), ('i dag', S(26), S(29)), ('slutt', S(29), SL)])
