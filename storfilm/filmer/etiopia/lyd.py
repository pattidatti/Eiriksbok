"""Musikk og effekter til Etiopia. 6/8, rundt 95 slag i minuttet, i en femtoneskala (tizita) som er vanlig i etiopisk musikk: først i moll, så i dur når steinen kommer hjem.
STEIN er melodien til steinen. Den ligger på fele, som ligner etiopisk masinko, over harpe (krar) og to trommetoner (kebero). Roma får horn. Etter slaget og under gassen er trommene borte. Nyskrevet."""
import json, sys, numpy as np; from pathlib import Path
H = Path(__file__).resolve().parent; sys.path.insert(0, str(H.parent.parent / 'motor')); from lyd import *
d = json.load(open(H / 'data/tidslinje.json')); W = json.load(open(H / 'data/ord.json')); R, SL = d['replikker'], d['slutt']; F = Film(SL, 31); n, mel, r = F.n, F.mel, F.r; B = .21
S = [x['start'] for x in R]; E = [x['slutt'] for x in R]
def O(i, w, k=0): return S[i] + [s for o, s in W[i] if o == w][k]
# moll: D E F A Bb, dur: D E F# A B
AK = {'d': ('D4 F4 A4 D5', 'D2 A2'), 'b': ('D4 F4 Bb4 D5', 'Bb1 F2'), 'a': ('E4 A4 Bb4 E5', 'A1 E2'), 'f': ('F4 A4 D5 F5', 'F2 A2'), 'D': ('D4 F#4 A4 D5', 'D2 A2'), 'B': ('D4 F#4 B4 D5', 'B1 F#2'), 'A': ('E4 A4 B4 E5', 'A1 E2'), 'E': ('E4 A4 B4 E5', 'E2 B2')}
STEIN = 'D4:2 F4:1 A4:3 Bb4:2 A4:1 F4:3 E4:2 F4:1 E4:1 D4:2 A3:3'; STEIN2 = 'A4:2 Bb4:1 D5:3 Bb4:2 A4:1 F4:3 A4:1 F4:1 E4:1 D4:6'; HJEM = 'D4:2 F#4:1 A4:3 B4:2 A4:1 F#4:3 E4:2 F#4:1 A4:3 D5:2 B4:1 A4:3'; HJEM2 = 'A4:2 B4:1 D5:3 E5:2 D5:1 B4:3 A4:1 B4:1 A4:1 F#4:3 E4:3 D4:6'
def tromme(t, dyp, g=1.): F.dunk(t, (.075 if dyp else .028) * g, 92 if dyp else 190, 48 if dyp else 120, .5 if dyp else .22); F.legg(t, F.slag(.05, 300 if dyp else 900, 1800 if dyp else 5200, 60), (.010 if dyp else .013) * g, .15 if dyp else -.2)
def groove(t, til, aks, v=42, tr=1., flate=20):
    aks = aks.split(); k = 0
    while t < til - .08:
        a, b = AK[aks[(k // 12) % len(aks)]]; x = a.split(); q = k % 12
        if q in (0, 1, 3, 4, 6, 7, 9, 10, 11): n(t, B * 2, HARPE, x[(q * 2 + k // 12) % 4], v - 8 + 7 * (q % 3 == 0))
        if q in (0, 7): n(t, B * 3.4, BAS, b.split()[q // 7], v - 4); n(t, B * 2, PIZZ, b.split()[q // 7], v)
        if flate and q == 0: n(t, B * 12.3, SLO, ' '.join(x[:3]), flate)
        if tr and q in (0, 6, 7): tromme(t, True, tr * (1 if q != 7 else .6))
        if tr and q in (3, 5, 9, 11): tromme(t, False, tr)
        t += B; k += 1
def fl(t, d_, tn, v=26, ins=SLO): n(t, d_, ins, tn, v)
def svisj(t, d_=.8, g=.018, lo=300, hi=3400, p=0): x = F.slag(d_, lo, hi, .1); F.legg(t, x * np.sin(np.pi * np.linspace(0, 1, len(x))) ** 2, g, p)
def plopp(t, h=460, g=.022, p=0): q = np.arange(int(.13 * SR)) / SR; F.legg(t, np.sin(2 * np.pi * np.cumsum(h * (1 + 5 * q)) / SR) * np.exp(-q * 24), g, p)
def bank(t, g=1., p=0): F.legg(t, F.slag(.14, 160, 2200, 30), .055 * g, p); F.dunk(t, .10 * g, 110, 55, .6)
def hakk(t, g=.03, p=0): F.legg(t, F.slag(.07, 1200, 6500, 55), g, p); q = np.arange(int(.12 * SR)) / SR; F.legg(t, np.sin(2 * np.pi * 1850 * q) * np.exp(-q * 45), g * .35, p)
def pling(t, g=.02, p=0, f=2100): q = np.arange(int(.6 * SR)) / SR; F.legg(t, (np.sin(2 * np.pi * f * q) + .6 * np.sin(2 * np.pi * f * 2.76 * q)) * np.exp(-q * 9), g, p)
def papir(t, g=.02, p=0): F.legg(t, F.slag(.22, 1800, 9000, 16), g, p)
def drag(a, b, g=.016, lo=120, hi=1200): x = filt(r.standard_normal(int((b - a) * SR)), lo, hi); q = np.linspace(0, 1, len(x)); F.legg(a, x / x.std() * np.minimum(1, np.minimum(q, 1 - q) * 8) * (1 + .6 * np.sin(q * (b - a) * 5.2)), g)
def blinke(t, v=32, tn='A5 D6 F6'): [n(t + i * .07, 1., KLOKKE, x, v) for i, x in enumerate(tn.split())]
def opp(t, dt=.08, v=40, tn='D4 F4 A4 D5 F5 A5'): [n(t + i * dt, .5, HARPE, x, v + i) for i, x in enumerate(tn.split())]
def treff(t, ak, v=52): x = AK[ak][0].split(); n(t, .9, SLO, ' '.join(x[:3]), v); n(t, .9, HORN, ' '.join(x[1:3]), v - 8); n(t, 1, BAS, AK[ak][1].split()[0], v); tromme(t, True, 1.3)
def marsj(a, b, g=.018, p=0): [F.legg(t, F.slag(.07, 250, 1700, 40), g * r.uniform(.8, 1.1), p) for t in np.arange(a, b, .34)]
def folkemengde(a, b, g=.012): x = filt(r.standard_normal((int((b - a) * SR), 2)), 350, 1500, 1); q = np.linspace(0, 1, len(x)); F.legg(a, x / x.std() * (np.sin(np.pi * q) ** .7)[:, None] * (1 + .5 * np.sin(q * (b - a) * 19))[:, None], g)
v = lambda *p: [(0, 0), *p, (SL, 0)]
bytt = [2, 4, 6, 10, 11, 13, 14, 18, 21, 22, 23, 24, 25]; [svisj(S[i] - 1.6, 2.2, .016, 180, 1600) for i in bytt]
# 0-1 steinen slepes, vekta
groove(.6, S[1] - .3, 'd d b a', 38, .8, 22); mel(1.2, B, FELE, STEIN, 46); mel(S[0] + 7.2, B, FELE, STEIN2, 44); drag(.3, S[1] - .2, .022); marsj(.5, S[1] - .4, .012, .2); plopp(O(0, 'etiopia') - .2, 420); blinke(O(0, 'etiopia') - .1)
bank(S[1], .9); a, b = O(1, 'det') - .3, E[1] - .5; [plopp(a + (b - a) * i / 30, 240 + 9 * i, .02, .3) for i in range(30)]; [n(a + (b - a) * i / 15, .3, PIZZ, x, 44) for i, x in enumerate('D3 F3 A3 D3 F3 A3 E3 A3 Bb3 E3 A3 Bb3 F3 A3 D4'.split())]; groove(S[1] + .1, a, 'd', 40, .6); treff(b + .1, 'd', 50)
# 2-3 Roma
F.sus(180, 900, .012, *v((S[2] - 2, 0), (S[2], .9), (S[3] + 2, .7), (S[4] - 1.4, 0)), bob=.5); mel(S[2] - .8, B * 1.5, HORN, 'D3:2 A3:1 D4:3 C4:1 A3:2 D4:4', 48); groove(S[2] - .8, O(2, 'reiser') - .2, 'b f', 36, .5, 24); F.maake(S[2] + .3, -.4); a = O(2, 'reiser') - .2; drag(a, O(2, 'byen') + .3, .024); [n(a + i * .2, .3, CEL, x, 44) for i, x in enumerate('D3 E3 F3 A3 Bb3 D4'.split())]; bank(O(2, 'byen') + .3, 1.6); treff(O(2, 'byen') + .3, 'd', 54); folkemengde(O(2, 'byen') + .2, O(2, 'hvorfor'), .012); [plopp(O(2, 'hvorfor') - .1 + i * .2, 380 + 80 * i, .024, .3) for i in range(3)]; n(O(2, 'hvorfor'), 3, TREM, 'E4 A4', 28)
fl(S[3] - .2, 5.8, 'D3 A3 F4', 28); [n(S[3] + .2 + i * .27, 1.2, KLOKKE, x, 28) for i, x in enumerate('D5 F5 A5 D6 F5 A5 D6 E6 F6 A6'.split())]; mel(S[3] + .2, B * 1.3, FELE, STEIN, 46); treff(O(3, 'rike') - .1, 'b', 44); bank(O(3, 'slag') - .1, 1.2)
# 4-5 riket og havet
groove(S[4] - 1, S[5] - .2, 'd f b a', 40, .8, 22); mel(S[4], B, FELE, STEIN + ' ' + STEIN2, 48); opp(O(4, 'mektig') - .3); [plopp(O(4, w) - .1, 460 + 50 * i, .02) for i, w in enumerate(('rødehavet', 'etiopia', 'eritrea'))]
F.sus(180, 900, .010, *v((S[4], 0), (S[4] + 2, .7), (E[5], .9), (S[6] - 1, 0)), bob=.5); groove(S[5], S[6] - .9, 'd f b a', 43, 1.1, 24); mel(S[5] + .4, B, HORN, STEIN2, 42); [blinke(O(5, w) - .1, 30) for w in ('elfenben', 'gull', 'røkelse')]; mel(O(5, 'romerriket') - 1.6, B, FELE, STEIN2, 50); [bank(O(5, w) - .1, .6) for w in ('romerriket', 'india')]
# 6 myntene, 7 steinen
groove(S[6] - .9, S[7] - .3, 'f b d a', 44, 1, 24); [(hakk(S[6] - .6 + i * np.pi / 4, .026, -.4), pling(S[6] - .5 + i * np.pi / 4, .012, -.3)) for i in range(8)]; mel(S[6], B, FELE, STEIN2, 48); opp(O(6, 'gullmynter') - .5, .06, 42, 'F4 A4 D5 F5 A5 D6'); [pling(O(6, 'gullmynter') + i * .23, .010, r.uniform(-.4, .4), 1800 + 90 * i) for i in range(10)]
fl(S[7] - .2, 5, 'D3 A3 F4', 30, CEL); fl(S[7] - .2, 5, 'D4 F4', 26, KOR); mel(S[7], B * 1.7, CEL, 'D4:2 F4:1 E4:3 D4:2 A3:3', 44); a, b = S[7] + 1.6, O(7, 'graven') + .5; drag(a, b, .022); [tromme(t, True, .9) for t in np.arange(a, b, .84)]; bank(b, 1.6); treff(b, 'd', 52); a = O(7, 'dør') - .1; [n(a + i * .22, 1.2, KLOKKE, x, 30) for i, x in enumerate('D5 E5 F5 A5 Bb5 D6 E6 F6 A6 D7'.split())]
groove(O(7, 'steinen') - .4, S[8] - 1.2, 'd b f a', 38, .6, 26); mel(O(7, 'steinen') - .3, B, FELE, STEIN + ' ' + STEIN2, 50); fl(E[7], 3.2, 'A4 D5', 26, KOR)
# 8-9 Ezana
groove(S[8] - .9, O(8, 'bytter') - .3, 'd a', 38, .7, 20); mel(S[8] + .3, B, FELE, STEIN, 44); plopp(O(8, 'sol') - .1, 500); plopp(O(8, 'måne') - .1, 440); a = O(8, 'bytter'); svisj(a, .9, .03, 600, 5200); [pling(a + .1 + i * .13, .012, -.2, 1700 + 160 * i) for i in range(6)]; bank(a + 1, .8); F.klokke(O(8, 'kors'), .035, -.1); fl(O(8, 'kors') - .1, 2.4, 'D4 F#4 A4', 32, KOR)
groove(S[9] - .1, S[10] - 1.4, 'D B D A', 42, .9, 28); mel(S[9], B, KOR, HJEM, 40); mel(S[9], B, HORN, HJEM, 42); fl(S[9], 6, 'D4 F#4 A4', 26, KOR); F.klokke(S[9] + .1, .04, -.2); F.klokke(S[9] + 2.2, .026, .2); plopp(O(9, 'norge') - .3, 330); svisj(O(9, 'norge') - .2, 1.6, .012, 500, 2600, .4); [n(O(9, 'norge') + i * .2, .3, PIZZ, x, 42) for i, x in enumerate('A2 E3 A2 E3'.split())]
# 10 kysten
F.sus(180, 900, .012, *v((S[10] - 2, 0), (S[10], .9), (O(10, 'pest'), .5), (S[11] - 1, 0)), bob=.5); F.sus(300, 1500, .009, *v((O(10, 'pest') - .3, 0), (O(10, 'tørke'), 1), (S[11] - .6, .5), (S[11], 0)), bob=.6); F.maake(S[10] - .6, .3); groove(S[10] - 1.2, O(10, 'mister') - .1, 'd', 38, .7); fl(O(10, 'mister') - .1, 9, 'D3 A3 Bb3', 30); n(O(10, 'mister'), 3, TREM, 'E3 Bb3', 30); mel(O(10, 'kysten'), B * 1.9, CEL, 'A4:2 F4:1 E4:3 D4:2 Bb3:1 A3:3 F3:2 E3:1 D3:4', 48); [plopp(O(10, 'pengene') - .5 + i * .1, 520 - 34 * i, .016, .2) for i in range(9)]; a = O(10, 'riket') - .2; [bank(a + i * .24, 1.4 - .14 * i, r.uniform(-.6, -.1)) for i in range(7)]; F.legg(a, F.slag(2.2, 90, 900, 1.8), .05, -.4)
# 11-12 Lalibela
a, b = O(11, 'fjellet') - 1.2, S[12] + .3; fl(S[11] - .8, 3.6, 'D3 A3', 26); mel(S[11] - .3, B * 1.4, FELE, STEIN, 44); [(hakk(t, .026 * r.uniform(.6, 1.1), r.uniform(-.6, .6))) for t in np.arange(a, b, .26)]; groove(a, b - .2, 'd b f a', 42, 1.1, 24); mel(O(11, 'de') - .1, B, FELE, STEIN2, 50); mel(O(11, 'taket') - 1.6, B, HORN, STEIN, 40); [plopp(O(11, 'elleve') - .3 + i * .1, 340 + 28 * i, .018, -.5 + .1 * i) for i in range(11)]; blinke(O(11, 'taket') - .1)
fl(S[12] + .3, 9.4, 'D4 F#4 A4', 30, KOR); fl(S[12] + .3, 9.2, 'D3 A3', 30); fl(S[12] + .3, 9, 'D2', 34, BAS); mel(S[12] + .4, B * 1.5, KOR, HJEM, 42); mel(E[12] - .4, B * 1.2, FELE, HJEM2, 52); F.klokke(O(12, 'står'), .035, 0); F.klokke(E[12] + .1, .045, .1); F.klokke(E[12] + 1.7, .03, -.1); groove(E[12] - .2, S[13] - 1.2, 'D B', 40, .7, 0); [F.legg(E[12] - 1 + i * .09, F.slag(.05, 900, 4200, 50), .010, r.uniform(-.5, .5)) for i in range(34)]
# 13 Afrika deles
groove(S[13] - .4, S[14] - 1.4, 'a d a b', 38, .6, 0); [(svisj(O(13, 'deler') - .9 + i * .55, .5, .024, 300, 2600, -.3 + .15 * i), bank(O(13, 'deler') - .2 + i * .55, .9), n(O(13, 'deler') - .2 + i * .55, .5, HORN, x, 48)) for i, x in enumerate('D3 E3 F3 A3 Bb3'.split())]; n(O(13, 'deler') - .4, 4.2, TREM, 'D3 Bb3', 28); a = O(13, 'italia') - .2; [n(a + i * B * 1.5, .3, PIZZ, x, 48) for i, x in enumerate('D3 A3 D4 A3 E3 A3 E4 A3 F3 A3'.split())]; bank(O(13, 'peker') + .3, 1.2); treff(O(13, 'peker') + .3, 'a', 50); blinke(O(13, 'etiopia') - .1)
# 14 Menelik, 15-17 avtalen
groove(S[14] - .8, S[15] - .8, 'd f b a', 44, 1.2, 26); mel(S[14], B, FELE, STEIN + ' ' + STEIN2, 52); mel(S[14], B, HORN, 'D4:6 F4:6 D4:6 E4:6', 42); [plopp(O(14, 'ett') - .6 + i * .12, 300 + 60 * i, .022) for i in range(5)]; bank(O(14, 'ett') - .1, 1.3); treff(O(14, 'ett') - .1, 'd', 54); [F.legg(O(14, 'våpen') - .4 + i * .12, F.slag(.06, 700, 5000, 60), .026, .4) for i in range(7)]
svisj(S[15], .9, .026); papir(S[15] + .5, .03, -.3); papir(S[15] + 1.1, .03, .3); [F.legg(S[15] + .9 + i * .16, F.slag(.09, 2500, 8000, 40), .010, (-1) ** i * .3) for i in range(22)]; groove(S[15] - .2, O(15, 'kan') - .1, 'f d', 38, .5, 22); mel(S[15] + .3, B, HARPE, HJEM, 40); bank(O(15, 'kan') - .1, .8); blinke(O(15, 'kan') - .1, 34, 'A5 D6 F#6'); groove(O(15, 'kan') + .2, S[16] - .1, 'D', 38, .5, 22)
n(S[16], 2.2, TREM, 'E3 A3', 30); bank(O(16, 'må') - .1, 1.8); treff(O(16, 'må') - .1, 'a', 56); fl(O(16, 'må'), 6, 'A2 E3 Bb3', 32); [n(O(16, 'ordet') + i * B * 1.5, .3, PIZZ, x, 46) for i, x in enumerate('A2 E3 Bb3 E3 A2 E3 Bb3 E3 A2 F3 Bb3 F3 A2'.split())]; mel(O(16, 'ordet'), B * 1.6, HORN, 'A3:2 Bb3:1 A3:3 E3:2 F3:1 E3:3', 46); bank(O(16, 'bestemmer') - .1, 1.2)
a = O(17, 'opp') - .5; F.legg(a, F.slag(.7, 1500, 9000, 4), .05, -.2); treff(a + .3, 'd', 60); papir(a + .8, .03); papir(a + 1.2, .02); a = O(17, 'sender') - .1; [F.legg(a + i * .17, F.slag(.09, 900, 6500, 34), .02 * (1.3 if i % 4 == 0 else .7), .4) for i in range(18)]; marsj(a, S[18] - .8, .024, .4); mel(a, B * 1.2, HORN, 'A3:1 A3:1 A3:1 D4:3 A3:1 A3:1 E4:3', 50); fl(a, 3.4, 'A2 E3', 32)
# 18-19 Adwa
F.sus(250, 1100, .009, *v((S[18] - 1, 0), (S[18], .8), (S[19], .3), (E[19], 0)), bob=.6); fl(S[18] - .6, 4.6, 'D3 A3', 26); mel(S[18], B * 1.5, FELE, STEIN, 44); a = O(18, '14') - .4; marsj(a, a + 1.6, .02, .5); treff(a + .3, 'a', 40); a = O(18, 'menelik') - .3; [tromme(t, i % 3 != 2, 1.0 + .03 * i) for i, t in enumerate(np.arange(a, S[19] + .2, B))]; mel(a, B, HORN, STEIN2, 52); fl(a, 3, 'D3 A3 D4', 34)
groove(S[19], S[20] - .5, 'd a b a', 46, 1.6, 28); marsj(S[19], O(19, 'mister'), .016, .3); n(O(19, 'mister') - .1, 2.2, TREM, 'E3 Bb3', 32); [(treff(t, 'd', 58), bank(t, 1.8), F.legg(t, F.slag(.5, 200, 2600, 9), .035, p)) for t, p in ((O(19, 'slår') - .1, -.2), (O(19, 'én'), .2), (O(19, 'etter') + .2, .5))]; mel(O(19, 'etiopierne') - .1, B, FELE, STEIN2, 54)
# 20 stille, så seieren
fl(S[20] - .2, 3.2, 'D3 A3', 24, CEL); mel(S[20], B * 2, CEL, 'F4:2 E4:1 D4:4', 36); a = O(20, 'etiopia') - .2; treff(a, 'D', 50); fl(a, 5, 'D4 F#4 A4', 32, KOR); groove(a, S[21] - 1.2, 'D B D', 42, 1, 28); mel(a, B, FELE, HJEM + ' ' + HJEM2, 52); mel(a, B, HORN, HJEM, 48); folkemengde(a + .3, a + 4.4, .014); F.sus(400, 2400, .006, *v((a, 0), (a + 1, 1), (S[21] - .6, .6), (S[21], 0)), bob=5)
# 21 nyheten
bank(O(21, 'opp') - .2, 1); svisj(O(21, 'opp'), 1.4, .024, 200, 1800); groove(S[21], S[22] - 1.4, 'D B A D', 46, 1.4, 30); mel(O(21, 'nyheten') - .1, B, FELE, HJEM + ' ' + HJEM2, 54); mel(O(21, 'nyheten') - .1, B, HORN, HJEM, 46); [(F.klokke(O(21, 'nyheten') + i * .62, .026, -.3 + .15 * i), plopp(O(21, 'nyheten') + .3 + i * .5, 420 + 70 * i, .024)) for i in range(4)]; folkemengde(O(21, 'rundt'), E[21] + .6, .014)
# 22 1935: trommene forsvinner
fl(S[22] - .6, 9.6, 'D3 A3 Bb3', 30); fl(S[22] - .6, 9.4, 'D2', 34, BAS); mel(S[22], B * 2, HORN, 'A3:2 Bb3:1 A3:3 F3:3 E3:4', 42); [F.dunk(t, .07, 60, 34, 1.) for t in np.arange(S[22] + .5, O(22, 'fly') - .5, 1.05)]; a = O(22, 'fly') - 1.0; q = np.arange(int(5.4 * SR)) / SR; mt = sum(np.sign(np.sin(2 * np.pi * f * q * (1.05 - .02 * q))) for f in (61, 63.5, 67)); F.legg(a, filt(mt, 50, 620) * np.interp(q, [0, 1.6, 3.6, 5.4], [0, 1, .6, 0]), .016, .2); n(a, 4.6, TREM, 'E3 Bb3', 32); a = O(22, 'giftgass') - .5; x = F.slag(3.4, 1800, 7000, .3); F.legg(a, x * np.sin(np.pi * np.linspace(0, 1, len(x))), .010, .2)
# 23 Genève
fl(S[23] - .6, 7.6, 'D3 F3 A3', 26); mel(S[23] - .2, B * 1.9, CEL, STEIN, 48); mel(O(23, 'ber') - .2, B * 1.7, FELE, 'A4:2 Bb4:1 D5:3 Bb4:2 A4:1 F4:3', 46); folkemengde(O(23, 'mange') - .2, O(23, 'ingen'), .008); [(bank(O(23, 'ingen') - .4 + i * .17, .35, .3), n(O(23, 'ingen') - .4 + i * .17, .5, HARPE, x, 34)) for i, x in enumerate('D5 Bb4 A4 F4 E4 D4 Bb3 A3 F3'.split())]
# 24 steinen som bytte
a = S[24] - .3; drag(a, O(24, 'steinen') + 1.5, .022); bank(O(24, 'steinen') + 1.5, 1.6); groove(a, O(24, 'nå') - .3, 'd b f', 38, .7, 22); mel(O(24, 'den') - .1, B, FELE, STEIN, 48); [n(O(24, 'aksum') + i * .13, 1, KLOKKE, x, 28) for i, x in enumerate('D5 F5 A5 D6 F6 A6'.split())]; a = O(24, 'nå') - .1; [(svisj(a + i * .14, .7, .022, 200, 1800, -.6 + .3 * i)) for i in range(5)]; treff(a + .4, 'a', 54); mel(a + .3, B * 1.3, HORN, 'A3:1 D4:2 E4:1 F4:3 E4:4', 48); fl(a, 3, 'A2 E3 Bb3', 30)
# 25 frihet
groove(S[25] - .5, O(25, 'bare') - .3, 'd f D D', 44, 1.3, 26); marsj(O(25, 'driver') - .5, O(25, 'driver') + 2.6, .02, .5); mel(S[25], B, HORN, STEIN2, 46); a = O(25, 'fritt') - .5; treff(a, 'D', 56); mel(a, B, FELE, HJEM, 54); folkemengde(a, a + 2.2, .014); a = O(25, 'bare') - .2; n(a, 2.4, CEL, 'D3 A3', 34); mel(a, B * 1.4, HARPE, 'A4:2 F4:1 E4:3', 42)
# 26 ventetida og flyet
a, b = O(26, 'tiår') - .4, O(26, '2005') - .3; [(F.legg(t, F.slag(.03, 2200, 7000, 120), .014), n(t, .3, PIZZ, x, 36)) for t, x in zip(np.arange(a, b, .18), 'D4 A3 F4 A3 E4 A3 D4 A3 F4 A3 E4 A3 '.split() * 4)]; fl(S[26] - .1, b - S[26], 'D3 A3', 26); mel(S[26], B * 1.6, CEL, STEIN, 44); q = np.arange(int(5 * SR)) / SR; x = filt(r.standard_normal(len(q)), 120, 1500); F.legg(b - .4, x / x.std() * np.interp(q, [0, 1.6, 3, 5], [0, 1, .6, 0]), .016, .1); treff(b + .1, 'D', 54); groove(b + .1, E[26] + .1, 'D B A', 44, 1.1, 28); mel(b + .1, B, FELE, HJEM, 54)
p0 = E[26] + .1; [(bank(p0 + 1.0 + i * 1.05, 1.7), treff(p0 + 1.0 + i * 1.05, c, 54 + 3 * i), svisj(p0 + i * 1.05, .9, .02)) for i, c in enumerate('BAD')]; mel(p0, B, HORN, 'D4:5 E4:5 F#4:5 A4:8', 52); folkemengde(p0 + 3, S[27] + .6, .016); opp(p0 + 3.1, .07, 44, 'D4 F#4 A4 D5 F#5 A5')
# 27 slutt
a = S[27] - .2; [n(a + .3 + i * .24, 1.4, KLOKKE, x, 32) for i, x in enumerate('D5 E5 F#5 A5 B5 D6 E6 F#6 A6 D7'.split())]; groove(a, SL - 3.0, 'D B D A', 42, 1, 30); mel(a + .2, B, FELE, HJEM + ' ' + HJEM2, 54); fl(a, 7.6, 'D4 F#4 A4', 28, KOR); [plopp(O(27, 'hva') + i * .2, 400 + 70 * i, .022) for i in range(3)]; n(SL - 3.0, 2.8, SLO, 'D3 A3 F#4', 42); n(SL - 3.0, 2.8, BAS, 'D2', 42); n(SL - 3.0, 2.8, KOR, 'A4 D5', 32); blinke(SL - 2.9, 38, 'A5 D6 F#6'); tromme(SL - 3.0, True, 1.4)
if __name__ == '__main__':
    mus = F.orkester(sys.argv[2]); st_, env = F.stemme(sys.argv[1], R); F.miks(mus, st_, env, sys.argv[3], [('steinen', 0, S[4]), ('riket', S[4], S[8]), ('korset', S[8], S[13]), ('avtalen', S[13], S[18]), ('adwa', S[18], S[22]), ('hjem', S[22], SL)])
