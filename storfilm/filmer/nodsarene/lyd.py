"""Musikk og effekter til Nødsårene. python filmer/nodsarene/lyd.py <stemme.mp3> <orkester.sf2> <ut.wav>
Nyskrevet, d-moll, 80 slag i minuttet. Kornveien har sitt eget motiv: fire toner på harpe som stiger mot en lys sekst. Det spilles helt mens tråden er hel, brister med den, og kommer helt tilbake til slutt."""
import json, sys; from pathlib import Path
H = Path(__file__).resolve().parent; sys.path.insert(0, str(H.parent.parent / 'motor')); import lyd as M; from lyd import *
BLOKK, OBO, LUTT, TROMME = 'blokk obo lutt tromme'.split()
for k, prog, niv, pan in [(BLOKK, 74, .42, .2), (OBO, 68, .3, .25), (LUTT, 24, .7, .25), (TROMME, 116, .7, 0)]: PROG[k], NIV[k], PAN[k] = prog, niv, pan
class Teppe(Film):
    def orkester(self, sf2):
        with ThreadPoolExecutor(4) as ex: sp = dict(zip(PROG, ex.map(lambda i: self.spill(i, sf2), PROG)))
        myk = filt(sum(sp[k] for k in (CEL, BAS, SLO, FI, KOR, HORN, TREM, FELE, BLOKK, OBO)), 28, 6500, 1); pi = filt(sum(sp[k] for k in (PI, HARPE, PIZZ, KLOKKE, LUTT, TROMME)), 45, 5600, 1)
        return myk * .62 + pi * .85 + romklang(myk, 3.2) * .48 + romklang(pi, 3.2, 4200) * .5
TL = json.load(open(H / 'data/tidslinje.json')); R = TL['replikker']; SL = TL['slutt']; ORD = json.load(open(H / 'data/ord.json')); F = Teppe(SL, 21); n, mel, r = F.n, F.mel, F.r
N = lambda i: R[i]['start']
E = lambda i: R[i]['slutt']
O = lambda i, w: N(i) + next(s for x, s in ORD[i] if x == w)
S = .75  # ett slag
def flate(t, d, ak, v=40, bas=None, i=SLO): n(t, d, i, ak, v); bas and n(t, d, BAS, bas, v + 6)
def rekke(t0, t1, akk, v=36):
    d = (t1 - t0) / len(akk)
    for k, (a, b) in enumerate(akk): flate(t0 + k * d, d * 1.08, a, v, b)
def plukk(t0, t1, ak, v=36, ins=HARPE, steg=S / 2, opp=0):
    t, k, d = t0, 0, (t1 - t0) / len(ak)
    while t < t1 - .05: w = T(ak[min(len(ak) - 1, int((t - t0) / d))][0]); n(t, steg * 2.2, ins, [w[[0, 2, 1, 3, 2, 1][k % 6] % len(w)] + opp], v - 5 * (k % 3 > 0)); t += steg; k += 1
def tromme(t0, t1, takt, m, v=44):
    t = t0
    while t < t1:
        for a, x, w in m:
            if t + a * takt < t1: n(t + a * takt, .5, TROMME, x, int(v * w))
        t += takt
