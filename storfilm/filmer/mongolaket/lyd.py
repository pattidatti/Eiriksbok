"""Musikk og effekter til Mongolåket. Galopp i d-moll med fele og dyp drone når mongolene rir. Moskva har en liten melodi på hakkebrett,
som begynner forsiktig og ender stor i D-dur. Sølvet klirrer hver gang det flytter seg. Alt er nyskrevet. Musikken stopper mens hærene stirrer på hverandre."""
import json, sys, numpy as np; from pathlib import Path
H = Path(__file__).resolve().parent; sys.path.insert(0, str(H.parent.parent / 'motor')); import lyd as M; from lyd import *
d = json.load(open(H / 'data/tidslinje.json')); W = json.load(open(H / 'data/ord.json')); R, SL = d['replikker'], d['slutt']; F = Film(SL, 37); n, mel, r = F.n, F.mel, F.r; B = 60 / 118
A = [x['start'] for x in R]; E = [x['slutt'] for x in R]
def O(i, w, k=0): return A[i] + [x for x in W[i] if x[0] == w][k][1]
HAK, NYL, KLA, FAG, KB = 'hakkebrett nylon klar fagott kbass'.split(); EGNE = {HAK: (15, .7, -.2), NYL: (24, .75, .25), KLA: (71, .5, -.1), FAG: (70, .6, .2), KB: (32, .95, .05)}
AK = {'d': ('A3 D4 F4 A4', 'D2 A2'), 'g': ('G3 Bb3 D4 G4', 'G2 D2'), 'A': ('A3 C#4 E4 A4', 'A2 E2'), 'C': ('G3 C4 E4 G4', 'C2 G2'), 'F': ('A3 C4 F4 A4', 'F2 C2'), 'D': ('A3 D4 F#4 A4', 'D2 A2'), 'G': ('B3 D4 G4 B4', 'G2 D2'), 'B': ('Bb3 D4 F4 Bb4', 'Bb2 F2')}
MO = 'D4:.75 F4:.25 G4:.5 A4:.5 C5:1 A4:1 G4:.75 A4:.25 F4:.5 G4:.5 D4:2'; BY = 'A4:.5 D5:.5 C5:.5 D5:.5 F5:1 E5:.5 D5:.5 C5:.5 A4:.5 Bb4:.5 C5:.5 D5:2'; DUR = 'A4:.5 D5:.5 C#5:.5 D5:.5 F#5:1 E5:.5 D5:.5 B4:.5 A4:.5 B4:.5 C#5:.5 D5:2'; LUR = 'D3:.5 F3:.5 E3:.5 D3:.5 A3:1 G#3:.5 A3:.5'
def slå(t, h=80, g=.03): F.dunk(t, g, h, h * .7, .3); F.legg(t, F.slag(.05, 250, 2200, 60), g * .3)
def hov(a, b, g=.016):  # galopp
    t = a
    while t < b: k = min(1, (t - a) / .8, (b - t) / .8); [F.legg(t + x, F.slag(.06, 120, 900, 45), g * k * y, r.uniform(-.4, .4)) for x, y in ((0, 1), (.09, .7), (.18, 1.2))]; t += .36
