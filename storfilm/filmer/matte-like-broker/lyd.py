"""Musikk og effekter til Like store brøker. Pizzicato og harpe i tre fjerdedeler, 126 slag i minuttet. Alle tider kommer fra ordene, så lyden følger bildet.
Antall toner følger tallene. Når en brøk får et nytt navn, spilles den samme tonen med flere slag: like mye, delt opp."""
import json, sys; from pathlib import Path
H = Path(__file__).resolve().parent; sys.path.insert(0, str(H.parent.parent / 'motor')); from lyd import *
d = json.load(open(H / 'data/tidslinje.json')); O = json.load(open(H / 'data/ord.json')); R, SL = d['replikker'], d['slutt']; F = Film(SL, 17); n, mel = F.n, F.mel; B = 60 / 126
S = lambda i: R[i]['start']; X = lambda i: R[i]['slutt']; W = lambda i, w, k=0: S(i) + [o[1] for o in O[i] if o[0] == w][k]
BY = 'E4:1 G4:.5 C5:1.5 B4:1 A4:.5 G4:1.5 A4:1 C5:.5 G4:3'; BY2 = 'C5:1 A4:.5 F4:1.5 G4:1 E4:.5 C4:3'; GLAD = 'G4:.5 C5:.5 D5:.5 E5:1 G5:.5 C5:1.5'; TRAPP = 'C4 D4 E4 G4 A4 C5 D5 E5 G5 A5 C6 D6'.split()
A = {'C': ('G3 C4 E4', 'C2'), 'F': ('A3 C4 F4', 'F2'), 'G': ('B3 D4 G4', 'G2'), 'Am': ('A3 C4 E4', 'A1'), 'Dm': ('A3 D4 F4', 'D2'), 'Em': ('B3 E4 G4', 'E2')}
def puls(t, til, aks, v=38, tromme=1, flate=0):
    aks = aks.split(); k = 0
    while t < til - .1:
        ak = A[aks[(k // 6) % len(aks)]]; q = k % 6
        if q in (0,): n(t, B * .6, PIZZ, ak[1], v + (6 if q == 0 else 0))
        if q in (2, 4): n(t, B * .4, PIZZ, ak[0].split()[q % 3], v - 4)
        if q in (3, 5): n(t, B * .5, HARPE, ak[0].split()[q % 2 + 1], v - 8)
        if flate and q == 0: n(t, B * 3.2, SLO, ak[0], flate); n(t, B * 3, BAS, ak[1], flate)
        if tromme:
            if q in (0,): F.dunk(t, .03, 90, 48, .3)
            if q in (2, 4): F.legg(t, F.slag(.08, 1200, 6000, 40), .008)
        t += B / 2; k += 1
def plopp(t, h=480, g=.02, p=0): q = np.arange(int(.13 * SR)) / SR; F.legg(t, np.sin(2 * np.pi * np.cumsum(h * (1 + 5 * q)) / SR) * np.exp(-q * 24), g, p)
def svisj(t, d_=.5, g=.02, p=0): x = F.slag(d_, 400, 4200, .1); F.legg(t, x * np.sin(np.pi * np.linspace(0, 1, len(x))) ** 2, g, p)
def bank(t, g=1.0): F.legg(t, F.slag(.14, 160, 2200, 30), .055 * g); F.dunk(t, .10 * g, 110, 55, .6)
def dump(t, g=1.0): svisj(t - .4, .42, .02 * g); bank(t, g); F.legg(t, F.slag(.2, 300, 1800, 18), .02 * g)
def kutt(t, g=1.0): F.legg(t - .12, F.slag(.16, 3500, 11000, 12), .018 * g); F.legg(t, F.slag(.1, 700, 5200, 34), .045 * g); bank(t + .02, .55 * g)
def treff(t, ak, v=50): n(t, .6, SLO, A[ak][0], v); n(t, .6, HORN, A[ak][0], v - 12); n(t, .6, BAS, A[ak][1], v)
def blinke(t, v=30): [n(t + i * .05, 1.0, KLOKKE, x, v) for i, x in enumerate('G5 C6 E6'.split())]
def tone(t, i, v=52): n(t, .5, PIZZ, TRAPP[i], v); n(t, .9, KLOKKE, [T(TRAPP[i])[0] + 12], v - 18); plopp(t, 380 + 90 * i, .016)
def samme(t, k, v=50): # et halvt sekund, delt i k slag
    for i in range(k): n(t + .5 * i / k, .5 / k + .15, PIZZ, 'C5', v); n(t + .5 * i / k, .7, KLOKKE, 'C6', v - 24)
def ned(t, v=40): [n(t + i * .24, .3, CEL, x, v) for i, x in enumerate('G3 F#3 F3 E3'.split())]
def mal(t, d_=.45, g=.016): F.legg(t, F.slag(d_, 1800, 7000, 1.2) * np.sin(np.pi * np.linspace(0, 1, int(d_ * SR))), g, -.4)
def trinn(a, b, g=.010):
    while a < b: F.legg(a, F.slag(.06, 300, 2600, 45), g); a += .2
def tikk(t, til, g=.014):
    k = 0
    while t < til: F.legg(t, F.slag(.03, 2000, 7000, 120), g * (1 if k % 2 else .6)); n(t, .1, KLOKKE, 'E5' if k % 2 else 'C5', 20); t += .5; k += 1
def mange(t, k, st, v=44): [tone(t + i * st, i, v) for i in range(k)]
def lapp(t): plopp(t, 700, .024); plopp(t + .04, 900, .018)
def snu(t): svisj(t - .2, .4, .02, -.4); bank(t + .1, .35)
F.sus(300, 1800, .0035, (0, 0), (1, 1), (SL - 1, 1), (SL, 0), bob=.4)
# 1: to halve brød
n(.2, 4.0, SLO, 'C3 G3 E4', 28); mel(.3, B, HARPE, BY, 40); snu(W(0, 'åpnet') - .1); blinke(W(0, 'åpnet') + .1, 26); dump(W(0, 'brødbod') - .1, 1.1); treff(W(0, 'brødbod') - .1, 'C', 46)
dump(W(1, 'like') - .1, 1.1); trinn(W(1, 'to') - .9, W(1, 'to') + .5); puls(S(1), X(1), 'F C', 38, 1, 24); blinke(W(1, 'store'), 24)
puls(S(2), X(3), 'C G Am F', 40, 1, 26); mel(S(2), B, FELE, GLAD, 40); kutt(W(2, 'halv') - .1, 1.2); tone(W(2, 'halv') + .3, 0, 56); kutt(W(3, 'får'), 1.2); [tone(W(3, 'firedeler') - .1 + i * .15, 2 + i, 52) for i in range(2)]
n(S(4), 3.4, TREM, 'A3 D4', 24); ned(W(4, 'sur')); plopp(W(4, 'ene') + .1, 420, .026); [plopp(W(4, 'to') + .1 + i * .18, 520, .026) for i in range(2)]
puls(S(5), X(5), 'Am', 34, 0, 0); plopp(W(5, 'mye'), 330, .03); trinn(W(6, 'gjert') - .9, W(6, 'gjert') + .4, .018); puls(S(6), X(6), 'Dm G', 34, 1, 22); svisj(W(6, 'legger') - .1, .5, .024); bank(W(6, 'siden') + .1, 1.0)
treff(W(7, 'akkurat'), 'C', 60); mel(W(7, 'akkurat'), B * .8, FI, GLAD, 48); [plopp(W(7, 'like') - .3 + i * .3, 460, .02) for i in range(2)]; n(W(7, 'hvordan'), 2.0, SLO, 'F3 A3 C4', 26)
puls(S(8), X(8), 'C F G C', 34, 1, 22); snu(S(8) - .5); samme(W(8, 'halv') - .1, 1); samme(W(8, 'firedeler') - .1, 2); blinke(W(8, 'like', 1), 32); svisj(X(8) + .1, .5, .02)
# 2: hvorfor
dump(W(9, 'hva') + .1); n(S(9), 2.0, TREM, 'B3 D4 G4', 26); puls(S(10), X(11), 'C F G Am F', 38, 1, 24); kutt(W(10, 'to') - .05, 1.2); snu(W(10, 'ene') - .2); tone(W(10, 'halv') - .1, 0, 56)
kutt(W(11, 'begge') + .1, 1.3); mange(W(11, 'fire') - .1, 4, .13, 46); snu(W(11, 'to', 1) - .3); [tone(W(11, 'to', 1) - .1 + i * .16, i, 56) for i in range(2)]
treff(S(12) + .05, 'F', 56); mel(S(12) + .1, B * .8, FI, GLAD, 46); mange(W(12, 'dobbelt'), 4, .12, 46); bank(W(12, 'brød') - .1, .8); puls(S(13), X(13), 'F C G C', 36, 1, 24); snu(S(13) - .1); lapp(W(13, 'dobbelt')); mange(W(13, 'dobbelt'), 4, .14, 46); [tone(W(13, 'dobbelt', 1) + i * .16, i, 56) for i in range(2)]
puls(S(14), X(15), 'Am Dm G', 40, 1, 26); dump(W(14, 'skjer')); snu(W(14, 'hver') - .2); lapp(W(14, 'tre') - .1); kutt(W(15, 'seks') - .1, 1.2); mange(W(15, 'seks') + .1, 6, .09, 44); [tone(W(15, 'tre') - .1 + i * .15, i, 56) for i in range(3)]
puls(S(16), X(16), 'F G', 40, 1, 26); samme(W(16, 'tre'), 3); svisj(W(16, 'fortsatt') - .4, .4, .022); treff(W(16, 'halvt') - .1, 'C', 62); mel(W(16, 'halvt'), B * .8, FI, GLAD, 50); blinke(W(16, 'halvt'), 34)
# 3: kunden
trinn(S(17) - .2, S(17) + 1.2, .016); puls(S(17), X(17), 'Am F', 36, 1, 22); mel(S(17) + .2, B, HARPE, BY2, 36); snu(W(17, 'to') - .2); [tone(W(17, 'tredeler') + .1 + i * .2, i, 48) for i in range(2)]
puls(S(18), X(18), 'Dm G', 34, 1, 22); dump(W(18, 'brødet') - .1); mange(W(18, 'tolv') - .2, 12, .05, 34); snu(W(18, 'hvor') - .3); tikk(X(18) + .3, S(19) - .3)
puls(S(19), X(19), 'C G', 42, 1, 26); mel(S(19), B, FELE, GLAD, 42); [tone(W(19, 'tolvdeler') - .1 + i * .15, i, 54) for i in range(2)]
n(S(20), 3.2, TREM, 'A3 D4', 24); ned(W(20, 'mindre') - .2); plopp(W(20, 'skiver'), 300, .028); [n(S(21) + i * .14, .2, PIZZ, x, 44) for i, x in enumerate('E4 Eb4 D4'.split())]; svisj(W(21, 'bare'), .4, .02)
puls(S(22), X(22), 'F C', 34, 1, 22); [bank(W(22, 'tredel') + i * .2, .5) for i in range(3)]; mange(W(22, 'fire') - .05, 4, .13, 50); puls(S(23), X(23), 'F G', 38, 1, 24); lapp(W(23, 'fire') - .1); plopp(W(23, 'både'), 600, .02); plopp(W(23, 'nede'), 480, .02)
puls(S(24), X(24), 'Am G', 38, 1, 24); mal(W(24, 'åtte') - .1, .4, .02); mange(W(24, 'åtte') - .2, 8, .05, 42); mal(W(24, 'tolv') - .1, .3, .018); mange(W(24, 'tolv') - .3, 12, .05, 32)
treff(S(25) + .05, 'C', 62); mel(S(25) + .1, B * .8, FI, GLAD, 50); mange(W(25, 'åtte'), 8, .07, 46); blinke(W(25, 'åtte', 1), 34); puls(W(25, 'da'), X(25) + .4, 'F G C', 42, 1, 28)
# 4: regelen
n(S(26), 6.4, SLO, 'F3 A3 C4', 26); puls(S(26) + .8, X(26), 'F G Am F C', 32, 1, 0); mel(S(26) + .2, B * 1.1, HARPE, BY, 36); lapp(W(26, 'samme') - .1); blinke(W(26, 'like'), 30); (svisj(W(27, 'utvide') - .3, .35, .02), bank(W(27, 'utvide') - .05, .7), blinke(W(27, 'utvide'), 30))
puls(S(28), X(28), 'G', 38, 1, 24); snu(W(28, 'andre') - .2); [n(W(28, 'andre') + i * .06, .3, PIZZ, x, 36) for i, x in enumerate('C6 A5 G5 E5 D5 C5 A4 G4'.split())]
puls(S(29), X(29), 'F C', 36, 1, 22); svisj(W(29, 'samler'), .6, .022); [bank(W(29, 'bunker') + .2 + i * .06, .7) for i in range(3)]; puls(S(30), X(30), 'Am F G Am F C', 36, 1, 24); lapp(S(30) - .3)
mal(W(30, 'to') - .1, .3, .02); [tone(W(30, 'to') - .1 + i * .16, i, 54) for i in range(2)]; mal(W(30, 'tre') - .1, .3, .02); [tone(W(30, 'tre') - .1 + i * .16, i, 54) for i in range(3)]; treff(W(30, 'tredeler') - .1, 'C', 56); blinke(W(30, 'tredeler'), 32)
n(S(31), 4.8, SLO, 'F3 C4 A4', 28); mel(S(31) + .2, B * 1.1, HARPE, BY2, 36); svisj(W(31, 'forkorte') - .3, .35, .02); bank(W(31, 'forkorte') - .05, .7); mange(W(31, 'mindre'), 3, .12, 40); blinke(W(31, 'stor') - .1, 30)
# 5: halvveis i serien
svisj(S(32) - .3, .7, .026); puls(S(32), X(32), 'Am F C G', 38, 1, 24); mel(S(32) + .2, B, FELE, BY, 36); mange(W(32, 'seks') - .2, 6, .27, 48); snu(W(32, 'seks') - .3)
puls(S(33), X(33), 'F G C', 42, 1, 28); lapp(W(33, 'begge') - .1); mal(W(33, 'halvveis') - .1, .4, .02); treff(W(33, 'halvveis') - .1, 'C', 62); mel(W(33, 'halvveis'), B * .8, FI, GLAD, 50); blinke(W(33, 'halvveis'), 34)
# 6: din tur
dump(W(34, 'din') - .1); dump(W(34, 'tur') + .1); n(S(34), 1.2, BAS, 'G2', 40); puls(S(35), X(35), 'Dm G', 34, 1, 20); snu(W(35, 'åttedeler') - .3); kutt(W(35, 'åttedeler') - .1); mange(W(35, 'åttedeler'), 8, .05, 34); kutt(W(35, 'firedeler') - .2); [tone(W(35, 'firedeler') + .05 + i * .14, i, 50) for i in range(3)]; tikk(X(35) + .4, S(36) - .4)
puls(S(36), X(36), 'C G C G', 40, 1, 26); mel(S(36), B, FELE, BY, 40); mange(W(36, 'sju', 1) - .1, 7, .06, 52); treff(W(36, 'sju', 1), 'G', 50)
n(S(37), 4.6, TREM, 'A3 D4', 24); snu(W(37, 'til') - .2); lapp(W(37, 'fire') - .1); svisj(W(37, 'men') - .2, .45, .02); plopp(W(37, 'for') - .1, 260, .032); ned(W(37, 'for'))
snu(S(38) + .1); treff(W(38, 'gange') - .05, 'C', 60); blinke(W(38, 'gange'), 32); puls(W(38, 'hver'), X(38), 'F G', 38, 1, 24); lapp(W(38, 'to') - .1); kutt(W(38, 'to') - .2, 1.1); mange(W(38, 'to'), 6, .09, 44)
puls(S(39), X(39), 'Am F G C F C', 38, 1, 26); mal(W(39, 'seks') - .1, .4, .02); mange(W(39, 'seks') - .1, 6, .09, 50); mal(W(39, 'åtte') - .1, .4, .02); treff(W(39, 'åttedeler') - .1, 'C', 60); mel(W(39, 'åttedeler'), B * .8, FI, GLAD, 48)
puls(S(40), X(40), 'F G', 42, 1, 28); samme(W(40, 'like') - .1, 3, 46); samme(W(40, 'mange') - .1, 6, 46); samme(W(40, 'navn') - .1, 9, 46)
n(S(41), 4.0, SLO, 'F3 A3 C4', 28); mel(S(41) + .2, B * 1.1, HARPE, BY2, 38); svisj(W(41, 'samme') - .1, .4, .02); dump(W(41, 'bare') + .1, .8); snu(W(41, 'bare') - .3); mange(W(41, 'tallene') + .1, 9, .05, 36); n(X(41) - .3, 4.2, SLO, 'G3 C4 E4', 34); mel(X(41) + .1, B * 1.1, HARPE, 'G4:.5 C5:.5 D5:.5 E5:1 G5:.5 C6:3', 42); blinke(X(41) + 1.0, 28)
mus = F.orkester(sys.argv[2]); st, env = F.stemme(sys.argv[1], R); u = np.interp(F.t, [0, .3, SL - 1.2, SL], [0, 1, 1, 0])[:, None]; F.fx *= u
F.miks(mus * u, st, env, sys.argv[3], [(f'scene {i + 1}', S(a), S(b) if b < len(R) else SL) for i, (a, b) in enumerate(((0, 9), (9, 17), (17, 26), (26, 32), (32, 34), (34, 42)))])
