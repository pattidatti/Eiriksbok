"""Partitur og lekelyder til «Roller». python filmer/roller-blender/lyd.py <stemme.mp3> <orkester.sf2> <ut.wav>
Lekebutikk-orkester: marimba, pizzicato, klokkespill, klarinett og trommer. Ett tema i C-dur som får nye klær for hver rolle, akkurat som hovedpersonen."""
import json, sys; from pathlib import Path
H = Path(__file__).resolve().parent; sys.path.insert(0, str(H.parent.parent / 'motor')); import lyd as M; from lyd import *
MAR, KLAR, FAG, GIT, FLO = 'marimba klarinett fagott gitar floyte'.split()
for i, prog, niv, pan in ((MAR, 12, .85, -.2), (KLAR, 71, .5, .2), (FAG, 70, .5, .35), (GIT, 24, .7, -.3), (FLO, 73, .42, .1)): M.PROG[i], M.NIV[i], M.PAN[i] = prog, niv, pan
TL = json.load(open(H / 'data/tidslinje.json')); R = TL['replikker']; F = Film(TL['slutt'], 9); n, mel, r = F.n, F.mel, F.r; SL = TL['slutt']
TR = np.zeros((F.N, 2))


def tr(t, x, g, p=0.):
    a = int(t * SR); x = np.stack([x * np.sqrt((1 - p) / 2), x * np.sqrt((1 + p) / 2)], 1); m = min(len(x), F.N - a)
    if m > 0: TR[a:a + m] += x[:m] * g


# ---------- trekk av tre ----------
def tre(f=700, d=.16, k=38): q = np.arange(int(d * SR)) / SR; return (np.sin(2 * np.pi * f * q) + .5 * np.sin(2 * np.pi * f * 2.76 * q) * np.exp(-q * 40) + .25 * np.sin(2 * np.pi * f * 5.4 * q) * np.exp(-q * 90)) * np.exp(-q * k) * np.minimum(1, q * 2500)
def klakk(t, g=.03, p=0., f=520): F.legg(t, tre(f, .2, 34), g, p); F.legg(t, F.slag(.05, 900, 6000, 110), g * .35, p)
def dunk(t, g=.05, p=0.): F.legg(t, tre(190, .35, 20), g, p); F.legg(t, F.slag(.12, 90, 900, 40), g * .5, p)
def sus(t, d, g=.02, lo=350, hi=3200, p=0.): x = filt(r.standard_normal(int(d * SR)), lo, hi); F.legg(t, x / x.std() * np.sin(np.linspace(0, np.pi, len(x))) ** 1.6, g, p)
def dreie(t, d, g=.02):
    """Karusellen dreier: tannhjul av tre som tikker fort, så saktere, og et dunk når den står."""
    sus(t, d, g * .45, 90, 700); k = np.linspace(0, 1, 15); [klakk(t + d * (.5 - .5 * np.cos(np.pi * a)), g * .55, -.2 + .4 * a, 900 + 160 * (i % 2)) for i, a in enumerate(k)]; dunk(t + d, g * 1.7)
def snurr(t, g=.022): sus(t, .55, g, 700, 5200); klakk(t + .5, g * 1.5, 0, 640)
def plopp(t, g=.03, p=0., f=420): q = np.arange(int(.15 * SR)) / SR; F.legg(t, np.sin(2 * np.pi * np.cumsum(f * (1 + 2.6 * q / .15)) / SR) * np.exp(-q * 22) * np.minimum(1, q * 400), g, p)
def pling(t, f=1320, g=.012, p=0.): q = np.arange(int(.9 * SR)) / SR; F.legg(t, (np.sin(2 * np.pi * f * q) + .4 * np.sin(2 * np.pi * f * 2.01 * q)) * np.exp(-q * 7) * np.minimum(1, q * 800), g, p)
def ring(t, g=.012, p=0.): [pling(t + .11 * j, x, g, p) for j, x in enumerate((1319, 1568, 1319, 1568))]
def tast(t, ant, g=.008): [F.legg(t + j * .085 + r.uniform(0, .03), F.slag(.03, 1800, 7000, 160), g, .15) for j in range(ant)]
def gulp(t, ant, f, g, p):
    """Leken stemme i telefonen: små lyder uten ord."""
    for j in range(ant): q = np.arange(int(.10 * SR)) / SR; a = f * r.uniform(.85, 1.25); F.legg(t + j * .15, filt(np.sin(2 * np.pi * np.cumsum(a * (1 + .5 * q)) / SR) * np.sin(np.pi * q / .10), 500, 2400), g, p)
