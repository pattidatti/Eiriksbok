"""Musikk og effekter til Irland. python filmer/irland/lyd.py <stemme.mp3> <orkester.sf2> <ut.wav>
Nyskrevet, D-dorisk, 72 slag i minuttet i tretakt. Åkeren har en liten vise på fløyte og harpe. Når kopiene trykkes, blir den til en runddans, og den stopper midt i når alt råtner.
Siden kommer den bare tilbake i biter, og hel én gang: på skipet. Hvert trykk i bildet har et mykt dunk, som en potet mot papir."""
import json, sys; from pathlib import Path
H = Path(__file__).resolve().parent; sys.path.insert(0, str(H.parent.parent / 'motor')); import lyd as M; from lyd import *
BLOKK, OBO, LUTT, TROMME = 'blokk obo lutt tromme'.split()
for k, prog, niv, pan in [(BLOKK, 74, .42, .2), (OBO, 68, .3, .25), (LUTT, 24, .7, .25), (TROMME, 116, .7, 0)]: PROG[k], NIV[k], PAN[k] = prog, niv, pan
class Trykk(Film):
    def orkester(self, sf2):
        with ThreadPoolExecutor(4) as ex: sp = dict(zip(PROG, ex.map(lambda i: self.spill(i, sf2), PROG)))
        myk = filt(sum(sp[k] for k in (CEL, BAS, SLO, FI, KOR, HORN, TREM, FELE, BLOKK, OBO)), 28, 6500, 1); pi = filt(sum(sp[k] for k in (PI, HARPE, PIZZ, KLOKKE, LUTT, TROMME)), 45, 5600, 1)
        return myk * .62 + pi * .85 + romklang(myk, 3.2) * .48 + romklang(pi, 3.2, 4200) * .5
TL = json.load(open(H / 'data/tidslinje.json')); R = TL['replikker']; SL = TL['slutt']; ORD = json.load(open(H / 'data/ord.json')); F = Trykk(SL, 33); n, mel, r = F.n, F.mel, F.r
N = lambda i: R[i]['start']
E = lambda i: R[i]['slutt']
O = lambda i, w, k=0: N(i) + [s for x, s in ORD[i] if x == w][k]
S = 60 / 72
def flate(t, d, ak, v=40, bas=None, i=SLO): n(t, d, i, ak, v); bas and n(t, d, BAS, bas, v + 6)
def rekke(t0, t1, akk, v=36):
    d = (t1 - t0) / len(akk)
    for k, (a, b) in enumerate(akk): flate(t0 + k * d, d * 1.08, a, v, b)
def plukk(t0, t1, ak, v=36, ins=HARPE, steg=S / 2, opp=0):
    t, k, d = t0, 0, (t1 - t0) / len(ak)
    while t < t1 - .05: w = T(ak[min(len(ak) - 1, int((t - t0) / d))][0]); n(t, steg * 2.4, ins, [w[[0, 2, 3, 1, 3, 2][k % 6] % len(w)] + opp], v - 6 * (k % 3 > 0)); t += steg; k += 1
def tromme(t0, t1, takt, m, v=44):
    t = t0
    while t < t1:
        for a, x, w in m:
            if t + a * takt < t1: n(t + a * takt, .5, TROMME, x, int(v * w))
        t += takt