DM, B_, F_, C_, GM, A_, D_ = ('D3 A3 D4 F4', 'D2'), ('Bb2 F3 Bb3 D4', 'Bb1'), ('F3 A3 C4 F4', 'F2'), ('C3 G3 C4 E4', 'C2'), ('G2 D3 G3 Bb3', 'G1'), ('A2 E3 A3 C#4', 'A1'), ('D3 A3 D4 F#4', 'D2')
TEMA = 'D4:1.5 F4:.5 A4:1 G4:1 F4:.5 E4:.5 D4:2'; SVAR = 'A4:1 C5:1.5 Bb4:.5 A4:1 G4:.5 F4:.5 E4:1 D4:3'; VEI = 'D4:.5 F4:.5 A4:1 C5:.5 D5:2.5'; VEIDUR = 'D4:.5 F#4:.5 A4:1 B4:.5 D5:2.5'; TOM = 'D4:.5 F4:.5 A4:1 -:.5 -:2'
PULS = [(0, 'D2', 1), (.5, 'D2', .45), (.75, 'A2', .4)]
brudd, kl = O(10, 'blokade') + .25, O(21, 'bestemmer') + .1
# 1 skogen: lav cello og en ensom fele
rekke(.2, N(1) - .3, [DM, B_, GM, DM], 30); mel(.6, S, FELE, TEMA, 34); mel(6.6, S, FELE, SVAR, 30); plukk(2, N(1), [DM, B_, DM], 22, LUTT, S)
rekke(N(1), O(2, 'men') - .3, [GM, A_, DM, B_, GM], 30); plukk(N(1), O(2, 'men') - .4, [GM, A_, DM, B_, GM], 28, LUTT); mel(E(1) + .1, .4, OBO, 'E4:1 F4:2', 26); mel(N(2) + .5, S, CEL, 'D3:2 F3:2 E3:2 D3:2', 34)
a = O(2, 'men'); rekke(a, N(3), [DM, F_, C_, F_], 36); mel(a + .3, S, HARPE, VEI, 42); mel(E(2) + .1, S * .9, HARPE, VEI, 46, 12); plukk(a + 3, N(3), [F_, C_, F_], 30)
# 2 kornveien: lyst, med puls
a, b = N(3), N(7) - .4; ak = [F_, C_, DM, B_, F_, C_, F_, B_, DM, B_, F_, C_]; rekke(a, b, ak, 34); plukk(a, b, ak, 34, LUTT); tromme(a, b, S * 2, PULS, 38); mel(a + .6, S, BLOKK, 'F4:1 A4:.5 C5:.5 D5:1 C5:1 A4:.5 G4:.5 F4:2', 32); mel(O(4, 'derfor') - .2, S * .8, FELE, 'C5:.5 A4:.5 F4:.5 A4:.5 G4:1 C5:1 A4:.5 G4:.5 F4:2', 34); mel(O(5, 'tre') - .1, S * .9, HARPE, VEI, 46); mel(N(6) + .2, S, HARPE, VEI, 46, 12); n(O(6, 'alt'), E(6) - O(6, 'alt') + .6, TREM, 'A3 E4', 28)
# 3 kartet, København og havet
a, b = N(7) - .2, O(8, 'bomber') - .5; rekke(a, b, [DM, GM, B_, A_, DM, A_], 38); tromme(a, b, S * 2, [(0, 'D2', 1), (.25, 'D2', .4), (.5, 'D2', .7), (.75, 'D2', .4)], 48); mel(a + .6, S, HORN, 'D3:1 A3:1.5 G3:.5 F3:1 E3:1 D3:2', 44); mel(O(7, 'britene'), S, HORN, 'F3:1 Bb3:1.5 A3:.5 G3:1 F3:1 E3:3', 40)
a = O(8, 'bomber') - .4; n(a, 3.4, TREM, 'D3 Ab3', 44); n(a, 3.4, BAS, 'D1 D2', 48); [n(a + .3 + i * .5, .6, TROMME, 'D2', 56 - 4 * i) for i in range(6)]; mel(O(8, 'seiler'), S, CEL, 'A3:1 G3:1 F3:1 E3:1 D3:3', 40); rekke(O(8, 'seiler'), N(9), [GM, DM], 30)
rekke(N(9), brudd - .1, [B_, GM, DM, GM, B_, A_, A_], 34); mel(N(9) + .2, S, OBO, 'D4:1 F4:1 E4:1 D4:2', 28); mel(O(9, 'britiske'), S, HORN, 'D3:2 E3:1 F3:2 G3:2 A3:3', 42); tromme(O(9, 'britiske'), brudd - .2, S * 2, [(0, 'D2', 1), (.5, 'D2', .5)], 46); n(N(10), brudd - N(10), TREM, 'A3 E4 A4', 34)
n(brudd, .8, TROMME, 'D2', 74); n(brudd, .5, PIZZ, 'D3 A3 Eb4', 66); mel(brudd + 1.1, S * 1.2, HARPE, TOM, 38)
# 4 barkebrød: få toner
rekke(N(11), N(13) - .3, [GM, DM, B_, A_, DM, GM], 28); plukk(N(11), N(12), [GM, DM, B_], 26, LUTT, S); mel(O(12, 'kysten'), S * .8, BLOKK, 'F4:.5 A4:.5 C5:1 A4:1', 28); mel(O(12, 'men'), S, CEL, 'A3:1 G3:1 F3:1 E3:1 D3:3', 36)
ak = [DM, GM, B_, A_] * 2; plukk(N(13), N(14), ak, 30, LUTT); rekke(N(13), N(14), ak, 24); mel(N(13) + .6, S, FELE, TEMA, 28); mel(O(13, 'malt') + .4, S, FELE, SVAR, 26)
n(N(14), 3.2, CEL, 'D2 A2', 28); mel(E(14) + .2, S * 1.2, OBO, 'A4:1 F4:1 E4:1 D4:2', 24)
n(N(15) + .4, 4.2, CEL, 'D2 A2', 26); mel(O(15, 'to') - .2, 1.0, CEL, 'D3:1 F3:1 E3:1 D3:2', 34); mel(E(15) + .2, .95, HARPE, 'D4:1 -:1 A3:1 -:1', 30); n(E(15) + .1, 3.6, KOR, 'D3 A3', 26); [n(t, 2.4, KLOKKE, 'D5', 22) for t in (O(15, 'to'), E(15) + 1.4)]
# 5 natta: spenning, dempet puls
a, b = N(16) + .4, O(17, 'oppdaget') - .1; n(a, b - a, TREM, 'D3 A3', 28); n(a, b - a, BAS, 'D1', 34)
t, k = N(16) + 1.2, 0
while t < b: n(t, .3, PIZZ, 'D3 A3 F3 A3 E3 A3 F3 A3'.split()[k % 8], 40); t += S / 2; k += 1
mel(O(16, 'seiler'), S, FELE, 'D4:2 E4:1 F4:2 E4:1 D4:2', 28); n(b, 2.6, TREM, 'D3 G#3 B3', 44); n(b, 1.2, TROMME, 'D2', 58); mel(O(17, 'kommer') - .1, S * .7, FELE, 'A4:.5 D5:.5 F#5:1 E5:.5 D5:.5 A4:1 D5:2', 40); rekke(O(17, 'kommer') - .2, N(18), [D_, D_], 36)
rekke(N(18), N(19), [DM, C_, DM, GM, A_, DM], 32); mel(N(18) + .4, S, CEL, 'D3:1 A3:2 G3:1 F3:1 G3:2 A3:3', 38); tromme(O(18, 'ror') - .4, O(18, 'britene'), S * 2, [(0, 'D2', 1), (.5, 'A2', .4)], 42); n(O(18, 'britene') - .1, 2.6, TREM, 'E3 Bb3', 38)
rekke(N(19), N(20), [GM, DM, B_, A_], 28); mel(N(19) + .4, S, OBO, SVAR, 24); plukk(O(19, 'et'), N(20), [B_, A_], 26)
rekke(N(20), kl - .3, [DM, F_, C_, F_, GM], 32); plukk(N(20), N(21), [DM, F_, C_, F_], 30, LUTT); mel(O(20, 'da') - .1, S, HARPE, VEI, 40); n(kl, .6, PIZZ, 'D3 Eb4', 60); n(kl, .7, TROMME, 'D2', 56); mel(kl + .7, S * 1.2, CEL, 'A3:1 G3:1 F3:1 E3:1 D3:4', 36); mel(E(21) + .3, S * 1.2, HARPE, TOM, 32)
# 6 de sier nei: temaet reiser seg
rekke(N(22), N(23) - .2, [DM, GM, B_, A_, DM, A_], 30); mel(N(22) + .3, S, FELE, TEMA, 30); tromme(O(22, 'derfor'), N(23), S * 2, [(0, 'D2', 1), (.5, 'A2', .5)], 38); mel(O(22, 'derfor'), S, HORN, 'D3:1 A3:1.5 G3:.5 F3:1 A3:2', 38)
rekke(N(23), N(24), [B_, GM, C_, A_], 32); mel(N(23) + .5, S, HORN, 'F3:1 E3:1 D3:2 C3:1 D3:2', 36)
a, b = O(24, 'nei') - .2, N(26) - .4; n(a, .7, TROMME, 'D2', 60); ak = [DM, F_, B_, C_, F_, C_, DM, B_, C_, F_]; rekke(a, b, ak, 38); tromme(a, E(24), S * 2, PULS, 42); plukk(a, b, ak, 32, LUTT); mel(O(24, 'eidsvoll'), S, FI, 'F4:1 A4:1.5 C5:.5 D5:1 C5:1 A4:.5 G4:.5 F4:2 G4:1 A4:3', 38); mel(N(25), S, FELE, 'D5:1 C5:.5 A4:.5 G4:1 A4:1 F4:3', 32)
n(N(26) - .2, E(26) - N(26) + 1.2, CEL, 'D2 A2', 28); mel(N(26) + .2, 1.0, FELE, 'D4:1.5 F4:.5 A4:1 G4:1 D4:2', 30); n(N(26), 5, KOR, 'D3 A3 D4', 24)
a = N(27) - .4; ak = [DM, B_, F_, C_, B_, D_]; rekke(a, SL - 1, ak, 34); plukk(a, SL - 2, ak, 30, LUTT); mel(N(27) + .6, S, CEL, 'D3:1 F3:1 A3:2 G3:1 F3:1 E3:2', 34); mel(O(27, 'hva') - .3, S, HARPE, VEIDUR, 46); mel(E(27) + .2, S, HARPE, VEIDUR, 44, 12)
# ---------- effekter
q_ = lambda d: np.arange(int(d * SR)) / SR
def traad(t, d=.16, g=.014, p=0): x = filt(r.standard_normal(int(d * SR)), 900, 3800); u = q_(d) / d; F.legg(t, x / x.std() * np.sin(np.pi * u) ** 1.4 * (.6 + .4 * np.sin(u * 95)), g, p)
def sy(a, b, hver=.24, g=.012):
    t = a
    while t < b: traad(t, .13, g * r.uniform(.6, 1.1), r.uniform(-.3, .3)); t += hver * r.uniform(.85, 1.15)
