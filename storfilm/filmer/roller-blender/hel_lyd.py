"""Musikk og lekelyder til hele «Roller». python filmer/roller-blender/hel_lyd.py <stemme.mp3> <orkester.sf2> <ut.wav>
Bruker prøvefilmens lyd.py for de scenene som er de samme, og skriver resten: samme tema, nye klær for hver rolle."""
import json, sys; from pathlib import Path
H = Path(__file__).resolve().parent; __file__ = str(H / 'lyd.py'); exec(compile((H / 'lyd.py').read_text(encoding='utf8').split('def orkester(sf2)')[0], 'lyd.py', 'exec')); ORK = 'def orkester(sf2)' + (H / 'lyd.py').read_text(encoding='utf8').split('def orkester(sf2)')[1].split('# banen er')[0]
G, GTR = F, TR
R = json.load(open(H / 'data/hel.json', encoding='utf8')); SL = R['slutt']; R = R['replikker']; F = Film(SL, 9); n, mel, r = F.n, F.mel, F.r; TR = np.zeros((F.N, 2)); ORD = {}
for l in open(H / 'data/ord.txt', encoding='utf8'): i, _, *w = l.split(); ORD[int(i)] = [(float(a), b.lower()) for a, b in (x.split(':', 1) for x in w if ':' in x)]
a_ = lambda i: R[i]['start']; b_ = lambda i: R[i]['slutt']; k_ = lambda i: (b_(i - 1) + a_(i)) / 2   # k_: klippet før replikk i
def o_(i, ordet, d): return next((t for t, w in ORD.get(i, ()) if w.startswith(ordet)), a_(i) + d * (b_(i) - a_(i)))

# ---------- det som er likt fra prøvefilmen ----------
for a, b, d in ((0, 47.0, 0), (47.0, 69.0, 41.0), (69.38, 74.7, 68.708)):
    F.noter += [(t + d, min(q, b - t + .8), i, x, v * (.80 if 18 <= t < 25 else 1)) for t, q, i, x, v in G.noter if a <= t < b]; i0, i1, j = int(a * SR), int(b * SR), int((a + d) * SR); m = np.minimum(1, np.minimum(np.arange(i1 - i0), np.arange(i1 - i0)[::-1]) / (.03 * SR))[:, None]
    F.fx[j:j + i1 - i0] += G.fx[i0:i1] * m; TR[j:j + i1 - i0] += GTR[i0:i1] * m

