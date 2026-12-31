"""Musikk og effekter til Romerrikets fall. Harpe, fløyte, pizzicato, fagott, horn og håndtromme, 108 slag i minuttet, i d-dorisk (gammelt og litt lurt).
Steinene er det viktigste instrumentet: hver gang bildet snur, faller eller bygges, rasler det i småstein. Temaet på fløyte er gutten med kronen, og kommer igjen i dur til slutt. Nyskrevet."""
import json, sys, numpy as np; from pathlib import Path
H = Path(__file__).resolve().parent; sys.path.insert(0, str(H.parent.parent / 'motor')); import lyd as L; from lyd import *
d = json.load(open(H / 'data/tidslinje.json')); W = json.load(open(H / 'data/ord.json')); R, SL = d['replikker'], d['slutt']; F = Film(SL, 41); n, mel, r = F.n, F.mel, F.r; B = 60 / 108
FLO, FAG, TUB, MAR, TRP, TR = 'floyte fagott tuba marimba trompet tromme'.split()
for k, (p, v, q) in {FLO: (73, .62, -.2), FAG: (70, .7, .2), TUB: (58, .7, 0), MAR: (12, .75, .3), TRP: (59, .42, .25), TR: (0, .55, 0)}.items(): PROG[k], NIV[k], PAN[k] = p, v, q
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
    myk = filt(sum(sp[k] for k in (CEL, BAS, SLO, FI, KOR, HORN, TREM, FELE, FLO, FAG, TRP)), 28, 7000, 1); pi = filt(sum(sp[k] for k in (PI, HARPE, PIZZ, KLOKKE, MAR)), 50, 7000, 1); bunn = filt(sp[TUB], 30, 2400, 1) + filt(sp[TR], 30, 9000, 1)
    return myk * .62 + pi * .85 + bunn * .8 + romklang(myk, 2.6) * .32 + romklang(pi, 2.2, 4200) * .3