def spark(t, g=.05): q = np.arange(int(.22 * SR)) / SR; F.legg(t, np.sin(2 * np.pi * np.cumsum(150 * np.exp(-q * 9) + 55) / SR) * np.exp(-q * 18), g, -.2); F.legg(t, F.slag(.05, 700, 4000, 90), g * .4, -.2)
def jubel(t, d, g): x = filt(r.standard_normal((int(d * SR), 2)), 500, 2300); a = 1 + .5 * np.sin(np.arange(len(x)) / SR * 2 * np.pi * 5.3)[:, None]; F.legg(t, x / x.std() * a * np.interp(np.linspace(0, 1, len(x)), [0, .12, .5, 1], [0, 1, .7, 0])[:, None], g)


# ---------- trommer ----------
def bass(t, g=.10): q = np.arange(int(.3 * SR)) / SR; tr(t, np.sin(2 * np.pi * np.cumsum(48 + 70 * np.exp(-q * 32)) / SR) * np.exp(-q * 13), g)
def visp(t, g=.02, d=22): tr(t, F.slag(.2, 1800, 9000, d), g, .15)
def blokk(t, g=.02, f=1100, p=-.25): tr(t, tre(f, .1, 60), g, p)
def groove(t0, t1, slag, g=1., m='lett'):
    k, t = 0, t0
    while t < t1 - .05:
        q = k % 8
        if m != 'rolig' and q in (0, 5) or q == 0: bass(t, .085 * g)
        if q in (2, 6): visp(t, .020 * g)
        if m == 'fest' and q % 2: visp(t, .009 * g, 60)
        if m != 'rolig' and q in (0, 3, 6): blokk(t, .013 * g, 1100 if q else 880)
        t += slag / 2; k += 1


