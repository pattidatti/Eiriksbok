"""Partitur og effekter til Roller i tre. python filmer/roller-tre/lyd.py <stemme.mp3> <orkester.sf2> <ut.wav>
Ideen: ett tema, som figuren. Det er den samme melodien hele veien, men den får nye instrumenter for hver rolle."""
import json, sys; from pathlib import Path
H = Path(__file__).resolve().parent; sys.path.insert(0, str(H.parent.parent / 'motor')); from lyd import *; import lyd
TL = json.load(open(H / 'data/tidslinje.json')); R = TL['replikker']; SL = TL['slutt']
# ---------- flere instrumenter: spilledåse, treblåsere, stavspill, trekkspill, trompet og trommer
BOKS, FLOYTE, KLAR, FAG, BLOKK, MAR, XYL, VIB, TREKK, TRP, TUBA, GIT, TROM = 'boks floyte klar fag blokk mar xyl vib trekk trp tuba git trom'.split()
PROG.update({BOKS: 10, FLOYTE: 73, KLAR: 71, FAG: 70, BLOKK: 74, MAR: 12, XYL: 13, VIB: 11, TREKK: 21, TRP: 56, TUBA: 58, GIT: 24, TROM: 0})
NIV.update({BOKS: .9, FLOYTE: .55, KLAR: .55, FAG: .6, BLOKK: .42, MAR: .95, XYL: .5, VIB: .6, TREKK: .3, TRP: .36, TUBA: .55, GIT: .8, TROM: .55})
PAN.update({BOKS: 0, FLOYTE: -.25, KLAR: .2, FAG: .3, BLOKK: -.2, MAR: -.2, XYL: .25, VIB: .1, TREKK: -.25, TRP: .15, TUBA: .25, GIT: -.3, TROM: .05})
MYKE = (CEL, BAS, SLO, FI, KOR, HORN, TREM, FELE, FLOYTE, KLAR, FAG, BLOKK, TREKK, TRP, TUBA)
class Tre(Film):
    def spill(self, ins, sf2):
        if ins != TROM: return super().spill(ins, sf2)
        s = tsf.Synth(samplerate=SR, gain=0); s.program_select(9, s.sfload(str(sf2)), 128, 0, True); ut = np.zeros((self.N, 2)); p = 0
        for t, d, i, x, v in sorted(k for k in self.noter if k[2] == TROM):
            q = min(self.N, max(p, int(t * SR)))
            if q > p: ut[p:q] = np.frombuffer(bytes(s.generate(q - p)), np.float32).reshape(-1, 2)
            p = q; s.noteon(9, x, int(v))
        if p < self.N: ut[p:] = np.frombuffer(bytes(s.generate(self.N - p)), np.float32).reshape(-1, 2)
        return ut * NIV[TROM]
    def orkester(self, sf2):
        with ThreadPoolExecutor(4) as ex: sp = dict(zip(PROG, ex.map(lambda i: self.spill(i, sf2), PROG)))
        myk = filt(sum(sp[k] for k in MYKE), 45, 7500, 1); lett = filt(sum(sp[k] for k in PROG if k not in MYKE), 45, 8000, 1)
        return myk * .7 + lett * .85 + romklang(myk, 1.9, 5200) * .32 + romklang(lett, 1.6, 5200) * .3
