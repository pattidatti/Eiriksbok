"""Musikk og effekter til Rock-plakaten. python filmer/rock-plakat/lyd.py <stemme.mp3> <orkester.sf2> <ut.wav>
To spor med samme takt (160) og samme akkorder: RB er rhythm and blues-kanalen, CO er countrykanalen. Når de slås på samtidig, blir de til RR."""
import json, sys; from pathlib import Path
H = Path(__file__).resolve().parent; sys.path.insert(0, str(H.parent.parent / 'motor')); from lyd import *
TL = json.load(open(H / 'data/tidslinje.json')); R = TL['replikker']; SL = TL['slutt']; G0, S, BAR = 10.6, .375, 1.5
INS = dict(piano=(3, .75, -.15), flygel=(0, .8, -.1), kbass=(32, 1.15, .05), kgit=(25, .62, .3), fele=(110, .62, -.25), steel=(26, .5, .35), sax=(66, .55, .25), saks=(65, .45, -.3), trp=(56, .42, .35), pos=(57, .42, -.4), egit=(27, .62, -.3), vreng=(29, .34, -.25), jazz=(26, .6, -.2), ah=(52, .42, .1), vib=(11, .5, .2), tr=(None, 1.0, 0))
class Band(Film):
    """Ett spor med instrumenter, eget rom og egne trommer."""
    def spor(self, sf2, rom=.9, vat=.22):
        def en(navn):
            pr, niv, pan = INS[navn]; ev = [(max(0, t + (0 if navn == 'tr' else r)), 1, x, int(min(127, v))) if on else (t + r, 0, x, 0) for (t, d, i, x, v), r in zip(self.noter, rr) if i == navn for on, t in ((1, t), (0, t + d))]
            if not ev: return np.zeros((self.N, 2))
            s = tsf.Synth(samplerate=SR, gain=0); k = 9 if pr is None else 0; sid = s.sfload(str(sf2)); s.program_select(k, sid, 128 if pr is None else 0, pr or 0); ut = np.zeros((self.N, 2)); p = 0
            for t, on, x, v in sorted(ev):
                q = min(self.N, max(p, int(t * SR)))
                if q > p: ut[p:q] = np.frombuffer(bytes(s.generate(q - p)), np.float32).reshape(-1, 2)
                p = q; s.noteon(k, x, v) if on else s.noteoff(k, x)
            if p < self.N: ut[p:] = np.frombuffer(bytes(s.generate(self.N - p)), np.float32).reshape(-1, 2)
            a = (pan + 1) / 2; return ut * niv * np.array([np.sqrt(1 - a), np.sqrt(a)]) * 1.4
        rr = self.r.uniform(-.007, .007, len(self.noter)); br = sorted({n[2] for n in self.noter})
        with ThreadPoolExecutor(4) as ex: x = sum(ex.map(en, br))
        x = filt(x, 38, 9500, 1); return x + romklang(x, rom, 5200, 220, .012, 3) * vat
rb, co, rr, el = (Band(SL, f) for f in (3, 5, 7, 9))
sw = lambda t, b: t + (int(b) + (2 / 3 if b % 1 else 0)) * S   # svingte åttendedeler
KICK, SNARE, RIM, HH, OHH, CRASH, RIDE, TOM1, TOM2, KLAPP, SIDE = 36, 38, 37, 42, 46, 49, 51, 48, 43, 39, 37
GRUNN = {'G': 'G2', 'C': 'C3', 'D': 'D3', 'E': 'E2'}; AK = {'G': ('B3 D4 F4', 'G3 B3 D4'), 'C': ('Bb3 C4 E4', 'G3 C4 E4'), 'D': ('A3 C4 F#4', 'A3 D4 F#4'), 'E': ('G3 B3 E4', 'G3 B3 E4')}
def tromme(F, t, v=1., crash=0, fill=0, hh=RIDE):
    for b in (0, 2): F.n(sw(t, b), .1, 'tr', [KICK], 104 * v)
    F.n(sw(t, 2.5), .1, 'tr', [KICK], 70 * v)
    for b in (1, 3): F.n(sw(t, b), .1, 'tr', [SNARE], 108 * v)
    for b in range(4): F.n(sw(t, b), .1, 'tr', [hh], 74 * v); b % 2 and F.n(sw(t, b + .5), .1, 'tr', [hh], 56 * v)
    if crash: F.n(t, .1, 'tr', [CRASH], 92 * v)
    if fill: [F.n(t + 2 * S + j * S / 3, .1, 'tr', [SNARE if j < 3 else TOM1 if j < 5 else TOM2], (70 + 6 * j) * v) for j in range(6)]
