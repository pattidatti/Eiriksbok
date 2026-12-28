"""Lydeffektene, fanfarene og lyden av stedet i Kjøpmannen (src/games/nettverk). Samme lydmotor og lydfont som filmene (storfilm/motor/lyd.py).

    pip install -r storfilm/motor/krav.txt && pip install --no-deps tinysoundfont==0.3.7
    python scripts/spill-lyd/lag.py mg.sf2 [navn ...]

Uten navn lages alt: miljølydene og effektene (én fil med alle etter hverandre). Musikken ligger i kjopmannen_musikk.py.
Feltherren har alt sitt i feltherren.py, og bruker verktøyene herfra.
Lydfonten er MuseScore General (MIT), se .github/workflows/storfilm.yml. Fanfarene er bygd av hovedtemaet
(d-a, c-b-a) og går i d, så de passer oppå musikken uansett hvilket stykke som går.
"""
import json, subprocess, sys
from pathlib import Path
import numpy as np

ROT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROT / 'storfilm/motor'))
import lyd as L
from lyd import SR, T, db, filt, romklang

UT = ROT / 'public/audio/kjopmannen'
FONT = sys.argv[1]
BARE = sys.argv[2:]

# (bank, program, styrke, plass i lydbildet)
INS = dict(
    lutt=(0, 24, .85, .2), harpe=(0, 46, .7, -.3), hakkebrett=(0, 15, .42, .3), blokk=(0, 74, .42, -.2),
    fele=(0, 110, .36, -.25), cello=(0, 42, .6, .25), stryk=(0, 49, .5, 0), bass=(0, 43, .55, .1),
    fagott=(0, 70, .4, .25), obo=(0, 68, .34, -.1), horn=(0, 60, .4, .15), trompet=(0, 56, .3, .1),
    trombone=(0, 57, .36, .2), kor=(0, 52, .42, 0), sang=(0, 53, .36, .1), klokkespill=(0, 8, .4, .3), klokke=(8, 14, .5, 0),
    pauke=(0, 47, .5, 0), taiko=(0, 116, .5, 0), slag=(128, 48, .5, 0), slag2=(128, 0, .5, .15),
    tre=(0, 115, .8, 0), kast=(8, 115, .5, 0), skrap=(0, 120, .5, 0), sjo=(0, 122, 1, 0), fugl=(0, 123, 1, 0),
    folk=(0, 126, 1, 0),
    # Trommekorpset i Feltherren
    pipe=(0, 72, .3, -.25), skarp=(128, 56, .5, -.3), skarp2=(128, 56, .42, .35), tam=(0, 117, .6, .1),
    tam2=(128, 0, .5, -.15), felt=(128, 48, .42, .2), storbass=(128, 59, .8, 0), bekken=(128, 58, .4, 0),
)
KORPS = {'skarp', 'skarp2', 'tam', 'tam2', 'felt', 'storbass', 'bekken'}
TORR = {'slag', 'slag2', 'tre', 'kast', 'taiko'}


class Synth:
    def __init__(self):
        import tinysoundfont as tsf
        self.s = tsf.Synth(samplerate=SR, gain=0)
        self.f = self.s.sfload(FONT)

    def spill(self, noter, ins, n, r):
        """Alle notene for ett instrument, som stereolyd."""
        bank, prog, niv, pan = INS[ins]
        kanal = 9 if bank == 128 else 0
        s = self.s
        s.sounds_off_all() if hasattr(s, 'sounds_off_all') else s.sounds_off(kanal)
        s.program_select(kanal, self.f, bank, prog)
        ev = []
        for t, d, x, v in noter:
            h = r.uniform(-.012, .012) * (.45 if ins in KORPS else 1)  # et korps slår sammen
            ev += [(max(0, t + h), 1, x, int(np.clip(v + r.uniform(-4, 4), 1, 127))), (t + d, 0, x, 0)]
        ut = np.zeros((n, 2))
        p = 0

        def til(q):
            nonlocal p
            if q > p:
                ut[p:q] = np.frombuffer(bytes(s.generate(q - p)), np.float32).reshape(-1, 2)
                p = q

        for t, paa, x, v in sorted(ev):
            til(min(n, max(p, int(t * SR))))
            s.noteon(kanal, x, v) if paa else s.noteoff(kanal, x)
        til(n)
        s.sounds_off(kanal)
        s.generate(2048)
        a = (pan + 1) / 2
        return ut * niv * np.array([np.sqrt(1 - a), np.sqrt(a)]) * 1.4