def galopp(t, til, aks, v=44, fl=0):
    k = 0
    while t < til - .1:
        ak, bas = AK[aks[(k // 4) % len(aks)]]; x = ak.split(); n(t, B * .5, KB, bas.split()[0], v + 8); [n(t + y * B, .12, CEL, bas.split()[j % 2].replace('2', '3'), v - 6 + 6 * (j == 0)) for j, y in enumerate((0, .5, .75))]; slå(t, 72, .036); slå(t + B * .5, 110, .014); slå(t + B * .75, 110, .018)
        if fl and k % 4 == 0: n(t, B * 4, SLO, ' '.join(x[:3]), fl)
        t += B; k += 1
def puls(t, til, aks, v=44, fl=0, trom=1, sp=1):
    k = 0
    while t < til - .1:
        ak, bas = AK[aks[(k // 4) % len(aks)]]; x = ak.split(); n(t, B * .7, KB, bas.split()[k % 2], v + 6); n(t + B / 2, .16, NYL, ' '.join(x[1:]), v - 4)
        if sp: [n(t + j * B / 4, .2, HAK, x[(j + k * 3) % 4], v - 10 - 6 * (j % 2)) for j in range(4)]
        if fl and k % 4 == 0: n(t, B * 4, SLO, ' '.join(x[:3]), fl)
        if trom: slå(t, 84 if k % 2 == 0 else 110, .024 if k % 2 == 0 else .013); F.legg(t + B / 2, F.slag(.04, 1400, 5200, 95), .007, .3)
        t += B; k += 1
def svisj(t, d_=.9, g=.02): x = F.slag(d_, 400, 4200, .1); F.legg(t, x * np.sin(np.pi * np.linspace(0, 1, len(x))) ** 2, g)
def plopp(t, h, g=.018, p=0): q = np.arange(int(.13 * SR)) / SR; F.legg(t, np.sin(2 * np.pi * np.cumsum(h * (1 + 5 * q)) / SR) * np.exp(-q * 24), g, p)
def bank(t, g=1.0): F.legg(t, F.slag(.12, 180, 2000, 34), .05 * g); F.dunk(t, .08 * g, 115, 60, .5)
def klirr(t, g=.010, p=0): q = np.arange(int(.4 * SR)) / SR; F.legg(t, sum(np.sin(2 * np.pi * f * q) * a * np.exp(-q * z) for f, a, z in ((2350, 1, 13), (3720, .6, 17), (5210, .4, 22))), g, p)
def solv(a, b, m=12): [klirr(x, r.uniform(.004, .009), r.uniform(-.5, .5)) for x in np.sort(r.uniform(a, b, m))]
def ild(a, b, g=.011): F.sus(200, 1500, g, (0, 0), (max(0, a - .01), 0), (a + .8, 1), (b - .6, 1), (b, 0), (SL, 0), bob=8); [F.legg(x, F.slag(.03, 1500, 7000, 110), g * r.uniform(.5, 1.6), r.uniform(-.5, .5)) for x in r.uniform(a, b, int((b - a) * 9))]
def ark(t, g=.02): F.legg(t, F.slag(.26, 1500, 8000, 12), g)
def treff(t, ak, v=54): n(t, .6, SLO, AK[ak][0], v); n(t, .6, HORN, ' '.join(AK[ak][0].split()[:3]), v - 10); n(t, .6, KB, AK[ak][1].split()[0], v + 8)
def ned(t, v=44): [n(t + i * .15, .28, FAG, x, v) for i, x in enumerate('D3 C#3 C3 A2'.split())]
def opp(t, v=40): [n(t + i * .07, .4, HAK, x, v + i) for i, x in enumerate('D4 F4 A4 D5 F5 A5'.split())]
def saks(t): [F.legg(t + x, F.slag(.1, 2500, 8000, 30), .024) for x in (0, .16, .32)]
drone = lambda a, b, v=30: n(a, b - a, SLO, 'D2 A2 D3', v)
# 0-2 isen
F.sus(300, 1400, .007, (0, 1), (E[2] + 1, 1), (A[3], 0), (SL, 0), bob=.6); drone(.2, O(0, 'over'), 26); mel(.6, B * 1.5, HAK, 'D5:1 C5:.5 A4:.5 Bb4:1 A4:2', 34); g0 = O(0, 'over') - .5; hov(g0, O(2, 'moskva') + 1.2, .018); galopp(g0 + .2, O(2, 'blir'), 'ddgA', 42, 26); mel(A[1], B, FELE, MO, 50); mel(A[2] - .2, B, FELE, MO, 48)
bl = O(2, 'blir'); ild(O(2, 'gir'), A[3] - .2, .012); galopp(bl, E[2] + .4, 'gA', 40, 30); treff(O(2, 'brent') - .1, 'd', 58); treff(O(2, 'moskva') - .05, 'A', 50); drone(E[2], A[3] + .3, 30)
# 3-4 kart og handel
svisj(A[3] - 1.2, 1.3); puls(A[3], E[3] - .3, 'dFCd', 40, 24); mel(O(3, 'denne'), B, HAK, BY, 46); treff(O(3, 'russland') - .1, 'F', 50); plopp(O(3, 'hvordan') - .1, 420, .03)
svisj(A[4] - 1.1); t = O(4, 'slå') - .3; F.legg(t, F.slag(.5, 2500, 9000, 9), .016); treff(t, 'd', 52); s = O(4, 'moskva') - .2; bank(s + .45, 1.0); [klirr(s + .45 + x, .016) for x in (0, .1)]; ned(s, 40); puls(O(4, 'begynte'), E[4] + .5, 'dA', 40); solv(O(4, 'jobbe') - .3, E[4], 5)
# 5 steppen
svisj(A[5] - 1.2, 1.2); puls(A[5], O(5, 'lederen') - .3, 'dCdg', 40, 24, 1, 0); mel(A[5] + .1, B, KLA, MO, 42); hov(O(5, 'gresslettene') - .6, O(5, 'asia') + 2, .010); galopp(O(5, 'lederen') - .3, E[5] + .3, 'dgA', 40, 28); hov(O(5, 'batu') - 1, O(5, 'batu') + .3, .018); treff(O(5, 'batu'), 'd', 54); treff(O(5, 'djengis'), 'g', 58)
# 6 Kyiv
svisj(A[6] - 1); hov(A[6] - .6, A[6] + 1.6, .02); ild(O(6, 'brenner') - .4, O(6, 'etterpå'), .013); [F.legg(A[6] + i * .16, F.slag(.12, 1800, 6000, 22), .009, r.uniform(-.5, .5)) for i in range(14)]; galopp(A[6], O(6, 'etterpå') - .6, 'dgdA', 42, 30); treff(O(6, 'kyiv'), 'g', 54); svisj(O(6, 'etterpå') - .6)
t = O(6, 'ikke') - .1; F.legg(t, F.slag(.45, 800, 6000, 9), .04); bank(t, 1.6); treff(t, 'A', 60); drone(t + .5, E[6], 28); [plopp(O(6, 'herskerne') - .35 + i * .17, 300 + 50 * i, .018, -.6 + .2 * i) for i in range(7)]
# 7 tronen
svisj(A[7] - .7); puls(A[7], O(7, 'hvis') - .2, 'dgdA', 38, 0, 1, 0); [n(A[7] + i * .12, .1, PIZZ, 'A4' if i % 2 else 'Bb4', 26) for i in range(16)]; t = O(7, 'beholde') - .3; opp(t); treff(t + .3, 'F', 46); [slå(O(7, 'hvis') - .2 + x, 70, .05) for x in (0, .35, .7, 1.05)]; mel(O(7, 'hvis') - .1, B * .9, FAG, LUR, 50); solv(O(7, 'skatt') - .2, E[7] + .5, 9)
# 8-9 Saraj
svisj(A[8] - .7); drone(A[8], E[8], 28); mel(A[8] + .1, B, FELE, MO, 44); treff(O(8, 'khan'), 'd', 50); [bank(O(8, 'byen') + i * .14, .5) for i in range(3)]; F.klukk(O(8, 'volga') - .5, E[8] + .6, 14)
galopp(O(9, 'må') - .3, O(9, 'lov') - .4, 'dCgA', 36, 22); hov(O(9, 'må') - .2, O(9, 'lov'), .012); [n(O(9, 'ri') - .4 + i * .22, .3, KLOKKE, x, 26) for i, x in enumerate('D5 E5 F5 G5 A5 C6 D6 E6 F6 G6'.split())]; svisj(O(9, 'lov') - .5)
n(O(9, 'lov'), 2.2, SLO, 'D3 G3 Bb3', 26); t = O(9, 'brev') - .3; ark(t); opp(t, 42); treff(t + .4, 'D', 46); t = O(9, 'tilbake') - .3; svisj(t, .4, .04); ark(t, .03); ned(t + .3, 50); mel(t + 1.1, B, FAG, LUR, 46); [bank(t + .7 + i * .63, .5) for i in range(4)]
# 10 åket
svisj(A[10] - 1.2, 1.2); puls(A[10], E[10] + .4, 'ddgA', 40, 28, 1, 0); mel(A[10] + .2, B * 1.1, FAG, 'D3:1 A2:1 D3:1 F3:1 E3:1 A2:1 D3:2', 50); treff(O(10, 'mongolåket') - .1, 'd', 56); bank(O(10, 'åk') + .5, 1.2); [F.dunk(A[10] + i * B * 2, .05, 60, 40, .4) for i in range(9)]; F.stonn(O(10, 'oksene'), 95, 1.1, .02, .3)
# 11-13 fire fyrster
svisj(A[11] - 1); puls(A[11], O(11, 'khanen') - .1, 'dA', 34, 0, 1, 0); n(O(11, 'lurt') - .4, .5, KLOKKE, 'A5 D6', 40); t = O(11, 'én') - .3; svisj(t, .6, .03); bank(t + .7, 2.0); solv(t + .7, t + 1.3, 6); mel(O(11, 'khanen'), B * .8, FAG, LUR, 46)
puls(A[12], E[12], 'dgdA', 36, 0, 1, 0); ned(O(12, 'straff') - .1, 50); mel(O(12, 'hvem'), B, KLA, 'D5:.5 C5:.5 A4:1 G4:.5 F4:.5 E4:1', 42); [slå(O(12, 'kreve') + i * .25, 130, .02) for i in range(8)]
t = O(13, 'tenk'); opp(t, 40); puls(t, A[14] - .4, 'dFCdFC', 42, 24); mel(O(13, 'du'), B, HAK, BY, 48); [klirr(O(13, 'bestemmer') + i * .42, .016) for i in range(3)]; solv(O(13, 'sølvet') - .3, E[13] + .4, 34); mel(O(13, 'sølvet'), B, FELE, BY, 42)
# 14-15 Tver
svisj(A[14] - .7); puls(A[14], O(14, 'moskva') - .1, 'FC', 44, 28); mel(A[14], B, KLA, 'F4:.5 A4:.5 C5:1 A4:.5 C5:.5 F5:1', 46); galopp(O(14, 'moskva'), E[14] + .3, 'dgA', 38, 26); [n(O(14, 'rival') - .4 + i * .3, .28, HORN, x, 44) for i, x in enumerate('D4 Eb4 D4 Eb4 D4 Eb4 D4 Eb4'.split())]; solv(O(14, 'rival'), E[14] + .5, 10); treff(O(14, 'tver') - .05, 'g', 52)
svisj(A[15] - .6); t = O(15, 'opprør') - .5; F.sus(300, 1300, .012, (0, 0), (t - .1, 0), (t + .4, 1), (t + 2.6, 1), (t + 3.2, 0), (SL, 0), bob=7); galopp(t, O(15, 'da') - .1, 'dA', 42, 24); mel(t, B * .7, FELE, 'D5:.5 E5:.5 F5:.5 E5:.5 D5:.5 C5:.5 A4:1 D5:.5 E5:.5 F5:1', 46); t = O(15, 'da') - .2; hov(t, E[15] + .3, .02); galopp(t, O(15, 'knuser') - .1, 'dgdA', 46, 32); mel(t + .2, B, HORN, MO, 50); t = O(15, 'knuser') - .1; bank(t, 3); F.legg(t, F.slag(1.4, 100, 1800, 3), .05); treff(t, 'd', 66); ild(t, A[16] - .6, .014); drone(t + .6, A[16] - .6, 32)
# 16-17 Kalita
svisj(A[16] - 1.3, 1.3); puls(A[16], O(16, 'kalita') - .2, 'dFCd', 40, 22); mel(A[16] + .1, B, HAK, BY, 48); t = O(16, 'kalita') - .1; treff(t, 'F', 54); solv(t, A[17] - .3, 26); puls(t + .4, A[17] - .5, 'FC', 42, 24); treff(O(16, 'pengesekken') - .1, 'd', 56); bank(O(16, 'pengesekken'), 1)
t = O(17, 'jakter') - .4; e_ = O(17, 'mynt'); [n(t + i * B / 4, .12, PIZZ, x, 42) for i, x in enumerate(('D4 F4 A4 F4 E4 G4 Bb4 G4 ' * 4).split()) if t + i * B / 4 < e_ - .1]; [klirr(t + i * .2, .010, -.4 + .07 * i) for i in range(int((e_ - t) / .2))]; bank(e_, 1.6); klirr(e_, .02); treff(e_, 'A', 52); puls(O(17, 'khanen') - .1, E[17] + .1, 'FCd', 42, 24); mel(O(17, 'khanen'), B, KLA, 'F4:.5 A4:.5 C5:1 D5:.5 C5:.5 A4:1 F4:1', 44); [plopp(O(17, 'familie') - .3 + i * .25, 420 + 90 * i, .024) for i in range(2)]
# 18 sølvet
svisj(A[18] - .7); puls(A[18], E[18] + .2, 'dCFd', 42, 26); solv(A[18] - .3, E[18] + .5, 46); mel(A[18] + .1, B, FELE, BY, 46); [n(O(18, 'noe') - .2 + i * .16, .3, HAK, x, 42 + i) for i, x in enumerate('D4 F4 A4 D5 F5 A5 D6'.split())]
# 19 klagen
svisj(A[19] - .6); [n(A[19] + i * .17, .14, KLA, x, 44) for i, x in enumerate('A4 Bb4 A4 Bb4 G4 A4 Bb4 C5 A4'.split())]; t = O(19, 'khanens') - .3; bank(t, 2.6); treff(t, 'g', 64); n(t, 2.0, TREM, 'D3 G3 Bb3', 42); n(t, 2, FAG, 'G2', 56); [F.legg(O(19, 'idé') + .1 + i * .11, F.slag(.05, 250, 1300, 60), .016, -.2 - .07 * i) for i in range(9)]
# 20 kirken
svisj(A[20] - .7); puls(A[20], O(20, 'nå') - .2, 'FCdF', 38, 26, 1, 0); n(A[20], 3.0, KOR, 'F3 A3 C4', 34); [F.legg(A[20] - .3 + i * .28, F.slag(.09, 200, 900, 34), .014) for i in range(10)]; [F.klokke(O(20, 'moskva') + i * .7, .035, .1) for i in range(3)]; bank(O(20, 'moskva') + .5, 1.4); solv(O(20, 'pengene') - .5, O(20, 'pengene') + 1, 18); t = O(20, 'kirken', 1) - .2; [F.klokke(t + i * .8, .04) for i in range(4)]; n(t, 3.6, KOR, 'D4 F#4 A4', 42); n(t, 3.6, SLO, 'D3 A3 F#4', 38); n(t, 3.6, KB, 'D2', 46); mel(t, B, HORN, 'A3:.5 D4:.5 C#4:.5 D4:.5 F#4:1 E4:.5 D4:.5 A4:2', 46)
# 21-22 Don og brannen
svisj(A[21] - 1.3, 1.3); hov(A[21] - .5, E[21] + 1, .018); galopp(A[21], O(21, 'og') - .1, 'dFCgA', 44, 28); mel(A[21] + .2, B, HORN, BY.replace('5', '4'), 46); mel(O(21, 'dmitrij'), B * .9, FELE, MO, 48); t = O(21, 'møter'); [F.legg(t + x, F.slag(.2, 2200, 8000, 18), .016, r.uniform(-.3, .4)) for x in np.sort(r.uniform(0, 2.4, 11))]; t = O(21, 'vinner') - .2; treff(t, 'D', 66); opp(t, 48); bank(t, 1.4)
svisj(A[22] - .6); drone(A[22], O(22, 'de', 1), 34); ned(A[22] + .3, 44); hov(A[22] - .4, O(22, 'brenner'), .02); t = O(22, 'brenner') - .3; bank(t, 2); treff(t, 'g', 60); ild(t, A[23] - .6, .014); galopp(t + .3, O(22, 'og') - .1, 'gA', 40, 30); mel(O(22, 'byen'), B * 1.2, FELE, 'D5:1 C5:.5 A4:.5 Bb4:1 A4:2', 42); n(O(22, 'og'), 3.0, SLO, 'D3 F3 A3', 28); bank(O(22, 'bøye') + .4, .6)
# 23-25 arven
svisj(A[23] - .8); [F.legg(A[23] + i * .12, F.slag(.07, 2500, 7000, 40), .005, -.1) for i in range(int((O(23, 'lager') - A[23]) / .12))]; [n(A[23] + i * B, .2, PIZZ, x, 36) for i, x in enumerate('D3 A3 D3 A3 D3 A3 E3 A3 D3 A3'.split()) if A[23] + i * B < O(23, 'lager') - .9]; ned(O(23, 'kjedeligere'), 40); t = O(23, 'lager') - .8; ark(t, .03); puls(t, E[23] + .1, 'FCd', 40, 22); opp(t + .3, 40); bank(t + 1.7, 1.4)
svisj(A[24] - .6); [(saks(O(24, w, k) - .5), bank(O(24, w, k) + .05, 1.0), n(O(24, w, k) + .05, .5, FAG, x, 50)) for w, k, x in (('delte', 0, 'D3'), ('bitene', 0, 'C3'), ('mindre', 0, 'Bb2'), ('mindre', 1, 'A2'))]; puls(A[24], E[24] + .2, 'dgA', 36, 0, 1, 0)
svisj(A[25] - .5); t = O(25, 'eldste') - .2; puls(A[25], O(25, 'naboene') - .2, 'FC', 42, 26); opp(t, 46); treff(t + .1, 'F', 54); t = O(25, 'naboene') - .3; [(F.legg(t + i * .45, F.slag(.16, 1200, 6000, 20), .02, .4), n(t + i * .45, .3, PIZZ, x, 42)) for i, x in enumerate('A4 G4 F4 E4'.split())]; t = O(25, 'moskva') - .2; bank(t, 1.4); treff(t, 'D', 58); puls(t + .3, A[26] - 1.3, 'DG', 42, 28); mel(t + .2, B, HAK, DUR, 50)
# 26 riket rakner
svisj(A[26] - 1.3, 1.2); puls(A[26], O(26, 'pesten') - .2, 'dgdA', 38, 24, 1, 0); [n(O(26, 'krangler') - .2 + i * .14, .12, FAG, x, 50) for i, x in enumerate('D3 A2 E3 A2 F3 A2 E3 A2 D3 A2'.split())]; t = O(26, 'pesten') - .1; n(t, 2.2, TREM, 'D3 G#3', 36); [plopp(t + i * .045, 180 + (i * 37) % 90, .010, r.uniform(-.6, .6)) for i in range(30)]; t = O(26, 'saraj'); bank(t, 1.4); ild(t, A[27] - .6, .012); t = O(26, 'riket') - .5; [n(t + i * .11, .3, FI, [86 - i], 38) for i in range(24)]; F.legg(t, F.slag(2.6, 1500, 6000, .6), .010)
# 27-29 Ugra
svisj(A[27] - .6); F.sus(300, 1400, .006, (0, 0), (A[27] - .4, 0), (A[27] + .4, 1), (E[29] + .6, 1), (A[30], 0), (SL, 0), bob=.5); puls(A[27], O(27, 'i') - .2, 'dA', 38, 0, 1, 0); t = O(27, 'slutter') - .1; bank(t, 1.4); treff(t, 'd', 50); t = O(27, 'i') - .2; hov(t, A[28] - .1, .020); galopp(t, A[28] - .2, 'dgAd', 46, 32); mel(t + .1, B, HORN, MO, 50); treff(A[28] - .15, 'A', 60)
[F.dunk(A[28] + .5 + i * .95, .07, 58, 42, .4) for i in range(int((A[29] - A[28]) / .95))]; f = E[28] + .9; F.klukk(f, f + .15, 2); F.klukk(f + 1.0, f + 1.3, 5); F.maake(E[28] + .1, -.2, .006); [n(E[28] + 1.9 + i * .3, .2, PIZZ, x, 34) for i, x in enumerate('D4 D4'.split())]
n(A[29], 3.4, SLO, 'D3 F3', 24); mel(O(29, 'aldri'), B * 1.2, FAG, 'A2:1 G#2:1 G2:2', 46); t = O(29, 'vite') - .8; [F.legg(t + i * .13, F.slag(.05, 250, 1300, 60), .014, .8 - .03 * i) for i in range(9)]; galopp(t, O(29, 'snur') - .2, 'gA', 38, 26); treff(O(29, 'angrepet'), 'g', 56); t = O(29, 'snur') - .1; hov(t, A[30] - .4, .020); mel(t, B * .9, FELE, 'A4:.5 G4:.5 F4:.5 E4:.5 D4:1 A3:1', 44); puls(t, A[30] - .6, 'dA', 40)
# 30 åket brister
svisj(A[30] - .8); [n(O(30, 'slutter') - .1 + i * .065, .1, HAK, [62 + i], 34 + i) for i in range(20)]; n(A[30], O(30, 'uten') - A[30], TREM, 'A3 E4', 34); t = O(30, 'uten') - .3; F.legg(t, F.slag(.35, 500, 5000, 14), .07); bank(t, 2.6); treff(t, 'D', 66); puls(t + .2, A[31] - 1.0, 'DG', 46, 32); mel(t + .1, B * .9, FELE, DUR, 52); [bank(t + .9 + x, .8) for x in (0, .1)]
# 31 toppen
svisj(A[31] - 1.1, 1.1); puls(A[31], E[31] + .2, 'dCFgA', 44, 30); solv(A[31] - .3, E[31] + .5, 46); mel(A[31] + .1, B, HORN, BY.replace('5', '4'), 48); [n(O(31, 'stopper') + i * .3, .4, CEL, x, 46) for i, x in enumerate('D3 E3 F3 G3 A3 Bb3 C4 C#4 D4'.split())]; treff(O(31, 'toppen') - .05, 'D', 58)
# 32 ja og nei
svisj(A[32] - .6); n(A[32], O(32, 'nei') - A[32] + .3, SLO, 'D3 A3', 26); ned(O(32, 'nei') - .1, 38); t = O(32, 'ja') - .3; [(plopp(t + i * .45, 420 + 110 * i, .03), n(t + i * .45, .5, HAK, x, 48)) for i, x in enumerate(('D4 F4 A4', 'F4 A4 D5'))]; puls(t, O(32, 'la') - .3, 'dFCA', 42, 28); mel(t + .1, B, HAK, BY, 48); t = O(32, 'sterk') - .3; opp(t, 48); bank(t + .2, 1.2)
t = O(32, 'la') - .2; bank(t, 2); treff(t, 'D', 66); puls(t + .2, SL - 2.0, 'DGD', 46, 34); mel(t + .2, B, FELE, DUR, 54); mel(t + .2, B, HORN, DUR.replace('5', '4').replace('B4', 'B3').replace('A4', 'A3'), 42); F.klokke(t + .3, .035); F.klokke(t + 1.5, .035); n(SL - 2.1, 2.0, SLO, 'D3 A3 F#4', 40); n(SL - 2.1, 2.0, KOR, 'D4 A4', 32); n(SL - 2.1, 2.0, KB, 'D2', 48); [n(SL - 2.1 + i * .09, 1.8, HAK, x, 48) for i, x in enumerate('D4 F#4 A4 D5 F#5 A5 D6'.split())]
if __name__ == '__main__':
    mus = F.orkester(sys.argv[2])
    for k, (p, niv, pan) in EGNE.items(): M.PROG[k], M.NIV[k], M.PAN[k] = p, niv, pan
    eg = {k: F.spill(k, sys.argv[2]) for k in EGNE}; lett = filt(eg[HAK] + eg[NYL] + eg[KLA] + eg[FAG], 70, 6000, 1); mus = mus + filt(eg[KB], 40, 2400, 1) * .9 + lett * .85 + romklang(lett, 2.0, 4500) * .35
    st, env = F.stemme(sys.argv[1], R); u = np.interp(F.t, [0, .4, SL - .9, SL], [0, 1, 1, 0])[:, None]; F.fx *= u
    F.miks(mus * u, st, env, sys.argv[3], [('isen', 0, A[3]), ('kart', A[3], A[5]), ('steppen', A[5], A[7]), ('saraj', A[7], A[10]), ('åket', A[10], A[11]), ('jobben', A[11], A[14]), ('tver', A[14], A[16]), ('kalita', A[16], A[19]), ('kirken', A[19], A[21]), ('don', A[21], A[23]), ('arven', A[23], A[26]), ('ugra', A[26], A[30]), ('slutt', A[30], SL)])
