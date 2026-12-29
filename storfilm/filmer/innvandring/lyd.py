"""Musikk og effekter til Innvandringen til Norge. 104 slag i minuttet: en vandrevise i a-moll på cello og horn, som blir til C-dur når familien kommer.
Kofferten har en liten figur på fire toner (A C D E). Den slutter åpent hver gang han tenker på å reise hjem, og finner hjem i C først når barnebarna løper inn. Krigen har bare stryk og celesta. Hendelsene følger data/ord.json."""
import json, sys, numpy as np; from pathlib import Path
H = Path(__file__).resolve().parent; sys.path.insert(0, str(H.parent.parent / 'motor')); from lyd import *
d = json.load(open(H / 'data/tidslinje.json')); R, SL = d['replikker'], d['slutt']; W = json.load(open(H / 'data/ord.json')); F = Film(SL, 31); mel, r = F.mel, F.r; B = 60 / 104
n = lambda t, d, i, x, v=60: F.n(t, d, i, [x] if isinstance(x, (int, np.integer)) else x, v)
S = lambda i: R[i]['start']; E = lambda i: R[i]['slutt']
def O(i, w, k=0):
    x = [s for o, s in W[i] if o.startswith(w)]; assert len(x) > k, (i, w, W[i]); return S(i) + x[k]
