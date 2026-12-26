"""Musikk og effekter til Skipbruddet. Marimbalignende pizzicato, harpe og fele i lett puls, 112 slag i minuttet. Havet ligger under alt på øya. Pulsen stopper i pausene.
Alle tider kommer fra ordene (data/ord.json), så lyden følger med om pausene flyttes."""
import json, sys, re, numpy as np; from pathlib import Path
H = Path(__file__).resolve().parent; sys.path.insert(0, str(H.parent.parent / 'motor')); from lyd import *
d = json.load(open(H / 'data/tidslinje.json')); O = json.load(open(H / 'data/ord.json')); R, SL = d['replikker'], d['slutt']; F = Film(SL, 11); n, mel, r = F.n, F.mel, F.r; B = 60 / 112
S = lambda i: R[i]['start']; X = lambda i: R[i]['slutt']; W = lambda i, w, k=0: S(i) + [o[1] for o in O[i] if o[0] == w][k]
LIV = 'D4:1 F4:.5 G4:.5 A4:1.5 G4:.5 F4:1 D4:1 C4:2'; LIV2 = 'A4:1 C5:.5 D5:.5 C5:1 A4:1 G4:.5 F4:.5 G4:2'; GLAD = 'D5:.5 C5:.5 A4:1 C5:.5 D5:1.5'
A = {'F': ('A3 C4 F4', 'F2'), 'C': ('G3 C4 E4', 'C2'), 'Dm': ('A3 D4 F4', 'D2'), 'Bb': ('Bb3 D4 F4', 'Bb1'), 'Gm': ('Bb3 D4 G4', 'G2'), 'A': ('A3 C#4 E4', 'A1')}
def puls(t, til, aks, v=40, tromme=1, flate=0):
    aks = aks.split(); k = 0
    while t < til - .1:
        ak = A[aks[(k // 8) % len(aks)]]; q = k % 8
        if q in (0, 3, 6): n(t, B * .6, PIZZ, ak[1], v + (6 if q == 0 else 0))
        if q in (2, 5, 7): n(t, B * .4, PIZZ, ak[0], v - 8)
        if q in (1, 4): n(t, B * .5, HARPE, ak[0].split()[q // 4 + 1], v - 10)
        if flate and q == 0: n(t, B * 4.2, SLO, ak[0], flate); n(t, B * 4, BAS, ak[1], flate)
        if tromme:
            if q in (0, 4): F.dunk(t, .035, 90, 48, .3)
            if q in (2, 6): F.legg(t, F.slag(.09, 900, 5000, 36), .010)
            F.legg(t, F.slag(.04, 5000, 11000, 80), .003, .3)
        t += B / 2; k += 1
def plopp(t, h=480, g=.02, p=0): q = np.arange(int(.13 * SR)) / SR; F.legg(t, np.sin(2 * np.pi * np.cumsum(h * (1 + 5 * q)) / SR) * np.exp(-q * 24), g, p)
def svisj(t, d_=.6, g=.02, p=0): x = F.slag(d_, 400, 4200, .1); F.legg(t, x * np.sin(np.pi * np.linspace(0, 1, len(x))) ** 2, g, p)
def bank(t, g=1.0): F.legg(t, F.slag(.14, 160, 2200, 30), .06 * g); F.dunk(t, .11 * g, 110, 55, .6)
def treff(t, ak, v=52): n(t, .5, SLO, A[ak][0], v); n(t, .5, HORN, A[ak][0], v - 10); n(t, .5, BAS, A[ak][1], v)
def blinke(t): [n(t + i * .05, 1.0, KLOKKE, x, 30) for i, x in enumerate('F5 A5 D6'.split())]
def plask(t, g=1.0, p=0): F.legg(t, F.slag(.7, 500, 6500, 6), .03 * g, p); plopp(t + .03, 300, .02 * g, p)
def bolge(t, d_, g): x = F.slag(d_, 120, 2600, .1); u = np.linspace(0, 1, len(x)); F.legg(t, x * u ** 1.6 * np.interp(u, [0, .85, 1], [1, 1, 0]), g); F.legg(t + d_ * .84, F.slag(1.6, 700, 7000, 2.4), g * .9)
def trinn(a, b, g=.012):
    while a < b: F.legg(a, F.slag(.07, 300, 2600, 45), g); a += .19
def ned(t, v=40): [n(t + i * .24, .3, CEL, x, v) for i, x in enumerate('F3 E3 Eb3 D3'.split())]
def tikk(t, til, g=.012):
    while t < til: F.legg(t, F.slag(.03, 2000, 7000, 120), g); t += .5
def skrik(t, p=.3, g=.012): F.maake(t, p, g)
# havet, vinden og regnet
F.sus(180, 1200, .013, (0, .4), (1, 1), (S(31) - .6, 1), (S(31), 0), (S(34) - .8, 0), (S(34), 1), (SL - 1, 1), (SL, 0), bob=.35)
F.sus(500, 2600, .017, (0, 0), (S(7), 0), (S(7) + .6, 1), (S(8) - .2, .8), (S(8) + .4, 0), (W(11, 'nå') - .3, 0), (W(11, 'nå') + .2, 1), (S(12), .35), (S(13) + 2.4, .35), ((S(14) - 0.35), .7), (X(14), .5), (S(15) + 2, 0), (W(29, 'vinden') - .4, 0), (W(29, 'vinden'), 1), (W(29, 'bølgen'), 0), (SL, 0), bob=2.2)
F.sus(2500, 9000, .007, (0, 0), (W(35, 'mørke') + .7, 0), (SL - 2, 1), (SL, 0), bob=8)
# 1: lua, stormen, øya
n(.5, 1.8, TREM, 'A3 D4', 24); [n(W(0, 'drar') + i * .12, .25, PIZZ, x, 36 + 3 * i) for i, x in enumerate('D3 E3 F3 G3 A3'.split())]; plopp(W(0, 'liv'), 700, .035); svisj(W(0, 'liv') - .1, .5, .03); treff(W(0, 'liv'), 'Dm', 60); skrik(W(0, 'liv') + .6)
puls(S(1), W(1, 'natt') - .4, 'Dm', 36, 0, 24); F.legg(W(1, 'sand'), F.slag(.3, 1500, 6000, 9), .02); svisj(W(1, 'natt') - .3, .5, .026); n(W(1, 'natt') - .2, 2.2, TREM, 'D3 A3 D4', 34); n(W(1, 'sank') - .1, 1.6, HORN, 'D3 F3', 44); F.dunk(W(1, 'sank'), .16, 80, 34, 1.4); bolge(W(1, 'natt') - .2, 1.9, .03); svisj(W(1, 'øya') - .4, .7, .024); n(W(1, 'øya'), 2.4, SLO, 'F3 C4', 28); mel(W(1, 'øya') + .3, B, HARPE, 'A4:1 C5:1 D5:2', 40)
n(S(2), 1.8, TREM, 'C4 E4', 22); [plopp(S(2) + .1 + i * .34, 300 - 20 * i, .010, -.7) for i in range(4)]; puls(W(2, 'jeg'), W(3, 'svarer') - .2, 'F C', 42, 1, 28); mel(W(2, 'jeg'), B, FELE, LIV, 38); blinke(W(2, 'kniv')); [n(W(2, 'kjeks') + i * .06, .6, KLOKKE, x, 34) for i, x in enumerate('A5 C6'.split())]; F.klukk(W(2, 'våte'), W(2, 'støvler')+ .2, 5); [plopp(W(2, 'støvler') + i * .5, 520 + 70 * i, .028, -.2 * i) for i in range(4)]; plask(W(2, 'støvler') + 1.6, .7, -.6)
skrik(W(3, 'svarer') - .1, .2, .03); treff(W(3, 'svarer') + .05, 'A', 54); svisj(W(3, 'så') - .2, .7, .034, -.3); bank(W(3, 'så') + .15, .6); ned(W(3, 'ingen') - .2)
svisj(S(4) - .1, .4, .028); bank(S(4) + .28, 1.3); treff(S(4) + .28, 'Gm', 60); [n(S(4) + .5 + i * .16, .2, PIZZ, x, 42) for i, x in enumerate('D4 C#4 C4 B3'.split())]
plopp(S(5) + .3, 200, .03); puls(S(5) + .6, X(5) - .3, 'F Bb', 36, 0, 22); mel(W(5, 'måkon'), B, FI, 'F4:.5 A4:.5 C5:1', 44); [n(W(5, 'angre') + i * .12, .2, PIZZ, x, 38) for i, x in enumerate('C5 A4 F4'.split())]
# 2: valget, plankene
svisj(S(6) - .1, .6, .02); n(S(6), 3.6, SLO, 'F3 A3 C4', 28); mel(S(6) + .2, B * 1.2, HARPE, LIV, 38); bank(S(6) + .3, .5)
n(S(7), 4.8, TREM, 'D4 F4', 24); [F.legg(W(7, 'tennene') + i * .075, F.slag(.03, 1800, 6000, 100), .022) for i in range(16)]; [n(S(7) + i * B, .3, PIZZ, x, 36) for i, x in enumerate('D3 F3 D3 A3 D3 F3 D3 A3 D3'.split())]
[(plask(W(8, 'tre') + i * .42, .8, -.4 + .3 * i), bank(W(8, 'tre') + i * .42 + .1, .5)) for i in range(3)]; puls(S(8) + .2, X(8) + .4, 'Bb C', 38, 1, 26); n(W(8, 'alt'), 1.6, CEL, 'F3 A3', 36)
puls(S(9), X(9), 'F C Dm Bb', 42, 1, 28); [(bank(W(9, w) - .02, .8), treff(W(9, w), ak, 54), blinke(W(9, w))) for w, ak in (('bål', 'F'), ('tak', 'C'), ('flåte', 'Bb'))]; F.legg(W(9, 'bål'), F.slag(.9, 900, 6000, 4), .016); F.klukk(W(9, 'flyter') + .2, X(9) + .3, 9); ned(W(9, 'flyter') + .2, 34)
bank(W(10, 'samme') - .05, .6); puls(S(10), X(10), 'Dm Gm', 34, 0, 22); mel(S(10) + .4, B, FELE, LIV2, 38); n(W(10, 'vil') - .1, .9, KLOKKE, 'D6', 28)
n(S(11), 2.6, TREM, 'A3 D4 F4', 30); treff(W(11, 'nå'), 'Dm', 50); trinn(W(11, 'bort') - .2, W(11, 'bort') + .8)
# 3: veggen
n(S(12), 4.6, SLO, 'F3 A3 C4', 28); [n(W(12, 'vegg') - .3 + i * .1, 1.2, KLOKKE, x, 28) for i, x in enumerate('F5 A5 C6 F6'.split())]; svisj(W(12, 'høykant'), .4, .016); mel(W(12, 'må'), B, HARPE, 'A4:1 C5:1 F5:2', 38)
puls(S(13), X(13), 'F C Dm C', 46, 1, 32); [(bank(W(13, w) + .36, 1.3), F.legg(W(13, w) + .36, F.slag(.25, 700, 4000, 14), .024), treff(W(13, w) + .36, ak, 56)) for w, ak in (('graver', 'F'), ('løfter', 'C'), ('dytter', 'Dm'))]; svisj(W(13, 'kryper'), .5, .016)
svisj((S(14) - 0.35), 1.1, .022); n((S(14) - 0.35), 1.6, SLO, 'F3 C4', 28); treff(S(14), 'F', 66); mel(S(14), B * .75, FI, GLAD, 56); blinke(S(14)); puls(S(14) + B, S(15), 'F', 46, 1, 32)
n(S(15), W(15, 'tar') - S(15), BAS, 'D2', 40); [n(S(15) + .3 + i * B, .4, PIZZ, x, 32 + 2 * i) for i, x in enumerate('D3 D3 Eb3 Eb3 E3 E3 F3 F3'.split())]; n(W(15, 'dag'), 1.6, TREM, 'D4 Ab4', 32); bolge(W(15, 'bølge') - .3, W(15, 'tar') - W(15, 'bølge') + .7, .06); bank(W(15, 'tar') + .35, 2.0); F.dunk(W(15, 'tar') + .35, .22, 80, 30, 1.6); [bank(W(15, 'tar') + .75 + i * .1, .7) for i in range(3)]
[n(S(16) + .3 + i * .4, .3, PIZZ, x, 36) for i, x in enumerate('F4 C4 A3 F3'.split())]; plopp(W(16, 'tørt') + .05, 900, .022); F.klukk(X(16) + .5, X(16) + 2.6, 8); bank(X(16) + 2.0, .3); plopp(S(17) + .1, 330, .02)
plopp(W(18, 'dum'), 260, .024); treff(W(18, 'nei'), 'F', 54); puls(W(18, 'hun'), W(18, 'visste') - .3, 'F Bb', 38, 1, 26); mel(W(18, 'hun') + .1, B, FELE, LIV, 40); n(W(18, 'visste'), 2.8, SLO, 'G3 D4', 26); [plopp(W(18, 'høyt') - .5 + i * .06, 260 + 14 * i, .010, -.6 + i * .06) for i in range(22)]
# 4: det store treet
bank(W(19, 'tangen') + .2, 1.0); treff(W(19, 'tangen') + .2, 'F', 60); mel(W(19, 'tangen') + .3, B * .8, FI, GLAD, 50); puls(W(19, 'langt'), X(19), 'Bb C', 42, 1, 28); [n(W(19, 'langt') + i * .1, .6, HARPE, x, 38) for i, x in enumerate('F4 G4 A4 C5 D5 F5'.split())]
puls(S(20), X(20), 'Dm A', 46, 1, 28); trinn(W(20, 'løper') - .2, W(20, 'løper') + 1.7, .02); [plask(W(20, 'løper') + .8 + i * .35, .5, -.3) for i in range(3)]; ned(W(20, 'raskere') - .2)
puls(W(21, 'to'), W(22, 'stammen') - .4, 'F C Dm Bb', 46, 1, 32); mel(W(21, 'to'), B, FI, LIV2, 46); F.legg(W(21, 'to') + .2, F.slag(2.6, 300, 1800, .3), .012); [bank(W(22, 'stammen') + .1 + i * .35, 1.0) for i in range(2)]; treff(W(22, 'stammen') + .1, 'F', 58)
puls(W(22, 'tetter') - .1, W(22, 'måkon') - .2, 'C F', 44, 1, 28); [(F.legg(W(22, w) + .05, F.slag(.22, 1800, 8000, 16), .02), n(W(22, w) + .05, .4, PIZZ, x, 46)) for w, x in (('tetter', 'F4 A4'), ('hullene', 'G4 C5'), ('greiner', 'A4 D5'))]; [n(W(22, 'måkon') + i * .2, .22, PIZZ, x, 38) for i, x in enumerate('F3 G3 F3 G3 F3 G3'.split())]; plopp(W(22, 'stjele') - .1, 760, .034); svisj(W(22, 'stjele') - .1, .4, .022)
treff(S(23), 'Gm', 58); n(S(24), 1.8, TREM, 'D4 F4 Ab4', 30); bolge(W(24, 'kommer') - .4, W(24, 'stopper') - W(24, 'kommer') + .8, .045); treff(W(24, 'stopper') + .1, 'F', 58); mel(W(24, 'langt'), B * .8, FELE, GLAD, 46)
plopp(W(25, 'våt'), 700, .02); F.legg(W(25, 'sulten'), F.slag(.9, 60, 320, 3), .10); n(W(25, 'men') - .1, 1.6, CEL, 'D3 A3', 40); n(W(25, 'men'), 6.4, SLO, 'F3 A3 C4', 32); mel(W(25, 'fryser'), B * 1.5, HARPE, LIV, 42); n(W(25, 'men') + 4.6, 3.0, BAS, 'F2', 30)
# 5: ordet
x = F.slag(1.5, 600, 5000, .1); F.legg(S(26) + .3, x * np.linspace(0, 1, len(x)) ** 2, .03); [n(S(26) + .35 + i * .09, .2, PIZZ, y, 38) for i, y in enumerate('F5 E5 D5 C5 Bb4 A4 G4 F4 E4 D4 C4 Bb3 A3'.split())]; treff(W(26, 'noe'), 'Dm', 48); puls(W(26, 'noe') + B, X(26), 'Dm', 38, 1, 24)
puls(S(27), X(27), 'Bb C F', 42, 1, 28); blinke(W(27, 'så')); [bank(W(27, 'trodde') + .3 + i * .8, .8) for i in range(2)]; mel(S(27) + .1, B, FELE, LIV2, 40)
[(bank(W(28, 'handle') - .1 + i * .075, .5), n(W(28, 'handle') - .1 + i * .075, .5, PIZZ, y, 48)) for i, y in enumerate('D4 F4 G4 A4 C5 D5'.split())]; treff(W(28, 'handle') + .4, 'F', 64); puls(W(28, 'ikke'), W(28, 'gjøre') - .3, 'C', 40, 0, 0); [F.legg(W(28, 'handle', 1) - .2 + i * .16, F.slag(.05, 1200, 6000, 60), .012) for i in range(14)]; svisj(W(28, 'gjøre') - .3, .8, .028); bank(W(28, 'gjøre') - .1, 1.0); treff(W(28, 'vilje'), 'F', 56)
bolge(W(29, 'bølgen') - .6, 1.2, .045); [bank(W(29, 'vinden') + .2 + i * .06, .4) for i in range(6)]; n(S(29), 3.2, TREM, 'D4 F4', 26); treff(W(29, 'liv') + .15, 'F', 68); [bank(W(29, 'liv') + .05 + i * .03, .5) for i in range(6)]; mel(W(29, 'liv') + .2, B * .7, FI, GLAD, 54)
F.legg(W(30, 'hver') - .1, F.slag(.16, 1500, 7000, 22), .05); bank(W(30, 'hver') + .02, .7); n(W(30, 'hver'), 1.6, KLOKKE, 'D6', 36); n(S(30), 7.0, SLO, 'F3 A3 C4', 30); mel(W(30, 'det'), B * 1.25, HARPE, LIV + ' F4:1 A4:1 C5:2', 42)
# 6: i dag
svisj(S(31) - .6, .9, .03); puls(S(31), X(31), 'F C Dm Bb', 44, 1, 28); [n(W(31, 'fryser') + i * .08, .1, PIZZ, 'D5', 34) for i in range(6)]; svisj(W(31, 'tar') - .1, .5, .026); treff(W(31, 'jakka'), 'F', 56)
i = S(32) - .2
while i < W(32, 'slumreknappen'): F.legg(i, F.slag(.05, 2500, 8000, 60), .024); n(i, .08, KLOKKE, 'C6', 44); i += .085
bank(W(32, 'slumreknappen'), .8); n(W(32, 'slumreknappen') + .2, 1.8, SLO, 'F3 A3 C4', 26); mel(W(32, 'slumreknappen') + .2, B, HARPE, 'C5:1 A4:1 F4:2', 36); tikk(W(32, 'fordi'), W(32, 'god') + .4)
puls(W(32, 'en'), X(32) + .3, 'F C', 52, 1, 34); mel(W(32, 'en') + .1, B * .8, FI, LIV2, 52); trinn(W(32, 'en'), X(32) + .5, .016); F.legg(W(32, 'senere'), F.slag(3.6, 60, 320, .4), .05); svisj(W(32, 'løper'), 1.6, .022)
n(S(33), 5.4, SLO, 'Bb3 D4 F4', 32); n(S(33), 5.4, BAS, 'Bb1', 32); mel(S(33) + .3, B * 1.3, CEL, 'F3:1 A3:1 D4:2 C4:1 A3:1 Bb3:2', 40); F.legg(W(33, 'kvelden'), F.slag(.05, 1500, 7000, 80), .03); blinke(W(33, 'kvelden')); n(W(33, 'venn'), 2.6, KOR, 'F3 Bb3 D4', 28)
# 7: natta kommer
svisj(S(34) - .7, 1.0, .024); puls(S(34), X(34) + .4, 'F C Dm Bb', 34, 0, 22); mel(S(34) + .2, B, FELE, LIV + ' -:1 ' + LIV2, 38); plopp(W(34, 'andre') + .1, 620, .02, -.6)
n(S(35), 5.6, SLO, 'D3 A3 D4', 28); mel(S(35) + .2, B * 1.4, HARPE, LIV, 38); F.dunk(W(35, 'skyene'), .13, 60, 28, 2.4); plopp(W(35, 'mørke') + .35, 980, .03)
for t in (W(35, 'hopper'), W(35, 'hopper') + 2.9, W(37, 'fisk'), W(37, 'jeg') + 1.1, W(37, 'jeg') + 4.6, W(37, 'jeg') + 7.2): plopp(t - .1, 560, .024, -.4); plask(t + .82, .8, -.4)
n(S(36), 4.2, TREM, 'D3 F3 Bb3', 26); F.legg(W(36, 'sulten') - .05, F.slag(1.1, 60, 320, 2.6), .12); blinke(W(36, 'tak'))
n(W(37, 'fisk'), .5, PIZZ, 'F4 A4', 48); n(W(37, 'tak'), .5, PIZZ, 'C4 E4', 48); bank(W(37, 'tak') + .05, .5); puls(W(37, 'jeg'), X(37) + .4, 'Dm Bb', 38, 1, 26); n(W(38, 'hva'), 3.4, SLO, 'G3 C4 F4', 38); mel(W(38, 'hva'), B, HARPE, 'F4:1 G4:1 C5:3', 42); n(X(38) + .5, 2.6, CEL, 'C3 G3', 32); F.dunk(X(38) + .8, .10, 56, 28, 2.4)
mus = F.orkester(sys.argv[2]); st, env = F.stemme(sys.argv[1], R); u = np.interp(F.t, [0, .4, SL - 1.2, SL], [0, 1, 1, 0])[:, None]; F.fx *= u * 1.1
F.miks(mus * u, st, env, sys.argv[3], [(f'scene {i + 1}', S(a), S(b) if b < len(R) else SL) for i, (a, b) in enumerate(((0, 6), (6, 12), (12, 19), (19, 26), (26, 31), (31, 35), (35, 39)))])