def boogie(F, t, ak, v=1., ins='piano', bass=1):
    g = T(GRUNN[ak])[0]; [F.n(sw(t, j / 2), S * .5, ins, [g + x], (70 if j % 2 else 86) * v) for j, x in enumerate((0, 4, 7, 9, 10, 9, 7, 4))]
    if bass: [F.n(t + j * S, S * .85, 'kbass', [g - 12 + x if g - 12 + x > 27 else g + x], 98 * v) for j, x in enumerate((0, 4, 7, 9))]
def komp(F, t, ak, v=1., ins='piano', slag=(.5, 1.5, 2.5, 3), opp=12):
    for b in slag: F.n(sw(t, b), S * .4, ins, [x + opp for x in T(AK[ak][0])], 78 * v)
def rull(F, t, ak, v=1.):  # høyrehånda ruller fram og tilbake
    a = [x + 12 for x in T(AK[ak][1])]; a = a + [a[0] + 12]
    for j in range(12): F.n(t + j * S / 3, S * .4, 'piano', [a[(0, 1, 2, 3, 2, 1)[j % 6]]], (64 + 10 * (j % 3 == 0)) * v)
def riff(F, t, ins, ak, v=70, opp=0):  # RB-riffet
    q = {'G': 0, 'C': 5, 'D': 7}[ak]; [F.n(sw(t, b), S * d, ins, [T(x)[0] + q + opp], v) for b, d, x in ((.5, .4, 'D4'), (1, .9, 'F4'), (2, .4, 'G4'), (2.5, .5, 'F4'), (3, .8, 'D4'))]
def tokt(F, t, ak, v=1., klapp=0):  # country: bass på 1 og 3, gitar på 2 og 4
    g = T(GRUNN[ak])[0]; F.n(t, S * 1.6, 'kbass', [g], 92 * v); F.n(t + 2 * S, S * 1.6, 'kbass', [g - 5], 84 * v); F.n(t, S, 'kgit', [g + 12], 76 * v); F.n(t + 2 * S, S, 'kgit', [g + 7], 70 * v)
    for b in (1, 3): [F.n(t + b * S + j * .012, S * .9, 'kgit', [x], (66 - 3 * j) * v) for j, x in enumerate(T(AK[ak][1]) + [T(AK[ak][1])[0] + 12])]; klapp and F.n(t + b * S, .1, 'tr', [SIDE], 54 * v)
