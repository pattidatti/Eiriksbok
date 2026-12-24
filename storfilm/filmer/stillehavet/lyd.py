"""Partitur og effekter til Kartet inni hodet. python filmer/stillehavet/lyd.py <stemme.mp3> <orkester.sf2> <ut.wav>
Ett eget tema på fem toner, «stien». Fløyta har det alene på stranda, klokkene tenner det tone for tone når stjernene stiger, og alle har det når øyene reiser seg.
Treslagverket er marimba og dype trommer. Når noen mister kunnskapen, blir temaet borte, og til slutt nynner koret det igjen."""
import json, sys; from pathlib import Path
H = Path(__file__).resolve().parent; sys.path.insert(0, str(H.parent.parent / 'motor')); from lyd import *
import lyd as M
TL = json.load(open(H / 'data/tidslinje.json')); R = TL['replikker']; SL = TL['slutt']; F = Film(SL, 21); n, mel = F.n, F.mel; s = lambda i: R[i]['start']; e = lambda i: R[i]['slutt']
FLO, MAR, TAI = 'fløyte', 'marimba', 'tromme'; PROG.update({FLO: 79, MAR: 12, TAI: 116}); NIV.update({FLO: .5, MAR: .8, TAI: .55}); PAN.update({FLO: -.2, MAR: .25, TAI: 0})
STI = 'D4:1 A4:1.5 B4:.5 A4:1 F#4:1 E4:3'; SVAR = 'E4:1 F#4:1.5 A4:.5 B4:1 D5:1 A4:3'; MOLL = 'D4:1 A4:1.5 C5:.5 A4:1 F4:1 E4:3'
def gang(t0, t1, akk, v=(40, 40), harpe=0, kor=0, i=SLO):
    d = (t1 - t0) / len(akk)
    for k, (ak, bs) in enumerate(akk):
        q = v[0] + (v[1] - v[0]) * k / max(1, len(akk) - 1); n(t0 + k * d, d + .4, i, ak, q); n(t0 + k * d, d + .3, BAS, bs, q + 4); w = ak.split()
        if harpe: m = max(4, round(d / .55)); [n(t0 + k * d + j * d / m, 1.1, HARPE, [T(w[[0, 1, 2, 1][j % 4] % len(w)])[0] + 12], harpe - 2 * (j % 4)) for j in range(m)]
        if kor: n(t0 + k * d, d + .3, KOR, ' '.join(w[-2:]), kor)
def driv(t0, t1, rot, slag, v0, v1, tr=1):
    """Treslagverk i padletakt: marimba i 3 + 3 + 2, tromme på eneren."""
    t, k = t0, 0; g = [0, None, 7, 12, None, 7, 14, 7]
    while t < t1 - .1:
        q = v0 + (v1 - v0) * (t - t0) / (t1 - t0)
        if g[k % 8] is not None: n(t, .35, MAR, [T(rot)[0] + g[k % 8]], q - (6 if k % 8 else 0))
        if tr and k % 8 in (0, 3): n(t, .8, TAI, 'D2' if k % 8 == 0 else 'A2', q - 6)
        t += slag; k += 1
