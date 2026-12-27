"""Musikk og effekter til filmen om den fjerde statsmakt. Spionjazz i d-moll, 104 slag i minuttet: gående bass, vibrafon og sordinert trompet.
Temaet med fire toner (D F G# A) er teipen. Det ligger der hver gang sporet dukker opp, og får først en avslutning i dur når eleven tar over lykta. Pulsen stopper i de lange pausene."""
import json, sys, numpy as np; from pathlib import Path
H = Path(__file__).resolve().parent; sys.path.insert(0, str(H.parent.parent / 'motor')); import lyd as M; from lyd import *
d = json.load(open(H / 'data/tidslinje.json')); W = json.load(open(H / 'data/ord.json')); R, SL = d['replikker'], d['slutt']; F = Film(SL, 11); n, mel, r = F.n, F.mel, F.r; B = 60 / 104
A = [x['start'] for x in R]; E = [x['slutt'] for x in R]
def O(i, w, k=0): return A[i] + [x for x in W[i] if x[0].startswith(w)][k][1]
KB, VIB, GIT, TRP, BRA = 'kbass vibrafon gitar trompet blaas'.split(); EGNE = {KB: (32, .95, .05), VIB: (11, .6, .3), GIT: (26, .5, -.3), TRP: (59, .42, -.15), BRA: (61, .36, .15)}
AK = {'Dm': ('D3 F3 A3 C4', 'D2 F2 A2 G2'), 'Gm': ('G3 Bb3 D4 F4', 'G2 Bb2 D3 A2'), 'Bb': ('F3 Bb3 D4 A4', 'Bb1 D2 F2 G2'), 'A7': ('G3 C#4 E4 Bb4', 'A2 G2 E2 C#2'), 'F': ('F3 A3 C4 E4', 'F2 A2 C3 E2'), 'C': ('E3 G3 C4 Bb3', 'C2 E2 G2 E2'), 'Em': ('E3 G3 Bb3 D4', 'E2 G2 Bb2 A2')}
TEMA = 'D4:.67 F4:.33 G#4:1 A4:2'; SVAR = 'A4:.67 C5:.33 A4:.67 G4:.33 F4:1 D4:1'; DUR = 'C4:.67 F4:.33 A4:1 C5:2'
def hatt(t, g=.0045): F.legg(t, F.slag(.05, 6000, 12000, 70), g, .3)
def visp(t, g=.007): F.legg(t, F.slag(.16, 1800, 8000, 20), g, -.2)
def groove(t, til, aks, v=52, tr=1, git=1, flate=0):
    k = 0
    while t < til - .15:
        ak, bas = AK[aks[(k // 4) % len(aks)]]; q = k % 4; n(t, B * .85, KB, bas.split()[q], v + (8 if q == 0 else 0))
        if git and q in (1, 3): n(t + B * .02, .16, GIT, ak, v - 16)
        if flate and q == 0: n(t, B * 4.1, SLO, ak, flate)
        if tr: hatt(t); hatt(t + B * .67, .003); (visp(t) if q in (1, 3) else F.dunk(t, .022, 80, 45, .25))
        t += B; k += 1
def plopp(t, h, g=.018, p=0): q = np.arange(int(.13 * SR)) / SR; F.legg(t, np.sin(2 * np.pi * np.cumsum(h * (1 + 5 * q)) / SR) * np.exp(-q * 24), g, p)
def svisj(t, d_=.6, g=.02): x = F.slag(d_, 400, 4200, .1); F.legg(t, x * np.sin(np.pi * np.linspace(0, 1, len(x))) ** 2, g)
def bank(t, g=1.0): F.legg(t, F.slag(.14, 160, 2200, 30), .05 * g); F.dunk(t, .10 * g, 110, 55, .6)
def riv(t, g=.03, d_=.45): x = F.slag(d_, 1800, 9000, 1.5); m = 1 + .8 * np.sign(np.sin(np.arange(len(x)) / SR * 2 * np.pi * 70)); F.legg(t, x * m * np.linspace(.3, 1, len(x)) ** 2, g)
def treff(t, ak='Dm', v=60): n(t, .35, BRA, AK[ak][0], v); n(t, .5, KB, AK[ak][1].split()[0], v + 6); F.dunk(t, .06, 90, 45, .5)
def vib(t, toner, st=.08, v=44): [n(t + i * st, 1.6, VIB, x, v) for i, x in enumerate(toner.split())]
def skritt(t, til, st=.42, g=.018):
    k = 0
    while t < til: F.legg(t, F.slag(.09, 120, 1100, 42), g, -.2 + .1 * (k % 2)); t += st; k += 1
def voff(t, g=.05): q = np.arange(int(.24 * SR)) / SR; F.legg(t, (np.sign(np.sin(2 * np.pi * np.cumsum(330 - 620 * q) / SR)) * .5 + r.standard_normal(len(q)) * .35) * np.minimum(1, q * 90) * np.exp(-q * 15), g, -.3)
def ring(t, g=.012): q = np.arange(int(.75 * SR)) / SR; F.legg(t, (np.sin(2 * np.pi * 1180 * q) + np.sin(2 * np.pi * 1480 * q)) * (np.sin(2 * np.pi * 21 * q) > 0) * np.minimum(1, (.75 - q) * 8), g, .2)
def tast(t, til, g=.012):
    while t < til: F.legg(t, F.slag(.04, 1200, 7000, 85), g, r.uniform(-.5, .5)); t += r.uniform(.07, .17)
def ark(t, g=.02): F.legg(t, F.slag(.28, 1500, 8000, 11), g, r.uniform(-.4, .4))
def klirr(t, g=.03): q = np.arange(int(1.3 * SR)) / SR; F.legg(t, sum(np.sin(2 * np.pi * f * q) * a * np.exp(-q * z) for f, a, z in ((310, 1, 5), (743, .7, 6), (1190, .5, 8), (2210, .3, 11))), g); bank(t, .8)
# overgangene
for t, k in [(E[0] + .75, 1), (O(1, 'vekteren') - .4, 0), (E[3] + .55, 0), (O(4, 'leter') - .4, 0), (O(4, 'kontor') - .05, 0), (O(6, 'han') - .35, 0), (A[8] - .85, 1), (A[9] - .85, 0), (A[10] - .3, 0), (A[12] - .55, 0), (A[13] - .4, 0), (A[14] - .85, 1), (A[15] - .55, 0), (A[16] - .7, 0), (A[17] - .9, 1), (A[18] - .35, 0), (A[19] - .45, 0), (A[20] - .35, 0), (A[21] - .5, 0), (A[22] - .3, 1), (A[23] - .6, 0), (A[24] - .7, 0), (A[26] - .6, 0), (A[27] - .7, 0), (A[28] - .5, 1)]: svisj(t, .8, .018); k and riv(t + .05, .016, .8)
# 0: lykta, teipen, presidenten
n(.3, 6, SLO, 'D3 A3', 26); mel(.5, B * 1.1, VIB, TEMA, 50); plopp(O(0, 'teip'), 520, .024); groove(O(0, 'ender'), E[0] - .1, ['Dm', 'Gm', 'A7'], 50, 1, 1, 24); svisj(O(0, 'ender'), 1.4, .02); treff(O(0, 'går'), 'A7', 58); skritt(O(0, 'går') + .3, O(0, 'går') + 2, .27); vib(O(0, 'hvordan'), 'A4 C#5 E5 G5 Bb5', .17); bank(O(0, 'hvordan') + .85, .6)
# 1-3: natt og gang
F.sus(3800, 5200, .0045, (0, 0), (E[0] + 1, 0), (A[1], 1), (O(1, 'vekteren') - .3, 1), (O(1, 'vekteren'), 0), (SL, 0), bob=14); groove(A[1], O(2, 'rart') - .3, ['Dm', 'Dm', 'Gm', 'A7'], 48); [bank(t, .4) for t in (A[1] - .1, O(1, '17') - .1)]; mel(O(1, '1972') + .3, B, TRP, SVAR, 44); skritt(O(1, 'vekteren'), O(1, 'dør')); mel(O(1, 'teip'), B * .8, VIB, TEMA, 50)
[F.legg(O(2, 'da') + .2 + i * .75, F.slag(.08, 700, 4000, 40), .02) for i in range(3)]; n(O(2, 'rart') - .2, 1.2, TREM, 'D4 G#4', 34); riv(O(2, 'river'), .05); skritt(O(2, 'går', 1), E[2] + .6)
[F.legg(A[3] - .2 + i * .1, F.slag(.03, 2500, 9000, 90), .012) for i in range(16)]; groove(A[3], O(3, 'sitter') - .1, ['Dm', 'A7'], 46); skritt(O(3, 'kommer') - .2, O(3, 'ny') - .2); treff(O(3, 'ny'), 'A7', 74); bank(O(3, 'ny'), 1.4); mel(O(3, 'ny') + .35, B * .7, TRP, TEMA, 56)
# 4: telefon, leting, de fem
ring(A[4] - .7); ring(A[4] + .15, .008); groove(A[4], O(4, 'kontor') - .1, ['Dm', 'Gm', 'Dm', 'A7'], 58, 1, 1, 24); x = np.arange(int(2.6 * SR)) / SR; F.legg(O(4, 'ringer'), np.sin(2 * np.pi * np.cumsum(760 + 260 * np.sin(2 * np.pi * .75 * x)) / SR) * np.sin(np.pi * x / 2.6), .008, .4); skritt(O(4, 'leter'), O(4, 'kontor'), .2, .012); n(O(4, 'kontor') - .1, 1.2, TREM, 'E4 G4 Bb4', 36)
[(plopp(O(4, 'fem') + i * .16, 300 * 2 ** (i / 6), .024, -.6 + .3 * i), n(O(4, 'fem') + i * .16, .3, PIZZ, x, 52)) for i, x in enumerate('D4 F4 G#4 A4 C5'.split())]; treff(O(4, 'fem') + .85, 'A7', 70)
[F.legg(E[4] + .5 + i * .06, F.slag(.06, 300, 1500, 30), .006, .4 - i * .02) for i in range(30)]; [n(E[4] + .6 + i * B * .75, .2, PIZZ, x, 38) for i, x in enumerate('D3 F3 G#3 A3'.split())]
# 5-6
groove(A[5], O(6, 'han') - .3, ['Dm', 'Gm', 'Bb', 'A7'], 48); bank(O(5, 'demokratene'), .7); [bank(O(5, 'to') + i * .25, .6) for i in range(2)]; [plopp(O(5, 'hva') + .15 + i * .13, 380 + 70 * i, .018, -.6 + .3 * i) for i in range(5)]; mel(O(5, 'hva'), B * .8, TRP, SVAR, 40); [n(O(6, 'bånd') + i * .12, .4, HARPE, x, 40) for i, x in enumerate('D4 F4 A4 C5 D5 F5 A5'.split())]
t0 = O(6, 'nixon') - .35; treff(t0, 'Bb', 68); groove(t0 + B, E[6], ['Bb', 'F'], 52); bank(O(6, 'partiet') - .3, .8); groove(A[7], O(7, 'høst') - .4, ['Gm', 'A7'], 50, 1, 0); treff(O(7, 'ikke') + .1, 'A7', 56)
t0 = O(7, 'høst') - .2; [n(t0 + i * B / 2, B * .45, BRA, x, 58) for i, x in enumerate(['F3 Bb3 D4', 'F3 Bb3 D4', 'G3 C4 E4', 'A3 C4 F4', 'A3 C4 F4', 'Bb3 D4 F4 Bb4'])]; groove(t0, E[7] + .9, ['Bb', 'F'], 58); F.sus(400, 3200, .024, (0, 0), (t0 - .2, 0), (t0 + .5, 1), (E[7] + .5, .9), (A[8] - .1, 0), (SL, 0), bob=8)
# 8: skuffen
n(A[8] - .1, 2.4, SLO, 'D3 F3', 30); F.sus(150, 700, .02, (0, 0), (A[8] - .2, 0), (A[8] + .1, 1), (O(8, 'stoppet') + .2, 1), (O(8, 'stoppet') + .3, 0), (SL, 0)); bank(O(8, 'men'), 1.3); treff(O(8, 'men'), 'Dm', 60); groove(O(8, 'men') + B, E[8] + .7, ['Dm', 'Gm'], 54); mel(O(8, 'gir'), B * .75, TRP, 'D5:.67 F5:.33 G#5:1 A5:2', 54); svisj(O(8, 'gir'), .6, .024)
# 9: avisa
groove(A[9], O(10, 'noen') - .3, ['Dm', 'Gm', 'Bb', 'A7'], 58, 1, 1, 22); tast(A[9] - .3, O(9, 'følger')); tast(O(9, 'skriver') - .1, E[9]); [plopp(O(9, w), 440, .018, p) for w, p in (('bob', -.5), ('carl', .5))]; [n(O(9, 'følger') + i * .6, .5, VIB, x, 50) for i, x in enumerate('D4 F4 G#4 A4'.split())]; [ark(O(9, 'skriver') + x) for x in (0, .28, .6, .95, 1.5)]; [bank(O(9, 'skriver') + .4 + x, .3) for x in (0, .28, .6, .95)]
# 10-11: parkeringshuset, bare bass og ekko
t0 = O(10, 'noen'); F.sus(60, 180, .022, (0, 0), (t0 - .4, 0), (t0, 1), (E[11], 1), (A[12] - .2, 0), (SL, 0)); skritt(t0 - .3, O(10, 'venter') - .4, .5, .03); groove(t0, O(10, 'venter'), ['Dm', 'Dm'], 46, 0, 0); n(O(10, 'venter') - .2, 4.2, TREM, 'D3 F3', 34); n(O(10, 'venter'), 1.5, CEL, 'D2 A2', 48); mel(O(10, 'mann'), B * 1.1, VIB, TEMA, 46); plopp(O(10, 'politiet'), 600)
groove(A[11], O(11, 'men') - .1, ['Dm', 'Em', 'A7'], 44, 0, 1); [ark(O(11, 'opplysninger') - .2 + i * .28, .010) for i in range(7)]; bank(O(11, 'kilde'), .6); vib(O(11, 'kilde'), 'D5 A5', .1); F.sus(90, 130, .03, (0, 0), (O(11, 'men'), 0), (O(11, 'men') + .05, 1), (O(11, 'vite') + .4, 1), (O(11, 'vite') + .5, 0), (SL, 0), bob=20); n(O(11, 'men'), 3.4, TREM, 'E3 G#3 D4', 34); bank(O(11, 'vite') + .5, .8)
# 12-13: tretti år
groove(A[12], O(12, 'hvor') - .1, ['Gm', 'A7'], 46); riv(O(12, 'navnet') - .1, .03, .4); t = O(12, 'hvor'); k = 0
while t < E[12]: F.legg(t, F.slag(.04, 1500, 6000, 80), .014); n(t, .2, PIZZ, [T('D3')[0] + k], 34 + k); t += .13; k += 1
treff(E[12] + .05, 'Bb', 58); n(A[13] - .3, O(13, 'heter') - A[13] + .4, TREM, 'D4 F4 A4', 34); bank(A[13] + .1, .6); t0 = O(13, 'heter') - .2; svisj(t0 - .2, .9, .026); n(t0, 5.5, SLO, 'F3 A3 C4 F4', 40); n(t0, 1.4, BRA, 'F3 A3 C4', 46); mel(t0 + .2, B, TRP, DUR, 54); groove(t0 + B * 2, E[13] + 2.7, ['F', 'Bb', 'F'], 48); treff(O(13, 'nummer'), 'F', 60); mel(E[13] + .4, B, VIB, 'A4:.67 C5:.33 A4:1 F4:2', 48)
# 14: statuen
groove(A[14], E[14], ['Dm', 'Dm', 'Gm', 'A7'], 54, 1, 0, 26); [(bank(O(14, w), .9), n(O(14, w), 1.4, HORN, x, 58)) for w, x in (('politiet', 'D3 A3'), ('domstolene', 'F3 C4'), ('politikerne', 'A3 E4'))]; [F.legg(A[14] + .4 + i * .9, F.slag(.5, 90, 500, 3), .02) for i in range(7)]; plopp(O(14, 'gransker'), 500, .022)
# 15: lydbånd
F.sus(110, 260, .012, (0, 0), (A[15] - .3, 0), (A[15], 1), (E[15], 1), (E[15] + .4, 0), (SL, 0), bob=5); n(A[15], 2.4, TREM, 'D4 E4', 28); groove(A[15], O(15, 'hvem') - .3, ['Dm'], 44, 0, 0); treff(O(15, 'lydbånd'), 'Dm', 64); mel(O(15, 'lydbånd') + .2, B * .8, VIB, TEMA, 52); groove(O(15, 'hvem'), O(15, 'nixon') - .2, ['Gm', 'A7'], 48); treff(O(15, 'nixon'), 'A7', 78); bank(O(15, 'nixon'), 1.4); [n(O(15, 'nixon') + .2 + i * .08, .2, TREM, x, 44) for i, x in enumerate('A5 G#5 F5 E5 D5 C#5'.split())]
# 16: helikopteret
q = F.t; hel = np.interp(q, [0, A[16] - .7, A[16], O(16, 'det'), E[16] + 2, A[17] - .5, A[17], SL], [0, 0, .5, 1, .8, .25, 0, 0]); x = filt(r.standard_normal((F.N, 2)), 60, 900, 1); F.fx += x / x.std() * (hel * (.35 + .65 * np.maximum(0, np.sin(2 * np.pi * 11 * q)) ** 2))[:, None] * .024
n(A[16] - .2, 9.6, SLO, 'D3 F3 A3', 36); n(A[16], 4.5, BAS, 'D2', 40); mel(A[16] + .2, B * 1.5, CEL, 'A3:1 F3:1 G3:1 E3:1 F3:2 D3:2', 50); mel(E[16] - .5, B * 1.4, TRP, 'D4:.67 F4:.33 G#4:1 A4:2 F4:1 D4:3', 50); bank(O(16, 'august'), .5); n(O(16, 'det'), 5.5, BAS, 'Bb1', 38)
# 17-19: den fjerde statsmakt, lysere
groove(A[17], E[17], ['F', 'C', 'Bb', 'C'], 50, 1, 1, 24); bank(O(17, 'tre') - .2, .9); [(svisj(O(17, w) - .5, .5), treff(O(17, w), x, 58)) for w, x in (('stortinget', 'F'), ('regjeringen', 'Bb'), ('domstolene', 'C'))]; ark(O(17, 'lager'), .03); [bank(O(17, 'dømmer') + x, 1.2) for x in (0, .3)]; [n(O(17, 'passe') + i * .3, .3, PIZZ, x, 46) for i, x in enumerate('A4 F4 A4 F4 C5'.split())]
groove(A[18], O(18, 'det') - .1, ['Gm', 'C'], 44); [plopp(A[18] + .1 + i * 1.366, 240, .02, 0) for i in range(3)]; t0 = O(18, 'pressen') - .2; treff(t0, 'F', 66); groove(t0 + B, E[18], ['F', 'Bb', 'C'], 54, 1, 1, 26); mel(t0 + .1, B * .8, TRP, DUR, 54); [(plopp(O(18, w), 420 + 90 * i, .026, -.5 + .33 * i), vib(O(18, w), x, .06, 48)) for i, (w, x) in enumerate((('nett', 'F5'), ('aviser', 'A5'), ('radio', 'C6'), ('tv', 'F6')))]
groove(A[19], E[19] + .2, ['F', 'Bb', 'Gm', 'C'], 50, 1, 1, 22); [F.legg(O(19, 'fjerde') - .45 + i * .035, F.slag(.05, 400, 3000, 60), .016) for i in range(13)]; treff(O(19, 'fjerde') + .15, 'F', 66); ark(O(19, 'ingen') - .2, .03); [riv(O(19, 'lov') + .15 + i * .12, .018, .12) for i in range(2)]; mel(O(19, 'tatt'), B * .8, TRP, DUR, 50); plopp(O(19, 'jobben', 1) + .25, 300, .024)
# 20-21: vaktbikkja
F.sus(3800, 5200, .004, (0, 0), (A[20] - .3, 0), (A[20], 1), (A[21] - .6, 1), (A[21] - .3, 0), (SL, 0), bob=14); [n(A[20] + i * B, .3, PIZZ, x, 46) for i, x in enumerate('D3 A3 F3 A3 D3 A3 G3 E3'.split())]; n(O(20, 'men'), O(20, 'bjeffer') - O(20, 'men'), TREM, 'D4 G#4', 36); skritt(O(20, 'men'), O(20, 'men') + 1.1, .3, .012)
[voff(O(20, 'bjeffer') + i * .661) for i in range(5)]; treff(O(20, 'bjeffer'), 'A7', 66); groove(O(20, 'bjeffer') + B, E[20] + 2.3, ['Dm', 'Gm', 'A7'], 56); skritt(E[20] + .1, E[20] + 1.2, .14, .02); mel(E[20] + .4, B * .8, TRP, SVAR, 52)
[voff(A[21] - .1 + i * .698, .045) for i in range(4)]; [n(A[21] + i * B, .3, PIZZ, x, 48) for i, x in enumerate('D3 F3 G#3 F3'.split())]; F.legg(A[21] + 1.5, F.slag(.3, 200, 1800, 12), .03); ark(O(21, 'avis'), .03); treff(O(21, 'avis') + .4, 'A7', 62); n(O(21, 'avis') + .4, E[21] - O(21, 'avis') + .3, SLO, 'D3 F3 G#3', 34); bank(O(21, 'ta') + .2, 1.6); mel(O(21, 'ødelegge') - .4, B * 1.2, CEL, 'A3:1 G3:1 F3:1 E3:1 D3:2', 52)
# 22-23: reglene og klagen
groove(A[22], E[22], ['F', 'Gm', 'Bb', 'C'], 50, 1, 1, 22); svisj(O(22, 'regler') - .4, .5); [(bank(O(22, w), .7), vib(O(22, w), x, .07, 48)) for w, x in (('sjekk', 'F4 A4 C5'), ('la', 'G4 Bb4 D5'), ('beskytt', 'A4 C5 F5'))]; klirr(O(22, 'hemmelige') + .1, .012)
groove(A[23], E[23], ['Dm', 'Gm', 'C', 'F'], 48, 1, 1, 20); svisj(O(23, 'klage') - .1, .9, .016); bank(O(23, 'pfu'), .7); treff(O(23, 'rett'), 'C', 56); [F.legg(O(23, 'rett') - .3 + i * .06, F.slag(.1, 250, 2000, 20), .012, -.6 + .2 * i) for i in range(7)]; ark(O(23, 'selv') - .4, .034); treff(O(23, 'selv'), 'F', 60)
# 24-25: ryktet
groove(A[24], O(24, 'der') - .2, ['Dm', 'Em', 'Gm', 'A7'], 54, 1, 0); t = O(24, 'spre'); k = 0
while t < O(24, 'ringe') + .4: plopp(t, r.uniform(350, 1100), .012, r.uniform(-.8, .8)); t += max(.05, .32 - k * .014); k += 1
bank(O(24, 'ringe') - .2, .8); groove(O(24, 'der'), E[24], ['Gm', 'A7'], 50); plopp(O(24, 'journalisten') + .25, 300, .024); svisj(A[25] - .25, .5, .026); treff(A[25] + .1, 'Dm', 60); n(A[25], 3.6, TREM, 'D4 G#4', 34); mel(A[25] + .3, B * .9, VIB, TEMA, 52); bank(O(25, 'hvordan'), .7)
# 26: fengselet, nesten stille
[plopp(A[26] + .5 + k * .4, 420 + 60 * k, .016) for k in range(3)]; groove(A[26], O(26, 'fengsel') - .4, ['Gm', 'A7'], 46); [klirr(O(26, 'fengsel') - .02 + k * .05, .008 + .001 * k) for k in range(9)]; klirr(O(26, 'fengsel') + .5, .035); n(O(26, 'fengsel') + .3, A[27] - O(26, 'fengsel') - .4, CEL, 'D2 A2', 50); n(O(26, 'spørsmål'), 2, VIB, 'D5 G#5', 40)
# 27-28: tilbake, og en slutt i dur
groove(A[27], E[27], ['Dm', 'Gm', 'A7'], 46, 1, 1, 22); skritt(A[27] - .3, O(27, 'teip') - .5); mel(O(27, 'teip') - .1, B * .9, VIB, TEMA, 54)
t0 = O(28, 'det', 1); groove(A[28], t0 - .4, ['Dm', 'Gm', 'Bb', 'C'], 52, 1, 1, 26); [treff(O(28, w) - (.4 if w == 'rart' else 0), x, 60) for w, x in (('rart', 'Dm'), ('sjekket', 'Gm'), ('sa', 'C'))]; riv(O(28, 'sjekket') + .15, .04); ring(O(28, 'sa') - .3, .008); svisj(t0 - .4, .9, .024)
n(t0, SL - t0 - .6, SLO, 'F3 A3 C4 F4', 42); n(t0, SL - t0 - .6, BAS, 'F2', 42); mel(t0, B, TRP, DUR, 54); mel(E[28] + .2, B * .9, VIB, 'C5:.67 A4:.33 G4:1 F4:3', 50); vib(E[28] + 2.2, 'F4 A4 C5 F5', .1, 46); F.legg(SL - 1.0, F.slag(.05, 900, 5000, 60), .03)
mus = F.orkester(sys.argv[2])
for k, (p, niv, pan) in EGNE.items(): M.PROG[k], M.NIV[k], M.PAN[k] = p, niv, pan
eg = {k: F.spill(k, sys.argv[2]) for k in EGNE}; tung = eg[KB]; lett = filt(eg[VIB] + eg[GIT] + eg[TRP] + eg[BRA], 90, 6000, 1); mus = mus + filt(tung, 40, 2600, 1) * .95 + lett * .8 + romklang(lett, 2.6, 4200) * .45
st, env = F.stemme(sys.argv[1], R); u = np.interp(F.t, [0, .4, SL - .9, SL], [0, 1, 1, 0])[:, None]; F.fx *= u
F.miks(mus * u, st, env, sys.argv[3], [('teip', 0, A[1]), ('gang', A[1], A[4]), ('fem', A[4], A[6]), ('nixon', A[6], A[8]), ('avisa', A[8], A[10]), ('kilden', A[10], A[13]), ('felt', A[13], A[14]), ('fall', A[14], A[17]), ('fjerde', A[17], A[20]), ('bikkja', A[20], A[22]), ('regler', A[22], A[24]), ('rykte', A[24], A[26]), ('slutt', A[26], SL)])