VISE = 'A3:.5 C4:.5 D4:.5 E4:1 D4:.5 C4:.5 D4:.5 A3:1.5'; VISE2 = 'E4:.5 G4:.5 A4:1 G4:.5 E4:.5 D4:.5 C4:.5 D4:2'; DUR = 'C4:.5 E4:.5 G4:1 A4:.5 G4:.5 E4:.5 F4:.5 G4:2'; DUR2 = 'A4:.5 G4:.5 E4:.5 D4:.5 E4:1 G4:.5 E4:.5 C4:2'; SORG = 'A3:1.5 C4:.5 B3:1 G3:1 A3:3'
A = {'a': ('A3 C4 E4', 'A2'), 'F': ('A3 C4 F4', 'F2'), 'C': ('G3 C4 E4', 'C3'), 'G': ('G3 B3 D4', 'G2'), 'd': ('A3 D4 F4', 'D3'), 'e': ('G3 B3 E4', 'E2'), 'E': ('G#3 B3 E4', 'E2')}
def puls(t, til, aks, v=40, tromme=1, flate=24):
    aks = aks.split(); k = 0
    while t < til - .1:
        a, b = A[aks[(k // 8) % len(aks)]]; q = k % 8; tr = T(a); bt = T(b)[0]
        if q in (0, 3, 4, 7): n(t, B * .5, PIZZ, bt + (12 if q == 7 else 7 if q == 3 else 0), v + 7)
        if q in (2, 6): n(t, B * .35, PIZZ, a, v - 6)
        n(t, B * .4, HARPE, tr[[0, 2, 1, 2][k % 4]] + 12, v - 12)
        if flate and q == 0: n(t, B * 4.1, SLO, a, flate); n(t, B * 4, BAS, b, flate)
        if tromme:
            if q in (0, 5): F.dunk(t, .035, 96, 46, .3)
            if q in (2, 6): F.legg(t, F.slag(.08, 1300, 6000, 36), .012)
            F.legg(t, F.slag(.035, 5200, 11000, 90), .005 if q % 2 else .003)
        t += B / 2; k += 1
def koff(t, ins=CEL, v=52, hjem=0): [n(t + i * B / 2, B * (.6 if i < 3 else 1.6), ins, x, v) for i, x in enumerate(('A3 C4 D4 E4' if not hjem else 'G3 C4 D4 C4').split())]
def plopp(t, h=460, g=.022, p=0): q = np.arange(int(.13 * SR)) / SR; F.legg(t, np.sin(2 * np.pi * np.cumsum(h * (1 + 5 * q)) / SR) * np.exp(-q * 24), g, p)
def svisj(t, d_=.7, g=.018): x = F.slag(d_, 300, 3400, .1); F.legg(t, x * np.sin(np.pi * np.linspace(0, 1, len(x))) ** 2, g)
def bank(t, g=1.0, p=0): F.legg(t, F.slag(.14, 160, 2200, 30), .055 * g, p); F.dunk(t, .10 * g, 110, 55, .6)
def smell(t, g=1.0): F.legg(t, F.slag(.5, 90, 2600, 12), .10 * g); F.dunk(t, .24 * g, 88, 36, 1.3); F.legg(t + .03, F.slag(.12, 1500, 5000, 40), .03 * g)
def hamr(t, g=1.0, p=0): F.legg(t, F.slag(.09, 900, 4200, 48), .03 * g, p)
def knirk(t, g=.012): q = np.arange(int(.8 * SR)) / SR; F.legg(t, np.sin(2 * np.pi * np.cumsum(240 + 130 * q + 30 * np.sin(q * 60)) / SR) * np.sin(np.pi * q / .8) ** 2, g)
def treff(t, ak, v=54): n(t, .6, SLO, A[ak][0], v); n(t, .6, HORN, A[ak][0], v - 10); n(t, .6, BAS, A[ak][1], v)
def blinke(t, v=34, tn='C6 E6 G6'): [n(t + i * .06, 1.0, KLOKKE, x, v) for i, x in enumerate(tn.split())]
def steg(t, til, dt=.29, p=0, g=.012): [F.legg(x, F.slag(.05, 250, 1300, 60), g, p) for x in np.arange(t, til, dt)]
def penger(t, k=6, dt=.13): [F.legg(t + i * dt, F.slag(.09, 3200, 9000, 38), .013, r.uniform(-.4, .4)) for i in range(k)]
def papir(t, g=.02, p=0): F.legg(t, F.slag(.22, 1800, 9000, 16), g, p)
def fly_(t, d_=2., g=.02): x = F.slag(d_, 120, 900, .1); F.legg(t, x * np.sin(np.pi * np.linspace(0, 1, len(x))) ** 2, g)
def skilt(t): svisj(t - .1, .3, .012); hamr(t + .15, .9)
# 0-2 porten og planen
F.sus(300, 1600, .010, (0, 0), (.6, 1), (E(2), .8), (E(2) + 3, 0), (SL, 0), bob=.5)
puls(.4, O(0, 'pakistan') - 1.2, 'a F C G', 38, 1, 20); steg(.5, O(0, 'fabrikkport') + .3); mel(.6, B, CEL, VISE, 50); blinke(O(0, 'fabrikkport') - .1, 28); p = O(0, 'pakistan') - 1.2; svisj(p, .6); puls(p, S(1) - .1, 'd a F G', 40, 1, 24); mel(p + .5, B, HORN, VISE2, 44); fly_(O(0, 'pakistan'), 1.7); [plopp(O(0, 'tre') + i * .32, 420 + 70 * i, .03) for i in range(3)]
svisj(E(0) - .1); puls(S(1), S(2) - .1, 'a F C G', 40, 1, 24); papir(O(1, 'adresse') - .5, .03); hamr(O(1, 'adresse')); plopp(O(1, 'sjef'), 340); papir(O(1, 'planen') - .4); plopp(O(1, 'planen'), 300, .03); [hamr(O(1, 'jobbe') + i * .2, .7) for i in range(4)]; penger(O(1, 'spare') - .1, 7, .12); fly_(O(1, 'reise') - .2, 1.3, .026); mel(O(1, 'planen'), B, FI, VISE2, 44); koff(O(1, 'reise'), KLOKKE, 40)
m = S(2); [n(m + .3 + i * .1, .22, TREM, x, 40) for i, x in enumerate('E5 D5 C5 B4 A4 G4 E4 D4 C4'.split())]; bank(O(2, 'blir') - .05, 1.5); n(O(2, 'blir'), 2.4, SLO, 'A2 E3 A3', 34); g = O(2, 'regel') - .1; svisj(g - .3, .5, .02); smell(g + .25, .9); treff(g + .25, 'E', 54); puls(g + .7, E(2) + 2.4, 'a E a', 34, 0, 24); [plopp(O(2, 'hvordan') + i * .5, 380 + 120 * i, .028) for i in range(3)]; mel(O(2, 'hvordan'), B * 1.2, CEL, 'A3:.5 C4:.5 D4:.5 E4:1.5 D4:.5 E4:2', 52)
# 3-5 landskapet
smell(E(2) + 2.5 + .5, .7); svisj(E(2) + 2.5, .5, .02); q = S(3) - .4; puls(q, O(3, 'men') - .1, 'C F G C', 44, 1, 28); mel(q, B, FELE, DUR, 50); steg(q, O(3, 'men'), .2); m = O(3, 'men') - .1; svisj(m, .5, .024); puls(m, S(4) - .1, 'a F', 40, 1, 24); mel(m, B, FELE, VISE, 48); steg(m, E(4), .17, .2, .009)
F.sus(180, 1300, .014, (0, 0), (S(4) - .5, 0), (S(4) + 2, 1), (E(4), 1), (E(4) + 3, 0), (SL, 0), bob=.5); puls(S(4) - .1, E(4) + .2, 'd a F G', 40, 1, 26); mel(S(4), B, HORN, VISE2, 46); F.floyte(O(4, 'dro') - .2, .024, -.3); [hamr(x, .35) for x in np.arange(O(4, 'fra'), O(4, 'amerika'), .15)]; F.maake(O(4, 'nordmenn'), -.4)
puls(S(5) - .2, E(5) + 1.4, 'C G F G C', 44, 1, 28); mel(S(5) + .2, B, FELE, DUR + ' ' + DUR2, 52); steg(S(5) + .6, E(5) + 1.4, .16, .3); skilt(O(5, 'over') - .1); [hamr(x, .35) for x in np.arange(O(5, 'over'), O(5, 'svensker') + .4, .12)]
# 6-9 hendene
s = E(5) + 1.4; svisj(s, .7, .024); puls(s + .3, S(7) - .2, 'C F G C a F G G', 48, 1, 32); mel(S(6) - .3, B, HORN, DUR, 54); [plopp(S(6) + .1 + i * .17, 300 + 30 * i, .024, -.3 + .1 * i) for i in range(7)]; F.stonn(O(6, 'rikere'), 70, 1.8, .014); hamr(O(6, 'trenger'), 1.4); bank(O(6, 'trenger'), .9); [svisj(O(6, 'hender') - .7 + i * .09, .3, .010) for i in range(6)]; mel(O(6, 'hender'), B, FI, DUR2, 48); steg(O(6, 'ungdommer') - 1, E(6), .25, -.2); plopp(O(6, 'skole') - .1, 560, .03); n(O(6, 'stedet'), .3, PIZZ, 'E4 G#4', 44)
svisj(S(7) - .5, .7); puls(S(7) - .1, O(7, 'fremmed') - .3, 'a d F G', 44, 1, 26); [(plopp(O(7, w), 420 + 60 * i, .03), fly_(O(7, w), 1.2, .014)) for i, w in enumerate(('jugoslavia', 'tyrkia', 'pakistan'))]; mel(S(7), B, CEL, VISE + ' ' + VISE2, 50); [svisj(O(7, 'unge') - .7 + i * .2, .4, .012) for i in range(3)]; bank(O(7, 'fremmed') - .1, 2.2); treff(O(7, 'fremmed') - .1, 'E', 52)
puls(E(7) + .1, S(9) - .1, 'a F d E', 46, 1, 24); [svisj(x, .4, .016) for x in (O(8, 'vasker') - .25, O(8, 'natta') - .75, O(8, 'tunge') - .45)]; [plopp(x, r.uniform(500, 800), .012, -.5) for x in np.arange(S(8), E(8), .31)]; [hamr(x, .7) for x in np.arange(O(8, 'natta') - .3, E(8), B)]; [F.legg(x, F.slag(.05, 90, 1600, 50), .022, .5) for x in np.arange(O(8, 'tunge') - .2, E(8), .085)]; mel(S(8), B, HORN, VISE, 48)
puls(S(9) - .1, E(9) + .8, 'F C G a F G', 40, 1, 28); papir(S(9), .024); fly_(S(9), 2, .016); [plopp(O(9, 'hjem') + i * .13, 520 + 80 * i, .02, .4) for i in range(3)]; mel(S(9), B, FI, DUR, 48); svisj(O(9, 'snart') - .4, .7); fly_(O(9, 'snart'), 3, .018); koff(O(9, 'snart'), KLOKKE, 42); koff(O(9, 'staten'), CEL, 50)
# 10-14 døra
svisj(E(9) + .85, .7); s = S(10) - .3; puls(s, O(10, 'boliger') + .5, 'a E d E', 38, 0, 24); steg(s, O(10, 'arbeidsledige') + .6, .22, .2); mel(S(10), B * 1.2, CEL, 'E3:1 F3:.5 E3:.5 D3:1 E3:2', 48); svisj(O(10, 'boliger') - .9, .6); smell(O(10, 'boliger') + .95, .5); skilt(O(10, '1975') - .1); knirk(O(10, '1975') + .3, .016)
x = O(10, 'stopp') - .1; smell(x, 1.9); treff(x, 'E', 62); n(x + .2, 2.4, TREM, 'E3 B3', 34); [bank(O(10, 'nye') + i * .22, .35, -.5) for i in range(5)]; puls(x + 1, S(11) - .2, 'a E', 32, 0, 20); hamr(O(10, 'vare'), 1.2); plopp(O(10, 'år'), 480, .02)
steg(S(11) - .3, O(11, 'innsiden') - .5, .28); puls(S(11), O(11, 'hva') - .2, 'a d a E', 34, 0, 22); fly_(O(11, 'drar'), 1.4, .018); koff(O(11, 'drar'), CEL, 50); hamr(O(11, 'aldri') - .1, 1.6); bank(O(11, 'aldri') - .1, .7); [n(O(11, 'hva') + i * B * .9, .2, PIZZ, x, 48) for i, x in enumerate('E3 A3 E3'.split())]; [plopp(O(11, 'hva') + i * .3, 420 + 90 * i, .028) for i in range(2)]
bank(O(12, 'blir') + .02, 1.3); treff(O(12, 'blir'), 'F', 46); puls(O(12, 'og'), O(12, 'derfor') - .1, 'd G', 36, 0, 24); knirk(O(12, 'familien') - .4); k = O(12, 'derfor') - .1; puls(k, E(12) + .8, 'C F G C', 46, 1, 34); mel(k, B, FI, DUR + ' ' + DUR2, 52); mel(k, B, HORN, DUR, 44); steg(O(12, 'kona'), E(12), .13, .3); koff(O(12, 'kona'), KLOKKE, 42, 1)
b = E(12) + .8; svisj(b, .9); puls(b + .4, O(13, 'innom') + .2, 'a F d E', 36, 0, 22); bank(O(13, 'mindre') - .3, 1); mel(S(13), B, CEL, VISE, 48); n(O(13, 'innom') + .3, .8, TREM, 'E4 G#4', 34); f = O(13, 'familier') - .55; [plopp(f + i * .13, 380 + 45 * i, .026, -.4 + .1 * i) for i in range(8)]; puls(f, S(14) - .1, 'C F G', 48, 1, 36); mel(f, B, FELE, DUR, 54); mel(f, B, HORN, DUR, 46)
puls(S(14), O(14, 'varte') - .1, 'a', 34, 0, 0); x = O(14, 'varte') - .2; [papir(x + i * .115, .02, r.uniform(-.4, .6)) for i in range(18)]; [n(x + i * .115, .12, PIZZ, 57 + i, 40) for i in range(15)]; knirk(x + .4); e = O(14, 'seksten'); F.legg(e - .1, F.slag(.25, 1800, 8000, 9), .03); bank(e + .1, 1.6); treff(e + .1, 'a', 50); blinke(e + .15, 32, 'A5 C6 E6'); puls(e + .8, E(14) + 2.5, 'F E', 32, 0, 22); mel(e + .7, B * 1.2, CEL, 'E3:.5 G#3:.5 A3:2', 46)
# 15-17 krigen: ingen trommer
k = O(15, 'krig') - .4; F.sus(60, 380, .034, (0, 0), (k, 0), (k + 1, 1), (E(16), .8), (S(17) + 1, 0), (SL, 0), bob=1.5); [F.dunk(k + .3 + i * 1.9, .07, 60, 28, 2.4) for i in range(8)]; hamr(O(15, 'reise') - .4, .5)
def flate(t, til, aks, v=26, steg_=4):
    for i, a in enumerate(aks.split()):
        q = t + i * steg_ * B * 1.3
        if q < til: n(q, min(til + .6 - q, steg_ * B * 1.36), SLO, A[a][0], v); n(q, min(til + .6 - q, steg_ * B * 1.36), BAS, A[a][1], v)
flate(E(14) + 2.7, S(17) - .2, 'a F d a F G a d E', 27); mel(S(15) - .2, B * 1.35, CEL, SORG, 46); mel(O(15, 'flyktninger') - 1.4, B * 1.35, FELE, 'E4:1 D4:.5 C4:.5 B3:1 A3:2', 40); steg(O(15, 'reise'), E(16), .46, 0, .010); [hamr(O(16, w) - .1, .5) for w in ('1993', '1999', '2015')]; mel(S(16) + .4, B * 1.35, CEL, SORG + ' C4:1 D4:1 E4:2 D4:1 B3:1 A3:3', 46); [n(O(16, w), 1.8, KLOKKE, x, 28) for w, x in (('bosnia', 'E5'), ('kosovo', 'D5'), ('syria', 'C5'))]
flate(S(17) - .2, O(17, 'et') - .2, 'a F d', 27); [F.legg(x, F.slag(.1, 120, 900, 30), .022) for x in np.arange(S(17) - .8, S(17) + 1.3, .24)]; F.legg(S(17) + 1.1, F.slag(.9, 1500, 7000, 4), .014); steg(S(17) + 1.8, S(17) + 3.6, .3); mel(O(17, 'angriper'), B * 1.35, FELE, 'A3:1 C4:1 B3:1 A3:2', 38); [hamr(x, .3) for x in np.arange(O(17, '31') - .1, O(17, '31') + .8, .1)]
h = O(17, 'hjem') - .4; knirk(h, .010); flate(h, E(17) + 2.8, 'F C G', 32, 3); mel(h + .2, B * 1.3, CEL, 'A3:.5 C4:.5 D4:1 E4:1 G4:1 E4:2.5', 52); n(h + 1.6, 3.4, KOR, 'G3 C4 E4', 30); blinke(h + .5, 28); bank(h + 3, .6)
# 18-20 døra åpnes igjen
puls(S(18) - .4, O(18, 'åpnet') - .2, 'a F', 36, 1, 20); a = O(18, 'åpnet'); svisj(a - .3, .8, .03); smell(a + .4, .7); knirk(a - .1, .014); puls(a + .3, S(19) - .1, 'C G F G C', 48, 1, 34); mel(a + .3, B, FELE, DUR + ' ' + DUR2, 54); mel(a + .3, B, HORN, DUR, 46); skilt(O(18, '2004') - .1); [plopp(O(18, w), 460, .028) for w in ('polen', 'litauen')]; steg(O(18, 'polen') - .3, E(18), .17); e = O(18, 'eu') - .3; [n(e + i * .05, .5, KLOKKE, 72 + [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24, 28][i], 30) for i in range(12)]
puls(S(19) - .1, S(20) - .1, 'F G C a F G', 44, 1, 28); papir(S(19), .03); bank(O(19, 'avtale') + .15, 1.4); mel(S(19), B, HORN, VISE2, 46); svisj(O(19, 'derfor') - .2, .7); [papir(O(19, 'søke') - .1 + i * .08, .024, -.3 + .6 * i) for i in range(2)]; blinke(O(19, 'akkurat') - .1, 36)
puls(S(20) - .1, S(21) - .2, 'C F G C a F C G', 48, 1, 34); [hamr(x, .9, -.4) for x in np.arange(S(20) + .3, O(20, 'reparerer') - .6, .45)]; mel(S(20) + .3, B, FELE, DUR + ' ' + DUR2, 52); [hamr(x, .3) for x in np.arange(O(20, '240'), O(20, '240') + 1.5, .1)]; w = O(20, 'reparerer') - .6; F.sus(2800, 9000, .010, (0, 0), (w, 0), (w + .3, 1), (O(20, 'pakker') + .4, .8), (O(20, 'pakker') + 1.2, 0), (SL, 0), bob=24); F.maake(O(20, 'pakker'), .3); F.maake(S(20) + 1, -.3); [plopp(x, 260, .018, .3) for x in np.arange(O(20, 'pakker') + .3, E(20), .5)]; mel(O(20, 'pakker') - .3, B, HORN, DUR, 50)
# 21-23 i dag
svisj(E(20) + .2, .7); puls(S(21) - .3, S(22) - .2, 'C a F G', 42, 1, 28); [plopp(S(21) - .8 + i * .12, 300 + 50 * i, .024, -.6 + .3 * i) for i in range(5)]; [plopp(O(21, 'én') + i * .14, 440 + 50 * i, .022) for i in range(5)]; mel(S(21), B, FI, DUR, 48); bank(O(21, 'fem'), .7); [plopp(O(21, 'foreldre') - .5 + i * .1, 520, .024, -.4 + .8 * i) for i in range(2)]; mel(O(21, 'født'), B, CEL, DUR2.replace('4', '3'), 48)
puls(S(22), S(23) - .2, 'F G C a F G C G', 44, 1, 26); [(svisj(O(22, w) - .2, .5, .014), bank(O(22, w) + .35, .7)) for w in ('polen', 'ukraina', 'litauen', 'syria')]; mel(S(22), B, HORN, VISE2, 46); nn = O(22, 'nummer'); [n(nn + i * B / 2, .15, PIZZ, x, 46) for i, x in enumerate('E3 G3 E3 G3'.split())]; v = O(22, 'svenskene'); plopp(v + .15, 620, .04); blinke(v, 38); mel(v + .2, B, FELE, DUR2, 52)
puls(S(23), O(23, 'ofte') - .1, 'a E', 38, 0, 22); plopp(O(23, 'hvem') - .1, 330, .03); [n(O(23, 'ikke') + i * .22, .16, PIZZ, x, 44) for i, x in enumerate('E3 D#3 E3 D#3'.split())]; y = O(23, 'kriger') - .1; puls(y, E(23) + .3, 'd a F E', 46, 1, 28); [(svisj(O(23, w) - .2, .4, .02), knirk(O(23, w), .014), bank(O(23, w) + .1, .8, .4)) for w in ('kriger', 'jobber', 'ting')]; mel(y, B, CEL, VISE, 52)
# 24-25 bestefaren og rekka
t0 = E(23) + .4; svisj(t0, .9); F.sus(300, 1600, .010, (0, 0), (t0, 0), (t0 + 1, 1), (O(24, 'nå'), .5), (O(24, 'nå') + 1, 0), (SL, 0), bob=.5); mel(t0 + .6, B * 1.15, CEL, VISE, 52); n(t0 + .6, 3.6, SLO, 'A2 E3 A3 C4', 28); g = O(24, 'noen') - .4; [n(g + i * .13, .9, HARPE, x, 42) for i, x in enumerate('A3 C4 D4 E4 G4 A4 C5 D5 E5 G5'.split())]; svisj(g, 1.4, .02)
c = O(24, 'bestefar') - .1; puls(c, E(24) + 2.6, 'C F G C F G C', 48, 1, 38); koff(c, HORN, 54, 1); mel(O(24, 'barnebarna') - .3, B, FELE, DUR + ' ' + DUR2, 58); mel(O(24, 'barnebarna') - .3, B, FI, DUR + ' ' + DUR2, 48); steg(O(24, 'barnebarna') - 1, O(24, 'barnebarna') + .8, .1); [F.legg(O(24, 'barnebarna') + i * .28, F.slag(.1, 700, 3000, 26), .012, r.uniform(-.5, .5)) for i in range(12)]; blinke(O(24, 'nordmenn'), 36)
z = E(24) + 2.5; svisj(z, .9); puls(z + .3, O(25, 'når') - .8, 'F G', 42, 1, 34); steg(z, SL - .8, .23, 0, .009); mel(z + .3, B, HORN, VISE2, 50); u = O(25, 'når') - .9; bank(u + .6, 1.3); puls(u + .6, SL - 2.4, 'a F G', 40, 1, 36); knirk(O(25, 'familien') - .1, .014); mel(O(25, 'når'), B, CEL, DUR2.replace('4', '3'), 54); mel(O(25, 'når'), B, FI, DUR2, 48); n(SL - 2.8, 2.6, SLO, 'C3 G3 C4 E4', 42); n(SL - 2.8, 2.6, KOR, 'G3 C4 E4', 34); koff(SL - 2.9, KLOKKE, 42, 1)
if __name__ == '__main__':
    mus = F.orkester(sys.argv[2]); st_, env = F.stemme(sys.argv[1], R); u = np.interp(F.t, [0, .3, SL - .7, SL], [0, 1, 1, 0])[:, None]; F.fx *= u
    F.miks(mus * u, st_, env, sys.argv[3], [('porten', 0, S(3)), ('landet', S(3), S(6)), ('hendene', S(6), S(10)), ('døra', S(10), S(15)), ('krigen', S(15), S(18)), ('jobbene', S(18), S(21)), ('i dag', S(21), S(24)), ('barnebarna', S(24), SL)])
