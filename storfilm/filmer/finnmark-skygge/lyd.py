"""Partitur og effekter til Brenningen av Finnmark. python filmer/finnmark-skygge/lyd.py <stemme.mp3> <orkester.sf2> <ut.wav>
Et enkelt voggesangtema (nyskrevet) følger familien. Når bygda brenner, er musikken helt borte."""
import json, sys; from pathlib import Path
H = Path(__file__).resolve().parent; sys.path.insert(0, str(H.parent.parent / 'motor')); from lyd import *
TL = json.load(open(H / 'data/tidslinje.json')); F = Film(TL['slutt'], 11); n, mel, r = F.n, F.mel, F.r
def flate(t, d, ak, v=40, bas=None, i=SLO): n(t, d, i, ak, v); bas and n(t, d, BAS, bas, v + 5)
TEMA = 'E4:1.5 D4:.5 C4:1 B3:2 A3:1 C4:1.5 D4:.5 E4:1 A3:3'; SVAR = 'F4:1.5 E4:.5 D4:1 C4:2 A3:1 B3:1.5 C4:.5 G3:1 A3:3'
# 1 fiskeværet: nesten ingenting
n(.6, 7, BAS, 'A1 E2', 34); n(1.6, 5.6, FELE, 'E5', 26); mel(2.4, .9, PI, 'A3:2 E4:2 D4:1', 34)
# 2 kaia: temaet første gang, i cello. Så soldaten
flate(7.5, 4.6, 'A2 E3 C4', 34, 'A1'); mel(7.8, .52, CEL, 'E4:1.5 D4:.5 C4:1 B3:2 A3:1 C4:2', 52); n(12.1, 4, BAS, 'A1 Bb1', 46); n(12.7, 3.3, SLO, 'E3 F3', 34)
for i in range(4): n(12.2 + i * .95, .5, PIZZ, 'A2', 46)
# 3 båten legger fra. De ser seg tilbake
flate(16.2, 2.9, 'A2 E3 C4', 38, 'A1'); flate(18.9, 2.7, 'F2 C3 A3', 38, 'F1'); mel(16.9, .62, FELE, 'E5:1.5 D5:.5 C5:1 B4:2 A4:1 F5:2', 50); n(21.6, 3.2, FI, 'E5', 26)
# huset, fjøset, skolen, kirken: én dyp tone for hvert, og så stillhet
for t, x, v in [(24.95, 'A2', 50), (26.65, 'G2', 50), (28.3, 'F2', 50), (29.2, 'E2', 52)]: n(t, 2.2, PI, x, v)
n(25.0, 5.0, CEL, 'A2', 34)
# 4 bygda brenner (30,2 til 34,9): ingen musikk
# 5 kartet
flate(35.3, 2.7, 'D3 A3 F4', 34, 'D2'); flate(37.9, 2.5, 'F3 C4 A4', 36, 'F2'); mel(35.6, .62, HARPE, 'D4:1 A4:1 F4:1 A4:1 C5:1 A4:1 F4:1', 34); n(35.4, 4.8, KOR, 'D4 A4', 30)
# 6 følget: langsomme skritt i bassen, temaet i horn
for i in range(5): n(40.6 + i * .98, .9, BAS, 'A1' if i % 2 == 0 else 'E2', 46); n(40.6 + i * .98, .5, PIZZ, 'A2', 38)
flate(40.6, 2.5, 'A2 E3 C4', 36); flate(43.0, 2.4, 'G2 D3 B3', 38); mel(41.0, .56, HORN, 'E4:1.5 D4:.5 C4:1 B3:2 A3:1', 44)
# 7 døra: én fele, og en pause når hånda slipper karmen
n(45.8, 4.2, CEL, 'A2 E3', 28); mel(46.2, .74, FELE, 'C5:1.5 B4:.5 A4:1 E4:2.2', 44); n(51.0, 1.6, FELE, 'A4', 30)
# 8 huset brenner, og musikken stopper når bare pipa står igjen
n(52.4, 2.9, BAS, 'A1 Bb1', 48); n(52.8, 2.3, TREM, 'E3 F3', 34)
# spørsmålet om å bygge opp igjen: temaet i dur, uten svar
flate(57.5, 3.0, 'C3 G3 E4', 34, 'C2'); mel(57.6, .56, PI, 'G4:1.5 E4:.5 D4:1 C4:1 D4:2', 46)
# 9 oktober: enklere og lysere, fordi de ennå tror de får bli
flate(61.0, 2.7, 'D3 A3 F4', 32, 'D2'); flate(63.6, 1.9, 'A2 E3 C4', 32, 'A1'); mel(61.3, .6, FELE, 'D5:1 F5:1 E5:1 D5:1.5 C5:.5 A4:2', 42)
flate(65.3, 3.8, 'F2 C3 A3', 32, 'F1'); mel(65.6, .62, CEL, 'A3:1 C4:1 F4:1.5 E4:.5 C4:2', 46)
# 10 gården, båten, dyrene: temaet helt ut, og siste tone får ikke noe svar
flate(69.3, 2.1, 'A2 E3 C4', 40, 'A1'); flate(71.3, 2.1, 'F2 C3 A3', 40, 'F1'); flate(73.3, 2.0, 'C3 G3 E4', 40, 'C2'); flate(75.2, 2.4, 'E3 B3', 32, 'E2'); mel(69.5, .62, FI, TEMA.split(' A3:3')[0], 46, 12); mel(74.4, .8, PI, 'C4:1 B3:1.4 E4:2', 40)
# ---------------------------------------------------------------- effekter
def papir(t, d=.8, g=.012, p=0): # et lag som skyves inn
    x = filt(r.standard_normal(int(d * SR)), 1300, 5200, 1); q = np.linspace(0, 1, len(x)); F.legg(t, x / x.std() * np.sin(np.pi * q) ** 2 * (.6 + .4 * np.sin(q * 60)), g, p)
