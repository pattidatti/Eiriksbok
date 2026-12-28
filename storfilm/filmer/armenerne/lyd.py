"""Partitur og effekter til Folkemordet på armenerne. python filmer/armenerne/lyd.py <stemme.mp3> <orkester.sf2> <ut.wav>
Alt er nyskrevet. En klarinett over en liggende tone gir klangen av rørblåserne i Kaukasus, og hakkebrettet er minnet i esken. Temaet (MINNE) hører til klassebildet.
Når barna forsvinner fra benken, er det bare vind og én tone. Kildene får hver sin tone, og de fire blir én akkord når de peker samme vei."""
import json, sys, numpy as np; from pathlib import Path
H = Path(__file__).resolve().parent; sys.path.insert(0, str(H.parent.parent / 'motor')); import lyd as L; from lyd import *
EKSTRA = (('brett', 15, .62, -.15), ('klar', 71, .5, .12), ('horn2', 69, .42, .2))
for k, p, n_, a_ in EKSTRA: L.PROG[k] = p; L.NIV[k] = n_; L.PAN[k] = a_
d = json.load(open(H / 'data/tidslinje.json')); ORD = json.load(open(H / 'data/ord.json')); R, SL = d['replikker'], d['slutt']; a = [r['start'] for r in R]; e = [r['slutt'] for r in R]; F = Film(SL, 23); n, mel, r = F.n, F.mel, F.r
def O(i, w, k=0): return a[i] + [x for x in ORD[i] if x[0].startswith(w)][k][1]
MINNE = 'A3:1 Bb3:1 D4:2 C4:1 Bb3:1 A3:3 G3:1 A3:3'; SVAR = 'D4:1 E4:1 F4:2 E4:1 D4:1 C4:1 Bb3:1 A3:4'; VEI = 'A3:2 D4:1 E4:1 F4:3 E4:1 D4:2 C4:2 D4:4'
def flate(t, d_, ak, v=30, bas=None, i=SLO): n(t, d_, i, ak, v); bas and n(t, d_, BAS, bas, v + 4)
def plukk(t, til, toner, steg, ins, v):
    N = [T(x)[0] for x in toner.split()]; i = 0
    while t < til - .05: n(t, steg * 1.8, ins, [N[i % len(N)]], v + (5 if i % 4 == 0 else 0)); t += steg; i += 1
def skritt(t0, t1, dt, g, lo=70, hi=420, spre=.3):
    t = t0
    while t < t1: F.legg(t + r.uniform(-.025, .025), F.slag(.11, lo, hi, 38), g * r.uniform(.6, 1), r.uniform(-spre, spre)); t += dt
def papir(t, g=.02, p=0): F.legg(t, F.slag(.3, 1500, 7500, 9) * np.sin(np.pi * np.linspace(0, 1, int(.3 * SR))), g, p)
def penn(t0, t1, g=.006):
    t = t0
    while t < t1: F.legg(t, F.slag(.11, 2600, 8500, 14) * np.sin(np.pi * np.linspace(0, 1, int(.11 * SR))), g * r.uniform(.5, 1), .15); t += r.uniform(.1, .17)
def lukker(t, g, p=0): F.legg(t, F.slag(.03, 1800, 7000, 90), g, p); F.legg(t + .07, F.slag(.05, 700, 3500, 60), g * .7, p)
def kirke(t, g=.03, f=392, p=0): q = np.arange(int(4.5 * SR)) / SR; F.legg(t, sum(np.sin(2 * np.pi * f * m * q) * w * np.exp(-q * c) for m, w, c in ((.5, .6, .7), (1, 1, .9), (1.19, .5, 1.3), (1.5, .35, 1.6), (2, .4, 2), (2.74, .2, 3))) * np.minimum(1, q * 90), g, p)
def fugl(t0, t1, ant, g=.0035):
    for _ in range(ant): t = r.uniform(t0, t1); p = r.uniform(-.7, .7); f0 = r.uniform(2300, 3600); [F.legg(t + j * .12, np.sin(2 * np.pi * np.cumsum(f0 + 600 * np.sin((q := np.arange(int(.08 * SR)) / SR) * 55 + j)) / SR) * np.sin(np.pi * q / .08) ** 2, g, p) for j in range(int(r.integers(2, 5)))]