MEL = {0: 'D4:1 G4:1 A4:1 B4:3 A4:.5 G4:1.5', 1: 'E4:1 G4:1 E5:3 D5:1 B4:2', 2: 'B4:1 D5:1 B4:1 A4:2 G4:1 E4:2', 3: 'D4:1 E4:1 F#4:2 A4:2 G4:2'}   # egen melodi, to takter per linje
# ---- RB: kanal én
def rbtakt(t, ak, v=1., **k): tromme(rb, t, v, **k); boogie(rb, t, ak, v); rull(rb, t, ak, .82 * v)
for i, ak in enumerate('GGCG'): rbtakt(G0 + i * BAR, ak, crash=i == 0, fill=i == 3); i < 3 and i % 2 and riff(rb, G0 + i * BAR, 'sax', ak, 66)
A = 'GCGDG CD'.replace(' ', '')   # felles akkorder fra 22,6
for i, ak in enumerate('GCGGCGDGCD'): t = 22.6 + i * BAR; rbtakt(t, ak, 1 if i < 7 else .9, crash=i in (0, 7), fill=i == 9); 2 < i < 9 and riff(rb, t, 'sax', ak, 74)
# ---- CO: kanal to
for i, ak in enumerate('GGCD'): tokt(co, 16.6 + i * BAR, ak)
co.mel(16.6, S, 'steel', MEL[0], 56); co.mel(19.6, S, 'fele', 'B4:1 D5:1 E5:3 D5:1 B4:1 A4:3 B4:1 A4:1 G4:2 A4:2', 78, 0, 1.05); co.mel(19.6, S, 'fele', 'G4:2 G4:4 G4:2 F#4:4 E4:2 F#4:2', 58, 0, 1.05)
for i, ak in enumerate('GCGGCGDGCD'): tokt(co, 22.6 + i * BAR, ak, klapp=i > 6)
co.mel(22.6, S, 'fele', 'B4:2 D5:2 E5:3 G5:1 D5:4', 80, 0, 1.05); co.mel(28.6, S, 'fele', 'B4:1 A4:1 G4:2 F#4:2 A4:2', 74, 0, 1.05); co.mel(30.1, S, 'fele', 'D5:1.5 E5:.5 F#5:2 D5:1.5 B4:.5 G4:2', 82, 0, 1.05); co.mel(30.1, S, 'steel', 'A4:2 A4:2 G4:2 D4:2', 54)
co.mel(33.1, S, 'fele', 'B4:1 D5:1 G5:2 E5:1 G5:1 C5:2 A4:1 D5:1 F#5:1 A5:1', 84, 0, 1.05)
# ---- RR: tittelen
for t0 in (37.6, 38.35, 39.1): rr.n(t0, .7, 'pos', 'D3 A3', 60 + 14 * (t0 - 37.6)); rr.n(t0, .7, 'saks', 'C4 F#4', 58 + 14 * (t0 - 37.6))
for j in range(18): rr.n(37.6 + j * S / 3 * 1, .1, 'tr', [SNARE], 24 + 3.4 * j)
def stot(t, ak, d=.3, v=104):
    g = T(GRUNN[ak])[0]; rr.n(t, d, 'kbass', [g - 12], v); rr.n(t, d, 'piano', [g - 12, g] + [x + 12 for x in T(AK[ak][0])], v); rr.n(t, d, 'trp', [x + 12 for x in T(AK[ak][0])], v * .8); rr.n(t, d, 'pos', T(AK[ak][0]), v * .8); rr.n(t, d, 'vreng', [g, g + 7, g + 12], v * .9); rr.n(t, .1, 'tr', [KICK, CRASH], v); rr.n(t, .1, 'tr', [SNARE], v)
stot(39.85, 'G'); stot(40.225, 'C', .25, 92); stot(40.6, 'G', .9, 112); [rr.n(41.35 + j * S / 3, .1, 'tr', [SNARE if j < 3 else TOM1], 70 + 8 * j) for j in range(6)]
def egitar(F, t, ak, v=84, ins='egit'):  # driv på to strenger, egen variant
    g = T(GRUNN[ak])[0]; [F.n(sw(t, b / 2), S * .45, ins, [g, g + (7, 7, 9, 9, 10, 9, 7, 9)[b]], v - 12 * (b % 2)) for b in range(8)]
def rrtakt(t, ak, v=1., mel=None, **k): tromme(rr, t, v, **k); boogie(rr, t, ak, .8 * v); egitar(rr, t, ak, 82 * v)
for i, ak in enumerate('GCG'): t = 42.1 + i * BAR; rrtakt(t, ak, crash=i == 0, fill=i == 2); komp(rr, t, ak, .9); riff(rr, t, 'sax', ak, 84); 
rr.mel(42.1, S, 'fele', 'B4:1 D5:1 G5:2 E5:1 G5:1 C5:2 D5:1 B4:1 A4:1 G4:1', 86, 0, 1.0)
for i, ak in enumerate('GGCGD'):   # plakatveggen, roligere
    t = 46.6 + i * BAR; tromme(rr, t, .66, hh=HH); boogie(rr, t, ak, .62, 'jazz')
    if i in (0, 1): rr.mel(t, S, 'vib', ('D5:1 G5:1 A5:1 B5:1', 'D5:.5 E5:.5 D5:1 -:2')[i], 62)
    if i in (2,): [rr.n(t + b * S, .28, 'pos', x, 74) for b, x in ((0, 'C3 F#3'), (1, 'B2 F3'), (2, 'Bb2 E3'))]
    if i in (3, 4): rr.mel(t, S, 'fele', ('B4:1 D5:1 G5:2', 'F#5:1 E5:1 D5:2')[i - 3], 74, 0, 1.0)