DM, C_, F_, G_, AM, B_, GM, A_, D_ = ('D3 A3 D4 F4', 'D2'), ('C3 G3 C4 E4', 'C2'), ('F3 A3 C4 F4', 'F2'), ('G2 D3 G3 B3', 'G1'), ('A2 E3 A3 C4', 'A1'), ('Bb2 F3 Bb3 D4', 'Bb1'), ('G2 D3 G3 Bb3', 'G1'), ('A2 E3 A3 C#4', 'A1'), ('D3 A3 D4 F#4', 'D2')
VISE = 'A4:1.5 G4:.5 F4:1 D4:2 E4:1 F4:1 G4:.5 A4:.5 C5:1 A4:3'; SVAR = 'C5:1 D5:1 C5:.5 A4:.5 G4:1.5 F4:.5 E4:1 D4:3'; SMÅ = 'A4:1 F4:.5 G4:.5 D4:2'
alt = O(9, 'gjør') - .5; lokk = O(16, 'stenges') - .5
# 1 åkeren: visa, natta, stillheten
rekke(.2, E(0) + .6, [DM, C_, F_, DM], 30); plukk(.8, E(0), [DM, C_, F_, DM], 32); mel(1.0, S, BLOKK, VISE, 34)
a = E(0) + .8; n(a, N(1) - a + 1, TREM, 'D3 Ab3', 30); n(a, 5, BAS, 'D1', 40); mel(a + .2, S * 1.3, CEL, 'D3:1 Eb3:1 D3:1', 34); n(N(1) + .1, .8, TROMME, 'D2', 50)
rekke(N(1) + 1, N(3) - .4, [DM, GM, DM, B_, AM], 28); mel(N(2), S * 1.1, CEL, 'D3:2 F3:1 E3:2 D3:1 C3:2 D3:3', 34); mel(O(2, 'vinteren') - .3, S, FELE, SMÅ, 28)
# 2 kartet: rolig puls
a, b = N(3) - .3, N(5) - .4; ak = [DM, B_, GM, DM, F_, C_, F_, G_, AM, DM]; rekke(a, b, ak, 32); [n(O(3, 'poteter') + .1 + k * .13, .4, PIZZ, x, 44) for k, x in enumerate('D3 F3 A3 D4 A3 F3 E3 D3'.split())]
mel(O(3, 'irland'), S, HORN, 'D3:2 F3:1 E3:3', 38); mel(N(4) + .2, S, BLOKK, 'F4:1 G4:.5 A4:.5 C5:1 A4:2', 28); tromme(O(4, 'men'), b, S * 3, [(0, 'D2', 1), (.67, 'D2', .5)], 42); mel(O(4, 'styrt') - .3, S, HORN, 'A3:1 G3:1 F3:1 D3:3', 40)
# 3 jorda: tung, jevn gange. Lyst når poteten kommer
a, b = N(5) - .2, N(7) - .4; ak = [DM, C_, GM, AM, DM, B_, C_, DM]; rekke(a, b, ak, 34); tromme(a, b, S * 3, [(0, 'D2', 1), (.33, 'A2', .4), (.67, 'A2', .5)], 46); mel(N(5) + .5, S, CEL, 'D3:1 A3:1.5 G3:.5 F3:1 E3:1 C3:1 D3:3', 40); mel(O(5, 'rike'), S, HORN, 'F3:1 C4:1 Bb3:1 A3:3', 38); mel(N(6) + .2, S, OBO, 'D4:1 F4:1 E4:1 D4:1 C4:1 D4:3', 28)
a, b = N(7), E(7) + .8; ak = [F_, C_, G_, DM, F_, C_, DM]; rekke(a, b, ak, 32); plukk(a, b, ak, 38, LUTT); mel(O(7, 'poteten') - .4, S * .85, BLOKK, VISE, 36)
# 4 kopiene: runddans i trykkenes takt
a, b = N(8) - .3, alt; full = O(8, 'fattige') - .7; ak = [DM, C_, F_, G_]; rekke(a, full, ak, 28); plukk(a, full, ak, 34, HARPE, S / 2)
q = .3; ak = [DM, C_, F_, C_, DM, G_, AM, DM]; rekke(full, b, ak, 34); plukk(full, b, ak * 2, 42, LUTT, q); tromme(full, b, q * 6, [(0, 'D2', 1), (.33, 'A2', .45), (.5, 'D2', .7), (.83, 'A2', .45)], 44); mel(full, q, BLOKK, 'A4:1 G4:1 F4:1 D4:2 E4:1 F4:1 G4:1 A4:1 C5:2 A4:1 C5:1 D5:1 C5:1 A4:2 G4:1 F4:1 E4:1 D4:1 D4:3 A4:1 G4:1 F4:1 D4:2 E4:1 F4:1 G4:1 A4:1', 42)
n(alt, .9, TROMME, 'D2', 72); n(alt, 3.8, TREM, 'D3 Ab3', 40); n(alt, 4.5, BAS, 'D1 D2', 46); mel(alt + 1.7, S * 1.4, CEL, 'F3:1 E3:1 Eb3:1 D3:3', 34)
# 5 vinden
a, b = N(10) - .5, N(12) - .8; ak = [DM, GM, DM, B_, GM, AM, DM]; rekke(a, b, ak, 28); t, k = N(10), 0
while t < O(10, 'regner'): n(t, .3, PIZZ, 'D3 A3 F3 A3 E3 A3'.split()[k % 6], 36); t += S / 2; k += 1
mel(N(10) + .6, S, FELE, 'D4:2 F4:1 E4:2 D4:1 C4:1 D4:3', 30); mel(O(10, 'lander'), S, OBO, 'A4:1 G4:1 F4:1 Eb4:1 D4:3', 26); [n(O(11, 'uke') - .15 + k * .4, .5, TROMME, 'D2', 44 + 2 * k) for k in range(7)]; mel(O(11, 'bøndene'), S, CEL, 'A3:1 G3:1 F3:1 E3:1 D3:4', 36)
# 6 London: stive toner på horn og lutt
a, b = N(12) - .6, N(14) - .4; ak = [F_, C_, B_, F_, GM, DM, C_, AM, DM]; rekke(a, b, ak, 30); plukk(a, O(13, 'sommeren'), [F_, C_, B_], 34, LUTT); mel(N(12), S, HORN, 'F3:1 A3:1 C4:1 Bb3:1 A3:2', 36); mel(O(13, 'råtner') - .2, S, CEL, 'D3:1 F3:1 E3:1 D3:3', 38); n(O(13, '1846'), .7, TROMME, 'D2', 54); tromme(O(13, 'samtidig'), b, S * 3, [(0, 'D2', 1), (.67, 'D2', .5)], 44); mel(O(13, 'ny'), S, HORN, 'D3:1 A3:1 G3:1 E3:1 D3:3', 38)
# 7 veien: hammerslag i takt med dem i bildet, 0,95 slag i sekundet
a, b = N(14) - .3, N(15) - .5; rekke(a, b, [DM, AM, GM, DM], 32); tromme(a, b, 1 / .95, [(.6, 'D2', 1), (.1, 'A2', .4)], 48); mel(N(14) + .3, S, CEL, 'D3:1.5 E3:.5 F3:1 D3:2 C3:1 D3:3', 40)
# 8 suppa: visa i dur, til lokket faller
a, b = N(15) - .2, lokk; ak = [F_, C_, DM, B_, F_, C_, F_, G_]; rekke(a, b, ak, 32); plukk(a, b, ak, 34, LUTT); mel(O(15, 'suppekjøkkenene') - .2, S * .9, BLOKK, VISE, 34); mel(O(15, 'endelig') - .2, S * .9, FELE, SVAR, 34); n(lokk, .9, TROMME, 'D2', 70); mel(lokk + 1.0, S * 1.4, OBO, 'A4:1 F4:1 G4:1 D4:3', 24); n(lokk + .6, 4, CEL, 'D2 A2', 28)
# 9 valget og fattighuset
a, b = N(17), O(18, 'i'); ak = [DM, GM, AM, B_, GM, A_, DM, DM]; rekke(a, b, ak, 28); mel(N(17) + .4, S, HORN, 'D3:1 F3:1 E3:1 D3:3', 34); t, k = O(17, 'familiene'), 0
while t < N(18): n(t, .4, PIZZ, 'D3 A3 E3 Bb3'.split()[k % 4], 38); t += S; k += 1
mel(O(17, 'mat'), S, FELE, 'D4:1 F4:1 E4:1', 28); mel(O(17, 'beholde'), S, CEL, 'A3:1 F3:1 G3:1 E3:3', 34); n(O(18, 'mister'), .6, TROMME, 'D2', 52); n(O(18, 'huset'), .6, TROMME, 'D2', 52)
n(b, E(18) - b + 4, CEL, 'D2 A2', 26); mel(O(18, 'dør') + .2, S * 1.5, FELE, 'A4:1.5 G4:.5 F4:1 D4:3', 24); n(E(18), 4, KOR, 'D3 A3', 24); [n(t, 2.4, KLOKKE, 'D5', 20) for t in (E(18) + .8, E(18) + 2.6)]
# 10 havna og skipet vestover
a, b = N(19) - .4, N(21) - .6; ak = [DM, C_, B_, F_, C_, DM, GM, AM]; rekke(a, b, ak, 32); mel(N(19) + .2, S, CEL, 'D3:1 A3:1 G3:1 F3:1 E3:1 D3:2', 38); tromme(O(19, 'seiler') - .4, N(20), S * 3, [(0, 'D2', 1), (.67, 'A2', .5)], 40); plukk(N(20), O(20, 'men'), [F_, C_, DM], 34, LUTT); mel(O(20, 'fattigste'), S, OBO, 'A4:1 G4:.5 F4:.5 E4:1 D4:3', 28)
a, b = N(21) - .3, N(22) - .5; ak = [DM, C_, F_, C_, DM, G_, B_, C_, DM, D_]; rekke(a, b, ak, 36); plukk(a, b, ak, 34); mel(N(21) + .4, S * .9, BLOKK, VISE, 36); mel(E(21) - .6, S * .85, FELE, SVAR, 42)
# 11 folketallet og de tomme husene
[n(O(22, 'over') - 1.7 + k * .24, .5, PIZZ, x, 48) for k, x in enumerate('D3 F3 A3 D4 C4 A3 F3 D3'.split())]; rekke(N(22), N(23) - .5, [DM, F_, GM, AM], 26); [n(O(22, 'senere') - .4 + k * .42, 1.6, HARPE, x, 40) for k, x in enumerate('A4 F4 E4 D4'.split())]
a = N(23) - .3; ak = [DM, GM, B_, C_, AM, DM, B_, F_, C_, DM, DM]; rekke(a, SL - .8, ak, 30); mel(N(23) + .3, S, CEL, 'D3:1 F3:1 E3:1 D3:2 C3:1 D3:2', 34); mel(O(23, 'hvem'), S, HORN, 'F3:1 E3:1 D3:3', 32); plukk(N(24) - .6, E(24), [B_, F_, C_, DM], 30); mel(O(24, 'verden') - .2, S, BLOKK, SMÅ, 30); mel(E(24) - .2, S * 1.2, FELE, 'A4:1.5 G4:.5 F4:1 E4:3', 32)
# ---------- effekter
q_ = lambda d: np.arange(int(d * SR)) / SR
def dunk(t, g=.05, f=110, p=0): d = .3; F.legg(t, np.sin(2 * np.pi * f * q_(d) * (1 - .3 * q_(d))) * np.exp(-q_(d) * 20) + .35 * F.slag(d, 200, 1400, 34), g, p)
def skrap(t, d, g=.02, lo=500, hi=2600, p=0): x = filt(r.standard_normal(int(d * SR)), lo, hi); u = q_(d) / d; F.legg(t, x / x.std() * np.sin(np.pi * u) * (.7 + .3 * np.sin(q_(d) * 60)), g, p)
def pling(t, f=1900, g=.02, p=0): F.legg(t, sum(np.sin(2 * np.pi * f * m * q_(1.2)) * a * np.exp(-q_(1.2) * d) for m, a, d in [(1, 1, 5), (2.42, .5, 8), (4.1, .3, 12)]), g, p)
def skritt(a, b, steg=.42, g=.014):
    while a < b: F.legg(a, F.slag(.16, 300, 1900, 24), r.uniform(.7, 1.2) * g, r.uniform(-.3, .3)); a += steg * r.uniform(.9, 1.1)
