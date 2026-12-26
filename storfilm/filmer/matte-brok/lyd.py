"""Musikk og effekter til Hva er en brøk? Lett marimba og harpe, 116 slag i minuttet. Alle tider kommer fra ordene, så lyden følger bildet om pausene flyttes.
Antall toner følger tallene: tre biter er tre toner, fire biter er fire."""
import json, sys; from pathlib import Path
H = Path(__file__).resolve().parent; sys.path.insert(0, str(H.parent.parent / 'motor')); from lyd import *
d = json.load(open(H / 'data/tidslinje.json')); O = json.load(open(H / 'data/ord.json')); R, SL = d['replikker'], d['slutt']; F = Film(SL, 16); n, mel = F.n, F.mel; B = 60 / 116
S = lambda i: R[i]['start']; X = lambda i: R[i]['slutt']; W = lambda i, w, k=0: S(i) + [o[1] for o in O[i] if o[0] == w][k]
BY = 'G4:.5 A4:.5 C5:1 E5:.5 D5:.5 C5:1 A4:1 G4:2'; BY2 = 'E4:1 G4:.5 A4:.5 C5:1 A4:.5 G4:.5 E4:1 D4:1 C4:2'; GLAD = 'G4:.5 C5:.5 E5:1 D5:.5 G5:1.5'; TRAPP = 'C4 E4 G4 C5'.split()
A = {'C': ('G3 C4 E4', 'C2'), 'F': ('A3 C4 F4', 'F2'), 'G': ('B3 D4 G4', 'G2'), 'Am': ('A3 C4 E4', 'A1'), 'Dm': ('A3 D4 F4', 'D2'), 'Em': ('B3 E4 G4', 'E2')}
def puls(t, til, aks, v=38, tromme=1, flate=0):
    aks = aks.split(); k = 0
    while t < til - .1:
        ak = A[aks[(k // 8) % len(aks)]]; q = k % 8
        if q in (0, 3, 6): n(t, B * .6, PIZZ, ak[1], v + (6 if q == 0 else 0))
        if q in (2, 4, 7): n(t, B * .4, PIZZ, ak[0].split()[q % 3], v - 4)
        if q in (1, 5): n(t, B * .5, HARPE, ak[0].split()[q // 4 + 1], v - 8)
        if flate and q == 0: n(t, B * 4.2, SLO, ak[0], flate); n(t, B * 4, BAS, ak[1], flate)
        if tromme:
            if q in (0, 4): F.dunk(t, .03, 90, 48, .3)
            if q in (2, 6): F.legg(t, F.slag(.08, 1200, 6000, 40), .008)
        t += B / 2; k += 1
def plopp(t, h=480, g=.02, p=0): q = np.arange(int(.13 * SR)) / SR; F.legg(t, np.sin(2 * np.pi * np.cumsum(h * (1 + 5 * q)) / SR) * np.exp(-q * 24), g, p)
def svisj(t, d_=.5, g=.02, p=0): x = F.slag(d_, 400, 4200, .1); F.legg(t, x * np.sin(np.pi * np.linspace(0, 1, len(x))) ** 2, g, p)
def bank(t, g=1.0): F.legg(t, F.slag(.14, 160, 2200, 30), .055 * g); F.dunk(t, .10 * g, 110, 55, .6)
def dump(t, g=1.0): svisj(t - .4, .42, .02 * g); bank(t, g); F.legg(t, F.slag(.2, 300, 1800, 18), .02 * g)
def kutt(t, g=1.0): F.legg(t - .12, F.slag(.16, 3500, 11000, 12), .018 * g); F.legg(t, F.slag(.1, 700, 5200, 34), .045 * g); bank(t + .02, .55 * g)
def treff(t, ak, v=50): n(t, .6, SLO, A[ak][0], v); n(t, .6, HORN, A[ak][0], v - 12); n(t, .6, BAS, A[ak][1], v)
def blinke(t, v=30): [n(t + i * .05, 1.0, KLOKKE, x, v) for i, x in enumerate('G5 C6 E6'.split())]
def tone(t, i, v=52): n(t, .5, PIZZ, TRAPP[i], v); n(t, .9, KLOKKE, [T(TRAPP[i])[0] + 12], v - 18); plopp(t, 380 + 90 * i, .016)
def ned(t, v=40): [n(t + i * .24, .3, CEL, x, v) for i, x in enumerate('G3 F#3 F3 E3'.split())]
def mal(t, d_=.45, g=.016): F.legg(t, F.slag(d_, 1800, 7000, 1.2) * np.sin(np.pi * np.linspace(0, 1, int(d_ * SR))), g, -.4)
def trinn(a, b, g=.010):
    while a < b: F.legg(a, F.slag(.06, 300, 2600, 45), g); a += .2
def tikk(t, til, g=.014):
    k = 0
    while t < til: F.legg(t, F.slag(.03, 2000, 7000, 120), g * (1 if k % 2 else .6)); n(t, .1, KLOKKE, 'E5' if k % 2 else 'C5', 20); t += .5; k += 1
F.sus(300, 1800, .0035, (0, 0), (1, 1), (SL - 1, 1), (SL, 0), bob=.4)
# 1: det siste brødet
n(.2, 3.6, SLO, 'C3 G3 E4', 28); mel(.3, B, HARPE, BY, 40); dump(W(0, 'brødet'), 1.2); treff(W(0, 'brødet'), 'C', 48)
trinn(S(1) - .5, S(1) + .6); puls(S(1), W(1, 'sultne') - .2, 'C F', 36, 1, 24); [F.legg(W(1, 'sultne') + i * .22, F.slag(.4, 60, 300, 5), .10, p) for i, p in enumerate((-.4, .2, .5, 0))]; ned(W(1, 'sultne') + .1)
puls(S(2), W(3, 'kutter') - .2, 'C G', 42, 1, 28); mel(S(2), B, FELE, GLAD, 40); svisj(W(2, 'deler') - .25, .35, .024); blinke(W(2, 'deler'))
kutt(W(3, 'kutter'), 1.2); kutt(W(3, 'to') + .42, 1.2); [tone(W(3, 'tre') + i * .16, i) for i in range(3)]
puls(S(4), S(5) - .1, 'F G', 40, 1, 26); [svisj(W(4, w) - .1, .4, .02) for w in ('se', 'en', 'tredel')]; mel(W(4, 'tredel'), B * .8, FI, GLAD, 42); treff(W(4, 'hver'), 'C', 50)
n(S(5), 3.8, TREM, 'A3 D4', 24); svisj(S(5) - .4, .4, .022); plopp(W(5, 'minste'), 900, .02); [n(W(5, 'den') + i * .22, .25, PIZZ, x, 36) for i, x in enumerate('A4 G4 F4 E4 D4'.split())]; plopp(W(5, 'tommel') - .45, 260, .03); bank(W(5, 'tommel') - .4, .5)
puls(S(6), W(6, 'hva') - .1, 'Am', 34, 0, 0); [tone(W(6, 'tre') + i * .2, i, 46) for i in range(3)]; plopp(W(6, 'galt') - .1, 330, .03); ned(W(6, 'galt'))
trinn(W(7, 'gjert') - .7, W(7, 'gjert') + .5, .018); puls(S(7), S(8), 'Dm G', 34, 1, 22); n(W(7, 'ingenting'), 1.4, CEL, 'D3 A3', 36); F.legg(W(7, 'målebåndet'), F.slag(.5, 2500, 9000, 3), .03); bank(W(7, 'målebåndet') + .45, .7)
# 2: like deler
svisj(W(8, 'nytt') - .35, .5, .024); dump(W(8, 'nytt') + .35, 1.1); puls(S(8) + .9, W(9, 'kutter') - .2, 'F C', 38, 1, 24); mal(W(8, 'merker') - .1, .25, .02); mal(W(8, 'lik') - .35, .25, .02); [tone(W(8, 'lik') + i * .28 + .1, i, 40) for i in range(3)]
kutt(W(9, 'kutter'), 1.2); kutt(W(9, 'kutter') + .4, 1.2); [(svisj(W(9, 'alle') - .2 + i * .22, .3, .018), bank(W(9, 'alle') + .28 + i * .22, .6), tone(W(9, 'alle') + .28 + i * .22, i, 48)) for i in range(3)]; blinke(X(9) + .1, 34); n(X(9), 1.6, SLO, 'G3 C4 E4', 30); [bank(S(10) - .1 + i * .16, .4) for i in range(3)]
treff(S(10) + .05, 'C', 60); mel(S(10) + .1, B * .8, FI, GLAD, 50); puls(S(10) + .5, X(10), 'F G', 42, 1, 28); [tone(W(10, 'like') + i * .09, i + 1, 52) for i in range(3)]; blinke(W(10, 'like') + .2)
n(S(11), 4.6, SLO, 'F3 A3 C4', 28); mel(S(11) + .1, B * 1.2, HARPE, BY2, 38); [(tone(W(11, w), i, 58), blinke(W(11, w), 24)) for i, w in enumerate(('teller', 'like', 'deler'))]
# 3: skiltet
plopp(W(12, 'skiltet') - .4, 300, .03); bank(W(12, 'skiltet') - .1, .7); trinn(S(12) - .7, S(12) + .3); mal(W(12, 'maler') - .3, .6, .022); puls(S(12), X(12), 'C', 36, 1, 22)
puls(S(13), X(13) + .4, 'Am F C', 34, 1, 22); [tone(W(13, w), i, 48) for i, w in enumerate(('mange', 'like', 'deler'))]; mal(W(13, 'tre') - .1, .5, .024); treff(W(13, 'tre') + .3, 'C', 44)
puls(S(14), X(14) + .5, 'F G', 34, 1, 22); svisj(W(14, 'har') - .15, .4, .02); mal(W(14, 'én') - .05, .4, .024); tone(W(14, 'én') + .35, 3, 56); blinke(W(14, 'én') + .4)
puls(S(15), X(15), 'C F G', 38, 1, 24); mel(S(15) + .1, B, FELE, BY, 38); [plopp(W(15, 'kuttene') + i * .3, 300, .022) for i in range(2)]; svisj(W(15, 'spise') - .1, .4, .02); [F.legg(W(15, 'spise') + .1 + i * .15, F.slag(.08, 900, 5000, 40), .024) for i in range(3)]
[n(S(16) + i * .14, .2, PIZZ, x, 44) for i, x in enumerate('E4 Eb4 D4'.split())]; [tone(W(16, 'bitene') + i * .17, i, 48) for i in range(3)]; [plopp(W(16, 'to') + i * .3, 280, .022) for i in range(2)]; [tone(W(16, 'tre') + i * .2, i, 56) for i in range(3)]; n(S(16) + .6, 5, SLO, 'A3 C4 E4', 24)
puls(S(17), X(17) + .6, 'F C G C', 34, 1, 22); [(svisj(W(17, w) - .2, .3, .02), bank(W(17, w) + .05, .5), blinke(W(17, w) + .05, 26)) for w in ('nevner', 'teller')]
# 4: tre firedeler
trinn(W(18, 'fjerde') - .5, W(18, 'fjerde') + .8, .02); puls(S(18), S(19) + .2, 'Am G', 44, 1, 26); plopp(W(18, 'venn'), 640, .024)
svisj(W(19, 'nytt') - .4, .5, .022); dump(W(19, 'nytt') + .35); [(kutt(t), tone(t + .05, i, 46)) for i, t in enumerate((W(19, 'fire') - .1, W(19, 'like'), W(19, 'deler') + .05))]; puls(W(19, 'nytt') + .4, S(20), 'C F', 38, 1, 24)
svisj(S(20) - .7, .7, .018); [(svisj(t, .5, .02), bank(t + .55, .6), tone(t + .55, i, 52)) for i, t in enumerate((W(20, 'pakker'), W(20, 'av'), W(20, 'kurven') - .05))]; [plopp(W(20, 'hvor') + i * .2, 420 + 80 * i, .024) for i in range(2)]; tikk(X(20) + .3, S(21) - .2)
puls(S(21), X(21), 'C F G C', 42, 1, 28); mel(S(21) + .1, B, FI, BY, 42); mal(W(21, 'fire') - .1, .4, .02); mal(W(21, 'tre') - .05, .4, .02); treff(W(21, 'firedeler'), 'C', 62); mel(W(21, 'firedeler'), B * .7, FI, GLAD, 50); blinke(W(21, 'firedeler') + .1, 34)
n(S(22), 4, SLO, 'A3 C4 E4', 24); [plopp(W(22, w), 420, .026) for w in ('siste', 'biten', 'firedel')]; plopp(W(22, 'én') - .1, 760, .024)
puls(S(23), X(23), 'F G', 40, 1, 26); svisj(W(23, 'kurven') - .25, .5, .022); bank(W(23, 'kurven') + .3, .7); [tone(W(23, 'fire') + i * .17, i, 54) for i in range(4)]
[tone(W(24, 'fire') + i * .13, i, 44) for i in range(4)]; treff(W(24, 'hele'), 'F', 58); svisj(W(24, 'hele') - .4, .4, .022); treff(W(24, 'én'), 'C', 64); blinke(W(24, 'én'), 36); mel(W(24, 'én'), B * .8, FI, GLAD, 48); n(W(24, 'én'), 2.2, SLO, 'G3 C4 E4', 36)
# 5: tallinja
n(S(25), 3.4, TREM, 'F3 A3 C4', 26); svisj(W(25, 'bit') - .3, 1.2, .03); bank(W(25, 'bit') + .7, .9); n(W(25, 'tall'), 2.4, KOR, 'G3 C4 E4', 34); blinke(W(25, 'tall'))
puls(S(26), X(26), 'C G', 34, 1, 22); (dump(W(26, 'null') + .1, .7), n(W(26, 'null') + .1, .9, KLOKKE, 'C5', 40)); (dump(W(26, 'én') + .2, .7), n(W(26, 'én') + .2, .9, KLOKKE, 'C6', 40))
puls(S(27), X(27), 'F C', 34, 1, 22); [(bank(W(27, w), .5), n(W(27, w), .7, KLOKKE, x, 36)) for w, x in (('fire', 'E5'), ('like', 'G5'), ('lange', 'A5'))]; [plopp(W(27, 'steg') - .3 + i * .16, 380 + 70 * i, .018) for i in range(4)]
[(svisj(W(28, w) - .1, .35, .018), bank(W(28, w) + .28, .8), tone(W(28, w) + .28, i + 1, 60)) for i, w in enumerate(('ett', 'to', 'tre'))]; treff(W(28, 'bor'), 'C', 58); mel(W(28, 'bor'), B * .8, FI, GLAD, 50); blinke(W(28, 'bor') + .05, 34); puls(W(28, 'her'), X(28) + .5, 'C F', 42, 1, 28)
n(S(29), 2.8, SLO, 'F3 C4 A4', 28); [(plopp(W(29, w), 420 + 90 * i, .026), n(W(29, w), .8, KLOKKE, x, 36)) for i, (w, x) in enumerate((('null', 'E5'), ('én', 'G5'), ('plass', 'C6'), ('tall', 'E6')))]
puls(S(30), X(30) + .4, 'Am F C G', 36, 1, 22); svisj(S(30) - .1, .5, .024); mel(S(30) + .2, B, HARPE, BY2, 34); plopp(W(30, 'batteriet') - .1, 520, .024); [tone(W(30, 'tre') + i * .3, i, 50) for i in range(3)]; blinke(W(30, 'tre', 1) - .05)
# 6: din tur
svisj(X(30) + .4, .8, .024); dump(W(31, 'din')); dump(W(31, 'tur') + .1); n(S(31), 1.2, BAS, 'G2', 40); puls(S(32), X(32), 'Dm G', 34, 1, 20); [(kutt(W(32, w) - .05), tone(W(32, w), i, 46)) for w, i in (('tredel', 0), ('firedel', 2))]; tikk(X(32) + .3, S(33) - .3)
puls(S(33), X(33), 'C G', 42, 1, 26); mel(S(33), B, FELE, GLAD, 42); svisj(W(33, 'firedelen') - .45, .45, .024); treff(W(33, 'firedelen'), 'G', 50)
[n(S(34) - .3 + i * .14, .2, PIZZ, x, 40) for i, x in enumerate('E4 Eb4 D4'.split())]; svisj(W(34, 'legg') - .1, .6, .02); bank(W(34, 'legg') + .5, .6); svisj(W(34, 'siden') - .2, .5, .018); [plopp(W(34, 'siden') + .1 + i * .2, 500, .016) for i in range(3)]; n(W(34, 'siden'), 2.6, TREM, 'B3 D4 G4', 26)
treff(W(35, 'størst'), 'C', 62); blinke(W(35, 'størst'), 34); puls(W(35, 'størst'), X(35), 'F C', 42, 1, 28); mel(W(35, 'størst') + .1, B * .8, FI, BY, 46)
[(kutt(t, .8), [n(t + i * d_, .2, PIZZ, x, 46) for i, x in enumerate(y.split())]) for t, d_, y in ((W(36, 'flere') + .1, .06, 'C5 E5'), (W(36, 'gir') - .1, .05, 'C5 E5 G5 B5'), (W(36, 'mindre'), .035, 'C5 D5 E5 G5 A5 C6 D6 E6'))]
puls(S(37), X(37), 'Am Dm G', 34, 1, 22); dump(W(37, 'disken')); [kutt(W(37, 'åtte') - .15 + (i - 4) * .05, .4) for i in range(1, 8)]; [tone(W(37, 'to') - .1 + i * .18, i + 1, 54) for i in range(2)]
n(S(38), 1.2, TREM, 'E4 A4', 26); svisj(W(38, 'åttedeler'), .5, .02); bank(W(38, 'like') - .1, .7); [plopp(W(38, 'akkurat') + i * .15, 560, .018) for i in range(2)]; treff(W(38, 'firedel'), 'C', 62); mel(W(38, 'firedel'), B * .8, FI, GLAD, 50); blinke(W(38, 'firedel') + .1, 36); puls(W(38, 'er'), X(38) + .4, 'F G C', 40, 1, 26)
plopp(S(39) - .05, 300, .028); n(S(39), 3.0, SLO, 'F3 A3 C4', 28); mel(S(39) + .1, B * 1.2, HARPE, BY2, 36); svisj(W(39, 'hvordan') + .1, .6, .026); bank(W(39, 'hvordan') + .75, .7); n(X(39) - .4, 3.4, SLO, 'G3 D4 G4', 32); mel(X(39) - .2, B * 1.1, HARPE, 'G4:.5 A4:.5 C5:1 E5:.5 D5:.5 G5:3', 42)
mus = F.orkester(sys.argv[2]); st, env = F.stemme(sys.argv[1], R); u = np.interp(F.t, [0, .3, SL - 1.2, SL], [0, 1, 1, 0])[:, None]; F.fx *= u
F.miks(mus * u, st, env, sys.argv[3], [(f'scene {i + 1}', S(a), S(b) if b < len(R) else SL) for i, (a, b) in enumerate(((0, 8), (8, 12), (12, 18), (18, 25), (25, 31), (31, 40)))])