# ---- toget nordover: visper og en enkel gitar
for i in range(18):   # 54,1 til 60,85 er 18 slag
    t = 54.1 + i * S; [el.n(t + j * S / 4, .05, 'tr', [SNARE], (40, 22, 30, 24)[j] * (.7 + .02 * i)) for j in range(4)]; i % 2 == 0 and el.n(t, .1, 'tr', [KICK], 56)
for i, ak in enumerate(('E', 'G', 'C', 'D')): t = 54.1 + i * BAR; g = T(GRUNN[ak])[0]; [el.n(t + b * S, S * .9, 'kbass', [g + x], 84) for b, x in ((0, 0), (1, 7), (2, 12), (3, 7))]
el.n(60.1, .7, 'kbass', 'D2', 88); el.mel(54.1, S, 'jazz', 'B3:1 D4:1 E4:3 D4:.5 B3:.5 G3:2 B3:1 D4:1 G4:3 E4:1 G4:1 A4:3 F#4:2 A4:2', 82); el.mel(57.1, S, 'pos', 'C3:4 D3:4 D3:2', 46); el.mel(57.1, S, 'saks', 'G4:4 F#4:4 A4:2', 50)
# ---- klubben, høyere og hardere
for i, ak in enumerate('GGCG'):
    t = 60.85 + i * BAR; v = (.86, .92, 1.0, 1.1)[i]
    if i == 3: v = 1.12
    tromme(rr, t, v, crash=i in (0, 2)) if i < 3 else [rr.n(t + b * S / 2, .1, 'tr', [SNARE], 80 + 6 * b) for b in range(4)] and rr.n(t, .1, 'tr', [KICK, CRASH], 100)
    if i < 3: boogie(rr, t, ak, v); rull(rr, t, ak, .8 * v); riff(rr, t, 'sax', ak, 82 * v)
    if i >= 2: [rr.n(t + b * S, S * .85, 'vreng', x, 96 + 5 * b) for b, x in enumerate(('C3 G3 C4', 'C3 A3', 'C3 Bb3', 'D3 C4') if i == 2 else ('G2 D3 G3', 'G2 F3 B3'))]
# ---- storbandet, som krymper
def storband(t, ak, v=1., hvem=('trp', 'pos', 'sax', 'saks')):
    a = T(AK[ak][0]); L = dict(trp=[x + 12 for x in a], pos=[x - 12 for x in a], sax=a, saks=[x + 12 for x in a[:2]])
    for b, d in ((0, .8), (1.5, .4), (2, .9), (3.5, .4)): [rr.n(sw(t, b), S * d, i, L[i], (92 if b in (0, 2) else 78) * v) for i in hvem]
