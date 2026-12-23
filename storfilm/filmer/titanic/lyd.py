"""Partitur og effekter til Titanic. python filmer/titanic/lyd.py <stemme.mp3> <orkester.sf2> <ut.wav>"""
import json, sys; from pathlib import Path
H = Path(__file__).resolve().parent; sys.path.insert(0, str(H.parent.parent / 'motor')); from lyd import *
TL = json.load(open(H / 'data/tidslinje.json')); R = TL['replikker']; F = Film(TL['slutt']); s = lambda i: R[i]['start']; e = lambda i: R[i]['slutt']; b = lambda i: s(i) - .35; n, mel = F.n, F.mel
def flate(t, d, ak, v=44, bas=None, i=SLO): n(t, d, i, ak, v); bas and n(t, d, BAS, bas, v + 6)
def gang(t0, t1, akk, v=(44, 44), harpe=0, kor=0):
    """Akkorder jevnt fordelt fra t0 til t1: [('D3 A3 F4', 'D2'), ...]"""
    d = (t1 - t0) / len(akk)
    for k, (ak, bs) in enumerate(akk):
        q = v[0] + (v[1] - v[0]) * k / max(1, len(akk) - 1); flate(t0 + k * d, d + .35, ak, q, bs); w = ak.split()
        if harpe: [n(t0 + k * d + j * d / 4, d / 2, HARPE, [T(w[j % len(w)])[0] + 12], harpe - 3 * j) for j in range(4)]
        if kor: n(t0 + k * d, d + .2, KOR, ' '.join(w[-2:]), kor)
TEMA, DUR = 'A3:1 D4:1 E4:1 F4:2 E4:1 G4:3', 'A3:1 D4:1 E4:1 F#4:2 E4:1 A4:3'
# 1 natta
n(1.2, b(2) - 1, BAS, 'D2', 34); n(1.5, 7, SLO, 'D3 A3', 30); mel(2.6, 1.0, PI, TEMA, 40); gang(b(1), b(2), [('D3 A3 F4', 'D2'), ('Bb2 F3 D4', 'Bb1'), ('C3 G3 E4', 'C2')], (38, 50)); n(b(2), s(3) - b(2), FI, 'A5', 26); n(s(2) + 1, 3, CEL, 'D2 D#2', 66)
n(b(3), 5.4, TREM, 'D3 D#3 A3', 76); n(b(3), 5, BAS, 'D1 D#1', 82); n(b(3) + 1.8, 4, HORN, 'D3 G#3', 62); mel(s(4) + 1.2, 1.05, PI, TEMA, 34)
# 2 tittelen og spørsmålet
t = s(5) - 1.6; flate(t, 5.6, 'D3 A3 D4 F#4', 72, 'D2'); n(t, 5, HORN, 'D3 A3', 60); n(t + .1, 5, KOR, 'D4 A4 D5', 58); n(t, 5, PI, 'D1 D2', 66); mel(t + .3, .8, FI, DUR, 56, 12)
gang(b(6), b(7), [('G3 B3 D4', 'G2'), ('A3 C#4 E4', 'A2')], (48, 52), harpe=44); gang(b(7), b(8), [('D3 F3 A3', 'D2'), ('Bb2 D3 F3', 'Bb1'), ('G2 Bb2 D3', 'G1')], (40, 34)); n(s(7) + 4.4, 4, PI, 'D2 A2', 50); n(s(7) + 6.7, 4, PI, 'F4 A4', 44); gang(b(8), b(9), [('E3 A3 D4', 'A1')], (42, 42), kor=38)
# 3 skipet
gang(b(9), b(12), [('D3 A3 F#4', 'D2'), ('G3 B3 D4', 'G2'), ('A3 C#4 E4', 'A2'), ('B3 D4 F#4', 'B1'), ('G3 B3 G4', 'G2'), ('A3 E4 A4', 'A2')], (48, 62), harpe=46); mel(s(9) + .3, .95, HORN, DUR, 50); mel(s(11) + .2, .95, FI, DUR, 52, 12)
k = b(12)
while k < b(13) - .3: n(k, .5, CEL, 'D2', 66); n(k + .42, .4, CEL, 'D2 A2', 54); k += .84
n(b(12), b(13) - b(12), BAS, 'D1 A1', 60); n(b(12) + .6, 5, HORN, 'D3 F3', 48)
# 4 klassene: vals, vals uten pynt, folketone
gang(b(13), b(14), [('G3 B3 D4', 'G2'), ('D3 A3 C4', 'D2')], (36, 36))
def vals(t0, t1, ak, slag, mid, v, bassv):
    k, t = 0, t0
    while t < t1 - .4: bs, a = ak[k % len(ak)]; n(t, slag * 1.2, bassv, bs, v + 4); n(t + slag, slag * .8, mid, a, v - 8); n(t + 2 * slag, slag * .8, mid, a, v - 10); t += 3 * slag; k += 1
