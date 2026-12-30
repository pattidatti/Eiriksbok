"""Musikken i Tåkelandet. Lyden av landet og effektene ligger i taakelandet_lyder.py.

    python scripts/spill-lyd/taakelandet.py mg.sf2 [stykke ...]
    python scripts/spill-lyd/taakelandet_land.py mg.sf2 [stykke ...]   # landene utenfor Dalen, basene og sjefene

Temaet handler om å ta sats: et lite tilløp (g, g-a), og så et sprang. Spranget blir større for hver gang,
først opp til d, så til e, og til slutt helt opp til den høye g-en. Bassen går oppover sammen med melodien.
Alt går i G-dur eller g-moll, så lydmerkene i spillet (ring, kiste, nivå) passer oppå hvilket stykke som helst.

Hvert stykke er delt i biter på åtte takter, og hver bit i lag (se musikk.py). Spillet setter dem sammen
(src/lib/spillyd/dirigent.ts). Her har hvert stykke bare de lagene det trenger, så filene blir små nok til mobil.
"""
import json
import subprocess
from itertools import combinations

import numpy as np

import lag as V
from lag import ROT, SR, L, Stykke
from lyd import NAVN, T, db, filt, romklang

UT = ROT / 'public/audio/taakelandet'
SPILL = ROT / 'src/features/taakelandet'
RATE = 24000
HALE = 2.6
# Fila begynner litt før taktstreken. Strykere og horn bruker tid på å komme i gang, så de må sette an tidligere enn harpa
FORSLAG = .2
LUFS = -20.0

V.INS.update(
    floyte=(0, 73, .5, -.2), klarinett=(0, 71, .46, .2), englesk=(0, 69, .42, .12), celesta=(0, 8, .46, .3), klang=(0, 9, .2, .35),
    kalimba=(0, 108, .7, .25), vibra=(0, 11, .4, -.2), pizz=(0, 45, .62, -.15), rask=(0, 48, .5, -.12), bratsj=(0, 41, .42, .2),
    fiolin=(0, 40, .4, -.25), skjelv=(0, 44, .42, .05), oh=(0, 53, .4, 0), gitar=(0, 24, .85, .15), gitar2=(0, 25, .5, -.3),
    trekkspill=(0, 23, .4, .12), pikkolo=(0, 72, .3, -.2), okarina=(0, 79, .42, -.15), marimba=(0, 12, .6, -.2), boks=(0, 10, .55, .2),
    tamburin=(128, 0, .4, .3), haand=(128, 0, .55, -.1), storslag=(128, 48, .7, 0), svusj=(0, 119, .5, 0), panfloyte=(0, 75, .4, -.15),
)

# ------------------------------------------------------------------ akkordene: bassen først, så tonene

KLANG = {
    'G': 'G B D', 'G9': 'G A D B', 'Gs': 'G D A', 'G/B': 'B G D', 'Am': 'A C E', 'A/G': 'G A C# E', 'Bm': 'B D F#', 'C': 'C E G', 'C9': 'C G D E',
    'D': 'D F# A', 'Ds': 'D G A', 'D7': 'D F# A C', 'Em': 'E G B', 'Em7': 'E G B D', 'Eb': 'Eb G Bb', 'F': 'F A C', 'F9': 'F A C G',
    'Gm9': 'G D A Bb', 'Eb9': 'Eb Bb F G', 'Fm': 'F Ab C', 'D7b': 'D A C F#', 'Gm': 'G Bb D', 'Gm/D': 'D G Bb', 'Cm': 'C Eb G', 'Bb': 'Bb D F', 'Dm': 'D F A', 'Ab': 'Ab C Eb', 'Ab/G': 'G Ab C Eb', 'Gq': 'G D',
}


def klasse(n):
    return (NAVN[n[0]] + n[1:].count('#') - n[1:].count('b')) % 12


def stige(ak, lav=40):
    """Tonene fra bassen og oppover, med luft over bassen så det ikke blir grums."""
    kl = [klasse(x) for x in KLANG[ak].split()]
    b = next(x for x in range(lav, lav + 12) if x % 12 == kl[0])
    return [b] + [x for x in range(b + 7, b + 44) if x % 12 in kl]


def ledd(ak):
    """«G Em>D C»: én akkord i hver takt, og > skifter midt i takten."""
    return [a.split('>') for a in ak.split()]


# ------------------------------------------------------------------ byggeklossene i akkompagnementet

def arp(ins, monster, v, lav=40, heng=1.6, opp=0, trykk=6):
    """Brutte akkorder. Hvert tall er et trinn på stigen, - er pause, 0+3 er to toner sammen. Takter skilles med |."""
    takter = [m.split() for m in monster.split('|')]

    def f(s, ak, takt):
        alle = ledd(ak)
        for k, a in enumerate(alle):
            m = takter[k % len(takter)]
            steg = takt / len(m)
            for i, c in enumerate(m):
                if c == '-':
                    continue
                j = i * len(a) // len(m)
                t = stige(a[j], lav)
                neste = a[j + 1] if j + 1 < len(a) else alle[(k + 1) % 8][0]
                blir = [klasse(x) for x in KLANG[neste].split()]
                for q in c.split('+'):
                    x = t[int(q)]
                    d = max(steg * 1.1, heng)
                    if x % 12 not in blir:  # toner som ikke passer i den neste akkorden, slippes når den kommer
                        d = min(d, (j + 1) * takt / len(a) - i * steg + .06)
                    s.n(k * takt + i * steg, d, ins, [x + opp], v + (trykk if i == 0 else 0) - (3 if i % 2 else 0))
    return f


def fra(takt_nr, *f):
    """Kommer først inn i denne takten (0 er den første)."""
    def g(s, ak, takt):
        s2 = Stykke(s.b, s.slutt)
        s2.r = s.r
        sammen(*f)(s2, ak, takt)
        for ins, no in s2.noter.items():
            s.noter.setdefault(ins, []).extend(n for n in no if n[0] >= takt_nr * takt * s.b - .01)
    return g