storband(66.1, 'G'); storband(67.6, 'C', .95, ('trp', 'pos', 'sax', 'saks'))
for i, ak in enumerate('GC'): tromme(rr, 66.1 + i * BAR, .85, crash=i == 0); boogie(rr, 66.1 + i * BAR, ak, .8, 'flygel')
for t, x, i in ((68.975, 'F4 A4 C5', 'trp'), (69.35, 'D4 F#4', 'sax'), (69.725, 'C3', 'pos'), (70.1, 'B3', 'saks')): rr.n(t, .24, i, x, 78 - 60 * (t - 68.975) * .4); rr.n(t, .1, 'tr', [RIM], 50)
# ---- fire igjen: lyskasterne, så ett instrument om gangen
for i in range(9): t = 70.975 + i * S; rr.n(t, .1, 'tr', [44], 46); i % 2 and rr.n(t, .1, 'tr', [KLAPP], 34 + 3 * i)
for i, x in enumerate(('G1 G2', 'D2', 'F2', 'D2 A2')): rr.n(70.975 + i * .75, .6, 'flygel', x, 54 + 4 * i)
for i, ak in enumerate('GG'): t = 74.35 + i * BAR; egitar(rr, t, ak, 98 + 4 * i, 'egit'); rr.n(t, .5, 'vreng', 'G2 D3', 60)
[rr.n(75.475 + j * S, S * .85, 'kbass', [x], 108) for j, x in enumerate(T('G2 B1 D2 E2 F2'))]; [rr.n(76.225 + j * S / 1, .1, 'tr', [(KICK, SNARE, KICK)[j], RIDE], 100) for j in range(3)]; rr.n(76.225, .1, 'tr', [CRASH], 88)
rr.mel(76.975, S, 'ah', 'G4:.9', 88); rr.mel(76.975, S, 'ah', 'B4:.9', 80)
# ---- slutten: hele bandet spiller melodien
rrtakt(77.35, 'C', 1.05, crash=1); komp(rr, 77.35, 'C'); rr.mel(77.35, S, 'sax', 'G4:1 C5:1 E5:1 D5:1', 98, 0, 1.0); rr.mel(77.35, S, 'fele', 'E5:1 G5:1 C6:1 A5:1', 78, 0, 1.0); rr.mel(77.35, S, 'ah', 'E4:2 F#4:2', 74)
stot(78.85, 'D', .28, 96); rr.n(sw(78.85, .5), .2, 'sax', 'D5', 90); rr.n(79.225, .2, 'sax', 'F#5', 96); [rr.n(79.225 + j * S / 3, .1, 'tr', [(SNARE, TOM1, TOM2)[j]], 92 + 6 * j) for j in range(3)]; stot(79.6, 'G', 1.0, 114); rr.n(79.6, 1.0, 'sax', 'B4 G5', 96); rr.n(79.6, 1.0, 'fele', 'D5 B5', 74)
# ---- kvelden før radioen: noen få toner av melodien
aa = Band(SL, 11); aa.mel(1.0, .8, 'vib', 'D4:1 G4:1 A4:1 B4:3', 50, 12, 1.8); aa.mel(4.9, .8, 'vib', 'A4:1 G4:1 E4:2.4', 46, 12, 1.8); aa.n(1.0, 3.6, 'flygel', 'G2 D3 B3', 40); aa.n(4.9, 3.4, 'flygel', 'C3 G3 E4', 38)

