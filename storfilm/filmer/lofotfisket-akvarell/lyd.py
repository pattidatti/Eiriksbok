"""Partitur og effekter til Lofotfisket i akvarell. python filmer/lofotfisket-akvarell/lyd.py <stemme.mp3> <orkester.sf2> <ut.wav>
Et eget tema i to drakter: dorisk og stramt i Trollfjorden, dur og åpent når vi følger skreien. Tidene er de samme som klippene i film.js."""
import json, sys; from pathlib import Path
H = Path(__file__).resolve().parent; sys.path.insert(0, str(H.parent.parent / 'motor')); from lyd import *
TL = json.load(open(H / 'data/tidslinje.json')); R = TL['replikker']; SL = TL['slutt']; F = Film(SL, 11); n, mel = F.n, F.mel
MOLL = 'D4:1.5 A4:.5 G4:1 F4:.5 G4:.5 E4:1 C4:1 D4:3'; DUR = 'D4:1.5 A4:.5 B4:1 A4:.5 F#4:.5 G4:1 E4:1 D4:3'; SVAR = 'F#4:1.5 A4:.5 D5:1 B4:.5 A4:.5 G4:1 F#4:1 A4:3'
def gang(t0, t1, akk, v=(40, 40), harpe=0, kor=0, i=SLO):
    """Akkorder jevnt fordelt: [('D3 A3 F4', 'D2'), ...]. harpe legger brutte toner over."""
    d = (t1 - t0) / len(akk)
    for k, (ak, bs) in enumerate(akk):
        q = v[0] + (v[1] - v[0]) * k / max(1, len(akk) - 1); n(t0 + k * d, d + .35, i, ak, q); n(t0 + k * d, d + .3, BAS, bs, q + 4); w = ak.split()
        if harpe: m = max(4, round(d / .5)); [n(t0 + k * d + j * d / m, .9, HARPE, [T(w[[0, 1, 2, 1][j % 4] % len(w)])[0] + 12], harpe - 2 * (j % 4)) for j in range(m)]
        if kor: n(t0 + k * d, d + .3, KOR, ' '.join(w[-2:]), kor)
def driv(t0, t1, rot, slag, v0, v1):
    """Pulsen i båtene: pizzicato og celloer i åretakt."""
    t, k = t0, 0
    while t < t1 - .1: q = v0 + (v1 - v0) * (t - t0) / (t1 - t0); n(t, .3, PIZZ, [T(rot)[0] + (0, 7, 12, 7)[k % 4]], q); k % 2 or n(t, .35, CEL, rot, q + 4); t += slag; k += 1

