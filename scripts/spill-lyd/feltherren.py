"""All lyd i Feltherren: musikken, lyden av marka og effektene. Se musikk.py for hvordan musikken er bygd opp.

    python scripts/spill-lyd/feltherren.py mg.sf2 [stykke, miljo eller effekter ...]

Et trommekorps bærer musikken: skarptrommer, tammer og stortromme. Over dem ligger temaet, en marsj med
tre trinn opp (d-e-f) i punktert rytme, og så spranget til a. Bitene som heter trommer-, er nesten bare trommer.
Alt går i d, så fanfarene passer oppå musikken uansett hvilket stykke som går.
"""
import numpy as np

import lag as V
from lag import KANT, ROT, RUNDE, SR, bolge, fan, font, hover, klang, lag, miljo, skriv, skriv_effekter, stoy, stoyslag, sus, tid, tre
from musikk import HARD, SKINN, Suite, begge, driv, korps, lag_alt, orkester, plukk, tema_deler

UT = ROT / 'public/audio/feltherren'
SPILL = ROT / 'src/features/feltherren'

TEMA_A = 'D4:1.5 E4:.5 F4:1 D4:1 | A4:4 | G4:1.5 F4:.5 E4:1 G4:1 | F4:2 D4:2 | D4:1.5 E4:.5 F4:1 A4:1 | C5:2 A4:2 | G4:1 F4:1 E4:1 C4:1 | D4:4'
TEMA_B = 'A4:1.5 A4:.5 D5:2 | C5:1 Bb4:1 A4:2 | G4:1.5 A4:.5 Bb4:1 G4:1 | A4:4 | F4:1.5 G4:.5 A4:1 F4:1 | G4:2 E4:2 | F4:1 E4:1 D4:1 C4:1 | D4:4'
MOLL = (TEMA_A, 'Dm Dm C Dm Dm F C Dm', TEMA_B, 'Dm F Gm A F C Dm Dm')


def dur(x):
    return x.replace('F4', 'F#4').replace('Bb4', 'B4')


LYS = (dur(TEMA_A), 'D D Em D D Am C D', dur(TEMA_B), 'D Am G D D Em C D')


# Trommene bærer musikken. Melodien ligger lavere, og i noen biter kommer det bare et og annet hornsignal.
KORPS = dict(bunn=1.0, tema=.72, svar=.7, fyll=.8)
ROP = ('A3:.5 A3:.5 D4:3 | -:4 | -:4 | -:4 | A3:.5 A3:.5 D4:1 F4:2 | -:4 | -:4 | -:2 A3:1 A3:1', 'Dm Dm Dm Dm Dm Dm Am Am')
ROP2 = ('D4:2 A4:2 | -:4 | -:4 | -:4 | D4:1 F4:1 A4:2 | -:4 | -:4 | -:4', 'Dm Dm C C Dm Dm C Dm')
GAA = [
    ('side-a', 'D4:1 D4:1 A4:2 | G4:1 F4:1 G4:2 | F4:1 F4:1 C5:2 | A4:4 | Bb4:1 A4:1 G4:1 F4:1 | G4:1 A4:1 F4:2 | E4:1 F4:1 E4:1 C4:1 | D4:4', 'Dm C F F Gm Dm C Dm'),
    ('side-b', 'A4:1.5 G4:.5 F4:2 | G4:1.5 F4:.5 E4:2 | F4:1 G4:1 A4:1 Bb4:1 | A4:4 | D5:1.5 C5:.5 A4:2 | Bb4:1 A4:1 G4:2 | A4:1 G4:1 E4:1 C4:1 | D4:4', 'Dm C Dm A Dm Gm Am Dm')]


def drone(ins, v, m='0 - 1 -'):
    return plukk((ins, m, v, 1, 0))