F = Film(SL, 4); kv = F.kurve; sf2 = sys.argv[2]
RB, CO, RRx, EL, AA = rb.spor(sf2, .7, .16), co.spor(sf2, 1.5, .3), rr.spor(sf2, .8, .18), el.spor(sf2, 1.8, .35), aa.spor(sf2, 3.2, .6)
radio = lambda x: np.tanh(filt(x, 420, 2900, 2) * 2.2) * .85
nl = 0.5 - 0.5 * np.cos((F.t - 22.6) / 3 * 2 * np.pi); inne = ((F.t >= 22.6) & (F.t < 26.35)); vend = lambda x: (np.clip((x - .3) / .4, 0, 1))[:, None]
grb = kv((0, 0), (10.5, 0), (10.6, 1), (15.8, 1), (15.95, 0), (22.55, 0), (22.6, 1), (30.05, 1), (30.12, 0), (33.0, 0), (33.1, .8), (37.55, .95), (37.62, 0)) * np.where(inne[:, None], 1 - vend(nl), 1); gco = kv((0, 0), (16.4, 0), (16.6, 1.15), (26.3, 1.15), (26.4, 0), (30.0, 0), (30.1, 1.2), (37.55, 1.05), (37.62, 0)) * np.where(inne[:, None], vend(nl), 1)
rrb = kv((0, 1), (10.9, 1), (11.9, 0), (22.5, 0), (22.6, .75), (26.1, .75), (26.4, 0)); rco = kv((0, 1), (17.0, 1), (18.0, 0), (22.5, 0), (22.6, .75), (26.1, .75), (26.4, 0))
RBm = (radio(RB) * rrb + RB * (1 - rrb)) * grb; COm = (radio(CO) * rco + CO * (1 - rco)) * gco
def side(x, p): m = x.mean(1, keepdims=True); return x * np.concatenate([np.sqrt((1 - p) / 1), np.sqrt((1 + p) / 1)], 1) * .8 + m * .2   # -1 venstre, 1 høyre
møte = kv((0, 0), (33.0, 0), (33.1, .75), (35.9, .75), (37.4, 0)); RBm, COm = side(RBm, -møte), side(COm, møte)
niv = lambda x: np.sqrt((x[np.abs(x).max(1) > .003] ** 2).mean()) + 1e-9
mus = RBm / niv(RB) + COm / niv(CO) * .86 + RRx / niv(RRx) * kv((0, 1), (46.5, 1), (46.7, .9), (54.0, .9), (60.8, 1), (77.3, 1.05), (SL, 1.05)) + EL / niv(EL) * .72 + AA / niv(AA) * .34
mus *= kv((0, 1), (SL - .35, 1), (SL - .02, 0)); mus = np.tanh(mus * .5) * .1

# ---------- effekter ----------
def sveip(t, d=.3, g=.02, lo=500, hi=3800, p=0): q = np.arange(int(d * SR)) / SR; x = filt(F.r.standard_normal(len(q)), lo, hi); F.legg(t, x / x.std() * np.sin(np.pi * q / d) ** 1.6, g, p)
def klikk(t, g=.05, p=0, f=1800): q = np.arange(int(.05 * SR)) / SR; F.legg(t, (np.sin(2 * np.pi * f * q) * .5 + F.slag(.05, 900, 6000, 90)[:len(q)] * .5) * np.exp(-q * 110), g, p)
def bank(t, g=.1, p=0): F.legg(t, F.slag(.22, 60, 420, 22), g, p); F.legg(t, F.slag(.08, 600, 3200, 60), g * .4, p)
F.sus(80, 700, .010, (0, 0), (1.2, .7), (4.1, .7), (4.4, 1.5), (8.6, 1.5), (8.9, .4), (10.5, 0)); F.sus(2500, 5200, .0012, (0, 0), (1, 1), (4.1, 1), (4.4, .5), (8.6, .4), (9.2, 0), bob=6)
for t, p in ((.15, -.4), (.65, .2), (1.15, 0), (1.45, -.2), (1.85, .3), (4.25, 0), (4.5, .3), (4.75, .2)): sveip(t, .4, .012, 350, 2600, p)
F.stonn(5.0, 311, 1.6, .004, -.5); F.stonn(5.0, 370, 1.6, .003, -.5)   # togfløyte langt unna
for t in (5.62, 6.96): klikk(t, .035, .2, 2400); q = np.arange(int(.5 * SR)) / SR; F.legg(t, np.sign(np.sin(2 * np.pi * 120 * q)) * np.exp(-q * 5) * (F.r.random(len(q)) * .4 + .6), .008, .2)
klikk(9.42, .05, .15, 1300); klikk(9.62, .085, .15, 1100); q = np.arange(int(.95 * SR)) / SR; F.legg(9.63, np.sin(2 * np.pi * 100 * q) * np.minimum(1, q * 4) * .5, .012)
F.sus(600, 4200, .03, (0, 0), (9.66, 0), (9.8, .5), (10.3, .8), (10.55, .5), (10.62, 0), (15.8, 0), (15.88, 1), (16.5, .9), (16.62, 0), (SL, 0), bob=22)
for t0, f0, f1 in ((9.8, 500, 1500), (10.2, 1700, 900), (15.9, 700, 2300), (16.2, 2100, 800)): q = np.arange(int(.34 * SR)) / SR; F.legg(t0, np.sin(2 * np.pi * np.cumsum(np.linspace(f0, f1, len(q))) / SR) * np.sin(np.pi * q / .34) ** 2, .010)
for t in (24.1 - .75, 25.6 - .75): sveip(t, .4, .018, 700, 4200)
for k, t in enumerate((37.62, 38.37, 39.12)):   # trykkvalsen
    q = np.arange(int(.62 * SR)) / SR; x = filt(F.r.standard_normal(len(q)), 60, 320); x2 = filt(F.r.standard_normal(len(q)), 1200, 4200); pan = np.linspace(-.7, .7, len(q)) * (-1 if k == 1 else 1); y = (x / x.std() + .22 * x2 / x2.std()) * np.sin(np.pi * q / .62) ** .6; F.legg(t, np.stack([y * np.sqrt((1 - pan) / 2), y * np.sqrt((1 + pan) / 2)], 1), .035)