AK = {'d': ('A3 D4 F4', 'D2', 'A2'), 'G': ('G3 B3 D4', 'G2', 'D2'), 'C': ('G3 C4 E4', 'C2', 'G2'), 'a': ('A3 C4 E4', 'A2', 'E2'), 'F': ('A3 C4 F4', 'F2', 'C2'), 'D': ('A3 D4 F#4', 'D2', 'A2'), 'A': ('A3 C#4 E4', 'A2', 'E2')}
TEMA = 'D5:.75 E5:.25 F5:.5 E5:.5 D5:.5 A4:1 B4:.5 C5:.5 B4:.5 A4:.5 G4:.5 A4:1.5 -:.5'; SVAR = 'A4:.5 B4:.5 C5:1 B4:.5 A4:.5 G4:1 E4:.5 G4:.5 F4:.5 E4:.5 D4:1.5 -:.5'; DUR = 'D5:.75 E5:.25 F#5:.5 E5:.5 D5:.5 A4:1 B4:.5 D5:.5 E5:.5 F#5:.5 A5:.5 F#5:2'
def gang(t, til, aks, k=1., tr=1):
    """Vandrende harpe og pizzicato over håndtromme"""
    aks = aks.split(); q = 0; v = lambda z: z * (.7 + .3 * k)
    while t < til - .1:
        a, b1, b2 = AK[aks[(q // 8) % len(aks)]]; h = q % 8; tn = a.split()
        if h in (0, 4): n(t, B * .8, PIZZ, b1 if h == 0 else b2, v(58)); tr and n(t, B * .4, TUB, b1 if h == 0 else b2, v(38))
        n(t, B * .7, HARPE, tn[[0, 1, 2, 1, 0, 2, 1, 2][h]], v(46 if h % 2 == 0 else 34))
        if h in (3, 6): n(t, B * .3, MAR, tn[2], v(30))
        if tr: n(t, .1, TR, [64 if h in (0, 3, 6) else 63], v(46 if h in (0, 3, 6) else 24)); tr > 1 and h % 2 and n(t, .1, TR, [54], v(30))
        t += B / 2; q += 1
def pad(t, d_, tn, v=26, ins=SLO): n(t, d_, ins, tn, v)
def svisj(t, d_=.6, g=.02, lo=300, hi=3400, p=0): x = F.slag(d_, lo, hi, .1); F.legg(t, x * np.sin(np.pi * np.linspace(0, 1, len(x))) ** 2, g, p)
def plopp(t, h=460, g=.026, p=0): q = np.arange(int(.13 * SR)) / SR; F.legg(t, np.sin(2 * np.pi * np.cumsum(h * (1 + 5 * q)) / SR) * np.exp(-q * 24), g, p)
def bank(t, g=1.): F.legg(t, F.slag(.14, 160, 2200, 30), .055 * g); F.dunk(t, .10 * g, 110, 55, .6)
def klikk(t, g=.03, p=0): F.legg(t, F.slag(.03, 1500, 7000, 90), g, p)
def stein(t, d_=1., m=40, g=.02, form=0):
    """Raslende småstein. form -1: flest først (noe faller), 1: flest til slutt, 0: jevnt"""
    for _ in range(m): u = r.uniform(0, 1); u = u ** (2.2 if form < 0 else .45 if form > 0 else 1); h = r.uniform(1400, 5200); q = np.arange(int(.05 * SR)) / SR; F.legg(t + u * d_, np.sin(2 * np.pi * h * q) * np.exp(-q * r.uniform(90, 190)), g * r.uniform(.3, 1), r.uniform(-.8, .8))
def ras(t, d_=1.4, g=1.): stein(t, d_, int(80 * g), .024, -1); F.legg(t, F.slag(d_, 60, 900, 3.2), .05 * g); F.dunk(t + .15, .12 * g, 70, 34, .9)
def bygg(t, d_=1.6): stein(t, d_, int(46 * d_), .019, 1); [n(t + i * d_ / 8, .3, HARPE, [62 + [0, 2, 3, 5, 7, 9, 10, 12][i]], 40) for i in range(8)]
def penn(a, b): [svisj(t, .16, .016, 1800, 7000, .3) for t in np.arange(a, b, .21)]
def jubel(a, b, g=.014):
    for _ in range(int((b - a) * 8)): t = r.uniform(a, b - .2); f = r.uniform(130, 330); q = np.arange(int(r.uniform(.15, .4) * SR)) / SR; x = np.sign(np.sin(2 * np.pi * np.cumsum(f * (1 + .25 * np.sin(q * 14))) / SR)); F.legg(t, filt(x * np.sin(np.pi * q / q[-1]), 300, 1500), g * r.uniform(.4, 1), r.uniform(-.7, .7))
def marsj(a, b, g=1.): [F.legg(t, F.slag(.09, 120, 1400, 38), .04 * g, r.uniform(-.4, .4)) for t in np.arange(a, b, .2)]
# bølgene mellom stedene
SKIFT = [O(1, 'men') - .15, S(2) - .55, S(3) - 1.2, S(8) - .9, S(12) - 1.2, S(13) - .55, S(15) - .8, S(16) - 1, S(17) - .45, S(19) - .9, S(20) - .9, S(21) - .5, S(22) - .7, S(25) - 1, S(27) - .5, S(28) - .6]
[(stein(t, 1.2, 50, .02), svisj(t, 1.2, .02, 500, 4200)) for t in SKIFT]
# 0-2 kronen, morgenen og boka
pad(.2, 6, 'D3 A3 D4', 30); n(.2, .6, TUB, 'D2', 54); marsj(.4, 2.1, .8); bank(O(0, '476') - .3); mel(O(0, 'gir') - .2, B * 1.15, FLO, TEMA, 50); n(O(0, 'kronen') - .3, 2.2, HORN, 'D3 A3', 44); plopp(O(0, 'kronen') + .2, 700, .03); jubel(O(0, 'kronen') + .4, O(0, 'kronen') + 2, .012); bank(O(0, 'vestromerriket') - .2, 1); n(O(0, 'vestromerriket') - .2, 1, TRP, 'D4 F4 A4', 46)
gang(S(1), O(1, 'falt') - .4, 'd G', .8); ras(O(1, 'falt') - .2, 1.6, 1.3); n(O(1, 'falt') - .15, 1.2, TREM, 'D3 G#3', 40); m = O(1, 'morgen') - .3; gang(m, S(2) - .4, 'C G F C', 1, 2); mel(m, B, FLO, 'G4:.5 C5:.5 E5:1 D5:.5 C5:.5 A4:1 G4:.5 C5:.5 D5:.5 E5:.5 C5:1.5', 50)
n(S(2) - .1, 1.8, TREM, 'A3 C#4 G4', 36); bank(S(2), .8); K = O(2, 'krangler') - .1; gang(K, E(2) + .4, 'd a', 1, 2); jubel(K, O(2, 'lest'), .018); [svisj(K + i * .6, .5, .02, 300, 2000, (-1) ** i * .5) for i in range(int((E(2) + .3 - K) / .6))]; s = E(2) + .5; bank(s, 1.4); n(s, .3, TRP, 'E4 Bb4', 52); svisj(s, 1.3, .03, 600, 5000); plopp(s + 1.45, 380, .035); bank(s + 1.45, .7); n(s + 1.5, .4, FAG, 'D3', 52)
# 3-7 kartet
bygg(O(3, 'romerriket') - .5, 2.6); gang(S(3), S(4) - .3, 'd C F G', 1, 1); mel(S(3) + .4, B, HORN, 'D4:1 F4:1 G4:.5 A4:1.5 G4:.5 F4:.5 D4:2', 46); plopp(O(3, 'roma') - .2, 600, .03); bank(O(3, 'middelhavet') - .3, .6)
pad(S(4) - .2, 3.2, 'D3 F3 A3', 32); n(O(4, 'døde') - .1, 2.2, CEL, 'D2 A2', 44); [plopp(O(4, 'sønnene') - .2 + i * .35, 420 + 120 * i, .03, (-.5, .5)[i]) for i in (0, 1)]; ras(O(4, 'del') - .4, 1, .9); gang(O(4, 'del'), S(5) - .2, 'd G', .9, 1); bank(O(4, 'vest') - .3, .7); bank(O(4, 'øst') - .3, .7)
gang(S(5), S(6) - .5, 'a d', .85, 1); mel(S(5), B, FAG, 'A2:.5 C3:.5 D3:.5 E3:.5 F3:1 E3:1 D3:.5 C3:.5 A2:2', 50); [klikk(O(5, 'penger') - .5 + i * .06, .03, r.uniform(-.6, .1)) for i in range(22)]; [plopp(O(5, 'hæren') - .3 + i * .13, 300 + 30 * i, .024) for i in range(6)]; [klikk(t, .034, r.uniform(-.5, .5)) for t in np.arange(O(5, 'hæren'), O(5, 'annet'), .12)]; ras(O(5, 'annet') - .5, 1.6, .8)
n(S(6), 3.4, TREM, 'D3 A3', 36); bank(O(6, '439') - .2, 1); gang(O(6, 'vandalene') - .3, S(7) - .5, 'd a', 1, 2); mel(O(6, 'vandalene') - .3, B, FAG, 'D3:.5 D3:.5 F3:.5 D3:.5 G#3:1 G3:.5 F3:.5 D3:1.5', 56); F.sus(300, 1500, .012, (0, 0), (S(6), 0), (S(6) + 1, 1), (S(7), .6), (S(7) + 1, 0), (SL, 0), bob=.5); ras(O(6, 'nordafrika') + .1, 1.8, 1.1); svisj(O(6, 'kornet') - .1, 1, .032); n(O(6, 'kornet') - .1, .5, FAG, 'A2', 50); svisj(O(6, 'skattepengene') - .1, 1, .03); [klikk(O(6, 'skattepengene') + i * .05, .03, .4) for i in range(14)]
pad(S(7), 7.6, 'D3 F3 A3', 28); n(S(7) + .2, 6.5, CEL, 'D2', 40); bt = O(7, 'bit') - .3; [ras(bt + x, 1.6, 1) for x in (-.2, .7, 1.8)]; mel(O(7, 'mistet'), B * 1.3, FLO, 'A4:1 G4:.5 F4:.5 E4:1 D4:2.5', 42)
# 8-11 salen
n(S(8), 2, PIZZ, 'D3', 48); [n(S(8) + i * B, .4, PIZZ, x, 44) for i, x in enumerate('D3 A2 D3 A2 D3 A2'.split())]; bank(O(8, 'tom') - .3, .9); stein(O(8, 'tom') - .1, .5, 12, .016); n(O(8, 'tom') + .1, .6, FAG, 'G#2', 46); marsj(O(8, 'germanske') - .3, O(8, 'germanske') + 1.1); jubel(O(8, 'betaling') - .4, S(9) - .1, .018); gang(S(9) - .3, S(10) - .2, 'd G C d', 1.1, 2); mel(S(9) - .2, B, HORN, 'D3:.5 F3:.5 G3:.5 A3:1 G3:.5 A3:1 C4:.5 A3:2', 54); bank(O(9, 'odovaker') - .3, 1); jubel(O(9, 'odovaker'), O(9, 'jord') - .4, .02); [plopp(O(9, 'jord') - .5 + i * .16, 260 + 40 * i, .034, .4) for i in range(3)]
mel(S(10) - .1, B * 1.1, FLO, TEMA, 50); pad(S(10) - .1, 7.4, 'D3 A3', 28); bank(O(10, 'romulus') - .3, .7); [n(O(10, 'gå') + i * .3, .2, PIZZ, x, 44) for i, x in enumerate('D4 C4 A3 G3 F3 D3 C3 D3'.split())]; plopp(O(10, 'gå') - .1, 520); bank(O(10, 'lovene') - .2, 1); bank(O(10, 'kirken') - .2, 1); n(O(10, 'kirken') - .1, 2, KLOKKE, 'D5 A5', 36)
gang(S(11), O(11, 'konge') - .8, 'd a', .8, 1); svisj(O(11, 'satte') - .4, 1.4, .026); bank(O(11, 'konge') - 1.1, 1.3); kk = O(11, 'konge') - .1; n(kk, 1.6, TRP, 'D4 F#4 A4', 54); n(kk, 1.6, HORN, 'D3 A3', 50); bank(kk, 1.3); stein(kk, .9, 30, .02, -1); jubel(kk, kk + 1.5, .012); gang(kk + .4, S(12) - 1.1, 'D G', 1, 2)
# 12-15 krukkene
[(F.legg(S(12) - .8 + i * 1.05, F.slag(.2, 300, 2600, 14), .05), stein(S(12) - .8 + i * 1.05, .5, 10, .014)) for i in range(4)]; gang(S(12) - .8, O(12, 'ja') - .3, 'G', .8); j = O(12, 'ja'); bank(j - .1, 1.2); n(j - .1, .6, TRP, 'G4 B4 D5', 50); gang(j + .2, O(12, 'krukker') - .8, 'G C a d', .9, 1); mel(j + .3, B, FAG, 'G2:.5 B2:.5 D3:.5 B2:.5 E3:1 D3:.5 B2:.5 C3:1 A2:1', 50); kt = O(12, 'keisere') + .15; svisj(kt, .8, .034, 500, 4000); bank(kt + 1.0, 1.2); [plopp(O(12, 'krukker') - .8 + i * .09, 420 + 50 * i, .028, -.7 + i * .2) for i in range(8)]; n(O(12, 'krukker') - .1, .9, KLOKKE, 'G5 D6', 44)
gang(S(13) - .2, O(13, 'forsvant') - .4, 'C G F G', 1, 1); mel(S(13), B, FLO, 'E5:.5 G5:.5 E5:.5 D5:.5 C5:1 D5:.5 E5:.5 G4:1 A4:.5 B4:.5 C5:1 D5:1 B4:.5 G4:1.5', 46); F.sus(120, 420, .012, (0, 0), (S(13) - .2, 0), (S(13) + .4, 1), (O(13, 'forsvant') - .3, 1), (O(13, 'forsvant') + .4, 0), (SL, 0), bob=7); [plopp(O(13, 'krukker') - 1.1 + i * .12, 480 + 40 * i, .024, .5) for i in range(6)]; [(bank(O(13, 'forsvant') + .4 + i * .16, .5), stein(O(13, 'forsvant') + .4 + i * .16, .35, 12, .024, -1)) for i in range(6)]; ras(O(13, 'forsvant') - .2, .8, .8); n(O(13, 'forsvant') - .1, 1.6, TREM, 'D3 G#3', 38)
[klikk(O(14, 'nesten') + i * .28, .05, -.2) for i in range(7)]; pad(S(14), 3.2, 'A2 E3 C4', 30); mel(S(14), B, FAG, 'A2:1 C3:.5 B2:.5 A2:1 E2:1.5', 48); T_ = O(14, 'tenk') - .2; gang(T_, O(14, 'mobil') - .4, 'F G', 1, 2); [plopp(T_ + .4 + i * .14, 900 + 180 * (i % 3), .02, .3) for i in range(5)]; n(O(14, 'ingen'), 1.2, TREM, 'A3 C#4', 32); mb = O(14, 'mobil') - .4; ras(mb, 1.2, 1); n(mb, .4, TRP, 'E4 Bb4', 50); F.legg(mb, F.slag(.5, 2500, 9000, 9), .03)
ras(S(15) + .25, 1.8, 1.4); pad(S(15), 8, 'D3 F3 A3', 30); n(S(15), 7.4, CEL, 'D2 A2', 38); [bank(t, .8) for t in (S(15) + 1.4, O(15, 'maten') + .3)]; stein(O(15, 'maten') + .2, .7, 26, .022, -1); mel(O(15, 'folk') - .1, B * 1.2, FLO, 'F4:1 E4:.5 D4:.5 C4:1 A3:1.5', 44); n(O(15, 'er') - .1, 2.6, TREM, 'A3 E4', 32); [n(O(15, 'fall') + i * .5, .4, PIZZ, x, 46) for i, x in enumerate('A3 G3 E3 C#3'.split())]
# 16-19 noe nytt
gang(S(16) - .4, S(17) - .3, 'G C G D', 1, 1); mel(S(16) - .3, B, FELE, 'D4:.5 G4:.5 B4:1 A4:.5 G4:.5 E4:1 D4:.5 G4:.5 A4:1 B4:2', 44); bank(O(16, 'slutt'), 1); f = O(16, 'forandret') - .4; svisj(f, .9, .036, 400, 4000); bank(f + .85, 1.6); n(f + .9, 1.4, TRP, 'G4 B4 D5', 52); n(f + .9, 1, KLOKKE, 'G5 B5', 40)
gang(S(17) - .2, S(18) - .2, 'd G C a', 1, 2); mel(S(17), B, HORN, TEMA.replace('5', '4').replace('A4', 'A3').replace('B4', 'B3').replace('G4', 'G3'), 46); penn(O(17, 'latin') - 1, O(17, 'lover') + .6); [bank(O(17, w) - .15, 1) for w in ('latin', 'titler', 'lover')]
[svisj(O(18, 'ødelegge') - .3 + i * .45, .4, .028, 200, 1800) for i in range(2)]; bank(O(18, 'ødelegge') + .3, 1); n(O(18, 'ødelegge') - .1, 1, TREM, 'D3 G#3', 40); v2 = O(18, 'være') - .3; svisj(v2, .7, .028); [bank(v2 + .45 + i * .07, .7) for i in range(3)]; rm = O(18, 'romerriket', 1) - .1; n(rm, 1.8, TRP, 'D4 F#4 A4 D5', 56); n(rm, 1.8, HORN, 'D3 A3 D4', 54); stein(rm, 1, 40, .02, -1); [plopp(rm + 1.3 + i * .5, 330 - 40 * i, .034, (-.6, .6)[i]) for i in (0, 1)]; [n(rm + 1.9 + i * B / 2, .25, PIZZ, x, 48) for i, x in enumerate('D3 F#3 A3 F#3 D3'.split())]
bygg(S(19) - .3, 5.0); gang(S(19) - .2, S(20) - .6, 'D G D A', 1.1, 2); mel(S(19) - .1, B, FLO, DUR, 50); [F.legg(S(19) + i * .55, F.slag(.06, 900, 4200, 50), .045, -.5) for i in range(10)]; n(E(19) - .4, 2.2, KLOKKE, 'D5 F#5 A5', 46)
# 20-24 målestokken
gang(S(20) - .1, S(21) - .2, 'd a', 1, 1); jubel(S(20) - .2, O(20, 'kommer') - .3, .02); [n(O(20, 'måler') - .5 + i * .06, .15, MAR, [62 + 2 * i], 42) for i in range(9)]; bank(O(20, 'måler') + .1, .6)
F.sus(500, 3200, .007, (0, 0), (S(21) - .4, 0), (S(21) + .6, 1), (E(21) - .5, .8), (E(21) + .5, 0), (SL, 0)); pad(S(21) - .2, 4.6, 'D4 A4', 26); [n(S(21) + i * B, .5, KLOKKE, x, 28) for i, x in enumerate('A5 D6 F5 A5 E6 D6 A5'.split())]; F.legg(S(21), F.slag(1.4, 90, 700, 1.4), .04); stein(O(21, 'bly') - .2, .7, 26, .02, -1); bank(O(21, 'bly') - .1, 1); gang(O(21, 'gruvene'), O(21, 'stupte') - .4, 'd C', .9, 1); st = O(21, 'stupte') - .2; [n(st + i * .09, .2, MAR, [84 - 2 * i], 44) for i in range(12)]; bank(st + 1.0, 1.2); n(st + .9, .8, TUB, 'D2', 54); gang(O(21, 'tre'), S(22) - .6, 'd a', .9, 1); bank(O(21, '476') - .2, .9)
[plopp(S(22) - .2 + i * .07, 340 + 18 * (i % 9), .018, r.uniform(-.6, .6)) for i in range(20)]; gang(S(22) - .2, O(22, 'verste') - .4, 'F C G C', 1.1, 2); mel(S(22), B, FLO, 'C5:.5 F5:.5 E5:.5 D5:.5 C5:1 G4:1 B4:.5 D5:.5 G5:1 E5:1', 46); bank(O(22, 'halvannen') - .2, 1); F.sus(600, 3000, .008, (0, 0), (S(22) - .5, 0), (S(22) + .5, 1), (O(23, 'ødelagt'), 1), (O(23, 'slutt'), .2), (E(23), 0), (SL, 0), bob=1.2); vv = O(22, 'verste') - .3; n(vv, 5, TREM, 'D3 A3', 38); n(vv, 5, CEL, 'D2', 44); F.dunk(vv + .3, .2, 55, 28, 2.6)
marsj(O(23, 'krig') - .4, O(23, 'slutt') + .5, 1.2); n(O(23, 'krig') - .2, 1, HORN, 'D3 G#3', 54); [n(O(23, 'krig') + i * B / 2, .1, TR, [41 if i % 4 else 36], 54) for i in range(12)]; ras(O(23, 'ødelagt') - .3, 2.2, 1.6); [ras(O(23, 'ødelagt') + .5 + i * .45, 1, .7) for i in range(5)]; pp = O(23, '50') - .2; bank(pp, .8); F.sus(250, 1200, .008, (0, 0), (pp, 0), (pp + 1, 1), (S(24) - .4, .8), (S(24) + .6, 0), (SL, 0), bob=.3); mel(pp + .7, B * 1.4, FLO, 'A4:1 F4:.5 E4:.5 D4:2', 40)
def geit(t, g=.022): q = np.arange(int(.55 * SR)) / SR; x = np.sign(np.sin(2 * np.pi * np.cumsum(430 * (1 - .15 * q) * (1 + .07 * np.sin(q * 62))) / SR)); F.legg(t, filt(x * np.sin(np.pi * q / .55) ** .5, 500, 2600), g, .3)
geit(E(23) + .9)
pad(S(24) - .5, 7.6, 'D3 A3 F#4', 28); [n(S(24) + i * B, .8, HARPE, x, 40) for i, x in enumerate('D4 A4 D5 F#5 E5 D5 A4 F#4 D4 A4 D5 F#5'.split())]; n(O(24, 'latin') - .3, 2.4, KLOKKE, 'D5 A5 D6', 36); [(plopp(O(24, w) - .25, h, .03, p), n(O(24, w) - .2, .9, KLOKKE, x, 44)) for w, h, x, p in (('italiensk', 420, 'F#5', -.5), ('spansk', 500, 'A5', 0), ('fransk', 600, 'D6', .5))]
# 25-26 øst
bygg(S(25) - .1, 1.7); gang(S(25), S(26) - .2, 'D G D A', 1.1, 2); mel(S(25) + .2, B, HORN, 'D4:1 A3:.5 D4:.5 F#4:1 E4:.5 D4:.5 A3:1 B3:.5 D4:.5 E4:2', 50); fa = O(25, 'falt') - .3; F.dunk(fa, .16, 60, 30, 1); stein(fa, .7, 24, .02, -1); jubel(fa + .6, fa + 2, .014); lv = O(25, 'levde') - .2; [klikk(lv + i * .075, .035, -.4) for i in range(30)]; bank(lv + 2.3, 1.2); n(lv + 2.3, 1.2, TRP, 'D4 F#4 A4', 50)
gang(S(26), S(27) - .5, 'G D A D', 1, 1); mel(S(26), B, FLO, DUR, 44); bank(O(26, 'konstantinopel') - .3, .8); svisj(O(26, 'istanbul') - .5, .7, .03); bank(O(26, 'istanbul') + .1, .9); jubel(O(26, 'romere') - .4, S(27) - .4, .022); n(O(26, 'romere') - .2, 1.4, TRP, 'D4 F#4 A4 D5', 52)
# 27-29 streken og steinene
gang(S(27) - .1, O(27, 'strek') - .9, 'd a d G', .8, 1); [F.legg(t, F.slag(.05, 200, 1500, 55), .02, r.uniform(-.7, .7)) for t in np.arange(S(27), O(27, 'strek') - .2, .17)]; mel(O(27, 'historikere') - .8, B, FAG, 'D3:.5 F3:.5 E3:.5 D3:.5 A2:1 C3:.5 D3:1.5', 50); sk = O(27, 'strek') - .7; svisj(sk, .9, .045, 900, 6000); bank(sk + .85, 1.8); n(sk + .8, .8, TRP, 'E4 Bb4', 50); n(sk + .8, .8, TUB, 'D2', 56); jubel(sk + .9, sk + 2.2, .016); [bank(O(27, w) - .2, .9) for w in ('oldtiden', 'middelalderen')]; gang(sk + 1.8, S(28) - .5, 'd G', .8, 1)
gang(S(28), S(29) - .6, 'G A D', .9, 1); [(plopp(t, h, .036, p), n(t, .9, KLOKKE, x, 46)) for t, h, x, p in ((O(28, 'hva') - .2, 420, 'D5', -.6), (O(28, 'hvor') - .2, 520, 'F#5', 0), (O(28, 'når', 1) - .2, 640, 'A5', .6))]
s = S(29) - .1; bygg(s, 1.1); mel(s, B * 1.1, FLO, 'D5:.75 E5:.25 F5:.5 E5:.5 D5:.5 A4:1', 48); kn = O(29, 'knust') - .35; ras(kn, 1.6, 1.7); n(kn, 1.6, TREM, 'D3 G#3', 40); ny = O(29, 'eller') + .1; stein(ny, 2.6, 130, .02, 1); pad(ny, 3, 'A3 D4 F#4', 30); [n(ny + i * .16, .5, HARPE, [50 + [0, 4, 7, 12, 16, 19, 24, 28][i % 8] + 0], 46) for i in range(16)]; mel(ny + .4, B, FLO, DUR, 54); sl = ny + 2.7; n(sl, 2.6, HORN, 'D3 A3 D4', 48); n(sl, 2.6, SLO, 'D3 A3 D4 F#4', 36); n(sl, 2, KLOKKE, 'D5 A5', 44); n(sl, 1.4, TUB, 'D2', 54); bank(sl, .9)
if __name__ == '__main__':
    mus = orkester(sys.argv[2]); st_, env = F.stemme(sys.argv[1], R); u = np.interp(F.t, [0, .2, SL - .7, SL], [0, 1, 1, 0])[:, None]; F.fx *= u * float(os.environ.get('FXK', 1.3))
    F.miks(mus * u, st_, env, sys.argv[3], [('kronen', 0, S(2)), ('boka', S(2), S(3)), ('kartet', S(3), S(8)), ('salen', S(8), S(12)), ('krukkene', S(12), S(16)), ('nytt', S(16), S(20)), ('måle', S(20), S(25)), ('øst', S(25), S(27)), ('slutt', S(27), SL)])
