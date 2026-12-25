"""Musikk og effekter til Normandie i broderi. python filmer/normandie-broderi/lyd.py <stemme.mp3> <orkester.sf2> <ut.wav>
Temaet er nyskrevet, i dorisk på D. Harpe, blokkfløyte, fele, fagott og skinntrommer."""
import json, sys; from pathlib import Path
H = Path(__file__).resolve().parent; sys.path.insert(0, str(H.parent.parent / 'motor')); import lyd as M; from lyd import *
BLOKK, FAG, OBO, LUTT, TROMME, HAKKE = 'blokk fagott obo lutt tromme hakkebrett'.split()
for k, prog, niv, pan in [(BLOKK, 74, .42, .2), (FAG, 70, .5, -.2), (OBO, 68, .3, .25), (LUTT, 24, .7, .25), (TROMME, 116, .75, 0), (HAKKE, 15, .5, -.25)]: PROG[k], NIV[k], PAN[k] = prog, niv, pan
class Teppe(Film):
    def orkester(self, sf2):
        with ThreadPoolExecutor(4) as ex: sp = dict(zip(PROG, ex.map(lambda i: self.spill(i, sf2), PROG)))
        myk = filt(sum(sp[k] for k in (CEL, BAS, SLO, FI, KOR, HORN, TREM, FELE, BLOKK, FAG, OBO)), 28, 6500, 1); pi = filt(sum(sp[k] for k in (PI, HARPE, PIZZ, KLOKKE, LUTT, TROMME, HAKKE)), 45, 5600, 1)
        return myk * .62 + pi * .85 + romklang(myk, 2.6) * .42 + romklang(pi, 2.8, 4200) * .45
TL = json.load(open(H / 'data/tidslinje.json')); R = TL['replikker']; SL = TL['slutt']; F = Teppe(SL, 11); n, mel, r = F.n, F.mel, F.r
def flate(t, d, ak, v=40, bas=None, i=SLO): n(t, d, i, ak, v); bas and n(t, d, BAS, bas, v + 6)
def plukk(t0, t1, ak, steg, v=40, ins=HARPE, opp=0):
    """Brutte akkorder. ak er en liste av akkorder som byttes jevnt."""
    t, k, d = t0, 0, (t1 - t0) / len(ak)
    while t < t1 - .05: w = T(ak[min(len(ak) - 1, int((t - t0) / d))]); n(t, steg * 2.2, ins, [w[[0, 2, 1, 3, 2, 1][k % 6] % len(w)] + opp], v - 4 * (k % 3 > 0)); t += steg; k += 1
def tromme(t0, t1, takt, moenster, v=60):
    t = t0
    while t < t1:
        for a, x, w in moenster:
            if t + a < t1: n(t + a, .5, TROMME, x, int(v * w))
        t += takt
