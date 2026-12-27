"""Musikk og effekter til Swahilikysten. Lett puls i 12/8, 108 slag i minuttet: marimba, kalimba og håndtrommer, med en tverrfløyte som er vinden.
Temaet går oppover (G A C D E). Når vinden snur, går det baklengs. Nyskrevet, og etterligner ingen bestemt tradisjon. Trommene tier når menneskene blir solgt og når byen tømmes."""
import json, sys, numpy as np; from pathlib import Path
H = Path(__file__).resolve().parent; sys.path.insert(0, str(H.parent.parent / 'motor')); import lyd as M; from lyd import *
d = json.load(open(H / 'data/tidslinje.json')); W = json.load(open(H / 'data/ord.json')); R, SL = d['replikker'], d['slutt']; F = Film(SL, 23); n, mel, r = F.n, F.mel, F.r; B = 60 / 108; T3 = B / 3
A = [x['start'] for x in R]; E = [x['slutt'] for x in R]
def O(i, w, k=0): return A[i] + [x for x in W[i] if x[0].startswith(w)][k][1]
MAR, KAL, FLO, GIT, BA = 'marimba kalimba floyte nylon kbass'.split(); EGNE = {MAR: (12, .85, -.25), KAL: (108, .7, .3), FLO: (73, .5, .1), GIT: (24, .55, -.1), BA: (32, .95, .05)}
AK = {'C': ('C4 E4 G4 C5', 'C2 G2'), 'F': ('C4 F4 A4 C5', 'F2 C2'), 'G': ('B3 D4 G4 B4', 'G2 D2'), 'Am': ('C4 E4 A4 C5', 'A2 E2'), 'Dm': ('D4 F4 A4 D5', 'D2 A2'), 'Em': ('B3 E4 G4 B4', 'E2 B2')}
TEMA = 'G4:.67 A4:.33 C5:1 D5:.67 E5:.33 G5:2'; SNUDD = 'G5:.67 E5:.33 D5:1 C5:.67 A4:.33 G4:2'; HJEM = 'E5:.67 D5:.33 C5:1 A4:.67 G4:.33 C5:2'; MOLL = 'E5:1 D5:.67 C5:.33 B4:1 A4:3'
def tromme(t, h, g): F.dunk(t, g, h, h * .72, .35); F.legg(t, F.slag(.05, 300, 2600, 60), g * .35, .15)
def rist(t, g=.0045): F.legg(t, F.slag(.06, 4500, 11000, 55), g, .35)
def groove(t, til, aks, v=48, tr=1, kal=1, flate=0):
    k = 0
    while t < til - .12:
        ak, bas = AK[aks[(k // 4) % len(aks)]]; x = ak.split(); q = k % 4; n(t, B * .9, BA, bas.split()[0 if q < 2 else 1], v + (8 if q == 0 else 0))
        for j, i in ((0, 0), (1, 2), (2, 1)): n(t + j * T3, .22, MAR, x[(i + q) % 4], v - 6 - 6 * (j > 0))
        if kal and q % 2: n(t + T3 * 2, .5, KAL, x[3], v - 6); n(t + B, .5, KAL, x[2], v - 12)
        if flate and q == 0: n(t, B * 4.1, SLO, ' '.join(x[:3]), flate)
        if tr: q % 2 == 0 and tromme(t, 78, .030); tromme(t + T3 * 2, 170, .014); q % 2 and tromme(t, 120, .020); [rist(t + j * T3, .0045 if j else .003) for j in range(3)]
        t += B; k += 1
def svisj(t, d_=.8, g=.02): x = F.slag(d_, 350, 3800, .1); F.legg(t, x * np.sin(np.pi * np.linspace(0, 1, len(x))) ** 2, g)
def plopp(t, h, g=.018, p=0): q = np.arange(int(.13 * SR)) / SR; F.legg(t, np.sin(2 * np.pi * np.cumsum(h * (1 + 5 * q)) / SR) * np.exp(-q * 24), g, p)
def bank(t, g=1.0): F.legg(t, F.slag(.12, 180, 2000, 34), .05 * g); F.dunk(t, .08 * g, 115, 60, .5)
def klirr(t, g=.012, p=0): q = np.arange(int(.5 * SR)) / SR; F.legg(t, sum(np.sin(2 * np.pi * f * q) * a * np.exp(-q * z) for f, a, z in ((2350, 1, 11), (3720, .6, 15), (5210, .4, 20))), g, p)
def ark(t, g=.018): F.legg(t, F.slag(.26, 1500, 8000, 12), g, r.uniform(-.4, .4))
def treff(t, ak='C', v=58): n(t, .5, GIT, AK[ak][0], v); n(t, .4, MAR, AK[ak][0], v); tromme(t, 78, .045)
def kanon(t, g=.05): F.dunk(t, g * 1.6, 70, 30, 1.2); F.legg(t, F.slag(.5, 60, 900, 7), g)
FA = [E[3] + .15, A[6] - .75, E[7] - .1, A[9] - 1, E[15] + .3, E[17] - .35, A[20] - .9, A[22] - 1.25, E[23] - .05, A[26] - 1.5, E[26], E[28] + .05]; [svisj(t, 1.1, .024) for t in FA]
# hav og måker hele veien, svakere når kartet vises
F.sus(180, 1400, .010, (0, 1), (E[3], 1), (A[4] + 1, .25), (A[6] - .5, .3), (A[6], 1.2), (E[7], 1.2), (A[8] + .5, .25), (A[9] - .5, .9), (E[15], .9), (A[16], .3), (A[18], .9), (A[20] - .5, .8), (A[20], .2), (A[22] - 1, .3), (A[22], 1.1), (A[26], 1), (A[27], .2), (A[29], .5), (A[29] + .8, 1.1), (SL, 1), bob=.35); [F.maake(t, p) for t, p in ((.8, -.5), (A[1] + 1, .4), (A[2] + 3, -.3), (A[9] + .5, .5), (A[14] + .5, -.4), (A[22] + 1, .5), (A[26] + 1.5, -.4), (A[29] + 1.5, .5))]
# vinden
F.sus(300, 1100, .012, (0, 0), (A[4] - .5, 0), (A[4], .7), (O(4, 'snur') - .1, 1.3), (O(4, 'snur') + .4, .5), (O(5, 'vinteren'), .8), (O(5, 'snur'), 1.4), (E[5], .7), (O(6, 'gjør') - .2, .2), (O(6, 'gjør'), 1.5), (O(7, 'hard') - .15, 1.2), (O(7, 'hard'), 0), (O(7, 'snur') - .45, 0), (O(7, 'snur'), 1.7), (E[7] + .5, 1), (A[8], .5), (A[9] - .5, .4), (A[9], 0), (O(25, 'bestemmer') - .4, 0), (O(25, 'forsvinner'), 1.6), (A[26] - .6, 1), (A[26], .2), (A[27], 0), (O(29, 'ventet') - .3, 0), (O(29, 'ventet') + .6, 1.2), (SL, .8), bob=.6)
# 0-3 øya
n(.2, 4, SLO, 'C3 G3 E4', 28); mel(.5, B, FLO, TEMA, 46); groove(A[0] + .5, E[0], ['C', 'F', 'C', 'G'], 44, 1, 1, 20); F.klukk(.3, 3, 9); plopp(O(0, 'ibn') - .1, 420); [plopp(O(0, 'gjennom') + .2 + i * .25, 380 + 60 * i, .012) for i in range(5)]
groove(A[1], E[2], ['C', 'Am', 'F', 'G'], 50, 1, 1, 24); [bank(O(1, 'hus') + i * .12, .45) for i in range(8)]; treff(O(1, 'moské') - .1, 'F'); [svisj(O(1, 'havn') + i * .22, .6, .013) for i in range(4)]; treff(O(2, 'kilwa') - .1, 'C', 66); mel(O(2, 'kilwa') + .3, B, FLO, TEMA, 50); mel(O(2, 'verden'), B, KAL, HJEM, 54); groove(E[2], A[3] - .3, ['F', 'G', 'C'], 52, 1, 1, 26)
groove(A[3], O(3, 'så') - .2, ['Am', 'Dm'], 42, 0, 1); [(plopp(O(3, w) - .45, h, .026), n(O(3, w) - .45, .3, PIZZ, x, 54)) for w, h, x in (('hær', 300, 'A3 E4'), ('land', 360, 'C4 G4'), ('gull', 430, 'D4 A4'))]; ark(O(3, 'gull') + .1); treff(O(3, 'hvordan') + .1, 'G', 60); [klirr(O(3, 'hvordan') + .3 + i * .17, .007, r.uniform(-.6, .6)) for i in range(8)]
# 4-5 vinden snur: temaet, og så baklengs
n(A[4] - .4, 3, KOR, 'C4 G4', 30); groove(A[4], E[4], ['C', 'F', 'G'], 46, 1, 1, 22); treff(O(4, 'monsunen') - .15, 'F'); mel(O(4, 'indiahavet'), B * .7, FLO, TEMA, 44); mel(O(4, 'snur') - .1, B * .8, FLO, SNUDD, 54)
groove(A[5], O(5, 'vinteren'), ['C', 'G'], 50, 1, 1, 24); mel(A[5] + .2, B * .9, FLO, TEMA, 54); treff(O(5, 'vinteren') + .1, 'Am'); groove(O(5, 'vinteren') + B * .6, A[6] - .6, ['Am', 'Em'], 50, 1, 1, 24); mel(O(5, 'snur'), B * .9, FLO, SNUDD, 54); plopp(A[5] + .1, 500)
# 6-7 om bord
groove(A[6], O(6, 'gjør') - .15, ['F', 'C'], 46); plopp(O(6, 'dhower') - .1, 350); ark(O(6, 'store'), .035); ark(O(6, 'trekantede'), .028); t = O(6, 'gjør') - .1; F.dunk(t, .08, 80, 40, .7); treff(t, 'C', 66); groove(t + B * .5, O(7, 'hard') - .15, ['C', 'F', 'G', 'C'], 54, 1, 1, 26); mel(t + .1, B * .8, FLO, TEMA, 54)
bank(O(7, 'hard') - .05, 2); n(O(7, 'hard'), 1.3, BA, 'A1', 62); [n(O(7, 'du') + i * B, .2, PIZZ, x, 46) for i, x in enumerate('A3 C4 E4 A4'.split())]; ark(O(7, 'snur') - .4, .05); treff(O(7, 'snur') - .4, 'Am', 66); mel(O(7, 'snur') - .3, B * .7, FLO, SNUDD, 56)
# 8 året går
groove(A[8], E[8], ['Am', 'F', 'C', 'G'], 48, 1, 1, 20); t0 = O(8, 'mai') + .5; t1 = O(8, 'november') + .1; [(ark(t0 + (t1 - t0) * (i + .4) / 6, .03), n(t0 + (t1 - t0) * (i + .4) / 6, .4, KAL, x, 58)) for i, x in enumerate('G5 E5 D5 C5 A4 G4'.split())]; groove(E[8] + .1, A[9] - .6, ['F', 'G', 'C'], 54, 1, 1, 28); mel(E[8] + .2, B, FLO, HJEM, 56)
# 9-10 fast i havna, så går livet i gang
groove(A[9], O(9, 'hva') - .2, ['C', 'F'], 44); t = O(9, 'hva'); k = 0
while t < E[9]: F.legg(t, F.slag(.04, 900, 4000, 80), .02); n(t, .2, PIZZ, 'A3' if k % 2 else 'E4', 44); t += B; k += 1
[(bank(O(10, w) + dt, 1.0), treff(O(10, w) + dt, a, 58)) for w, dt, a in (('hus', -.3, 'C'), ('forretninger', -.2, 'F'), ('gifter', -.2, 'G'), ('barn', -.25, 'C'))]; [klirr(O(10, 'forretninger') + i * .14, .010) for i in range(3)]; vil = O(10, 'gifter'); [n(vil + i * .07, 1.0, KAL, x, 52) for i, x in enumerate('G4 B4 D5 G5 B5'.split())]; mel(O(10, 'barn') + .1, B * .8, KAL, HJEM, 56); [bank(A[10] + .1 + i * .11, .35) for i in range(4)]
# 11-13 språket
groove(A[11], O(12, 'swahili') - .4, ['F', 'C', 'Dm', 'G'], 46, 1, 0, 20); mel(O(11, 'folk') + .2, B * .8, MAR, 'C5:.33 C5:.33 E5:.33 G5:.67 E5:.33 C5:1', 58); mel(O(11, 'kjøpmennene') + .2, B * .8, GIT, 'A4:.5 B4:.5 C5:.5 B4:.5 A4:1', 60); plopp(O(11, 'afrikanske') - .3, 380, .02, .4); plopp(O(11, 'arabiske') - .4, 460, .02, -.4)
t = O(12, 'swahili') - .1; treff(t, 'C', 68); svisj(t - .5, .5, .02); mel(t + .1, B * .8, MAR, TEMA, 58); mel(t + .1, B * .8, FLO, TEMA, 50); groove(t + B, E[12], ['C', 'F', 'G'], 50, 1, 1, 24); [plopp(O(12, 'lånte') - .2 + i * .06, 500 + 60 * i, .014) for i in range(4)]
groove(A[13], O(13, 'ingen') - .3, ['F', 'C'], 54); [bank(A[13] + .3 + i * .22, .22) for i in range(8)]; treff(O(13, 'hakuna') - .1, 'G', 60); t = O(13, 'ingen') - .15; bank(t, 2.2); F.legg(t, F.slag(.09, 500, 1600, 40), .09); [klirr(t + .15 + i * .13, .008) for i in range(5)]; groove(t + .7, A[14] - .2, ['C', 'G', 'C'], 54); mel(t + .7, B * .8, KAL, HJEM, 60)
# 14-15
groove(A[14], O(14, 'kystkysten') - .3, ['Am', 'Dm', 'F', 'G'], 44, 1, 1, 18); [plopp(O(14, 'arabiske') - .2 + i * .09, 360 + 40 * i, .018) for i in range(5)]; t = O(14, 'kystkysten') + .1; bank(t, 1.8); treff(t, 'C', 66); bank(t + .3, .6); mel(t + .5, B * .7, MAR, HJEM, 60); groove(t + B, A[15] - .2, ['F', 'C'], 50); F.sus(300, 3000, .016, (0, 0), (A[14], 0), (A[14] + 1.3, 1), (A[14] + 2.4, .1), (A[14] + 6.5, 1), (A[15], .1), (SL, 0))
groove(A[15], E[15] + .4, ['Am', 'F', 'C', 'G'], 46, 1, 1, 26); n(A[15] + .3, 3, KOR, 'A3 E4', 30); klirr(O(15, 'krig') - .3, .02); bank(O(15, 'krig') + .9, .7); plopp(O(15, 'handel') - .2, 430); plopp(O(15, 'giftermål') - .2, 520); klirr(O(15, 'giftermål'), .012)
# 16-17 byene
t0 = A[16] + .1; t1 = O(16, 'handelsbyer') + .5; [(plopp(t0 + (t1 - t0) * i / 33, 260 + 14 * i, .013, -.4 + i * .024), i % 3 == 0 and n(t0 + (t1 - t0) * i / 33, .2, MAR, [48 + [0, 2, 4, 7, 9][(i // 3) % 5] + 12 * (i // 15)], 50)) for i in range(34)]; groove(t1 + .2, O(16, 'rivaler') - .4, ['C', 'F', 'G'], 46); [n(O(16, 'hver') + i * .28, .5, HORN, x, 46) for i, x in enumerate('C4 E4 G4 C5'.split())]
t = O(16, 'rivaler') - .4; [n(t + i * T3, .15, GIT, 'E4 F4 B4' if i % 2 else 'D4 G#4', 56) for i in range(int((O(16, 'venner') - .4 - t) / T3))]; treff(O(16, 'venner') - .1, 'C', 64); groove(A[17], O(17, 'midt') - .3, ['C', 'F'], 50, 1, 1, 22); treff(O(17, 'rikest') - .1, 'G', 62); [klirr(O(17, 'rikest') + i * .1, .008) for i in range(4)]; bank(O(17, 'gull') + .1, .9); t = O(17, 'midt') - .3; svisj(t, 1, .02); treff(t + .8, 'C', 64)
# 18 varene
groove(A[18], E[18], ['C', 'F', 'Am', 'G'], 56, 1, 1, 26); mel(O(18, 'gull') - .3, B * .8, FLO, TEMA, 50); mel(O(18, 'silke') - .3, B * .8, FLO, SNUDD, 50); [klirr(O(18, 'gull') + i * .42, .007, .3) for i in range(5)]; [plopp(O(18, 'silke') + i * .48, 420 + 50 * (i % 3), .010, .3) for i in range(8)]
# 19 stille: bare en lav tone og en cello
n(A[19] - .1, A[20] - A[19] - .8, BA, 'A1', 34); n(A[19], A[20] - A[19] - 1, SLO, 'A2 E3', 26); mel(O(19, 'mennesker') - .2, B * 1.7, CEL, 'A3:1 C4:1 B3:1 E3:2 F3:1 E3:2', 46); [F.legg(O(19, 'også') + i * 1.0, F.slag(.1, 90, 500, 30), .012) for i in range(6)]
# 20-21 mynter, palass, porselen
groove(A[20], E[20], ['F', 'C', 'G', 'C'], 50, 1, 1, 24); [(bank(A[20] + .1 + i / 1.9, .8), klirr(A[20] + .14 + i / 1.9, .016)) for i in range(int((O(20, 'palass') - .5 - A[20]) * 1.9) + 1)]; [bank(O(20, 'palass') - .5 + i * .15, .9) for i in range(3)]; [n(O(20, 'hundre') - .35 + i * .055, .25, KAL, [60 + [0, 2, 4, 7, 9][i % 5] + 12 * (i // 5)], 44) for i in range(15)]; treff(O(20, 'rom'), 'C', 62)
groove(A[21], O(21, 'rett') - .3, ['Dm', 'G'], 44, 1, 1); t = O(21, 'rett') + .05; bank(t, 1.6); klirr(t, .024); treff(t, 'C', 58); mel(O(21, 'som'), B, KAL, HJEM, 58); n(E[21] + .2, 3.4, SLO, 'C4 G4', 30); mel(E[21] + .9, B * 1.1, FLO, TEMA, 46)
# 22-23 de nye seilene: samme tema i moll, tunge trommer
n(A[22] - .2, 9, TREM, 'A3 E4', 30); [tromme(A[22] + i * B * 2, 62, .055) for i in range(int((E[23] - A[22]) / B / 2))]; treff(O(22, '1498'), 'Am', 56); mel(O(22, 'nye') + .3, B * 1.1, HORN, 'A3:1 C4:.67 B3:.33 A3:1 E4:3', 54); ark(O(22, 'vasco') - .2, .03); groove(O(22, 'vasco'), E[22], ['Am', 'Em'], 42, 0, 0)
groove(A[23], O(23, 'bestemme') - .4, ['F', 'C'], 44, 0, 1); n(O(23, 'bestemme') - .3, 3.0, HORN, 'A3 C4 E4', 52); bank(O(23, 'bestemme') + .3, 1.6); [plopp(O(23, 'bestemme') + .5 + i * .07, 300 + 20 * i, .012, -.5 + i * .12) for i in range(9)]; t = O(23, 'kanoner') - .45; [bank(t + i * .14, 1.4) for i in range(5)]; n(t, 1.6, BA, 'E1', 66); n(t, 1.4, HORN, 'E3 G#3 B3', 56)
# 24-25 nesten ingen, og så forsvinner alt
[n(A[24] + i * B, .2, PIZZ, x, 48) for i, x in enumerate('A3 C4 B3 D4'.split())]; plopp(O(24, 'hær') - .2, 240, .03); n(O(24, 'hær') - .3, 1.6, TREM, 'A3 D#4', 34)
t = O(25, 'tar') - .1; treff(t, 'Am', 60); [tromme(A[25] + i * B * 2, 62, .045) for i in range(4)]; n(A[25], O(25, 'levde') - A[25] - .4, HORN, 'A2 E3', 44); ark(t, .03); groove(O(25, 'levde') - .2, O(25, 'når') - .1, ['F', 'C'], 44, 1, 1, 22); [klirr(O(25, 'levde') + i * .1, .006, r.uniform(-.6, .6)) for i in range(9)]
t = O(25, 'bestemmer') - .3; n(t, A[26] - t - .6, SLO, 'A2 E3 C4', 34); mel(t, B * 1.6, CEL, 'E4:1 D4:1 C4:1 B3:1 A3:4', 54); mel(E[25] + .2, B * 1.5, FLO, 'E5:1 D5:1 A4:3', 40); [klirr(O(25, 'forsvinner') + .2 + i * .12, .007, -.5 + .05 * i) for i in range(12)]
# 26-28 det som ble igjen
groove(A[26] + .1, O(26, 'biter') - .4, ['F', 'C'], 40, 0, 1, 20); [F.legg(A[26] + .2 + i * .35, F.slag(.16, 1500, 7000, 14), .016) for i in range(11)]; t = O(26, 'biter') - .4; klirr(t, .024); treff(t, 'C', 54); mel(t + .2, B * .9, KAL, TEMA, 58); [klirr(O(26, 'porselen') + i * .22, .010) for i in range(3)]
n(O(27, 'helt') - .4, 2.6, SLO, 'D3 A3 F4', 32); bank(O(27, 'helt') - .3, .8); [klirr(O(27, 'små') + i * .08, .009, -.4 + .1 * i) for i in range(9)]; groove(O(27, 'små'), E[27], ['F', 'G'], 50, 1, 1, 24); mel(O(27, 'forteller') - .4, B * .7, FLO, TEMA, 54); [svisj(O(27, 'forteller') - .4 + i * .22, .7, .012) for i in range(4)]
groove(A[28], E[28] + .3, ['C', 'F', 'G', 'C'], 56, 1, 1, 28); [plopp(A[28] + .15 + i * .11, 300 + 25 * (i * 7 % 12), .012, r.uniform(-.6, .6)) for i in range(22)]; treff(O(28, 'hundre') - .1, 'G', 62); mel(O(28, 'millioner'), B * .8, MAR, TEMA, 62)
# 29 kvelden
groove(A[29] + .3, O(29, 'dem') - .3, ['F', 'C'], 46); plopp(O(29, 'hakuna') - .1, 400); n(O(29, 'dem') - .3, 3.4, SLO, 'A3 C4 F4', 34); mel(O(29, 'dem'), B * 1.1, KAL, 'C5:1 A4:.67 G4:.33 A4:1 C5:2', 52); mel(O(29, 'ventet') + .2, B * .8, FLO, SNUDD, 44)
t = O(29, 'språk') - .4; treff(t, 'C', 56); groove(t + B * .5, SL - 2.2, ['C', 'F', 'G', 'C'], 50, 1, 1, 30); mel(t + .2, B, FLO, TEMA, 54); mel(E[29] + .8, B * 1.1, FLO, HJEM, 56); n(SL - 2.3, 2, SLO, 'C3 G3 E4 C5', 40); n(SL - 2.3, 2, BA, 'C2', 48); [n(SL - 2.3 + i * .12, 1.6, KAL, x, 50) for i, x in enumerate('C4 G4 C5 E5 G5'.split())]
mus = F.orkester(sys.argv[2])
for k, (p, niv, pan) in EGNE.items(): M.PROG[k], M.NIV[k], M.PAN[k] = p, niv, pan
eg = {k: F.spill(k, sys.argv[2]) for k in EGNE}; tung = eg[BA]; lett = filt(eg[MAR] + eg[KAL] + eg[FLO] + eg[GIT], 90, 6500, 1); mus = mus + filt(tung, 40, 2400, 1) * .9 + lett * .85 + romklang(lett, 2.4, 4500) * .4
st, env = F.stemme(sys.argv[1], R); u = np.interp(F.t, [0, .4, SL - .9, SL], [0, 1, 1, 0])[:, None]; F.fx *= u
F.miks(mus * u, st, env, sys.argv[3], [('øya', 0, A[4]), ('vinden', A[4], A[9]), ('havna', A[9], A[16]), ('byene', A[16], A[19]), ('solgt', A[19], A[20]), ('palass', A[20], A[22]), ('kanoner', A[22], A[26]), ('ruiner', A[26], A[29]), ('slutt', A[29], SL)])
