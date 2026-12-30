"""Musikk og effekter til Svalbard. 104 slag i minuttet, D-dur og h-moll, i fire.
OY er melodien til øyene. Først er den alene på harpe, for ingen eier den. Hvert land spiller den på sitt instrument, og når alle krever det samme stedet, spiller de oppå hverandre.
De tre løftene er tre bank og en tone som stiger. I krigen er melodien borte. Til slutt spiller alle den sammen, for da er den delt. Nyskrevet."""
import json, sys, numpy as np; from pathlib import Path
H = Path(__file__).resolve().parent; sys.path.insert(0, str(H.parent.parent / 'motor')); from lyd import *
d = json.load(open(H / 'data/tidslinje.json')); W = json.load(open(H / 'data/ord.json')); R, SL = d['replikker'], d['slutt']; F = Film(SL, 31); n, mel, r = F.n, F.mel, F.r; B = 60 / 104
S = [x['start'] for x in R]; E = [x['slutt'] for x in R]
def O(i, w, k=0): return S[i] + [s for o, s in W[i] if o == w][k]
AK = {'D': ('A3 D4 F#4 A4', 'D2 A2'), 'G': ('B3 D4 G4 B4', 'G2 D2'), 'A': ('A3 C#4 E4 A4', 'A2 E2'), 'h': ('B3 D4 F#4 B4', 'B2 F#2'), 'e': ('B3 E4 G4 B4', 'E2 B2'), 'f': ('A3 C#4 F#4 A4', 'F#2 C#3')}
OY = 'D4:.5 F#4:.5 A4:1 G4:.5 F#4:.5 E4:1 F#4:.5 D4:.5 E4:1 A4:2'; OY2 = 'B4:.5 A4:.5 F#4:1 G4:.5 E4:.5 F#4:1 E4:.5 C#4:.5 D4:3'; MOLL = 'B3:1 D4:.5 F#4:.5 E4:1.5 D4:.5 C#4:1 B3:3'
def gang(t, til, aks, v=42, tr=1, fl=22, lead=PIZZ):
    aks = aks.split(); k = 0
    while t < til - .1:
        a, b = AK[aks[(k // 8) % len(aks)]]; x = a.split(); q = k % 8
        if q % 2 or q == 0: n(t, B * .3, lead, x[(q * 3) % 4], v - 6 + 6 * (q == 0))
        if q in (3, 7): n(t + B / 4, B * .2, lead, x[(q + 2) % 4], v - 12)
        if q in (0, 4): n(t, B * .8, BAS, b.split()[q // 4], v - 6); n(t, B * .4, PIZZ, b.split()[q // 4], v)
        if fl and q == 0: n(t, B * 4.1, SLO, ' '.join(x[:3]), fl)
        if tr:
            if q in (0, 4): F.dunk(t, .03 * tr, 92, 46, .3)
            if q in (2, 6): F.legg(t, F.slag(.06, 2200, 8000, 48), .009 * tr, .2)
        t += B / 2; k += 1
def flate(t, d_, tn, v=26, ins=SLO): n(t, d_, ins, tn, v)
def svisj(t, d_=.8, g=.018, lo=300, hi=3400, p=0): x = F.slag(d_, lo, hi, .1); F.legg(t, x * np.sin(np.pi * np.linspace(0, 1, len(x))) ** 2, g, p)
def vaatt(t, g=.02): svisj(t, 1.1, g, 250, 1600); F.klukk(t + .1, t + 1, 6)
def plopp(t, h=460, g=.022, p=0): q = np.arange(int(.13 * SR)) / SR; F.legg(t, np.sin(2 * np.pi * np.cumsum(h * (1 + 5 * q)) / SR) * np.exp(-q * 24), g, p)
def bank(t, g=1., p=0): F.legg(t, F.slag(.14, 160, 2200, 30), .055 * g, p); F.dunk(t, .10 * g, 110, 55, .6)
def papir(t, g=.02, p=0): F.legg(t, F.slag(.22, 1800, 9000, 16), g, p)
def penn(t, d_=.5, g=.012): [F.legg(t + i * .07, F.slag(.05, 2500, 8000, 50), g) for i in range(int(d_ / .07))]
def sno(t, k=5, dt=.28, g=.018, p=0): [F.legg(t + i * dt, F.slag(.14, 900, 5200, 22), g * r.uniform(.7, 1.1), p) for i in range(k)]
def blinke(t, v=34, tn='A5 D6 F#6'): [n(t + i * .06, 1., KLOKKE, x, v) for i, x in enumerate(tn.split())]
def treff(t, ak, v=52): x = AK[ak][0].split(); n(t, .7, SLO, ' '.join(x[:3]), v); n(t, .7, HORN, ' '.join(x[1:3]), v - 8); n(t, .8, BAS, AK[ak][1].split()[0], v)
def hakk(t, g=.03, p=0): q = np.arange(int(.22 * SR)) / SR; F.legg(t, (np.sin(2 * np.pi * 2350 * q) + .6 * np.sin(2 * np.pi * 3710 * q)) * np.exp(-q * 30), g * .35, p); F.legg(t, F.slag(.09, 600, 6000, 40), g, p)
def mynt(t, p=0): q = np.arange(int(.35 * SR)) / SR; F.legg(t, (np.sin(2 * np.pi * 3100 * q) + .5 * np.sin(2 * np.pi * 5230 * q)) * np.exp(-q * 14), .008, p)
def raut(t, d_=1., f=95, g=.03, p=0): q = np.arange(int(d_ * SR)) / SR; ph = 2 * np.pi * np.cumsum(f * (1 + .25 * np.sin(np.pi * q / d_)) * (1 + .05 * np.sin(q * 90))) / SR; x = filt((np.sign(np.sin(ph)) * .6 + np.sin(ph * 2) * .5 + .3 * r.standard_normal(len(q)))[:, None], 90, 1100)[:, 0]; F.legg(t, x * np.sin(np.pi * q / d_) ** .6, g, p)
def blaff(t, g=.03, p=0): F.legg(t, F.slag(.4, 300, 3200, 9), g, p)
def smell(t, g=.1, p=0): F.dunk(t, g * 1.2, 70, 30, 1.8); F.legg(t, F.slag(.9, 60, 1300, 6), g * .5, p)
v = lambda *p: [(0, 0), *p, (SL, 0)]
KUTT = [O(1, 'byen') - .4, S[2] - .5, S[3] - 1, S[5] - .9, S[8] - .9, S[9] - .8, S[12] - .8, S[13] - .4, S[15] - .5, S[16] - 1.6, S[19] - .8, S[21] - .5, O(21, 'sju') - .6, S[22] - .9, S[23] - .7, O(23, 'men') - .3, S[24] - 1, S[25] - .5, O(25, 'frø') + .3, S[26] - .8, S[27] - .6]
for t in KUTT: vaatt(t)
# vind over snøen, hav mot kysten
F.sus(300, 1300, .007, *v((.1, 1), (O(1, 'byen'), .8), (O(1, 'byen') + .5, 0), (S[2] - .5, 0), (S[2], .7), (S[3] - .6, .6), (S[3], 0), (S[9] - .5, 0), (S[9], .8), (E[11] + 3, 1.2), (S[12] - .4, 0), (S[21], 0), (S[21] + .5, .7), (S[22], 1.4), (E[22] + 2.8, 2), (S[23], 0), (S[25] - .4, 0), (S[25], 1.2), (O(25, 'frø') + .6, .6), (S[26] - .5, 0), (S[27], 0), (S[27] + .5, .7), (SL - .5, .5)), bob=.6)
F.sus(120, 800, .014, *v((S[3] - 1, 0), (S[3], 1), (E[4] + 2.6, 1), (S[5], .8), (E[7] + 3, .7), (S[8], .3), (S[8] + 2, 0), (S[16] - 1, 0), (S[16], .5), (E[18] + 3, .5), (S[19], 0), (S[22] - .5, 0), (S[22], 1), (E[22] + 2, .8), (S[23] - .3, 0), (S[26] - .4, 0), (S[26], .6), (E[26], .6), (S[27], 0)), bob=.35)
# 0-2 byen
mel(.3, B, HARPE, OY, 42); flate(.3, 5, 'D3 A3', 28, CEL); gang(3.4, S[1] - .5, 'h e G A', 40, .7, 20); [sno(.6 + i * .5, 9, .22, .012, -.4 + i * .2) for i in range(4)]; t = O(0, 'torget'); treff(t + .5, 'h', 48); mel(t + .7, B, CEL, 'B2:1 F#3:1 D3:1 B2:2', 46); q = O(0, 'hvilket') - .2; plopp(q, 380, .03); n(q, .6, PIZZ, 'E4', 46); n(q + .3, .9, PIZZ, 'A#4', 46)
treff(S[1], 'D', 60); blinke(S[1] + .1, 40); svisj(S[1] - .2, .8, .026); gang(S[1] + .1, S[2] - .5, 'D G D A', 42, .8); bank(O(1, 'barentsburg'), .8); [plopp(O(1, w) - .2, h, .024) for w, h in (('svalbard', 420), ('fastlandet', 480), ('nordpolen', 560))]; mel(O(1, 'svalbard'), B, FELE, OY, 42)
gang(S[2] - .4, S[3] - 1, 'h G A', 38, .6); [plopp(S[2] + .5 + i * .4, 300, .016) for i in range(3)]; papir(O(2, 'lov') - .3, .04); q = O(2, 'hvorfor') - .3; n(q, .6, PIZZ, 'E4', 46); n(q + .3, 1.2, PIZZ, 'A#4', 46)
# 3-4 isen
flate(S[3] - .8, 5, 'D3 A3', 32, CEL); flate(S[3] - .8, 5, 'D4 F#4', 24); mel(S[3] - .3, B * 1.1, FELE, OY, 46); q = O(3, 'kina') - .6; blinke(q, 32, 'E5 G5 A5 B5 D6'); mel(q + .3, B * .7, KLOKKE, 'E5:.5 G5:.5 A5:1 B5:1', 30); q = O(3, 'finner'); blaff(q, .034); n(q, 1, TREM, 'C#4 G4', 40); q = O(3, 'is'); [F.legg(q + i * .22, F.slag(.3, 1400, 7000, 14), .02, r.uniform(-.6, .6)) for i in range(8)]; n(q, 2, CEL, 'B2 F#3', 42)
flate(S[4] - .3, 4.5, 'G2 D3', 36, BAS); flate(S[4] - .3, 4.5, 'G3 B3 D4', 36, KOR); flate(S[4] + 1, 3.5, 'B3 D4 G4', 34, HORN); mel(S[4] + .6, B * 1.2, FELE, OY, 50); penn(O(4, 'spitsbergen') - .2, 1.3, .018); [n(O(4, 'spisse', 1) + i * .25, 1.4, KLOKKE, x, 38) for i, x in enumerate(('D5', 'F#5', 'A5'))]
t = E[4]; flate(t - .2, 4, 'D3 A3', 38, BAS); flate(t - .2, 4, 'D4 F#4 A4', 40, KOR); mel(t, B, HORN, OY2, 46); [F.maake(t + .4 + i * 1.1, (-1) ** i * .5) for i in range(3)]
# 5-7 fjorden: hvert land har sitt instrument
gang(S[5], E[5] + .5, 'D G A D', 40, .8); [(n(O(5, w) - .1, 1.2, ins, tn, 50), plopp(O(5, w) - .1, 400 + 60 * i, .02)) for i, (w, ins, tn) in enumerate((('england', HORN, 'D4 A4'), ('nederland', FELE, 'G4 B4'), ('tyskland', HORN, 'E4 A4'), ('russland', CEL, 'B2 F#3'), ('norge', FELE, 'D4 A4')))]; svisj(S[5] + .6, 1, .03, 500, 6000); sno(O(5, 'pelsjegere') - .4, 6, .26, .022, -.4); sno(O(5, 'fangstfolk') - .4, 6, .26, .022, .4)
gang(S[6] - .1, O(6, 'ingen') - .4, 'G A', 44, 1); [mynt(O(6, 'penger') + i * .1, r.uniform(-.4, .4)) for i in range(11)]; q = O(6, 'ingen') - .35; bank(q + .1, .8); n(q, 5.6, SLO, 'A3 D4', 26); mel(O(6, 'ingenmannsland') - .2, B * 1.1, HARPE, OY, 46); penn(O(6, 'ingenmannsland') - .2, 1.2, .018)
gang(S[7], O(7, 'hva') - .2, 'D G D A', 38, .6); sno(O(7, 'reiser'), 9, .22, .02, .5); plopp(O(7, 'politi') - .3, 520, .024); q = O(7, 'naboen') - .3; [F.dunk(q + i * .3, .08, 60, 36, .5) for i in range(4)]; mel(q, B, CEL, 'D2:1 F#2:1 A2:1 D2:2', 54); raut(E[7] + .1, 1.0, 88, .05, .3); blaff(E[7] + 1.1, .06, .2); n(E[7] + 1.9, .4, PIZZ, 'D4 F#4', 44); n(E[7] + 2.3, .8, PIZZ, 'D3', 48)
# 8-11 kullet og skiltene
gang(S[8] - .3, S[9] - .7, 'h h e A', 44, 1, 24); [hakk(S[8] - .4 + i * .42, .028, [-.4, 0, .4][i % 3]) for i in range(10)]; mel(S[8], B, CEL, MOLL, 46); F.dunk(O(8, 'kull') - .3, .12, 60, 34, 1.6); F.sus(200, 1800, .012, *v((O(8, 'fabrikker') - .4, 0), (O(8, 'fabrikker') + .3, 1), (E[8], .8), (S[9] - .4, 0)), bob=5); F.floyte(O(8, 'dampskip') - .1, .014, .4)
gang(S[9] - .1, S[10] - .2, 'D G A D', 46, 1); mel(S[9] + .2, B, HORN, OY, 44); [bank(S[9] + 1.3 + i * .28, .6, -.5 + i * .13) for i in range(8)]; bank(O(9, 'longyearbyen'), 1.3); blinke(O(9, 'longyearbyen') + .1, 38)
gang(S[10] - .1, E[10] + .2, 'G D e A', 48, 1.2); [(bank(O(10, w) + .05, 1.2, p), mel(O(10, w), B * .5, ins, 'D4:.5 F#4:.5 A4:1', 48, o)) for w, p, ins, o in (('norge', -.6, FELE, 0), ('russland', -.2, CEL, -12), ('sverige', .2, FELE, 5), ('storbritannia', .6, HORN, 2))]; [bank(O(10, 'dette') - .25 + i * .13, .6, r.uniform(-.8, .8)) for i in range(16)]; treff(O(10, 'dette'), 'A', 56)
q = S[11] + .4; mel(q, B * .7, FELE, OY, 48); mel(q + .3, B * .7, HORN, OY, 46, 1); mel(q + .6, B * .7, CEL, OY, 48, -10); bank(q, 1.2); [F.dunk(q + .4 * i, .05, 90, 50, .4) for i in range(6)]; q = O(11, 'det', 1) - .3; n(q, 3.4, TREM, 'D4 G#4', 26); [n(O(11, w), .5, PIZZ, 'E4', 40) for w in ('dommer', 'politi')]
t = E[11]; F.sus(300, 1600, .012, *v((t - .4, 0), (t + .6, 1), (t + 2.6, 1), (t + 3.2, 0)), bob=.8); sno(t - .4, 12, .28, .03, .5); [n(t + i * .56, .5, CEL, x, 46) for i, x in enumerate(('B2', 'C3', 'B2', 'C3', 'B2'))]; raut(t + 1.0, 1.1, 70, .06, .4); n(t + 1.0, 1.4, TREM, 'B3 F4', 42)
# 12-15 møtene og Paris
gang(S[12] - .1, O(12, 'ingen') - .2, 'D G A', 38, .5); [(papir(O(12, 'tre') + .2 + i, .04), n(O(12, 'tre') + .2 + i, .5, PIZZ, x, 44)) for i, x in enumerate(('D4', 'E4', 'F#4'))]; q = O(12, 'ingen') - .1; mel(q, B * .8, HORN, 'F#4:1 E4:1 D4:1 A#3:2', 46); q = O(12, 'så') - .2; n(q, 3, TREM, 'B2 F#3 C4', 44); F.dunk(q + .2, .14, 58, 30, 2.4); smell(O(12, 'verdenskrig'), .06, -.4); smell(O(12, 'verdenskrig') + .6, .05, .5); [papir(q + i * .2, .018, r.uniform(-.7, .7)) for i in range(9)]
gang(S[13] + .2, S[14] - .1, 'D h G A', 38, .5, 24); mel(S[13] + .3, B, FELE, OY, 42); treff(O(13, 'fred'), 'D', 44); sno(O(13, 'da') - 1.2, 6, .26, .012); papir(O(13, 'forslag') - .5, .045); q = O(13, 'svalbard'); plopp(q - .2, 480, .024); n(q, 1.2, KLOKKE, 'D5 A5', 38)
n(S[14] - .1, 4, SLO, 'E3 B3', 24); [n(S[14] + .1 + i * .55, .4, PIZZ, x, 40) for i, x in enumerate('E3 G3 E3 G3 F#3 A3'.split())]; q = O(14, 'lite') - .4; svisj(q, .7, .02, 800, 5000); [n(q + i * .09, .3, PIZZ, x, 44) for i, x in enumerate('A5 F#5 D5 A4 F#4 D4'.split())]; q = O(14, 'redd'); n(q, .7, KLOKKE, 'D6', 44); plopp(q, 900, .034); [n(q + .5 + i * .13, .2, CEL, x, 44) for i, x in enumerate('D3 D3 C#3 D3 D3 C#3'.split())]
gang(S[15], E[15] + .5, 'D G h A D', 42, .8, 26); q = O(15, 'ni') - .3; [(penn(q + i * .27, .22, .018), n(q + i * .27, .5, HARPE, x, 40)) for i, x in enumerate('D4 E4 F#4 G4 A4 B4 C#5 D5 F#5'.split())]; treff(O(15, 'norske') - .1, 'D', 54); mel(O(15, 'norske'), B, FELE, OY, 46); q = O(15, 'tre') - .2; [(bank(q + i * .22, 1.1), n(q + i * .22, .7, HORN, x, 48)) for i, x in enumerate(('D4', 'F#4', 'A4'))]
# 16-18 tre løfter, tre toner
for i, x in ((16, 'D4'), (17, 'F#4'), (18, 'A4')): bank(S[i] + .1, 1.2); n(S[i] + .1, 1.4, HORN, x, 50); blinke(S[i] + .3, 30)
gang(S[16] + .5, S[17] - .4, 'D G A D', 44, 1); [hakk(O(16, 'lik') - .3 + .98 * i, .034, -.2) for i in range(5)]; [mynt(O(16, 'tjene') - .1 + i * .1, -.5 + .3 * i) for i in range(6)]
gang(S[17] + .5, O(17, 'norge') - .5, 'G D', 42, .8); [mynt(S[17] + .5 + i * .2, 0) for i in range(9)]; [bank(O(17, 'brukes') + i * .28, .6) for i in range(4)]; q = O(17, 'norge') - .5; [n(q + i * .22, .18, PIZZ, x, 40) for i, x in enumerate('B3 C#4 D4 C#4 B3'.split())]; q = O(17, 'ikke'); n(q, .6, HORN, 'A#3 E4', 52); bank(q, .8); [mynt(E[17] + i * .08, 0) for i in range(6)]
n(S[18] + .5, 3.6, CEL, 'B2 F#3', 40); [bank(O(18, 'bygge') - .3 + i * .16, .7, r.uniform(-.5, .5)) for i in range(11)]; F.sus(80, 400, .03, *v((O(18, 'eller') - .8, 0), (O(18, 'eller') - .3, 1), (O(18, 'eller') + .6, 0)), bob=9); q = O(18, 'krig') - .4; treff(q, 'h', 56); smell(q + .5, .07); svisj(q + .4, 1.1, .04, 300, 5000)
t = E[18]; blinke(t + .2, 40); gang(t + .3, S[19] - .9, 'D G', 46, 1); [svisj(t + 1.0 + i * .32, .3, .02, 900, 5000, (-1) ** i * .4) for i in range(6)]; [F.legg(t + 1.7 + i * .32, F.slag(.1, 700, 5000, 34), .03, (-1) ** i * -.4) for i in range(5)]
# 19-20 Russland utenfor
n(S[19], 7, SLO, 'B2 F#3', 28); mel(S[19] + .3, B * 1.1, CEL, OY, 48, -15); [bank(S[19] + .7 + i * .22, .9) for i in range(3)]; bank(O(19, 'invitert') + .2, 1.8); q = O(19, 'revolusjon'); n(q - .5, 2.6, TREM, 'B3 D4', 36); [n(q - .5 + i * .2, .5, KLOKKE, x, 34) for i, x in enumerate(('F#5', 'D5', 'B4', 'F#4'))]; bank(q + .4, 1.2); q = O(19, 'godtar'); [n(q + i * .35, .3, PIZZ, x, 44) for i, x in enumerate(('E4', 'D4', 'E4', 'D4'))]
gang(S[20], S[21] - .4, 'G A D D', 40, .6, 24); sno(S[20] + .1, 8, .26, .012, .3); papir(O(20, 'derfor') - .4, .04); mel(O(20, 'derfor'), B, FELE, OY, 44); mel(O(20, 'derfor'), B, CEL, OY, 44, -12); plopp(O(20, 'rettighetene') - .4, 480, .024)
# 21 flagget og salget
flate(S[21] - .2, 4, 'D2 A2', 36, BAS); flate(S[21] - .2, 4, 'D4 F#4 A4', 34, KOR); mel(S[21], B * .9, HORN, OY, 50); [F.legg(O(21, 'heiser') - .2 + i * .16, F.slag(.07, 600, 3000, 40), .018) for i in range(8)]; svisj(O(21, 'flagget') + .3, 1, .03, 400, 5000)
gang(O(21, 'sju') - .2, S[22] - .9, 'h e G D', 42, .8); q = O(21, 'kjøper'); [mynt(q + i * .12, 0) for i in range(6)]; mynt(q + .9, .2); mel(O(21, 'sovjetunionen'), B, CEL, OY, 46, -15); svisj(O(21, 'hele') - .3, 1.1, .03, 400, 5000); treff(O(21, 'hele') + .7, 'h', 46)
# 22 krigen: ingen melodi
n(S[22] - .5, 6, SLO, 'B2 F3', 34); n(S[22] - .5, 6, CEL, 'B1', 44); q = O(22, 'brutt') - .3; F.legg(q, F.slag(.35, 900, 7000, 13), .06); n(q, 2, TREM, 'B3 F4', 44); q0 = O(22, 'skyter') - .5
for i, q in enumerate((0, .62, 1.25, 1.9, 2.6, 3.2)): smell(q0 + .5 + q, .075, -.5); smell(q0 + 1.2 + q, .05, .4)
F.sus(400, 2600, .012, *v((q0 + 1, 0), (q0 + 2.4, 1), (E[22], 1), (E[22] + 1.8, .15), (S[23] - .4, 0)), bob=11); n(O(22, 'gruvefolkene') - .2, 5, SLO, 'G3 B3 D4', 28); F.floyte(O(22, 'gruvefolkene') + .4, .012, .4); mel(E[22] + .3, B * 1.3, HARPE, 'D4:.5 F#4:.5 A4:1 G4:3', 38)
# 23 nei
n(S[23], 4.4, CEL, 'B2 F#3', 40); [n(S[23] + .4 + i * .58, .3, PIZZ, x, 42) for i, x in enumerate('B3 C#4 D4 C#4 B3 C#4 D4'.split())]; plopp(O(23, 'sammen') - .2, 420, .024); q = O(23, 'nei') - .12; bank(q, 2.4); treff(q, 'D', 62); gang(O(23, 'men'), S[24] - .9, 'G A D', 44, 1); [bank(O(23, 'men') + .2 + i * .27, .5, r.uniform(-.6, .6)) for i in range(14)]
# 24-25 i dag, og frølageret
gang(S[24] - .5, S[25] - .5, 'D G h A D', 44, 1); mel(S[24], B, FELE, OY, 48); mel(O(24, 'den'), B * 1.1, CEL, OY2, 44, -12); svisj(O(24, 'forskning'), 1, .02, 600, 4000); F.legg(O(24, 'turister') + 1.05, F.slag(.05, 2500, 9000, 60), .04); [bank(O(24, 'stengte') - .25 + i * .36, 1.3, .5) for i in range(3)]
flate(S[25] - .5, 7, 'B2 F#3', 30, BAS); flate(S[25] - .5, 7, 'F#3 B3 D4', 32, KOR); mel(S[25], B * 1.1, HARPE, OY, 40, 12); bank(O(25, 'frø') + .3, .8); [bank(O(25, 'frø') + .5 + i * .11, .25, r.uniform(-.7, .7)) for i in range(12)]; q = O(25, 'reservekopien') - .3; bank(q, .9); blinke(q + .1, 40, 'D5 F#5 A5 D6'); [n(O(25, 'maten') - .5 + i * .22, 1.2, KLOKKE, x, 38) for i, x in enumerate(('A5', 'D6', 'F#6'))]; mel(E[25] - .2, B, FELE, OY, 46); flate(E[25] - .3, 2.6, 'D4 F#4 A4', 30, KOR)
# 26 havet
gang(S[26] - .2, E[26] + .1, 'h e h A', 42, .9); plopp(O(26, 'gjelder') - .2, 420, .024); F.klukk(O(26, 'langt') - .2, E[26], 26); mel(O(26, 'langt') - .2, B, FELE, MOLL, 42); q = O(26, 'uenige') - .2; mel(q, B * .5, FELE, 'D4:.5 F#4:.5 A4:1', 48); mel(q + .35, B * .5, CEL, 'D3:.5 F3:.5 G#3:1', 50)
# 27-28 alle spiller sammen
n(S[27] - .3, 3.6, SLO, 'B3 D4 F#4', 26); mel(S[27], B * 1.1, HARPE, OY, 42); q = O(27, 'holder') - .3; papir(q, .035); flate(q, 3.6, 'G3 B3 D4', 32, HORN); flate(q, 3.6, 'G2 D3', 34, BAS); sno(S[28], 14, .19, .014, .4)
t = S[28] - .1; gang(t, SL - 2.6, 'D G D A D', 42, .8, 26); [mel(t + .1, B * 1.05, ins, OY, v_, o) for ins, v_, o in ((FELE, 48, 0), (CEL, 46, -12), (HARPE, 40, 12))]; q = O(28, 'dele') - .3; [mel(q, B * 1.05, ins, OY2, v_, o) for ins, v_, o in ((FELE, 52, 0), (HORN, 44, 0), (CEL, 46, -12), (KLOKKE, 32, 12))]; flate(SL - 3, 2.8, 'D3 A3 D4 F#4', 34, KOR); flate(SL - 3, 2.8, 'D2', 36, BAS)
if __name__ == '__main__':
    mus = F.orkester(sys.argv[2]); st_, env = F.stemme(sys.argv[1], R); u = np.interp(F.t, [0, .3, SL - .9, SL], [0, 1, 1, 0])[:, None]; F.fx *= u * 1.3
    F.miks(mus * u, st_, env, sys.argv[3], [('byen', 0, S[3]), ('isen', S[3], S[5]), ('fjorden', S[5], S[8]), ('skiltene', S[8], S[12]), ('paris', S[12], S[16]), ('løftene', S[16], S[22]), ('krig', S[22], S[24]), ('i dag', S[24], SL)])
