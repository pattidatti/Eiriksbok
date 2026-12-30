"""Musikk og effekter til Krigsseilerne. En rolig sjømannsmelodi i d-moll, 76 slag i minuttet, på horn og cello. Maskinen om bord er pulsen.
Musikken stopper når skipet blir truffet. Melodien kommer først hel, og i dur, når rammen blir bred nok til alle. Hendelsene følger data/ord.json."""
import json, sys, numpy as np; from pathlib import Path
H = Path(__file__).resolve().parent; sys.path.insert(0, str(H.parent.parent / 'motor')); from lyd import *
d = json.load(open(H / 'data/tidslinje.json')); R, SL = d['replikker'], d['slutt']; W = json.load(open(H / 'data/ord.json')); F = Film(SL, 31); r = F.r; B = 60 / 76
n = lambda t, d, i, x, v=60: F.n(t, d, i, [x] if isinstance(x, (int, np.integer)) else x, v)
def mel(t, slag, ins, linje, v=48): F.mel(t, slag, ins, linje, v)
S = lambda i: R[i]['start']; E = lambda i: R[i]['slutt']
def O(i, w, k=0): return S(i) + [s for o, s in W[i] if o == w][k]
VISE = 'D4:1 F4:1 A4:1.5 G4:.5 F4:1 E4:1 D4:2'; VISE2 = 'F4:1 A4:1 C5:1.5 Bb4:.5 A4:1 G4:1 A4:2'; DUR = 'D4:1 F#4:1 A4:1.5 B4:.5 A4:1 G4:1 F#4:1 E4:1 D4:2'; DUR2 = 'F#4:1 A4:1 D5:1.5 C#5:.5 B4:1 A4:1 D5:3'
A = {'d': ('A3 D4 F4', 'D3'), 'g': ('G3 Bb3 D4', 'G2'), 'B': ('F3 Bb3 D4', 'Bb2'), 'F': ('A3 C4 F4', 'F2'), 'C': ('G3 C4 E4', 'C3'), 'A': ('A3 C#4 E4', 'A2'), 'D': ('A3 D4 F#4', 'D3'), 'G': ('G3 B3 D4', 'G2'), 'b': ('B3 D4 F#4', 'B2'), 'a': ('A3 C4 E4', 'A2')}
def puls(t, til, aks, v=36, maskin=1, flate=26, harpe=1):
    aks = aks.split(); k = 0
    while t < til - .15:
        x, b = A[aks[(k // 8) % len(aks)]]; q = k % 8; tr = T(x)
        if q == 0: n(t, min(B * 4.2, til - t + .5), SLO, x, flate); n(t, min(B * 4, til - t + .4), BAS, b, flate)
        if q in (0, 4): n(t, B * .7, PIZZ, b, v + 4)
        if harpe: n(t, B * .5, HARPE, tr[[0, 1, 2, 1][k % 4]] + 12, v - 9)
        if maskin and q % 2 == 0: F.dunk(t, .026 if q % 4 else .036, 74, 42, .32)
        t += B / 2; k += 1
def svisj(t, l=.7, g=.018): x = F.slag(l, 300, 3400, .1); F.legg(t, x * np.sin(np.pi * np.linspace(0, 1, len(x))) ** 2, g)
def bank(t, g=1.): F.legg(t, F.slag(.14, 160, 2200, 30), .045 * g); F.dunk(t, .09 * g, 105, 55, .6)
def plopp(t, h=460, g=.02, p=0): q = np.arange(int(.13 * SR)) / SR; F.legg(t, np.sin(2 * np.pi * np.cumsum(h * (1 + 5 * q)) / SR) * np.exp(-q * 24), g, p)
def skilt(t): svisj(t - .05, .3, .012); bank(t + .32, .55)
def steg(t, k=5, dt=.32, p=0): [F.legg(t + i * dt, F.slag(.06, 200, 1100, 55), .015, p) for i in range(k)]
def penger(t, k=6, dt=.13): [F.legg(t + i * dt, F.slag(.09, 3200, 9000, 38), .012, r.uniform(-.4, .4)) for i in range(k)]
def ping(t, g=.03): q = np.arange(int(1.6 * SR)) / SR; F.legg(t, np.sin(2 * np.pi * 1180 * q) * np.exp(-q * 3.2), g, .3)
def papir(t, g=.02, p=0): F.legg(t, F.slag(.22, 1800, 9000, 16), g, p)
def treff(t, ak, v=50): n(t, 1.6, SLO, A[ak][0], v); n(t, 1.6, HORN, A[ak][0], v - 10); n(t, 1.6, BAS, A[ak][1], v)
TR = O(13, 'truffet') - .35; ROM = O(17, 'havet') - .7; UT = O(17, 'posttraumatisk') - .8; BO = S(23) - 1.5; LA = O(24, 'langt') - .5
# havet er med hele veien, sterkest når vi er ute
F.sus(120, 900, .021, (0, .9), (S(1), 1), (S(3) - 1, .8), (S(3), .3), (S(9) - 2, .3), (S(9), .5), (S(11) - 1, .9), (TR, 1.1), (S(15) - 2, .7), (S(15), .25), (ROM - .5, .15), (ROM + 2, 1), (UT, .9), (UT + 2, .15), (S(20), .12), (BO, .2), (BO + 2, .7), (SL, .5), bob=.35)
F.sus(900, 4200, .006, (0, 1), (S(3) - 1, .7), (S(3), 0), (S(11) - 1, 0), (S(11), 1), (S(14), .8), (S(15) - 1, 0), (SL, 0), bob=.6)
# 0-2 natta
puls(.4, O(1, 'ubåter') - .5, 'd B', 34); mel(1.0, B, HORN, VISE, 44); skilt(.7); svisj(O(0, 'storbritannia') - .5); F.klukk(O(0, 'bensin') - .4, S(1) + .6, 20)
u = O(1, 'ubåter') - .6; n(u, 5, TREM, 'D3 Eb3', 30); [ping(u + 1.2 + i * 1.9, .022) for i in range(5)]; [bank(O(1, 'vanlige') - .3 + i * .35, .5) for i in range(3)]; n(O(1, 'hvorfor') - .1, 4, CEL, 'D3 A3', 40)
puls(S(2) - .2, S(3) - .9, 'g d A d', 32, 1, 26); mel(S(2), B, CEL, VISE2, 46); [F.stonn(S(2) + i * 1.9, 74 + 6 * (i % 2), 1.3, .018, .2) for i in range(4)]; skilt(O(2, 'krigsseilere') - .4)
# 3-6 kartet
F.stonn(S(3) - 1.6, 60, 1.6, .022); puls(S(3), S(4) - .3, 'd g A', 34, 1, 26, 0); papir(O(3, 'april') - .8, .034); t = O(3, 'tyskland') - .3; bank(t, 1.2); [F.dunk(x, .05, 80, 50, .3) for x in np.arange(t, E(3) - .4, B / 2)]; svisj(O(3, 'norge') - .3, 1, .026); bank(O(3, 'tapt') - .2, 1.6); n(O(3, 'tapt') - .4, 2.2, TREM, 'D3 F3', 40)
puls(S(4), S(5) - .3, 'F C B F', 38); mel(S(4), B, HORN, VISE2, 48); [plopp(O(4, 'over') - .3 + 1.6 * i / 26, 380 + 30 * (i % 7), .013, r.uniform(-.6, .6)) for i in range(26)]; skilt(O(4, 'over') - .2)
puls(S(5), O(5, 'nei') - .2, 'g A', 34, 1, 24, 0); F.morse(S(5) + .6, '-. --- .-. --. .', .012); F.morse(O(5, 'ha'), '-.- --- --', .012); [skilt(O(5, w) - .4) for w in ('norge', 'tyskland', 'utenfor')]; [bank(O(5, 'alle') - .2 + i * .16, .6) for i in range(3)]; x = O(5, 'nei') - .15; bank(x, 2); treff(x, 'd', 56)
puls(S(6) - .1, S(7) - 1.2, 'F C d B F', 40, 1, 30); mel(S(6), B, FELE, VISE, 46); mel(O(6, 'samler'), B, HORN, VISE2, 50); F.klokke(O(6, 'london'), .03); F.klokke(O(6, 'london') + .8, .024); bank(O(6, 'nortraship') - .1, 1.7); treff(O(6, 'nortraship') - .1, 'F', 54); skilt(O(6, 'største') - .4)
# 7-8 havna
F.floyte(S(7) - 1.4, .022, .3); [F.maake(x, r.uniform(-.5, .5), .006) for x in (S(7) - .8, S(7) + 2, S(8) + 1.4, E(8) + 1)]; puls(S(7) - .2, O(7, 'uten') - .1, 'B F C', 40); mel(S(7), B, FELE, VISE2, 48); [F.stonn(O(7, 'olje') - .3 + i * .22, 92 - 5 * i, 1, .016, -.3) for i in range(5)]
x = O(7, 'uten'); n(x, 4.4, SLO, 'G3 Bb3 D4', 24); [F.dunk(x + i * (.3 + .06 * i), .045, 90, 60, .2) for i in range(7)]; n(O(7, 'krigsskipene'), 2.4, CEL, 'G2 D3', 40)
puls(S(8) - .1, S(9) - 1.5, 'F C D G', 42, 1, 32); mel(S(8), B, HORN, VISE2, 54); F.klukk(S(8), S(8) + 1.6, 24); tk = O(8, 'skipene') - .4; F.sus(90, 620, .035, (0, 0), (tk - .6, 0), (tk + .4, .8), (tk + 2.4, 1), (tk + 4.2, 0), (SL, 0), bob=17); treff(O(8, 'viktigste') - .4, 'F', 50)
# 9-10 dekket og brevet
puls(S(9) - .5, O(9, 'nå') - .3, 'F C d B', 38); mel(S(9) - .2, B, FELE, VISE, 48); skilt(O(9, 'rundt') - .3); steg(O(9, 'unge') - .5, 2); papir(O(9, 'måneder') - .5, .03); n(O(9, 'nå') - .3, 4.2, SLO, 'D3 F3 A3', 28); bank(O(9, 'hjem') - .4, 1)
steg(S(10) - .2, 9, .26, -.4); mel(S(10) - .2, B * 1.15, CEL, VISE, 48); n(S(10), 7, SLO, 'G3 Bb3 D4', 24); papir(O(10, 'aldri') - .3, .032); svisj(O(10, 'aldri'), 2.6, .022); F.legg(O(10, 'aldri') + 3.2, F.slag(.4, 500, 4000, 12), .03, -.1); [F.legg(O(10, 'krigen') - .2 + i * .42, F.slag(.05, 1500, 6000, 70), .03) for i in range(6)]; n(O(10, 'krigen'), 4, CEL, 'D3 A3', 38)
# 11-14 konvoien
puls(S(11) - .8, S(12) - .1, 'd B F C', 40, 1, 30); mel(S(11) - .3, B, HORN, VISE, 52); F.floyte(S(11) + .3, .014, -.5); skilt(O(11, 'seksti') - .4); bank(O(11, 'konvoi') - .2, 1); F.floyte(O(11, 'krigsskip') + .4, .012, .4)
n(S(12), TR - S(12), TREM, 'D3 Eb3', 28); [ping(S(12) + 1 + i * 1.45, .026) for i in range(5)]; [F.dunk(x, .055, 62, 38, .5) for x in np.arange(S(12) + .4, TR - .1, B)]; skilt(O(12, '1942') - .4); F.sus(900, 3500, .02, (0, 0), (TR - 1.6, 0), (TR - .1, 1), (TR, 0), (SL, 0))
F.dunk(TR, .30, 60, 24, 3.2); F.legg(TR, F.slag(2.4, 60, 1100, 1.8), .085); F.sus(260, 2400, .034, (0, 0), (TR, 0), (TR + .5, .8), (O(13, 'oljen'), 1), (S(14) - 1, .7), (S(14) + 1.4, 0), (SL, 0), bob=7); F.stonn(TR + 3, 46, 3.4, .045); F.stonn(E(13) + .4, 40, 3.2, .045); [F.legg(O(13, 'overlever') + i * 1.45, F.slag(.4, 400, 2200, 9), .014, -.2) for i in range(7)]
n(S(14) - .8, 2.6, SLO, 'D3 A3', 24); puls(S(14) + .3, S(15) - 1.6, 'B F C G d', 40, 1, 30); mel(S(14) + .8, B, HORN, VISE2, 50); [ping(O(14, 'radar') + i * 1.2, .016) for i in range(4)]; f = O(14, 'fly') - .5; F.sus(90, 560, .032, (0, 0), (f, 0), (f + 1.6, 1), (S(15) - 2.4, .7), (S(15) - .8, 0), (SL, 0), bob=15); m = O(14, '41') - .6; [F.dunk(m - 1.4 + i * .5, .09, 58, 30, 1.2) for i in range(5)]; [plopp(m + .3 + i * .035, 300 + 8 * i, .009) for i in range(41)]
# 15-16 freden
[F.klokke(S(15) - .4 + i * .75, .028, .3 * (-1) ** i) for i in range(6)]; puls(S(15), O(15, 'men') - .1, 'D G A D', 42, 0, 32); mel(S(15), B, FELE, DUR, 50); x = O(15, '3700') - .5; n(O(15, 'men') - .1, 5, SLO, 'D3 F3 A3', 26); bank(x + .4, .8); mel(x + .8, B * 1.3, CEL, 'D3:1.5 F3:.5 A3:2 G3:1 F3:1 D3:4', 50)
puls(S(16) - .5, O(16, 'men') - .2, 'D G', 44, 0, 34); mel(S(16) - .6, B * .7, FELE, DUR, 52); F.sus(500, 2600, .018, (0, 0), (S(16) - .6, 0), (S(16) + .1, 1), (O(16, 'men'), .5), (S(17) - 1.4, .2), (S(17) - .6, 0), (SL, 0), bob=3); [F.klokke(S(16) + i * .8, .018) for i in range(2)]
steg(O(16, 'men'), 6, .3); n(O(16, 'men'), 7.4, SLO, 'G3 Bb3 D4', 22); mel(O(16, 'men') + .2, B * 1.15, CEL, VISE, 46); svisj(O(16, 'mistet'), 1.2, .012); steg(O(16, 'brakker') - .4, 5, .3, .3)
# 17 natta i rommet
n(S(17) - .6, 3, SLO, 'D3 A3', 24); n(ROM, UT - ROM, TREM, 'D3 Eb3 A3', 30); [F.stonn(ROM + i * 1.3, 58 + 7 * (i % 3), 1.6, .032) for i in range(4)]; ping(ROM + 1.6, .02); ping(ROM + 3.2, .02); k = ROM + .5
while k < O(17, 'over') + .6: F.dunk(k, .085, 58, 36, .22); F.dunk(k + .2, .055, 52, 34, .2); k += .82 if k < UT else 1.05
F.sus(400, 2600, .02, (0, 0), (O(17, 'mareritt') - .3, 0), (O(17, 'mareritt') + .8, 1), (UT, .6), (UT + 1, 0), (SL, 0), bob=8); skilt(UT); n(UT + .8, 6, SLO, 'F3 A3 C4', 24); mel(O(17, 'over') - .2, B * 1.3, CEL, VISE, 48)
# 18-19 pengene
puls(S(18) - .4, O(18, 'forskjellen') - .2, 'g d A', 34, 0, 22); penger(O(18, 'lønn') - .3, 6, .1); penger(O(18, 'norske') - .3, 11, .08); fo = O(18, 'forskjellen') + .3; [penger(fo + 1.1 + i * .3, 1) for i in range(5)]; puls(O(18, 'forskjellen'), S(19) - .2, 'B F', 36, 0, 24); mel(O(18, 'forskjellen'), B, FELE, VISE2, 44); skilt(O(18, 'hjelp') - .3)
steg(O(19, 'deres') - .2, 5, .33, -.3); n(S(19), O(19, '1954') - S(19) - .3, SLO, 'G3 Bb3 D4', 28); bank(O(19, 'staten') + .1, 1.2); x = O(19, 'nei') - .15; bank(x, 1.7); treff(x, 'g', 46); a = O(19, '1954') - .4; F.stonn(a, 50, 1.6, .036); bank(a + .9, 1); ta = O(19, 'taper') - .1; bank(ta, 3); F.dunk(ta, .14, 90, 42, 1); mel(ta + .5, B * 1.2, CEL, 'D3:1.5 F3:.5 E3:1 D3:1 A2:4', 50); n(ta + .5, 6, SLO, 'D3 F3 A3', 24)
# 20-21 veggen
[F.legg(x, F.slag(.04, 1800, 5200, 90), .013, .2 * (-1) ** i) for i, x in enumerate(np.arange(S(20) - 1, S(21) - 1.4, .8))]; n(S(20) - .3, 5, SLO, 'D3 A3 D4', 22); mel(S(20) + .4, B, FELE, VISE, 40); mel(O(20, 'langt') - .3, B * 1.1, HORN, VISE, 46); n(O(20, 'langt') - .4, 7, SLO, 'G3 Bb3 D4', 24); plopp(O(20, 'uniform') - .3, 300); bank(O(20, 'uniform') + .2, .6); svisj(O(20, 'syntes') - .2, 1.2, .014)
g = S(21) - 1.0; [F.legg(g + i * (O(21, '1972') + .5 - g) / 27, F.slag(.05, 1300, 6500, 60), .022) for i in range(28)]; steg(S(21) - 1.2, 8, .25, -.4); puls(O(21, '1972') + .3, S(22) - 1.6, 'F C B F', 38, 0, 28); mel(O(21, 'stortinget') - .3, B, HORN, VISE2, 46); papir(O(21, 'stortinget') - .3, .03); skilt(O(21, '180') - .4); penger(O(21, '180'), 5); bank(O(21, '27') - .1, .8)
# 22-24
n(S(22) - .6, 5, SLO, 'G3 B3 D4', 26); mel(S(22) - .3, B * 1.15, CEL, 'D3:1 F#3:1 A3:1.5 G3:.5 F#3:1 E3:1 D3:2', 46); skilt(S(22) - .3); skilt(O(22, '2013') - .4); [F.legg(O(22, 'døde') - .55 + i * .13, F.slag(.16, 200, 1400, 24), .022) for i in range(4)]
F.stonn(BO + .2, 58, 2, .02); puls(S(23) - .4, S(24) - .2, 'b G D A', 42, 1, 34); mel(S(23) - .2, B, HORN, DUR, 52); F.floyte(O(23, 'fraktet') - .5, .016, -.3); skilt(O(23, 'mat') - .4); skilt(O(23, 'bensin') - .4)
svisj(O(24, 'bilde') - .7, .8, .02); bank(O(24, 'bilde') - .1, .8); puls(S(24), LA, 'G D', 40, 1, 32); n(LA - .1, 2.2, SLO, 'A3 C#4 E4', 36); svisj(LA, 1.5, .026); puls(LA + .8, SL - 2.4, 'D G b A', 44, 1, 38); mel(LA + .4, B * .9, HORN, DUR2, 56); mel(LA + .4, B * .9, FELE, DUR2, 48); n(LA + .8, 5, KOR, 'F#4 A4 D5', 34); n(SL - 2.6, 2.5, SLO, 'D3 A3 D4 F#4', 40); F.klokke(SL - 2.6, .03)
if __name__ == '__main__':
    stem, env = F.stemme(sys.argv[1], R); mus = F.orkester(sys.argv[2]) * F.kurve((0, 0), (.4, 1), (TR, 1), (TR + .12, 0), (S(14) - 1.0, 0), (S(14) - .4, 1), (SL - .9, 1), (SL - .02, 0)); F.fx *= F.kurve((0, 0), (.4, 1.0), (SL - 1, 1.0), (SL - .02, 0))
    F.miks(mus, stem, env, sys.argv[3], [('natta', 0, E(2)), ('kartet', S(3), E(6)), ('havna', S(7), E(8)), ('dekket', S(9), E(10)), ('konvoien', S(11), E(12)), ('truffet', S(13), S(14)), ('snur', S(14), E(14)), ('kaia', S(15), E(16)), ('rommet', S(17), E(17)), ('pengene', S(18), E(19)), ('veggen', S(20), E(21)), ('slutt', S(22), SL)])