def rull(t): skrap(t - .7, 1.5, .03, 160, 900)
def ark(t): skrap(t - .7, 1.4, .016, 1800, 6500)
m = lambda a, b, u=.5: E(a) + (N(b) - E(a)) * u
[rull(t) for t in (m(2, 3), m(7, 8), m(11, 12), N(19) - .8, N(22) - .85, m(22, 23))]; [ark(t) for t in (m(4, 5, .45), m(9, 10, .82), m(13, 14), m(14, 15), N(17) - .75, O(18, 'i') - .25, N(21) - .75)]
skritt(.4, O(0, 'legger') + 1.8); dunk(N(0) + .1, .07, 85); dunk(O(0, '1845') - .1, .06, 95); dunk(O(0, 'utenfor') - .1, .05, 90); dunk(N(1) + .4, .05, 90); skritt(N(1) + .6, N(1) + 3.4, .3); [skrap(E(0) + .3 + i * .5, .7, .012, 1200, 4200, r.uniform(-.5, .5)) for i in range(7)]
[skrap(N(2) + 1.6 + i * 1.96, .7, .034, 250, 1600) for i in range(2)]; F.klukk(O(2, 'grå') - .2, O(2, 'grøt') + .8, 14)
[dunk(N(3) + .35 + k * .13, .03, 130 + 8 * k) for k in range(10)]; [dunk(t, .05, 95) for t in (O(3, 'norge') - .1, O(3, 'million') - .1, N(4) + .1, O(4, 'england') - .1, O(4, 'dag') + .1, O(4, 'london'))]; skrap(O(4, 'styrt') - .5, .9, .02, 900, 3200)
a = O(5, 'tatt') - 1.2; [dunk(a + k * .42 + .1, .06, 100, .5 - k * .15) for k in range(7)]; skritt(a, a + 4.6, .2, .012); dunk(O(5, 'rike') - .1, .1, 62); [pling(O(5, 'betale') - .5 + .95 + k * .28, 2300 + 130 * k, .016) for k in range(4)]; [skrap(N(6) + .1 + k * .3, .4, .018, 1500, 5000) for k in range(7)]
[dunk(O(7, 'poteten') - 1.6 + k * .22, .04, 140) for k in range(5)]; [dunk(O(7, 'spiser') - .05 + k * .075, .022, 120 + 6 * (k % 5)) for k in range(24)]; dunk(O(7, 'fire') - .1, .07, 85)
k0 = O(8, 'bit') - .1; dunk(N(8) - .1, .09, 70); skrap(k0 - .12, .2, .03, 1800, 6000); dunk(k0, .07, 120); skrap(k0 + .9, .6, .024, 250, 1500); [dunk(O(8, 'derfor') + .2 + k * .25, .035, 130) for k in range(3)]
[dunk(O(8, 'kopi') - .5 + k * .5, .07, 85) for k in range(3)]; [dunk(O(8, 'fattige') - .7 + k * .075, .04, 90 + 5 * (k % 8), -.6 + (k % 8) * .17) for k in range(32)]
skrap(O(9, 'én') - .1, .8, .02, 300, 1500); [skrap(alt + i * .22, .6, .022, 250, 1500, r.uniform(-.6, .6)) for i in range(9)]
F.sus(250, 1400, .02, (0, 0), (E(0) + .2, 0), (E(0) + 1.4, 1), (N(1) + .5, .5), (N(3) - .6, .3), (N(3), 0), (m(9, 10, .7), 0), (N(10), 1.2), (O(10, 'regner'), .8), (N(12) - 1.2, .5), (N(12), 0), (m(13, 14), 0), (N(14), .5), (E(14), .4), (N(15), 0), (lokk, 0), (lokk + 1.5, .7), (N(17), .5), (N(18), .6), (O(18, 'i'), .5), (E(18) + 3, .7), (N(19), 0), (m(22, 23), 0), (N(23) + 1, .7), (SL, .6), bob=.6)
F.sus(2200, 7000, .012, (0, 0), (O(10, 'regner') - 1.2, 0), (O(10, 'regner') + .2, 1), (N(12) - 1.4, .8), (N(12) - .5, 0), (O(18, 'i') - .3, 0), (O(18, 'i') + .8, .7), (N(19) - 1.6, .7), (N(19) - .4, 0), (SL, 0))
[dunk(O(11, 'uke') - .15 + k * .4, .045, 105) for k in range(7)]; [dunk(O(12, 'mais') - .5 + k * .2, .06, 78) for k in range(5)]; dunk(N(12) - .4, .05, 100); skrap(O(13, 'sommeren'), .5, .024, 1500, 6000); skritt(O(13, 'samtidig'), O(13, 'samtidig') + 3, .4); skrap(O(13, 'blande') - .8, 1.2, .03, 200, 1300); [dunk(O(13, 'blande') + .3 + k * .12, .05, 70, -.5) for k in range(3)]
for f in (0, .45, .2):
    t = (np.ceil((N(14) - .8) * .95 + f) - f + .7) / .95
    while t < N(15) - .7: F.legg(t, F.slag(.18, 1200, 6000, 30), .026, -.5 + f); pling(t, 3100 + 500 * f, .010, -.5 + f); t += 1 / .95