def tre(t, g=.1, f=180, p=0): d = .35; F.legg(t, np.sin(2 * np.pi * f * q_(d)) * np.exp(-q_(d) * 22) + .5 * F.slag(d, 300, 1800, 28), g, p)
def skrap(t, d, g=.02, lo=500, hi=2600): x = filt(r.standard_normal(int(d * SR)), lo, hi); u = q_(d) / d; F.legg(t, x / x.std() * np.sin(np.pi * u) * (.7 + .3 * np.sin(q_(d) * 60)), g)
def pling(t, f=1900, g=.02, p=0): F.legg(t, sum(np.sin(2 * np.pi * f * m * q_(1.2)) * a * np.exp(-q_(1.2) * d) for m, a, d in [(1, 1, 5), (2.42, .5, 8), (4.1, .3, 12)]), g, p)
def ryk(t, g=.06): F.legg(t, F.slag(.12, 500, 5200, 30), g); traad(t + .04, .7, g * .4)
def snoskritt(a, b, steg=.42):
    t = a
    while t < b: F.legg(t, F.slag(.2, 700, 3600, 18), r.uniform(.012, .02), r.uniform(-.3, .3)); t += steg * r.uniform(.9, 1.1)
snoskritt(.3, N(1) - 1.1); [skrap(N(1) + .4 + i * .85, .55, .024) for i in range(7)]; F.legg(O(1, 'spise') + .1, F.slag(.1, 1200, 5000, 40), .02); sy(N(2) + 3, O(2, 'folk') + .6); sy(N(3) - 1.4, N(3) + .4, .18); sy(N(4) + 1.6, N(4) + 3.2, .18)
[tre(O(4, w) + 1.05, g, f) for w, g, f in (('tømmer', .07, 110), ('fisk', .03, 300), ('jern', .05, 420))]; pling(O(4, 'jern') + 1.05, 1300, .02); [tre(O(4, 'kjøper') + 1.2 + i * .3, .04, 90) for i in range(4)]; [tre(O(5, 'fire') + .1 + i * .22, .035, 200) for i in range(4)]; [pling(O(5, 'tre') + i * .35, 1500 + 240 * i, .016) for i in range(3)]
sy(N(6) - .3, N(6) + 2.6, .15, .011)
[sy(O(7, 'ferd') - .7 + i * .3, O(7, 'ferd') - .3 + i * .3, .1, .013) for i in range(10)]; sy(O(7, 'britene') - .4, O(7, 'britene') + .8, .12, .013)
bo = O(8, 'bomber') - .6
for i in range(9): F.dunk(bo + .5 + i * .33, .075 if i < 5 else .05, 75, 32, 1.1); F.legg(bo + .5 + i * .33, F.slag(.6, 120, 1500, 9), .035, r.uniform(-.5, .5))
F.sus(200, 1600, .014, (0, 0), (bo + .6, 0), (bo + 2, 1.2), (N(9), .8), (N(9) + 4, .2), (N(9) + 6, 0), (SL, 0), bob=5)
for i in range(6): F.stonn(O(9, 'britiske') - .3 + i * 1.1, 92 + 9 * (i % 3), .9, .016, .3)
ryk(brudd, .1); traad(brudd + .1, 1.4, .03); ryk(kl, .06); pling(kl - .1, 2600, .018); skrap(kl - .5, .35, .02, 1800, 6000)
[pling(O(11, 'dyrt') - .9 + i * .24, 2100 + 130 * i, .014) for i in range(8)]; skrap(O(11, 'borte'), .5, .02, 300, 1600); skrap(O(11, 'avlingene'), 1.2, .014, 1500, 5200)
F.klukk(O(13, 'vann') - .2, O(13, 'vann') + 1.6, 16); [skrap(O(13, 'malt') - .1 + i * .5, .5, .026, 160, 900) for i in range(8)]; [F.legg(N(14) + .3 + i * .55, F.slag(.09, 900, 4200, 45), .014, r.uniform(-.3, .3)) for i in range(5)]; sy(E(14) + .3, E(14) + 3.4, .3, .012)
t = .2
while t < 1: t += 1
def ild(a, b):
    while a < b: F.legg(a, F.slag(.06, 1200, 5000, 60), r.uniform(.003, .009), .4); a += r.uniform(.12, .5)