# 1 pennen, fjorden, fisken: ei fele alene
n(.6, 5.6, CEL, 'D3 A3', 30); mel(1.0, .82, FELE, MOLL, 50); n(4.2, 4, HARPE, 'D3 A3 D4', 36); gang(6.2, 9.0, [('D3 F3 A3', 'D2'), ('C3 G3 E4', 'C2')], (34, 40), harpe=36)
# 2 nota og eierne: det snører seg til
gang(9.0, 14.4, [('D3 A3 F4', 'D2'), ('Bb2 F3 D4', 'Bb1'), ('G2 D3 Bb3', 'G1')], (40, 46)); n(11.4, 3, TREM, 'D3 A3', 36); gang(14.4, 17.3, [('A2 E3 C4', 'A1')], (46, 46)); mel(14.6, .7, CEL, 'A2:1 C3:1 D3:1 E3:2', 52)
gang(17.3, 22.8, [('D3 Ab3', 'D2'), ('C#3 G3', 'C#2'), ('Bb2 F3 D4', 'Bb1')], (42, 46)); [n(17.6 + j * 1.3, 1.1, HORN, x, 44) for j, x in enumerate(('D3', 'F3', 'E3', 'C#3'))]
# 3 båtene kommer, sperringen ryker
gang(22.8, 25.8, [('D3 A3 D4', 'D2'), ('F3 A3 C4', 'F2')], (42, 52)); driv(22.9, 29.45, 'D2', .42, 44, 72); gang(25.8, 29.45, [('G3 Bb3 D4', 'G2'), ('A3 D4 E4', 'A1'), ('A3 C#4 E4', 'A1')], (56, 74)); mel(26.2, .5, FI, 'D5:1 E5:1 F5:1 G5:1 A5:2.4', 58); n(27.8, 1.7, TREM, 'A3 E4', 60)
n(29.45, 2.2, SLO, 'D3 A3 D4 F4', 78); n(29.45, 2.4, BAS, 'D1 D2', 80); n(29.45, 2.2, HORN, 'D3 A3', 66); driv(29.9, 31.1, 'D2', .42, 60, 54)
gang(31.1, 35.5, [('D3 F3 Bb3', 'Bb1'), ('C#3 G3 Bb3', 'C#2'), ('C#3 E3 A3', 'A1')], (50, 60)); n(32.6, 2.8, TREM, 'D4 Eb4', 46); driv(31.4, 35.3, 'A2', .5, 46, 52)
# 4 seieren: temaet i dur
gang(35.5, 40.2, [('D3 A3 F#4', 'D2'), ('G3 B3 D4', 'G2'), ('A3 C#4 E4', 'A2')], (56, 52), harpe=44); mel(35.7, .62, HORN, DUR, 56); mel(37.6, .62, FI, 'F#4:1 A4:1 D5:2', 50, 12)
# 5 tittelen, bordet hjemme, alle fiskerne
gang(40.4, 45.2, [('D3 A3 D4 F#4', 'D2'), ('B2 F#3 D4', 'B1'), ('G3 B3 D4', 'G2')], (54, 46), harpe=42, kor=40); mel(40.6, .74, FELE, DUR, 56); gang(45.2, 48.8, [('G3 B3 D4', 'G2'), ('D3 A3 F#4', 'D2')], (34, 34)); mel(45.3, .46, FELE, 'B4:2 A4:1 G4:2 A4:1 F#4:2', 46)
gang(48.8, 52.7, [('B2 F#3 D4', 'B1'), ('G3 B3 D4', 'G2'), ('A3 C#4 E4', 'A2')], (44, 64), kor=42); mel(49.0, .6, HORN, 'B3:1 D4:1 E4:1 F#4:1 A4:2', 52)
# 6 spørsmålet, og svaret i nesten stillhet
gang(52.9, 56.4, [('G2 D3 A3', 'G1'), ('E3 A3 D4', 'A1')], (38, 34)); n(55.6, 2.2, KLOKKE, 'E5 A5', 32); [n(57.2 + j * .34, 1.6, HARPE, x, 34 + 2 * j) for j, x in enumerate(('D4', 'A4', 'B4', 'F#5'))]; n(58.4, 3.4, SLO, 'D3 A3 F#4', 34); n(58.4, 3, BAS, 'D2', 34)
# 7 reisa til skreien
gang(60.0, 68.6, [('D3 A3 F#4', 'D2'), ('G3 B3 D4', 'G2'), ('B2 F#3 D4', 'B1'), ('E3 G3 B3', 'E2')], (34, 40), harpe=36); mel(62.0, .92, CEL, DUR, 48); gang(68.6, 72.6, [('G3 B3 D4', 'G2'), ('A3 C#4 E4', 'A2')], (42, 48), harpe=42); mel(68.8, .55, FI, SVAR, 44, 0)
gang(72.6, 74.7, [('B2 F#3 D4', 'B1')], (36, 36), kor=34); mel(73.2, .3, KLOKKE, 'F#5:1 A5:1 B5:1 D6:2', 30); gang(74.7, 83.4, [('D3 A3 F#4', 'D2'), ('A2 E3 C#4', 'A1'), ('B2 F#3 D4', 'B1'), ('G3 B3 D4', 'G2')], (38, 48), harpe=40); mel(79.0, .8, FELE, DUR, 48)
gang(83.4, 86.6, [('E3 G3 B3', 'E2'), ('A3 C#4 E4', 'A2')], (44, 50), harpe=42)
# 8 nordlyset: kor. 9 eggene: spilledåse. 10 ringen: temaet kommer hjem
gang(86.6, 89.2, [('D3 A3 D4 F#4', 'D2')], (46, 46), kor=48); n(87.0, 2.4, FI, 'A5', 30); gang(89.2, 91.9, [('G3 B3 D4', 'G2')], (32, 34)); mel(89.3, .36, KLOKKE, 'D6:1 B5:1 A5:1 F#5:1 G5:1 E5:1 D5:1', 34)
gang(91.9, 97.2, [('D3 A3 F#4', 'D2'), ('G3 B3 D4', 'G2'), ('A3 C#4 E4', 'A2')], (40, 52), harpe=40, kor=34); mel(92.1, .66, CEL, DUR, 52); mel(97.0, .7, FELE, 'F#4:.5 G4:.5 E4:1 D4:3', 48); n(97.2, 3, SLO, 'D3 A3 D4 F#4', 42); n(97.2, 3, BAS, 'D2', 42); n(98.6, 2, HARPE, 'D3 A3 D4 F#4', 34)

# ---------- effekter
F.sus(70, 520, .012, (0, 0), (2.4, 0), (4, .9), (6.2, 1), (6.8, .1), (9, .1), (9.8, .7), (14.6, 1), (20, 1), (21.6, .4), (22.8, .6), (24, 1.3), (28, 1.8), (31, 1.6), (35.5, 1.3), (40, 1), (45, .8), (45.6, 0), (52.7, 0), (53.5, .7), (56.6, .5), (57, 0), (86.6, 0), (87.4, .8), (89.2, .2), (98, 0), (SL, 0)); F.sus(250, 900, .005, (0, 0), (3, .3), (6, .8), (6.8, 0), (9.6, .4), (14.6, 1), (24, 1.2), (35, 1.2), (36, .4), (45, .3), (45.5, 0), (86.6, 0), (87.6, 1), (89, 0), (SL, 0), bob=.6)
F.sus(35, 160, .018, (0, 0), (6.0, 0), (6.9, 1), (8.9, 1), (9.4, 0), (20.8, 0), (21.9, .8), (22.9, 0), (72.4, 0), (73.2, .9), (74.8, 0), (89.0, 0), (89.6, .9), (91.8, .9), (92.4, 0), (SL, 0)); F.klukk(6.3, 9, 16); F.klukk(21.2, 22.8, 9); F.klukk(72.8, 74.8, 12); F.klukk(89.2, 92, 18)
def penn(a, b, ant):
    """Pennesplitt mot papir: korte, lyse skrap."""
    for t in np.sort(F.r.uniform(a, b, ant)): d = F.r.uniform(.05, .16); q = int(d * SR); x = filt(F.r.standard_normal(q), 2600, 7000); F.legg(t, x / x.std() * np.hanning(q), F.r.uniform(.003, .007), F.r.uniform(-.3, .3))
