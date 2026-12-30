"""Musikk og effekter til Fisk eller hytte? Tida er temaet: en tikkende treblokk og fire toner som går nedover, én for hver finger. 104 slag i minuttet, 126 når Liv prøver alt på én gang. Livs melodi fra Skipbruddet går igjen.
Alle tider kommer fra ordene (data/ord.json), så lyden følger med om pausene flyttes."""
import json, sys, numpy as np; from pathlib import Path
H = Path(__file__).resolve().parent; sys.path.insert(0, str(H.parent.parent / 'motor')); from lyd import *
d = json.load(open(H / 'data/tidslinje.json')); O = json.load(open(H / 'data/ord.json')); R, SL = d['replikker'], d['slutt']; F = Film(SL, 12); n, mel = F.n, F.mel; B = 60 / 104
S = lambda i: R[i]['start']; X = lambda i: R[i]['slutt']; W = lambda i, w, k=0: S(i) + [o[1] for o in O[i] if o[0] == w][k]
LIV = 'D4:1 F4:.5 G4:.5 A4:1.5 G4:.5 F4:1 D4:1 C4:2'; LIV2 = 'A4:1 C5:.5 D5:.5 C5:1 A4:1 G4:.5 F4:.5 G4:2'; GLAD = 'F4:.5 A4:.5 C5:.5 D5:.5 C5:1 F5:2'
A = {'F': ('A3 C4 F4', 'F2'), 'C': ('G3 C4 E4', 'C2'), 'Dm': ('A3 D4 F4', 'D2'), 'Bb': ('Bb3 D4 F4', 'Bb1'), 'Gm': ('Bb3 D4 G4', 'G2'), 'Am': ('A3 C4 E4', 'A1'), 'A': ('A3 C#4 E4', 'A1')}
def tikk(t, til, g=.010, steg=.5):
    k = 0
    while t < til: F.legg(t, F.slag(.035, 1500 if k % 2 else 1100, 5200, 110), g); t += steg; k += 1