F = Tre(SL); n, mel = F.n, F.mel; s = lambda i: R[i]['start']; e = lambda i: R[i]['slutt']
A = 'G4:1 C5:1 D5:.5 E5:1.5 D5:.5 C5:.5 A4:1 G4:2'; B = 'G4:1 C5:1 E5:.5 G5:1.5 E5:.5 D5:.5 E5:1 D5:2'; C_ = 'G4:1 C5:1 D5:.5 E5:1.5 F5:.5 D5:.5 B4:1 C5:2'
VA = 'G4:1 C5:1 D5:1 E5:2 C5:1 A4:2 C5:1 G4:3'; VB = 'G4:1 C5:1 E5:1 G5:2 E5:1 D5:1 E5:1 C5:1 D5:3'
AKK = {'C': ('C3', 'E4 G4'), 'F': ('F2', 'F4 A4'), 'G': ('G2', 'D4 G4'), 'G7': ('G2', 'F4 B4'), 'Am': ('A2', 'E4 A4'), 'Dm': ('D3', 'F4 A4'), 'Em': ('E3', 'E4 G4')}
def vals(t, sl, akk, bas=PIZZ, tr=PIZZ, v=46):
    for k, a in enumerate(akk.split()):
        b, h = AKK[a]; q = t + k * 3 * sl; n(q, sl * .9, bas, b, v + 8)
        for j in (1, 2): n(q + j * sl, sl * .6, tr, h, v - 6)
def gaa(t, sl, akk, bas=PIZZ, tr=PIZZ, v=46, off=.5):
    """To slag per akkord: bass på slaget, akkord mellom."""
    for k, a in enumerate(akk.split()):
        b, h = AKK[a]; q = t + k * 2 * sl; n(q, sl * .8, bas, b, v + 8); n(q + sl, sl * .8, bas, [T(b)[0] + 7], v + 2); [n(q + (j + off) * sl, sl * .4, tr, h, v - 6) for j in (0, 1)]