TEMA = 'D4:1 A4:1.5 G4:.5 F4:1 E4:1 G4:1.5 F4:.5 D4:2'; SVAR = 'A4:1 C5:1.5 B4:.5 A4:1 G4:1 F4:.5 E4:.5 D4:3'; DUR = 'D4:1 A4:1.5 G4:.5 F#4:1 E4:1 G4:1.5 A4:.5 D5:3'
# 1 nåla og elva: harpa alene, så fløyta når elva sys
n(.3, 7, CEL, 'D2 A2', 32); mel(.5, .62, HARPE, TEMA, 50); mel(5.9, .56, BLOKK, SVAR, 44, 12); plukk(6.6, 11.2, ['D3 A3 D4 F4', 'C3 G3 C4 E4', 'D3 A3 D4 F4'], .21, 34); flate(6.4, 5, 'D3 A3', 32, 'D2')
# 2 skipene: ett slag for hvert åretak
AARE = 1 / .62; tromme(11.29, 15.2, AARE, [(0, 'D2', 1), (AARE / 2, 'A2', .55)], 62); n(11.3, 4, BAS, 'D2 A2', 48); mel(11.6, .5, HORN, 'D3:2 A3:3 G3:1 F3:2', 48); n(12.9, 2.4, SLO, 'D3 F3 A3', 40)
n(15.3, 3.2, TREM, 'D3 Eb3', 46); n(15.3, 3.1, BAS, 'D1 D2', 56); tromme(15.35, 18.2, .72, [(0, 'D2', 1), (.36, 'D2', .5), (.54, 'D2', .6)], 60); mel(15.6, .5, FELE, 'A4:1 Bb4:2 A4:1 G4:1', 40)
# 3 Paris
flate(18.7, 3.6, 'F3 A3 C4', 40, 'F2'); n(18.9, 3.4, KOR, 'C4 F4 A4', 42); mel(19.0, .55, HARPE, 'F4:1 A4:1 C5:1 A4:1 G4:1 C5:2', 44); n(22.2, 2.7, TREM, 'D3 G#3', 44); n(22.2, 2.7, BAS, 'D2', 54); tromme(22.3, 24.8, .62, [(0, 'D2', 1), (.31, 'D2', .55)], 54)
# 4 Karl: en litt for blid vals, og så blir det alvor
t, k = 25.5, 0
while t < 34.4:
    a, b = [('F2', 'A3 C4'), ('C2', 'Bb3 E4'), ('F2', 'A3 C4'), ('Bb1', 'Bb3 D4'), ('C2', 'G3 E4'), ('F2', 'A3 F4')][k % 6]; n(t, .34, FAG, a, 54); n(t + .42, .25, PIZZ, b, 42); n(t + .84, .25, PIZZ, b, 38); t += 1.26; k += 1
mel(26.8, .42, BLOKK, 'C5:2 A4:1 F4:2 G4:1 A4:1 Bb4:1 G4:1 C5:3 D5:2 C5:1 Bb4:2 G4:1 A4:1 G4:1 E4:1 F4:3', 42, 12)
n(34.6, 1.7, TREM, 'E3 Bb3 C#4 G4', 62); n(34.6, 1.6, BAS, 'E1 E2', 62); n(34.65, 1.3, TROMME, 'D2', 74)
# 5 tittelen
for t, ak, bs in [(37.1, 'D3 A3 D4 F#4', 'D2'), (38.3, 'G3 B3 D4 G4', 'G1'), (39.0, 'A3 C#4 E4 A4', 'A1')]: flate(t, 1.35, ak, 62, bs); n(t, 1.3, KOR, ak.split()[-1] + ' ' + ak.split()[1], 52); n(t, .8, TROMME, 'D2', 70)
mel(37.1, .33, HORN, DUR, 62); mel(37.1, .33, FI, DUR, 54, 12)
# 6 eget land: dans
tromme(40.0, 43.6, .66, [(0, 'D2', 1), (.33, 'A2', .5), (.495, 'A2', .4)], 52); mel(40.0, .33, HAKKE, 'D5:1 F#5:.5 E5:.5 D5:1 A4:1 B4:.5 C#5:.5 D5:1 E5:1 F#5:2 G5:.5 F#5:.5 E5:1', 46); mel(41.7, .33, BLOKK, 'F#5:1 A5:1 G5:.5 F#5:.5 E5:1 D5:2', 42); plukk(40, 43.6, ['D3 A3 D4 F#4', 'G2 D3 B3 G4', 'A2 E3 A3 C#4'], .165, 32, LUTT)
# 7 ridderne: galopp
G_ = .4; tromme(44.0, 47.9, G_, [(0, 'D2', 1), (G_ / 3, 'A2', .45), (2 * G_ / 3, 'A2', .6)], 54); gal = [('D3 A3 F4', 'D2'), ('C3 G3 E4', 'C2'), ('Bb2 F3 D4', 'Bb1'), ('A2 E3 C#4', 'A1')]
for k, (ak, bs) in enumerate(gal): flate(44.0 + k * .98, 1.05, ak, 42 + 5 * k, bs)
mel(44.1, .4, FELE, 'D4:1 A4:1 G4:.5 F4:.5 A4:1 C5:1 D5:1 E5:1 F5:1.5 E5:.5', 50); mel(45.9, .4, HORN, 'A3:1 D4:2 E4:2', 54)
for t, x in [(48.3, 'D3 A3'), (48.7, 'F3 C4'), (49.15, 'G#3 D4')]: n(t, .4, PIZZ, x, 50)
n(49.2, 1.0, FAG, 'E3', 40)
# 8 historien om foten: høytidelig, så listende
for k, (ak, bs) in enumerate([('D3 A3 D4', 'D2'), ('C3 G3 C4', 'C2'), ('F3 A3 C4', 'F2'), ('G3 B3 D4', 'G2'), ('D3 A3 D4', 'D2')]): t = 50.9 + k * 1.55; n(t, 1.6, HORN, ak, 44); n(t, .6, TROMME, 'D2', 44); n(t, 1.5, HARPE, ak, 46); n(t, 1.6, BAS, bs, 42)
mel(51.0, .62, OBO, 'D5:2 C5:1 A4:2 C5:1 B4:2 G4:1 A4:3', 38)
def list_(t0, linje, v=48):
    t = t0
    for w in linje.split(): a, d = w.split(':'); a != '-' and (n(t, .22, FAG, a, v), n(t, .3, PIZZ, a, v)); t += float(d) * .3