penn(.1, 2.5, 26); penn(1.9, 3.0, 9); penn(3.6, 4.9, 9); penn(41.0, 42.6, 14); penn(57.45, 58.75, 16); penn(60.9, 61.7, 7)
def plask(t, g, p=0, d=.7): F.legg(t, F.slag(d, 350, 3400, 7), g, p); F.legg(t + .03, F.slag(d * .8, 120, 700, 8), g * .8, p)
t, j = 23.2, 0
while t < 31.0: plask(t, .006 + .010 * min(1, (t - 23) / 5), (-.5, .3, -.1, .5)[j % 4], .45); t += .42 if t < 27.6 else .34; j += 1
m = sum(np.sin(2 * np.pi * f * F.t + p) * a for f, p, a in [(41, 0, 1), (61.5, 1, .6), (82, 2, .4)]) * (.6 + .4 * np.maximum(0, np.sin(2 * np.pi * 1.6 * F.t))); F.fx += np.stack([m, np.roll(m, 300)], 1) * .02 * F.kurve((0, 0), (9, 0), (10, .3), (17, .3), (17.6, 1), (20.6, .9), (22.6, .2), (31, .1), (31.6, .8), (35.2, .7), (35.8, 0), (SL, 0))
F.dunk(29.45, .24); F.legg(29.42, F.slag(.4, 900, 4600, 15), .032, .1); plask(29.5, .036, .1, 1.3); plask(29.75, .024, -.1, 1.1); plask(30.2, .016, .3); [F.legg(29.7 + k * .16, F.slag(.12, 700, 2200, 40), .012, F.r.uniform(-.2, .6)) for k in range(6)]
F.sus(900, 5200, .011, (0, 0), (32.5, 0), (32.8, 1), (35.2, 1), (35.6, 0), (SL, 0), bob=9); F.sus(250, 900, .010, (0, 0), (32.8, 0), (33.1, 1), (35.2, 1), (35.6, 0), (SL, 0), bob=6)
[F.maake(a, p) for a, p in ((5.0, .4), (23.6, -.4), (24.9, .5), (37.8, -.3), (39.2, .4), (42.0, -.5), (44.2, .3))]; F.floyte(17.6, .009, .2); [plask(a, .008, p, .5) for a, p in ((36.2, -.2), (36.9, .2), (54, 0))]
def mynt(t, g=.008): q = np.arange(int(.5 * SR)) / SR; F.legg(t, sum(np.sin(2 * np.pi * f * q) * a * np.exp(-q * d) for f, a, d in [(3150, 1, 16), (4720, .7, 20), (6900, .4, 28)]), g, .35)
[mynt(46.55 + k * .067, .005 + .002 * (k % 3)) for k in range(9)]; F.sus(300, 1600, .0016, (0, 0), (45.2, 0), (45.8, 1), (48.4, 1), (49, 0), (SL, 0), bob=5)
F.sus(120, 700, .006, (0, 0), (48.7, 0), (50.8, 1), (52.4, 1), (53, 0), (SL, 0), bob=3); F.sus(1200, 5000, .003, (0, 0), (61.4, 0), (61.9, 1.4), (62.5, 0), (SL, 0))
stem, env = F.stemme(sys.argv[1], R); mus = F.orkester(sys.argv[2]) * F.kurve((0, 1), (56.3, 1), (56.8, .15), (57.1, 1), (SL - 1.6, 1), (SL - .1, 0))
F.miks(mus, stem, env, sys.argv[3], [('pennen', 0, 6.2), ('fisken', 6.2, 9), ('nota', 9, 17.3), ('eierne', 17.3, 22.8), ('båtene', 22.8, 29.4), ('bruddet', 29.4, 31.1), ('slangene', 31.1, 35.5), ('seier', 35.5, 40.2), ('tittel', 40.2, 45.2), ('hjemme', 45.2, 48.8), ('mange', 48.8, 52.7), ('spørsmål', 52.7, 60), ('kartet', 60, 86.6), ('nordlys', 86.6, 89.2), ('eggene', 89.2, 91.9), ('ringen', 91.9, 97), ('slutt', 97, SL)])