def tr(t, x, v=60): F.noter.append((t, .1, TROM, x, v))
def gliss(t, d, a='C4 D4 E4 G4 A4 C5 D5 E5 G5 A5 C6', v=40): w = a.split(); [n(t + d * j / len(w), .5, HARPE, x, v + 2 * j) for j, x in enumerate(w)]
# 1 teateret våkner, og bestemor ringer (vals)
mel(.45, .40, BOKS, 'G5:1 C6:1 D6:.5 E6:1.5', 58); n(.4, 3.0, SLO, 'C4 G4', 30)
mel(3.6, .385, KLAR, VA, 56); mel(3.6 + 12 * .385, .385, KLAR, VB, 56); vals(3.6, .385, 'C C F C C Am G G', v=46); n(3.6, 4.6, TREKK, 'E4 G4', 34); n(8.2, 4.6, TREKK, 'E4 A4', 34); mel(3.6 + 12 * .385, .385, BOKS, VB, 40, 12)
# 2 gruppechatten: samme tema, hoppende
mel(13.75, .30, MAR, A, 66); mel(13.75 + 8 * .30, .27, MAR, 'G4:1 C5:.5 C5:.5 E5:.5 G5:1.5 E5:.5 D5:.5 E5:.5 D5:.5 C5:1', 66); gaa(13.75, .30, 'C F Am G', PIZZ, GIT, 48); gaa(16.15, .27, 'C Am G', PIZZ, GIT, 48)
for j in range(7): tr(13.75 + j * .6, 36, 44); tr(14.05 + j * .6, 37, 46)
# 3 fotball: marsj
for j in range(14): tr(18.3 + j * .11, 38, 30 + j * 3)
gliss(18.3, 1.2); mel(19.6, .30, TRP, 'G4:.5 G4:.5 C5:1 D5:.5 E5:1.5 G5:1 E5:1', 62); gaa(19.6, .30, 'C F C', TUBA, HORN, 50); mel(21.4, .265, TRP, 'G4:1 C5:1 E5:.5 G5:1.5 A5:.5 G5:.5 E5:1 D5:1', 62); gaa(21.4, .265, 'C Am G', TUBA, HORN, 50)
for j in range(13): tr(19.6 + j * .30, 36 if j % 2 == 0 else 38, 52); tr(19.75 + j * .30, 42, 34)
n(23.5, .9, TRP, 'E5 G5 C6', 66); n(23.5, .9, HORN, 'C4 G4', 62); n(23.5, .9, TUBA, 'C2 C3', 62); tr(23.5, 49, 58)
# 4 bestemor leser chatten: fagott på tå hev, så en liten hemmelighet
mel(25.2, .46, FAG, 'G2:1 C3:1 D3:.5 E3:1.5 -:.5', 58); [n(25.2 + j * .46, .2, PIZZ, x, 44) for j, x in enumerate(['C3', 'G3', 'C3', 'G3', 'B2'])]; n(27.65, 1.4, SLO, 'E4 G4 B4', 32); gliss(27.65, .8, 'E4 G4 B4 D5 E5 G5 B5', 36)
[n(29.35 + j * .29, .2, PIZZ, x, 52) for j, x in enumerate('A2 C3 E3 D#3 D3 C#3 C3'.split())]; mel(29.35, .29, KLAR, '-:.5 E4:.5 -:1 D#4:.5 D4:.5 -:.5 A3:1.5', 50); [tr(29.35 + j * .29, 42, 28) for j in range(7)]
# 5 tittelen: én tone for hver bokstavkloss
for k, x in enumerate('C4 D4 E4 G4 A4 C5'.split()): n(32.0 + k * .23, .4, MAR, [T(x)[0], T(x)[0] + 12], 70); n(32.0 + k * .23, .3, PIZZ, x, 52)
mel(33.55, .33, FLOYTE, 'E5:.5 D5:.5 C5:1 G4:1 C5:2', 52); n(33.5, 1.7, SLO, 'C4 E4 G4', 36); n(33.5, 1.5, PIZZ, 'C3', 52); n(34.12, .3, MAR, 'C5 C6', 62)
# 6 er du falsk? temaet stopper før det er ferdig
mel(35.35, .50, BOKS, 'G5:1 C6:1 D6:.5 E6:1.5', 50); n(35.2, 2.9, SLO, 'A3 E4 G4', 34); n(35.2, 2.9, CEL, 'A2', 38); mel(38.3, .42, BOKS, 'D6:.5 C6:.5 A5:3', 48); n(38.15, 2.0, SLO, 'D4 F4 C5', 34); n(38.15, 2.0, CEL, 'G2', 38)
# 7 sosiologen: nysgjerrig
sl = .335; gaa(40.3, sl, 'Am Em F C Dm G7', PIZZ, PIZZ, 46); mel(40.3, sl, FAG, 'A2:1 E3:1 D3:.5 C3:1.5 B2:1 E3:1 G3:.5 F3:.5 A3:1 E3:2', 52); mel(41.4, sl, KLAR, '-:1 E5:.5 D5:.5 C5:1 -:1 A4:.5 B4:.5 C5:1 E5:2', 50)
for k, (t, x) in enumerate([(45.13, 'C5 E5 G5'), (45.58, 'F5 A5 C6'), (46.06, 'G5 B5 D6')]): n(t, .5, VIB, x, 54); n(t, .3, PIZZ, x.split()[0], 50)
n(46.5, 1.0, SLO, 'D4 F4 B4', 38)
# 8 hele teateret: temaet i full drakt
sl = .455; mel(47.2, sl, FI, A, 54); mel(47.2, sl, FLOYTE, A, 50, 12); mel(47.2 + 8 * sl, sl, FI, B, 58); mel(47.2 + 8 * sl, sl, HORN, B, 50); mel(47.2 + 8 * sl, sl, FLOYTE, B, 52, 12)
for k, (b, h) in enumerate([('C2 C3', 'C4 E4 G4'), ('F2', 'C4 F4 A4'), ('C2 C3', 'C4 E4 G4'), ('G2', 'B3 D4 G4')]): pass
for k, a in enumerate('C C F C C Am G G'.split()): t = 47.2 + k * 2 * sl; b, h = AKK[a]; n(t, 2 * sl + .1, SLO, h, 44); n(t, 2 * sl, CEL, b, 46); n(t, sl, PIZZ, b, 50); w = [T(b)[0] + 12] + T(h) + [T(h)[0] + 12]; [n(t + j * sl / 2, sl, HARPE, [w[j]], 40) for j in range(4)]
for q, x in enumerate('C5 D5 E5 G5 A5 C6'.split()): n(50.22 + q * .13, .3, XYL, x, 50)
gliss(53.2, 1.2, v=36)
# 9 fem roller, fem drakter på samme melodi
sl = .34; mel(54.75, sl, FLOYTE, A, 56); [n(54.75 + j * sl, .8, HARPE, x, 46) for j, x in enumerate('C4 G4 E4 G4 F4 A4 E4 G4'.split())]; n(54.7, 2.8, SLO, 'C4 G4', 32)
def vend(t): gliss(t, .62, 'G4 A4 B4 D5 E5 G5 A5 B5 D6', 34)
vend(57.45); sl = .285; mel(58.18, sl, BLOKK, B, 56); mel(58.18, sl, XYL, B, 44, 12); gaa(58.18, sl, 'C C Am G', PIZZ, PIZZ, 46)
vend(60.5); sl = .175; mel(61.2, sl, TRP, 'G4:1 C5:1 D5:.5 E5:1.5 G5:2 E5:1 G5:1', 62); gaa(61.2, sl * 2, 'C G', TUBA, HORN, 50); [tr(61.2 + j * sl, 38 if j % 2 else 36, 48) for j in range(8)]
vend(62.66); sl = .285; mel(63.38, sl, VIB, C_, 62); [n(63.38 + q * sl, .22, GIT, h, 44) for q, h in ((0, 'E4 G4 B4'), (1.5, 'E4 G4 B4'), (3, 'E4 A4 C5'), (4, 'F4 A4 C5'), (5.5, 'F4 B4 D5'), (6, 'E4 G4 B4'))]; [n(63.38 + q * sl, .4, PIZZ, x, 50) for q, x in ((0, 'C3'), (1.5, 'G2'), (2, 'C3'), (3.5, 'E3'), (4, 'F2'), (5.5, 'G2'), (6, 'C3'))]; [tr(63.38 + j * sl / 2, 70, 26 + 8 * (j % 2)) for j in range(15)]
vend(65.7); sl = .36; mel(66.45, sl, KLAR, 'G4:1 C5:1 D5:1 E5:2 C5:1 G4:1', 58); vals(66.45, sl, 'C F', v=46); n(66.45, 2.3, TREKK, 'E4 G4', 36)
# 10 nye klær, samme hode
sl = .275; mel(69.1, sl, MAR, A, 62); mel(69.1, sl, KLAR, A, 46); gaa(69.1, sl, 'C F C G', v=48); mel(69.1 + 8 * sl, sl, MAR, B, 62); mel(69.1 + 8 * sl, sl, FI, B, 46); gaa(69.1 + 8 * sl, sl, 'C Am G G7', v=48); [tr(69.1 + j * sl * 2, 39, 34) for j in range(1, 8, 2)]
n(73.55, .5, SLO, 'D4 G4 B4', 42); n(73.8, .8, TRP, 'G4 B4 D5', 52)
# 11 samme figur, alle rollene: temaet kommer endelig hjem
mel(74.75, .30, BOKS, 'G5:1 C6:1 D6:.5 E6:1.5 D6:1 C6:4', 56); mel(74.75, .30, FI, 'G4:1 C5:1 D5:.5 E5:1.5 D5:1 C5:4', 46); n(75.05, .9, SLO, 'C4 E4 G4', 42); n(75.95, .6, SLO, 'B3 F4 G4', 42); n(76.2, 1.7, SLO, 'C4 E4 G4', 40); n(75.05, .8, PIZZ, 'C3', 50); n(75.95, .3, PIZZ, 'G2', 50); n(76.25, 1.4, PIZZ, 'C3 C2', 54); n(76.25, 1.6, CEL, 'C2 G2', 40)