# ---- arkivet
n(.5, 8, BAS, 'D2 A2', 28); n(1.4, 7, SLO, 'D3 A3', 22); mel(1.8, .62, 'brett', MINNE, 38, opp=12); papir(O(0, 'nesten'), .014); F.legg(O(0, 'noen'), F.slag(.35, 90, 500, 12), .02)
for i in range(4): papir(a[1] - .8 + i * .14, .012, -.4 + i * .25)
flate(a[1], 6.4, 'Bb2 F3 D4', 24, 'Bb1'); papir(O(1, 'bak') - .3, .024); penn(O(1, 'bak') + .3, O(1, 'bak') + 2.7); papir(O(1, 'hva') - .4, .024); n(O(1, 'hva') - .2, 4, KLOKKE, 'A5', 26); n(e[1] - .3, 3.4, 'klar', 'A3', 34)
flate(a[2], 7.6, 'D3 F3 A3', 24, 'D2'); mel(a[2] + .3, .58, 'klar', SVAR, 36); papir(a[2] - .2, .018); papir(O(2, 'kata') - .3, .02); [F.legg(O(2, 'misj') + i * .058, F.slag(.05, 900, 4200, 60), .010 * r.uniform(.6, 1), .1) for i in range(13)]
# ---- reisen og Musch
F.sus(200, 1000, .005, (a[3] - 1, 0), (a[3] + 1, 1), (a[4], .5), (a[4] + 2, 0), bob=.4); plukk(a[3] - .8, a[4] - .2, 'D4 A3 F4 A3 E4 A3 D4 A3 C4 G3 E4 G3', .3, 'brett', 30); plukk(a[3] - .8, a[4] - .2, 'D3 A2 C3 G2', 1.2, PIZZ, 38); mel(a[3], .6, FELE, VEI, 34); n(O(3, 'mus'), 4, KLOKKE, 'D5', 36); flate(a[3] - .6, 5, 'D3 A3', 24); flate(a[3] + 4.4, 5, 'Bb2 F3 D4', 26, 'Bb1')
fugl(a[4], O(5, 'men'), 13); mel(a[4], .5, 'brett', MINNE + ' ' + SVAR, 38, opp=12); flate(a[4] - .4, 4.6, 'F3 C4 A4', 26, 'F2'); flate(a[4] + 4.2, 5, 'D3 A3 F4', 26, 'D2'); lukker(O(4, 'barne') + .5, .05, -.3); F.legg(O(4, 'barne') + .55, F.slag(.6, 200, 2600, 7), .022, -.3); skritt(a[4] - .3, a[4] + 2.2, .13, .007, 120, 800, .6)
flate(a[5] - .4, 5.4, 'Bb2 F3 D4', 26, 'Bb1'); [kirke(O(5, 'kirk') - .2 + i * 1.15, .022, 392 if i % 2 == 0 else 330) for i in range(3)]; mel(a[5] + .2, .56, 'klar', VEI, 32); n(O(5, 'men') - .2, 4.4, BAS, 'A1 E2', 34); n(O(5, 'men'), 4, SLO, 'A2 E3', 26); F.dunk(O(5, 'men') + 1.35, .03, 90, 50, .5)
n(a[6], 7, BAS, 'D2', 32); n(a[6] + .2, 7, TREM, 'D3 Eb3', 20); mel(e[6] - 1.2, .8, CEL, 'D3:1 F3:1 E3:2 D3:1 C#3:1 D3:3', 40); F.sus(150, 700, .006, (a[6], 0), (a[6] + 2, 1), (a[7] - 1.5, .8), (a[7], 0), bob=.3); [n(O(6, 'ble') + i * .8, 3, PI, x, 30) for i, x in enumerate(('A3', 'F3', 'E3', 'D3'))]
# ---- 1908: glede, helt til de nye lederne sier hvem landet er for
F.legg(a[7] - 1, F.slag(.8, 120, 900, 5), .03); F.sus(350, 1500, .008, (a[7] - .6, 0), (a[7] + .3, 1), (e[7] - .4, .9), (a[8] + 1, 0), bob=3.5); plukk(a[7] - .2, a[8] + .2, 'D4 F#4 A4 F#4 E4 G4 A4 G4', .27, 'brett', 36); plukk(a[7] - .2, a[8] + .2, 'D3 A2 G2 A2', .54, PIZZ, 46); mel(a[7], .54, FELE, 'D4:1 E4:1 F#4:2 A4:2 G4:1 F#4:1 E4:2 D4:2', 38, opp=0); flate(a[7], 7, 'D3 A3 F#4', 28, 'D2')
n(a[8] + .6, 8, BAS, 'D2 Eb2', 34); n(a[8] + 1, 7, TREM, 'D3 A3', 24); F.sus(40, 220, .030, (O(8, 'bare') - .3, 0), (O(8, 'snakk'), 1), (O(8, 'tyrkisk') + 1.4, .5), (e[8], 0), bob=7); F.dunk(O(8, 'bare') + .2, .07, 60, 26, 3); mel(a[8] + 4.4, .7, 'klar', 'A3:1 Bb3:1 A3:3', 38)
# ---- riket går i stykker, og krigen
for i in range(4): t = O(9, 'falle') - .5 + i * .42; F.dunk(t, .035, 74, 40, 1); papir(t, .020, -.4)
flate(a[9] - .4, 4, 'G2 D3 Bb3', 28, 'G1'); flate(a[9] + 3.4, 4, 'A2 E3 C#4', 30, 'A1'); [n(O(9, 'kristne') + i * .55, 1, HORN, x, 40) for i, x in enumerate(('A2', 'Bb2', 'A2'))]
for i, t in enumerate(np.arange(a[10] - .3, a[11] - .8, .6)): F.dunk(t, .03, 66, 45, .7); n(t, .3, PIZZ, 'D3' if i % 4 else 'A2', 40)
skritt(a[10], a[11] - .8, .3, .011, 60, 420, .7); n(a[10], 8, BAS, 'D1 D2', 36); n(a[10] + .5, 7, TREM, 'D3 Eb3', 24); n(O(10, 'fien') - .2, 3.4, HORN, 'D3 A3', 36); [F.dunk(a[10] + .5 + i * .7, .03, 48, 24, 2) for i in range(5)]
# ---- natta 24. april
skritt(a[11] - 1, a[11] + 2.6, .33, .014, 80, 700, .4); F.sus(120, 600, .005, (a[11] - 1, 0), (a[11] + 1, 1), (a[13] - 1.5, .8), (a[13], 0), bob=.3); [F.legg(O(11, 'ble') - .9 + i * .22, F.slag(.12, 110, 600, 24), .040, .1) for i in range(3)]; n(a[11] - .4, 8.4, BAS, 'D2', 30); n(a[11] + 2.6, 6, SLO, 'D3 Eb3', 20); skritt(O(11, 'ble') + .5, a[12], .4, .010, 80, 500, .5)
for w, x in (('forf', 'D4'), ('lær', 'F4'), ('prest', 'A4'), ('pol', 'Bb4')): n(O(12, w) - .2, 4.4, HARPE, x, 38); n(O(12, w) - .2, 4, 'brett', x, 34)
for i, x in enumerate(('Bb3', 'A3', 'F3', 'D3')): n(O(12, 'fleste') + i * .5, 4, PI, x, 34)
flate(a[12] - .4, 6, 'Bb2 F3', 22, 'Bb1'); mel(e[12] + .2, .62, 'klar', 'A3:1 Bb3:1 A3:3', 36)
# ---- ordren
F.legg(a[13] - .9, F.slag(.7, 120, 900, 6), .024); penn(a[13] - .3, a[13] + 1.2, .008); F.dunk(O(13, 'ordren') - .02, .10, 110, 45, .8); F.legg(O(13, 'ordren'), F.slag(.12, 200, 1800, 26), .07); n(O(13, 'ordren'), 5, BAS, 'D1 D2', 40)
[papir(O(13, 'sendes') - .3 + i * .11, .010 * r.uniform(.5, 1), r.uniform(-.7, .7)) for i in range(22)]; n(O(13, 'sendes') - .4, 4, TREM, 'D3 Eb3 A3', 24)
# ---- mennene går
skritt(O(14, 'mennene') - .1, a[15] - .4, .17, .013, 60, 420, .5); n(a[14], 7.4, BAS, 'D2 A2', 30); mel(a[14] + .2, .66, CEL, 'A3:2 Bb3:1 A3:1 G3:2 F3:2 E3:3', 44); flate(a[14] + 3.2, 4, 'G2 D3 Bb3', 26)
# ---- ørkenen: temaet for veien i klarinett over én lang tone
F.sus(500, 2600, .0075, (a[15] - 1, 0), (a[15] + .6, .8), (a[16], 1), (a[17] - 1, .8), (a[17], 0), bob=.35); skritt(a[15] - .8, e[16] + 2.4, .24, .0085, 300, 1500, .6); n(a[15] - .8, 14.6, BAS, 'D2 A2', 30); n(a[15] - .4, 14, SLO, 'D3', 24); mel(a[15] - .4, .74, 'klar', VEI, 44); n(O(16, 'hundre') - .2, 5, SLO, 'Bb2 F3', 26); mel(O(16, 'hundre') + .6, .86, 'horn2', 'A3:1 Bb3:1 D4:2 C4:1 A3:2', 38)
# ---- Musch: vind, én klokke, og så nesten ingenting
F.sus(180, 900, .009, (a[17] - 1, 0), (a[17] + 1, 1), (a[19] - 1, .8), (a[19] + 1, .3), (a[20], 0), bob=.3); kirke(a[17] - .6, .020, 294); n(a[17] - .4, 8.6, BAS, 'D1 D2', 32); n(O(17, 'rundt') - .2, 4, SLO, 'D3 Eb3', 22)
[(lambda t: F.legg(t, filt(F.slag(.22, 700, 1700, 9)[:, None], 600, 1900)[:, 0] * (1 + .8 * np.sign(np.sin(np.arange(int(.22 * SR)) / SR * 2 * np.pi * 62))), .0035, r.uniform(-.6, .6)))(a[17] + x) for x in (.4, .8, 3.1, 6.4, 6.8)]
n(O(18, 'barna') + 4.9, 5, 'brett', 'A4', 32); mel(e[18] + 1.5, .95, 'brett', 'A3:1 Bb3:1 D4:2', 30, opp=12)
# ---- hjemreisen og lysene
flate(a[19] - .6, 4.6, 'D3 A3', 22, 'D2'); mel(a[19] + .1, .66, CEL, MINNE, 42); flate(O(19, 'så'), 4.8, 'Bb2 F3 D4', 28, 'Bb1'); skritt(O(19, 'så'), a[20] - .6, .4, .008, 200, 1000, .2)
n(a[20] - .4, 12, KOR, 'D3 A3', 30); n(a[20] - .2, 6, SLO, 'G2 D3 Bb3', 26); n(a[20] + 5.6, 7, SLO, 'A2 E3', 24); n(a[20], 12, BAS, 'D2', 28); [n(O(20, 'armen') + i * .47, 2.6, KLOKKE, x, 30 - i) for i, x in enumerate('A5 F5 E5 D5 A5 E5 D5 C5'.split())]; mel(e[20] - .6, .8, 'klar', 'D4:1 C4:1 Bb3:1 A3:3', 32)
# ---- staten i dag: nesten uten musikk
F.legg(a[21] - .9, F.slag(.8, 120, 900, 5), .026); F.sus(250, 1400, .0035, (a[21] - .6, 0), (a[21] + .4, 1), (e[21], .8), (a[22] + .4, 0), bob=2); [lukker(a[21] + x, .018, r.uniform(-.6, 0)) for x in (1.3, 3.1, 4.4)]; n(a[21], 6, BAS, 'D2 A2', 26); n(O(21, 'men'), 3, SLO, 'D3 E3', 20)
# ---- kildene: én tone for hver, og så alle sammen
[F.legg(a[22] - .5 + i * .22, F.slag(.2, 90, 500, 16), .018, -.5 + i * .33) for i in range(4)]; plukk(a[22], a[23] - .3, 'D3 A3 E3 A3', .5, 'brett', 28); n(a[22], 6, SLO, 'D3 A3', 22)
KL = (('bildene', 'D3 A3', 'D4'), ('ordren', 'F3', 'F4'), ('dommene', 'A3', 'A4'), ('fort', 'D4', 'D5')); s1 = O(24, 'likevel')
for w, ak, x in KL: t = O(23, w) - .15; n(t, s1 - t + .4, SLO, ak, 26); n(t, 4, HARPE, x, 44); F.legg(t, F.slag(.05, 500, 2500, 70), .02)
n(a[23], s1 - a[23], BAS, 'D2', 28); n(s1 - .2, 6.4, SLO, 'G2 D3 B3', 36); n(s1 - .2, 6.4, KOR, 'D3 G3 B3', 34); n(s1 - .2, 6.4, BAS, 'G1 G2', 36); mel(s1 + .1, .5, HARPE, 'G3:1 B3:1 D4:1 G4:1 B4:3', 40); mel(e[24] + .2, .5, 'klar', 'D4:1 E4:1 D4:3', 34)
# ---- ordet
n(a[25] - .4, 4, SLO, 'D3 A3', 20); [F.legg(t, F.slag(.05, 900, 4200, 60), .012, -.1) for t in np.arange(O(25, 'senere') - .4, O(25, 'folkemord') - .5, .17)]
for i in range(9): F.legg(O(25, 'folkemord') - .35 + i * .11, F.slag(.05, 900, 4200, 60), .02, .1)
n(O(25, 'folkemord'), 6, BAS, 'D1 D2', 40); n(O(25, 'folkemord'), 6, SLO, 'D3 F3 A3', 30); F.dunk(O(25, 'folkemord') + .5, .05, 60, 30, 2.4); mel(O(25, 'det', 2), .62, CEL, 'D3:1 F3:1 A3:2 G3:1 F3:1 E3:3', 42); flate(O(25, 'ødel'), 3.4, 'Bb2 F3', 26)
# ---- lampene
[n(O(26, '34') - .2 + i * .075, 1.6, 'brett', [62 + [0, 3, 5, 7, 10][i % 5] + 12 * (i // 18)], 26 + i // 4) for i in range(34)]; flate(a[26] - .2, 5.6, 'F3 C4 A4', 26, 'F2'); n(O(26, 'norge') - .2, 3.6, SLO, 'D3 A3', 22); n(O(26, 'norge') - .1, 4, PI, 'D3', 36)
# ---- arkivet igjen: temaet for bildet, nå helt ferdig
s = O(27, 'skrev'); flate(a[27] - .4, 5, 'D3 A3', 22, 'D2'); penn(s - .2, s + .3, .010); penn(s + .5, s + 2, .008); penn(O(27, 'handlet'), O(27, 'handlet') + .9, .008); mel(a[27] + .2, .58, 'brett', MINNE, 36, opp=12); flate(a[27] + 4.6, 4.6, 'Bb2 F3 D4', 28, 'Bb1'); F.legg(O(27, 'finne') - .6, F.slag(.4, 90, 700, 10), .024); papir(e[27], .02)
z = a[28]; mel(z - .1, .56, 'klar', MINNE, 40); mel(z - .1, .56, HARPE, MINNE, 38, opp=12); flate(z - .3, 4, 'F3 C4 A4', 30, 'F2'); flate(z + 3.4, 3, 'G2 D3 Bb3', 30, 'G1'); q = e[28] + .3; n(q, SL - q - .3, SLO, 'D3 A3 F#4', 34); n(q, SL - q - .3, KOR, 'D3 A3', 32); n(q, SL - q - .3, BAS, 'D2', 34); mel(q, .5, 'brett', 'D4:1 F#4:1 A4:4', 36); n(q + 2, 3, KLOKKE, 'D6', 28); fugl(z + 3, SL - 1.5, 6, .003)
sp = F.spill('brett', sys.argv[2]); bl = sum(F.spill(k, sys.argv[2]) for k in ('klar', 'horn2')); L.PROG = {k: v for k, v in L.PROG.items() if k not in [x[0] for x in EKSTRA]}
sp = filt(sp, 60, 5200, 1); bl = filt(bl, 110, 4200, 1); mus = F.orkester(sys.argv[2]) + sp * .8 + romklang(sp, 3.4, 4600) * .5 + bl * .6 + romklang(bl, 4.4, 4000) * .6
st, env = F.stemme(sys.argv[1], R); ut = np.interp(F.t, [0, .5, SL - 1.8, SL], [0, 1, 1, 0])[:, None]; F.fx *= ut * 1.7
F.miks(mus * ut, st, env, sys.argv[3], [('arkiv', 0, a[3]), ('musch', a[3], a[7]), ('1908', a[7], a[9]), ('krig', a[9], a[11]), ('april', a[11], a[13]), ('ordre', a[13], a[15]), ('ørken', a[15], a[17]), ('juli', a[17], a[19]), ('hjem', a[19], a[21]), ('kilder', a[21], a[25]), ('ordet', a[25], a[27]), ('slutt', a[27], SL)])
