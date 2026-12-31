"""Musikk og effekter til Oljealderen. 70-talls lydspor: elpiano, klavinett, elbass, blåsere, fløyte og trommer, 100 slag i minuttet, e-moll og G-dur.
Fem toner (E G A B D) hører til de fem stripene og høres hver gang de feier over bildet. Riffet kommer først spinkelt mens hullene er tomme, og er helt når boret treffer.
I ulykken er trommer, bass og riff borte. Da er det hav, vind og noen få toner. Nyskrevet."""
import json, sys, numpy as np; from pathlib import Path
H = Path(__file__).resolve().parent; sys.path.insert(0, str(H.parent.parent / 'motor')); import lyd as L; from lyd import *
d = json.load(open(H / 'data/tidslinje.json')); W = json.load(open(H / 'data/ord.json')); R, SL = d['replikker'], d['slutt']; F = Film(SL, 41); n, mel, r = F.n, F.mel, F.r; B = 60 / 100
RH, CLAV, EB, BL, FLO, VIB, GIT, TR = 'rhodes clav elbass blas floyte vib gitar tromme'.split(); MYE = {RH: (4, .95, -.2), CLAV: (7, .42, .35), EB: (33, .95, 0), BL: (61, .42, .2), FLO: (73, .5, -.3), VIB: (11, .7, .3), GIT: (28, .5, -.4), TR: (0, .62, 0)}
for k, (p, v, q) in MYE.items(): PROG[k], NIV[k], PAN[k] = p, v, q
S = lambda i: R[i]['start']; E = lambda i: R[i]['slutt']
def O(i, w, k=0): return S(i) + [s for o, s in W[i] if o == w][k]
_spill = F.spill
def spill(ins, sf2):
    if ins != TR: return _spill(ins, sf2)
    ut = np.zeros((F.N, 2)); s = tsf.Synth(samplerate=SR, gain=0); fid = s.sfload(str(sf2))
    try: s.program_select(0, fid, 128, 0)
    except Exception as e: print('ingen trommer i lydfonten', e); return ut
    p = 0; ev = sorted([(max(0, t), 1, x, int(min(127, v * 1.15))) for t, d_, i, x, v in F.noter if i == TR] + [(t + .1, 0, x, 0) for t, d_, i, x, v in F.noter if i == TR])
    for t, paa, x, v in ev:
        q = min(F.N, max(p, int(t * SR)))
        if q > p: ut[p:q] = np.frombuffer(bytes(s.generate(q - p)), np.float32).reshape(-1, 2)
        p = q; s.noteon(0, x, v) if paa else s.noteoff(0, x)
    if p < F.N: ut[p:] = np.frombuffer(bytes(s.generate(F.N - p)), np.float32).reshape(-1, 2)
    return ut * NIV[TR]
def orkester(sf2):
    with ThreadPoolExecutor(4) as ex: sp = dict(zip(PROG, ex.map(lambda i: spill(i, sf2), PROG)))
    myk = filt(sum(sp[k] for k in (CEL, BAS, SLO, FI, KOR, HORN, TREM, FELE, BL, FLO)), 28, 7000, 1); pi = filt(sum(sp[k] for k in (PI, HARPE, PIZZ, KLOKKE, RH, VIB, GIT, CLAV)), 50, 6800, 1); bunn = filt(sp[EB], 30, 2600, 1) + filt(sp[TR], 30, 9000, 1)
    return myk * .6 + pi * .8 + bunn * .85 + romklang(myk, 2.6) * .35 + romklang(pi, 2.2, 4200) * .3 + romklang(filt(sp[TR], 300), 1.0) * .1