SUITER = {
    # Leiren før slaget, og menyen: en tromme et sted mellom teltene
    'leir': Suite(4, .6, [*tema_deler(MOLL, 4), ('trommer-a', *ROP2)],
        begge(korps(skarp='o...o.o.o...o...|o...o.o.o.ooo...', tam='1.......b.a.....|1.......b.c.b...', v=.72), drone('bass', 34, '0 - - -')),
        begge(korps(tam='........1.....2.|....3...2...1...', felt='x...............', v=.7), orkester([('stryk', 26, 0)], [('cello', 46, 46)])),
        [('horn', 0, 48, 1.03)], [('obo', 0, 46, 1.03)], 3.0, maal=dict(bunn=.8, tema=.5, svar=.45, fyll=.6)),
    # Øvelsene: lett trommemarsj og en pipe
    'skole': Suite(4, .5, [*tema_deler(LYS, 4),
        ('side-a', 'A4:1 F#4:1 D4:1 F#4:1 | G4:1 A4:1 B4:2 | A4:1 G4:1 F#4:1 E4:1 | F#4:2 D4:2 | A4:1 F#4:1 D4:1 F#4:1 | G4:1 B4:1 D5:2 | C5:1 B4:1 G4:1 E4:1 | D4:4', 'D G D D D G C D'),
        ('trommer-a', 'D4:.5 D4:.5 A4:3 | -:4 | -:4 | -:4 | D4:.5 F#4:.5 A4:3 | -:4 | -:4 | -:4', 'D D D D D D C D')],
        korps(skarp='X.ooX.o.X.ooX.o.|X.ooX.o.XoooX...|X.ooX.o.X.ooX.o.|X.X.X.ooXrr.X...', bass='X.......x.......', tam='................|............b.a.', v=.8),
        begge(korps(tam='1.....b.1...2...|1.....b.1.2.3...', v=.9), drone('bass', 46), orkester([('stryk', 22, 0)])),
        [('pipe', 0, 58, .92)], [('fele', 0, 50, .96)], 1.8, maal=dict(bunn=.85, tema=.55, svar=.5, fyll=.75)),
    # Hærene går mot hverandre: skarptrommer foran, tammer bak
    'marsj': Suite(4, .52, [*tema_deler(MOLL, 4), GAA[0], ('trommer-a', *ROP), GAA[1], ('trommer-b', *ROP2)],
        begge(korps(
            skarp='X..oX.ooX..oX.o.|X..oX.ooXoooX.X.|X..oX.ooX..oX.o.|X.X.X.ooXrrrX...',
            tam='1.....b.1...2...|1.....b.1.2.3.2.|1.....b.1...2...|1...2...3.3.2.1.', bass='X.......X.......|X.......X...x...'), drone('bass', 40)),
        begge(korps(tam='1..a1..a2..b1.ab|1..a1..a3.3.2.2.|1..a1..a2..b1.ab|4.4.3.3.2.2.1111', felt='X...............|X.......x.......', bekken='X...............|................|................|................'),
            orkester([('horn', 40, 0)], [('cello', 50, 46)])),
        [('pipe', 0, 60, .95)], [('horn', 0, 60, .98)], 1.8, maal=KORPS),
    # Det samme i oldtiden: store trommer og horn, ingen skarptromme
    'legion': Suite(4, .56, [*tema_deler(MOLL, 4), ('trommer-a', *ROP2),
        ('side-a', 'D4:2 A4:2 | Bb4:1 A4:1 G4:2 | F4:1.5 G4:.5 A4:2 | E4:4 | F4:2 C5:2 | Bb4:1 A4:1 G4:1 F4:1 | E4:1.5 F4:.5 E4:1 C4:1 | D4:4', 'Dm Gm F A F Gm C Dm')],
        begge(korps(tam='1.....a.1...2...|1.....a.1.a.2.b.|1.....a.1...2...|1...1...2.2.3.3.', bass='X.......X.......', felt='X...............'), drone('cello', 40, '0 - 0 -')),
        begge(korps(tam='1..a..1.a.2...b.|1..a..1.3.3.2.2.', felt='X.......X...x...'), orkester([('horn', 42, 0)], [('trompet', 57, 30)])),
        [('trompet', 0, 52, 1.0)], [('horn', 0, 62, 1.0)], 2.4, maal=KORPS),
    # Snø og tåke: få slag, langt mellom dem
    'frost': Suite(4, .6, [*tema_deler(MOLL, 4), ('trommer-a', *ROP2)],
        begge(korps(skarp='o.......o...oooo|o.......orr.....', tam='1.......1.......|1.......1...b.a.', felt='x...............', v=.85), drone('bass', 36, '0 - - -')),
        begge(korps(tam='....a...2...b...|....a...3...2...', bass='X.......x.......', v=.85), orkester([('kor', 26, 0)], [('cello', 50, 44)])),
        [('pipe', 0, 46, 1.02)], [('horn', 0, 50, 1.03)], 3.2, maal=KORPS),
    # Hærene slåss: tammene jager framover. Først bare trommer
    'kamp': Suite(4, .41, [('trommer-a', *ROP), *tema_deler(MOLL, 4),
        ('side-a', 'D4:3 F4:1 | E4:2 C4:2 | D4:3 A4:1 | G4:4 | Bb4:3 A4:1 | G4:2 F4:2 | E4:1 F4:1 G4:1 E4:1 | D4:4', 'Dm C Dm Gm Bb Gm C Dm'), ('trommer-b', *ROP2)],
        begge(korps(tam='1.a11.a12.b11.a1|1.a11.a12.2.3.2.|1.a11.a12.b11.a1|4.43.33.2.2.1111', bass='X.....X.X...X...|X.....X.X.x.X...'), driv('cello', 32)),
        begge(korps(skarp='X.o.X.ooXo.oX.oo|X.o.X.ooX.X.Xrrr|X.o.X.ooXo.oX.oo|XoXoX.X.rrrrX.X.', felt='X.......X.......', bekken='X...............|................|........X.......|................'),
            orkester([('horn', 44, 0)], [('bass', 38, 52)])),
        [('horn', 0, 64, 1.0)], [('trompet', 0, 54, .98)], 1.8, maal=dict(bunn=1.0, tema=.66, svar=.64, fyll=.9)),
    # Det går dårlig: de samme trommene, men tunge og med lange virvler
    'knipe': Suite(4, .47, [*tema_deler(MOLL, 4), ('trommer-a', *ROP2),
        ('side-a', 'D4:4 | Bb3:2 D4:2 | C4:3 E4:1 | D4:4 | F4:4 | G4:2 Bb4:2 | A4:2 G4:1 E4:1 | D4:4', 'Dm Bb C Dm F Gm A Dm')],
        begge(korps(tam='1..1....1..1....|1..1....1.1.2...', bass='X.......X.......', felt='X...............', skarp='................|................|................|........rrrrrrrr'), driv('bass', 38, 1)),
        begge(korps(tam='....2...a.a.2...|....2...3...2.1.', skarp='....X.......X...|....X.......X.oo'), orkester([('stryk', 28, 0)], [('fagott', 50, 46)])),
        [('cello', 0, 64, 1.05)], [('horn', 0, 60, 1.03)], 2.4, maal=KORPS),
    # Felttoget over kartet: hæren er på vei, dag etter dag
    'kart': Suite(4, .56, [*tema_deler(MOLL, 4), ('trommer-a', *ROP2), GAA[1], GAA[0]],
        begge(korps(tam='1..a2...1..a2.b.|1..a2...1.1.3.2.', skarp='o...o...o...o.oo', bass='X.......x.......', v=.85), drone('bass', 40)),
        begge(korps(skarp='X..oX.ooX..oX.o.|X..oX.ooXrr.X...', tam='........4...3...|....3...2.2.1.1.', felt='X...............'), orkester([('horn', 38, 0)], [('cello', 50, 46)])),
        [('pipe', 0, 54, .97)], [('horn', 0, 56, 1.0)], 2.2, maal=KORPS),
    # Slaget er vunnet
    'seier': Suite(4, .48, [*tema_deler(LYS, 4)],
        begge(korps(skarp='X.ooX.ooX.X.X.oo|X.ooX.ooXrrrX...', tam='1...2...1...2.3.|1...2...4.3.2.1.', bass='X.......X...X...'), drone('bass', 50)),
        begge(korps(felt='X.......X.......', bekken='X...............|........X.......', tam='........3.3.2...'), orkester([('stryk', 34, 0), ('horn', 46, 0)])),
        [('trompet', 0, 60, .96)], [('pipe', 0, 58, .95), ('horn', 0, 54, .96)], 2.0, maal=dict(bunn=.9, tema=.65, svar=.6, fyll=.85)),
    # Slaget er tapt: en dempet sørgemarsj
    'tap': Suite(4, .74, tema_deler(MOLL, 4),
        begge(korps(tam='1.....a.1.......|1.....a.1...a.a.', felt='x...............', v=.75), drone('bass', 34, '0 - - -')),
        begge(korps(skarp='....o.......o...|....o.......oooo', v=.7), orkester([('stryk', 26, 0)], [('horn', 50, 34)])),
        [('cello', 0, 58, 1.06)], [('horn', 0, 50, 1.04)], 3.2, maal=dict(bunn=.8, tema=.6, svar=.55, fyll=.6)),
}

