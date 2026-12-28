"""Den dynamiske musikken i Kjøpmannen. Alt er bygd rundt ett tema, som går igjen i alle stykkene i ny drakt.

    python scripts/nettverk-lyd/musikk.py mg.sf2 [stykke ...]

Hvert stykke er delt i biter på åtte takter, og hver bit i fire lag som passer oppå hverandre:
    bunn   akkompagnementet, går alltid
    tema   melodien
    svar   den samme melodien på et annet instrument
    fyll   orkesteret: strykere, motstemme og trommer
Spillet (src/games/nettverk/dirigent.ts) setter bitene sammen på takten og blander lagene etter det som skjer.
Hver bit har en hale med klang som ligger over begynnelsen på den neste, så skjøten ikke høres.
"""
import json
import subprocess
import sys

import numpy as np

import lag
from lag import ROT, SR, Stykke, L, lysere
from lyd import T, db

UT = ROT / 'public/audio/kjopmannen/musikk'
PLAN = ROT / 'src/games/nettverk/musikkplan.json'
HALE = 3.2
RATE = 32000

# ------------------------------------------------------------------ hovedtemaet
# Skrevet i firedelt takt. Kjennetegnet er spranget opp (d-a) og de tre trinnene ned igjen (c-b-a).

TEMA_A = 'D4:2 A4:2 | C5:1 B4:1 A4:2 | G4:1 A4:1 B4:1 G4:1 | A4:4 | F4:2 A4:2 | G4:1 F4:1 E4:2 | E4:1 D4:1 C4:2 | D4:4'
TEMA_B = 'A4:2 D5:2 | E5:1 D5:1 C5:2 | B4:1 C5:1 D5:1 B4:1 | A4:4 | F4:1 G4:1 A4:2 | C5:2 B4:1 G4:1 | A4:1 G4:1 F4:1 E4:1 | D4:4'
MOLL = (TEMA_A, 'Dm Am G Dm F C C Dm', TEMA_B, 'Dm C G Am F C Dm Dm')
# Lyst: dur, men fortsatt med den gamle senkede tonen (c)
LYS = (TEMA_A.replace('F4', 'F#4'), 'D Am G D D C C D', TEMA_B.replace('F4', 'F#4'), 'D C G D D C D D')
# Mørkt: b er senket til bb
DYP = (TEMA_A.replace('B4', 'Bb4'), 'Dm F Gm Dm F C C Dm', TEMA_B.replace('B4', 'Bb4'), 'Dm C Bb Dm F C Dm Dm')

RYTME = {
    6: {(2, 2): (3, 3), (1, 1, 2): (2, 1, 3), (2, 1, 1): (3, 2, 1), (1, 1, 1, 1): (2, 1, 2, 1), (4,): (6,)},
    3: {(2, 2): (2, 1), (1, 1, 2): (1, 1, 1), (2, 1, 1): (2, .5, .5), (1, 1, 1, 1): (1, .5, 1, .5), (4,): (3,)},
}


def rytme(linje, takt):
    """Flytter temaet fra firedelt takt til tredelt eller seksdelt."""
    if takt == 4:
        return linje
    ut = []
    for t in linje.split('|'):
        n = [w.split(':') for w in t.split()]
        ut.append(' '.join(f'{a}:{d}' for (a, _), d in zip(n, RYTME[takt][tuple(int(d) for _, d in n)])))
    return ' | '.join(ut)


def motstemme(akkorder, fra, hopp=0):
    """En rolig stemme som går til den nærmeste tonen i hver akkord. `hopp` velger en annen inngang."""
    ut, x = [], fra
    for a in akkorder.split():
        toner = [t + 12 * o for t in T(lag.AK[a]) for o in range(-3, 4)]
        x = min(toner, key=lambda t: (abs(t - x) + abs(t - fra) * .3 + hopp * (t == x) * 2))
        ut.append(x)
    return ut


# ------------------------------------------------------------------ stykkene

SKINN, HARD = 41, 54