# grep: elpiano, bass
AK = {'e': ('G3 B3 D4 F#4', 'E2'), 'a': ('G3 C4 E4 A4', 'A2'), 'G': ('G3 B3 D4 A4', 'G2'), 'C': ('G3 B3 C4 E4', 'C3'), 'D': ('F#3 A3 C4 E4', 'D3'), 'b': ('F#3 A3 B3 D4', 'B2'), 'H': ('F#3 A3 D#4 F#4', 'B2')}
FEM = 'E4 G4 A4 B4 D5'.split()
RIFF = 'E4:.5 G4:.5 A4:.5 -:.25 B4:.25 -:.5 D5:.5 B4:1 A4:.5 G4:.5 A4:.5 E4:1.5 -:1'; RIFF2 = 'B4:.5 D5:.5 E5:1 D5:.5 B4:.5 A4:1 G4:.5 A4:.5 B4:2 -:1'; SVAR = 'G4:.5 B4:.5 D5:1 C5:.5 B4:.5 A4:1 B4:.5 G4:1.5 -:2'
def groove(t, til, aks, k=1., tr=1, clav=1, pad=0):
    """Åtte sekstendeler er to slag. k: styrke, tr: trommer 0, 1 (lett) eller 2 (full)"""
    aks = aks.split(); q = 0
    while t < til - .08:
        ak, bs = AK[aks[(q // 16) % len(aks)]]; x = T(ak); b = T(bs)[0]; h = q % 16; s = B / 4; v = lambda z: z * (.72 + .28 * k)
        if h in (0, 6, 10): n(t, s * (5 if h == 0 else 3), RH, x, v(40 - 5 * (h > 0)))
        if h in (0, 3, 8, 11, 14): n(t, s * (2.4 if h in (0, 8) else 1.2), EB, [b + {0: 0, 3: 12, 8: 0, 11: 7, 14: 10}[h]], v(62 if h in (0, 8) else 50))
        if clav and h in (2, 5, 7, 10, 13, 15): n(t, s * .55, CLAV, x[1:3] if h % 2 else [x[0] + 12, x[2]], v(36 + 5 * (h in (2, 10))))
        if tr:
            if h % 2 == 0: n(t, .1, TR, [42 if h != 14 else 46], v(30 + 8 * (h % 4 == 0)))
            if h in (4, 12): n(t, .1, TR, [38 if tr > 1 else 37], v(46))
            if h in (0, 10) or (tr > 1 and h == 7): n(t, .1, TR, [36], v(54))
        if pad and h == 0: n(t, B * 4.1, SLO, x[:3], pad)
        t += s; q += 1
def pad(t, d_, tn, v=26, ins=SLO): n(t, d_, ins, tn, v)
def feie(t, ned=0, v=46):
    """De fem stripene"""
    for i, x in enumerate(FEM[::-1] if ned else FEM): n(t + i * .085, .7, RH, x, v); n(t + i * .085, .5, VIB, T(x)[0:1], v - 8)
    x = F.slag(1.1, 300, 4200, .1); F.legg(t, x * np.sin(np.pi * np.linspace(0, 1, len(x))) ** 2, .03)
def svisj(t, d_=.6, g=.02, lo=300, hi=3400, p=0): x = F.slag(d_, lo, hi, .1); F.legg(t, x * np.sin(np.pi * np.linspace(0, 1, len(x))) ** 2, g, p)
def plopp(t, h=460, g=.026, p=0): q = np.arange(int(.13 * SR)) / SR; F.legg(t, np.sin(2 * np.pi * np.cumsum(h * (1 + 5 * q)) / SR) * np.exp(-q * 24), g, p)
def drypp(t, h=900, g=.022, p=0): q = np.arange(int(.18 * SR)) / SR; F.legg(t, np.sin(2 * np.pi * np.cumsum(h * (1.6 - 3 * q)) / SR) * np.exp(-q * 20), g, p)
def bank(t, g=1.): F.legg(t, F.slag(.14, 160, 2200, 30), .055 * g); F.dunk(t, .10 * g, 110, 55, .6)
def papir(t, g=.022, p=0): F.legg(t, F.slag(.22, 1800, 9000, 16), g, p)
def mynter(a, b, k, g=.012):
    for t in np.sort(r.uniform(a, b, k)): f = r.uniform(2300, 4200); q = np.arange(int(.35 * SR)) / SR; F.legg(t, (np.sin(2 * np.pi * f * q) + .6 * np.sin(2 * np.pi * f * 1.52 * q)) * np.exp(-q * 14), g * r.uniform(.5, 1), r.uniform(-.6, .6))
def stot(t, ak='e', v=56): x = T(AK[ak][0]); n(t, .35, BL, x, v); n(t, .5, EB, AK[ak][1], v + 6); n(t, .1, TR, [36, 49 if v > 58 else 38], v)
def nei(t, v=48): n(t, .22, BL, 'E4 A#4', v); n(t + .24, .5, BL, 'D#4 A4', v)
def bor(a, b, g=.012, f=46): q = np.arange(int((b - a) * SR)) / SR; k = np.minimum(1, np.minimum(q, b - a - q) * 3); x = np.sign(np.sin(2 * np.pi * f * q)) * .4 + np.sin(2 * np.pi * f * 2.01 * q) + .5 * np.sin(2 * np.pi * f * 5.03 * q) * (1 + np.sin(2 * np.pi * 9 * q)); F.legg(a, filt(x, 40, 900) * k, g); y = filt(r.standard_normal(len(q)), 300, 1800); F.legg(a, y / y.std() * k * (.7 + .3 * np.sin(2 * np.pi * 9 * q)), g * .7)
v = lambda *p: [(0, 0), *p, (SL, 0)]
# havet
F.sus(120, 800, .013, (0, .8), (S(1), .7), (S(2) - 1, .5), (S(2), .15), (E(3), .1), (S(8) - 1.4, 0), (S(8), .5), (O(8, 'været'), 1.6), (S(9), .6), (S(10), .6), (S(10) + 2.4, 0), (S(18) - 1.8, 0), (S(18), 1.2), (S(19), 1.5), (O(19, 'veltet'), 1.6), (S(20) - 2, .8), (S(20), 0), (S(28) - .8, 0), (S(28), .5), (SL - 1, .5), (SL, 0), bob=.35)
F.sus(500, 2600, .005, (0, .2), (S(2), 0), (O(8, 'været') - .8, 0), (O(8, 'været'), 1.8), (S(9), 0), (S(18) - 1.5, 0), (S(18), .9), (S(19) + 3, 1.2), (S(20) - 1.5, .4), (S(20), 0), (SL, 0), bob=.5)
# 0-1 riggen
F.maake(.6, -.4); F.maake(7.2, .5); n(0.2, 5, RH, AK['e'][0], 36); mel(.8, B, FLO, 'B4:1 D5:.5 E5:1.5 D5:.5 B4:1.5', 44); groove(4.4, S(1) - .2, 'e a', .5, 1, 0); plopp(O(0, 'rigg') - .3, 300); svisj(O(0, 'leie') - 1.7, .5); bank(O(0, 'leie') - 1.2, .9); nei(O(0, 'ingen') - .05, 40); F.floyte(O(0, 'leie') + .1, .012)
groove(S(1) - .1, O(1, 'hvordan') - .15, 'e G', 1, 2); mel(O(1, 'gjøre') - .1, B, BL, RIFF, 46); mynter(O(1, 'gjøre'), O(1, 'hvordan'), 26); svisj(O(1, 'hvordan') - .1, .5); stot(O(1, 'hvordan') + .35, 'H', 48)
# 2-3 kysten
feie(S(2) - 1.4, 1); [F.legg(S(2) + .1 + i * .11, F.slag(.03, 1500, 7000, 80), .02) for i in range(14)]; pad(S(2) - .2, 9, 'G3 B3 D4', 26); mel(S(2) + .2, B * 1.1, FLO, 'D5:1 B4:.5 G4:.5 A4:1 B4:1 G4:2', 44); f = O(2, 'fisk'); groove(f - .2, O(2, 'nei') - .2, 'G C a D', .55, 1, 0)
[plopp(O(2, 'fisk') + i * .2, 420 + 60 * i) for i in range(3)]; [F.legg(O(2, 'skog') - .1 + i * .05, F.slag(.08, 700, 4000, 40), .014) for i in range(12)]; F.floyte(O(2, 'skip') - .1, .013); svisj(O(2, 'vannkraft') - .2, 1.6, .02, 800, 6000, .4); drypp(O(2, 'finnes') + .2, 700, .03); drypp(O(2, 'finnes') + .5, 900, .024); nei(O(2, 'nei') - .05, 44); [papir(O(2, 'nei') + i * .17, .03) for i in range(2)]
[F.legg(S(3) + i * .066, F.slag(.035, 1200, 6500, 90), .028, (-1) ** i * .2) for i in range(30)]; groove(S(3), S(4) - .7, 'a b', .5, 0, 0); bank(O(3, 'brev') - .15, .8); svisj(O(3, 'brev') + .7, 1, .026)
# 4-7 kartet
feie(S(4) - .7); groove(S(4), S(5) - .1, 'e a', .7, 1); F.legg(O(4, 'nederland') - .1, F.slag(.7, 200, 3000, 6), .05); mel(O(4, 'kanskje') - .1, B, FLO, 'E4:.5 G4:.5 A4:1 A#4:1 A4:.5 G4:.5 E4:1', 42); [plopp(O(4, 'kanskje') + .4 + i * .45, 380 + 90 * i) for i in range(3)]
groove(S(5), O(5, 'norge') - .1, 'G C', .8, 1); svisj(O(5, 'brev') - .3, 1.1, .026); bank(O(5, 'phillips') - .3, .7); mel(O(5, 'amerikanske') - .1, B, GIT, 'G3:.5 B3:.5 D4:.5 E4:.5 G4:1', 54); mynter(O(5, 'betale') - .1, O(5, 'lete') + .6, 9); groove(O(5, 'norge'), S(6) - .1, 'a H', .7, 1); n(O(5, 'hele') - .3, 2.0, TREM, 'B3 D#4 A4', 36); svisj(O(5, 'hele') - .3, 1.6, .03, 150, 1800)
bank(O(6, 'nei') + .05, 2); stot(O(6, 'nei') + .05, 'e', 62); svisj(O(6, 'nei') + .3, .9, .022); groove(O(6, '1963') - .1, S(7) - .1, 'G D C G', .9, 2); mel(O(6, 'slår') - .1, B, BL, SVAR, 44); [plopp(O(6, 'norsk') + i * .08, 500 + 70 * i, .02) for i in range(4)]; plopp(O(6, 'spørre') - .1, 420)
papir(S(7) + .1, .035); bank(S(7) + .2, .6); F.legg(O(7, 'plass') - .2, F.slag(.3, 1500, 6000, 9), .03); groove(S(7), O(7, 'nå') - .1, 'G', .7, 1); [n(O(7, 'nå') + .3 + i * .28, .4, RH, x, 40) for i, x in enumerate('B4 A#4 A4'.split())]; plopp(O(7, 'olje') - .05, 260, .03)
# 8-10 hullene
feie(S(8) - 1.6, 1); groove(S(8) - .1, O(8, 'været') - .4, 'e e', .7, 1); hull = [S(8) - .6, O(8, 'hullet') + .7, O(8, 'andre') + 1.2, O(8, 'hardt') + 1.3]
for i, t in enumerate(hull): bor(t, t + 1.05, .014, 44 + 3 * i); n(t + 1.05, .5, BL, ['E3 A#3', 'D#3 A3', 'D3 G#3', 'C#3 G3'][i], 46); bank(t + 1.05, .7)
groove(O(8, 'været') - .3, S(9) - .2, 'a H', .7, 1, 0); F.dunk(O(8, 'hardt'), .16, 70, 30, 2.4); F.legg(O(8, 'hardt'), F.slag(1.4, 80, 900, 3), .04); mynter(O(8, 'koster') - .2, E(8), 26)
[bank(O(9, 'over') - .3 + i * .036, .32) for i in range(28)]; [n(O(9, 'over') - .3 + i * .07, .1, PIZZ, [64 - i], 46) for i in range(14)]; pad(O(9, 'pause') - .2, 3, 'A3 C4 E4', 26); groove(O(9, 'prøver') - .1, O(9, 'ingen') - .2, 'a D', .6, 1, 0); bank(O(9, 'leie') + .2, .9); nei(O(9, 'ingen'), 44); nei(O(9, 'ingen') + .5, 48)
# dykket: bare bass og bor som går dypere, så treffer det
z = O(11, 'treffer') + .1; n(S(10), .4, RH, 'E4 B4', 36); bor(S(10) + .3, z - .05, .02, 40); t, i = S(10) + .6, 0
while t < z - .2: n(t, B * .4, EB, [40 + [0, 0, 12, 10, 0, 7, 0, 3][i % 8]], 50 + min(16, i)); n(t, .1, TR, [42], 26 + min(22, i)); i % 2 == 0 and n(t, .1, TR, [36], 40 + min(18, i)); i % 4 == 0 and n(t, B * 2.1, SLO, [52 + i // 4, 59 + i // 4], 20 + min(18, i)); t += B / 2; i += 1
[bank(S(10) + 1.6 + i * 1.75, .5) for i in range(3)]
bank(z, 3); F.dunk(z, .2, 90, 34, 2); stot(z, 'e', 70); F.legg(z, F.slag(2.2, 200, 3000, 1.6), .05); groove(z + .1, S(13) - .6, 'e G C D', 1.15, 2, 1, 26); mel(z + .1, B, BL, RIFF + ' ' + RIFF2, 62); mel(z + .1, B, FELE, RIFF + ' ' + RIFF2, 40, 12); [drypp(z + .3 + i * .21, r.uniform(500, 1100), .02, r.uniform(-.5, .5)) for i in range(12)]; stot(O(12, 'ekofisk') - .1, 'G', 66); bank(O(12, 'største') - .1, 1.4)
# 13 gaven
feie(S(13) - .65); [n(S(13) + i * B / 2, .3, KLOKKE, x, 34) for i, x in enumerate('G5 B5 D6 B5 G5 B5'.split())]; pad(S(13), 3, 'G3 B3 D4', 26); g = O(13, 'beskjeden'); svisj(g - .5, .5); bank(g, 1.5); j = O(13, 'julegave') - .1; stot(j, 'G', 66); papir(j, .05); groove(j + .1, S(14) - 1.2, 'G C D G', 1.1, 2, 1, 24); mel(j + .1, B, BL, SVAR + ' ', 60); mel(j + .1, B, KLOKKE, SVAR, 38, 12); mynter(j + .2, S(14) - 1, 34)
# 14-15 hvem skal få pengene
feie(S(14) - 1.4, 1); groove(S(14) - .1, O(14, 'hvem') - .2, 'e a', .8, 1); [(bank(O(14, w) - .1, .7), n(O(14, w) - .1, .4, VIB, x, 46)) for w, x in (('bensin', 'E5'), ('varme', 'G5'), ('plast', 'B5'))]; mynter(O(14, 'verden'), O(14, 'hvem') + .5, 34); n(O(14, 'hvem') - .2, 2, TREM, 'B3 D#4 A4', 34); [svisj(O(14, 'hvem') - .3 + i * .08, .4, .02, 300, 3000, [-.7, .7, -.3, .3][i]) for i in range(4)]
groove(S(15), O(15, 'slik') - .8, 'a e', .7, 1, 0); mel(S(15) + .2, B, GIT, 'A3:.5 C4:.5 E4:1 D4:.5 C4:.5 A3:1', 50); mynter(O(15, 'hentet'), O(15, 'hentet') + 1.1, 16); bank(O(15, 'hentet') + 1.1, .7); F.floyte(O(15, 'hjem') - .3, .015); feie(O(15, 'slik') - .8); sl = O(15, 'slik') + .12; bank(sl, 2.2); stot(sl, 'e', 64)
# 16 budene
pad(S(16), 4, 'G3 D4 G4', 28); mel(S(16), B, HORN, 'G3:1 D4:1 G4:1.5', 46); ti = O(16, 'ti') + .15; [(bank(ti + q, 2), F.dunk(ti + q, .16, 80, 32, 1.6)) for q in (0, .16)]; [F.legg(ti + .5 + i * .16, F.slag(.05, 1500, 6000, 60), .024, (-1) ** i * .4) for i in range(15)]; groove(ti + .5, O(16, 'første') - .2, 'G D', .7, 1); n(O(16, 'første') - .1, 1.6, KOR, 'G4 B4 D5', 34); b = O(16, 'norge', 1) - .2; stot(b, 'G', 66); bank(b, 1.4); groove(b + .1, S(17) - .7, 'G C D', 1, 2); mel(b, B, BL, SVAR, 54)
# 17 Statoil
feie(S(17) - .7, 1); groove(S(17), S(18) - 2.2, 'G D e C G D e C', .9, 2); mel(S(17) + .3, B, FLO, SVAR, 46); svisj(O(17, 'starter') - .3, .7); bank(O(17, 'starter') + .4, 1); bank(O(17, 'statoil') - .1, .9); svisj(O(17, 'equinor') - .35, .6, .03); stot(O(17, 'equinor') + .2, 'C', 52); mynter(O(17, 'stor') - .3, E(17) + .3, 40, .014); mel(O(17, 'stor') - .2, B, BL, 'G4:.5 B4:.5 D5:1 E5:.5 D5:.5 G5:1.5', 48)
# 18-20 ulykken: ingen trommer, ingen bass
pad(S(18) - 1.6, 7, 'E2 B2', 30, BAS); pad(S(18) - 1.2, 6.4, 'E3 G3', 24, CEL); mel(S(18) + .5, B * 2.2, RH, 'B3:1 G3:1 F#3:1 E3:2', 32); pad(O(18, 'plattformen') - .4, 5, 'C3 G3 E4', 24); F.maake(O(18, 'høye') + .4, .5, .004)
k = O(19, 'knekker') - .05; F.dunk(k, .2, 58, 24, 3); F.legg(k, F.slag(1.2, 60, 900, 4), .07); F.stonn(k + .2, 62, 3.4, .03, -.2); F.stonn(k + 2.2, 48, 3.8, .026, .2); n(k, 5, TREM, 'E3 F3', 26); pad(O(19, 'etter'), 4, 'A2 E3', 26, CEL); F.legg(O(19, 'veltet') - .5, F.slag(2.6, 80, 700, 1.3), .035)
[n(O(19, '123') + .9 + i * 1.15, 2.6, RH, x, 26) for i, x in enumerate('B4 G4 F#4 E4'.split())]; n(E(19) + .2, 4.4, KOR, 'E4 B4', 20)
pad(S(20) - .4, 4.4, 'E3 B3 D4', 24); F.stonn(O(20, 'sprekk') - .2, 90, .8, .02); F.stonn(O(20, 'vokst') - .3, 70, 1.5, .024); pad(O(20, 'etter') - .2, 5.4, 'C3 G3 E4', 26); mel(O(20, 'etter'), B * 1.6, RH, 'G3:1 C4:1 E4:1 D4:1.5', 36); F.floyte(O(20, 'reglene') - .2, .011, .4); [bank(O(20, 'strengere') - 1.0 + i * .45, .5) for i in range(3)]
# 21-22 for mye penger
feie(S(21) - 1.7); groove(S(21) - .1, O(21, 'flere') - .3, 'G C', 1.1, 2); mel(S(21), B, BL, SVAR, 56); mynter(S(21) - .5, O(21, 'flere') + .3, 46, .014); groove(O(21, 'flere') - .2, O(21, 'fattigere') - .4, 'a b', .7, 1, 0); fa = O(21, 'fattigere') - .4; mynter(fa, fa + .9, 40, .016); [n(fa + i * .09, .3, RH, [71 - i], 42) for i in range(9)]; F.legg(fa + .3, F.slag(.7, 120, 1500, 6), .045)
svisj(S(22) - .5, .7, .024); groove(S(22), O(22, 'bedrifter') - .2, 'e a', .85, 1); [(papir(O(22, 'stiger') - .2 + i * .34, .034), n(O(22, 'stiger') - .2 + i * .34, .3, VIB, x, 46)) for i, x in enumerate('E5 F#5 G5 A5 B5'.split())]; bank(O(22, 'bedrifter') + .1, 1.4); nei(O(22, 'bedrifter') + .1, 46); u = O(22, 'og', 1); svisj(u - .1, .5); plopp(u + .2, 240, .03); drypp(O(22, 'brukt') + .4, 800, .04); drypp(O(22, 'brukt') + .55, 620, .02); bank(O(22, 'brukt') + .6, .7)
# 23-25 grisen
def noff(t, g=.02, h=1., p=0): q = np.arange(int(.2 * SR)) / SR; x = np.sign(np.sin(2 * np.pi * np.cumsum(150 * h * (1 + .5 * np.sin(np.pi * q / .2))) / SR)); F.legg(t, filt(x * (1 + np.sign(np.sin(2 * np.pi * 38 * q))) * np.sin(np.pi * q / .2), 250, 2200), g, p)
feie(S(23) - .6); sp = O(23, 'sparegris'); groove(S(23), sp - .3, 'e a', .6, 1, 0); bank(sp, 2.6); F.dunk(sp, .2, 80, 32, 1.6); noff(sp + .25); noff(sp + .5, .016); groove(sp + .1, S(24) - .1, 'G C a D', 1, 2); mel(sp + .2, B, BL, SVAR, 50); mynter(sp + .2, O(23, 'kjøper') + .6, 30); [(plopp(O(23, 'kjøper') - .3 + i * .16, 380 + 60 * i, .024), papir(O(23, 'biter') - .1 + i * .22, .03), plopp(O(23, 'biter') + .7 + i * .22, 700, .02)) for i in range(4)]
groove(S(24), O(24, 'staten') - .1, 'e b', .7, 1); bank(O(24, 'regel') - .1, .8); groove(O(24, 'staten'), S(25) - .5, 'G C G D', .9, 1); mel(O(24, 'staten'), B * .5, PIZZ, 'G4:1 B4:1 D5:1 B4:1 G4:1 B4:1 E5:1 D5:1', 48); [noff(O(24, 'tjener') - .5 + i * .22, .014, 2.4, .4) for i in range(3)]; [noff(O(24, 'resten') - .4 + i * .3, .01, 2.6, .5) for i in range(5)]; bank(O(24, 'resten') - .1, .8)
svisj(S(25) - .6, .7); groove(S(25), O(25, 'nei') - .3, 'G D e C', 1, 2); mel(O(25, 'over') - .1, B, BL, SVAR, 52); mynter(O(25, 'millioner') - 1, O(25, 'millioner') + .9, 40, .014); [bank(O(25, 'nei') - 1.4 + i * .628, .8) for i in range(3)]; ne = O(25, 'nei'); noff(ne - .1, .026); nei(ne, 52); [n(ne + 1 + i * .3, .4, RH, x, 42) for i, x in enumerate('G4 F#4 F4 E4'.split())]; groove(E(25) + .2, S(26) - 1.4, 'G', .8, 1)
# 26 velferden
feie(S(26) - 1.6, 1); groove(S(26) - .1, S(27) - .9, 'G C D', 1, 2, 1, 26); mel(S(26), B, FLO, SVAR, 50); mel(S(26), B, FELE, SVAR, 36); [bank(O(26, w) - .1, .8) for w in ('skolen', 'sykehusene', 'veiene')]; svisj(O(26, 'veiene'), 1.4, .024, 150, 1200)
# 27 kloden
feie(S(27) - .9); pad(S(27), 7, 'E3 B3 D4', 28); groove(S(27), O(27, 'norge') - .3, 'e a', .6, 1, 0); F.sus(100, 900, .012, *v((O(27, 'varmere') - .4, 0), (O(27, 'brenner'), 1), (O(27, 'norge'), .3), (E(27), 0)), bob=4); n(O(27, 'varmere') - .2, 3, TREM, 'E4 G4', 28); svisj(O(27, 'norge') - .3, .7); mynter(O(27, 'penger') - .3, O(27, 'penger') + .8, 14); F.stonn(O(27, 'verden') - .2, 120, 1.0, .018); mel(O(27, 'norge'), B * 1.4, RH, 'E4:1 G4:1 B4:1 A#4:1.5 A4:1', 40)
# 28-29 slutten
feie(S(28) - 1.0, 1); F.maake(S(28) + 1.2, -.5); groove(S(28) - .1, O(28, 'men') - .1, 'e a', .7, 1); plopp(O(28, 'flaks') - .1, 520, .03); drypp(O(28, 'flaks'), 700, .024); groove(O(28, 'men'), S(29) - .2, 'G C D', .9, 2); bank(O(28, 'reglene') - .1, 1); stot(O(28, 'først') - .1, 'G', 58); mel(O(28, 'men'), B, BL, SVAR, 44)
svisj(S(29) - .3, .8); groove(S(29), O(29, 'hva') - .1, 'e a', .6, 1, 0); [drypp(O(29, 'én') + i * .3, 900 - 90 * i, .022) for i in range(5)]; groove(O(29, 'hva'), SL - 2.2, 'G C D G', .85, 1, 1, 24); bank(O(29, 'hva'), .8); mel(O(29, 'hva') + .1, B, FLO, 'G4:.5 B4:.5 D5:1 E5:.5 D5:.5 B4:1 D5:.5 G5:2', 46); feie(SL - 2.6, 0, 48); n(SL - 2.1, 2, RH, 'G3 B3 D4 A4', 42); n(SL - 2.1, 2, SLO, 'G3 D4 B4', 30); n(SL - 2.1, 1.8, EB, 'G2', 56)
if __name__ == '__main__':
    mus = orkester(sys.argv[2]); st_, env = F.stemme(sys.argv[1], R); u = np.interp(F.t, [0, .3, SL - .7, SL], [0, 1, 1, 0])[:, None]; F.fx *= u * float(os.environ.get('FXK', 1.2))
    F.miks(mus * u, st_, env, sys.argv[3], [('riggen', 0, S(2)), ('kysten', S(2), S(4)), ('kartet', S(4), S(8)), ('hullene', S(8), S(10)), ('dykket', S(10), S(13)), ('gaven', S(13), S(14)), ('pengene', S(14), S(16)), ('budene', S(16), S(18)), ('ulykken', S(18), S(21)), ('for mye', S(21), S(23)), ('grisen', S(23), S(26)), ('slutt', S(26), SL)])
