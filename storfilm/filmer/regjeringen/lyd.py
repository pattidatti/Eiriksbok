"""Musikk og effekter til Regjeringen. Lett og skøyeraktig: pizzicato, klarinett, fagott, tuba, piano og visper, 112 slag i minuttet, F-dur og d-moll.
Sofaen har sitt eget tema på fagott. Når noen drar i spaken, stiger en tremolo. Når luka åpner seg, stopper alt, og så lander de i putene.
På Svalbard er trommene og temaet borte: bare cello, klaver og vind. Nyskrevet."""
import json, sys, numpy as np; from pathlib import Path
H = Path(__file__).resolve().parent; sys.path.insert(0, str(H.parent.parent / 'motor')); import lyd as L; from lyd import *
d = json.load(open(H / 'data/tidslinje.json')); W = json.load(open(H / 'data/ord.json')); R, SL = d['replikker'], d['slutt']; F = Film(SL, 63); n, mel, r = F.n, F.mel, F.r; B = 60 / 112
KLA, FAG, TUB, MAR, TRP, CEM, TR = 'klarinett fagott tuba marimba trompet cembalo tromme'.split()
for k, (p, v, q) in {KLA: (71, .6, -.25), FAG: (70, .72, .2), TUB: (58, .7, 0), MAR: (12, .8, .3), TRP: (59, .42, .25), CEM: (6, .38, -.3), TR: (0, .55, 0)}.items(): PROG[k], NIV[k], PAN[k] = p, v, q
S = lambda i: R[i]['start']; E = lambda i: R[i]['slutt']
def O(i, w, k=0): return S(i) + [s for o, s in W[i] if o == w][k]
_spill = F.spill
def spill(ins, sf2):
    if ins != TR: return _spill(ins, sf2)
    ut = np.zeros((F.N, 2)); s = tsf.Synth(samplerate=SR, gain=0); s.program_select(0, s.sfload(str(sf2)), 128, 0); p = 0
    for t, paa, x, v in sorted([(max(0, t), 1, x, int(min(127, v * 1.15))) for t, d_, i, x, v in F.noter if i == TR] + [(t + .1, 0, x, 0) for t, d_, i, x, v in F.noter if i == TR]):
        q = min(F.N, max(p, int(t * SR)))
        if q > p: ut[p:q] = np.frombuffer(bytes(s.generate(q - p)), np.float32).reshape(-1, 2)
        p = q; s.noteon(0, x, v) if paa else s.noteoff(0, x)
    if p < F.N: ut[p:] = np.frombuffer(bytes(s.generate(F.N - p)), np.float32).reshape(-1, 2)
    return ut * NIV[TR]
def orkester(sf2):
    with ThreadPoolExecutor(4) as ex: sp = dict(zip(PROG, ex.map(lambda i: spill(i, sf2), PROG)))
    myk = filt(sum(sp[k] for k in (CEL, BAS, SLO, FI, KOR, HORN, TREM, FELE, KLA, FAG, TRP)), 28, 7000, 1); pi = filt(sum(sp[k] for k in (PI, HARPE, PIZZ, KLOKKE, MAR, CEM)), 50, 7000, 1); bunn = filt(sp[TUB], 30, 2400, 1) + filt(sp[TR], 30, 9000, 1)
    return myk * .62 + pi * .85 + bunn * .8 + romklang(myk, 2.4) * .32 + romklang(pi, 2.0, 4200) * .28