[pling(O(14, 'mynter') - .25 + k * .32, 2400 + 140 * k, .018) for k in range(3)]; skritt(N(14), N(15) - .7, .4, .010)
F.klukk(N(15), lokk, 60); t = N(15)
while t < lokk: F.legg(t, F.slag(.06, 1200, 5000, 60), r.uniform(.003, .010), .2); t += r.uniform(.1, .4)
dunk(O(15, 'tre') - .1, .07, 85); skritt(N(16) - .4, lokk - .6, .45, .02); pling(lokk, 420, .06); dunk(lokk, .1, 80); skrap(lokk + .1, 1.6, .03, 2600, 7000); dunk(lokk + .75, .08, 90)
dunk(N(17) + .5, .08, 95); skrap(O(17, 'får') - .3, .5, .02); skrap(O(17, 'velge') - .4, .6, .016); dunk(O(18, 'mister') - .2, .09, 80); [dunk(O(18, 'mister') + .2 + k * .3, .06, 70, .4) for k in range(2)]; [dunk(O(18, 'huset') - .4 + k * .2, .06, 190) for k in range(3)]; skritt(O(18, 'i'), E(18) + 3, .5, .012)
F.sus(180, 1100, .014, (0, 0), (N(19) - 1, 0), (N(19), 1), (N(21) - 1, .9), (N(21) + 1, 1.2), (N(22) - 1.4, 1), (N(22) - .4, 0), (SL, 0), bob=.5); [F.maake(t, r.uniform(-.5, .5), .006) for t in (N(19) + .8, E(19) + .4, N(20) + 3, N(21) + .5, O(21, 'drar'), E(21) + 1.4)]
[F.stonn(N(19) + i * 1.7, 110 + 9 * (i % 3), .8, .010, .3) for i in range(12)]; skritt(N(19), O(19, 'seiler'), .3, .012); [dunk(O(20, 'inn') + .3 + k * .26, .045, 76, -.2) for k in range(11)]; dunk(O(20, 'inn') + .7, .05, 100); dunk(O(21, 'halvannen') - .1, .06, 85)
[dunk(O(22, 'over') - 1.7 + k * .24, .07, 88, -.6 + k * .17) for k in range(8)]; [skrap(O(22, 'senere') - .5 + k * .42, .5, .016, 1500, 5000) for k in range(4)]
[dunk(t, .08, 75, -.4) for t in (O(23, 'hvem') - .5, O(23, 'hvem', 1) - .4)]; dunk(N(24) - 1.1, .1, 66); [dunk(O(24, 'sjelden') - .2 + k * .15, .04, 105 + 6 * (k % 4), -.6 + k * .09) for k in range(11)]; dunk(O(24, 'noen') - .4, .06, 150, .4); F.maake(N(23) + 2, .4, .004)
stem, env = F.stemme(sys.argv[1], R); mus = F.orkester(sys.argv[2]) * F.kurve((0, 1), (alt, 1), (alt + .15, .8), (SL - 1.8, 1), (SL - .05, 0)); F.fx *= F.kurve((0, 1.4), (SL - 1.2, 1.4), (SL - .05, 0))
F.miks(mus, stem, env, sys.argv[3], [('åkeren', 0, E(2)), ('kartet', N(3), E(4)), ('jorda', N(5), E(7)), ('kopiene', N(8), E(9) + 3), ('vinden', N(10), E(11)), ('London', N(12), E(13)), ('veien', N(14), E(14)), ('suppa', N(15), E(16) + 3), ('valget', N(17), E(18) + 3), ('havna', N(19), E(20)), ('skipet', N(21), E(21) + 3), ('slutt', N(22), SL)])