SY = Synth()
AK = {
    'Dm': 'D3 A3 F4', 'D': 'D3 A3 F#4', 'C': 'C3 G3 E4', 'F': 'F2 C3 A3', 'G': 'G2 D3 B3', 'Am': 'A2 E3 C4',
    'A': 'A2 E3 C#4', 'Bb': 'Bb2 F3 D4', 'Bm': 'B2 F#3 D4', 'Em': 'E2 B2 G3', 'Gm': 'G2 D3 Bb3', 'D5': 'D3 A3 D4',
}


def lysere(x):
    """Små høyttalere i en Chromebook gir lite bass. Litt mindre grums og litt mer glans gjør melodien tydelig."""
    grums = filt(filt(x, 130, None, 1), None, 380, 1)
    return x - grums * .42 + filt(x, 1500, None, 1) * 1.1


def jevn(x):
    """Løfter de svake delene og demper de sterke litt, over flere sekunder, så musikken holder seg i bakgrunnen."""
    n = 5 * SR
    e = np.convolve(np.pad((x ** 2).mean(1)[::480], 500, mode='edge'), np.hanning(n // 480) / np.hanning(n // 480).sum(), 'same')[500:-500]
    e = np.interp(np.arange(len(x)), np.arange(len(e)) * 480, e)
    snitt = np.median(e)
    return x * (np.clip(e / snitt, .2, 5) ** -.3)[:, None]


class Stykke:
    """Noter i taktslag. `slag` er lengden på ett slag i sekunder."""

    def __init__(self, slag, lengde, fro=4):
        self.b, self.slutt, self.noter = slag, lengde, {}
        self.r = np.random.default_rng(fro)

    def n(self, t, d, ins, toner, v):
        """Tid og lengde i slag."""
        for x in T(toner) if isinstance(toner, str) else toner:
            self.noter.setdefault(ins, []).append((t * self.b, d * self.b, x, v))

    def mel(self, t, ins, linje, v, opp=0, bind=1.02):
        for w in linje.replace('|', ' ').split():
            a, d = w.split(':')
            d = float(d)
            if a != '-':
                # Litt trykk på den første tonen i takten gjør at melodien puster
                self.n(t, d * bind, ins, [T(a)[0] + opp], v + (4 if d >= 2 else 0))
            t += d
        return t

    def teppe(self, t, takt, akkorder, ins, v, opp=0):
        for a in akkorder.split():
            self.n(t, takt * 1.06, ins, [x + opp for x in T(AK[a])], v)
            t += takt
        return t

    def plukk(self, t, akkorder, monster, ins, v, steg=1.0, opp=0):
        """Brutte akkorder. Mønsteret peker på tonene i akkorden, 3 og opp er en oktav høyere, - er pause."""
        t_kort = self.b * steg < .5  # langsomme brutte akkorder må ikke klinge inn i den neste
        for a in akkorder.split():
            n = T(AK[a])
            n = n + [x + 12 for x in n]
            for i, m in enumerate(monster.split()):
                if m != '-':
                    self.n(t, steg * (2.6 if steg < 1 or t_kort else 1.7), ins, [n[int(m)] + opp], v + (7 if i == 0 else 0))
                t += steg
        return t

    def tromme(self, t, takter, takt, monster, ins='slag', v=50):
        """Mønster per takt: [(slag, tone, styrke)]"""
        for k in range(takter):
            for p, x, g in monster:
                self.n(t + k * takt + p, .5, ins, [x], int(v * g))

    def lyd(self, klang=2.6):
        n = int(self.slutt * SR)
        torr = np.zeros((n, 2))
        vaat = np.zeros((n, 2))
        for ins, no in self.noter.items():
            x = SY.spill(no, ins, n, self.r)
            torr += x
            vaat += x * (.35 if ins in TORR else 1)
        x = filt(torr, 32, 9500, 1) * .8 + romklang(vaat, klang, 5200) * .5
        x = jevn(lysere(x))
        g = np.minimum(1, (self.slutt - np.arange(n) / SR) / 2.5)[:, None]
        return x * np.maximum(0, g)


# ------------------------------------------------------------------ miljølyder: går i ring uten skjøt

RUNDE = 14.0
KANT = .25


def stoy(r, n, lo, hi):
    """Støy som går i ring: lagd av frekvenser som passer nøyaktig i lengden."""
    f = np.fft.rfftfreq(n, 1 / SR)
    m = 1 / (1 + (lo / np.maximum(f, 1)) ** 4) / (1 + (f / hi) ** 4)
    x = np.fft.irfft(m * np.exp(2j * np.pi * r.random(len(f))), n)
    return x / x.std()


def bolge(r, t, ant, styrke):
    """En rolig kurve som går i ring."""
    x = sum(np.sin(2 * np.pi * (k * t / RUNDE + r.random())) / k ** .5 for k in ant)
    x = (x - x.min()) / (x.max() - x.min())
    return 1 - styrke + styrke * x


def miljo(navn):
    n = int(RUNDE * SR)
    t = np.arange(n) / SR
    r = np.random.default_rng({'hav': 1, 'by': 2, 'vind': 3, 'storm': 4}[navn])
    x = np.zeros(n)

    def legg(a, y, g):
        i = (int(a * SR) + np.arange(len(y))) % n
        np.add.at(x, i, y * g)

    if navn in ('hav', 'storm'):
        s = navn == 'storm'
        x += stoy(r, n, 90, 520) * bolge(r, t, (2, 3, 5), .75) * .6 + stoy(r, n, 500, 2600 if s else 1700) * bolge(r, t, (2, 3, 4), .9) ** 2 * .35
        if s:
            x += stoy(r, n, 260, 620) * bolge(r, t, (3, 4, 7), .8) * .55
        else:
            for a in (3.1, 8.9):
                for j in range(3):
                    w = np.arange(int(.24 * SR)) / SR
                    legg(a + j * .33, np.sin(2 * np.pi * np.cumsum(1500 - 34200 * (w - .08) ** 2) / SR) * np.sin(np.pi * w / .24) ** 2, .14 if a < 5 else .09)
            for _ in range(10):  # treverk som knirker svakt
                f0, d = r.uniform(170, 260), r.uniform(.15, .3)
                q = np.arange(int(d * SR)) / SR
                legg(r.uniform(0, RUNDE), np.sign(np.sin(2 * np.pi * np.cumsum(f0 * (1 + .3 * q / d)) / SR)) * np.sin(np.pi * q / d) ** 2 * (np.sin(2 * np.pi * 46 * q) > 0), .012)
    elif navn == 'vind':
        for f, g in ((240, .6), (420, .5), (760, .22)):
            x += stoy(r, n, f * .75, f * 1.3) * bolge(r, t, (2, 3, 5), .85) * g
    else:  # torget: mange stemmer langt unna, en smed og noen fugler
        x += stoy(r, n, 150, 700) * .10
        for _ in range(150):
            d = r.uniform(.5, 1.5)
            q = np.arange(int(d * SR)) / SR
            f0 = r.choice([r.uniform(95, 150), r.uniform(170, 250)])
            ph = np.cumsum(f0 * (1 + .1 * np.sin(q * r.uniform(4, 9)) - .12 * q / d)) / SR
            y = filt((2 * (ph % 1) - 1)[:, None], r.uniform(300, 500), r.uniform(800, 1500), 2)[:, 0]
            y *= np.clip(np.sin(2 * np.pi * r.uniform(2.5, 4.5) * q + r.random() * 6) + .45, 0, 1) * np.sin(np.pi * q / d)
            legg(r.uniform(0, RUNDE), y, r.uniform(.12, .5))
        for a in (2.0, 2.55, 3.1, 9.4, 9.95, 10.5, 11.05):
            q = np.arange(int(.35 * SR)) / SR
            legg(a, sum(np.sin(2 * np.pi * f * q) * np.exp(-q * k) for f, k in ((1870, 16), (2930, 22), (4350, 30))), .035)
        for a in (5.2, 5.5, 12.6, 13.0, 13.2):
            q = np.arange(int(.11 * SR)) / SR
            legg(a, np.sin(2 * np.pi * np.cumsum(3100 + 900 * np.sin(q * 70)) / SR) * np.sin(np.pi * q / .11) ** 2, .05)
    x = np.fft.irfft(np.fft.rfft(x) * (1 / (1 + (60 / np.maximum(np.fft.rfftfreq(n, 1 / SR), 1)) ** 4)), n)
    k = int(KANT * SR)
    return np.concatenate([x[-k:], x, x[:k]])[:, None]


# ------------------------------------------------------------------ effektene

R = np.random.default_rng(11)


def tid(d):
    return np.arange(int(d * SR)) / SR


def stoyslag(d, lo, hi, fall, inn=.001):
    q = tid(d)
    x = filt(R.standard_normal((len(q), 1)), lo, hi)[:, 0]
    return x / x.std() * np.exp(-q * fall) * np.minimum(1, q / inn)


def lag(d, *deler):
    """Legger lyder oppå hverandre: (tid, lyd, styrke)."""
    ut = np.zeros(int(d * SR))
    for a, x, g in deler:
        i = int(a * SR)
        x = np.asarray(x)[:len(ut) - i]
        ut[i:i + len(x)] += x * g
    return ut


def klang(deler, d):
    """Metall og tre: toner som ikke er hele ganger av hverandre. (frekvens, styrke, hvor fort den dør)"""
    q = tid(d)
    return sum(np.sin(2 * np.pi * f * q + R.random()) * a * np.exp(-q * k) for f, a, k in deler) * np.minimum(1, q * 2000)


def mynt(f):
    return klang([(f, 1, 26), (f * 1.52, .7, 30), (f * 2.31, .5, 38), (f * 3.17, .3, 50)], .3) + stoyslag(.3, 5000, 12000, 160) * .12


def tre(f, fall=34):
    return klang([(f, 1, fall), (f * 2.42, .5, fall * 1.5), (f * 4.1, .25, fall * 2)], .3) + stoyslag(.3, 700, 4000, 110) * .22


def font(ins, noter, d):
    x = SY.spill([(t, l, m, v) for t, l, m, v in noter], ins, int(d * SR), np.random.default_rng(1)).mean(1)
    return x


def hammer(d, tider, f=310):
    return lag(d, *[(a, tre(f * R.uniform(.94, 1.06), 40), g) for a, g in tider], *[(a, klang([(2300 * R.uniform(.97, 1.03), 1, 45), (3700, .5, 60)], .2), g * .16) for a, g in tider])


def sprut(d, g=1):
    q = tid(d)
    x = stoyslag(d, 350, 3800, 5.5 / d, .02) * g
    for _ in range(int(16 * d)):
        f0, a = R.uniform(300, 900), R.uniform(.02, d * .7)
        w = tid(.09)
        i = int(a * SR)
        y = np.sin(2 * np.pi * np.cumsum(f0 * (1 + 6 * w)) / SR) * np.exp(-w * 40)
        y = y[:max(0, len(x) - i)]
        x[i:i + len(y)] += y * R.uniform(.2, .7)
    return x * np.minimum(1, (d - q) * 12)


def knirk(d, f0, f1):
    """Tau og treverk som strammer seg."""
    q = tid(d)
    puls = np.cumsum(np.interp(q, [0, d], [38, 60]) * (1 + .3 * np.sin(q * 23))) % SR / SR
    x = np.where(np.diff(np.floor(puls), prepend=0) > 0, 1.0, 0)
    y = np.zeros(len(q))
    for i in np.flatnonzero(x):
        w = tid(.05)
        s = np.sin(2 * np.pi * np.interp(i / len(q), [0, 1], [f0, f1]) * w) * np.exp(-w * 90)
        s = s[:len(y) - i]
        y[i:i + len(s)] += s
    return y * np.sin(np.pi * q / d)


def seil(d=.7):
    q = tid(d)
    return stoyslag(d, 180, 1500, 0, .05) * np.sin(np.pi * np.minimum(1, q / d)) ** 2 * (1 + .8 * np.sin(q * 62 - 8 * q * q)) * .5


def papir(d, tider):
    return lag(d, *[(a, stoyslag(.14, 1800, 8500, 34, .012), g) for a, g in tider])


def sus(d, lo, hi, topp=.4):
    q = tid(d)
    x = stoyslag(d, lo, hi, 0)
    return x * np.interp(q, [0, topp * d, d], [0, 1, 0]) ** 1.6


def hover(d, tider):
    return lag(d, *[(a, tre(R.uniform(520, 640), 55), g) for a, g in tider])


def fan(slag, d, bygg, klangtid=1.8):
    s = Stykke(slag, d, 3)
    bygg(s)
    return s.lyd(klangtid)


def effekter():
    m = [2350, 2620, 2090, 2790]
    e = {
        # Knapper og valg
        'trykk': lag(.16, (0, tre(720, 60), .5)),
        'velg': lag(.3, (0, tre(520, 45), .5), (.05, tre(780, 45), .4)),
        'lukk': lag(.3, (0, tre(640, 45), .4), (.05, tre(430, 45), .4)),
        'nei': lag(.45, (0, tre(190, 24), .9), (.13, tre(165, 24), .9)),
        'papir': papir(.5, [(0, .5), (.09, .8), (.2, .5)]),
        'inn': sus(.7, 200, 1500, .65) * .5,
        'ut': sus(.7, 250, 1900, .3) * .45,
        # Bygge
        'bygg': lag(1.3, (0, hammer(1.2, [(0, .7), (.2, .9), (.4, 1), (.75, .5)]), 1), (.62, stoyslag(.5, 120, 900, 12), .3)),
        'utvid': lag(1.5, (0, hammer(1.4, [(0, .6), (.16, .8), (.32, 1), (.6, .7), (.76, 1)], 360), 1), (.45, knirk(.6, 420, 560), .5)),
        'riv': lag(1.3, (0, stoyslag(1.2, 150, 2600, 5), .7), *[(R.uniform(0, .6), tre(R.uniform(170, 480), 22), R.uniform(.4, .9)) for _ in range(12)]),
        'laget': lag(.3, (0, tre(270, 30), .7), (.09, tre(340, 40), .3)),
        'last': lag(.5, (0, tre(150, 18), .9), (.02, stoyslag(.3, 100, 700, 22), .3), (.16, tre(210, 26), .4)),
        # Penger
        'mynt1': mynt(m[0]) * .8, 'mynt2': lag(.36, (0, mynt(m[1]), .7), (.05, mynt(m[3]), .5)), 'mynt3': lag(.36, (0, mynt(m[2]), .8), (.07, mynt(m[0]), .4)),
        'pung': lag(1.1, *[(i * .055 + R.uniform(0, .03), mynt(R.choice(m) * R.uniform(.9, 1.1)), R.uniform(.35, .8)) for i in range(14)]),
        # Veier og skip
        'vogn': lag(1.6, (0, hover(1.5, [(i * .17 + (i % 2) * .04, .75 - i * .05) for i in range(8)]), .9), (.1, knirk(1.1, 300, 380), .35), (0, sus(1.5, 90, 500, .4), .22)),
        'skip': lag(2.0, (0, knirk(.9, 240, 330), .6), (.25, seil(.8), .9), (.75, sprut(1.1, .5), .5)),
        'skipsklokke': lag(1.8, (0, klang([(1180, 1, 3.2), (2480, .6, 4.5), (3320, .4, 6), (590, .3, 2.6)], 1.7), .5), (.22, klang([(1180, 1, 3.2), (2480, .6, 4.5), (3320, .4, 6)], 1.5), .4)),
        # Strid til sjøs
        'pil': lag(.8, (0, sus(.28, 1400, 6000, .75), .6), (.26, tre(230, 26), .9), (.27, stoyslag(.3, 300, 2400, 26), .4)),
        'plask': sprut(1.4) * .8,
        'gufs': sus(3.4, 160, 1100, .45) * (1 + .3 * np.sin(tid(3.4) * 5)),
    }
    f = {
        'fan_brev': fan(.16, 1.9, lambda s: (s.n(0, 3, 'klokkespill', 'A5', 66), s.n(1, 5, 'klokkespill', 'D6', 70), s.n(0, 4, 'harpe', 'D5', 50))),
        'fan_klar': fan(.15, 2.2, lambda s: [s.n(i, 4, 'harpe', x, 66) for i, x in enumerate('D4 F#4 A4 D5'.split())]),
        'fan_koblet': fan(.15, 1.8, lambda s: [s.n(i, 3, 'lutt', x, 78) for i, x in enumerate(('D4', 'G4', 'A4 D5'))]),
        'fan_vekst': fan(.17, 4.2, lambda s: ([s.n(i, 1.2, 'blokk', x, 70) for i, x in enumerate('D5 A5 C6 B5'.split())], s.n(4, 7, 'blokk', 'A5', 74), s.n(4, 8, 'stryk', 'D3 A3 D4 F#4', 58), s.n(4, 8, 'harpe', 'D4 F#4 A4 D5', 66), s.n(4, 8, 'klokke', 'D5', 50), s.n(4, 1, 'slag', [41], 70), s.n(0, 4, 'stryk', 'A2 E3 C#4', 44))),
        'fan_oppdrag': fan(.16, 3.6, lambda s: (s.n(0, 1.4, 'trompet', 'D4', 74), s.n(1.4, 1.4, 'trompet', 'A4', 78), s.n(2.8, .9, 'trompet', 'C5', 78), s.n(3.7, .9, 'trompet', 'B4', 76), s.n(4.6, .8, 'trompet', 'C5', 76), s.n(5.4, 6, 'trompet', 'D5', 80), s.n(5.4, 6.5, 'horn', 'D4 A4', 66), s.n(0, 5, 'horn', 'D4', 56), s.n(5.4, 7, 'stryk', 'D3 A3 F#4', 56), s.n(5.4, 1, 'pauke', 'D2', 80), s.n(0, 1, 'slag', [41], 60))),
        'fan_bragd': fan(.14, 2.8, lambda s: ([s.n(i, 5, 'klokkespill', x, 70) for i, x in enumerate('D5 F#5 A5 D6 F#6'.split())], [s.n(i, 6, 'harpe', x, 62) for i, x in enumerate('D4 F#4 A4 D5 F#5'.split())])),
        'fan_venn': fan(.24, 4.2, lambda s: (s.mel(0, 'fele', 'A4:1 B4:.5 A4:.5 F#4:1 A4:1 D5:5', 68), s.teppe(0, 4, 'G D', 'stryk', 44), s.plukk(0, 'G D D', '0 1 2 3', 'lutt', 64))),
        'fan_levert': fan(.17, 2.8, lambda s: (s.mel(0, 'blokk', 'D5:1 A5:1 C6:.5 B5:.5 A5:1 D5:5', 72), s.n(0, 4, 'lutt', 'G3 D4 B4', 66), s.n(4, 7, 'lutt', 'D3 A3 D4 F#4', 70))),
        'fan_trist': fan(.3, 3.2, lambda s: (s.mel(0, 'cello', 'D3:1 A3:1 G3:.5 F3:.5 D3:4', 74, bind=1.1), s.n(3, 4, 'stryk', 'D3 F3 A3', 36))),
        'fan_fare': fan(.28, 3.8, lambda s: (s.n(0, 2, 'horn', 'D3 A3', 80), s.n(2, 6, 'horn', 'D3 Bb3', 82), s.n(0, 8, 'cello', 'D2', 74), [s.n(x, 1, 'pauke', 'D2', v) for x, v in ((0, 84), (.5, 54), (1, 60), (2, 88))], s.n(2, 6, 'stryk', 'Bb3 D4 F4', 48))),
        'fan_vaar': fan(.17, 3.4, lambda s: (s.mel(0, 'blokk', 'D4:1 A4:2 C5:1 B4:1 A4:5', 70, 0), s.plukk(0, 'D G D', '0 1 2 3', 'harpe', 62), s.n(8, 6, 'stryk', 'D3 A3 F#4', 40))),
        'fan_host': fan(.2, 3.2, lambda s: (s.mel(0, 'horn', 'D4:1 A4:2 C5:.5 B4:.5 A4:4', 70), s.n(0, 8, 'stryk', 'D3 A3', 42), s.plukk(0, 'D5 D5', '0 1 2 3', 'lutt', 62))),
        'fan_frost': fan(.22, 3.8, lambda s: (s.mel(0, 'klokkespill', 'D5:1 A5:1 C6:.5 Bb5:.5 A5:4', 62), s.n(0, 9, 'kor', 'D3 A3 D4', 40), s.n(3, 6, 'harpe', 'D3 A3', 46))),
        'fan_kapittel': fan(.2, 8.0, lambda s: (s.mel(0, 'trompet', 'D4:2 A4:2 C5:1 B4:1 A4:2 G4:1 A4:1 B4:1 G4:1 E5:1 C5:1 D5:9', 78), s.mel(0, 'fele', 'D4:2 A4:2 C5:1 B4:1 A4:2 G4:1 A4:1 B4:1 G4:1 E5:1 C5:1 D5:9', 62), s.teppe(0, 4, 'D Am G', 'stryk', 56), s.teppe(0, 4, 'D Am G', 'horn', 50), s.teppe(12, 2, 'C', 'stryk', 58), s.n(14, 12, 'stryk', 'D3 A3 D4 F#4', 62), s.n(14, 12, 'horn', 'D3 A3 F#4', 60), s.n(14, 12, 'harpe', 'D3 A3 D4 F#4 A4 D5', 72), s.n(14, 14, 'klokke', 'D4', 62), [s.n(x, 1, 'pauke', 'D2', 80) for x in (0, 4, 8, 14)], [s.n(12 + i * .5, .6, 'pauke', 'A2', 56 + 6 * i) for i in range(4)])),
    }
    return e, f


# ------------------------------------------------------------------ ut på disk

def skriv(navn, x, kbit, rms=None, topp=.89, ut=UT):
    """Samme styrke på alt som hører sammen, og aldri over toppen."""
    if rms:
        akt = np.abs(x).max(1) > .003
        x = x / np.sqrt((x[akt] ** 2).mean()) * rms
        x = np.tanh(x / .95) * .95
    m = np.abs(x).max()
    if m > topp:
        x = x * topp / m
    ut.mkdir(parents=True, exist_ok=True)
    fil = ut / f'{navn}.mp3'
    subprocess.run([L.FF, '-loglevel', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', str(x.shape[1]), '-i', '-', '-map_metadata', '-1',
                    '-codec:a', 'libmp3lame', '-b:a', f'{kbit}k', str(fil)], input=x.astype(np.float32).tobytes(), check=True)
    print(f'{navn:10} {len(x) / SR:5.1f} s  {fil.stat().st_size // 1024:5} kB  {db(x):6.1f} dB  topp {np.abs(x).max():.2f}')


def skriv_effekter(e, f, plansti, ut=UT):
    """Alle effektene etter hverandre i én fil, og en plan som sier hvor hver av dem ligger."""
    plan, biter, t = {}, [np.zeros((int(.1 * SR), 1))], .1
    for navn, x in [*e.items(), *f.items()]:
        x = x if x.ndim == 2 else x[:, None]
        x = x.mean(1, keepdims=True)
        x = filt(x, 40, 14000, 1)
        x[-400:] *= np.linspace(1, 0, 400)[:, None]
        m = np.sort(np.abs(x[:, 0]))[-max(1, len(x) // 500)]
        x = np.clip(x / m * (.5 if navn.startswith('fan') else .6), -.95, .95)
        plan[navn] = [round(t, 3), round(len(x) / SR, 3)]
        pause = np.zeros((int(.12 * SR), 1))
        biter += [x, pause]
        t += (len(x) + len(pause)) / SR
    skriv('effekter', np.concatenate(biter), 80, ut=ut)
    plansti.write_text(json.dumps(plan, indent=4) + '\n')


if __name__ == '__main__':
    for navn in ('hav', 'by', 'vind', 'storm'):
        if not BARE or 'miljo' in BARE or navn in BARE:
            skriv(f'miljo-{navn}', miljo(navn), 56, .1)
    if not BARE or 'effekter' in BARE:
        skriv_effekter(*effekter(), ROT / 'src/games/nettverk/lydplan.json')
