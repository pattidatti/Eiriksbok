"""Musikken i Kjøpmannen. Se musikk.py for hvordan den er bygd opp.

    python scripts/spill-lyd/kjopmannen_musikk.py mg.sf2 [stykke ...]
"""
from lag import ROT
from musikk import HARD, SKINN, Suite, begge, driv, klokker, lag_alt, orkester, plukk, tema_deler

# ------------------------------------------------------------------ hovedtemaet
# Skrevet i firedelt takt. Kjennetegnet er spranget opp (d-a) og de tre trinnene ned igjen (c-b-a).

TEMA_A = 'D4:2 A4:2 | C5:1 B4:1 A4:2 | G4:1 A4:1 B4:1 G4:1 | A4:4 | F4:2 A4:2 | G4:1 F4:1 E4:2 | E4:1 D4:1 C4:2 | D4:4'
TEMA_B = 'A4:2 D5:2 | E5:1 D5:1 C5:2 | B4:1 C5:1 D5:1 B4:1 | A4:4 | F4:1 G4:1 A4:2 | C5:2 B4:1 G4:1 | A4:1 G4:1 F4:1 E4:1 | D4:4'
MOLL = (TEMA_A, 'Dm Am G Dm F C C Dm', TEMA_B, 'Dm C G Am F C Dm Dm')
# Lyst: dur, men fortsatt med den gamle senkede tonen (c)
LYS = (TEMA_A.replace('F4', 'F#4'), 'D Am G D D C C D', TEMA_B.replace('F4', 'F#4'), 'D C G D D C D D')
# Mørkt: b er senket til bb
DYP = (TEMA_A.replace('B4', 'Bb4'), 'Dm F Gm Dm F C C Dm', TEMA_B.replace('B4', 'Bb4'), 'Dm C Bb Dm F C Dm Dm')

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

if __name__ == '__main__':
    lag_alt(SUITER, ROT / 'public/audio/kjopmannen/musikk', ROT / 'src/games/nettverk/musikkplan.json')
