"""Musikk og effekter til Livegenskapet i Russland. Taktfast 2/4, 116 slag i minuttet: hakkebrett og nylonstrenger som plukker, trekkspill, klarinett, og en fagott som er godseieren.
Temaet går i a-moll når folk er bundet, i C-dur når de blir fri, og halvt så fort når de blir gamle. Alt er nyskrevet. Musikken stopper når tsaren blir drept."""
import json, sys, numpy as np; from pathlib import Path
H = Path(__file__).resolve().parent; sys.path.insert(0, str(H.parent.parent / 'motor')); import lyd as M; from lyd import *
d = json.load(open(H / 'data/tidslinje.json')); W = json.load(open(H / 'data/ord.json')); R, SL = d['replikker'], d['slutt']; F = Film(SL, 61); n, mel, r = F.n, F.mel, F.r; B = 60 / 116
A = [x['start'] for x in R]; E = [x['slutt'] for x in R]
def O(i, w, k=0): return A[i] + [x for x in W[i] if x[0].startswith(w)][k][1]
HAK, NYL, TRE, KLA, FAG, KB = 'hakkebrett nylon trekkspill klar fagott kbass'.split(); EGNE = {HAK: (15, .7, -.2), NYL: (24, .75, .25), TRE: (21, .3, .15), KLA: (71, .5, -.1), FAG: (70, .6, .2), KB: (32, .95, .05)}
AK = {'Am': ('A3 C4 E4 A4', 'A2 E2'), 'Dm': ('A3 D4 F4 A4', 'D2 A2'), 'E': ('G#3 B3 E4 G#4', 'E2 B2'), 'F': ('A3 C4 F4 A4', 'F2 C2'), 'C': ('G3 C4 E4 G4', 'C2 G2'), 'G': ('G3 B3 D4 G4', 'G2 D2')}
TEMA = 'A4:.5 C5:.5 B4:.5 A4:.5 E5:1 D5:.5 C5:.5 B4:.75 C5:.25 B4:.5 G#4:.5 A4:2'; FRI = 'C5:.5 E5:.5 G5:.5 E5:.5 F5:1 E5:.5 D5:.5 E5:.75 F5:.25 E5:.5 D5:.5 C5:2'; HERRE = 'A2:.5 C3:.5 B2:.5 A2:.5 E3:1 E2:1'
def slå(t, h=80, g=.03): F.dunk(t, g, h, h * .7, .3); F.legg(t, F.slag(.05, 250, 2200, 60), g * .3)
def skje(t, g=.012, p=.3): F.legg(t, F.slag(.04, 1400, 5200, 95), g, p); F.legg(t + .02, F.slag(.03, 1800, 6000, 120), g * .5, p)
def puls(t, til, aks, v=46, fl=0, trom=1, sp=1, fart=1):
    k = 0; b = B * fart
    while t < til - .1:
        ak, bas = AK[aks[(k // 4) % len(aks)]]; x = ak.split(); n(t, b * .7, KB, bas.split()[k % 2], v + 6); n(t + b / 2, .16, NYL, ' '.join(x[1:]), v - 6)
        if sp: [n(t + j * b / 4, .2, HAK, x[(j + k * 3) % 4], v - 10 - 6 * (j % 2)) for j in range(4)]
        if fl and k % 4 == 0: n(t, b * 4.05, TRE, ' '.join(x[:3]), fl)
        if trom: slå(t, 84 if k % 2 == 0 else 110, .026 if k % 2 == 0 else .014); skje(t + b / 2, .008)
        t += b; k += 1
def trem(t, linje, slag=B, v=44):  # strengene dirrer på hver tone
    for w in linje.split():
        a, q = w.split(':'); q = float(q) * slag; m = max(1, round(q / .085)); [n(t + i * q / m, .12, HAK, a, v - (4 if i % 2 else 0)) for i in range(m)] if a != '-' else 0; t += q
def svisj(t, d_=.8, g=.02): x = F.slag(d_, 400, 4200, .1); F.legg(t, x * np.sin(np.pi * np.linspace(0, 1, len(x))) ** 2, g)
def plopp(t, h, g=.018, p=0): q = np.arange(int(.13 * SR)) / SR; F.legg(t, np.sin(2 * np.pi * np.cumsum(h * (1 + 5 * q)) / SR) * np.exp(-q * 24), g, p)
def bank(t, g=1.0): F.legg(t, F.slag(.12, 180, 2000, 34), .05 * g); F.dunk(t, .08 * g, 115, 60, .5)
def klirr(t, g=.012, p=0): q = np.arange(int(.5 * SR)) / SR; F.legg(t, sum(np.sin(2 * np.pi * f * q) * a * np.exp(-q * z) for f, a, z in ((2350, 1, 11), (3720, .6, 15), (5210, .4, 20))), g, p)
def ark(t, g=.018, p=0): F.legg(t, F.slag(.26, 1500, 8000, 12), g, p)
def rep(t, g=.03): F.legg(t, F.slag(.22, 200, 1500, 16), g); F.dunk(t + .05, g * 1.2, 160, 90, .2)
def moll(t, d_=1.8, g=.006): [F.legg(t + i * .066, F.slag(.04, 900, 3500, 70), g) for i in range(int(d_ / .066))]
def kanon(t, g=.05, p=0): F.dunk(t, g * 1.5, 70, 30, 1.2); F.legg(t, F.slag(.5, 60, 900, 7), g, p)
def bjelle(t, g=.05, p=0): F.klokke(t, g, p)
def treff(t, ak='Am', v=58): n(t, .5, NYL, AK[ak][0], v); n(t, .5, HAK, AK[ak][0], v - 4); slå(t, 78, .045)
def hender(t, m=8, g=.014): [F.legg(t + i * .17 + r.uniform(-.03, .03), F.slag(.05, 700, 3500, 60), g * r.uniform(.6, 1), r.uniform(-.6, .6)) for i in range(m)]
def fjær(t, d_, g=.010): [F.legg(t + i * .15, F.slag(.11, 2200, 7000, 14), g * r.uniform(.6, 1.2), .1) for i in range(int(d_ / .15))]
# gullstøvet mellom scenene
for t in (E[2] + .2, A[5] - .75, E[6] + .1, E[10] + .7, O(12, 'livegenskapet') - .75, A[13] - 1.1, A[16] - .85, A[18] - .6, A[19] - .9, A[22] - .8, A[24] - .9, A[26] - .75): svisj(t, 1.1, .02); [klirr(t + .15 + i * .11, .005, -.7 + i * .2) for i in range(8)]
F.sus(200, 900, .006, (0, 1), (E[4], 1), (A[8], .3), (A[9], 2), (E[10], 2), (A[11], .8), (A[13], .6), (A[22], .4), (O(22, '1881'), 2.4), (A[23], 1), (A[24], 1.4), (SL, .8), bob=.4)
# 0-2 trappa
trem(.4, 'A4:1 C5:1 E5:2', B, 40); puls(A[0], O(0, 'ikke') - .2, ['Am', 'Dm'], 44, 18); mel(O(0, 'gifte'), B, KLA, 'C5:.5 E5:.5 D5:1', 48); klirr(O(0, 'gifte'), .012); treff(O(0, 'mannen') - .1, 'E', 56); mel(O(0, 'mannen'), B, FAG, HERRE, 62); [klirr(O(0, 'eier') + i * .09, .006, .7 - i * .1) for i in range(14)]; n(O(0, 'hvorfor'), 1.4, NYL, 'E3 G#3 D4', 48)
puls(A[1], E[1], ['Am', 'Am', 'Dm', 'E'], 48, 20); mel(A[1] + .2, B, KLA, TEMA, 46); rep(O(1, 'bundet') - .1, .05); treff(O(1, 'bundet') - .05, 'E', 60); [(plopp(O(1, 'rik') + i * .115, 380 + 30 * i, .009, .3)) for i in range(12)]; mel(O(1, 'rik'), B, FAG, HERRE, 58)
puls(A[2], O(2, 'nei') - .15, ['Am'], 44, 0, 1, 0); n(O(2, 'nei') - .1, 1.0, FAG, 'E2 F2', 66); bank(O(2, 'nei') - .1, 1.2); t = O(2, 'ja') - .1; treff(t, 'C', 56); mel(t, B * .7, FAG, 'C3:.5 E3:.5 G3:1', 60); [klirr(O(2, 'betale') + .2 + i * .17, .02, .3) for i in range(7)]; puls(O(2, 'betale') - .2, A[3] - .5, ['Dm', 'Am'], 46, 18)
# 3-4 åkeren
puls(A[3] - .4, O(3, 'lønna') - .2, ['Am', 'E'], 52, 18); mel(A[3], B, KLA, TEMA, 46); [F.legg(A[3] - .3 + i * 1.208, F.slag(.3, 1200, 6500, 9), .024, -.4 + i * .12) for i in range(5)]; n(O(3, 'lønna') - .1, .5, NYL, 'E4 G#4', 50); t = O(3, 'null') - .2; bank(t, 1.4); mel(t, B * .7, FAG, 'E3:.4 D#3:.4 D3:.4 A2:1.4', 62); moll(t + .1, 2)
puls(A[4], O(4, 'spørre') - .15, ['C', 'F', 'Dm', 'E'], 46, 20); mel(A[4] + .2, B, KLA, FRI, 44); [plopp(O(4, 'åker') - .5 + i * .06, 300 + 18 * i, .011, -.5 + i * .06) for i in range(14)]; t = O(4, 'spørre') - .1; rep(t, .07); treff(t, 'E', 64); [n(t + i * .09, .12, HAK, x, 52 - i * 3) for i, x in enumerate('E5 D5 C5 B4 A4 G#4 E4'.split())]
# 5-6 landsbyene og knuten
puls(A[5], O(5, 'miste') - 1.7, ['Am', 'Dm', 'Am', 'E'], 48, 22); [plopp(A[5] - .05 + i * .11, 340 + 22 * (i * 5 % 9), .012, r.uniform(-.7, .7)) for i in range(14)]; treff(O(5, '1500') - .1, 'Dm'); [skje(O(5, 'miste') - 1.5 + i * .16, .010, -.5 + i * .06) for i in range(16)]; mel(O(5, 'godseierne') - .1, B, FAG, HERRE + ' ' + HERRE, 66); t = O(5, 'bundet') - .5; [rep(t + i * .1, .035) for i in range(6)]; treff(t + .5, 'E', 62)
puls(A[6], O(6, 'tortur') - .5, ['Am', 'Am', 'Dm', 'E'], 50, 22); n(A[6], 1.6, TREM, 'A3 E4', 40); [F.legg(A[6] + i * .2, F.slag(.16, 300, 900, 14), .016) for i in range(7)]; bank(O(6, '1713') - .1, 1.5); mel(O(6, '1713'), B, HORN, 'A3:1 E4:1 D4:.5 C4:.5 B3:1 A3:2', 48); ark(O(6, 'ga') - .3, .03); t = O(6, 'tortur') - .05; F.legg(t, F.slag(.09, 1500, 8000, 40), .055, .2); n(t, 2.0, TREM, 'E3 F3 B3', 48); n(t, 2, KB, 'E1', 60)
# 7-8 kartet
puls(A[7], O(7, 'men') - .1, ['Dm', 'C', 'F', 'C'], 46, 20); [n(O(7, w) - .15, .8, HAK, x, 54) for w, x in (('frankrike', 'D5 F5'), ('england', 'E5 G5'), ('norge', 'G4 C5 E5 G5'))]; t = O(7, 'borte') - .3; ark(t, .035); mel(t, B * .8, KLA, 'G4:.5 C5:.5 E5:1', 52); klirr(O(7, 'aldri') - .15, .02); [n(O(7, 'russland') + i * .22, .16, NYL, 'A3' if i % 2 else 'E3', 42 + i) for i in range(int((O(7, 'krig') - .3 - O(7, 'russland')) / .22))]; t = O(7, 'krig') - .15; [kanon(t + i * .26, .05, r.uniform(-.4, .4)) for i in range(6)]; n(t, 3.4, TREM, 'A3 D#4', 44); n(t, 3, HORN, 'A2 E3', 52); n(t, 3, KB, 'A1', 60)
for i in range(int((E[8] - A[8] + .4) / B)): t = A[8] + i * B; slå(t, 95, .035); i % 2 and [F.legg(t + j * B / 4, F.slag(.04, 700, 4200, 70), .012) for j in range(4)]; n(t, .3, KB, 'A1' if i % 4 < 2 else 'E2', 52)
mel(O(8, 'krimkrigen'), B, HORN, 'A3:1 C4:.5 D4:.5 E4:1 A3:1 F4:1 E4:2', 52); n(A[8], 6, SLO, 'A2 E3 C4', 28)
# 9-10 Sevastopol
t0 = A[9] + 1.2; [kanon(t0 + i * .37 + r.uniform(0, .06), .032, (-.6, -.3, -.1, .6, .4, .1)[i % 6]) for i in range(int((O(10, 'taper') - .8 - t0) / .37))]
for i in range(int((E[9] - 2 - A[9]) / B)): t = A[9] + i * B; slå(t, 92, .028); n(t, .3, KB, 'D2' if i % 8 < 4 else 'A1', 50)
mel(A[9] + .3, B * 1.2, HORN, 'D4:1 F4:.5 E4:.5 D4:1 A3:1 D4:1 E4:1 F4:2', 48); [n(O(9, 'der') + i * .3, .3, HAK, x, 46) for i, x in enumerate('A4 D5 A4 D5 F5 D5 A4 D5 A4 E5'.split())]; mel(O(9, 'kamper'), B * 1.5, CEL, 'F4:1 E4:1 D4:1 C4:1 A3:3', 52); F.sus(300, 1300, .012, (0, 0), (O(9, 'nesten') - .5, 0), (O(9, 'kamper'), 1), (E[10], 1.2), (A[11], .4), (A[12], 0), (SL, 0), bob=.6)
n(A[10], 5.6, SLO, 'D3 A3 F4', 32); mel(O(10, 'taper'), B * 1.6, CEL, 'D4:1 C4:1 A3:1 F3:1 D3:3', 54); [ark(O(10, 'taper') - .2 + i * .28, .02, -.2) for i in range(5)]; n(O(10, 'over') - .1, 3, HORN, 'D3 A3', 42)
# 11-12 palasset og pennen
n(A[11] - .3, 4.4, SLO, 'A2 E3 C4', 28); mel(O(11, 'tsaren') - .1, B * 1.4, CEL, 'A3:1 C4:1 B3:1 E4:2 D4:1', 48); t = O(11, 'fornyes') - .5; F.legg(t, F.slag(.4, 600, 3000, 10), .04, -.5); bank(t + 1.32, 2.4); klirr(t + 1.35, .03, -.5); n(t + 1.3, 2, KB, 'E1', 58); t = O(11, 'mer') - .4; puls(t, A[12] - .2, ['F', 'G'], 48, 24); [F.legg(t + i * .33, filt(F.slag(.35, 300, 1400, 6)[:, None], 350, 1500)[:, 0], .02, .4) for i in range(5)]; mel(t, B, HORN, 'C4:.5 F4:.5 A4:1 G4:.5 B4:.5 D5:1', 50)
puls(A[12], O(12, 'tredje') - .3, ['C', 'F'], 42, 18, 0); s0 = O(12, 'tredje') + .25; fjær(s0, 2.6); trem(s0, 'G4:1 A4:1 B4:1 D5:1 C5:1 B4:.5', B, 38); n(s0, 3, SLO, 'G2 D3 B3', 32); bank(s0 + 2.8, 2.0)
t = O(12, 'slutt') - .1; [rep(t + i * .05, .03) for i in range(8)]; [bjelle(t + i * .52, .03, (-.4, .4)[i % 2]) for i in range(8)]; treff(t, 'C', 66); n(t, 4, KOR, 'C4 E4 G4', 40); puls(t + B * .5, A[13] - 1.0, ['C', 'G', 'F', 'C'], 58, 30); mel(t + .2, B, KLA, FRI, 60); hender(t + .3, 14)
# 13 bryllupet: temaet i dur, fullt ensemble
puls(A[13] - .5, O(13, 'fri') - .2, ['C', 'F'], 48, 24); [bjelle(A[13] - .3 + i * .7, .022, .3) for i in range(9)]; t = O(13, 'fri') - .15; treff(t, 'C', 70); hender(t + .1, 26, .018); puls(t + B * .5, A[14] - .7, ['C', 'F', 'G', 'C'], 64, 36); mel(t + .2, B * .92, KLA, FRI, 66); mel(t + .2, B * .92, FELE, FRI, 56); trem(t + .2, FRI, B * .92, 46)
# 14-15 jorda
puls(A[14], O(14, 'godseieren') - .4, ['F', 'C'], 42, 18, 0); t = O(14, 'godseieren') - .5; [bank(t + .1 + i * .085, .5) for i in range(17)]; mel(t, B, FAG, HERRE, 66); bank(t + .95, 1.8); treff(t + .95, 'E', 58); puls(O(14, 'fortsatt') + .3, E[14], ['Am', 'E'], 46, 18); klirr(O(14, 'kjøpe') - .3, .02); svisj(O(14, 'kjøpe') - .5, .3, .02)
puls(A[15], O(15, 'mens') - .2, ['Dm', 'Am', 'E', 'Am'], 50, 0); [skje(O(15, 'måles') - .7 + i * .38, .016, -.5 + i * .16) for i in range(7)]; [F.legg(O(15, 'regne') - .3 + i * .13, F.slag(.035, 900, 3500, 90), .024, .4) for i in range(16)]; mel(O(15, 'regne') - .3, B, KLA, 'E5:.25 D5:.25 E5:.25 F5:.25 E5:.5 G#4:.5', 48); puls(O(15, 'mens') - .1, O(15, 'fri') - .4, ['Am', 'E'], 54, 18); [F.legg(O(15, 'mens') + i * 1.05, F.slag(.2, 200, 1400, 14), .03) for i in range(4)]; t = O(15, 'fri') - .3; n(t, 1.6, HAK, 'C4 E4 G4 C5', 54); ark(t, .03); t = O(15, 'papiret') - .1; rep(t, .05); n(t, 1.8, NYL, 'E3 G#3 D4', 52); n(t, 2, FAG, 'E2', 60)
# 16-17 prisen og staten
t = O(16, 'prisen') - .35; [ark(t + i * .13, .03) for i in range(7)]; bank(t + .9, 1.6); n(t, 2, TREM, 'A3 D#4', 38); [(plopp(x, 240, .024), moll(x + .1, 1.4, .004)) for x in (O(16, 'penger') - .6, O(16, 'nesten') - .25, O(16, 'nesten') - .05, O(16, 'nesten') + .15)]; mel(O(16, 'penger') - .5, B, FAG, 'E3:.5 D3:.5 C3:.5 B2:.5 A2:2', 58); puls(A[16], O(16, 'penger') - .7, ['Am'], 42, 0, 1, 0)
puls(A[17], O(17, 'men') - .15, ['C', 'F', 'G', 'C'], 54, 26); mel(A[17] + .2, B, KLA, FRI, 52); [klirr(O(17, 'betaler') + .4 + i * .24, .022, .5) for i in range(12)]; hender(O(17, 'snilt') - .3, 7, .012); t = O(17, 'men') - .1; treff(t, 'E', 62); n(t, 2.6, TREM, 'E3 G#3 D4', 40); mel(t, B, FAG, 'E3:.5 E3:.5 F3:.5 E3:.5 D3:.5 B2:.5 A2:1', 66); [ark(O(17, 'tilbake') - .4 + i * .12, .03) for i in range(5)]; bank(O(17, 'tilbake') + .2, 1.8)
# 18 veien: temaet som marsj, saktere når de blir gamle
s = O(18, 'sytti'); puls(A[18] - .4, s - .1, ['Am', 'Dm', 'E', 'Am'], 54, 24); mel(A[18], B, KLA, TEMA, 52); trem(O(18, 'tjue'), TEMA, B * .7, 40); [klirr(A[18] + 1 + i * .55, .016, .2) for i in range(12)]; puls(s, A[19] - 1.0, ['Am', 'E', 'Am'], 40, 20, 1, 0, 1.5); mel(s + .3, B * 1.6, CEL, TEMA, 46); [skje(s + i * B * 1.5, .012, 0) for i in range(8)]
# 19-20 delingen, og landsbyen
puls(A[19], O(19, 'godseieren') - .2, ['C', 'F'], 44, 18, 0); t = O(19, 'godseieren') - .2; mel(t, B * .8, FAG, HERRE + ' ' + HERRE, 68); F.legg(t, F.slag(1.6, 120, 900, .6), .03, .2); puls(t, O(19, 'mindre') - .4, ['Am', 'E'], 48, 18); t = O(19, 'mindre') - .3; F.legg(t, F.slag(1.3, 120, 900, .6), .03, -.2); [n(t + i * .16, .16, NYL, x, 52) for i, x in enumerate('E4 D4 C4 B3 A3 G#3 F3 E3'.split())]
puls(A[20], O(20, 'klarer') - .1, ['Dm', 'Am', 'F', 'C'], 46, 24); mel(O(20, 'hele') - .3, B, KLA, 'D5:.5 F5:.5 E5:.5 D5:.5 C5:1 A4:1', 48); ark(O(20, 'hele') - .3, .04); t = O(20, 'naboen') - .5; plopp(t + .1, 220, .03); moll(t + .2, 1.6, .004); n(t, 2.4, SLO, 'D3 F3 G#3', 32); t = O(20, 'ditt') - .1; bank(t, 2); treff(t, 'E', 58); F.legg(t, F.slag(.5, 150, 700, 7), .04)
# 21 misnøyen
puls(A[21], O(21, 'allerede') - .4, ['Am', 'Dm'], 46, 20); ark(O(21, 'allerede') - .4, .045); treff(O(21, 'allerede'), 'F', 56); [plopp(O(21, 'allerede') - .1 + i * .06, 300 + 14 * i, .010, r.uniform(-.7, .7)) for i in range(18)]; puls(O(21, 'hvorfor') - .1, E[21] + .2, ['Am', 'E'], 58, 24); [F.legg(O(21, 'hvorfor') + i * .31, filt(F.slag(.3, 250, 1200, 7)[:, None], 300, 1300)[:, 0], .024, r.uniform(-.6, .6)) for i in range(8)]
# 22 kjelleren, og 1881
for i in range(int((O(22, '1881') - .8 - A[22]) / (B / 2))): n(A[22] + i * B / 2, .16, PIZZ, 'A2 E3 A2 F3 A2 E3 G#2 E3'.split()[i % 8], 50)
mel(O(22, 'noen'), B, KLA, 'E4:.5 F4:.5 E4:1 G#4:1 A4:1', 44); t = O(22, 'styret') - .3; bank(t, 1.4); ark(t, .03); [slå(t + i * .26, 90, .035) for i in range(5)]
t0 = O(22, '1881') - .6; t1 = O(22, 'dreper') - .1; [F.legg(t0 + i * .145, F.slag(.05, 350, 1900, 55), .026, -.6 + 1.2 * i / 14) for i in range(int((t1 - t0) / .145))]; n(t0, t1 - t0, SLO, 'A2 E3', 26); F.dunk(t1, .07, 58, 26, 2.8); n(t1 + .2, 3.4, KB, 'A1', 40); [bjelle(t1 + 1.7 + i * 1.9, .034) for i in range(2)]
# 23 minnet
n(A[23] - .4, 6, SLO, 'F2 C3 A3', 30); n(A[23], 5.5, KOR, 'F3 A3 C4', 28); mel(A[23], B * 1.5, CEL, 'A3:1 C4:1 F4:1 E4:1 C4:2', 50); n(O(23, 'folk') - .2, 3, SLO, 'E2 B2 G#3', 32); mel(O(23, 'ikke') - .3, B, KLA, 'E4:.5 G#4:.5 B4:1 A4:1', 44)
# 24 regningen lever videre
s = O(24, '1905') - .3; puls(A[24], s - .1, ['Am', 'Dm', 'E', 'Am'], 48, 22, 1, 1, 1.12); mel(A[24], B * 1.12, KLA, TEMA, 50); [klirr(A[24] + 1.2 + i * .75, .014, .2) for i in range(7)]; n(s, 1.8, SLO, 'E3 G#3 D4', 30); t = O(24, 'slutter') - .2; F.legg(t, F.slag(.12, 2500, 9000, 34), .05); ark(t + .12, .05); treff(t + .1, 'C', 62); puls(t + B, A[25] - 1.2, ['C', 'F', 'G', 'C'], 50, 26); mel(t + .3, B, KLA, FRI, 56); bank(t + 1.4, 1.2)
# 25-26 slutten
s = A[25] + .15; fjær(s, 1.4, .014); n(A[25] - .2, 3.6, SLO, 'G2 D3 B3', 28); bank(s + 1.55, 1.8); n(s + 1.55, 1.5, HAK, 'G3 B3 D4 G4', 52)
puls(A[26], SL - 3.0, ['C', 'F', 'G', 'C'], 42, 24, 0, 1, 1.35); mel(A[26] + .2, B * 1.35, FELE, FRI, 46); t = O(26, 'slapp') - .1; ark(t, .03); [F.legg(t + .4 + i * .3, F.slag(.16, 700, 3200, 16), .012, -.1 + i * .08) for i in range(10)]; mel(t + 1.6, B * 1.35, KLA, 'G5:.5 E5:.5 F5:1 E5:.5 D5:.5 C5:2', 46); n(SL - 2.9, 2.6, SLO, 'C3 G3 E4', 38); n(SL - 2.9, 2.6, KB, 'C2', 46); [n(SL - 2.9 + i * .11, 1.8, HAK, x, 48) for i, x in enumerate('C4 E4 G4 C5 E5 G5'.split())]
mus = F.orkester(sys.argv[2])
for k, (p, niv, pan) in EGNE.items(): M.PROG[k], M.NIV[k], M.PAN[k] = p, niv, pan
eg = {k: F.spill(k, sys.argv[2]) for k in EGNE}; tung = eg[KB]; lett = filt(eg[HAK] + eg[NYL] + eg[KLA] + eg[TRE] + eg[FAG], 70, 6000, 1); mus = mus + filt(tung, 40, 2400, 1) * .9 + lett * .85 + romklang(lett, 2.0, 4500) * .35
st, env = F.stemme(sys.argv[1], R); u = np.interp(F.t, [0, .4, SL - 1.0, SL], [0, 1, 1, 0])[:, None]; F.fx *= u
F.miks(mus * u, st, env, sys.argv[3], [('trappa', 0, A[3]), ('åkeren', A[3], A[5]), ('bundet', A[5], A[7]), ('kart', A[7], A[9]), ('sevastopol', A[9], A[11]), ('penn', A[11], A[13]), ('bryllup', A[13], A[14]), ('jorda', A[14], A[16]), ('regning', A[16], A[18]), ('veien', A[18], A[19]), ('landsby', A[19], A[22]), ('1881', A[22], A[24]), ('1905', A[24], A[25]), ('slutt', A[25], SL)])