# ---------- effekter: alt er tre ----------
def tre(t, g=.03, f=900, p=0, d=.09): q = np.arange(int(.35 * SR)) / SR; x = sum(np.sin(2 * np.pi * f * m * q) * a * np.exp(-q / (d * k)) for m, a, k in ((1, 1, 1), (2.76, .5, .5), (5.4, .25, .25))); x[:200] += F.r.standard_normal(200) * .5; F.legg(t, x * np.minimum(1, q * 2500), g, p)
def dunk(t, g=.07, f=150, p=0): q = np.arange(int(.4 * SR)) / SR; F.legg(t, np.sin(2 * np.pi * np.cumsum(f * (1 + 1.2 * np.exp(-q * 40))) / SR) * np.exp(-q * 16), g, p); tre(t, g * .45, f * 4.2, p, .05)
def skive(a, b, g=.02):
    """Dreieskiva: tannhjul som klikker, raskest på midten, og en lav rulling."""
    L = b - a; k = max(5, int(L * 15))
    for j in range(k): u = np.interp((j + .5) / k, [3 * x * x - 2 * x ** 3 for x in np.linspace(0, 1, 60)], np.linspace(0, 1, 60)); tre(a + u * L, g * F.r.uniform(.6, 1), F.r.uniform(620, 800), F.r.uniform(-.4, .4), .03)
    F.sus(60, 260, g * .8, (0, 0), (max(0, a - .01), 0), (a + L * .5, 1), (b, .15), (b + .12, 0)); dunk(b + .02, g * 2.2, 120)