def komp(t0, t1, slag, akk, v=44, i=GIT, b=PIZZ):
    """Bass på 1 og 3, akkord på 2 og 4."""
    k, t = 0, t0
    while t < t1 - slag * .5:
        bs, a = akk[(k // 4) % len(akk)]; q = k % 4
        if q % 2 == 0: n(t, slag * .9, b, [T(bs)[0] + (0 if q == 0 else 7)], v + 12)
        else: n(t, slag * .55, i, a, v)
        t += slag; k += 1


C, G7, Am, FA = ('C2', 'E4 G4 C5'), ('G2', 'D4 F4 B4'), ('A2', 'E4 A4 C5'), ('F2', 'F4 A4 C5'); RUNDE = [C, Am, FA, G7]
TEMA = 'G4:1 C5:1 E5:.5 D5:.5 C5:1 A4:1 C5:1 G4:2'; SVAR = 'A4:1 C5:1 F5:.5 E5:.5 D5:1 B4:1 D5:1 C5:2'
# 1 kvelden: spilledåse og klokke
mel(.5, .52, KLOKKE, 'G5:1 C6:1 E6:.5 D6:.5', 40); n(2.35, 2.5, KLOKKE, 'C6 G6', 46); n(.4, 3.2, SLO, 'C3 G3 E4', 30); mel(3.7, .5, FAG, 'C3:1 G3:1 E3:1 G3:1 A2:1 E3:1', 44); n(3.7, 3, SLO, 'E4 G4', 28); mel(5.0, .5, KLAR, 'E4:.5 G4:.5 C5:1 A4:1', 42)
# høflig: menuett for strykere og klarinett
komp(6.75, 13.0, .46, [C, G7, Am, FA], 34, PIZZ, PIZZ); mel(6.8, .46, KLAR, TEMA + ' ' + 'F4:1 A4:1 C5:1 A4:1 G4:1.5', 42); n(10.1, 1.6, FI, 'G4 B4 D5', 30)
# chatten: slapt og kult
S2 = .40; groove(13.2, 17.9, S2, .9); komp(13.2, 17.9, S2, [Am, FA], 38, MAR, PIZZ); mel(13.6, S2, MAR, 'A4:.5 C5:.5 D5:.5 E5:1 -:.5 D5:.5 C5:1 A4:1', 48); mel(15.85, S2, MAR, 'E5:.5 D5:.5 C5:1 A4:1', 52)
# banen: marsj
S3 = .30; groove(18.25, 24.8, S3, 1.15, 'fest'); komp(18.25, 24.8, S3, RUNDE, 48, GIT, PIZZ); mel(19.75, S3, HORN, 'G3:1 C4:1 E4:1 G4:2 E4:1 G4:2', 58); mel(19.75, S3, FLO, 'G5:1 C6:1 E6:.5 D6:.5 C6:1 A5:1 C6:1 G5:2', 46); n(23.45, 1.2, HORN, 'C4 E4 G4', 66); n(23.45, 1.2, SLO, 'C4 E4 G4 C5', 58)
# bestemor leser: spørrende fagott
mel(25.1, .44, FAG, 'C3:.5 D3:.5 D#3:.5 E3:.5 -:1 G2:.5 A2:.5', 52); n(26.62, .8, PIZZ, 'F#3 C4 D#4', 60); mel(27.3, .44, KLAR, 'F#4:1 G4:1', 40); komp(28.1, 31.3, .42, [C, G7], 32, PIZZ, PIZZ); mel(28.2, .42, FI, 'E5:1 D5:1 C5:1', 40); mel(29.2, .42, MAR, 'A4:.5 C5:.5 D5:.5 E5:1 D5:.5 C5:.5 A4:1', 50)
# tittelen: hele orkesteret
S5 = .36; [n(31.75 + i * .16, .5, MAR, x, 58 + 2 * i) for i, x in enumerate(('C4 C5', 'E4 E5', 'G4 G5', 'A4 A5', 'B4 B5', 'C5 C6'))]; groove(32.7, 35.3, S5, 1., 'fest'); komp(32.7, 35.3, S5, RUNDE, 50); mel(32.7, S5, FLO, TEMA, 52, 12); mel(32.7, S5, KLAR, TEMA, 46); n(32.7, 2.7, SLO, 'C3 G3 E4', 44)
# falsk? musikken stopper opp og lurer
n(35.5, 1, PIZZ, 'C3 E4 G4', 44); n(36.35, .7, FAG, 'D#3', 50); n(36.5, 3.6, SLO, 'A3 C4 D#4', 28); mel(37.6, .5, KLAR, 'A4:1 C5:.5 D#5:1.5', 40); mel(39.1, .4, PIZZ, 'A3:1 D#4:1 F#4:1', 44)
# teateret: trommevirvel og teppe
n(40.4, 3.4, BAS, 'G2', 44); mel(40.5, .46, FAG, 'G2:1 B2:1 D3:1 F3:1 D3:1 B2:1 G2:1', 48); [tr(43.5 + j * .045, F.slag(.09, 900, 6000, 60), .006 + .00045 * j) for j in range(30)]; t = 44.9; bass(t, .13); n(t, 2, HORN, 'C4 E4 G4', 58); n(t, 2.1, SLO, 'C3 G3 E4 C5', 52); mel(t + .1, .42, KLAR, 'G4:.5 C5:.5 E5:1 D5:1 C5:1.5', 48)
# hattene: temaet skifter farge for hver
S8 = .37; groove(47.1, 54.2, S8, .9); komp(47.1, 54.2, S8, RUNDE, 44, MAR, PIZZ)
for a, i, o, l in ((48.0, KLAR, 0, 'G4:1 C5:1 E5:.5 D5:.5 C5:1'), (49.75, FLO, 12, 'A4:1 C5:1 G4:1.5'), (51.25, FAG, -12, 'A4:1 C5:1 F5:.5 E5:.5 D5:.5'), (52.7, KLOKKE, 12, 'B4:.5 D5:.5 G5:1 C5:1.5')): mel(a + .05, S8, i, l, 50, o)
# dagen: én runde per rom, ny besetning hver gang
S9 = .36; B9 = (54.55, 57.55, 60.45, 62.65, 65.55); groove(55.4, 65.4, S9, .95); komp(55.4, 65.4, S9, RUNDE, 44, GIT, PIZZ); mel(55.4, S9, FLO, 'E5:1 G5:1 C6:1 G5:1 A5:1', 44); mel(58.4, S9, KLAR, TEMA[:-5], 46); mel(61.3, S9, HORN, 'G3:1 C4:.5 E4:.5 G4:2', 58); mel(63.5, S9, MAR, 'C5:.5 E5:.5 G5:.5 E5:.5 F5:.5 D5:.5 C5:1', 54)
n(66.3, 3.2, SLO, 'F3 A3 C4 E4', 40); n(66.3, 3.2, BAS, 'F2', 40); mel(66.4, .56, FELE, 'A4:1 C5:1 G5:1.5 F5:.5 E5:1', 42); mel(66.4, .56, HARPE, 'F4:.5 A4:.5 C5:.5 E5:.5 F4:.5 A4:.5 C5:.5 E5:.5', 40)
# til slutt: temaet i ro, spilledåsen stopper
groove(69.4, 75.0, S9, .85); komp(69.4, 75.0, S9, RUNDE, 44, GIT, PIZZ); mel(69.4, S9, KLAR, TEMA, 46); mel(72.3, S9, MAR, SVAR[:-5], 50); n(75.2, 2.6, SLO, 'C3 G3 E4', 38); n(75.2, 2.6, BAS, 'C2', 38); mel(75.3, .42, KLOKKE, 'G5:1 C6:1 E6:1.2 C6:2', 46)

# ---------- effekter ----------
[klakk(.35 + .5 * j, .010, .2, 1500 if j % 2 else 1250) for j in range(7)]; klakk(2.36, .032, .1, 760); F.sus(80, 500, .003, (0, 0), (.6, 1), (18, 1), (18.6, 0), (SL, 0), bob=1)
pling(4.6, 990, .009, -.1); ring(4.75, .009); gulp(12.45, 4, 620, .012, -.5); klakk(9.6, .010); klakk(10.95, .014)
tast(13.5, 16); tast(14.9, 9); plopp(15.86, .04, -.3); pling(15.92, 1175, .012, -.3); plopp(17.2, .03, -.4, 560)
dreie(18.1, 2.15, .024); snurr(18.85); F.sus(500, 2200, .0022, (0, 0), (19.5, 0), (20.4, 1), (24.6, 1), (25, 0), (SL, 0), bob=2)
klakk(22.1, .02, .3); plopp(22.13, .032, .4, 520); plopp(22.69, .034, .4, 460); klakk(22.55, .02, .3); spark(23.05, .07); F.legg(23.48, F.slag(.4, 500, 3500, 14), .022, .1); jubel(23.5, 1.5, .012); [dunk(23.5 + .45 * j, .018, .2 * (-1) ** j) for j in range(4)]
tast(25.3, 3, .006); plopp(26.55, .03, 0, 300); klakk(26.75, .016); plopp(28.16, .034, -.5); klakk(28.45, .022, -.5); plopp(29.16, .034, .5); klakk(29.45, .022, .5)
[dunk(31.98 + i * .16, .042, -.6 + .24 * i) for i in range(6)]; F.sus(70, 420, .005, (0, 0), (31.4, 0), (32, 1), (35, 1), (35.4, 0), (SL, 0), bob=4)
sus(36.25, .7, .013, 500, 3000, .1); klakk(36.95, .018, .3)
[F.legg(40.9 + j * .16, F.slag(.09, 2500, 8000, 45), .005, (-.4, .4)[j % 2]) for j in range(16)]; sus(43.8, 1.3, .026, 250, 2400); klakk(44.0, .016, -.3); klakk(44.3, .016, .3); [F.legg(45.9 + j * .11 + r.uniform(0, .05), F.slag(.05, 700, 3200, 80), .011, r.uniform(-.6, .6)) for j in range(10)]
for a in (48.0, 49.75, 51.25, 52.7): sus(a - .45, .4, .012, 900, 5000); dunk(a, .040); klakk(a + .02, .02)
for a in (49.65, 51.15, 52.6): sus(a, .5, .010, 700, 4000, .5)
for a in B9: dreie(a, .85, .024); snurr(a + .08)
ring(58.0, .008, .2); [dunk(61.2 + .46 * (j + .5) - .02, .024) for j in range(3)]; pling(64.0, 1760, .014, .3); pling(64.09, 2349, .014, .3); klakk(64.05, .018, .3)
F.sus(80, 460, .006, (0, 0), (69.4, 0), (71, 1), (74, 1), (75.6, 0), (SL, 0), bob=3); [snurr(a) for a in (69.8, 71.65, 73.05, 74.85)]; [klakk(75.7 + j * (.16 + .022 * j), .014 - .001 * j, 0, 900) for j in range(10)]; dunk(77.55, .02)

def orkester(sf2):
    """Som Film.orkester, men med lekeinstrumentene og et mindre rom."""
    with ThreadPoolExecutor(6) as ex: sp = dict(zip(M.PROG, ex.map(lambda i: F.spill(i, sf2), M.PROG)))
    slag = (PI, HARPE, PIZZ, KLOKKE, MAR, GIT); a = filt(sum(sp[k] for k in sp if k not in slag), 28, 6500, 1); b = filt(sum(sp[k] for k in slag), 50, 8500, 1)
    for k in (MAR, KLAR, FAG, GIT, FLO, PIZZ, KLOKKE): print(k, 'topp %.3f' % np.abs(sp[k]).max(), end='  ')
    print(); return a * .62 + b * .95 + romklang(a, 1.9) * .35 + romklang(b, 1.7, 6000) * .30


# banen er sterkest instrumentert og dempes litt
F.noter = [(t, d, i, x, v * (.80 if 18 <= t < 25 else 1)) for t, d, i, x, v in F.noter]
musikk = orkester(sys.argv[2]); musikk /= np.sqrt((musikk[np.abs(musikk).max(1) > .002] ** 2).mean()); TR_ = TR + romklang(TR, .8, 5000) * .25; musikk = musikk * .05 + TR_ * .50
st, env = F.stemme(sys.argv[1], R); ut = np.interp(F.t, [0, .15, SL - .5, SL], [0, 1, 1, 0])[:, None]
F.fx *= ut * 3.2; F.miks(musikk * ut, st, env, sys.argv[3], [('kveld', 0, 13), ('chat', 13, 18), ('bane', 18, 25), ('bestemor', 25, 31), ('tittel', 31, 35), ('maske', 35, 40), ('teater', 40, 47), ('hatter', 47, 54), ('dagen', 54, 69), ('slutt', 69, SL)])