def puls(t, til, aks, v=40, tromme=1, flate=0, b=B):
    """Gyngende basstone, så akkord på etterslaget. Skipbruddet hadde en rettere rytme."""
    aks = aks.split(); k = 0
    while t < til - .1:
        ak = A[aks[(k // 8) % len(aks)]]; q = k % 8; to = ak[0].split()
        if q in (0, 4): n(t, b * .7, PIZZ, ak[1] if q == 0 else to[0], v + 5)
        if q in (2, 6): n(t, b * .35, PIZZ, ' '.join(to[1:]), v - 9)
        if q in (3, 7): n(t + b * .08, b * .35, HARPE, to[2], v - 12)
        if flate and q == 0: n(t, b * 4.2, SLO, ak[0], flate); n(t, b * 4, BAS, ak[1], flate)
        if tromme:
            if q in (0, 4): F.dunk(t, .032, 88, 46, .3)
            if q in (2, 6): F.legg(t, F.slag(.07, 1200, 5200, 44), .009)
        t += b / 2; k += 1
def plopp(t, h=480, g=.02, p=0): q = np.arange(int(.13 * SR)) / SR; F.legg(t, np.sin(2 * np.pi * np.cumsum(h * (1 + 5 * q)) / SR) * np.exp(-q * 24), g, p)
def svisj(t, d_=.6, g=.02, p=0): x = F.slag(d_, 400, 4200, .1); F.legg(t, x * np.sin(np.pi * np.linspace(0, 1, len(x))) ** 2, g, p)
def bank(t, g=1.0): F.legg(t, F.slag(.14, 160, 2200, 30), .06 * g); F.dunk(t, .11 * g, 110, 55, .6)
def treff(t, ak, v=52): n(t, .5, SLO, A[ak][0], v); n(t, .5, HORN, A[ak][0], v - 10); n(t, .5, BAS, A[ak][1], v)
def blinke(t): [n(t + i * .05, 1.0, KLOKKE, x, 30) for i, x in enumerate('F5 A5 D6'.split())]
def plask(t, g=1.0, p=0): F.legg(t, F.slag(.7, 500, 6500, 6), .03 * g, p); plopp(t + .03, 300, .02 * g, p)
def ned(t, v=40): [n(t + i * .24, .3, CEL, x, v) for i, x in enumerate('F3 E3 Eb3 D3'.split())]
def trinn(a, z, g=.012):
    while a < z: F.legg(a, F.slag(.07, 300, 2600, 45), g); a += .2
def finger(t, nr, v=44): n(t, .9, KLOKKE, 'C5 E5 G5 C6'.split()[nr], v); n(t, .4, PIZZ, 'C4 E4 G4 C5'.split()[nr], v)
def rumle(t): F.legg(t, F.slag(1.0, 60, 320, 2.8), .11)
hos = (S(26) - .6, S(30) - .5)
# havet, regnet og bålet
F.sus(180, 1200, .013, (0, .4), (1, 1), (hos[0], 1), (hos[0] + .7, 0), (hos[1], 0), (hos[1] + .6, .5), (SL - 1, .5), (SL, 0), bob=.35)
F.sus(2200, 8500, .008, (0, 0), (W(20, 'regnet') - .2, 0), (W(20, 'regnet') + .8, 1), (S(22), .55), (hos[0], .55), (hos[0] + .6, 0), (hos[1], 0), (hos[1] + .6, 1), (SL - 1.4, 1), (SL, 0), bob=8)
F.sus(700, 5200, .008, (0, 0), (W(18, 'snart') - .2, 0), (W(18, 'snart') + .3, 1), (W(20, 'freser'), .8), (W(20, 'slukner'), 0), (SL, 0), bob=14)
F.sus(500, 2600, .012, (0, 0), (W(23, 'luft') - .4, 0), (W(23, 'luft') + .3, 1), (X(23), .5), (S(24) + .3, 0), (SL, 0), bob=2.2)
# 1: fire fingre
n(.3, 3.2, SLO, 'F3 A3 C4', 24); mel(.5, B * 1.1, HARPE, 'D4:1 F4:.5 G4:.5 A4:2', 40); rumle(W(0, 'skrubbsulten') - .1); F.maake(W(0, 'skrubbsulten') + .1, .4, .014); n(W(0, 'og'), 3.2, TREM, 'D3 A3', 28); F.dunk(W(0, 'regnet') + .2, .10, 60, 28, 2.2)
puls(S(1), W(1, 'men') - .1, 'F Bb', 42, 1, 26, .5); plask(W(1, 'fisk') - .3, .8, -.5); plask(W(1, 'fisk') + .75, 1, -.4); treff(W(1, 'fisk'), 'F', 48); blinke(W(1, 'tak') - .1); ned(W(1, 'nesten') - .3, 36)
tikk(S(2) + .2, X(4) - .6); svisj(W(2, 'måler') - .2, .6, .022, -.5); n(S(2), 6.6, SLO, 'F3 C4', 24); [finger(W(2, 'fire') - .1 + i * .24, i) for i in range(4)]; mel(W(2, 'da'), B, FELE, LIV, 34)
svisj(W(3, 'fisk') - .35, .4, .018); svisj(W(3, 'tak') - .35, .4, .018, .4); [plopp(W(3, 'tre') - .1 + i * .16, 420 + 40 * i, .022) for i in range(3)]; [plopp(W(3, 'også') - .1 + i * .16, 420 + 40 * i, .022, .4) for i in range(3)]; puls(S(3), W(3, 'rekker') - .5, 'Dm Gm', 34, 0, 20)
[finger(W(3, 'begge') - .5 + i * .17, i, 40) for i in range(4)]; [n(W(3, 'begge') + .2 + i * .2, .3, CEL, 'D3 Eb3', 44) for i in range(2)]
svisj(W(4, 'selvfølgelig'), .5, .034); treff(W(4, 'selvfølgelig'), 'F', 58); puls(W(4, 'jeg') - .1, X(4) + .3, 'C F', 44, 1, 28, .5); [plopp(W(4, 'vanskelig') + i * .21, 300 - 30 * i, .014, .5) for i in range(3)]
# 2: alt på én gang, stadig fortere
b2 = 60 / 126; puls(S(5), X(5) - .2, 'F C Dm Bb', 42, 1, 24, b2); mel(S(5) + .1, b2, FI, LIV, 40); F.legg(W(5, 'krok') - .1, F.slag(.1, 900, 5000, 40), .03); [plopp(W(5, 'garnet') + i * .07, 700 + 22 * (i % 5), .010) for i in range(16)]; bank(W(5, 'støvelen') + .1, .5); svisj(X(5), .7, .028, -.3); plask(X(5) + .85, .8, -.6)
puls(S(6), X(6) + .3, 'F C Bb C', 46, 1, 28, b2); tikk(S(6), X(7), .009, b2 / 2 * 2); bank(W(6, 'foten') - .05, .5); trinn(W(6, 'imens') - .2, W(6, 'imens') + 1.0); [bank(W(6, 'bygger') + i * .35, .5) for i in range(2)]; bank(W(6, 'tak') + .1, 1.1); treff(W(6, 'geni'), 'F', 64); blinke(W(6, 'geni')); mel(W(6, 'geni') + .1, b2, FI, GLAD, 50)
puls(S(7), W(7, 'biter') - .1, 'Bb C', 46, 1, 30, b2); bank(W(7, 'to') + .25, 1.1); mel(W(7, 'det'), b2, FELE, LIV2, 40); F.legg(W(7, 'biter') - .1, F.slag(.3, 200, 1400, 9), .05); treff(W(7, 'biter'), 'A', 66); plask(W(7, 'biter'), 1, -.6)
n(S(8), X(8) - S(8) + .6, TREM, 'A3 C#4 G4', 40); [n(S(8) + i * .17, .2, PIZZ, x, 46) for i, x in enumerate('A3 Bb3 B3 C4 C#4 D4 Eb4 E4 F4 F#4 G4 G#4 A4 Bb4 B4 C5'.split())]; [bank(S(8) + .2 + i * .36, .4) for i in range(7)]; plask(W(8, 'ikke'), .9, -.6)
puls(S(9), W(9, 'raser') - .2, 'Dm A', 48, 1, 30, b2); svisj(W(9, 'liv') - .2, 1.6, .045, .2); [F.legg(W(9, 'liv') + i * .22, F.slag(.16, 200, 1800, 20), .04) for i in range(7)]; [bank(W(9, 'raser') + .25 + x, 1.6) for x in (0, .24, .5, .74)]; F.dunk(W(9, 'raser') + .3, .2, 80, 30, 1.6)
[n(W(9, 'ryker') - .02 + i * .03, .3, PIZZ, x, 60) for i, x in enumerate('A4 E5 A5'.split())]; plopp(W(9, 'ryker') + .05, 900, .04); ned(X(9) + .5, 34); bank(X(9) + 1.95, .9); F.maake(X(9) + 1.5, .2, .024)
n(S(10), 5.2, CEL, 'D3 A3', 30); mel(S(10) + .3, B * 1.2, HARPE, 'A4:1 G4:1 F4:1 D4:2', 34); plopp(W(10, 'fisk'), 420, .018, -.4); plopp(W(10, 'tak'), 360, .018, .4); bank(W(10, 'null') + .05, .8)
# 3: én ting
tikk(S(11), X(11), .011, .55); svisj(S(11) - .3, .5, .02, -.5); [finger(W(11, 'tre') - .1 + i * .12, 2 - i, 38) for i in range(3)]; n(S(11), 4.6, SLO, 'D3 A3', 24); bank(W(11, 'én') - .1, .5); n(W(11, 'én'), .6, KLOKKE, 'F5', 38); n(W(11, 'ikke') + .1, .5, CEL, 'D3 Eb3', 44); F.legg(W(11, 'ikke') + .05, F.slag(.18, 900, 5000, 18), .03)
puls(S(12), X(12), 'Dm Gm', 34, 0, 22, .62); plopp(W(12, 'blir') - .1, 520, .024, .5); F.legg(W(12, 'våt') - .2, F.slag(1.3, 2500, 9000, 1.6), .014, .5); plopp(W(12, 'uten', 1), 420, .024, -.5); rumle(W(12, 'orker'))
n(S(13), 4.9, SLO, 'Bb3 D4 F4', 26); mel(S(13) + .1, B * 1.15, FELE, LIV, 38); [n(W(13, 'bestemme') + i * .45, .3, PIZZ, x, 40) for i, x in enumerate('D4 A3 D4 A3'.split())]
treff(W(14, 'fisk'), 'F', 62); plopp(W(14, 'fisk'), 300, .03, -.4); svisj(W(14, 'fisk') + .7, .8, .024, -.4); [F.legg(W(14, 'vente') + i * .12, F.slag(.09, 1200, 6000, 40), .022, .5) for i in range(4)]; svisj(W(14, 'lyst') + .1, 1.4, .02, .6); n(W(14, 'da'), 3.0, CEL, 'Bb2 F3', 34); mel(W(14, 'selv'), B, HARPE, 'F4:1 D4:1 C4:2', 36)
# 4: fisken. Nesten stille mens hun venter
[plask(X(14) + .6 + i * .28, .5, -.2) for i in range(4)]; n(S(15), 5.0, SLO, 'F3 C4 G4', 22); plopp(W(15, 'bare') + .4, 500, .024, -.4); tikk(S(15), W(17, 'nå') - .2, .009, .6); mel(W(15, 'hun', 1), B * 1.3, HARPE, LIV, 32)
finger(W(16, 'finger'), 2, 40); finger(W(16, 'til'), 1, 40); n(S(16), 5.4, SLO, 'D3 A3 E4', 20); [F.legg(W(16, 'sovner') + .1 + i * .85, F.slag(.6, 150, 700, 4), .012) for i in range(2)]; finger(W(17, 'napper'), 0, 40)
F.legg(W(17, 'napper'), F.slag(.3, 200, 1400, 9), .04, -.4); treff(W(17, 'napper'), 'A', 54); n(W(17, 'kom'), W(17, 'har') - W(17, 'kom'), TREM, 'C4 E4 Bb4', 38); [bank(W(17, 'kom') + i * .3, .4) for i in range(4)]; plask(W(17, 'har') - .25, 1.8, -.3); treff(W(17, 'har') + .1, 'F', 70); mel(W(17, 'har') + .15, B * .8, FI, GLAD, 56); blinke(W(17, 'har') + .1); puls(X(17) + .3, S(18) - .2, 'Bb C', 46, 1, 32, .5); trinn(X(17) + 1.2, S(18) - .1, .012); F.maake(W(17, 'har') + .1, .2, .02)
[(F.legg(W(18, 'gnister') - .2 + i * .3, F.slag(.05, 2500, 9500, 70), .04), n(W(18, 'gnister') - .2 + i * .3, .15, KLOKKE, 'D6', 24)) for i in range(6)]; svisj(W(18, 'snart') - .2, .7, .03); n(W(18, 'snart') - .1, 7.4, SLO, 'F3 A3 C4', 30); n(W(18, 'snart') - .1, 7, BAS, 'F2', 26); mel(W(18, 'lukter'), B * 1.2, FELE, LIV, 42)
mel(W(19, 'jeg'), B * 1.15, HARPE, LIV2, 42); n(X(19) - .2, 3.0, SLO, 'Bb3 D4 F4', 26); [n(X(19) + .4 + i * .22, .25, PIZZ, x, 36) for i, x in enumerate('F3 G3 A3 G3 F3 G3 A3 C4 D4'.split())]; svisj(X(19) + 1.9, .6, .022, -.3)
F.dunk(W(20, 'regnet'), .16, 56, 26, 2.8); n(S(20), 5.4, CEL, 'D3 A3', 38); F.legg(W(20, 'freser') - .1, F.slag(1.8, 2500, 9500, 2.2), .034); ned(W(20, 'ingenting') - .2, 38)
# 5: knapphet
svisj(W(21, 'hadde') - .4, .6, .024, -.4); n(S(21), 6.4, SLO, 'D3 F3 A3', 24); mel(W(21, 'hadde'), B * 1.2, CEL, 'D3:1 F3:1 A3:1 G3:1 F3:2', 38); bank(W(21, 'bygd') + .1, .8); rumle(W(21, 'sulten')); svisj(X(21), .5, .02, -.4)
puls(S(22), W(22, 'det') - .2, 'Gm C', 38, 1, 24, .5); bank(W(22, 'mer') - .1, .7); bank(W(22, 'enn') + .4, .7); svisj(W(22, 'tida') + .3, .5, .024, .4); w = W(22, 'knapphet') - .35; [(bank(w + i * .085, .5), n(w + i * .085, .5, PIZZ, x, 48)) for i, x in enumerate('D4 F4 G4 A4 C5 D5 F5 E5'.split())]; treff(w + .75, 'F', 62); [plopp(w + 1.25 + i * .12, 700 - 90 * i, .026, .3) for i in range(4)]
n(S(23), 4.4, SLO, 'F3 C4 A4', 30); mel(S(23) + .2, B, HARPE, LIV2, 38); svisj(W(23, 'puste') - .3, .7, .018); svisj(W(23, 'puste') + .5, 1.1, .036, -.4)
tikk(S(24), X(24), .011, .5); n(S(24), 4.6, CEL, 'D3 A3', 32); n(W(24, 'fisk') - .1, .5, KLOKKE, 'F5', 36); plopp(W(24, 'fisk') - .1, 480, .02, -.5); svisj(W(24, 'bruke') - .2, .5, .018); bank(W(24, 'tak') + .2, .7); n(W(24, 'tak') + .2, .5, CEL, 'D3 Eb3', 46)
F.legg(W(25, 'hakk') - .05, F.slag(.16, 1500, 7000, 22), .05); bank(W(25, 'hakk') + .02, .7); n(W(25, 'hakk'), 1.6, KLOKKE, 'D6', 36); n(S(25), 5.4, SLO, 'F3 A3 C4', 30); mel(S(25) + .5, B * 1.2, HARPE, LIV, 42)
# 6: hos oss. Klokka går fort, og alt er tettere
b6 = 60 / 116; svisj(hos[0] - .2, 1.0, .03); tikk(S(26), X(27), .012, b6 / 2); puls(S(26), X(26), 'F Am Bb C', 42, 1, 26, b6); mel(S(26) + .2, b6, FI, LIV, 40); treff(W(26, 'også') - .05, 'F', 54); blinke(W(26, 'rikeste'))
puls(S(27), W(27, 'alt') - .1, 'Dm Bb C', 44, 1, 26, b6); [(bank(W(27, w) + .02, 1.1), n(W(27, w) + .02, .5, PIZZ, x, 50)) for w, x in (('skole', 'F3 F4'), ('trening', 'G3 G4'), ('venner', 'A3 A4'), ('gaming', 'C4 C5'), ('søvn', 'D4 Ab4'))]; n(W(27, 'alt'), 1.9, TREM, 'D4 Ab4', 36); svisj(W(27, 'ut') - .15, .7, .034, .3); [n(W(27, 'ut') + i * .14, .2, PIZZ, x, 44) for i, x in enumerate('F4 E4 D4 A3'.split())]; bank(W(27, 'ut') + .75, 1.0)
puls(S(28) - .2, X(28), 'F C', 44, 1, 30, b6); n(S(28), 2.4, HORN, 'F3 C4', 40); bank(W(28, 'stortinget') - .2, 1.3); treff(W(28, 'stortinget') - .15, 'Bb', 60); [F.legg(W(28, 'ja') - .85 + i * .2, F.slag(.12, 1200, 7000, 26), .02, -.5 if i % 2 == 0 else .5) for i in range(8)]
puls(S(29), X(29) + .3, 'Dm Gm Bb C', 44, 1, 28, b6); svisj(W(29, 'vei') - .5, .6, .028, -.4); bank(W(29, 'vei'), .7); svisj(W(29, 'sykehus') - .5, .7, .028, .4); bank(W(29, 'sykehus') + .1, .9); [bank(W(29, 'krangler') + i * .5, .5) for i in range(5)]; [n(W(29, 'krangler') + i * .25, .2, FELE if i % 2 else CEL, 'A4' if i % 2 else 'D3', 40) for i in range(9)]
# 7: natta
svisj(hos[1] - .4, 1.0, .024); n(S(30), 7.6, SLO, 'D3 A3 F4', 26); n(S(30), 7.6, BAS, 'D2', 24); mel(S(30) + .3, B * 1.5, CEL, LIV, 38); plask(W(30, 'gjennomvåt') - .05, .8); [n(W(30, 'måkon') - .1 + i * .1, .5, PIZZ, x, 40) for i, x in enumerate('A4 C5 F5'.split())]
n(S(31), 8.6, SLO, 'Bb2 F3 D4', 26); mel(W(31, 'angrer') - .2, B * 1.35, HARPE, LIV2, 38); n(W(31, 'gratis'), 1.6, KLOKKE, 'E5', 30); [plopp(W(31, 'betalte') - .2 + i * .1, 260, .018) for i in range(2)]
n(S(32), SL - S(32) - .3, SLO, 'G3 C4 F4', 32); mel(S(32), B * 1.2, HARPE, 'F4:1 G4:1 A4:1 C5:3', 42); blinke(W(32, 'betalte') + .3); [finger(X(32) + .3 + i * .45, 3 - i, 34) for i in range(4)]
mus = F.orkester(sys.argv[2]); st, env = F.stemme(sys.argv[1], R); u = np.interp(F.t, [0, .4, SL - 1.2, SL], [0, 1, 1, 0])[:, None]; F.fx *= u * 1.1
F.miks(mus * u, st, env, sys.argv[3], [(f'scene {i + 1}', S(a), S(z) if z < len(R) else SL) for i, (a, z) in enumerate(((0, 5), (5, 11), (11, 15), (15, 21), (21, 26), (26, 30), (30, 33)))])