list_(59.0, 'D3:1 -:1 F3:1 -:1 G3:1 G#3:1 A3:1 -:2 D3:1 A2:1'); n(62.25, .7, TROMME, 'D2', 78); n(62.25, 1.0, CEL, 'D2 A2', 72); n(62.25, 1.0, HORN, 'D3 G#3', 56)
list_(64.3, 'D3:1 F3:1 E3:1 -:1 G3:1 F3:1 -:1 A3:1 -:1 D3:1 E3:1 F3:1 G3:1')
for k, x in enumerate('A3 Bb3 B3 C4 C#4 D4 D#4 E4 F4 F#4 G4 G#4'.split()): n(68.3 + k * .16, .19, PIZZ, x, 42 + 2 * k); n(68.3 + k * .16, .2, FAG, [T(x)[0] - 12], 40 + 2 * k)
n(68.3, 1.95, TREM, 'A3 E4', 44); n(70.22, .9, BLOKK, 'A5', 48); mel(70.32, .075, BLOKK, 'G#5:1 F5:1 D5:1 B4:1 G#4:1 F4:1 D4:1', 48); n(70.86, 1.4, TROMME, 'D2 A1', 84); n(71.27, .5, KLOKKE, 'D6', 40)
# 9 tråden til Dudo (stille mens vi venter)
n(73.7, 5, CEL, 'D2 A2', 32); mel(73.8, .6, HARPE, TEMA, 42); mel(78.6, .5, BLOKK, 'A4:1 C5:1.5 B4:.5 A4:2', 34, 12)
for k in range(32): n(79.0 + k * 1.5 / 32, .25, HARPE, [T('D4 E4 F4 G4 A4 C5 D5 E5')[k % 8] + 12 * (k // 16)], 30)
# 10 familien som bestilte: storslått, men med fagott
for k, (ak, bs) in enumerate([('D3 A3 F#4', 'D2'), ('G3 B3 D4', 'G2'), ('A3 C#4 E4', 'A2'), ('D3 A3 F#4', 'D2')]): t = 81.8 + k * 1.33; flate(t, 1.4, ak, 38, bs); n(t, .5, FAG, bs, 46)
mel(82.4, .44, HORN, DUR, 44); mel(85.4, .4, OBO, 'F#5:1 E5:.5 D5:1.5 A4:1', 36)
# 11 det rakner: temaet mister toner, og ender på et spørsmål
mel(87.6, .55, HARPE, 'D4:1 A4:1.5 -:.5 F4:1 -:1 G4:2', 40); n(87.6, 3, CEL, 'D3', 30); n(90.0, 3, SLO, 'D3 A3', 26); mel(90.3, .5, HARPE, 'D4:1 A4:1 E5:4', 42); n(91.3, 1.7, BLOKK, 'E5', 30)

# ---------- effekter ----------
q_ = lambda d: np.arange(int(d * SR)) / SR
def traad(t, d=.16, g=.014, p=0):
    """Ullgarn som trekkes gjennom lin."""
    x = filt(r.standard_normal(int(d * SR)), 900, 3800); u = q_(d) / d; F.legg(t, x / x.std() * np.sin(np.pi * u) ** 1.4 * (.6 + .4 * np.sin(u * 95)), g, p)
def sy(a, b, hver=.24, g=.012):
    t = a
    while t < b: traad(t, .13, g * r.uniform(.6, 1.1), r.uniform(-.3, .3)); t += hver * r.uniform(.85, 1.15)
def rulle(a, b, g=.03): d = b - a; x = filt(r.standard_normal(int(d * SR)), 90, 900); u = q_(d) / d; F.legg(a, x / x.std() * np.sin(np.pi * u) ** 1.3 * (1 + .5 * np.sin(q_(d) * 38)), g); F.dunk(b - .05, .05, 70, 45, .5)
def tre(t, g=.1, f=180, p=0): d = .35; F.legg(t, np.sin(2 * np.pi * f * q_(d)) * np.exp(-q_(d) * 22) + .5 * F.slag(d, 300, 1800, 28), g, p)
def pip(t, f=2900, p=.2, g=.012):
    for j in range(3): w = q_(.09); F.legg(t + j * .13, np.sin(2 * np.pi * np.cumsum(f + 900 * np.sin(w * 70 + j)) / SR) * np.sin(np.pi * w / .09) ** 2, g, p)
def pling(t, f=1900, g=.02, p=0): F.legg(t, sum(np.sin(2 * np.pi * f * m * q_(1.2)) * a * np.exp(-q_(1.2) * d) for m, a, d in [(1, 1, 5), (2.42, .5, 8), (4.1, .3, 12)]), g, p)
sy(.2, 3.5); sy(4.0, 5.5); sy(5.6, 6.5, .2, .008); sy(9.55, 10.9); sy(20.6, 21.6); sy(26.75, 27.5); sy(36.8, 39.2, .19, .014); sy(41.3, 43.1, .2, .008); sy(53.8, 54.7); sy(62.65, 63.2, .12, .016); sy(76.3, 77.2); sy(79.0, 80.5, .09, .008); sy(89.9, 91.1)
for a, b in [(18.4, 19.55), (24.8, 25.95), (36.05, 37.25), (39.35, 40.25), (43.45, 44.35), (49.95, 51.05), (73.8, 75.5), (81.4, 82.4)]: rulle(a, b)
F.sus(180, 1100, .012, (0, 0), (6.5, 0), (7.6, 1), (11, 1.1), (15.3, 1.2), (15.4, .6), (18.4, .5), (18.9, .2), (22.2, .4), (24.8, .5), (25.4, .2), (32.3, .25), (34.5, .5), (34.6, 0), (SL, 0), bob=3)
t = 11.29
while t < 15.2: F.legg(t + .1, F.slag(.7, 350, 2400, 6), .02, r.uniform(-.3, .3)); tre(t, .035, 120, -.2); t += AARE
F.klukk(8, 15, 18)
# ild, i landsbyen og rundt Karl
F.sus(90, 700, .016, (0, 0), (15.33, 0), (15.4, 1), (18.3, .9), (18.9, 0), (34.6, 0), (34.7, 1.2), (35.9, 1.1), (36.5, 0), (SL, 0), bob=9)
for a, b, k in [(15.4, 18.4, 26), (34.7, 36.1, 14)]: [F.legg(r.uniform(a, b), F.slag(.12, 900, 5000, 45), r.uniform(.012, .035), r.uniform(-.4, .4)) for _ in range(k)]
for j in range(3): F.klokke(22.4 + j * .72, .03, .25)
[pip(t, f) for t, f in ((28.5, 2700), (29.3, 3000), (30.0, 2800), (31.2, 3100), (32.0, 2900))]
# hover
t = 45.4
while t < 48.0:
    for j, g in enumerate((1, .6, .8)): F.legg(t + j * .11, F.slag(.13, 90, 700, 34), .05 * g * np.interp(t, [45.4, 46, 47.4, 48], [.3, 1, 1, .1]), r.uniform(-.3, .3))
    t += 1 / 1.75 / 1.0
F.legg(49.5, F.slag(.45, 200, 1500, 8) * (1 + .7 * np.sin(q_(.45) * 160)), .018, .3)  # hesten pruster
[tre(53.15 + j * .333, .03, 95, -.4 + j * .1) for j in range(6)]; [tre(66.5 + j * .28, .022, 130, -.1) for j in range(6)]
# foten opp, kongen over ende, krona
F.legg(69.9, F.slag(.5, 200, 900, 5) * np.linspace(.2, 1, int(.5 * SR)), .02); tre(70.3, .05, 240, .2); F.dunk(70.84, .3, 95, 38, .9); tre(70.85, .2, 130, .3); tre(71.0, .09, 210, .35); pling(71.25, 1900, .03, .1); pling(71.4, 2150, .016, .1); pling(71.52, 2050, .01, .1); [traad(70.95 + j * .1, .09, .014, r.uniform(-.4, .4)) for j in range(6)]
# fjærpenna, pungen med mynter
for a, b in [(75.8, 78.4), (81.9, 82.9), (84.8, 86.9)]:
    t = a
    while t < b: d = r.uniform(.07, .16); F.legg(t, F.slag(d, 2200, 6500, 6), r.uniform(.004, .009), .15); t += d + r.uniform(.04, .16)
F.dunk(84.4, .06, 110, 70, .3); [pling(84.4 + j * .055, f, .012, .2) for j, f in enumerate((3100, 3600, 2900, 3350))]
# sømmen rakner
t = 87.7
while t < 90.0: traad(t, .1, .02 * np.interp(t, [87.7, 88.6, 90], [.7, 1.1, .4]), r.uniform(-.5, .5)); t += r.uniform(.05, .11)
pling(91.5, 2600, .008, .4)
stem, env = F.stemme(sys.argv[1], R); mus = F.orkester(sys.argv[2]) * F.kurve((0, 1), (70.8, 1), (71.6, 1), (72.0, 0), (73.6, 0), (73.75, 1), (SL - 1, 1), (SL - .05, 0)); F.fx *= F.kurve((0, 1.8), (70.2, 1.8), (70.5, .9), (71.8, .9), (72.2, 1.8), (SL - .8, 1.8), (SL - .05, 0))
F.miks(mus, stem, env, sys.argv[3], [('nåla', 0, 6.4), ('elva', 6.4, 11.3), ('skipene', 11.3, 15.3), ('herjing', 15.3, 18.6), ('Paris', 18.7, 25), ('Karl', 25.5, 34.5), ('desperat', 34.6, 36.4), ('tittel', 37, 40), ('land', 40, 43.8), ('riddere', 44, 48), ('spørsmål', 48, 50), ('hallen', 50.9, 59), ('foten', 59, 62.2), ('nei', 62.2, 64.2), ('løftet', 67.8, 70.3), ('fallet', 70.3, 71.8), ('stille', 72.1, 73.6), ('Dudo', 73.7, 81.5), ('familien', 81.8, 87.2), ('rakner', 87.5, 90.2), ('slutt', 90.2, SL)])