class Suite:
    """takt: slag i takten. slag: lengden på ett slag. deler: (navn, melodi, akkorder)."""

    def __init__(self, takt, slag, deler, bunn, fyll, tema, svar, klang=2.4, fyllstyrke=1.0):
        self.takt, self.slag, self.deler = takt, slag, deler
        self.bunn, self.fyll, self.tema, self.svar = bunn, fyll, tema, svar
        self.klang, self.fyllstyrke = klang, fyllstyrke

    def lag(self, nr, hva):
        _, mel, ak = self.deler[nr]
        s = Stykke(self.slag, 8 * self.takt * self.slag + HALE, 20 + nr)
        if hva == 'bunn':
            self.bunn(s, ak, self.takt)
        elif hva == 'fyll':
            self.fyll(s, ak, self.takt)
        else:
            for ins, opp, v, bind in (self.tema if hva == 'tema' else self.svar):
                s.mel(0, ins, mel, v, opp, bind)
        return s


def tema_deler(farge, takt):
    a, ka, b, kb = farge
    return [('tema-a', rytme(a, takt), ka), ('tema-b', rytme(b, takt), kb)]


def plukk(*lag_):
    """Brutte akkorder: (instrument, mønster, styrke, steg, opp)"""
    def f(s, ak, takt):
        for ins, m, v, steg, opp in lag_:
            s.plukk(0, ak, m, ins, v, steg, opp)
    return f


def orkester(teppe=(), guide=(), tromme=None, ekstra=None):
    """teppe: (instrument, styrke, opp), guide: (instrument, startnote, styrke), tromme: (mønster, styrke)"""
    def f(s, ak, takt):
        for ins, v, opp in teppe:
            s.teppe(0, takt, ak, ins, v, opp)
        for i, (ins, fra, v) in enumerate(guide):
            for k, x in enumerate(motstemme(ak, fra, i)):
                s.n(k * takt, takt * 1.04, ins, [x], v)
        if tromme:
            s.tromme(0, 8, takt, tromme[0], v=tromme[1])
        if ekstra:
            ekstra(s, ak, takt)
    return f


def driv(ins, v, steg=.5):
    """Gjentatte toner på grunntonen og kvinten, som hjelper en alvorlig scene framover."""
    def f(s, ak, takt):
        for k, a in enumerate(ak.split()):
            for i in range(int(takt / steg)):
                s.n(k * takt + i * steg, steg * .84, ins, T(lag.AK[a])[:2], v + (8 if i % 4 == 0 else 0))
    return f


def begge(*f):
    def g(s, ak, takt):
        for x in f:
            x(s, ak, takt)
    return g


def klokker(tider, tone='D4', v=36, ins='klokke'):
    return lambda s, ak, takt: [s.n(t * takt, 6, ins, tone, v) for t in tider]