# ------------------------------------------------------------------ marka


def mark(navn):
    if navn == 'vind':
        return miljo('vind')
    n = int(RUNDE * SR)
    t = np.arange(n) / SR
    r = np.random.default_rng(dict(mark=5, leir=6, kamp=7, marsj=8, hest=9)[navn])
    x = np.zeros(n)

    def legg(a, y, g):
        np.add.at(x, (int(a * SR) + np.arange(len(y))) % n, y * g)

    def fugl(a, f, g):
        for j in range(r.integers(2, 5)):
            q = tid(.12)
            legg(a + j * r.uniform(.14, .2), np.sin(2 * np.pi * np.cumsum(f + 700 * np.sin(q * r.uniform(40, 70))) / SR) * np.sin(np.pi * q / .12) ** 2, g)

    if navn == 'mark':  # vind i gresset og noen fugler langt unna
        x += stoy(r, n, 200, 900) * bolge(r, t, (2, 3, 5), .8) * .3 + stoy(r, n, 1800, 5200) * bolge(r, t, (3, 4, 7), .95) ** 2 * .12
        for _ in range(7):
            fugl(r.uniform(0, RUNDE), r.uniform(2600, 4200), r.uniform(.05, .16))
    elif navn == 'leir':  # et bål
        x += stoy(r, n, 90, 420) * bolge(r, t, (5, 9, 13), .4) * .16
        for _ in range(170):
            q = tid(.03)
            legg(r.uniform(0, RUNDE), r.standard_normal(len(q)) * np.exp(-q * r.uniform(150, 500)), r.uniform(.03, .3) ** 1.3)
        for _ in range(12):
            legg(r.uniform(0, RUNDE), tre(r.uniform(300, 700), 60), r.uniform(.05, .2))
    elif navn == 'kamp':  # mange som roper, skjold som smeller, stål langt unna
        x += stoy(r, n, 150, 800) * bolge(r, t, (3, 5, 8), .4) * .22
        for _ in range(230):
            d = r.uniform(.35, 1.1)
            q = tid(d)
            f0 = r.uniform(120, 230)
            ph = np.cumsum(f0 * (1 + .25 * np.sin(np.pi * q / d) + .02 * np.sin(q * 38))) / SR
            y = V.filt((2 * (ph % 1) - 1)[:, None], r.uniform(450, 700), r.uniform(1100, 1900), 2)[:, 0]
            legg(r.uniform(0, RUNDE), y * np.sin(np.pi * q / d) ** .7, r.uniform(.15, .6))
        for _ in range(70):
            legg(r.uniform(0, RUNDE), tre(r.uniform(110, 260), 24), r.uniform(.2, .7))
        for _ in range(60):
            f = r.uniform(1500, 3200)
            legg(r.uniform(0, RUNDE), klang([(f, 1, 22), (f * 1.47, .7, 28), (f * 2.3, .4, 40)], .3), r.uniform(.03, .12))
    else:  # føtter eller hover, uten fast takt, så de ikke krangler med trommene
        hest = navn == 'hest'
        for _ in range(420 if hest else 620):
            a, g = r.uniform(0, RUNDE), r.uniform(.2, 1)
            if hest:
                for j, w in ((0, 1), (.09, .8), (.2, 1)):
                    legg(a + j, tre(r.uniform(190, 420), 50), g * w * .4)
            else:
                q = tid(.12)
                legg(a, V.filt(r.standard_normal((len(q), 1)), 90, 700)[:, 0] * np.exp(-q * 45) * np.minimum(1, q * 200), g)
        x += stoy(r, n, 80, 400) * bolge(r, t, (3, 5), .4) * x.std() * .5
        for _ in range(60):  # seletøy og spenner
            f = r.uniform(3000, 5200)
            legg(r.uniform(0, RUNDE), klang([(f, 1, 60), (f * 1.4, .6, 70)], .12), x.std() * r.uniform(.1, .4))
    k = int(KANT * SR)
    return np.concatenate([x[-k:], x, x[:k]])[:, None]