def bass(ins, v, lav=28, monster='0'):
    """Grunntonen, lang. Mønsteret deler takten: 0 er grunntonen, 1 er kvinten, - lar den ligge."""
    def f(s, ak, takt):
        m = monster.split()
        for k, a in enumerate(ledd(ak)):
            for i, c in enumerate(m):
                if c == '-':
                    continue
                n = next((j for j in range(i + 1, len(m)) if m[j] != '-'), len(m)) - i
                b = stige(a[i * len(a) // len(m)], lav)
                s.n(k * takt + i * takt / len(m), n * takt / len(m) * 1.03, ins, [b[0] if c == '0' else b[1]], v)
    return f


def satt(ins, v, antall=3, lav=53, hoy=72, opp=0):
    """Myke akkorder der hver stemme går kortest mulig vei, og toner som er felles, blir liggende."""
    def f(s, ak, takt):
        forrige, ligger = None, {}
        slag = [(k * takt + j * takt / len(a), takt / len(a), x) for k, a in enumerate(ledd(ak)) for j, x in enumerate(a)]
        for t, d, a in slag:
            kl = [klasse(x) for x in KLANG[a].split()]
            alle = [x for x in range(lav, hoy + 1) if x % 12 in kl]

            def pris(c):
                p = 0 if forrige is None else sum(abs(x - y) for x, y in zip(c, forrige)) * 1.0
                p += 5 * (len(kl) - len({x % 12 for x in c}) if antall >= len(kl) else 0)
                p += sum(4 for x, y in zip(c, c[1:]) if y - x < 3) + sum(2 for x, y in zip(c, c[1:]) if y - x > 9)
                return p + abs(np.mean(c) - (lav + hoy) / 2) * .35
            c = min(combinations(alle, antall), key=pris)
            for x in list(ligger):
                if x not in c:
                    s.n(ligger[x], t - ligger[x] + .12, ins, [x + opp], v)
                    del ligger[x]
            for x in c:
                ligger.setdefault(x, t)
            forrige = c
        for x, t0 in ligger.items():
            s.n(t0, 8 * takt - t0 + .2, ins, [x + opp], v)
    return f


def linje(ins, mel, v, opp=0, bind=1.03):
    """En motstemme som er skrevet ut."""
    return lambda s, ak, takt: syng(s, ins, mel, v, opp, bind)


def puls(ins, v, antall, lav=40, trinn=(0,), kort=.8, tung=(0,)):
    """Gjentatte korte toner som driver framover."""
    def f(s, ak, takt):
        d = takt / antall
        for k, a in enumerate(ledd(ak)):
            for i in range(antall):
                t = stige(a[i * len(a) // antall], lav)
                s.n(k * takt + i * d, d * kort, ins, [t[j] for j in trinn], v + (14 if i in tung else 0))
    return f


def slagverk(ins, note, monster, v=70):
    """X hardt, x lett, o så vidt, . pause. Takter skilles med |."""
    takter = [m.strip() for m in monster.split('|')]
    kraft = dict(X=1.0, x=.68, o=.42)

    def f(s, ak, takt):
        for k in range(8):
            m = takter[k % len(takter)]
            for i, c in enumerate(m):
                if c in kraft:
                    s.n((k + i / len(m)) * takt, 1.5, ins, [note], int(v * kraft[c]))
    return f


def lop(ins, fra, takter, v, opp=0, steg=.25, skala='G A B C D E F#', ned=False, til=None):
    """Et løp opp (eller ned) skalaen, som ender på taktstreken."""
    kl = [klasse(x) for x in skala.split()]
    toner = [x for x in range(24, 108) if x % 12 in kl]

    def f(s, ak, takt):
        i0 = min(range(len(toner)), key=lambda i: abs(toner[i] - T(fra)[0]))
        n = int(takter * takt / steg)
        t0 = (til if til is not None else takter) * takt - n * steg
        for i in range(n):
            s.n(t0 + i * steg, steg * 3, ins, [toner[i0 + (-i if ned else i)] + opp], int(v * (.55 + .45 * i / n)))
    return f


def toner(ins, *liste):
    """Enkelttoner: (takt, lengde i slag, toner, styrke)."""
    return lambda s, ak, takt: [s.n(t * takt, d, ins, x, v) for t, d, x, v in liste]


# Disse spiller som folkemusikere: små forslag og triller på tonene de vil løfte fram
FOLK = {'fele', 'floyte', 'panfloyte', 'pikkolo', 'okarina', 'trekkspill', 'hakkebrett'}


def pynt(hoyder, x, d, i):
    """Tonene i pynten, før selve tonen. Bare nabotoner som alt finnes i melodien, så skalaen holder."""
    over = [y for y in hoyder if 0 < y - x <= 2]
    if d < 1 or not over or i % 3 == 1:
        return []
    return [x, over[0]] if d >= 2 else over[:1]


def bordun(ins, v, monster, tone=('G3', 'D4')):
    """De åpne strengene på fela, som får lyde under alt. X hardt, x lett, . pause. Takter skilles med |."""
    takter = [m.strip() for m in monster.split('|')]

    def f(s, ak, takt):
        for k in range(8):
            m = takter[k % len(takter)]
            for i, c in enumerate(m):
                if c != '.':
                    n = next((j for j in range(i + 1, len(m)) if m[j] != '.'), len(m)) - i
                    s.n((k + i / len(m)) * takt, n * takt / len(m) * .92, ins, [T(q)[0] for q in tone], v if c == 'X' else int(v * .7))
    return f


def syng(s, ins, linje_, v, opp=0, bind=1.02):
    """Som s.mel, men med form: melodien blir sterkere når den stiger, og slipper seg ned på slutten av hver frase."""
    alle = [w.split(':') for w in linje_.replace('|', ' ').split()]
    hoyde = [T(a)[0] for a, _ in alle if a != '-']
    snitt, t = np.mean(hoyde), 0
    hoyder = sorted(set(hoyde))
    for i, (a, d) in enumerate(alle):
        d = float(d)
        if a != '-':
            x = T(a)[0]
            slutter = i + 1 == len(alle) or alle[i + 1][0] == '-'
            g = v + .9 * (x - snitt) + (3 if d >= 2 else -3 if d <= .5 else 0) - (6 if slutter else 0)
            foran = pynt(hoyder, x, d, i) if ins in FOLK else []
            kort = .075 / s.b
            for j, y in enumerate(foran):
                s.n(t + j * kort, kort * 1.1, ins, [y + opp], int(np.clip(g - 10, 20, 120)))
            s.n(t + len(foran) * kort, d * bind - len(foran) * kort, ins, [x + opp], int(np.clip(g, 20, 120)))
        t += d
    return t


def sammen(*f):
    def g(s, ak, takt):
        for x in f:
            x(s, ak, takt)
    return g


# ------------------------------------------------------------------ temaet

A = 'G4:1.5 G4:.5 A4:1 | D5:3 | C5:1.5 B4:.5 G4:1 | A4:3 | G4:1.5 G4:.5 A4:1 | E5:3 | D5:1.5 B4:.5 A4:1 | G4:3'
B = 'B4:1.5 B4:.5 C5:1 | D5:3 | E5:1.5 D5:.5 B4:1 | A4:3 | G4:1.5 G4:.5 A4:1 | G5:3 | F#5:1.5 E5:.5 D5:1 | G4:3'
HA = 'G Bm C>C>Em D Em C D G'
HB = 'Em>Em>Am G/B C>C>Em D Em C D G'
# Toppen: det siste spranget lander på en akkord ingen venter (Eb), og derfra går det trinn for trinn opp til lyset
TOPP = 'B4:1.5 B4:.5 C5:1 | D5:3 | E5:1.5 D5:.5 B4:1 | A4:2 F#4:1 | G4:1.5 G4:.5 A4:1 | G5:3 | F5:1 G5:1 A5:1 | B5:3'
HT = 'Em>Em>Am G/B C>C>Em D C Eb F G'
# Bare tilløpet og spranget, og så hvile
RO = 'G4:1.5 G4:.5 A4:1 | D5:3 | -:3 | -:3 | G4:1.5 G4:.5 A4:1 | E5:3 | -:3 | -:3'


# Disse lagene er skrevet som akkompagnement. De andre er melodien
FLATER = ('bunn', 'fyll', 'puls', 'kamp')
# Disse høres bare når du løper eller slåss, så de er ikke med når styrken måles
EKSTRA = ('puls', 'kamp')
# En kamp er like alvorlig i en stille bit
JEVNT = '7 7 7 7 7 7 7 7'


class Stk:
    """takt: slag i takten. slag: sekunder per slag. deler: navn -> dict(mel, ak, bunn, fyll, tema, svar, kurve)."""

    def __init__(self, takt, slag, deler, lag_, klang=2.6, lys=.8, maal=None, dybde=.25, kbit=40):
        self.takt, self.slag, self.deler, self.lag_ = takt, slag, deler, lag_.split()
        self.klang, self.lys, self.maal, self.dybde, self.kbit = klang, lys, maal or {}, dybde, kbit

    def noter(self, navn, hva, nr):
        d = self.deler[navn]
        s = Stykke(self.slag, 8 * self.takt * self.slag + HALE, 40 + nr)
        if hva in FLATER:
            d[hva](s, d['ak'], self.takt)
        else:
            for ins, opp, v, bind in d[hva]:
                syng(s, ins, d['mel'], v, opp, bind)
        return s


def drakt(felles, **biter):
    return {n.replace('_', '-'): felles | d for n, d in biter.items()}


STYKKER = {}

# --------------------------------------------- dag: åpen eng, harpe og treblås, og god plass mellom tonene
STYKKER['dag'] = Stk(3, .74, drakt(
    dict(mel=A, ak=HA, bunn=arp('harpe', '0 2 3 4 3 2 | 0 2 3 5 - -', 46), tema=[('floyte', 0, 62, 1.03)], svar=[('klarinett', -12, 66, 1.04)],
         fyll=sammen(satt('stryk', 30, 3, 55, 72), bass('bass', 32, 36)), kurve='5 5 5 5 5 6 5 4'),
    tema_a={},
    tema_b=dict(mel=B, ak=HB, bunn=arp('harpe', '0 2 3 4 5 4 | 0 3 4 5 - -', 46),
                fyll=sammen(satt('stryk', 32, 3, 55, 72), bass('bass', 33, 36), linje('horn', 'G3:3 | B3:3 | C4:3 | D4:2 C4:1 | B3:3 | C4:2 E4:1 | D4:3 | B3:3', 46)),
                kurve='5 5 5 5 6 7 6 4'),
    # Bekken og stien: en ny melodi som går nedover i små steg
    side_a=dict(mel='D5:2 B4:1 | C5:1 B4:1 A4:1 | B4:2 G4:1 | D4:3 | E4:1 G4:1 B4:1 | A4:2 C5:1 | B4:1 A4:1 F#4:1 | G4:3', ak='G Am Em G C Am D G',
                bunn=arp('harpe', '0 2 3 - 4 - | 0 3 4 - 2 -', 46), tema=[('klarinett', 0, 60, 1.03)], svar=[('floyte', 0, 60, 1.03)],
                fyll=sammen(satt('stryk', 28, 3, 53, 70), bass('bass', 32, 36)), kurve='5 5 5 4 5 5 5 4'),
    # Det ukjente: akkorden på andre trinn (A over g) er lyden av å se noe nytt der framme
    side_b=dict(mel='B4:2 D5:1 | C#5:2 A4:1 | B4:1 A4:1 G4:1 | A4:3 | G4:1 B4:1 E5:1 | D5:2 C5:1 | B4:1 A4:2 | G4:3', ak='G A/G G A/G Em C>Am D G',
                bunn=arp('harpe', '0 2 4 5 4 2 | 0 2 4 6 - -', 44), tema=[('floyte', 0, 60, 1.03)], svar=[('klarinett', 0, 56, 1.03)],
                fyll=sammen(satt('stryk', 30, 3, 55, 74), linje('celesta', '-:3 | -:1 E6:1 C#6:1 | -:3 | -:1 A5:1 E6:1 | -:3 | -:3 | -:3 | -:1 D6:1 B5:1', 40, 0, 1.6)), kurve='4 5 5 5 5 6 5 4'),
    # Basen ved Elva: en springleik på fele, og vannet renner i harpa hele tida
    elva=dict(mel='G4:.5 B4:.5 D5:1 B4:1 | C5:.5 E5:.5 D5:1 B4:1 | C5:.5 B4:.5 A4:1 C5:1 | B4:.5 A4:.5 G4:2 | G4:.5 B4:.5 D5:1 G5:1 | F#5:.5 E5:.5 D5:1 B4:1 | C5:.5 B4:.5 A4:1 F#4:1 | G4:3', ak='G C>G Am G G D>G Am>D G',
              bunn=arp('harpe', '0 2 3 4 3 2 | 0 3 4 5 4 3', 46), tema=[('fele', 0, 58, .98)], svar=[('floyte', 0, 60, 1.03)],
              fyll=sammen(satt('stryk', 30, 3, 55, 72), bass('bass', 32, 36), arp('kalimba', '- 4 - 5 - 4 | - - 5 - 4 -', 42, heng=1.5)), kurve='5 5 5 5 5 6 5 4'),
    # Basen i Åsene: et horn som roper over bakketoppene
    aasene=dict(mel='D5:1.5 E5:.5 D5:1 | B4:2 G4:1 | A4:1.5 B4:.5 C5:1 | B4:3 | D5:1.5 E5:.5 G5:1 | F#5:2 D5:1 | E5:1 D5:.5 C5:.5 A4:1 | G4:3', ak='G Em D7 G G D C>D G',
                bunn=sammen(arp('gitar', '0 2 3 4 3 2 | 0 2 3 5 3 2', 50), arp('pizz', '0 - 1', 46, 28, 1.2)), tema=[('horn', -12, 72, 1.02)], svar=[('klarinett', 0, 58, 1.03)],
                fyll=sammen(satt('stryk', 30, 3, 55, 72), bass('bass', 32, 36)), kurve='5 5 5 5 6 6 5 4'),
    stille=dict(mel=RO, ak='G9 G9 C9 C9 Em7 C9 C9 Ds', bunn=arp('harpe', '0 - 2 - 3 - | - - 4 - - -', 44, heng=3), tema=[('klarinett', 0, 52, 1.05)], svar=[('floyte', 0, 50, 1.05)],
                fyll=sammen(satt('stryk', 24, 3, 55, 74), linje('celesta', '-:3 | -:3 | G5:1.5 G5:.5 A5:1 | D6:3 | -:3 | -:3 | G5:1.5 G5:.5 A5:1 | D6:3', 40, 0, 1.8)), kurve='4 4 3 3 4 4 3 3'),
), 'bunn tema svar fyll', 3.0, .75, dict(bunn=.62, tema=.9, svar=.9, fyll=.55))

# --------------------------------------------- sveve: tilløpet i første takt, og så løfter alt på én gang
VINGE = sammen(puls('rask', 50, 6, 40, (2,), .95, (0, 3)), arp('bratsj', '1 2 3 4 3 2', 50, heng=.5))
STYKKER['sveve'] = Stk(3, .575, drakt(
    dict(mel=A, ak=HA, kurve='7 7 7 7 7 7 7 7', fyll=satt('stryk', 40, 4, 55, 76)),
    # Første takt er bare sus, harpe og tilløpet. På neste ener er hele orkesteret der
    bygg=dict(kbit=56,
        bunn=sammen(lop('harpe', 'G2', 1, 84, steg=.125, skala='G A B D E'), toner('storslag', (0, 3, [49], 30), (1, 5, [49], 88), (1, 5, [36], 96), (5, 5, [36], 84), (5, 4, [49], 54)),
                    toner('pauke', *[(.5 + i / 12, .4, 'D3', 34 + 9 * i) for i in range(6)], (1, 3, 'G2', 92), (3, 2, 'D3', 70), (5, 2, 'C3', 84), (7, 2, 'G2', 80)),
                    fra(1, arp('rask', '0 2 3 4 3 2', 62, heng=.5), arp('bratsj', '1 2 3 2 3 2', 54, heng=.5), bass('bass', 66), bass('cello', 58, 40))),
        tema=[('horn', -12, 92, 1.0), ('rask', 0, 66, 1.02), ('horn', 0, 58, 1.0)],
        fyll=sammen(fra(1, satt('stryk', 52, 4, 55, 76), satt('kor', 42, 3, 60, 79), satt('skjelv', 34, 3, 67, 84)), toner('svusj', (.0, 3, [72], 80)),
                    linje('trombone', '-:3 | B3:3 | C4:2 E4:1 | D4:2 C4:1 | B3:2 A3:1 | G3:2 C4:1 | D4:2 F#4:1 | G4:3', 58),
                    linje('floyte', '-:3 | -:1 D5:.25 E5:.25 F#5:.25 G5:.25 A5:.5 B5:.5 | G5:3 | -:1 A5:.25 B5:.25 C6:.25 D6:.25 F#5:1 | G5:3 | -:1 E5:.25 F#5:.25 G5:.25 A5:.25 C6:1 | B5:3 | D6:3', 56)),
        kurve='2-4 9 8 8 8-9 9 8 7-8'),
    # Det tredje spranget er det største
    topp=dict(mel=TOPP, ak=HT, kbit=56,
        bunn=sammen(arp('rask', '0 2 3 4 3 2', 66, heng=.5), arp('bratsj', '1 2 3 2 3 2', 56, heng=.5), arp('harpe', '0 2 3 4 5 6', 66), bass('bass', 70), bass('cello', 62, 40),
                    toner('storslag', (0, 3, [36], 70), (4 + .34, 3, [49], 40), (5, 6, [49], 104), (5, 5, [36], 104), (6, 4, [36], 90), (7, 6, [49], 92), (7, 5, [36], 100)),
                    toner('pauke', (0, 2, 'E2', 70), (2, 2, 'C3', 70), *[(4 + i / 12, .4, 'G2', 40 + 5 * i) for i in range(12)], (5, 3, 'Eb3', 100), (6, 3, 'F2', 96), (7, 1, 'G2', 104), (7.34, 1, 'D3', 80), (7.67, 1, 'G2', 90))),
        tema=[('horn', -12, 98, 1.0), ('rask', 0, 76, 1.02), ('fiolin', 0, 62, 1.02), ('trompet', -12, 66, 1.0), ('oh', 0, 84, 1.03)],
        fyll=sammen(satt('stryk', 58, 4, 55, 79), satt('kor', 54, 4, 58, 82), linje('trombone', 'E3:3 | G3:3 | E3:2 G3:1 | F#3:3 | E3:3 | Eb4:3 | F4:3 | G4:3', 70),
                    lop('klang', 'D5', .67, 60, steg=.25, skala='G A B C D E', til=5), linje('floyte', '-:3 | -:3 | -:3 | -:1 A5:.25 B5:.25 C6:.25 D6:.25 E6:.25 F#6:.25 G6:.5 | -:3 | Bb5:1 G5:1 Bb5:1 | C6:3 | D6:3', 60)),
        kurve='6 7 7 6 6-8 9 9 9'),
    # Høyt over landet. Alt faller bort, og bare lufta er igjen
    stille=dict(mel='D5:3 | -:3 | G4:1.5 G4:.5 A4:1 | E5:3 | D5:2 B4:1 | A4:3 | G4:1.5 G4:.5 A4:1 | D5:3', ak='G9 G9 C9 C9 Em7 Em7 C9 D',
        bunn=sammen(arp('harpe', '0 2 3 4 5 4 | 2 3 4 6 5 4', 52), bass('cello', 38, 40)), tema=[('floyte', 0, 66, 1.05)],
        fyll=sammen(satt('kor', 40, 4, 58, 79), satt('stryk', 32, 3, 55, 74)), kurve='6 5 5 5 5 5 5 5'),
    # Til lange turer: temaet lett og lyst
    tema_a=dict(bunn=sammen(arp('rask', '- 2 3 4 3 2', 50, heng=.5), arp('harpe', '0 2 3 4 3 2', 58), bass('bass', 50)),
        tema=[('fiolin', 0, 62, 1.04), ('floyte', 0, 60, 1.04)], fyll=sammen(satt('stryk', 40, 3, 55, 76), linje('horn', 'G3:3 | B3:3 | C4:2 E4:1 | D4:3 | B3:2 A3:1 | G3:2 C4:1 | D4:3 | D4:3', 58)), kurve='6 6 6 6 7 7 6 6'),
), 'bunn tema fyll', 3.0, .85, dict(bunn=.75, tema=1.3, fyll=.75), dybde=.12)


# --------------------------------------------- natt: de samme tonene, men over molakkorder. Klokkespill og dype strykere
STYKKER['natt'] = Stk(3, .92, drakt(
    dict(mel=A, ak='Em Bm C D Em Am Bm Em', bunn=sammen(arp('harpe', '0 - 2 - 3 - | - - 4 - - -', 40, heng=2.6), bass('cello', 34, 40)),
         tema=[('celesta', 12, 54, 1.15)], fyll=sammen(satt('oh', 34, 3, 55, 72), satt('stryk', 26, 3, 52, 69)), kurve='5 5 5 5 5 6 5 4'),
    tema_a={},
    tema_b=dict(mel=B, ak='G>G>C G/B C>C>Em Am Em C Bm Em', bunn=sammen(arp('harpe', '0 - 2 - 4 - | - - 3 - 5 -', 40, heng=2.6), bass('cello', 34, 40)),
                tema=[('celesta', 0, 58, 1.15), ('floyte', -12, 40, 1.03)], kurve='4 5 5 5 5 6 5 4'),
    # Klarinetten alene, langt nede
    stille=dict(mel='E4:3 | G4:2 F#4:1 | E4:3 | -:3 | D4:2 G4:1 | A4:2 G4:1 | E4:3 | -:3', ak='Em7 Em7 C9 C9 G9 D>D>G Em7 Em7',
                bunn=sammen(arp('harpe', '0 - - - 3 - | - - 4 - - -', 38, heng=3), bass('cello', 30, 40)), tema=[('klarinett', 0, 48, 1.04)],
                fyll=sammen(satt('stryk', 26, 3, 52, 71), linje('celesta', '-:3 | -:3 | G5:1.5 G5:.5 A5:1 | D6:3 | -:3 | -:3 | -:1 B5:1 A5:1 | G5:3', 40, 0, 1.8)), kurve='5 5 4 4 5 5 4 3'),
), 'bunn tema fyll', 3.6, .6, dict(bunn=.6, tema=1.05, fyll=.55))

# --------------------------------------------- by: temaet som dans. To takter er blitt til én
TROMME = sammen(slagverk('haand', 64, 'X..x..|X..x.x', 62), slagverk('haand', 62, '..o..o|..o.o.', 60))
BYMEL = dict(
    a='G4:1 G4:1 A4:1 D5:3 | C5:2 B4:1 G4:3 | G4:1 G4:1 A4:1 E5:3 | D5:2 B4:1 A4:3 | G4:1 G4:1 A4:1 D5:2 D5:1 | E5:1 D5:1 C5:1 G4:3 | C5:2 B4:1 A4:2 F#4:1 | G4:5 -:1',
    b='B4:1 B4:1 C5:1 D5:2 B4:1 | E5:2 D5:1 B4:3 | C5:2 B4:1 A4:2 G4:1 | A4:3 D4:3 | G4:1 G4:1 A4:1 G5:3 | F#5:2 E5:1 D5:3 | E5:1 D5:1 B4:1 A4:2 F#4:1 | G4:5 -:1',
    c='D5:1 B4:1 G4:1 D5:1 B4:1 G4:1 | E5:2 D5:1 C5:3 | C5:1 A4:1 F#4:1 C5:1 A4:1 F#4:1 | D5:2 C5:1 B4:3 | D5:1 B4:1 G4:1 D5:1 B4:1 G4:1 | E5:2 F#5:1 G5:3 | F#5:1 E5:1 D5:1 C5:1 A4:1 F#4:1 | G4:5 -:1',
    d='E5:2 B4:1 G4:2 B4:1 | A4:3 B4:3 | C5:2 G4:1 E4:2 G4:1 | D4:6 | E4:2 G4:1 C5:2 E5:1 | D5:2 C5:1 B4:3 | A4:1 B4:1 C5:1 A4:1 F#4:1 A4:1 | G4:5 -:1')
STYKKER['by'] = Stk(6, .2, drakt(
    dict(bunn=sammen(arp('lutt', '0 3 2 4 3 2 | 0 3 2 4 5 4', 62, heng=2), arp('pizz', '0 - - 1 - -', 58, 28, 1.4), TROMME), tema=[('blokk', 12, 66, .96)], svar=[('fele', 0, 64, .98), ('hakkebrett', 0, 50, 1.4)],
         fyll=sammen(satt('stryk', 34, 3, 55, 72), arp('hakkebrett', '- 3 4 - 4 3', 46, heng=1.5), slagverk('tamburin', 54, 'o.xo.x', 52)), kurve='7 7 7 7 7 7 7 7'),
    tema_a=dict(mel=BYMEL['a'], ak='G C>G C D G C D7 G'),
    tema_b=dict(mel=BYMEL['b'], ak='G Em>G Am D Em>C D Em>D G', svar=[('klarinett', 0, 64, .98)]),
    side_a=dict(mel=BYMEL['c'], ak='G C D7 G G C D7 G', tema=[('fele', 0, 62, .94)], svar=[('blokk', 12, 62, .94)]),
    # Et mørkere vers, bare lutt, bass og sang
    side_b=dict(mel=BYMEL['d'], ak='Em Bm C G C G D7 G', bunn=sammen(arp('lutt', '0 2 3 4 3 2', 62, heng=2), arp('pizz', '0 - - 1 - -', 56, 28, 1.4), slagverk('haand', 64, 'x.....|x..o..', 60)),
                tema=[('klarinett', 0, 62, .98)], svar=[('fele', 0, 58, 1.0)], kurve='6 6 6 6 6 6 7 7'),
), 'bunn tema svar fyll', 1.8, .7, dict(bunn=.8, tema=1.2, svar=1.2, fyll=.6))

# --------------------------------------------- fare: det samme temaet i moll. Det andre spranget (a-ess) er blitt skummelt
FA = 'G4:1.5 G4:.5 A4:2 | D5:4 | C5:1.5 Bb4:.5 G4:2 | A4:4 | G4:1.5 G4:.5 A4:2 | Eb5:4 | D5:1.5 Bb4:.5 A4:2 | G4:4'
FB = 'Bb4:1.5 Bb4:.5 C5:2 | D5:4 | Eb5:1.5 D5:.5 Bb4:2 | A4:4 | G4:1.5 G4:.5 A4:2 | G5:4 | F5:1.5 Eb5:.5 D5:2 | G4:4'
JAG = sammen(puls('cello', 58, 8, 40, kort=.75, tung=(0, 3, 6)), puls('bass', 56, 8, 28, kort=.7, tung=(0, 3, 6)))
STYKKER['fare'] = Stk(4, .4, drakt(
    dict(bunn=sammen(JAG, slagverk('taiko', 45, 'X..x..X.|X..x..Xx|X..x..X.|X.xX.xXx', 88), slagverk('storslag', 36, 'X.......', 84)), tema=[('horn', -12, 92, 1.0), ('trombone', -12, 64, 1.0)],
         fyll=sammen(satt('skjelv', 50, 3, 55, 72), puls('rask', 50, 8, 52, (1, 2), .5, (0, 3, 6)), slagverk('haand', 41, '..x.x..x', 70)), kurve='7 7 7 7 7 8 8 7'),
    # Trommene kommer først, og hornene roper bare de tre første tonene
    trommer=dict(mel='-:4 | -:4 | G4:.5 G4:.5 A4:1 D5:2 | -:4 | -:4 | -:4 | G4:.5 G4:.5 A4:1 Eb5:2 | D5:4', ak='Gm Gm Gm Gm Gm Gm Cm D', bunn=sammen(slagverk('taiko', 45, 'X..x..X.|X..x..Xx|X..X..X.|x.x.X.X.', 94), slagverk('storslag', 36, 'X...X...', 88), fra(2, JAG)), kurve='8 7 7 7 7 7 8 9'),
    tema_a=dict(mel=FA, ak='Gm>D Gm Eb D Gm>F Cm D Gm'),
    tema_b=dict(mel=FB, ak='Gm>Cm Bb Eb D Gm>F Eb Bb Gm', fyll=sammen(satt('skjelv', 54, 3, 55, 74), linje('trompet', '-:4 | -:4 | -:2 G4:1 F4:1 | F#4:4 | -:4 | Bb4:4 | Bb4:2 F4:2 | G4:4', 54), slagverk('haand', 41, '..x.x..x', 70), slagverk('storslag', 49, '........|X.......|........|........|........|X.......|........|........', 60)), kurve='7 7 7 7 7-8 9 8 7'),
    # Alt trekker seg sammen: bare hjerteslag og bass
    side_a=dict(mel='G3:2 Bb3:2 | A3:4 | G3:2 C4:2 | Bb3:2 A3:2 | G3:2 Bb3:2 | D4:4 | Eb4:2 D4:1 C4:1 | D4:4', ak='Gm D Cm Gm>D Gm Gm Cm>Dm D', bunn=sammen(slagverk('taiko', 45, 'X.x.....|X.x.....|X.x...x.|X.x.X.X.', 84), puls('bass', 58, 4, 28, kort=.8), fra(4, puls('cello', 54, 8, 40, kort=.7, tung=(0, 3, 6)))),
                tema=[('cello', 0, 84, 1.0), ('fagott', 0, 64, 1.0)], kurve='5 5 5 6 6 7 7 8'),
), 'bunn tema fyll', 1.7, .7, dict(bunn=.95, tema=.85, fyll=.6), dybde=.1)

# --------------------------------------------- hule: nesten ingenting. En dyp tone, og enkelte klanger som drypper
def drypp(ins, v, froe, antall, skala, lav, hoy):
    """Enkelttoner på ujevne steder, aldri to like etter hverandre."""
    def f(s, ak, takt):
        r = np.random.default_rng(froe)
        tid = np.sort(r.choice(np.arange(8 * takt * 2 - 2), antall, replace=False)) / 2
        x0 = None
        for t in tid:
            kl = [klasse(x) for x in KLANG[ledd(ak)[int(t // takt)][0]].split()]
            mulig = [x for x in range(lav, hoy) if x % 12 in kl and x % 12 in [klasse(y) for y in skala.split()]]
            x = r.choice([x for x in mulig if x != x0] or mulig)
            s.n(t, 4, ins, [int(x)], int(v * r.uniform(.6, 1)))
            x0 = x
    return f


STYKKER['hule'] = Stk(4, .8, drakt(
    dict(tema=[('englesk', -12, 58, 1.05)], kurve='6 6 6 6 6 6 6 6'),
    tema_a=dict(mel='-:4 | G4:2 G4:1 A4:1 | D5:4 | -:4 | -:4 | C5:1.5 Bb4:.5 G4:2 | A4:4 | -:4', ak='Gq Gq Gm Gm Ab/G Cm D Gq', bunn=sammen(bass('bass', 58), bass('cello', 38, 40), drypp('kalimba', 60, 3, 11, 'G A Bb C D Eb', 67, 91), drypp('vibra', 40, 8, 6, 'G Bb C D', 55, 74))),
    stille=dict(mel='-:4 | -:4 | D5:2 C5:2 | Bb4:4 | -:4 | -:4 | C5:2 Bb4:1 A4:1 | G4:4', ak='Gm Gm Ab/G Gm Cm Cm Gm>D Gm', tema=[('klarinett', -12, 50, 1.05)], bunn=sammen(bass('bass', 56), satt('oh', 30, 2, 48, 62), drypp('kalimba', 56, 5, 9, 'G A Bb C D Eb', 67, 91))),
    side_a=dict(mel='-:4 | G4:2 Bb4:2 | A4:4 | -:4 | G4:2 G4:1 A4:1 | Eb5:4 | D5:4 | -:4', ak='Gm Gm D D Gm Cm Gm Gq', tema=[('cello', -12, 58, 1.05)], bunn=sammen(bass('bass', 58), satt('stryk', 26, 2, 48, 62), drypp('celesta', 44, 7, 9, 'G A Bb C D Eb', 67, 91), drypp('vibra', 40, 9, 5, 'G Bb C D', 55, 74))),
), 'bunn tema', 5.5, .5, dict(bunn=.9, tema=.75), dybde=.3, kbit=40)

# --------------------------------------------- hjem: når du bygger. Lune, plukkede strenger
HJ = dict(
    a='G4:1 G4:.5 A4:.5 D5:2 | C5:1 B4:1 G4:2 | G4:1 G4:.5 A4:.5 E5:2 | D5:1 B4:1 A4:2 | G4:1 G4:.5 A4:.5 D5:1 E5:1 | D5:1 B4:1 G4:2 | A4:1.5 B4:.5 A4:1 F#4:1 | G4:3 -:1',
    b='B4:1 B4:.5 C5:.5 D5:1 B4:1 | E5:1 D5:1 B4:2 | C5:1 B4:1 A4:1 E4:1 | A4:3 D4:1 | G4:1 G4:.5 A4:.5 G5:2 | F#5:1 D5:1 B4:2 | C5:1 B4:1 A4:1 F#4:1 | G4:3 -:1',
    c='D4:1 G4:1 B4:2 | A4:1 G4:1 E4:2 | D4:1 G4:1 A4:1 B4:1 | A4:4 | E4:1 G4:1 C5:2 | B4:1 A4:1 G4:2 | E4:1 G4:1 F#4:1 A4:1 | G4:3 -:1')
STYKKER['hjem'] = Stk(4, .44, drakt(
    dict(bunn=sammen(arp('gitar', '0 2 3 4 2 3 4 3 | 0 2 3 5 4 3 2 3', 52, heng=1.6), arp('pizz', '0 - 1 -', 50, 28, 1.2)), tema=[('klarinett', 0, 58, 1.0)],
         fyll=sammen(satt('stryk', 28, 3, 55, 71), arp('kalimba', '- - 4 - - 5 - 4 | - 4 - - 5 - - -', 46, heng=1.5)), kurve='6 6 6 6 6 6 6 6'),
    tema_a=dict(mel=HJ['a'], ak='G C C D G Em D G'),
    tema_b=dict(mel=HJ['b'], ak='G Em Am D Em Bm D7 G', tema=[('floyte', 0, 58, 1.0)]),
    side_a=dict(mel=HJ['c'], ak='G C G D C Em C>D G', tema=[('gitar2', 0, 76, 1.1), ('kalimba', 12, 40, 1.1)], bunn=sammen(arp('gitar', '0 - 2 3 - 2 3 -', 50, heng=1.6), arp('pizz', '0 - 1 -', 48, 28, 1.2)),
                fyll=sammen(satt('stryk', 28, 3, 55, 71), linje('klarinett', '-:4 | -:4 | -:4 | -:1 F#4:1 A4:1 D5:1 | C5:4 | -:4 | -:4 | -:1 D5:1 B4:2', 46))),
), 'bunn tema fyll', 1.9, .7, dict(bunn=.75, tema=1.0, fyll=.55))


# ------------------------------------------------------------------ fra noter til lyd

PUST = {'stryk', 'kor', 'oh', 'skjelv', 'horn'}


def k_vekt(x):
    """Øret hører lyse toner bedre enn dype. Det samme filteret som LUFS bruker (BS.1770)."""
    from scipy.signal import lfilter
    x = lfilter([1.53512485958697, -2.69169618940638, 1.19839281085285], [1, -1.69065929318241, .73248077421585], x, axis=0)
    return lfilter([1, -2, 1], [1, -1.99004745483398, .99007225036621], x, axis=0)


def lufs(x):
    """Styrken i LUFS, med de samme portene som i standarden."""
    y = k_vekt(x if x.shape[1] == 2 else np.repeat(x, 2, 1) / np.sqrt(2))
    n, h = int(.4 * SR), int(.1 * SR)
    p = np.array([(y[i:i + n] ** 2).mean(0).sum() for i in range(0, max(1, len(y) - n), h)]) + 1e-12
    i = -.691 + 10 * np.log10(p)
    p = p[i > -70]
    if not len(p):
        return -99.0
    g = -.691 + 10 * np.log10(p.mean()) - 10
    p = p[-.691 + 10 * np.log10(p) > g]
    return -.691 + 10 * np.log10(p.mean())


def anslag(ins, noter, husk={}):
    """Hvor lenge instrumentet bruker på å høres, i sekunder. Så mye tidligere må det sette an."""
    x = int(np.median([n[2] for n in noter]))
    if (ins, x // 6) not in husk:
        y = V.SY.spill([(.02, 1.2, x, 70)], ins, int(1.2 * SR), np.random.default_rng(1)).mean(1)
        e = np.sqrt(np.convolve(y ** 2, np.ones(720) / 720, 'same'))
        husk[ins, x // 6] = float(np.clip(np.flatnonzero(e > e[:int(.7 * SR)].max() * .42)[0] / SR - .04, 0, FORSLAG - .02))
    return husk[ins, x // 6]


def lyd(s, st):
    n = int((s.slutt + FORSLAG) * SR)
    torr, vaat = np.zeros((n, 2)), np.zeros((n, 2))
    t = np.arange(n) / SR
    for ins, no in s.noter.items():
        f = FORSLAG - anslag(ins, no)
        x = V.SY.spill([(a + f, d, x, v) for a, d, x, v in no], ins, n, s.r)
        if ins in PUST and st.dybde:  # strykerne puster over to takter
            x = x * (1 - st.dybde + st.dybde * np.abs(np.sin(np.pi * (t - f) / (2 * st.takt * st.slag))) ** .8)[:, None]
        torr += x
        vaat += x * (.4 if ins in ('storslag', 'haand', 'tamburin', 'taiko') else 1)
    x = filt(torr, 34, 10500, 1) * .75 + romklang(vaat, st.klang, 5600) * .55
    # Mindre grums og litt mer glans, for små høyttalere
    grums = filt(filt(x, 130, None, 1), None, 380, 1)
    x = x - grums * .35 + filt(x, 1500, None, 1) * st.lys
    return x * np.minimum(1, (n - np.arange(n)) / SR / 1.0)[:, None]


def kurve(tekst, takt, n):
    """Hvor sterkt det spilles i hver av de åtte taktene, fra 0 til 9. «2-6» vokser gjennom takten."""
    t, v = [], []
    for k, q in enumerate(tekst.split()):
        a, b = (float(x) for x in (q.split('-') if '-' in q else (q, q)))
        t += [FORSLAG + k * takt + .05 - .12 * (a > 7), FORSLAG + (k + 1) * takt - .05 - .12 * (b < 5)]
        v += [a, b]
    assert len(t) == 16, tekst
    return ((np.interp(np.arange(n) / SR, t, v) / 9) ** 1.4)[:, None]


def styrke(x):
    akt = np.abs(x).max(1) > .002
    return np.sqrt((x[akt] ** 2).mean()) if akt.any() else 1


def tak(b, topp=.84):
    """Senker hele biten et lite øyeblikk der den blir for høy."""
    x = np.abs(sum(b.values())).max(1)
    steg = SR // 200
    n = len(x) // steg + 1
    p = np.pad(x, (0, n * steg - len(x))).reshape(n, steg).max(1)
    p = np.max([np.roll(p, k) for k in (-2, -1, 0, 1)], axis=0)
    ned = np.minimum(1, topp / np.maximum(p, 1e-6))
    for i in range(1, n):
        ned[i] = min(ned[i], ned[i - 1] + (1 - ned[i - 1]) * .05)
    k = np.interp(np.arange(len(x)), (np.arange(n) + .5) * steg, ned)[:, None]
    return {h: y * k for h, y in b.items()}, ned.min()


def skriv(fil, x, kbit, rate=RATE):
    subprocess.run([L.FF, '-loglevel', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', str(x.shape[1]), '-i', '-', '-map_metadata', '-1',
                    '-ar', str(rate), '-codec:a', 'libmp3lame', '-b:a', f'{kbit}k', str(fil)], input=x.astype(np.float32).tobytes(), check=True)


def lag_stykke(navn, st):
    biter = {}
    maal = dict(bunn=.6, tema=1.0, svar=1.0, fyll=.7, puls=.4, kamp=1.0) | st.maal
    for i, d in enumerate(st.deler):
        b = {h: lyd(st.noter(d, h, i), st) for h in st.lag_ if h in st.deler[d]}
        for h in b:
            b[h] = b[h] * maal[h] / styrke(b[h]) * kurve(JEVNT if h in EKSTRA else st.deler[d]['kurve'], st.takt * st.slag, len(b[h])) ** (1 if h in FLATER else .7)
        biter[d] = b
    # Hele stykket måles under ett, slik at en stille bit får være stille
    mix = np.concatenate([sum(b[h] for h in b if h != 'svar' and h not in EKSTRA)[int(FORSLAG * SR):-int(HALE * SR)] for b in biter.values()])
    g = 10 ** ((LUFS - lufs(mix)) / 20)
    kb = 0
    for d, b in biter.items():
        ekstra = {h: tak({h: x * g})[0][h] for h, x in b.items() if h in EKSTRA}
        b, ned = tak({h: x * g for h, x in b.items() if h not in EKSTRA})
        alt = sum(b[h] for h in b if h != 'svar')
        b |= ekstra
        for h, x in b.items():
            mono = h in ('tema', 'svar', 'puls')
            fil = UT / 'musikk' / f'{navn}-{d}-{h}.mp3'
            skriv(fil, x.mean(1, keepdims=True) if mono else x, 32 if mono else st.deler[d].get('kbit', st.kbit))
            kb += fil.stat().st_size / 1024
        print(f'{navn:6} {d:7} {lufs(alt):6.1f} LUFS  topp {20 * np.log10(np.abs(sum(b.values())).max()):5.1f} dB  senket {20 * np.log10(ned):4.1f}  ', ' '.join(f'{h} {db(x):.0f}' for h, x in b.items()))
    print(f'{navn:6} {len(biter)} biter à {8 * st.takt * st.slag:.1f} s, {kb:.0f} kB')


def plan(stk):
    """Det spillet må vite. En bit kan mangle noen av lagene, og da står det i `mangler`."""
    p = dict(takt=round(stk.takt * stk.slag, 4), slag=stk.takt, deler=list(stk.deler), lag=stk.lag_)
    m = {d: [h for h in stk.lag_ if h not in b] for d, b in stk.deler.items()}
    return p | ({'mangler': {d: h for d, h in m.items() if h}} if any(m.values()) else {})


def lag_alle(stykker):
    (UT / 'musikk').mkdir(parents=True, exist_ok=True)
    for navn, st in stykker.items():
        if not V.BARE or navn in V.BARE:
            lag_stykke(navn, st)
    fil = SPILL / 'musikkplan.json'
    fil.write_text(json.dumps(json.loads(fil.read_text()) | {n: plan(s) for n, s in stykker.items()}, indent=4) + '\n')


if __name__ == '__main__':
    lag_alle(STYKKER)