SUITER = {
    # Østersjøen: seksdelt og rolig, lutt og fløyte
    'reisen': Suite(6, .29, [*tema_deler(MOLL, 6),
        ('side-a', 'D4:2 E4:1 F4:2 G4:1 | A4:3 A4:2 G4:1 | F4:2 G4:1 E4:2 C4:1 | D4:6 | D4:2 E4:1 F4:2 G4:1 | A4:2 C5:1 B4:2 A4:1 | G4:2 F4:1 E4:2 C4:1 | D4:6', 'Dm Am C Dm Dm Am C Dm'),
        ('side-b', 'A4:2 A4:1 D5:3 | C5:2 B4:1 A4:3 | G4:2 A4:1 B4:2 G4:1 | A4:6 | F4:2 G4:1 A4:2 C5:1 | B4:2 A4:1 G4:3 | F4:2 E4:1 F4:2 G4:1 | E4:6', 'Dm Am G Am F G Dm Am')],
        plukk(('lutt', '0 1 2 3 2 1', 50, 1, 0)),
        orkester([('stryk', 34, 0)], [('cello', 50, 52), ('horn', 57, 34)], ([(0, SKINN, 1), (3, SKINN, .6)], 38)),
        [('blokk', 12, 60, 1.02)], [('fele', 0, 60, 1.02)]),
    # En stille dag: tredelt, harpe og obo
    'hverdag': Suite(3, .5, [*tema_deler(LYS, 3),
        ('side-a', 'F#4:2 G4:1 | A4:2 D4:1 | E4:1 F#4:1 G4:1 | F#4:3 | B4:2 A4:1 | G4:2 E4:1 | E4:1 F#4:1 E4:1 | D4:3', 'D D C D G Em C D'),
        ('side-b', 'A4:1 B4:1 C5:1 | B4:2 G4:1 | A4:1 F#4:1 D4:1 | E4:3 | F#4:1 G4:1 A4:1 | D5:2 B4:1 | A4:1 G4:1 E4:1 | D4:3', 'Am G D Am D G C D')],
        plukk(('harpe', '0 1 2 3 2 1', 44, .5, 0)),
        orkester([('stryk', 26, 0)], [('klokkespill', 74, 34), ('cello', 50, 46)], None, plukk(('lutt', '0 - 2', 40, 1, 0))),
        [('obo', 0, 56, 1.02)], [('lutt', 12, 66, 1.4)], 2.8),
    # Torget
    'byen': Suite(4, .285, [*tema_deler(LYS, 4),
        ('side-a', 'A4:1 A4:1 B4:1 A4:1 | F#4:1 G4:1 A4:2 | D5:1 C5:1 B4:1 A4:1 | G4:1 A4:1 F#4:2 | A4:1 A4:1 B4:1 A4:1 | F#4:1 G4:1 A4:2 | G4:1 F#4:1 E4:1 C4:1 | D4:3 -:1', 'D D G D D D C D'),
        ('side-b', 'D4:1 F#4:1 A4:1 D5:1 | C5:2 B4:1 A4:1 | B4:1 G4:1 B4:1 D5:1 | A4:3 -:1 | D5:1 C5:1 B4:1 C5:1 | A4:1 B4:1 G4:2 | F#4:1 G4:1 E4:1 C4:1 | D4:3 -:1', 'D Am G D D G C D')],
        plukk(('lutt', '0 2 1 2', 48, 1, 0)),
        orkester([('stryk', 22, 0)], [], ([(0, SKINN, .9), (2, HARD, .5), (3, HARD, .3)], 52), plukk(('bass', '0 - 1 -', 46, 1, -12), ('hakkebrett', '- 2 - 3', 44, 1, 0))),
        [('blokk', 12, 60, .92)], [('fele', 0, 58, .92), ('hakkebrett', 0, 46, .92)], 1.8),
    # En by som er blitt stor: høytidelig, med horn og klokker
    'storby': Suite(4, .5, [*tema_deler(LYS, 4),
        ('side-a', 'F#4:2 E4:1 D4:1 | E4:1 F#4:1 G4:2 | A4:2 B4:1 A4:1 | F#4:4 | G4:2 A4:1 B4:1 | C5:1 B4:1 A4:2 | G4:1 F#4:1 E4:2 | D4:4', 'D C D D G Am C D'),
        ('side-b', 'D5:2 C5:1 B4:1 | A4:2 F#4:2 | G4:1 A4:1 B4:1 C5:1 | A4:4 | D5:2 E5:1 D5:1 | C5:1 B4:1 G4:2 | F#4:1 G4:1 E4:2 | D4:4', 'G D G D D C Am D')],
        plukk(('lutt', '0 1 2 1 3 2 1 2', 46, .5, 0), ('bass', '0 - 1 -', 42, 1, 0)),
        orkester([('stryk', 38, 0)], [('horn', 57, 44), ('trompet', 66, 32)], ([(0, SKINN, 1), (1.5, SKINN, .4), (2, SKINN, .7), (3, HARD, .4)], 44), klokker((0, 4), v=34)),
        [('fele', 0, 56, 1.04), ('blokk', 12, 48, 1.02)], [('horn', 0, 60, 1.04), ('obo', 0, 48, 1.04)], 2.8),
    # Åpent hav
    'havet': Suite(3, .74, [*tema_deler(LYS, 3),
        ('side-a', 'A3:3 | D4:2 E4:1 | F#4:3 | E4:2 D4:1 | B3:3 | D4:1 E4:1 D4:1 | A3:3 | A3:3', 'D D Bm G G Em D D'),
        ('side-b', 'B3:3 | E4:2 D4:1 | F#4:2 A4:1 | G4:3 | F#4:1 E4:1 D4:1 | E4:3 | D4:3 | D4:3', 'G Em D G D Am D D')],
        plukk(('harpe', '0 1 2 3 4 2', 44, .5, 0)),
        orkester([('stryk', 36, 0)], [('horn', 57, 42), ('bass', 38, 46)]),
        [('cello', 0, 64, 1.08)], [('fele', 12, 52, 1.08)], 3.4),
    # Vinteren
    'vinter': Suite(4, .74, [*tema_deler(DYP, 4),
        ('side-a', 'D4:4 | F4:2 D4:2 | A4:3 G4:1 | E4:4 | F4:2 E4:1 D4:1 | G4:2 Bb4:2 | F4:2 G4:1 F4:1 | E4:4', 'Dm Bb F C Dm Gm Bb A')],
        plukk(('harpe', '0 1 2 3', 40, 1, 0)),
        orkester([('kor', 34, 0), ('stryk', 20, 0)], [('cello', 50, 40)]),
        [('klokkespill', 12, 58, 1.2)], [('blokk', 0, 54, 1.04)], 4.0),
    # Kampen mot kongen
    'kongen': Suite(4, .62, [*tema_deler(DYP, 4),
        ('side-a', 'D4:3 C4:1 | D4:2 F4:2 | E4:1 D4:1 C4:2 | D4:4 | F4:3 G4:1 | A4:2 G4:1 F4:1 | G4:1 E4:1 C4:2 | D4:4', 'Dm Bb C Dm F Dm C Dm'),
        ('side-b', 'A4:2 C5:2 | A4:1 G4:1 F4:2 | G4:2 A4:1 G4:1 | F4:3 E4:1 | F4:2 A4:2 | D5:2 C5:1 Bb4:1 | A4:1 G4:1 F4:1 E4:1 | D4:4', 'F Dm C Dm Dm Bb Dm Dm')],
        begge(driv('cello', 48), lambda s, ak, t: s.tromme(0, 8, t, [(0, SKINN, 1), (2, SKINN, .7), (3, SKINN, .4)], v=38)),
        orkester([('stryk', 36, 0), ('kor', 26, 0)], [('trompet', 62, 36)], ([(0, SKINN, 1), (1.5, SKINN, .5), (2, SKINN, .8), (3, SKINN, .6), (3.5, SKINN, .5)], 62)),
        [('horn', 0, 66, 1.04)], [('fagott', -12, 56, 1.0), ('fele', 0, 54, 1.04)], 2.6),
    # Sjørøverne: rask og frekk
    'rovere': Suite(6, .205, [*tema_deler(MOLL, 6),
        ('side-a', 'D4:1 E4:1 F4:1 G4:1 F4:1 E4:1 | F4:2 D4:1 A3:3 | D4:1 E4:1 F4:1 A4:2 G4:1 | E4:3 C4:3 | D4:1 E4:1 F4:1 G4:1 F4:1 E4:1 | F4:2 G4:1 A4:3 | G4:1 A4:1 G4:1 F4:1 E4:1 C4:1 | D4:3 D4:3', 'Dm Dm Dm C Dm F C Dm'),
        ('side-b', 'A4:2 B4:1 C5:2 B4:1 | A4:1 G4:1 F4:1 G4:3 | F4:1 G4:1 A4:1 B4:1 A4:1 G4:1 | A4:6 | C5:2 A4:1 C5:2 A4:1 | A4:2 F4:1 G4:2 E4:1 | F4:1 E4:1 D4:1 E4:1 D4:1 C4:1 | D4:6', 'Am G Dm Am F C Dm Dm')],
        begge(plukk(('lutt', '0 2 1 3 2 1', 48, 1, 0)), lambda s, ak, t: s.tromme(0, 8, t, [(0, SKINN, 1), (3, SKINN, .6)], v=44)),
        orkester([('stryk', 26, 0)], [('cello', 50, 46)], ([(0, SKINN, 1), (2, SKINN, .4), (3, SKINN, .8), (5, HARD, .5)], 60), plukk(('bass', '0 - - 1 - -', 52, 1, -12))),
        [('fele', 0, 62, .94)], [('fagott', -12, 56, .94), ('obo', 0, 50, .94)], 2.0),
    # Novgorod
    'ost': Suite(4, .7, [*tema_deler(DYP, 4),
        ('side-a', 'D4:2 E4:1 F4:1 | G4:2 F4:1 E4:1 | F4:1 E4:1 D4:2 | C4:1 D4:3 | F4:2 G4:1 A4:1 | Bb4:1 A4:1 G4:2 | F4:1 E4:1 C4:1 E4:1 | D4:4', 'Dm C Dm Dm F Gm C Dm')],
        plukk(('hakkebrett', '0 1 2 3 2 1 2 1', 44, .5, 0)),
        orkester([('stryk', 32, 0)], [('cello', 50, 50)], None, klokker((0, 4), v=36)),
        [('kor', -12, 56, 1.06), ('sang', 0, 44, 1.06)], [('obo', 0, 54, 1.04)], 3.8),
    # Høststormen: korte buestrøk og mørkt horn
    'storm': Suite(6, .25, tema_deler(DYP, 6),
        begge(driv('cello', 44, 1), plukk(('stryk', '0 1 2 3 2 1', 30, 1, 0))),
        orkester([('kor', 30, 0), ('horn', 30, 0)], [('bass', 38, 54)], ([(0, SKINN, 1), (3, SKINN, .7), (4, SKINN, .4), (5, SKINN, .5)], 56)),
        [('horn', 0, 66, 1.04)], [('fele', 12, 54, 1.04)], 3.0),
    # Fest: når et kapittel er løst, eller freden er kommet
    'fest': Suite(6, .2, tema_deler(LYS, 6),
        begge(plukk(('lutt', '0 2 1 3 2 1', 54, 1, 0)), lambda s, ak, t: s.tromme(0, 8, t, [(0, SKINN, 1), (3, HARD, .6), (5, HARD, .4)], v=52)),
        orkester([('stryk', 40, 0)], [('horn', 57, 50), ('trompet', 69, 42)], ([(0, SKINN, 1), (2, SKINN, .4), (3, SKINN, .7)], 60), begge(plukk(('bass', '0 - - 1 - -', 54, 1, -12)), klokker((0, 4), v=44))),
        [('blokk', 12, 62, .96), ('fele', 0, 58, .96)], [('trompet', 0, 58, .96), ('hakkebrett', 0, 52, .96)], 2.2),
}
LAG = ('bunn', 'tema', 'svar', 'fyll')