# ------------------------------------------------------------------ effektene

def staal(f, d=.5):
    """To blad som møtes: et hardt anslag og en kort skrikende klang."""
    return lag(d, (0, stoyslag(.05, 2500, 9000, 90), .35), (0, klang([(f, 1, 13), (f * 1.36, .8, 16), (f * 2.17, .6, 22), (f * 3.4, .35, 34)], d), .5), (.05, sus(.16, 4000, 9000, .3), .08))


def skjold(f):
    return lag(.45, (0, tre(f, 17), 1), (0, stoyslag(.2, 90, 800, 24), .4), (.01, klang([(f * 7.3, 1, 30), (f * 9.1, .6, 36)], .2), .1))


def pauke(noter, d):
    return font('pauke', [(t, 1.2, m, v) for t, m, v in noter], d)


def norm(x):
    return x / np.abs(x).max()


def effekter():
    R = V.R
    e = {
        'trykk': lag(.16, (0, tre(620, 60), .5)),
        'velg': lag(.3, (0, tre(330, 40), .7), (.03, klang([(2900, 1, 60), (4100, .6, 70)], .14), .12)),
        'ordre': lag(.8, (0, norm(pauke([(0, 38, 96)], .8)), .8), (.01, stoyslag(.12, 300, 2200, 40), .12)),
        'hold': lag(1.0, *[(a + R.uniform(0, .02), skjold(R.uniform(120, 190)), g) for a, g in ((0, .6), (.06, .8), (.13, .7), (.17, 1), (.24, .6), (.29, .8))]),
        'klirr1': staal(1850), 'klirr2': staal(2240), 'klirr3': staal(2610), 'klirr4': lag(.6, (0, staal(2050), .8), (.11, staal(2830), .6)),
        'skjold1': skjold(150), 'skjold2': skjold(205),
        'stot': lag(1.2, (0, norm(pauke([(0, 38, 110)], 1.2)), .6), (0, skjold(105), .9), (.03, skjold(170), .6), (.07, skjold(140), .7), (.05, staal(1900), .25), (0, stoyslag(.6, 70, 700, 9), .25)),
        'hester': lag(1.5, (0, hover(1.5, [(i * .13 + (i % 3) * .02, .4 + i * .06) for i in range(9)]), .9), (0, sus(1.4, 60, 320, .8), .3)),
        'piler': lag(1.1, *[(R.uniform(0, .2), sus(R.uniform(.35, .6), R.uniform(900, 1700), R.uniform(3500, 6500), .35), R.uniform(.2, .5)) for _ in range(9)], *[(R.uniform(0, .12), tre(R.uniform(500, 800), 70), .25) for _ in range(5)]),
        'nedslag': lag(.8, *[(R.uniform(0, .35), tre(R.uniform(180, 340), 34), R.uniform(.3, .9)) for _ in range(9)]),
        'tromme1': norm(font('slag', [(0, .5, SKINN, 100)], .7)), 'tromme2': norm(font('slag', [(0, .5, HARD, 84)], .5)),
        'jubel': sus(2.4, 300, 1500, .25) * .15 + sum(np.pad(V.filt((2 * (np.cumsum(R.uniform(130, 260) * (1 + .2 * np.sin(np.pi * tid(1.5) / 1.5))) / SR % 1) - 1)[:, None], 500, 1700, 2)[:, 0] * np.sin(np.pi * tid(1.5) / 1.5), (i, int(2.4 * SR) - int(1.5 * SR) - i)) for i in R.integers(0, int(.85 * SR), 40)) * .3,
    }
    f = {
        # Hornet når de skal angripe. Kort, for det kommer ofte
        'horn_angrip': fan(.13, 1.5, lambda s: (s.n(0, 1.3, 'horn', 'D4', 84), s.n(1.3, 5, 'horn', 'A4', 90), s.n(0, 6, 'trompet', 'D4', 42)), 1.4),
        'horn_tilbake': fan(.16, 1.7, lambda s: (s.n(0, 1.3, 'horn', 'A4', 78), s.n(1.3, 4, 'horn', 'D4', 78)), 1.4),
        'horn_bra': fan(.12, 1.3, lambda s: (s.n(0, 1.2, 'trompet', 'F#4', 74), s.n(1.2, 4, 'trompet', 'A4', 80), s.n(1.2, 4, 'horn', 'D4', 66)), 1.2),
        'horn_au': fan(.16, 1.4, lambda s: (s.n(0, 1.2, 'fagott', 'F3', 84), s.n(1.2, 4, 'fagott', 'D3', 84), s.n(0, 3, 'pauke', 'D2', 62)), 1.2),
        'stjerne1': fan(.1, 1.6, lambda s: (s.n(0, 6, 'klokkespill', 'D5', 78), s.n(0, 6, 'harpe', 'D4 A4', 66))),
        'stjerne2': fan(.1, 1.6, lambda s: (s.n(0, 6, 'klokkespill', 'F#5', 80), s.n(0, 6, 'harpe', 'F#4 D5', 68))),
        'stjerne3': fan(.1, 2.2, lambda s: (s.n(0, 6, 'klokkespill', 'A5', 82), s.n(.8, 8, 'klokkespill', 'D6', 84), s.n(0, 9, 'harpe', 'D4 F#4 A4 D5', 74))),
        'fan_start': fan(.15, 3.4, lambda s: (s.mel(0, 'horn', 'D4:1.5 E4:.5 F4:1 D4:1 A4:5', 84), s.n(4, 5, 'trompet', 'D4 A4', 54), s.n(4, 6, 'stryk', 'D3 A3 D4', 50), [s.n(x, 1, 'pauke', 'D2', v) for x, v in ((0, 70), (2, 60), (3, 70), (4, 92))])),
        'fan_klar': fan(.15, 2.8, lambda s: (s.mel(0, 'blokk', 'D5:1.5 E5:.5 F#5:1 D5:1 A5:5', 74), s.plukk(0, 'D D', '0 1 2 3', 'lutt', 68))),
        'fan_seier': fan(.17, 5.6, lambda s: (s.mel(0, 'trompet', 'D4:1.5 E4:.5 F#4:1 D4:1 A4:3 A4:1 C5:1.5 B4:.5 A4:1 G4:1 D5:8', 82), s.teppe(0, 4, 'D D C', 'horn', 60), s.teppe(0, 4, 'D D C', 'stryk', 54), s.n(12, 9, 'horn', 'D3 A3 F#4', 66), s.n(12, 9, 'stryk', 'D3 A3 D4 F#4', 62), s.n(12, 10, 'klokke', 'D4', 58), [s.n(x, 1, 'pauke', 'D2', 86) for x in (0, 4, 12)], [s.n(10 + i * .5, .6, 'pauke', 'A2', 54 + 8 * i) for i in range(4)])),
        'fan_tap': fan(.3, 4.4, lambda s: (s.mel(0, 'horn', 'A3:1.5 G3:.5 F3:1 E3:1 D3:5', 78, bind=1.08), s.teppe(0, 4, 'Dm', 'stryk', 46), s.n(4, 6, 'stryk', 'D3 F3 A3', 46), s.n(4, 2, 'pauke', 'D2', 70))),
    }
    return e, f


if __name__ == '__main__':
    lag_alt(SUITER, UT / 'musikk', SPILL / 'musikkplan.json')
    for navn in ('mark', 'vind', 'leir', 'kamp', 'marsj', 'hest'):
        if not V.BARE or 'miljo' in V.BARE:
            skriv(f'miljo-{navn}', mark(navn), 56, .1, ut=UT)
    if not V.BARE or 'effekter' in V.BARE:
        skriv_effekter(*effekter(), SPILL / 'lydplan.json', UT)