AK = {'F': ('A3 C4 F4', 'F2', 'C2'), 'd': ('A3 D4 F4', 'D2', 'A2'), 'B': ('Bb3 D4 F4', 'Bb2', 'F2'), 'C': ('G3 Bb3 E4', 'C2', 'G2'), 'g': ('G3 Bb3 D4', 'G2', 'D2'), 'A': ('G3 A3 C#4', 'A2', 'E2')}
SOFA = 'F3:.5 A3:.5 C4:.5 A3:.5 D4:1 C4:.5 A3:.5 Bb3:.5 G3:.5 E3:.5 G3:.5 F3:1.5 -:.5'; SVAR = 'C5:.5 -:.25 C5:.25 D5:.5 C5:.5 A4:1 F4:.5 A4:.5 G4:.5 Bb4:.5 A4:.5 G4:.5 F4:1.5 -:.5'
def omp(t, til, aks, k=1., tr=1, ins=PIZZ):
    """Um-pa: tuba på slaget, pizzicato imellom, visper"""
    aks = aks.split(); q = 0
    while t < til - .1:
        a, b1, b2 = AK[aks[(q // 8) % len(aks)]]; h = q % 8; v = lambda z: z * (.7 + .3 * k)
        if h in (0, 4): n(t, B * .45, TUB, b1 if h == 0 else b2, v(54))
        if h in (2, 6): n(t, B * .3, ins, a, v(46)); n(t, B * .3, MAR, a.split()[-1], v(30))
        if tr:
            n(t, .1, TR, [42], v(30 if h % 2 else 22)) if tr > 1 or h % 2 == 0 else None
            if h in (2, 6): n(t, .1, TR, [37 if tr < 2 else 38], v(38))
            if h in (0, 4) and tr > 1: n(t, .1, TR, [36], v(48))
        t += B / 2; q += 1
def pad(t, d_, tn, v=26, ins=SLO): n(t, d_, ins, tn, v)
def svisj(t, d_=.6, g=.02, lo=300, hi=3400, p=0): x = F.slag(d_, lo, hi, .1); F.legg(t, x * np.sin(np.pi * np.linspace(0, 1, len(x))) ** 2, g, p)
def plopp(t, h=460, g=.026, p=0): q = np.arange(int(.13 * SR)) / SR; F.legg(t, np.sin(2 * np.pi * np.cumsum(h * (1 + 5 * q)) / SR) * np.exp(-q * 24), g, p)
def bank(t, g=1.): F.legg(t, F.slag(.14, 160, 2200, 30), .055 * g); F.dunk(t, .10 * g, 110, 55, .6)
def papir(t, g=.022, p=0): F.legg(t, F.slag(.22, 1800, 9000, 16), g, p)
def klikk(t, g=.03, p=0): F.legg(t, F.slag(.03, 1500, 7000, 90), g, p)
def knirk(t, d_=.6, g=.02, f=210, p=.4): q = np.arange(int(d_ * SR)) / SR; ph = np.cumsum(f * (1 + .5 * q / d_ + .06 * np.sin(q * 60))) / SR; x = (np.mod(ph, 1) - .5) * (np.sin(2 * np.pi * 23 * q) > -.3); F.legg(t, filt(x * np.sin(np.pi * q / d_), 200, 2600), g, p)
def boing(t, g=.03, f=180, p=0): q = np.arange(int(.7 * SR)) / SR; F.legg(t, np.sin(2 * np.pi * np.cumsum(f * (1 + .35 * np.sin(q * 46) * np.exp(-q * 4))) / SR) * np.exp(-q * 6), g, p)
def fall(t, d_=.5, g=.035): q = np.arange(int(d_ * SR)) / SR; F.legg(t, np.sin(2 * np.pi * np.cumsum(1300 * np.exp(-q * 3.4)) / SR) * np.minimum(1, q * 60) * np.linspace(1, .5, len(q)), g)
def pute(t, g=1.): F.legg(t, F.slag(.5, 90, 900, 9), .11 * g); F.dunk(t, .16 * g, 80, 36, .9); boing(t + .05, .02 * g, 150)
def luke(t, k=1.):
    """Dra i spaken, luka smeller opp, fall, puter"""
    knirk(t - .65, .55, .03 * k); n(t - .75, .7, TREM, 'A3 C#4 G4', 40); bank(t, 2.6 * k); n(t, .25, TRP, 'E4 Bb4', 50); n(t, .3, TUB, 'C2', 66); fall(t + .06, .46, .03 * k); [pute(t + .5 + i * .06, .8 * k) for i in range(3)]; papir(t + .55, .03)
def heis(t, d_=1.0): [klikk(t + i * .085, .018, .3) for i in range(int(d_ / .085))]; [n(t + i * d_ / 7, .18, PIZZ, [53 + [0, 2, 4, 5, 7, 9, 12][i]], 44) for i in range(7)]
def folk(a, b, g=.012):
    """Folk som krangler: murring uten ord"""
    for _ in range(int((b - a) * 7)): t = r.uniform(a, b - .2); f = r.uniform(110, 260); q = np.arange(int(r.uniform(.1, .26) * SR)) / SR; x = np.sign(np.sin(2 * np.pi * np.cumsum(f * (1 + .2 * np.sin(q * 18))) / SR)); F.legg(t, filt(x * np.sin(np.pi * q / q[-1]), 300, 1300), g * r.uniform(.4, 1), r.uniform(-.7, .7))
def tikk(a, b, st): [klikk(t, .02, -.3) for t in np.arange(a, b, st)]
KAMERA = [E(2) - .05, O(5, 'jo') + .3, E(7) + 1.3, E(9), E(12), E(18) + 1.4, E(20), E(22) + 1.6, E(27)]
[svisj(t + .3, 1.9, .014, 200, 1800) for t in KAMERA]
v = lambda *p: [(0, 0), *p, (SL, 0)]
# 0-2 Stortinget på TV
F.sus(1800, 7000, .0035, (0, 0), (S(1) + 1, 0), (S(1) + 1.8, 1), (E(2), 1), (E(2) + 1.5, 0), (SL, 0)); n(.3, 1.4, SLO, 'F3 C4 A4', 30); n(.3, .4, TUB, 'F2', 54); mel(.5, B, KLA, 'C5:.5 A4:.5 C5:.5 D5:.5 C5:1', 40); [klikk(O(0, '1963') + .5 + i * .22, .05, (-1) ** i * .6) for i in range(2)]; n(O(0, '1963') + .5, 1.6, TREM, 'E4 Bb4', 30)
[plopp(O(0, 'solbriller') - .4 + i * .1, 420 + 40 * i, .02) for i in range(11)]; n(O(0, 'inne') + .05, .3, TRP, 'F4 A4 C5', 48); omp(O(0, 'inne') + .3, S(1) + .2, 'F'); omp(S(1), O(1, 'må') - .2, 'F B C d', .8); mel(S(1) + .3, B, FAG, SOFA, 48); n(O(1, 'må') - .1, 1.8, TREM, 'A3 C#4 G4', 34); klikk(O(1, 'gå'), .04)
folk(S(2) - .1, S(2) + 2.4, .016); tikk(S(2), S(2) + 2.6, .11); omp(S(2), O(2, 'to') - .5, 'd g', .8); z = O(2, 'to') - .1; bank(z, .8); n(z, 2.4, KOR, 'F4 A4', 34); mel(z + .1, B, KLOKKE, 'C5:1 F5:1 A5:1', 40); [n(O(2, 'hvordan') + i * .32, .3, PIZZ, x, 46) for i, x in enumerate('A4 G4 E4 C#4'.split())]
# 3-5 sofaen
[(svisj(S(3) - .25 + i * .16, .25, .012), pute(S(3) + .07 + i * .16, .3), plopp(S(3) + .07 + i * .16, 300 + 40 * i, .024)) for i in range(7)]; omp(S(3) - .1, O(3, 'sjefen') - .1, 'F B', 1, 2); mel(S(3), B, FAG, SOFA, 56); n(O(3, 'statsministeren') - .1, .9, TRP, 'F4 A4 C5', 50); bank(O(3, 'statsministeren') - .1, .7); omp(O(3, 'statsministeren') + .3, S(5) - .1, 'F d B C', .9, 1); bank(O(4, 'statsråder') - .1, .6)
[(plopp(O(4, w) - .1, h, .034), n(O(4, w) - .1, .5, KLOKKE, x, 48)) for w, h, x in (('skole', 420, 'F5'), ('helse', 520, 'A5'), ('penger', 640, 'C6'))]; folk(O(5, 'ikke') - .1, O(5, 'jo') - .1, .02); n(O(5, 'ikke') - .1, .3, TRP, 'E4 Bb4', 44); omp(O(5, 'jo') + .1, S(6) - .2, 'C', .8)
# 6-7 festen
omp(S(6) - .1, S(7) - .2, 'F B C F', .8, 1, CEM); svisj(O(6, 'bestemmer') - .1, .4); [bank(O(6, 'fest') - .15 + i * .35, .8) for i in range(2)]; papir(O(6, 'fest'), .03); [n(O(6, 'hvor') + .3 + i * .12, .3, KLOKKE, [84 + i], 36) for i in range(6)]; bank(O(6, 'stortinget') - .05, 1); n(O(6, 'stortinget'), .8, HORN, 'F3 C4 F4', 48)
omp(S(7), O(7, 'musikk') - .3, 'd', .8); m = O(7, 'musikk') - .25; omp(m, O(7, 'skje') - .15, 'F B C F', 1.1, 2); mel(m, B, KLA, SVAR, 54); [plopp(O(7, 'pynter') - .4 + i * .09, 500 + 30 * i, .018, .3) for i in range(16)]; [svisj(O(7, 'rydder') - .2 + i * .4, .32, .022, 1500, 7000, .5) for i in range(3)]; bank(O(7, 'regjeringen') - .05, 1); n(O(7, 'regjeringen'), .8, HORN, 'F3 C4 F4', 48)
D_ = O(7, 'skje') - .1; omp(D_, S(8) - .5, 'F B C F', 1.35, 2); mel(D_, B, TRP, SVAR + ' ' + SVAR, 60); mel(D_, B, FAG, SOFA + ' ' + SOFA, 60); [n(D_ + i * B / 2, .1, TR, [39 if i % 4 == 2 else 42], 52) for i in range(int((S(8) - .6 - D_) / (B / 2)))]; papir(D_, .04)
# 8-9 Slottet: stiv marsj, så krangel
mel(S(8) - .1, B, TRP, 'F4:.75 F4:.25 A4:.5 C5:1.5 A4:.5 F4:.5 G4:1.5 -:.5', 46); [n(S(8) + i * B, .5, CEM, 'F3 A3 C4 F4' if i % 4 < 2 else 'G3 Bb3 C4 E4', 40) for i in range(9)]; pad(S(8), 4.8, 'F2 C3', 28, BAS); papir(O(8, 'skriver') - .2, .03); [klikk(O(8, 'skriver') + i * .08, .02) for i in range(13)]; n(O(8, 'kongen', 1) - .4, 1.7, KOR, 'F4 A4 C5', 40); n(O(8, 'kongen', 1) - .4, 1.6, HORN, 'F3 C4', 44)
bank(S(9), 1.2); n(S(9), .3, TRP, 'E4 Bb4', 50); bank(O(9, 'avgjort') - .05, 1.8); k = O(9, 'kranglingen') - .5; [papir(k + i * .2, .035) for i in range(4)]; svisj(k, 1.2, .025); folk(k + .5, O(9, 'uten') - .1, .026); [bank(k + .8 + i * .45, .8) for i in range(3)]; omp(k + .3, O(9, 'uten') - .1, 'd A', 1, 2); mel(O(9, 'uten'), B, KLA, 'A4:.5 G4:.5 F4:.5 E4:.5 D4:1', 46); omp(O(9, 'ham') + .2, S(10) - .2, 'F', .7)
# 10-12 valget
omp(S(10) - .1, O(10, 'ingen') - .2, 'F B', .8); mel(S(10), B, FAG, SOFA, 48); papir(O(10, 'stemmeseddel') - .3, .035); kr = O(10, 'regjering') + .25; [svisj(kr + i * .2, .2, .035, 800, 5000) for i in range(2)]; n(kr + .4, .8, FAG, 'E3 Bb2', 52); fall(kr + .6, .5, .02); [papir(kr + 1.0 + i * .12, .018) for i in range(9)]
op = O(11, 'stortinget') - .3; n(op, 1.6, TREM, 'C4 F4 A4', 38); n(op, 2, SLO, 'F3 C4 F4 A4', 36); [plopp(op + i * .035, 260 + 14 * i, .012, r.uniform(-.6, .6)) for i in range(30)]; omp(op + .9, O(11, 'får') - .1, 'B C', .9, 1); fr = O(11, 'får') - .1; [n(fr + i / 85, .12, MAR, [60 + int(i / 85 * 24)], 34) for i in range(0, 85, 4)]; bank(fr + 1.05, 1.2); n(fr + 1.05, 1, TRP, 'F4 A4 C5 F5', 52); omp(fr + 1.2, S(12) - .1, 'F C', 1, 2); n(O(11, 'flertall') - .1, .8, HORN, 'F3 A3 C4', 48)
omp(S(12), O(12, 'nei') - .1, 'd', .8); ne = O(12, 'nei'); bank(ne, 1.6); n(ne, .3, TRP, 'E4 Bb4', 54); [n(ne + i * .05, .1, MAR, [80 - i], 40) for i in range(12)]; pute(O(12, 'færre') - .1, .6); omp(O(12, 'færre') - .1, S(13) - .4, 'F B C F', 1, 2); mel(O(12, 'færre') - .1, B, FAG, SOFA, 56); [svisj(O(12, 'vanlig') - .2 + i * .15, .4, .02) for i in range(2)]
# 13-15 luka og spaken
omp(S(13), O(13, 'oppå') - .2, 'd B', .7, 1); mel(S(13) + .1, B, FAG, SOFA, 48); n(O(13, 'luke') - .2, 1.6, TREM, 'E3 Bb3', 36); [klikk(O(13, 'luke') - .2 + i * .1, .03) for i in range(4)]; knirk(O(13, 'spak') - .3, .6, .026); n(O(13, 'spak'), .6, FAG, 'E2 Bb2', 54)
omp(S(14), O(14, 'drar') - .3, 'F B', .7, 1); knirk(O(14, 'drar') - .2, .7, .024); omp(O(14, 'den') - .1, O(14, 'nei') - 1.4, 'B C', .7, 1); [knirk(O(14, 'nei') - 1.3 + i * .4, .4, .02, 200 + 25 * i) for i in range(3)]; n(O(14, 'for') - .1, 2.2, TREM, 'A3 C#4 G4', 36)
[n(S(15) + i * B, .4, PIZZ, x, 42) for i, x in enumerate('D3 A2 D3 A2'.split())]; bank(O(15, 'mistillit') - .05, 1); n(O(15, 'mistillit'), 1.2, HORN, 'D3 A3', 46); [n(O(15, w), .3, TRP, x, 46) for w, x in (('vi', 'A4'), ('stoler', 'A4'), ('ikke', 'Bb4'), ('dere', 'G4'))]; folk(O(15, 'vi'), O(15, 'lenger') + .4, .016); n(O(15, 'flertallet') - .1, 1.6, TREM, 'C#4 E4 A4', 40); luke(O(15, 'gå') + .05, 1.1)
[plopp(O(15, 'gå') + 1.2 + i * .16, 380 - 25 * i, .02, -.4) for i in range(7)]; mel(O(15, 'gå') + 1.3, B * .9, FAG, 'F3:.5 E3:.5 D3:.5 C3:1', 50); heis(S(16) - .95)
# 16-18
plopp(S(16) - .05, 400); omp(S(16), O(16, 'under') - .7, 'F B C F', .85, 1); mel(S(16) + .2, B, FELE, SVAR, 44); n(O(16, 'gårdbruker') - .1, .6, FAG, 'C3 F3', 48); [papir(O(16, 'under') - .4 + i * .45, .035) for i in range(3)]; luke(O(16, 'under') + .1, .9); heis(S(17) - 1.0)
omp(S(17), O(17, 'stem') - .2, 'd g', .8, 1); mel(S(17), B, KLA, 'D4:.5 F4:.5 A4:1 G4:.5 F4:.5 E4:1', 44); st = O(17, 'stem') - .1; n(st, .3, TRP, 'D4 A4', 54); bank(st, 1); [n(O(17, w), .3, TUB, x, 58) for w, x in (('dette', 'D2'), ('ellers', 'A2'), ('av', 'D2'))]; n(st + .4, 1.6, TREM, 'D4 F4 A4', 36)
[n(S(18) + i * B, .3, PIZZ, x, 42) for i, x in enumerate('D3 A3 C#3 A3 D3 A3 C#3 A3'.split())]; bank(O(18, 'gjorde') + .15, 1); n(O(18, 'gjorde') + .15, .4, TRP, 'E4 Bb4', 50); luke(O(18, 'tapte') + .25, 1); mel(O(18, 'gå') + .5, B, FAG, 'F3:.5 E3:.5 D3:1', 44)
# 19-20 Svalbard: ingen trommer
F.sus(160, 900, .02, *v((E(18) + 1.2, 0), (S(19), 1), (E(20) - .5, 1), (E(20) + 1.6, 0)), bob=.4); pad(S(19) - 1, 5.6, 'D3 A3', 30, CEL); mel(S(19) - .4, B * 1.7, PI, 'A4:1 F4:1 E4:1 D4:2', 32); [n(O(19, '21') - 1.2 + i * .085, .5, KLOKKE, [77 + i % 5], 16) for i in range(21)]; x = O(19, 'eksplosjon'); F.dunk(x, .26, 52, 24, 3.4); F.legg(x, F.slag(2.2, 40, 420, 1.8), .09); n(x + 1.2, 5, KOR, 'D4 A4', 24); pad(x + 1.4, 5, 'D2 A2', 28, BAS)
mel(S(20) + .2, B * 1.7, PI, 'D4:1 F4:1 A4:1 G4:1.5 E4:1 F4:1.5', 32); pad(O(20, 'flere') - .3, 6.4, 'Bb2 F3 D4', 26); n(O(20, 'fortalt') - .3, 2.4, TREM, 'A3 C#4', 26); [papir(O(20, 'fortalt') - .2, .02, .6)]
# 21-23 de to
[n(S(21) + i * B, .3, PIZZ, x, 44) for i, x in enumerate('D3 A3 D3 A3 D3 A3'.split())]; mel(S(21), B, FAG, 'D3:1 F3:.5 E3:.5 D3:1 A2:1', 48); [([n(O(21, '74', j) - .2 + i * .1, .12, MAR, [(62 if j == 0 else 81) + (i if j == 0 else -i)], 38) for i in range(9)], bank(O(21, '74', j) + .65, 1.1)) for j in (0, 1)]; h = O(21, 'helt'); n(h - .05, .3, TRP, 'A4 E5', 44); n(h + .5, .4, TUB, 'A2', 56); tikk(h + .4, S(23) - 1.6, .5)
z = O(22, 'midten') - .1; n(z, 5.4, SLO, 'F3 A3 C4', 26); mel(z + .1, B, KLOKKE, 'C5:1 F5:1 A5:1 F5:1 C5:1 A4:1', 38); plopp(O(22, 'to') - .1, 520, .03); plopp(O(22, 'to') + .1, 600, .03); n(O(22, 'hva') - .1, 1.8, TREM, 'A3 C#4 G4', 30)
g = E(22) + .55
for i in (0, 1): t = g + i * .45; boing(t, .03, 220 + 60 * i); svisj(t + .5, 1.6, .022, 500, 4000, .3); q = np.arange(int(1.4 * SR)) / SR; F.legg(t + .5, np.sin(2 * np.pi * np.cumsum(900 * np.exp(-q * .9)) / SR) * np.sin(np.pi * q / 1.4), .014, .3); pute(t + 2.15, .5)
omp(g, S(23) - .5, 'd A', .9, 2); [n(S(23) + i * .09, .1, TR, [38], 26 + 2 * i) for i in range(20)]; n(S(23), 2, TREM, 'A3 C#4 G4', 42); luke(O(23, 'luka') + .1, 1.2); folk(O(23, 'luka') + .5, S(24) - .6, .016); mel(E(23) + .2, B, FAG, 'D3:.5 F3:.5 A3:.5 D4:1', 50); heis(S(24) - .85)
# 24-26
omp(S(24) + .1, O(24, 'men') - .1, 'B F', .9, 1); mel(S(24) + .2, B, TRP, 'F4:.5 Bb4:.5 D5:1 C5:.5 Bb4:.5 F4:1', 46); omp(O(24, 'men'), S(25) - .1, 'd g A', .8, 1); n(O(24, 'de') - .1, 1.6, TREM, 'E3 Bb3', 30); plopp(O(24, 'hører') - .3, 380, .024)
[papir(O(25, 'fire') - .5 + i * .3, .034, -.4) for i in range(4)]; [n(S(25) + i * B, .3, PIZZ, x, 44) for i, x in enumerate('D3 F3 A3 C#4'.split())]; luke(O(25, 'spaken') + .15, 1.1); heis(O(25, 'tilbake') - .95); folk(O(25, 'spaken') + .7, O(25, 'hvem') - .1, .014); gg = O(25, 'gerhardsen') - .05; n(gg, .9, TRP, 'F4 A4 C5 F5', 56); bank(gg, 1.2); omp(gg + .1, S(26) - .1, 'F C', 1.1, 2); mel(gg + .1, B, FAG, SOFA, 58)
[(bank(O(26, 'tre') + .15 + i * .3, .9), n(O(26, 'tre') + .15 + i * .3, .4, KLOKKE, x, 44)) for i, x in enumerate('F5 A5 C6'.split())]; omp(O(26, 'på'), O(26, 'uten') - .1, 'B C', .8, 1); pute(O(26, 'uten'), .4); [svisj(O(26, 'eneste') + i * .24, .22, .034, 800, 5000) for i in range(2)]; omp(O(26, 'nytt') + .3, S(27) - .1, 'F', .8, 1)
# 27-28 slutten
pad(S(27), 4.6, 'Bb2 F3 D4', 28); mel(S(27) + .1, B * 1.2, KLA, 'F4:1 G4:.5 A4:1 G4:.5 F4:1', 42); [n(O(27, 'to') - .2 + i * .09, .25, MAR, [65 + 2 * i], 40) for i in range(8)]; pad(O(27, 'eller'), 3.6, 'A2 F3 C4', 28); [n(O(27, 'store') - .5 + i * .2, .4, TUB, x, 54) for i, x in enumerate('C2 F2'.split())]; [plopp(O(27, 'lytte') + i * .22, 700 + 60 * i, .018, .4) for i in range(5)]; n(O(27, 'små'), .8, KLOKKE, 'C6', 40)
# større hendelser i bildet
[svisj(O(3, 'fra') - .15 + i * .62, .5, .02) for i in range(2)]; papir(O(6, 'fest') + .8, .03); papir(O(6, 'hvor') + .7, .03); [svisj(O(15, 'mistillit') - .2, .35, .03, 200, 2400)]; [klikk(O(13, 'sitter') - .5 + i * .09, .018) for i in range(12)]; pute(O(13, 'sitter') + .5, .5); [knirk(O(13, 'luke') - .05 + i * .22, .2, .024, 260) for i in range(4)]; [plopp(O(14, 'for') - .1 + i * .13, 300 + 20 * i, .026, .4) for i in range(5)]; pute(O(14, 'drar') + .3, .35)
def hone(t, g=.02):
    for j, f in enumerate((620, 700, 980)): q = np.arange(int((.09 if j < 2 else .26) * SR)) / SR; x = np.sign(np.sin(2 * np.pi * np.cumsum(f * (1 + .5 * np.sin(np.pi * q / q[-1]))) / SR)); F.legg(t + j * .15, filt(x * np.sin(np.pi * q / q[-1]), 500, 3200), g, -.2)
hone(O(16, 'gårdbruker') + .5); hone(O(16, 'under') + .15, .026); [papir(O(26, 'tre') + i * .3, .03) for i in range(3)]; [plopp(O(28, 'sofaen') - .1 + i * .1, 500 + 90 * i, .024) for i in range(3)]
omp(S(28) - .8, O(28, 'hvem') - .2, 'F d B C', .8, 1); mel(S(28) - .5, B, FAG, SOFA, 50); [boing(O(28, 'sofaen') + i * .42, .018, 160 + 20 * i) for i in range(2)]; z = O(28, 'hvem') - .1; omp(z, SL - 2.4, 'F B C F', 1.2, 2); mel(z, B, TRP, SVAR + ' ' + SVAR, 56); mel(z, B, FAG, SOFA + ' ' + SOFA, 56); n(z, 4, SLO, 'F3 C4 F4 A4', 34); n(z + 4, 3.2, SLO, 'Bb3 D4 F4', 34); knirk(O(28, 'spaken'), .5, .026); q = SL - 2.3; n(q, .4, TRP, 'C5 F5', 56); n(q, 1.8, SLO, 'F3 A3 C4 F4', 38); n(q, 1.4, TUB, 'F2', 60); n(q, .1, TR, [36, 49], 50); plopp(SL - 1.4, 420, .03); n(SL - 1.4, .3, PIZZ, 'F3', 50)
if __name__ == '__main__':
    mus = orkester(sys.argv[2]); st_, env = F.stemme(sys.argv[1], R); u = np.interp(F.t, [0, .2, SL - .5, SL], [0, 1, 1, 0])[:, None]; F.fx *= u * float(os.environ.get('FXK', 1.3))
    F.miks(mus * u, st_, env, sys.argv[3], [('TV', 0, E(2)), ('sofaen', S(3), E(5)), ('festen', S(6), S(8)), ('Slottet', S(8), S(10)), ('valget', S(10), S(13)), ('luka', S(13), E(18)), ('Svalbard', S(19), S(21)), ('de to', S(21), S(24)), ('igjen', S(24), S(27)), ('slutt', S(27), SL)])