D, G_, BM, EM, A_, FS = ('D3 A3 F#4', 'D2'), ('G3 B3 D4', 'G2'), ('B2 F#3 D4', 'B1'), ('E3 G3 B3', 'E2'), ('A3 D4 E4', 'A1'), ('F#3 A3 C#4', 'F#2')
STIG = [s(8) - .6, s(9) + 3.6, s(9) + 6.4, s(10) + 1.0, s(10) + 3.4]
# 1 stranda: fløyte og harpe over en liggende tone, så lasten i lett tretakt
n(.4, 12, BAS, 'D2', 34); n(.6, 11, CEL, 'D3 A3', 32); mel(.9, .82, FLO, STI, 58); gang(s(1) - .3, s(2) - .4, [D, G_, BM, A_], (32, 38), harpe=34); driv(s(1), e(1) + 2.4, 'D3', .3, 34, 40, 0); mel(e(1) + .3, .42, FLO, 'A4:1 B4:1 D5:3', 48)
gang(s(2) - .4, e(2) + .4, [EM, A_], (34, 32)); n(s(2) + 3, 3.4, CEL, 'E2 B2', 40)
# 2 havet: stort og tomt. Klokkedryss når erten faller. Stillhet når alt står på spill.
gang(e(2) + .6, s(4) - .3, [D, FS, G_, EM], (36, 48), kor=36); mel(e(2) + 1.0, 1.0, HORN, 'D3:1 A3:2 F#3:1 E3:3', 44); gang(s(4), e(4) + 1, [('G3 D4 A4', 'G2'), ('E3 B3 D4', 'E2')], (28, 28)); [n(s(4) + 1.1 + q, 1.2, KLOKKE, x, v) for q, x, v in ((1.35, 'D6', 54), (2.05, 'A5', 44), (2.5, 'F#5', 36))]
n(s(5), 5, BAS, 'D1', 50); n(e(5) + .4, 4.4, CEL, 'D2 Ab2', 42); n(e(5) + 1.4, 3.6, TREM, 'D3 A3', 38)
driv(s(6) - 2.2, e(6) + 3.4, 'D3', .29, 40, 56); gang(s(6), e(6) + 3.6, [D, G_, D, BM, G_, A_], (40, 54)); mel(e(6) + .1, .5, HORN, 'D3:1 A3:1.5 B3:.5 A3:1 D4:3', 56)
# 3 stjernene: én klokketone for hver stjerne som stiger
n(s(7) - .4, 6.4, SLO, 'D3 A3 E4', 32); n(s(7) - .4, 6.4, BAS, 'D2', 34); gang(s(8) - .4, STIG[1], [('D3 A3 E4', 'D2'), ('B2 F#3 D4', 'B1')], (30, 34)); gang(STIG[1], e(10) + .4, [G_, EM, D, A_], (34, 46), harpe=30)
for k, (t, x) in enumerate(zip(STIG, ('D5', 'A5', 'B5', 'D6', 'F#6'))): n(t, 4, KLOKKE, x, 58 - 2 * k); n(t + .02, 3, HARPE, x, 44)
gang(e(10) + .4, s(11) - .2, [('D3 A3 D4 F#4', 'D2'), ('G3 B3 D4 A4', 'G2')], (50, 62), harpe=44, kor=52); mel(e(10) + .5, .72, FI, STI, 56, 12)
# 4 dagen: soloppgang, dønninger, sky, fugler
gang(s(11), s(12) - .3, [D, G_, D, EM, A_], (52, 40), harpe=40); mel(e(11) + .2, .5, FLO, SVAR, 50); gang(s(12) - .3, s(13) - .3, [G_, FS, EM], (34, 34), harpe=32); mel(s(13) + .2, .8, FLO, 'B4:1 A4:1 F#4:2 E4:1 D4:2', 40)
gang(s(13) - .3, s(14) - .4, [BM, G_, D, A_], (36, 50), harpe=36); mel(e(13) + .3, .66, CEL, STI, 56)
# 5 vinden: spørsmål i moll, så snur de og alt løfter seg
gang(s(14) - .4, s(15) - .2, [('D3 A3 E4', 'D2'), ('B2 F#3 E4', 'B1')], (36, 40)); n(s(14) + 2, 4, TREM, 'E4 B4', 26); driv(s(15), s(15) + 3.4, 'B2', .29, 36, 42); gang(s(15), s(15) + 3.4, [BM, EM], (38, 42))
driv(s(15) + 3.6, s(16) - .2, 'D3', .27, 46, 62); gang(s(15) + 3.6, s(16) - .2, [G_, A_, BM, G_, D, A_], (44, 62)); mel(e(15) + .2, .54, FI, SVAR, 58, 12)
driv(s(16) - .2, e(16) + 3.2, 'G2', .27, 58, 58); gang(s(16) - .2, e(16) + 3.6, [G_, D, G_, A_, D], (56, 66), kor=50); mel(e(16) + .1, .46, HORN, 'D4:1 A4:1.5 B4:.5 A4:1 D5:3', 62); mel(e(16) + .1, .46, FI, 'D5:1 A5:1.5 B5:.5 A5:1 D6:3', 54)
# 6 «flaks»: tåke. Så 1976.
gang(s(17) - 2.2, s(18) - .4, [('D3 A3 F4', 'D2'), ('Bb2 F3 D4', 'Bb1'), ('G2 D3 Bb3', 'G1')], (40, 30)); mel(e(17) + .1, .5, FLO, 'D5:1 C5:1 A4:3', 38)
for k in range(8): n(s(18) + .2 + k * .3, 2.6, KLOKKE, ('D5', 'E5', 'F#5', 'A5', 'B5', 'D6', 'E6', 'F#6')[k], 40)
gang(s(18) + 1.6, s(19) - .2, [D, G_, EM, A_], (34, 44), harpe=34); driv(s(18) + 4.2, s(20) - 1.6, 'D3', .3, 34, 46); gang(s(19) - .2, s(20) - 1.6, [BM, G_, D, EM], (38, 46)); mel(s(19) + 4.2, .8, CEL, STI, 36)
gang(s(20) - 1.6, e(20) + .2, [G_, A_, BM, G_], (48, 60), harpe=44); driv(s(20) - 1.4, s(21) - 3.0, 'D3', .27, 48, 62); gang(e(20) + .2, s(21) - 1.6, [('D3 A3 D4 F#4', 'D2'), ('G3 B3 D4', 'G2')], (66, 60), kor=58); mel(e(20) + .1, .44, FI, 'D5:1 A5:1.5 B5:.5 A5:1 D6:3', 62); mel(e(20) + .1, .44, HORN, 'D4:1 A4:1.5 B4:.5 A4:1 D5:3', 60)
# 7 kartet: nesten stille. Koret nynner stien.
n(s(21) - 1.0, 9, CEL, 'D3 A3', 28); mel(s(21) + .3, 1.0, FLO, 'D4:1 A4:2 -:4', 34); mel(e(21) + .2, .62, FLO, 'D4:1 A4:1.5 B4:.5 A4:1.5', 50)
gang(s(22) - .2, e(22), [G_, EM, ('D3 A3 E4', 'D2')], (32, 38), harpe=28); [n(e(22) - 4.0 + k * .55, 3, KLOKKE, x, 38) for k, x in enumerate(('D5', 'A5', 'B5', 'D6', 'F#6'))]
gang(e(22) + .3, SL - .4, [('D3 A3 D4 F#4', 'D2'), ('G3 B3 D4', 'G2'), ('D3 A3 D4 F#4', 'D2')], (50, 40), harpe=38, kor=48); mel(e(22) + .5, .8, KOR, STI, 60); mel(e(22) + .5, .8, FELE, STI, 44)