def skritt(t, g=.03, p=0, lo=70, hi=520): F.legg(t, F.slag(.16, lo, hi, 34), g, p)
def knitre(a, b, ant, g):
    for t in r.uniform(a, b, ant): F.legg(t, F.slag(.03, 900, 6500, r.uniform(150, 420)), g * r.uniform(.25, 1) ** 2, r.uniform(-.7, .7))
def motor(a, b, g, takt=3.1): # fiskeskøyte med semidiesel, langt unna
    t, i = a, 0
    while t < b: u = min(1, (t - a) / .8, max(0, (b - t) / 1.2)); F.legg(t, F.slag(.14, 55, 330, 26), g * u * (1 if i % 4 else 1.25), .15); t += 1 / takt; i += 1
F.sus(180, 900, .013, (0, .2), (2, 1), (7, 1), (12, .8), (16, .9), (24, .8), (30, .25), (34.5, .3), (36, .7), (45, 1), (52, 1), (53, .3), (55.8, .5), (57, .9), (60, .4), (61.5, .15), (69, .15), (75, .4), (77.6, .5), (78.3, 0), bob=.35)
F.sus(120, 700, .012, (0, 0), (2, .8), (7, .8), (12, .7), (16, 1), (22, .9), (25, .3), (30, .4), (34, .5), (35.5, 0), (64.8, 0), (65.5, .8), (68.6, .7), (69.4, .1), (73, .3), (76, 0), bob=.6)
for t, p in [(.1, -.2), (.5, .2), (.85, -.1), (1.15, .3)]: papir(t, 1.1, .011, p)
for t in (7.1, 15.95, 40.2, 45.3, 60.5, 68.85): papir(t, .55, .007)
for i in range(9): skritt(12.2 + i * .43 + r.uniform(-.03, .03), .02, -.25 + i * .06); skritt(12.36 + i * .46 + r.uniform(-.04, .04), .013, -.3 + i * .06)
F.legg(12.75, F.slag(.2, 60, 300, 22), .03, -.4); F.stonn(14.6, 86, 1.3, .0035, .5); F.stonn(17.0, 74, 1.6, .004, .1); F.stonn(20.1, 80, 1.5, .0035, .2); F.klukk(16.2, 21.4, 14); F.klukk(65.1, 68.8, 10)
motor(16.2, 24.2, .02); motor(24.2, 29.5, .007); motor(65.2, 68.9, .012)
for t in (19.0, 19.3, 19.6, 19.85): papir(t, .35, .006, r.uniform(-.4, .4)) # figurene snus
# ilden: først svakt, så alene i stillheten
F.sus(45, 210, .03, (0, 0), (24.9, 0), (27, .25), (30.2, .7), (32, 1.25), (34.6, 1.1), (36.4, 0), (52.3, 0), (54, 1), (55.6, .7), (57, 0), bob=2.2); F.sus(500, 2600, .006, (0, 0), (25, 0), (30, .7), (32, 1.2), (35, 1), (36.4, 0), (52.4, 0), (54, 1.1), (56.8, 0), bob=5)
knitre(25.2, 30.2, 60, .03); knitre(30.2, 36.0, 190, .045); knitre(52.6, 57.0, 130, .045)
for i in range(22): skritt(40.5 + i * .22 + r.uniform(-.07, .07), .011, r.uniform(-.6, .6), 90, 900)
F.stonn(47.2, 128, .9, .003, -.6); F.legg(50.25, F.slag(.1, 200, 900, 40), .012, -.5); papir(50.8, .35, .006, -.2)
for i in range(3): skritt(51.25 + i * .5, .018, -.2)
F.maake(65.6, .4, .004); F.klokke(71.9, .007, .5); F.klokke(72.5, .005, .45)
stem, env = F.stemme(sys.argv[1], TL['replikker']); F.miks(F.orkester(sys.argv[2]), stem, env, sys.argv[3], [('vaeret', 0, 7), ('kaia', 7, 16), ('baten', 16, 24), ('husene', 24, 30), ('stille', 32.7, 34), ('kartet', 35, 40), ('folget', 40, 45), ('dora', 45, 52), ('brenner', 52, 55), ('bygge', 55, 60), ('oktober', 60, 69), ('garden', 69, 75), ('slutt', 75, 78.3)])
