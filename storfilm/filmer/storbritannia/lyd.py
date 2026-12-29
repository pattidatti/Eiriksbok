"""Musikk og effekter til Den industrielle revolusjonen. 116 slag i minuttet, D-dur. En dansevise på fele som blir til en maskin.
Figuren FIG har seks toner, én for hver ingrediens. Den får én tone til hver gang en rute fylles, og er hel først når det smeller. Maskinene har pust (damp) og slag (stempel) som trommer. Nyskrevet."""
import json, sys, numpy as np; from pathlib import Path
H = Path(__file__).resolve().parent; sys.path.insert(0, str(H.parent.parent / 'motor')); import lyd as M; from lyd import *
d = json.load(open(H / 'data/tidslinje.json')); W = json.load(open(H / 'data/ord.json')); R, SL = d['replikker'], d['slutt']; F = Film(SL, 17); n, mel, r = F.n, F.mel, F.r; B = 60 / 116
A = [x['start'] for x in R]; E = [x['slutt'] for x in R]
def O(i, w, k=0): return A[i] + [x for x in W[i] if x[0].startswith(w)][k][1]
CHIP, EBA, EP, VIB = 'chip ebass elpiano vibrafon'.split(); EGNE = {CHIP: (80, .2, .15), EBA: (33, .9, 0), EP: (4, .7, -.2), VIB: (11, .7, .3)}
AK = {'D': ('D4 F#4 A4 D5', 'D2 A2'), 'G': ('D4 G4 B4 D5', 'G2 D2'), 'A': ('C#4 E4 A4 C#5', 'A2 E2'), 'Bm': ('D4 F#4 B4 D5', 'B2 F#2'), 'Em': ('E4 G4 B4 E5', 'E2 B2'), 'F#m': ('C#4 F#4 A4 C#5', 'F#2 C#2')}
TEMA = 'A4:.5 D5:.5 F#5:1 E5:.5 D5:.5 B4:1 A4:.5 B4:.5 D5:1 E5:2'; SVAR = 'F#5:.5 E5:.5 D5:1 B4:.5 A4:.5 B4:1 D5:.5 E5:.5 D5:2'; SORG = 'B4:1.5 A4:.5 F#4:2 E4:1 F#4:1 D4:3'
FIG = ['D5', 'F#5', 'A5', 'B5', 'D6', 'F#6']
def damp(t, g=.010, p=0): F.legg(t, F.slag(.16, 2500, 9000, 24), g, p)
def stempel(t, g=.045): F.dunk(t, g, 90, 44, .3)
def groove(t, til, aks, v=48, tr=1, lead=PIZZ, flate=0):
    k = 0
    while t < til - .12:
        ak, bas = AK[aks[(k // 4) % len(aks)]]; x = ak.split(); q = k % 4; n(t, B * .45, EBA, bas.split()[q % 2], v + 6)
        for j in range(2 if lead == PIZZ else 4): n(t + j * B / (2 if lead == PIZZ else 4), .1, lead, x[(j * 2 + q) % 4], v - 6 - 5 * (j % 2))
        if q % 2 == 1: n(t, .3, EP, ' '.join(x[:3]), v - 8)
        if flate and q == 0: n(t, B * 4.1, SLO, ' '.join(x[:3]), flate)
        if tr: q % 2 == 0 and stempel(t); q % 2 and damp(t); damp(t + B / 2, .004)
        t += B; k += 1
def klikk(t, g=.02, p=0): F.legg(t, F.slag(.03, 1200, 5000, 130), g, p); F.legg(t + .012, F.slag(.03, 500, 1800, 120), g * .7, p)
def bip(t, f, g=.010, d_=.07, p=0): q = np.arange(int(d_ * SR)) / SR; F.legg(t, np.tanh(2.2 * np.sin(2 * np.pi * f * q)) * np.minimum(1, np.minimum(q, d_ - q) * 300), g, p)
def svisj(t, d_=.5, g=.018): x = F.slag(d_, 350, 3800, .1); F.legg(t, x * np.sin(np.pi * np.linspace(0, 1, len(x))) ** 2, g)
def bank(t, g=1.0): F.legg(t, F.slag(.12, 180, 2000, 34), .045 * g); F.dunk(t, .07 * g, 115, 60, .5)
def glid(t, a, b, d_, g=.014, p=0): q = np.arange(int(d_ * SR)) / SR; F.legg(t, np.sin(2 * np.pi * np.cumsum(np.linspace(a, b, len(q))) / SR) * np.sin(np.pi * q / d_) ** .6, g, p)
def mynt(t, g=.010, p=0): bip(t, 1976, g * .6, .05, p); bip(t + .05, 2637, g * .6, .16, p)
def treff(t, ak='D', v=58): n(t, .5, EP, AK[ak][0], v); n(t, .5, VIB, AK[ak][0].split()[-1], v); stempel(t, .06)
def vindu(t, ned=1): svisj(t - .1, .4, .016); bank(t + .25, .6) if ned else None
def mo(t, g=.02): q = np.arange(int(1.1 * SR)) / SR; f = np.interp(q, [0, .25, 1.1], [150, 205, 160]); ph = 2 * np.pi * np.cumsum(f) / SR; F.legg(t, sum(np.sin(k * ph) / k for k in range(1, 6)) * np.sin(np.pi * q / 1.1) ** .7, g, -.3)
def rute(i, t):  # ruta fylles: figuren vokser med én tone
    svisj(t - .7, .7, .014); klikk(t, .04); bank(t, .7); [n(t + j * .11, .5, VIB, x, 58) or n(t + j * .11, .12, CHIP, x, 46) for j, x in enumerate(FIG[:i + 1])]
[vindu(t) for t in (O(2, 'maskiner') - .5, O(3, 'begynner') - .3, A[4] - .5, A[8] - .4, O(18, 'hele') - .4, A[23] - .3, A[27] - .3)]; [vindu(t, 0) for t in (E[2] + .2, A[4] - .8, A[6] - .2, E[8] - .2, E[18] - .2, E[23])]
T = [O(7, 'dypt') + .4, O(12, 'billig') + .1, O(16, 'sitt') + .1, O(18, 'borte') + .1, O(19, 'satse') + .2, O(20, 'din') + .1]; [rute(i, t) for i, t in enumerate(T)]
# 0-3 maskinen puster og nikker
F.sus(60, 240, .008, (0, 0), (1.2, 1), (E[13], 1), (A[14], 0), (A[22], 0), (A[22] + 5, 1.2), (O(25, 'alt'), 1.2), (O(25, 'alt') + .3, 0), (A[26], 0), (A[26] + 1, .8), (SL, 0)); t = 1.4
while t < A[3]: stempel(t, .035); damp(t + .75, .016, -.4); F.legg(t + .75, F.slag(.3, 200, 900, 8), .008, .1); t += 1.496
bip(1.1, 440, .012, .1); bip(1.25, 587, .012, .12); [klikk(.75 + i * .05, .012) for i in range(7)]; [bip(O(0, '1712') - .1 + i * .08, 587 + 90 * i, .009) for i in range(4)]; n(1.0, 6, SLO, 'D3 A3', 28); mel(1.6, B, FELE, TEMA, 44); bank(O(0, 'hus') - .2, 1.6); F.klukk(O(0, 'pumper'), E[0], 14)
groove(A[1], O(1, 'hvem') - .1, ['D', 'G'], 48, 1, CHIP); treff(O(1, 'kull') - .05, 'D', 62); [(F.legg(x, F.slag(.2, 700, 4000, 16), .018, -.4), klikk(x + .3, .014, -.4)) for x in np.arange(A[1], O(1, 'hvem'), .67)]; t = O(1, 'hvem'); mel(t, B * .8, HORN, 'F#3:.5 F3:.5 E3:1', 46); glid(t + .3, 330, 200, .5, .010)
groove(A[2], O(2, 'snart') - .1, ['Bm', 'G', 'A'], 46, 1, PIZZ, 20); treff(O(2, 'dampmaskinen') - .15, 'D', 60); F.legg(O(2, 'dampmaskinen'), F.slag(1.2, 1500, 8000, 3), .016); F.floyte(O(2, 'virker') - .1, .012); groove(O(2, 'maskiner') - .2, A[3] - .2, ['G', 'A'], 48, 1, CHIP); [klikk(O(2, 'folk') + i * .12, .016, .2) for i in range(16)]
groove(A[3], O(3, 'og') - .1, ['Bm', 'G', 'A'], 50, 1, CHIP, 26); [klikk(O(3, 'den') - .1 + i * .045, .010, -.3 + .03 * i) for i in range(16)]; [klikk(O(3, 'revolusjonen') - .1 + i * .05, .014, -.3 + .04 * i) for i in range(12)]; treff(O(3, 'revolusjonen'), 'A', 60); bip(O(3, 'her') + .05, 740, .016, .12); treff(O(3, 'storbritannia') - .1, 'G', 56); groove(O(3, 'hvorfor') - .1, A[4] - .7, ['D', 'G', 'A', 'D'], 52, 1, PIZZ, 24); mel(O(3, 'hvorfor'), B, FELE, TEMA, 52); mel(O(3, 'hvorfor'), B, VIB, TEMA, 46)
# 4-6 velg spiller
groove(A[4], O(4, 'nei') - .1, ['D', 'A'], 46, 1, CHIP); t = O(4, 'nei') - .05; bank(t, 2); bip(t, 165, .02, .3); glid(t, 600, 180, .5, .012); groove(O(4, 'kina') - .1, A[6] - .2, ['Bm', 'Em', 'A'], 46, 1, CHIP, 18); [(klikk(x, .03, -.3), bip(x, f, .012, .1, -.3)) for x, f in ((O(4, 'krutt') - .1, 587), (O(4, 'kompass') - .1, 740), (O(4, 'trykte') - .1, 880))]; F.legg(O(4, 'krutt'), F.slag(.6, 800, 7000, 7), .016, -.3); [bip(O(5, 'flere') - .1 + i * .1, 494 + 62 * i, .010, .06, .4) for i in range(6)]; F.klukk(O(5, 'flinke'), A[6], 9)
groove(A[6], O(6, 'mangler') - .2, ['D', 'G', 'A'], 50, 1, PIZZ, 22); [bip(O(6, 'flaks') + i * .09, 784 * 2 ** ([0, 4, 7, 12, 16][i % 5] / 12), .007, .06, r.uniform(-.5, .5)) for i in range(12)]; [(klikk(O(6, 'seks') - .1 + i * .13, .026), bip(O(6, 'seks') + i * .13, 392 + 50 * i, .008)) for i in range(6)]; glid(O(6, 'én') - .1, 700, 150, .8, .014); bank(O(6, 'ingenting'), 1.3); bip(O(6, 'ingenting'), 147, .018, .35)
# 7-10 kull
groove(A[7], O(7, 'dypt') + .2, ['D', 'Bm', 'G'], 48, 1, PIZZ, 22); [(F.legg(x, F.slag(.14, 500, 3500, 22), .024, .5)) for x in np.arange(A[7] + .5, O(7, 'dypt'), 1.047)]; mel(A[7] + .3, B, FELE, TEMA, 40)
groove(A[8], O(8, 'koster') - .1, ['Bm', 'Em'], 44, 0, PIZZ, 20); [(klikk(x, .02, .2), klikk(x + .16, .014, .2)) for x in np.arange(A[8], E[8], .333 * 2)]; [mynt(O(8, 'dra') + i * .18, .010, .4) for i in range(9)]; glid(O(8, 'skjorta') - .15, 300, 1100, .9, .014)
groove(A[9] - 1.2, A[10] - .2, ['G', 'D', 'A'], 50, 1, PIZZ, 28); mel(A[9] - 1.2, B, FELE, SVAR + ' ' + TEMA, 48); F.klukk(A[9] - .5, E[9] + 1, 26); treff(O(9, 'billig') - .2, 'D', 60); mynt(O(9, 'billig') - .1, .014)
mel(A[10], B * .9, HORN, 'D3:.5 F3:.5 E3:1', 44); groove(O(10, 'den', 1), O(10, 'plutselig') - .2, ['Em', 'A'], 46, 1, PIZZ, 20); treff(O(10, 'gratis') - .5, 'A', 58); mynt(O(10, 'gratis') - .4, .012); t = O(10, 'smart') - .35; glid(t - .1, 900, 400, .4, .012); klikk(t + .3, .04); treff(t + .35, 'D', 64); groove(t + .5, A[11] - .2, ['G', 'D'], 52, 1, CHIP, 26); mel(t + .5, B, VIB, SVAR, 52)
# 11-13 jern
F.sus(80, 500, .010, (A[11] - 1, 0), (A[11], 1), (O(11, 'men'), 1), (E[11], .15), (O(12, 'stedet') - .3, .15), (O(12, 'stedet'), 2.2), (E[13], 2), (A[14] - 1, 0)); groove(A[11], O(11, 'men') - .1, ['Bm', 'G', 'Em', 'F#m'], 48, 1, PIZZ, 20); [F.klokke(x, .010, .2) for x in np.arange(A[11] + .2, O(11, 'brenner'), B * 2)]; treff(O(11, 'jern') - .1, 'Bm', 56)
[(F.legg(x, F.slag(.5, 200, 2500, 9), .030, p), bank(x + .1, .7)) for x, p in zip(np.linspace(O(11, 'men') + .1, E[11] - .1, 9), np.linspace(-.7, .7, 9))]; n(O(11, 'men'), 2.6, TREM, 'B3 D4 F#4', 34)
n(A[12], 3.0, SLO, 'B2 F#3 D4', 28); [n(A[12] + i * B, .2, PIZZ, x, 46) for i, x in enumerate('B3 D4 F#4 B4 F#4 D4'.split())]; t = O(12, 'stedet') - .15; F.legg(t, F.slag(1.8, 60, 900, 1.6), .05); F.dunk(t, .11, 70, 36, 1.4); treff(t, 'D', 68); groove(t + .2, A[13] - .1, ['D', 'G'], 54, 1, CHIP, 28); [F.klokke(t + .5 + i * .111, .004, .5) for i in range(20)]
[treff(O(13, w, k) - .1, a, 58) for w, k, a in (('kull', 0, 'Em'), ('jern', 0, 'G'), ('maskiner', 0, 'A'))]; t = O(13, 'maskinene'); k = 0; steg = B
while t < A[14] - 2.4: stempel(t, .05); damp(t + steg / 2, .012); n(t, .15, CHIP, AK[['D', 'G', 'A', 'D'][k // 4 % 4]][0].split()[k % 4], 54); n(t, .15, EBA, AK[['D', 'G', 'A', 'D'][k // 4 % 4]][1].split()[k % 2], 56); t += steg; steg = max(.16, steg * .93); k += 1
mel(E[13] + .1, B * .8, FELE, TEMA, 54)
# 14-17 enga: fela alene, så gjerdene, så ku og stillhet
[n(A[14] - 1.8 + i * B * 4, B * 4.1, SLO, x, 28) for i, x in enumerate(('D3 A3 F#4', 'G3 B3 D4', 'D3 A3 F#4', 'A2 E3 C#4', 'D3 A3 D4'))]; mel(A[14] - 1.5, B * 1.1, FELE, TEMA + ' ' + SVAR, 50); mel(A[14] - 1.5, B * 1.1, HARPE, 'D3:1 A3:1 F#3:1 A3:1 G3:1 D4:1 B3:1 D4:1 D3:1 A3:1 F#3:1 A3:1 A2:1 E3:1', 44); mo(O(14, 'ku') + .1, .014)
groove(A[15], O(15, 'gjerdene') - .3, ['Bm', 'F#m'], 46, 0, PIZZ, 24); svisj(O(15, 'lov') - .2, .4, .016); klikk(O(15, 'lov') + .2, .04); [(bank(O(15, 'gjerdene') + .1 + i * .07, .9), klikk(O(15, 'gjerdene') + .1 + i * .07, .03)) for i in range(12)]; n(O(15, 'gjerdene'), 2.6, SLO, 'B2 F#3 D4', 34); n(O(15, 'og'), 1.6, CEL, 'B2', 44)
groove(A[16], A[17] - .1, ['Em', 'Bm', 'G', 'A'], 46, 1, PIZZ, 24); [bip(O(16, 'dobbelt') - .15 + i * .16, 440 + 80 * i, .011, .08) for i in range(4)]; [svisj(O(16, 'arbeidet') - .3 + i * .05, .2, .008) for i in range(6)]
groove(A[17], O(17, 'men') - .1, ['A', 'D'], 50, 1, CHIP); bank(A[17] - .1, 1.4); F.floyte(A[17], .012, .4); n(O(17, 'men'), 2.4, SLO, 'B2 F#3 D4', 26); mo(O(17, 'kua') + .15, .024); mel(E[17] + .3, B * 1.15, FELE, SORG, 48); n(E[17] + .4, 3.6, CEL, 'B2 F#3', 34)
# 18-19 havna
F.sus(200, 900, .006, (A[18] - 2.5, 0), (A[18] - 1, 1), (E[19], 1), (E[19] + 2, 0), bob=.4); [F.maake(x, p) for x, p in ((A[18] - 1.4, .4), (O(18, 'britiske'), -.3), (A[19] + .3, .5))]; groove(A[18] - 1.5, O(18, 'hvem') - .2, ['D', 'G'], 50, 1, PIZZ, 24); [klikk(A[18] - 1 + i * .14, .014, -.2) for i in range(30)]; n(O(18, 'hvem'), 1.9, TREM, 'A3 C#4 E4', 34); groove(O(18, 'britiske'), O(18, 'krig') - .1, ['D', 'G', 'A', 'Bm'], 54, 1, PIZZ, 32); mel(O(18, 'britiske'), B, FELE, TEMA, 54); mel(O(18, 'britiske'), B, HORN, 'D3:2 G3:2 A3:2', 44)
[(F.legg(O(18, 'krig') - .1 + i * .33, F.slag(.7, 60, 900, 6), .034, p), F.dunk(O(18, 'krig') - .1 + i * .33, .07, 80, 40, .7)) for i, p in enumerate((-.5, .5, 0))]; groove(O(18, 'skaffer'), A[19] - .1, ['G', 'A', 'D'], 52, 1, PIZZ, 26); [mynt(O(18, 'markeder') - .1 + i * .1, .010, -.5 + .2 * i) for i in range(6)]
groove(A[19], O(19, 'maskiner') - .2, ['G', 'D', 'Em', 'A'], 52, 1, CHIP, 24); [mynt(O(19, 'handelen') + i / 9, .007, r.uniform(-.6, 0)) for i in range(26)]; t = O(19, 'maskiner') - .2; svisj(t, .4, .02); bank(t + .1, 1.3); treff(t + .1, 'Bm', 60); [klikk(t + .2 + i * .11, .018, .2) for i in range(14)]; [bip(O(19, 'ingen') + i * .2, 587 + 110 * i, .010, .12, .2) for i in range(3)]
# 20-21 lov og patent
groove(A[20], O(20, 'da') - .1, ['D', 'A', 'Bm', 'G'], 48, 1, PIZZ, 28); mel(A[20], B, HORN, 'D3:1 A3:1 D4:2 E4:1 D4:1 A3:2', 46); klikk(O(20, 'lover'), .04); bank(O(20, 'lover') + .1, 1); [mynt(O(20, 'skatter') + i * .1, .008, .2) for i in range(6)]; [F.dunk(x, .06, 90, 60, .25) for x in np.arange(O(20, 'da') - .2, O(20, 'komme'), .27)]; n(O(20, 'da'), 1.2, TREM, 'B2 F#3', 40); t = O(20, 'komme'); bank(t, 2.2); F.klokke(t, .012); bank(O(20, 'fabrikken') - .05, 2); treff(O(20, 'fabrikken'), 'D', 62)
groove(A[21], O(21, 'han') - .2, ['G', 'D', 'A'], 50, 1, CHIP, 22); bank(O(21, 'dampmaskin') - .2, 1.2); damp(O(21, 'dampmaskin'), .03); glid(O(21, 'under'), 900, 350, .9, .012); t = O(21, 'patent') - .05; klikk(t, .045); bank(t, 1.5); treff(t, 'D', 62); [F.legg(O(21, 'ingen') - .3 + i * .22, F.slag(.05, 300, 1500, 60), .02, .4) for i in range(5)]; bank(O(21, 'lov') - .15, 2.2); glid(O(21, 'lov'), 700, 200, .5, .014, .4); groove(O(21, 'lov'), A[22] - .5, ['G', 'A'], 50, 1, CHIP, 22)
# 22 alt møtes
t = O(22, 'seks') - .2; sm = O(22, 'smeller'); [(n(t + i * .2, .5, VIB, x, 62), bip(t + i * .2, 587 * 2 ** ([0, 4, 7, 9, 12, 16][i] / 12), .010)) for i, x in enumerate(FIG)]; n(t, sm - t, TREM, 'A3 C#4 E4', 46); glid(t + .5, 120, 900, sm - t - .5, .016); [stempel(sm - .9 + i * .15, .03 + .006 * i) for i in range(6)]
F.legg(sm, F.slag(3.0, 40, 1500, 1.4), .075); F.dunk(sm, .17, 72, 26, 2.6); treff(sm, 'D', 80); n(sm, 3, HORN, 'D3 A3 D4 F#4', 62); [bank(sm + .3 + i * .13, .8) for i in range(12)]; t = sm + .2; groove(t, A[23] - .1, ['D', 'G', 'A', 'D'], 62, 1, CHIP, 38); mel(t, B, FELE, TEMA, 64); mel(t, B, VIB, TEMA, 58); mel(t, B, FI, TEMA, 48); [F.floyte(sm + 1.2 + i * 1.6, .012, p) for i, p in enumerate((-.4, .5))]
groove(A[23], A[24] - .1, ['Bm', 'G', 'D', 'A'], 54, 1, CHIP, 26); [(bank(x, 1.1), n(x, .4, VIB, FIG[i], 58)) for i, x in enumerate(np.linspace(O(23, 'begynner') + .25, E[23] - .8, 5))]; [klikk(x, .013, r.uniform(-.6, .6)) for x in np.arange(O(23, 'begynner'), E[23], B / 4)]
F.sus(400, 5000, .010, (A[24] - .5, 0), (A[24], 1), (O(24, 'men'), 1), (O(24, 'kan'), .3), (O(25, 'alt'), .3), (O(25, 'alt') + .2, 0), (A[26], 0), (SL, 0)); groove(A[24], O(24, 'men') - .1, ['G', 'D'], 48, 1, PIZZ, 24); damp(O(24, 'damp'), .04); F.floyte(O(24, 'damp') + .1, .013); groove(O(24, 'damp'), A[25] - .05, ['A', 'D', 'G'], 56, 1, CHIP, 26); [F.dunk(O(24, 'kan') + i * .27, .07, 85, 45, .3) for i in range(8)]
# 25 stopp, og stillhet
klikk(A[25] + .4, .04); glid(A[25] + .5, 700, 90, 1.1, .02); bank(O(25, 'stopper'), 2.4); F.dunk(O(25, 'alt'), .10, 60, 24, 2.4); [damp(O(25, 'stopper') + .4 + i * .5, .012 / (i + 1)) for i in range(3)]; n(E[25] + .8, 1.8, CEL, 'D2', 24)
stempel(A[26] - .5, .08); damp(A[26] - .3, .03)
# 26-27
groove(A[26], O(26, 'det', 1) - .1, ['Bm', 'G', 'A'], 48, 1, PIZZ, 22); bip(O(26, 'idé') - .1, 1175, .014, .2); [n(O(26, 'det', 1) + .1 + i * .11, .5, VIB, x, 58) for i, x in enumerate(FIG)]; bank(O(26, 'geni') + .1, 1.2); groove(O(26, 'det', 1), A[27] - .1, ['G', 'A', 'Bm', 'D'], 54, 1, CHIP, 32); mel(O(26, 'det', 1), B * .9, FELE, TEMA, 56); bip(O(26, 'sted'), 880, .012, .12)
groove(A[27], O(27, 'hva') - .1, ['G', 'D', 'A'], 48, 1, VIB, 28); [bip(O(27, 'kan') + i * .13, 440 + 60 * i, .009, .08) for i in range(6)]; t = O(27, 'hva'); groove(t, SL - 2.6, ['Bm', 'G', 'A'], 50, 1, PIZZ, 30); [n(t + i * .22, .4, VIB, x, 58) for i, x in enumerate(FIG[:5])]; mel(E[27] - .4, B * .95, FELE, 'F#5:.5 E5:.5 D5:1 B4:.5 A4:.5', 52); n(SL - 2.7, 2.6, SLO, 'D3 A3 D4 F#4', 38); n(SL - 2.7, 2.4, VIB, 'D5 A5', 56); n(SL - 2.7, 2.4, EBA, 'D2', 58)
mus = F.orkester(sys.argv[2])
for k, (p, niv, pan) in EGNE.items(): M.PROG[k], M.NIV[k], M.PAN[k] = p, niv, pan
eg = {k: F.spill(k, sys.argv[2]) for k in EGNE}; lett = filt(eg[CHIP] + eg[EP] + eg[VIB], 110, 6000, 1); mus = mus + filt(eg[EBA], 40, 2000, 1) * .9 + lett * .85 + romklang(lett, 1.8, 4500) * .3
st, env = F.stemme(sys.argv[1], R); u = np.interp(F.t, [0, .4, SL - .9, SL], [0, 1, 1, 0])[:, None]; F.fx *= u * 1.3
F.miks(mus * u, st, env, sys.argv[3], [('pumpa', 0, A[4]), ('oppskrift', A[4], A[7]), ('kull', A[7], A[11]), ('jern', A[11], A[14]), ('enga', A[14], A[18]), ('havna', A[18], A[22]), ('byen', A[22], SL)])