# ---------- satser ----------
def opp(akk, k): return [(T(b)[0] + k, [x + k for x in T(a)]) for b, a in akk]
def bakke(t0, t1, slag, akk, v, i, b=PIZZ, takt=4):
    k, t = 0, t0
    while t < t1 - slag * .6:
        bs, a = akk[(k // takt) % len(akk)]; q = k % takt
        if q == 0: n(t, slag * 1.2, b, [bs], v + 10)
        elif takt == 4 and q == 2: n(t, slag * .9, b, [bs + 7 if bs + 7 < 50 else bs - 5], v + 6)
        else: n(t, slag * .6, i, a, v)
        t += slag; k += 1
def sang(t0, t1, slag, linjer, v, k=0):
    """linjer: [(instrument, frase, oktav)]. Spilles etter hverandre til tida er ute; None er en pause på fire slag."""
    t, j = t0, 0
    while t < t1 - slag * 3:
        l = linjer[j % len(linjer)]; j += 1
        if l is None: t += 4 * slag; continue
        i, frase, o = l
        for w in frase.split():
            a, d = w.split(':'); d = float(d) * slag
            if t + d > t1: return
            if a != '-': n(t, d * 1.2, i, [T(a)[0] + o + k], v)
            t += d
A2 = 'E5:1 D5:.5 C5:.5 D5:1 G4:1 E4:1 G4:1 C5:2'; B2 = 'C5:.5 D5:.5 E5:1 G5:1 E5:1 F5:.5 E5:.5 D5:1 C5:2'; ROLIG = 'G4:2 C5:1 D5:1 E5:3 -:1'; MOLL = 'A4:1 C5:1 E5:1.5 D5:.5 C5:1 B4:1 A4:2'; MOLL2 = 'E5:1 D5:1 C5:1.5 B4:.5 A4:1 G#4:1 A4:2'; V1 = 'G4:1 C5:1 E5:1 D5:2 B4:1 C5:1 E5:1 G5:1 E5:3'; V2 = 'A4:1 C5:1 F5:1 E5:2 C5:1 D5:1 B4:1 G4:1 C5:3'
EM, DM, E7 = ('E2', 'E4 G4 B4'), ('D2', 'D4 F4 A4'), ('E2', 'D4 G#4 B4'); LUN = [C, FA, C, G7]; TRIST = [Am, DM, E7, Am]; MOLLR = [Am, FA, DM, E7]
def sats(t0, t1, slag, akk, k, linjer, v=44, i=GIT, b=PIZZ, takt=4, tromme=None, g=.9, tepp=None):
    bakke(t0, t1, slag, opp(akk, k), v - 6, i, b, takt); sang(t0, t1, slag, linjer, v, k)
    if tromme: groove(t0, t1 - .2, slag, g, tromme)
    if tepp: L = takt * slag; [n(t0 + j * L, L * 1.05, tepp, [x - 12 + k for x in T(akk[j % len(akk)][1])], v - 14) for j in range(int((t1 - t0) / L))]

# rolle, norm, forventning
sats(47.1, 56.3, .46, LUN, 0, [(KLAR, ROLIG, 0), (MAR, A2, 0)], 44, MAR, tepp=SLO)
sats(57.0, 63.1, .40, RUNDE, 2, [(FAG, 'C3:1 E3:.5 G3:.5 C4:1 A3:1 G3:1 E3:1 C3:2', 0), (MAR, 'E5:.5 D5:.5 C5:1 A4:2', 0)], 48, PIZZ, tromme='lett', g=.7)
sats(63.5, 66.8, .55, LUN, 5, [(FELE, 'E5:1 G5:1 C6:2 B5:1 G5:1', -12)], 42, HARPE, tepp=SLO)
sats(67.2, 74.0, .40, RUNDE, 0, [(KLAR, TEMA, 0), (FLO, SVAR, 0)], 46, GIT, tromme='lett', g=.7)
sats(74.5, 79.2, .37, LUN, 0, [(FLO, B2, 0), (MAR, 'C5:1 E5:1 G5:2', 0)], 46, MAR, tromme='lett', g=.85)
n(79.9, 2.6, FAG, 'D#3', 44); mel(80.4, .5, PIZZ, 'A3:1 D#4:1 -:1 F#4:1', 42); sats(83.1, 87.6, .42, LUN, 5, [(KLOKKE, 'G4:.5 C5:.5 E5:1 G5:1 C6:1 E6:1 G6:2', 0)], 42, HARPE, tepp=SLO)
# forventningene i hver rolle
sats(110.3, 118.0, .40, RUNDE, 0, [(KLAR, TEMA, 0), (MAR, SVAR, 0)], 46, GIT, tromme='lett', g=.75)
sats(118.4, 123.3, .42, [Am, FA], 0, [(MAR, 'A4:.5 C5:.5 D5:.5 E5:1 -:.5 D5:.5 C5:1 A4:1', 0)], 46, MAR, tromme='lett')
sats(123.7, 128.0, .31, RUNDE, 0, [(HORN, 'G3:1 C4:1 E4:1 G4:2 E4:1 G4:2', 0), (FLO, 'G5:1 C6:1 E6:.5 D6:.5 C6:1', 0)], 50, GIT, tromme='fest', g=.95)
sats(128.4, 133.0, .50, LUN, 5, [(FELE, 'A4:1 C5:1 G5:1.5 F5:.5 E5:1 C5:2', -5)], 42, HARPE, tepp=SLO)
sats(133.3, 137.9, .37, RUNDE, 0, [(MAR, 'C5:.5 E5:.5 G5:.5 E5:.5 F5:.5 D5:.5 C5:1 E5:1 D5:1 C5:2', 0)], 48, GIT, tromme='lett')
# kolleger, besteforeldre, date
sats(143.8, k_(25) + 4.3, .40, RUNDE, -2, [(KLAR, A2, 0)], 44, GIT, tromme='rolig'); q = o_(25, 'første', .86); n(148.0, 1.5, FI, 'F4 A4 C5', 34); mel(q - .1, .30, FELE, 'C5:1 F5:1 A5:2 G5:1 F5:1', 46); n(q - .1, 1.9, HARPE, 'F3 C4 A4', 44)
sats(151.1, 155.4, .40, LUN, 0, [(MAR, 'G4:1 C5:1 E5:1 -:1 G5:.5 E5:.5 C5:1', 0)], 46, PIZZ, tromme='lett', g=.8)
n(156.0, 5.2, SLO, 'C3 G3 E4', 28); mel(158.6, .5, KLOKKE, 'E5:1 G5:1 C6:2', 36); sats(161.4, 163.4, .28, [C, G7], 0, [(FAG, 'C3:.5 E3:.5 G3:.5 E3:.5 A3:.5 G3:.5 E3:.5 C3:.5', 12)], 50, MAR, tromme='fest', g=.8)
sats(163.8, 168.3, .37, RUNDE, 0, [(KLAR, TEMA, 0), (FLO, 'E6:1 C6:2', 0)], 48, GIT, tromme='fest', g=.85)
# rollekonflikt: to motiver som drar hver sin vei
def drag(t0, t1, k=0, v=44):
    t, j = t0, 0
    while t < t1 - .5: n(t, .3, PIZZ, [T('A2')[0] + k], v + 8); n(t + .33, .3, PIZZ, [T(('E3', 'D#3')[j % 2])[0] + k], v); (n(t, .9, KLAR, [T('E4')[0] + k], v - 6) if j % 4 == 0 else n(t, .9, FAG, [T('D#3')[0] + k], v) if j % 4 == 2 else None); t += .66; j += 1
drag(168.8, 175.2); q = o_(29, 'rollekonflikt', .85); bass(q, .13); n(q, 1.6, HORN, 'A3 D#4', 54); n(q, 2.0, BAS, 'A2', 50)
sats(175.8, 185.6, .44, MOLLR, 0, [(FAG, 'A2:1 C3:1 E3:1 D3:1 C3:1 B2:1 A2:2', 0), (KLAR, MOLL, 0)], 44, PIZZ, tromme='rolig', g=.8)
sats(186.2, 192.4, .33, MOLLR, 0, [(MAR, 'A4:.5 A4:.5 C5:.5 A4:.5 E5:.5 D5:.5 C5:.5 B4:.5', 0), None], 44, PIZZ, tromme='lett', g=.7); n(195.1, 2.6, SLO, 'A3 C4 E4', 30); mel(195.3, .6, KLAR, 'E5:1 C5:1 A4:2', 36); drag(198.0, 203.3)
sats(204.2, 210.1, .38, LUN, 0, [(KLAR, B2, 0), (KLOKKE, 'G5:.5 G5:.5 A5:1 G5:1 C6:1 B5:2', 0)], 46, GIT, tromme='lett'); sats(210.5, 213.8, .30, RUNDE, 0, [(HORN, 'G3:1 C4:1 E4:1 G4:2 E4:1 G4:2', 0)], 52, GIT, tromme='fest', g=.95)
mel(214.3, .55, KLAR, 'E5:1 C5:1 A4:2', 38); n(214.2, 3, SLO, 'A3 C4 E4', 30); mel(217.7, .55, HORN, 'G3:1 E3:1 D3:2', 44); n(217.6, 3, SLO, 'G3 B3 D4', 30); drag(221.2, 224.6, 0, 40); n(224.7, 3.4, SLO, 'C3 G3 E4', 34); mel(225.4, .6, HARPE, 'G4:1 C5:1 E5:2', 42)
# bygda (hardingfele-ish) og byen
sats(228.6, 240.2, .40, [C, G7, C, FA], 2, [(FELE, 'G4:.5 C5:.5 E5:1 D5:.5 E5:.5 C5:1 A4:.5 C5:.5 G4:1 C5:2', 0), (FLO, SVAR, 0)], 48, GIT, takt=4, tromme='rolig', g=.7)
sats(240.7, 242.6, .40, [C, G7], 2, [(FELE, 'G4:.5 C5:.5 E5:1 D5:1', 0)], 44, GIT); mel(o_(41, 'hvilken', .5), .3, FAG, 'D3:1 D#3:1 E3:2', 50); sats(244.4, 250.0, .42, [C, FA], 2, [(FELE, 'E5:1 D5:.5 C5:.5 A4:1 G4:1 C5:2', 0), (FELE, 'G4:1 A4:1 C5:2', 0)], 46, GIT); sats(250.4, 254.0, .36, [Am, EM], 0, [(MAR, 'E5:.5 -:.5 B4:.5 -:.5 G4:.5 A4:.5 B4:1', 0)], 44, MAR, tromme='lett')
# Goffman og teateret
sats(254.6, 263.8, .48, [C, Am, DM, G7], 0, [(FAG, 'C3:1 E3:1 G3:1 A3:1 G3:1 E3:1 C3:2', 0), (KLAR, TEMA, 0)], 46, PIZZ, tepp=SLO); sats(264.5, 274.2, .46, LUN, 0, [(HARPE, A2, 0), (KLAR, SVAR, 0)], 42, HARPE, tepp=SLO)
[tr(275.0 + j * .045, F.slag(.09, 900, 6000, 60), .004 + .0004 * j) for j in range(28)]; bass(276.4, .13); n(276.4, 1.8, HORN, 'C4 E4 G4', 56); n(276.4, 2, SLO, 'C3 G3 E4 C5', 48); sats(277.6, 282.2, .40, RUNDE, 0, [(KLAR, TEMA, 0)], 48, GIT, tromme='lett')
sats(282.8, 289.4, .38, RUNDE, 0, [(FLO, TEMA, 12), (HORN, 'G3:1 C4:1 E4:2 G4:3', 0)], 46, GIT, tromme='lett', g=.8); sats(290.2, 295.8, .62, [FA, C], 0, [(GIT, 'A4:1 C5:1 E5:2 D5:1 C5:3', 0)], 40, HARPE, tepp=SLO)
# restauranten: vals. kjøkkenet: samme melodi, løssluppent
sats(296.3, 305.4, .36, [C, G7, FA, C], 5, [(FELE, V1, -5), (FELE, V2, -5)], 44, PIZZ, takt=3, tepp=SLO); sats(305.8, 316.8, .31, RUNDE, 5, [(KLAR, TEMA, -5), (FAG, 'C3:.5 E3:.5 G3:1 A3:.5 G3:.5 E3:1 F3:1 D3:1 C3:2', 0), (MAR, SVAR, -5)], 48, GIT, tromme='fest', g=.8)
sats(317.4, 327.4, .42, LUN, 0, [(MAR, A2, 0), (KLAR, ROLIG, 0), (FLO, B2, 0)], 44, HARPE, tromme='rolig', g=.7); sats(328.0, 331.8, .40, RUNDE, 0, [(KLAR, TEMA, 0)], 44, GIT, tromme='lett', g=.7); sats(332.0, 334.8, .36, [Am, FA], 0, [(MAR, 'A4:.5 C5:.5 D5:.5 E5:1 D5:.5 C5:1', 0)], 48, MAR, tromme='fest', g=.8)
# sosiale medier
sats(335.2, 343.6, .36, [Am, FA, C, G7], 0, [(KLOKKE, 'E5:.5 G5:.5 A5:1 G5:.5 E5:.5 C5:1', 0), None, (MAR, 'A4:.5 C5:.5 E5:.5 G5:1 E5:.5 D5:1', 0)], 44, MAR, tromme='fest', g=.85); sats(344.1, 348.8, .42, [Am, FA], 0, [(MAR, 'A4:.5 C5:.5 D5:.5 E5:1 -:.5 D5:.5 C5:1 A4:1', 0)], 42, GIT, tromme='lett', g=.8)
q = o_(58, 'skjermdump', .55); n(q + .5, 2.6, SLO, 'A3 C4 D#4', 38); n(q + .5, 1.0, FAG, 'D#3', 54); [n(o_(58, 'deler', .75) + .09 * j, .3, PIZZ, [T('A3')[0] + j], 50) for j in range(10)]
# roller endrer seg
sats(352.0, 360.0, .48, LUN, 0, [(KLAR, ROLIG, 0), (HARPE, A2, 0)], 40, HARPE, tepp=SLO); q = o_(60, 'endret', .72); mel(360.2, .5, FAG, 'C3:1 D3:1 E3:2', 44); sats(q, 364.8, .46, [FA, C], 0, [(KLOKKE, 'C5:.5 F5:.5 A5:1 C6:2', 0)], 40, HARPE, tepp=SLO)
sats(365.3, 374.2, .42, RUNDE, 0, [(MAR, TEMA, 0), (KLAR, SVAR, 0)], 44, GIT, tromme='lett', g=.65); sats(374.8, 381.3, .40, [C, G7, C, G7], -2, [(KLAR, V1, 0), (FAG, 'C4:1 G3:1 E3:1 C3:3', 0)], 42, PIZZ, takt=3)
sats(381.8, 390.6, .37, LUN, 0, [(FLO, B2, 0), (KLAR, TEMA, 0), (MAR, A2, 0)], 46, GIT, tromme='lett', g=.85); n(391.2, 3.6, SLO, 'C3 G3 E4', 32); q = o_(64, 'folk', .40)
[n(q + a, .5, i, x, 52) for a, i, x in ((.2, MAR, 'C5 E5'), (1.6, KLAR, 'E5'), (2.4, FLO, 'G5'), (3.0, KLOKKE, 'C6'), (3.5, HORN, 'C4 E4 G4'))]; sats(q + 3.9, 400.5, .32, RUNDE, 0, [(FLO, TEMA, 0)], 46, GIT, tromme='fest', g=.8)
# svaret
n(401.4, 3.4, SLO, 'A3 C4 D#4', 26); mel(404.6, .5, KLAR, 'A4:1 C5:.5 D#5:1.5', 38); mel(406.8, .42, FI, 'E5:1 D5:1 C5:1', 36); mel(408.0, .36, MAR, 'A4:.5 C5:.5 D5:.5 E5:1', 48)
sats(411.4, 414.3, .50, [C, FA], 0, [(HARPE, 'G4:1 C5:1 E5:2 G5:1', 0)], 42, HARPE, tepp=SLO); sats(414.6, 427.3, .37, RUNDE, 0, [(KLAR, TEMA, 0), (MAR, SVAR, 0), (FLO, B2, 0), (HORN, 'G3:1 C4:1 E4:1 G4:1 A4:2 G4:2', 0)], 47, GIT, tromme='lett', g=.85)
sats(428.2, 434.6, .40, LUN, 0, [(FAG, 'C3:1 E3:1 G3:1.5 A3:.5 G3:1 E3:1 C3:2', 0), (KLAR, ROLIG, 0)], 45, MAR, tromme='rolig'); sats(434.9, 437.7, .30, RUNDE, 0, [(HORN, 'G3:1 C4:1 E4:1 G4:2 E4:1 G4:2', 0)], 50, GIT, tromme='fest', g=.95)
S5 = .37; groove(438.2, 443.2, S5, 1., 'fest'); komp(438.2, 443.2, S5, RUNDE, 48); mel(438.2, S5, FLO, TEMA, 50, 12); mel(438.2, S5, KLAR, TEMA, 46); mel(438.2 + 8 * S5, S5, HORN, 'C4:1 E4:1 F4:1 G4:2', 54); n(438.2, 4.6, SLO, 'C3 G3 E4', 42)
drag(443.9, 447.0, 0, 38); n(447.2, 3.4, SLO, 'F3 A3 C4 E4', 34); mel(447.5, .6, KLOKKE, 'A5:1 G5:1 E5:2', 36); n(451.0, 4.6, SLO, 'C3 G3 E4', 40); n(451.0, 4.4, BAS, 'C2', 40); mel(451.3, .46, KLAR, 'G4:1 C5:1 E5:.5 D5:.5 C5:2', 46); mel(453.3, .42, KLOKKE, 'G5:1 C6:1 E6:1.2 C6:2', 46)

# ---------- effekter ----------
def skiltlyd(t, g=1.): sus(t - .1, .25, .010 * g, 500, 3000); dunk(t + .12, .034 * g); klakk(t + .13, .018 * g)
def skritt(t0, t1, g=.018, p=0.): [klakk(t, g, p + .1 * (-1) ** j, 420 + 60 * (j % 2)) for j, t in enumerate(np.arange(t0, t1, .35))]
def latter(t, g=.010): [gulp(t + .45 * j, 3, f, g, p) for j, (f, p) in enumerate(((520, -.4), (430, .4), (560, -.3)))]
def sprut(t, g=.03): F.legg(t, F.slag(.25, 1200, 8000, 24), g); [pling(t + .05 * j, 1200 + 260 * j, .006, .3 * (-1) ** j) for j in range(6)]
def klikk(t, g=.03): F.legg(t, F.slag(.03, 2000, 9000, 150), g); F.legg(t + .09, F.slag(.04, 1500, 7000, 110), g * .8)
skiltlyd(48.7); [(snurr(o_(8, w, d) - .2), dunk(o_(8, w, d) + .05, .034), skiltlyd(o_(8, w, d) + .3, .7)) for w, d in (('oppgave', .55), ('plass', .64), ('forhold', .84))]; skritt(o_(8, 'oppgave', .55) - .8, o_(8, 'oppgave', .55) - .2)
skiltlyd(57.4); skritt(58.2, 59.4); skritt(59.9, 61.2); skiltlyd(o_(9, 'ofte', .55) + .1, .8); [klakk(63.6 + 1.65 * j, .008, 0, 300) for j in range(2)]; plopp(63.95, .03, .4, 340); skiltlyd(64.5, .8)
[F.legg(67.8 + .5 * j, F.slag(.06, 2500, 8000, 60), .006, -.3) for j in range(3)]; [F.legg(o_(11, 'retter', .48) + .22 * j, F.slag(.10, 2500, 7000, 30), .009) for j in range(4)]; [plopp(o_(11, 'behandler', .66) + .6 + .08 * j, .026, .5 * (-1) ** j) for j in range(2)]
skritt(74.5, 76.7); [(klakk(o_(12, w, d) + .3, .028, .3, 700), pling(o_(12, w, d) + .32, 1175 + 200 * j, .010, .3)) for j, (w, d) in enumerate((('møter', .42), ('hører', .64), ('gjør', .82)))]
[F.legg(t, F.slag(.22, 900, 5000, 14), .012) for t in (81.2, 82.3)]; q = o_(13, 'du', .47); [(plopp(q + .1 + .85 * i, .032, -.5 + .33 * i, 520 - 70 * i), klakk(q + .4 + .85 * i, .018, -.5 + .33 * i, 760 - 90 * i)) for i in range(4)]; [plopp(t, .024, p) for t, p in ((o_(13, 'andre', .95) - 1.5, -.6), (o_(13, 'andre', .95) - 1.1, .6))]; skiltlyd(o_(13, 'sosialisering', .62), .8)
ring(110.4, .006, .2); q = o_(19, 'rekker', .66); sus(q - .2, .3, .010, 800, 4000, -.2); [F.legg(o_(19, 'gjør', .85) + .16 * j, F.slag(.09, 2600, 8000, 40), .007, -.2) for j in range(6)]
plopp(119.6, .034, .2); pling(119.66, 1175, .012, .2); gulp(122.0, 6, 640, .011, .3); skritt(124.5, 126.2, .020, -.2); F.legg(126.7, F.slag(.5, 2800, 4200, 5), .012, .3); jubel(127.0, 1.2, .009)
[klakk(129 + 1.65 * j, .008, .3, 300) for j in range(3)]; gulp(131.6, 6, 600, .009, -.3); q = o_(23, 'betaler', .55); pling(q, 1760, .014, .2); pling(q + .09, 2349, .014, .2); skritt(136.4, 137.9, .018, -.3); [pling(137.2 + .12 * j, x, .010, -.5) for j, x in enumerate((1568, 1319))]
F.sus(300, 1600, .0014, (0, 0), (143.7, 0), (144.2, 1), (147.8, 1), (148.1, 0), (SL, 0), bob=3); gulp(144.6, 5, 420, .008, -.2); q = o_(25, 'første', .86); [plopp(q + .2 + .5 * i, .022, .1, 600) for i in range(2)]
dunk(151.4, .034, -.3); skiltlyd(o_(26, 'rollen', .45), .8); plopp(o_(26, 'hvordan', .62), .034, .3); skiltlyd(o_(26, 'hvordan', .62) + .4, .7); [F.legg(159.0 + .2 * j, F.slag(.10, 2600, 8000, 36), .005, -.2) for j in range(8)]; gulp(161.5, 9, 520, .012, .3); [klakk(161.6 + .35 * j, .012, .3) for j in range(5)]
skiltlyd(164.1); snurr(o_(28, 'fyller', .5) + .1); snurr(o_(28, 'fyller', .5) + 1.1); snurr(o_(28, 'personlighet', .85) - .1); sprut(o_(28, 'personlighet', .85))
def knirk(t0, t1, g=.012):
    for t in np.arange(t0, t1, 1.35): q = np.arange(int(.5 * SR)) / SR; f = 170 + 60 * np.sin(q * 6) + r.uniform(-20, 20); F.legg(t, filt(np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)) * np.sin(np.pi * q / .5) ** 2, 300, 1800), g * .6, r.uniform(-.5, .5))