# ---------- effekter: hav hele veien, bølger mot skrog, tre som knirker, vind, fugler, folk
sj = lambda *p: F.kurve((0, p[0][1]), *p, (SL, p[-1][1]))
F.sus(60, 520, .015, (0, 1.0), (10, .7), (e(2), .7), (s(4), .35), (s(5), .5), (s(6), 1.5), (e(6) + 2, 1.6), (s(8), .55), (e(10), .5), (s(11), .8), (s(12), .8), (s(14), 1), (s(16), .8), (s(17), .5), (s(18), .6), (s(20), .8), (s(21), .5), (SL, .4), bob=.22)
F.sus(500, 2600, .0055, (0, 1.4), (6, 1), (12, .5), (e(2), .4), (s(4), .1), (e(5), .2), (s(6), 1.2), (e(6) + 2, 1.2), (s(8), .25), (s(11), .7), (s(14), .8), (s(17), .3), (s(20), .8), (e(20) + 2, 1), (s(21), .25), (SL, .2), bob=.35)
F.sus(260, 1100, .006, (0, .1), (s(14) - 1, .2), (s(14) + .6, 1.2), (s(15) + 4, 1.0), (e(15) + 1, 1.7), (s(16) - 1, 1), (s(16) + 2, .2), (s(17) - 1, .9), (s(18), .2), (SL, .1), bob=.5)
def plask(t, g, p=0, d=.8): F.legg(t, F.slag(d, 300, 2600, 6), g, p); F.legg(t + .05, F.slag(d * .9, 110, 600, 7), g * .9, p)
def knirk(t, g=.01, p=0):
    d = F.r.uniform(.3, .6); q = np.arange(int(d * SR)) / SR; f = F.r.uniform(150, 260); x = np.sign(np.sin(2 * np.pi * np.cumsum(f * (1 + .25 * np.sin(q * 6))) / SR)) * np.sin(np.pi * q / d) ** 2; F.legg(t, filt(x[:, None], 300, 1500)[:, 0], g, p)
t = 1.5
while t < SL - 6:
    ute = not (s(4) - 5 < t < s(5) - .5 or s(16) < t < s(17)); hard = s(6) < t < e(6) + 3
    if ute: plask(t, .014 if hard else .006, F.r.uniform(-.5, .5)); F.r.random() < .55 and knirk(t + .7, .010 if hard else .006, F.r.uniform(-.4, .4))
    t += F.r.uniform(1.6, 2.4) if hard else F.r.uniform(2.6, 4.4)
def grynt(t, g=.012):
    for j in range(3): q = np.arange(int(.13 * SR)) / SR; F.legg(t + j * .19, filt((np.sign(np.sin(2 * np.pi * 95 * q + 3 * np.sin(q * 70))) * np.sin(np.pi * q / .13))[:, None], 150, 900)[:, 0], g, .2)
def klukkhone(t, g=.007):
    for j in range(5): q = np.arange(int(.09 * SR)) / SR; f = 620 + 160 * (j == 4); F.legg(t + j * .2, (np.sin(2 * np.pi * f * q * (1 - 1.2 * q)) + .4 * np.sin(4 * np.pi * f * q)) * np.sin(np.pi * q / .09), g, -.25)