for t, g in ((39.85, .15), (40.225, .09), (40.6, .17)): bank(t, g)
F.sus(300, 2200, .010, (0, 0), (42.0, 0), (42.3, 1), (45.0, 1), (46.5, .8), (46.7, 0), (60.8, 0), (61.1, 1.5), (66.0, 1.9), (66.2, 0), (SL, 0), bob=5); sveip(45.06, .25, .025)
for i, t in enumerate((46.72, 46.84, 46.96)): bank(t, .05, (-.4, 0, .4)[i])
for t in (47.8, 49.0, 50.95): sveip(t, .7, .008, 200, 1500)
# toget: damp som bremser, fløyte og hjul
t, k = 54.15, 0
while t < 57.0: F.legg(t, F.slag(.26, 300, 2600, 13), .034 * (1 - .18 * (t - 54.1)), -.4 + .28 * (t - 54.1)); t += .13 + .075 * (t - 54.1); k += 1
F.stonn(54.2, 330, 1.3, .010, -.3); F.stonn(54.2, 392, 1.3, .009, -.3); F.sus(45, 260, .02, (0, 0), (54.05, 0), (54.2, 1), (56, .6), (57.05, .3), (57.15, 0), (SL, 0), bob=9)
for i in range(3): bank(58.5 + i * .22, .04, -.2 + .2 * i); 
F.sus(90, 130, .010, (0, 0), (64.15, 0), (64.25, .6), (66.0, 1.6), (66.1, 0), (SL, 0)); [klikk(64.4 + i * .19, .02, -.4, 1500) for i in range(7)]
for i in range(11): q = np.arange(int(.5 * SR)) / SR; F.legg(66.55 + i * .1, sum(np.sin(2 * np.pi * f * (1 + .012 * i) * q) * a for f, a in ((2637, 1), (3951, .6), (6100, .3))) * np.exp(-q * 13), .012, -.6 + .12 * i)
for t, p in ((68.975, -.2), (69.35, -.4), (69.725, .1), (70.1, -.6)): sveip(t, .45, .03, 400, 3400, p)
for t, p in ((70.975, -.6), (71.725, -.2), (72.475, .2), (73.225, .6)): klikk(t, .07, p, 700); bank(t, .045, p)
for i, t in enumerate((74.35, 75.475, 76.225, 76.975)): sveip(t - .12, .24, .025, 500, 4200, -.6 + .4 * i)
stem, env = F.stemme(sys.argv[1], R)
F.miks(mus, stem, env, sys.argv[3], [('kvelden', 0, 9.6), ('rnb', 10.6, 15.8), ('country', 16.6, 22.6), ('to verdener', 22.6, 26.35), ('rnb 2', 26.35, 30.1), ('country 2', 30.1, 33.1), ('blanding', 33.1, 37.6), ('tittel', 37.6, 42.1), ('dans', 42.1, 46.6), ('vegg', 46.6, 54.1), ('nordover', 54.1, 60.85), ('klubb', 60.85, 66.1), ('storband', 66.1, 68.9), ('krymper', 68.97, 70.6), ('fire', 70.97, 74.3), ('strip', 74.35, 77.35), ('slutt', 77.35, SL)])