VA = [('G2', 'B3 D4 G4'), ('E2', 'B3 E4 G4'), ('A2', 'C4 E4 G4'), ('D2', 'C4 D4 F#4')]; vals(b(14), b(15), VA, .44, PI, 48, CEL); mel(b(14), .44, FI, 'D5:3 B4:2 D5:1 C5:3 A4:3 B4:2 C5:1 D5:6', 50); mel(b(14), .44, KLOKKE, 'D6:3 B5:3 C6:3 A5:3', 34)
vals(b(15), b(16), VA, .5, PI, 40, PI); mel(b(16) + .1, .56, FELE, 'A4:1 C5:1 D5:1 E5:2 D5:1 C5:1 A4:2 G4:1 A4:3', 58); n(b(16), 6.8, CEL, 'A2 E3', 40)
# de norske
n(b(17), b(19) - b(17), CEL, 'D3 A3', 38); mel(b(17) + .2, .62, FELE, 'D5:1.5 E5:.5 F#5:1 E5:1 D5:1 B4:1 A4:3', 58); mel(b(18) + .2, .62, FELE, 'A4:1 D5:1 E5:1 F#5:1.5 G5:.5 F#5:1 E5:1 D5:1 E5:1 B4:1 A4:1 D5:4', 56); gang(b(18), b(19), [('D3 A3 F#4', 'D2'), ('G3 B3 D4', 'G2'), ('A3 C#4 E4', 'A2')], (36, 48), harpe=36)
# 5 rommene
flate(b(19), 6.6, 'D3 F3 A3', 34, 'D2'); t, k = s(20), 0
while t < e(24): q = T('D3 A3 D4 A3')[k % 4] - (0 if t < s(23) else int((t - s(23)) / 3.4)); n(t, 1.3, PI, [q], 34 + 12 * (t - s(20)) / 35); t += .8; k += 1
gang(b(20), b(22), [('D3 F3 A3', 'D2'), ('G3 Bb3 D4', 'G2'), ('F3 A3 C4', 'F2')], (32, 40)); gang(b(22), b(24), [('C#3 F3 Bb3', 'C#2'), ('C3 E3 A3', 'C2')], (40, 48)); gang(b(24), e(24) + .8, [('B2 F3 A3', 'B1'), ('Bb2 E3 G3', 'Bb1'), ('A2 E3 G3', 'A1')], (48, 60)); n(b(24) + 3, 8.6, TREM, 'A4', 38)
# 6 livbåtene
gang(b(25), b(28), [('D3 F3 A3', 'D2'), ('Bb2 D3 F3', 'Bb1'), ('C3 E3 G3', 'C2'), ('A2 E3 C#4', 'A1')], (36, 52)); n(s(27) + .5, 5, PI, 'D1 D2', 52); flate(b(28), 5, 'D3 F3 A3 D4', 56, 'D2'); n(b(28), 4.6, KOR, 'F4 A4', 46)
for j, x in enumerate('G3 B3 D4 B3 C4 E4 G4 E4 A3 C#4 E4 -'.split()): x != '-' and n(b(29) + .3 + j * .46, .4, PIZZ, x, 54)
n(b(29) + 6, 2.6, SLO, 'A3 C#4 G4', 34); gang(b(30), b(33), [('D3 F3 A3', 'D2'), ('G2 Bb2 D3', 'G1'), ('A2 E3 A3', 'A1')], (34, 42)); mel(s(31) + .6, 1.1, PI, TEMA, 36); gang(b(33), b(34), [('G3 Bb3 D4', 'G2'), ('F3 A3 D4', 'F2'), ('E3 A3 C#4', 'A2')], (38, 46))
# 7 forliset: bygger, så ingenting
MORK = e(36) - 2.25; gang(b(34), MORK, [('D3 A3 D4 F4', 'D2'), ('D3 Bb3 D4 G4', 'G2'), ('E3 A3 C#4 A4', 'A2'), ('F3 Bb3 D4 Bb4', 'Bb1'), ('G3 C4 E4 G4', 'C2'), ('E3 A3 C#4 E4 A4', 'A1')], (52, 90)); n(b(35), MORK - b(35), TREM, 'D3 A3', 44); n(b(36), MORK - b(36), HORN, 'A2 A3', 64); n(b(36), MORK - b(36), KOR, 'D5 F5', 60)
d = (MORK - b(34)) / 8
for j, x in enumerate('A4 Bb4 A4 D5 C#5 D5 F5 E5'.split()): n(b(34) + j * d, d * 1.1, FI, x, 54 + 4 * j)
for dt, x, v in [(.6, 'F5', 56), (2.6, 'E5', 50), (4.8, 'D5', 46), (6.4, 'A4', 42)]: n(s(37) + dt, 5, PI, x, v)
# 8 redningen
n(s(38) - .6, 5.6, BAS, 'D2', 44); gang(s(38), b(39), [('D3 A3 D4', 'D2'), ('G3 B3 D4', 'G2')], (40, 48)); gang(b(39), b(42), [('D3 A3 D4 F#4', 'D2'), ('B2 F#3 D4', 'B1'), ('G2 D3 B3 G4', 'G2'), ('A2 E3 C#4 E4', 'A2'), ('B2 F#3 D4', 'B1'), ('G2 D3 B3', 'G1')], (46, 38), harpe=36); mel(s(39) + .6, 1.0, FI, DUR, 44, 12)
# 9 hvem overlevde
gang(b(42), b(48), [('Bb2 F3 D4', 'Bb1'), ('G3 Bb3 D4', 'G2'), ('D3 F3 A3', 'D2'), ('F3 A3 C4', 'F2'), ('C3 E3 G3', 'C2'), ('G2 Bb2 D3', 'G1'), ('A2 C#3 E3', 'A1'), ('D3 F3 A3', 'D2')], (36, 46))
for i, x in [(43, 'D4 A4'), (44, 'C4 F4'), (45, 'A2 E3'), (46, 'G2 D3')]: n(s(i) + .8, 4, PI, x, 46)
n(s(47) + 2.6, 4, PI, 'D4 A4', 46); n(s(47) + 8, 5, PI, 'D2 A2', 54); n(b(48), b(50) - b(48), CEL, 'D3 A3', 34); mel(s(48) + .4, .74, FELE, 'D5:1.5 E5:.5 F5:1 E5:1 D5:1 A4:4', 46); gang(b(49), b(50), [('Bb2 F3 D4', 'Bb1'), ('A2 E3 C#4', 'A1')], (38, 44))
# 10 nye regler: løfter seg mot ferja
gang(b(50), b(55), [('D3 A3 F4', 'D2'), ('Bb2 F3 D4', 'Bb1'), ('F3 A3 C4', 'F2'), ('C3 G3 E4', 'C2'), ('G3 B3 D4', 'G2'), ('A3 C#4 E4', 'A2')], (42, 58), harpe=42); gang(b(55), b(56), [('D3 A3 D4 F#4', 'D2'), ('G3 B3 D4 G4', 'G2'), ('D3 A3 F#4 A4', 'D2')], (62, 52), harpe=46, kor=44); mel(b(55) + .1, .82, FI, DUR, 58, 12); mel(s(51), .8, HORN, DUR, 42)
# 11 vraket
n(b(56), b(59) - b(56), BAS, 'D1 A1', 48); n(b(56) + .5, 5, KOR, 'D4 A4', 36); mel(s(56) + 1.6, 1.5, KLOKKE, 'A5:1 F5:1 E5:1', 34); gang(b(57), b(58), [('Bb2 F3 D4', 'Bb1'), ('G2 D3 Bb3', 'G1'), ('A2 E3 A3', 'A1')], (34, 46), kor=38); mel(s(58), 1.0, PI, TEMA, 34)
# 12 lærdommen
gang(b(59), b(62), [('D3 A3 F4', 'D2'), ('Bb2 F3 D4', 'Bb1'), ('F3 C4 A4', 'F2'), ('C3 G3 E4', 'C2'), ('G3 Bb3 D4', 'G2'), ('A2 E3 C#4', 'A1')], (38, 54)); mel(s(59) + .4, 1.1, PI, TEMA, 40); mel(s(61) + .3, 1.0, CEL, TEMA, 52); gang(b(62), e(62), [('Bb2 F3 D4', 'Bb1'), ('G2 D3 Bb3', 'G1'), ('A2 E3 A3 C#4', 'A1')], (46, 40))
z = e(62) + .5; n(z, 7, SLO, 'D3 A3 F#4', 36); n(z, 7, BAS, 'D2', 38); mel(z + .3, 1.1, PI, 'A3:1 D4:1 E4:1 F#4:3', 42); n(z + 7, 4, PI, 'D3 A3 D4', 34)