grynt(13.6); klukkhone(14.8); grynt(18.6, .009); klukkhone(e(1) + .4, .008)
def ild(a, b, g): # fakkel
    for x in np.sort(F.r.uniform(a, b, int((b - a) * 9))): F.legg(x, F.slag(.03, 900, 5000, 120), F.r.uniform(.2, 1) * g, F.r.uniform(-.3, .3))
ild(0, 7, .008); ild(24, 31, .007); ild(s(21), e(22), .004)
plask(s(4) + 2.45, .018, 0, .5); plask(s(4) + 3.15, .010, .1, .4)
for a, p in ((s(12) + 5.6, -.3), (s(13) - 2.0, .3), (s(13) + 1.4, -.2), (s(13) + 3.4, .4), (e(13) + .7, .2), (e(13) + 2.4, .4), (s(20) + 1.2, -.4), (s(20) + 4, .3), (e(20) + 2.6, -.3)): F.maake(a, p, .005)
def blafre(a, b, g):
    t = a
    while t < b: F.legg(t, F.slag(.16, 160, 1300, 22), g * F.r.uniform(.5, 1), F.r.uniform(-.2, .2)); t += F.r.uniform(.12, .24)
blafre(s(15) + 3.4, s(15) + 6.4, .020); F.dunk(s(15) + 6.4, .05, 90, 50, .7); blafre(s(17), e(17) + 1.5, .007)
[F.dunk(s(16) - 2.3 + 1.1 + k * 1.3, .055, 58, 30, 2.0) for k in range(5)]; F.sus(40, 170, .02, (0, 0), (s(16) - 2.6, 0), (s(16) - 1, 1), (e(16), .8), (e(16) + 2, 0), (SL, 0))
# folkemengden: mange stemmer som jubler
jub = filt(F.r.standard_normal((F.N, 2)), 420, 1500, 2); jub /= jub.std(); mod = 1 + .5 * filt(F.r.standard_normal((F.N, 2)), None, 6) / filt(F.r.standard_normal((F.N, 2)), None, 6).std(); F.fx += jub * mod * .012 * F.kurve((0, 0), (s(20) - .5, 0), (s(20) + 2, .3), (e(20) + .3, .9), (e(20) + 1.6, 1.5), (s(21) - 2.2, .9), (s(21) - .7, 0), (SL, 0))
for _ in range(46):
    t = F.r.uniform(e(20) - 1, s(21) - 2); d = F.r.uniform(.35, .8); q = np.arange(int(d * SR)) / SR; f = F.r.uniform(260, 620); v = 2 * np.pi * np.cumsum(f * (1 + .22 * np.sin(np.pi * q / d))) / SR; F.legg(t, sum(np.sin(v * k) * a for k, a in ((1, 1), (2, .6), (3, .35), (4, .15))) * np.sin(np.pi * q / d) ** 1.3, F.r.uniform(.0015, .004), F.r.uniform(-.8, .8))
def orkester(sf2):
    with ThreadPoolExecutor(4) as ex: sp = dict(zip(PROG, ex.map(lambda i: F.spill(i, sf2), PROG)))
    myk = filt(sum(sp[k] for k in (CEL, BAS, SLO, FI, KOR, HORN, TREM, FELE, FLO)), 28, 6500, 1); pi = filt(sum(sp[k] for k in (PI, HARPE, PIZZ, KLOKKE, MAR, TAI)), 40, 5600, 1); return myk * .62 + pi * .8 + romklang(myk, 4.2) * .55 + romklang(pi, 5.0, 4200) * .6
stem, env = F.stemme(sys.argv[1], R); mus = orkester(sys.argv[2]) * F.kurve((0, 1), (e(4) + .8, 1), (s(5) + .2, .55), (e(5) + .5, .8), (e(5) + 2, 1), (SL - 2, 1), (SL - .1, 0)); F.fx *= F.kurve((0, 0), (.8, 1), (SL - 2.5, 1), (SL - .1, 0))
F.miks(mus, stem, env, sys.argv[3], [('stranda', 0, s(3) - .5), ('havet', s(3), s(5)), ('alene', s(5), s(6)), ('bølger', s(6), s(7)), ('stjerner', s(7), s(11)), ('dagen', s(11), s(14)), ('vinden', s(14), s(16)), ('øyene', s(16), s(17)), ('tåka', s(17), s(18)), ('1976', s(18), s(20)), ('Tahiti', s(20), s(21) - 1), ('kartet', s(21), e(22)), ('slutt', e(22), SL)])