def lyd(s, klang):
    """Som i lag.py, men uten nedtoning: bitene går over i hverandre."""
    n = int(s.slutt * SR)
    torr, vaat = np.zeros((n, 2)), np.zeros((n, 2))
    for ins, no in s.noter.items():
        x = lag.SY.spill(no, ins, n, s.r)
        torr += x
        vaat += x * (.35 if ins in lag.TORR else 1)
    x = lysere(lag.filt(torr, 32, 9500, 1) * .8 + lag.romklang(vaat, klang, 5200) * .5)
    return x * np.minimum(1, (s.slutt - np.arange(n) / SR) / .8)[:, None]


def styrke(x):
    akt = np.abs(x).max(1) > .003
    return np.sqrt((x[akt] ** 2).mean())


def lag_suite(navn):
    su = SUITER[navn]
    runde = 8 * su.takt * su.slag
    biter = [{h: lyd(su.lag(i, h), su.klang) for h in LAG} for i in range(len(su.deler))]
    # Lagene skal være i samme forhold til hverandre i alle stykkene, uansett hvilke instrumenter som spiller
    maal = dict(bunn=.6, tema=1.0, svar=1.0, fyll=.85 * su.fyllstyrke)
    for h in LAG:
        g = maal[h] / np.mean([styrke(b[h]) for b in biter])
        for b in biter:
            b[h] = b[h] * g
    alt = np.mean([styrke(b['bunn'] + b['tema'] + b['fyll']) for b in biter])
    topp = max(np.abs(sum(b.values())).max() for b in biter)
    g = min(.115 / alt, .95 / topp)
    for (del_, *_), b in zip(su.deler, biter):
        for h, x in b.items():
            x = x * g
            mono = h in ('tema', 'svar')
            if mono:
                x = x.mean(1, keepdims=True)
            fil = UT / f'{navn}-{del_}-{h}.mp3'
            subprocess.run([L.FF, '-loglevel', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', str(x.shape[1]), '-i', '-', '-map_metadata', '-1',
                            '-ar', str(RATE), '-codec:a', 'libmp3lame', '-b:a', '40k' if mono else '56k', str(fil)], input=x.astype(np.float32).tobytes(), check=True)
    print(f'{navn:9} {len(biter)} biter à {runde:4.1f} s', ' '.join(f'{h} {np.mean([db(b[h] * g) for b in biter]):.0f}' for h in LAG), f'topp {topp * g:.2f}')


if __name__ == '__main__':
    UT.mkdir(parents=True, exist_ok=True)
    for navn in lag.BARE or SUITER:
        lag_suite(navn)
    PLAN.write_text(json.dumps({n: dict(takt=round(s.takt * s.slag, 4), deler=[d[0] for d in s.deler]) for n, s in SUITER.items()}, indent=4) + '\n')