# ---------- effekter ----------
SL = TL['slutt']; F.sus(70, 520, .012, (0, 0), (1.5, 1), (b(1), 1), (b(1) + 1, 1.8), (b(2), 1.8), (b(3), 1.3), (b(4), .8), (b(6), .6), (b(9), .5), (b(9) + 1, 1.2), (b(12) - .3, 1.2), (b(12), 0), (b(17) - .3, 0), (b(17) + .5, .8), (b(18), .5), (b(19), .8), (b(20), .1), (e(24), .1), (b(25), .5), (b(29), 0), (b(30), .9), (b(34), 1), (b(36), 1.2), (e(36) + 3, .8), (s(38), 1.1), (b(42), 1), (b(43), .4), (b(50), .4), (b(52), .8), (b(53), 1.0), (b(54), .4), (b(55), 1.2), (b(56) - .3, 1.0), (b(56) + .6, 0), (b(59), 0), (b(59) + 1, 1), (e(62), .6), (SL - 1, 0))
F.sus(250, 900, .006, (0, 0), (b(2) - .5, .2), (b(2) + 1, 1.8), (b(3), .5), (b(4) + 3, 0), (b(36), .2), (e(36), 1.4), (s(38) - 1, .8), (s(38) + 2, .3), (b(42), 0))
m = sum(np.sin(2 * np.pi * f * F.t + p) * a for f, p, a in [(37.5, 0, 1), (56.2, 1, .6), (75, 2, .4), (112.4, .4, .2)]) * (1 + .25 * np.sin(2 * np.pi * 1.25 * F.t)); F.fx += np.stack([m, np.roll(m, 300)], 1) * .02 * F.kurve((0, .1), (b(1), .4), (b(1) + .8, 1.4), (b(2), 1.2), (b(3), 1.2), (b(4) - 1, 1), (b(4) + 2, 0), (b(9), 0), (b(9) + 1, .7), (b(12) - .3, .9), (b(12), 1.4), (b(13) - .3, 1.4), (b(13) + .4, .5), (b(17), .3), (b(19), 0), (s(38) - 1, 0), (s(38), 1), (b(39) + 2, .3), (b(41), 0), (b(55), .5), (b(56) - .4, .4), (b(56), 0), (b(59), 0), (b(59) + 1, .9), (b(61), .8), (b(62), 0))
for j in range(3): F.klokke(s(2) + .1 + j * .5, .05, -.1)
F.dunk(s(3) + 1.6, .36); d = 5.4; q = np.arange(int(d * SR)) / SR; g = filt(F.r.standard_normal(len(q)), None, 14); g = np.abs(g / g.std()); env = np.interp(q, [0, .35, 2.6, 4.2, d], [0, 1, .85, .35, 0]); x = filt(F.r.standard_normal(len(q)), 35, 240); F.legg(s(3) + 1.6, x / x.std() * env * (.35 + g * .7), .15); x = filt(F.r.standard_normal(len(q)), 700, 2600); F.legg(s(3) + 1.7, x / x.std() * env * np.clip(g - .8, 0, 2), .018, .3); [F.legg(s(3) + 2.4 + F.r.uniform(0, 4), F.slag(.9, 260, 1900, F.r.uniform(6, 11)), F.r.uniform(.01, .03), F.r.uniform(-.6, .4)) for _ in range(14)]
F.floyte(s(9) - .2, .014); [F.maake(t, p) for t, p in ((s(9) + 4, .4), (s(17) + .8, -.4), (s(17) + 3.6, .5), (s(55) + 1, .4), (s(55) + 5, -.4))]
F.sus(60, 900, .026, (0, 0), (b(12) - .3, 0), (b(12) + .3, 1), (b(13) - .3, 1), (b(13) + .3, 0), (SL, 0), bob=7)
for j in range(9): F.legg(b(12) + .5 + j * .68 + F.r.uniform(-.1, .1), F.slag(.25, 900, 4200, 18), .014, F.r.uniform(-.6, .6))
F.sus(60, 420, .017, (0, 0), (b(20) - 1, 0), (b(20), .7), (s(23), 1), (s(24) + 6, 1.7), (e(24), 1.2), (b(25) + .3, 0), (b(56) - .3, 0), (b(56) + .5, .5), (b(59) - .3, .5), (b(59) + .3, 0), bob=5); F.sus(22, 85, .035, (0, 0), (b(20) - 1.4, 0), (b(20), 1), (e(24), 1), (b(25) + .4, 0), (b(56) - .3, 0), (b(56) + .5, 1.2), (b(59) - .3, 1.2), (b(59) + .4, 0))
[F.stonn(*a) for a in [(s(23) + 1, 61, 3.4, .02, .4), (s(24) + 3, 54, 4, .024, .3), (s(24) + 8, 47, 3.6, .028, .1), (s(30) + 1, 90, 1.6, .012, .2), (s(34) + 2, 58, 4, .02, -.3), (s(36) - 1, 49, 3.6, .034, -.2), (s(36) + 2.2, 41, 4.2, .055, -.2), (e(36) - .8, 36, 4, .06, -.2), (s(58), 44, 3.4, .016, .3), (s(56) + 3, 52, 3, .012, -.4)]]
F.sus(70, 260, .02, (0, 0), (b(29) - .2, 0), (b(29) + .4, 1), (b(30) - .4, 1), (b(30) + .2, 0), bob=18)
for t0 in (s(35) + 1.7, s(35) + 4.2): F.morse(t0, '... --- ...', .016, .09, 610, .1)
F.morse(s(38) + .5, '... --- ...', .009, .09, 610, -.4); F.morse(s(52) + .6, '-.-. --.-', .009, .08, 700, .2)
F.legg(MORK - .6, F.slag(.35, 900, 4200, 16), .02, -.3); F.legg(MORK - .25, F.slag(.3, 900, 4200, 18), .02, -.3); F.dunk(MORK, .30); F.sus(45, 700, .05, (0, 0), (s(36), 0), (MORK, .35), (e(36) + .6, 1), (e(36) + 2, .9), (e(36) + 4.4, .1), (s(37), 0))
F.klukk(b(31), b(34), 34); F.klukk(e(36) + 3, s(38) - 1, 14); F.klukk(b(39), b(42), 40); F.klukk(e(62), SL - 2, 10); F.floyte(s(39) + .2, .013)
stem, env = F.stemme(sys.argv[1], R); mus = F.orkester(sys.argv[2]) * F.kurve((0, 1), (MORK - .1, 1), (MORK + .35, 0), (s(37) + .3, 0), (s(37) + .5, 1), (SL - 1.4, 1), (SL - .1, 0))
F.miks(mus, stem, env, sys.argv[3], [('natta', 0, b(5)), ('tittel', s(5) - 1.6, b(6)), ('regnskap', b(7), b(9)), ('skipet', b(9), b(12)), ('fyrrom', b(12), b(13)), ('klassene', b(13), b(17)), ('norske', b(17), b(19)), ('rommene', b(19), b(25)), ('livbåter', b(25), b(30)), ('halvtomme', b(30), b(34)), ('forliset', b(34), MORK), ('stille', MORK + 1, s(37)), ('redning', s(38), b(42)), ('overlevde', b(42), b(50)), ('regler', b(50), b(56)), ('vraket', b(56), b(59)), ('lærdom', b(59), e(62)), ('slutt', e(62), SL)])