ild(N(13) - .5, N(15) + 1.5); [(tre(t, .03, 130), traad(t, .3, .012)) for t in np.linspace(O(15, 'to') + .3, E(15) + 2.2, 11)]
[tre(O(16, 'laster') + .4 + i * .38, .035, 95) for i in range(4)]; F.klukk(O(16, 'seiler') - .2, O(17, 'mister') + 1, 26); [tre(O(17, 'mister') + .8 + i * .22, .035, 90) for i in range(4)]
a = N(18) + 1.2
while a < O(18, 'britene') - .4: F.stonn(a, 170, .35, .01, -.2); F.klukk(a + .4, a + .9, 4); a += 1.96
sy(O(18, 'terje') - .5, O(18, 'terje') + 1.6, .2, .009); tre(O(18, 'tar'), .06, 100); [tre(O(19, 'noen') + .2 + i * .35, .04, 90) for i in range(3)]; sy(O(19, 'trenger') + .2, O(19, 'trenger') + 1.9, .08, .009); sy(O(20, 'da') - .4, E(20), .16, .010); sy(O(21, '1812'), E(21) + .3, .2, .009)
tre(O(22, 'derfor') + .2, .07, 120); a = O(22, 'derfor') + .9
while a < E(22): skrap(a, .16, .012, 2400, 7000); a += .22
sy(O(23, 'sverige') - .7, O(23, 'sverige') + .8, .1, .012); sy(O(24, 'lager') - .4, O(24, 'lager') + 1.4, .12, .012); sy(N(26) + 1.5, E(26) + .6, .3, .008); sy(N(27) + 1.2, N(27) + 4.2, .16, .011)
F.sus(180, 1100, .012, (0, 0), (O(2, 'men') + 1.4, 0), (O(2, 'men') + 3, 1), (N(3), .3), (E(3) + 1.6, .8), (N(5), .6), (N(6) + 2, 1), (N(7), 0), (N(8) + 3, 0), (N(8) + 4, .4), (O(9, 'britiske'), .7), (N(10), 1.1), (N(11), .9), (N(12) + 2, .6), (O(12, 'men') + 1, 0), (N(16) - 1, 0), (N(16) + 1, .9), (N(18), .9), (N(22), .7), (E(22), .5), (N(23) + 1, 0), (N(27), 0), (N(27) + 2, 1), (SL, .8), bob=3)
F.sus(300, 900, .010, (0, 1), (N(2), .8), (O(2, 'men') + 3, .3), (N(3), 0), (O(12, 'men'), 0), (O(12, 'men') + 1.2, 1), (N(13), .35), (O(15, 'i'), .4), (O(15, 'to'), 1.1), (N(16) - .6, 1), (N(16) + 1, .3), (N(18), .2), (N(19), 0), (N(26), 0), (N(26) + 1, .6), (N(27), .3), (SL, .3), bob=.8)
for t in (O(2, 'men') + 3.2, N(4) + 1, N(6) + 1.5, O(9, 'britiske') + 3, N(12) + 1, N(18) + 2.4, N(20) + 1, N(27) + 2.4, E(27) + 1): F.maake(t, r.uniform(-.5, .5), .005)
stem, env = F.stemme(sys.argv[1], R); mus = F.orkester(sys.argv[2]) * F.kurve((0, 1), (brudd + .5, 1), (brudd + .9, .35), (N(11) - .4, .9), (SL - 1.8, 1), (SL - .05, 0)); F.fx *= F.kurve((0, 1.8), (SL - 1.2, 1.8), (SL - .05, 0))
F.miks(mus, stem, env, sys.argv[3], [('skogen', 0, E(2)), ('kornveien', N(3), E(6)), ('ranet', N(7), E(10)), ('barkebrød', N(11), E(15)), ('natta', N(16), E(17)), ('Terje', N(18), E(18)), ('lisens', N(19), E(21)), ('nei', N(22), E(25)), ('slutt', N(26), SL)])