knirk(169.2, 175); dunk(o_(29, 'rollekonflikt', .85) + .05, .09); klakk(o_(29, 'rollekonflikt', .85) + .06, .04); q = o_(30, 'lederen', .47); gulp(q, 7, 300, .012, -.4); plopp(q + .3, .028, -.3, 300); q = o_(30, 'ansatte', .72); gulp(q, 8, 560, .012, .4); plopp(q + .3, .028, .4, 480)
[tast(t, 9, .007) for t in (186.4, 187.6, 188.8, 190.2)]; [klakk(186 + .5 * j, .006, .4, 1500 if j % 2 else 1250) for j in range(13)]; ring(193.7, .011, .1); ring(194.5, .011, .1); knirk(198.2, 203.4); [F.legg(196.0 + .3 * j, F.slag(.12, 500, 2600, 26), .010, .1) for j in range(2)]
q = o_(34, 'bursdag', .7); plopp(q - .3, .03, .2); skiltlyd(q); q = o_(35, 'kamp', .7); skiltlyd(q - .1); jubel(q, 1.2, .010); q = .5; [klakk(217.8 + .5 * j, .008, .3, 1500 if j % 2 else 1250) for j in range(6)]
[sus(221.4 + 1.85 * j, .9, .006, 200, 1200, .4 * (-1) ** j) for j in range(3)]; klakk(226.6, .018, 0, 380); F.sus(1500, 5200, .0010, (0, 0), (228.3, 0), (229, 1), (240, 1), (240.6, 0), (244.3, 0), (245, 1), (249, 1), (250.5, 0), (SL, 0), bob=5); q = o_(39, 'floke', .6); [plopp(q - .9 + .2 * k, .018, r.uniform(-.5, .5), 380 + 30 * k) for k in range(9)]
for w, d in (('lærer', .35), ('naboen', .55), ('fotballtreneren', .8)): snurr(o_(40, w, d) - .3); skiltlyd(o_(40, w, d) + .1, .8)
plopp(o_(41, 'hvilken', .5), .034, 0, 300); skiltlyd(245.6, .7); F.sus(90, 700, .0040, (0, 0), (249.6, 0), (251.4, 1), (253.8, 1), (254.4, 0), (SL, 0), bob=2); [F.legg(t, filt(np.sign(np.sin(2 * np.pi * 370 * np.arange(int(.18 * SR)) / SR)), 300, 1500), .004, p) for t, p in ((251.7, -.5), (251.95, -.5), (253.0, .5))]
sus(254.4, 1.4, .020, 250, 2400); skritt(256.1, 257.7); skiltlyd(o_(43, 'erving', .8), .9); [(dunk(t, .055, p), klakk(t, .024, p)) for t, p in ((a_(45) + .5, 0), (a_(46) + .5, .4))]
sus(276.2, 1.3, .024, 250, 2400); [F.legg(281.0 + j * .1 + r.uniform(0, .05), F.slag(.05, 700, 3200, 80), .009, r.uniform(-.6, .6)) for j in range(12)]; skiltlyd(o_(48, 'frontstage', .35)); [F.legg(288.2 + j * .09 + r.uniform(0, .05), F.slag(.05, 700, 3200, 80), .010, r.uniform(-.7, .7)) for j in range(13)]
skiltlyd(o_(49, 'backstage', .02) + .2); skritt(291.6, 293.2, .014); dunk(o_(49, 'slappe', .5), .03); sus(294.0, 1.2, .010, 400, 1800); [F.legg(292.0 + j * .13, F.slag(.05, 500, 1500, 80), .0022, r.uniform(-.6, .6)) for j in range(20)]
F.sus(250, 1400, .0018, (0, 0), (296.2, 0), (297, 1), (305, 1), (305.6, 0), (SL, 0), bob=3); [pling(t, f, .006, p) for t, f, p in ((297.6, 2637, .3), (299.1, 2960, -.2), (302.4, 2489, .4), (304.9, 2794, .1))]; skritt(297.4, 300.2, .014, -.3)
F.sus(1800, 6000, .0022, (0, 0), (305.7, 0), (306.4, 1), (316.6, 1), (317.1, 0), (SL, 0), bob=8); [F.legg(t, tre(900 + 200 * r.random(), .3, 16), .012, r.uniform(-.4, .4)) for t in (306.6, 308.9, 311.7)]; gulp(312.8, 10, 460, .013, -.3); latter(o_(53, 'tulle', .7)); latter(o_(53, 'tulle', .7) + .9)
[snurr(t) for t in (319.4, 321.0, o_(54, 'klær', .6) - .3)]; skiltlyd(o_(55, 'frontstage', .38), .7); latter(332.4); latter(333.4, .008); skiltlyd(o_(55, 'backstage', .92) - .2, .7)
[snurr(t) for t in (336.9, 338.0)]; klikk(o_(56, 'bilde', .42) + .02, .045); [(plopp(o_(56, 'nøye', .72) + .25 * j, .022, .5 * (-1) ** j, 520 + 40 * j), pling(o_(56, 'nøye', .72) + .25 * j, 1319 + 120 * j, .005, .5 * (-1) ** j)) for j in range(6)]
[(plopp(a_(57) + d, .032, p), pling(a_(57) + d + .05, 1175, .010, p)) for d, p in ((-.1, -.3), (.95, .3), (1.95, -.3))]; q = o_(58, 'skjermdump', .55); klikk(q + .17, .055); [plopp(o_(58, 'deler', .75) + .07 * j, .020, r.uniform(-.7, .7), 420 + 35 * j) for j in range(12)]
F.sus(80, 460, .005, (0, 0), (351.8, 0), (353, 1), (357, 1), (358.3, 0), (SL, 0), bob=3); [F.legg(t, F.slag(.2, 1200, 6000, 16), .010) for t in (359.2, 361.0)]; dreie(o_(60, 'endret', .72) - .3, 1.3, .022); gulp(364.0, 3, 760, .009, -.1)
[plopp(a_(61) + .5 + .35 * i, .028, -.6 + .4 * i, 520 - 40 * i) for i in range(4)]; [klakk(o_(61, w, d) + .2, .022, p) for w, d, p in (('gutt', .72, -.6), ('jente', .8, -.2), ('mann', .87, .2), ('kvinne', .94, .6))]; [plopp(375.6 + .35 * i, .026, -.5 + .5 * i) for i in range(3)]; skiltlyd(o_(62, 'nitten', .25), .7); [klakk(o_(62, 'mor', .5) + .2 * j, .006, -.5, 1900) for j in range(5)]; F.legg(o_(62, 'far', .6), F.slag(.25, 1200, 6000, 14), .013); klakk(o_(62, 'datteren', .78), .016, .5, 900)
gulp(383.0, 4, 780, .009, -.2); q = o_(63, 'største', .42); [spark(q + (j + .02) / .75, .030) for j in range(5)]; jubel(388.5, 1.6, .007); q = o_(64, 'folk', .40); [(sus(q + a - .1, .3, .010, 900, 5000, p), dunk(q + a + .28, .034, p)) for a, p in ((.2, 0), (1.6, -.3), (2.4, .3), (3.0, -.6), (3.5, .6))]; jubel(399.2, 1.4, .009)
q = o_(65, 'falsk', .3); plopp(q, .030, 0, 300); gulp(407.2, 4, 620, .009, -.4); plopp(o_(65, 'chatten', .95) - .65, .036, .3); pling(o_(65, 'chatten', .95) - .6, 1175, .012, .3); tast(407.7, 6, .006)
[klakk(410.7 + .35 * j, .012, .3 * (-1) ** j, 600) for j in range(4)]; q = o_(66, 'tilpasser', .38); [snurr(q + a) for a in (.3, 2.0, 3.7)]; F.sus(80, 460, .005, (0, 0), (414.4, 0), (415.4, 1), (427, 1), (428, 0), (SL, 0), bob=3); [klakk(420.2 + .37 * j, .009, .4 * (-1) ** j, 900 + 160 * (j % 2)) for j in range(19)]
klakk(o_(68, 'elev', .5) + .3, .022, -.2); gulp(433.3, 5, 540, .012, -.2); q = o_(68, 'heier', .82); jubel(q - .1, 1.9, .014); [dunk(q + .52 * j, .016, -.2) for j in range(4)]; [plopp(437.9 + .09 * abs(i - 4), .018, (i - 4) * .18, 380 + 40 * i) for i in range(9)]; jubel(441.6, 1.5, .010)
knirk(444.0, 446.9, .010); sus(447.4, 1.4, .008, 300, 1400); skritt(450.7, 451.5, .016); F.sus(80, 460, .005, (0, 0), (450.6, 0), (451.6, 1), (453.4, 1), (454.6, 0), (SL, 0), bob=3); [klakk(454.0 + j * (.14 + .02 * j), .013 - .001 * j, 0, 900) for j in range(9)]; dunk(455.6, .02)

exec(compile(ORK, 'lyd.py', 'exec'))
if __name__ == '__main__':
    F.noter = [(t, d, i, x, v) for t, d, i, x, v in F.noter if t < SL - .1]; musikk = orkester(sys.argv[2]); musikk /= np.sqrt((musikk[np.abs(musikk).max(1) > .002] ** 2).mean()); TR_ = TR + romklang(TR, .8, 5000) * .25; musikk = musikk * .05 + TR_ * .50
    st, env = F.stemme(sys.argv[1], R); ut = np.interp(F.t, [0, .15, SL - .5, SL], [0, 1, 1, 0])[:, None]; F.fx *= ut * 3.2
    F.miks(musikk * ut, st, env, sys.argv[3], [('åpning', 0, 47), ('rolle', 47, 88), ('dagen', 88, 110), ('forventn.', 110, 151), ('spille', 151, 168), ('konflikt', 168, 228), ('bygd/by', 228, 254), ('goffman', 254, 296), ('restaurant', 296, 317), ('inntrykk', 317, 351), ('endring', 351, 401), ('svaret', 401, 438), ('slutt', 438, SL)])