def sveip(t, d=.35, g=.012, p=0): x = filt(F.r.standard_normal(int(d * SR)), 500, 3200); F.legg(t, x / x.std() * np.sin(np.pi * np.linspace(0, 1, len(x))) ** 2, g, p)
def sprett(t, g=.018, p=0, f=260): q = np.arange(int(.32 * SR)) / SR; F.legg(t, np.sin(2 * np.pi * np.cumsum(f * (1 + 1.6 * q / .32) * (1 + .12 * np.sin(q * 95) * np.exp(-q * 7))) / SR) * np.exp(-q * 9) * np.minimum(1, q * 200), g, p)
def ku(t, f, d=.24, g=.03): q = np.arange(int(d * SR)) / SR; F.legg(t, (np.sin(2 * np.pi * f * q) + .25 * np.sin(4 * np.pi * f * q)) * np.sin(np.pi * np.minimum(1, q / d)) ** .6, g, .15)
def ringe(t, d=.5, g=.02, p=0): q = np.arange(int(d * SR)) / SR; F.legg(t, sum(np.sin(2 * np.pi * f * q) for f in (1320, 1760)) * (.5 + .5 * np.sign(np.sin(2 * np.pi * 22 * q))) * np.minimum(1, np.minimum(q, d - q) * 60), g * .5, p)
def pip(t, f=1900, d=.09, g=.016, p=.4): q = np.arange(int(d * SR)) / SR; F.legg(t, np.sin(2 * np.pi * f * q) * np.minimum(1, np.minimum(q, d - q) * 300), g, p)
skive(.05, 1.6, .012); tre(.42, .03, 1500, .3, .03) # lampa
for j in range(4): tre(1.85 + j * .42, .022, 1250 if j % 2 else 980, .15, .025)
tre(2.52, .03, 700, .15); ku(2.62, 784); ku(2.92, 622)
ringe(3.62, .42, .012, -.2); ringe(4.2, .42, .012, -.2); ringe(5.03, .34, .02, .1); ringe(5.42, .3, .02, .1); sveip(5.75, .4, .008)
for t in (10.15, 11.35, 12.3): sveip(t, .7, .008, .3 if t < 12 else -.3); tre(t + .72, .028, 1300, -.4 if t < 12 else .4, .05)
for j in range(8): tre(13.25 + j * .09, .014, 1100, .15, .02)
sprett(13.42, .03); dunk(13.88, .05, 130)
for j in range(7): tre(14.55 + j * .13 + F.r.uniform(-.02, .02), .014, F.r.uniform(1500, 1900), 0, .015)
for t, p in ((15.95, .2), (17.03, -.3), (17.43, .1)): sprett(t - .05, .016, p, 330); tre(t + .1, .03, 760, p)
skive(18.35, 19.6)
for k in range(3): sprett(19.65 + k * .12, .022, (-.4, .4, 0)[k], 220 + 40 * k)
for j in range(4): dunk(19.98 + j * .7, .022 * .8 ** j, 170, -.3)
sveip(21.85, .3, .012); dunk(22.45, .045, 130); dunk(22.74, .10, 105, -.2); sveip(22.76, .34, .02, -.1); sveip(23.08, .4, .016, 0); dunk(23.3, .05, 120, .3)
[F.legg(23.12 + k * .03, F.slag(.3, 400, 2400, 9), .005, .3 * (-1) ** k) for k in range(4)]
sveip(27.6, .5, .01, .3); [tre(27.95 + k * .12, .022, 900 + 200 * k, .2, .05) for k in range(3)]; tre(28.05, .03, 500, .3)
[tre(29.14 + k * .07, .018, 850, .3, .02) for k in range(7)]; sprett(29.62, .018, .3, 300)
sveip(31.45, .4, .012)
for k in range(6): dunk(32.0 + k * .23, .085, 125 + 14 * k, -.5 + k * .2); tre(32.0 + k * .23 + .28, .018, 600, -.5 + k * .2)
for j in range(3): tre(33.45 + j * .19, .02, 480, .2, .04)
dunk(34.14, .05, 170, .4)
sveip(38.15, .35, .008, -.3); dunk(40.35, .06, 70)
for j in range(5): F.legg(40.75 + j * .15, F.slag(.11, 1800, 5200, 22), .006, -.3)
tre(42.05, .03, 1900, .2, .12)
for t in (44.95, 45.4, 45.88): sveip(t, .34, .012); tre(t + .33, .03, 820)
for k in range(6): sprett(50.2 + k * .13, .017, -.6 + k * .24, 240 + 30 * k)
skive(51.3, 54.3, .012); sprett(53.95, .02)
for a, b in ((57.45, 58.15), (60.5, 61.2), (62.66, 63.36), (65.7, 66.45)): skive(a, b, .018); sprett(b - .05, .02, .3)
tre(56.9, .02, 1600, 0, .05); [tre(58.95 + k * .16, .012, 1500, -.4, .02) for k in range(2)]
dunk(61.92, .11, 105, .05); sveip(61.95, .55, .024, .1)
tre(63.99, .03, 1100, -.1); pip(64.72); pip(64.98, 2300, .14)
for j in range(4): F.legg(67.36 + j * .22, F.slag(.09, 900, 4200, 30), .010, 0)
for j in range(2): pass
for t in (69.75, 70.3, 70.85, 71.4, 72.95, 73.62): sveip(t - .2, .36, .012); tre(t + .19, .034, 760, 0, .06)
dunk(74.2, .035, 120); dunk(74.6, .03, 120)
for k, t in enumerate((75.05, 75.05, 75.25, 75.25, 75.45, 75.45)): sprett(t, .013, (-.3, .3, -.5, .5, -.7, .7)[k], 250 + 30 * k)
sveip(77.2, .8, .008)
F.fx *= 1.6 # klikkene i tre er korte, så snittet er lavt selv når de høres godt
stem, env = F.stemme(sys.argv[1], R); mus = F.orkester(sys.argv[2]) * F.kurve((0, 1), (SL - .7, 1), (SL - .05, 0))
F.miks(mus, stem, env, sys.argv[3], [('vals', 0, 12.9), ('chat', 12.9, 18), ('fotball', 18, 25), ('bestemor', 25, 31.5), ('tittel', 31.5, 35.2), ('falsk', 35.2, 40.2), ('sosiolog', 40.2, 47), ('mange', 47, 54.6), ('fem', 54.6, 69), ('klær', 69, 75), ('slutt', 75, SL)])
