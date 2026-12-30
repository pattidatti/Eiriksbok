"""Musikken i landene utenfor Dalen, på basene der, og når en sjef reiser seg. Verktøyene ligger i taakelandet.py.

    python scripts/spill-lyd/taakelandet_land.py mg.sf2 [stykke ...]

Hvert land har sin egen skala, sin egen takt og sine egne instrumenter, men alle bruker det samme lille tilløpet og
spranget (g, g-a, opp). Alt har g som grunntone, så lydmerkene i spillet passer overalt.

    skog    fire slag   g-dorisk        panfløyte, marimba og klarinett
    kyst    seks slag   g-miksolydisk   trekkspill, gitar og fele
    fjell   fire slag   g-moll          horn, kor og åpne kvinter
    ild     fem slag    g-frygisk       trombone, fagott og trommer
    taake   tre slag    moll og dur     spilledåse, kor og klokker
    sjef    fire slag   g-moll          hele orkesteret

Melodiene er nye, men skrevet slik gamle norske slåtter og lokk er: korte strofer som gjentas med en liten endring,
fele med åpne strenger under, forslag og triller, og noen ganger en hevet fjerde tone (ciss i G), som på hardingfela.

Lagene i et land: bunn, tema, svar og fyll som ellers, `puls` når du løper eller rir, og `kamp` når noen er etter deg.
Alle lagene går på samme takt og akkorder, så kampen vokser ut av musikken som alt spiller. Basene har sin egen
melodi, og mangler de to siste lagene, for der er du trygg.
"""
from taakelandet import (Stk, arp, bass, bordun, drakt, drypp, fra, lag_alle, linje, lop, puls, sammen, satt, slagverk, toner)

STYKKER = {}
LAG = 'bunn tema svar fyll puls kamp'


def med(rytme, biter):
    """Legger `puls` og `kamp` på bitene ute i landet, og lar basene være i fred."""
    return {d: b if b.get('base') else rytme | b for d, b in biter.items()}


# --------------------------------------------- skog: noe som pusler mellom stammene. Tre og siv, aldri helt stille
STYKKER['skog'] = Stk(4, .52, med(
    dict(puls=sammen(slagverk('haand', 70, 'x.ox..xo', 58), slagverk('haand', 64, 'X..x..x.|X..x.xx.', 60), arp('pizz', '0 - 2 0 - 2 1 -', 58, 34, .9), bordun('fele', 40, 'X..x..x.')),
         kamp=sammen(slagverk('taiko', 45, 'X..x..X.|X..x.xX.|X..x..X.|X.xX.xXx', 92), slagverk('storslag', 36, 'X.......', 84), puls('cello', 62, 8, 40, kort=.7, tung=(0, 3, 6)),
                     puls('bass', 58, 8, 28, kort=.7, tung=(0, 3, 6)), puls('rask', 52, 16, 52, (1,), .6, (0, 6, 12)), satt('skjelv', 46, 3, 55, 72))),
    drakt(
        dict(bunn=sammen(arp('marimba', '0 - 2 3 - 2 4 - | 0 - 3 2 - 4 3 -', 52, heng=1.2), bass('bass', 40)), tema=[('panfloyte', 0, 72, 1.0)], svar=[('fele', 0, 58, .98)],
             fyll=sammen(satt('stryk', 32, 3, 53, 70), arp('kalimba', '- - - 5 - - - - | - 4 - - - - 6 -', 44, heng=1.6)), kurve='6 6 6 6 6 7 6 5'),
        tema_a=dict(mel='G4:1 G4:.5 A4:.5 D5:1.5 C5:.5 | Bb4:.5 C5:.5 Bb4:.5 A4:.5 G4:2 | G4:1 G4:.5 A4:.5 E5:1.5 D5:.5 | C5:.5 D5:.5 C5:.5 Bb4:.5 A4:2 | D5:1 D5:.5 E5:.5 F5:1 E5:.5 D5:.5 | C5:1 Bb4:.5 C5:.5 D5:2 | Bb4:.5 C5:.5 Bb4:.5 A4:.5 F4:1 A4:1 | G4:4',
                    ak='Gm Gm C F Dm Gm Bb>F Gm'),
        tema_b=dict(mel='D5:1 Bb4:.5 C5:.5 D5:1 G5:1 | F5:.5 E5:.5 D5:.5 C5:.5 D5:2 | D5:1 Bb4:.5 C5:.5 D5:1 G5:1 | F5:.5 E5:.5 D5:.5 C5:.5 A4:2 | Bb4:1 G4:.5 A4:.5 Bb4:1 D5:1 | C5:.5 Bb4:.5 A4:.5 G4:.5 F4:2 | G4:.5 A4:.5 Bb4:.5 C5:.5 D5:1 A4:1 | G4:4',
                    ak='Gm F>Gm Gm F Gm F Gm>Dm Gm', fyll=sammen(satt('stryk', 36, 3, 53, 72), bordun('fele', 40, 'X..x..x.')), kurve='6 6 6 6 7 7 6 5'),
        # Noe kryper på mange bein
        side_a=dict(mel='G4:1 Bb4:1 A4:1 C5:1 | Bb4:3 -:1 | A4:1 C5:1 Bb4:1 D5:1 | C5:3 -:1 | D5:1 F5:1 E5:1 C5:1 | D5:2 Bb4:2 | C5:1 Bb4:1 A4:1 F4:1 | G4:3 -:1', ak='Gm Gm F>Gm C Dm>C Gm F Gm',
                    bunn=sammen(arp('pizz', '0 2 - 3 2 - 3 -', 56, 40, .8), bass('bass', 38), slagverk('haand', 75, '..o...o.|..o..oo.', 40)), tema=[('fagott', -12, 66, .8)], svar=[('klarinett', -12, 66, .85)], kurve='5 5 5 5 6 6 6 5'),
        stille=dict(mel='G4:1 G4:.5 A4:.5 D5:2 | -:4 | -:4 | G4:1 G4:.5 A4:.5 E5:2 | -:4 | -:4 | D5:1.5 C5:.5 Bb4:2 | G4:4', ak='Gm9 Gm9 C C Gm9 F Bb Gm9',
                    bunn=sammen(bass('cello', 34, 40), drypp('kalimba', 52, 11, 13, 'G A Bb C D E F', 67, 88)), tema=[('panfloyte', 0, 62, 1.04)], svar=[('okarina', 0, 56, 1.04)], fyll=satt('stryk', 26, 3, 53, 72), kurve='4 4 4 4 4 4 4 4'),
        natt=dict(mel='D5:4 | C5:2 Bb4:2 | A4:4 | -:4 | Bb4:2 C5:1 Bb4:1 | G4:2 F4:2 | G4:4 | -:4', ak='Gm C>Gm Dm Dm Gm C>F Gm9 Gm9',
                  bunn=sammen(bass('cello', 36, 40), arp('harpe', '0 - - 2 - 3 - - | - - 4 - - - 3 -', 40, heng=2.6)), tema=[('klarinett', -12, 58, 1.04)], svar=[('okarina', 0, 50, 1.04)],
                  fyll=sammen(satt('oh', 30, 3, 53, 70), drypp('celesta', 40, 21, 8, 'G A Bb C D E F', 74, 91)), kurve='4 4 4 4 5 4 4 3'),
        # Skogkanten: hoggerne danser halling
        skogkanten=dict(base=1, mel='G4:.5 B4:.5 D5:.5 B4:.5 C#5:1 D5:1 | E5:.5 D5:.5 C#5:.5 A4:.5 B4:1 G4:1 | G4:.5 B4:.5 D5:.5 B4:.5 C#5:1 D5:1 | E5:.5 D5:.5 C#5:.5 B4:.5 A4:2 | D5:.5 E5:.5 F#5:.5 D5:.5 G5:1 D5:1 | E5:.5 D5:.5 C#5:.5 A4:.5 B4:1 G4:1 | A4:.5 B4:.5 C#5:.5 A4:.5 D5:1 F#4:1 | G4:3 -:1', ak='G A/G>G G A/G>D G A/G>G A/G>D G',
                        bunn=sammen(arp('gitar', '0 2 3 4 2 3 4 3 | 0 2 3 5 4 3 2 3', 54, heng=1.5), arp('pizz', '0 - 1 -', 52, 28, 1.2)), tema=[('fele', 0, 62, .98)], svar=[('blokk', 12, 58, .96)],
                        fyll=sammen(satt('stryk', 30, 3, 55, 71), bordun('fele', 40, 'X.xxX.x.'), slagverk('storslag', 36, 'X...X...', 44), slagverk('haand', 76, '..x...x.|..x..xx.', 40))),
        # Tårnskogen: et kulokk fra toppen, som noen svarer på
        taarnskogen=dict(base=1, mel='D5:1 G5:2 F5:.5 D5:.5 | E5:1 D5:3 | D5:1 G5:2 A5:.5 G5:.5 | F5:4 | D5:1 F5:1 E5:.5 D5:.5 C5:1 | D5:2 Bb4:2 | C5:1 Bb4:.5 A4:.5 F4:1 A4:1 | G4:4', ak='Gm C>Gm Gm F Dm>C Gm F Gm',
                         bunn=sammen(arp('harpe', '0 2 3 4 5 4 3 2', 48), bass('cello', 34, 40)), tema=[('panfloyte', 0, 68, 1.03)], svar=[('oh', 0, 72, 1.02)],
                         fyll=sammen(satt('oh', 32, 3, 55, 72), drypp('celesta', 44, 23, 9, 'G A Bb C D E F', 74, 91))),
        # Rotdypet: under røttene, langt nede
        rotdypet=dict(base=1, mel='G4:3 F4:1 | G4:2 Bb4:2 | A4:3 G4:1 | F4:4 | G4:2 C5:2 | Bb4:2 A4:1 G4:1 | F4:2 A4:2 | G4:4', ak='Gm Gm Dm F C Gm F Gm',
                      bunn=sammen(arp('marimba', '0 - - 2 - - 3 - | - - 2 - - 4 - -', 50, 34, 1.4), bass('bass', 46)), tema=[('cello', -12, 70, 1.03)], svar=[('fagott', -12, 62, 1.03)],
                      fyll=sammen(satt('oh', 36, 3, 48, 65), drypp('kalimba', 46, 31, 9, 'G A Bb C D F', 67, 86)), kurve='5 5 5 5 6 6 5 5'),
    )), LAG, 2.8, .8, dict(bunn=.62, tema=1.0, svar=1.0, fyll=.55, puls=.42, kamp=1.05))

# --------------------------------------------- kyst: bølgene ruller i seks slag, og noen har alltid et trekkspill
STYKKER['kyst'] = Stk(6, .29, med(
    dict(puls=sammen(slagverk('haand', 64, 'X..x..|X..x.x', 62), slagverk('tamburin', 54, 'o.xo.x', 52), arp('pizz', '0 - 2 1 - 2', 58, 34, .9), bordun('fele', 42, 'X.xX.x')),
         kamp=sammen(slagverk('taiko', 45, 'X..X..|X..X.x|X..X..|X.xXxx', 92), slagverk('storslag', 36, 'X.....', 84), puls('cello', 62, 6, 40, kort=.7, tung=(0, 3)), puls('bass', 58, 6, 28, kort=.7, tung=(0, 3)),
                     puls('rask', 54, 12, 52, (1,), .6, (0, 6)), satt('trombone', 50, 3, 48, 64))),
    drakt(
        dict(bunn=sammen(arp('gitar', '0 2 3 4 3 2 | 0 3 4 5 4 3', 54, heng=1.8), bass('bass', 42)), tema=[('trekkspill', 0, 62, .98)], svar=[('fele', 0, 60, 1.0)],
             fyll=sammen(satt('stryk', 34, 3, 55, 72), arp('harpe', '2 3 4 5 6 5', 40)), kurve='5 6 5 6 5 6 5 6'),
        tema_a=dict(mel='G4:2 A4:1 D5:3 | C5:2 B4:1 G4:3 | G4:2 A4:1 F5:3 | E5:2 D5:1 C5:3 | D5:2 E5:1 F5:2 D5:1 | E5:2 C5:1 A4:3 | B4:2 G4:1 A4:2 F4:1 | G4:5 -:1', ak='G C>G G>F C Dm C>F G>F G'),
        tema_b=dict(mel='D5:3 B4:2 G4:1 | A4:2 B4:1 C5:3 | B4:2 G4:1 E4:3 | F4:2 G4:1 A4:3 | D5:2 E5:1 F5:2 E5:1 | D5:2 B4:1 G4:3 | A4:2 C5:1 B4:1 A4:1 F4:1 | G4:5 -:1', ak='G F Em F Dm G F G',
                    fyll=sammen(satt('stryk', 38, 3, 55, 74), linje('horn', 'B3:6 | A3:6 | G3:6 | C4:6 | D4:6 | B3:6 | A3:6 | B3:6', 48))),
        # Åpent hav: ingen land i sikte
        side_a=dict(mel='E5:3 D5:2 B4:1 | C5:6 | D5:3 C5:2 A4:1 | B4:6 | C5:2 D5:1 E5:2 G5:1 | F5:3 D5:3 | C5:2 A4:1 F4:2 A4:1 | G4:5 -:1', ak='Em C Dm G C Bb F G',
                    bunn=sammen(arp('harpe', '0 2 3 4 5 6 | 6 5 4 3 2 1', 48), bass('cello', 40, 40)), tema=[('fiolin', 0, 58, 1.03)], svar=[('horn', -12, 66, 1.02)], kurve='4-6 6-4 4-6 6-4 5-7 8 6 5'),
        stille=dict(mel='G4:2 A4:1 D5:3 | -:6 | -:6 | G4:2 A4:1 E5:3 | -:6 | -:6 | D5:2 C5:1 B4:3 | -:6', ak='G9 G9 C9 C9 F9 F9 C>G G9', bunn=sammen(arp('gitar', '0 - 2 3 - - | - - 4 - 3 -', 46, heng=2.4), bass('bass', 34)),
                    tema=[('pikkolo', 0, 56, 1.03)], svar=[('trekkspill', 0, 50, 1.03)], fyll=satt('stryk', 28, 3, 55, 74), kurve='4 4 4 4 4 4 4 4'),
        # Mannen i utkikken synger for seg selv
        natt=dict(mel='D5:6 | B4:3 A4:3 | G4:6 | -:6 | E4:3 G4:3 | A4:3 C5:3 | B4:6 | -:6', ak='G G>Dm C9 C9 C F G G9', bunn=sammen(arp('harpe', '0 - 2 - 3 - | 4 - 3 - 2 -', 40, heng=2.6), bass('cello', 34, 40)),
                  tema=[('trekkspill', -12, 50, 1.03)], svar=[('klarinett', 0, 48, 1.04)], fyll=sammen(satt('oh', 30, 3, 55, 71), drypp('celesta', 38, 17, 7, 'G A B C D E', 74, 91)), kurve='4 4 4 4 4 5 4 3'),
        # Havna: dans på brygga
        havna=dict(base=1, mel='D5:1 B4:1 G4:1 B4:1 D5:1 G5:1 | F5:2 D5:1 C5:3 | E5:1 C5:1 G4:1 C5:1 E5:1 G5:1 | D5:5 -:1 | D5:1 B4:1 G4:1 B4:1 D5:1 G5:1 | F5:2 E5:1 F5:2 A5:1 | G5:1 F5:1 D5:1 C5:1 A4:1 F4:1 | G4:5 -:1',
                   ak='G Bb>F C G G F Bb>F G', bunn=sammen(arp('gitar', '0 2+3 3+4 1 2+3 3+4', 50, heng=.6), arp('pizz', '0 - - 1 - -', 56, 28, 1.2), slagverk('haand', 64, 'x..o..|x..o.o', 46)), tema=[('trekkspill', 0, 64, .92)], svar=[('fele', 0, 62, .94)],
                   kurve='6 6 6 6 6 6 7 6'),
        # Revet: ei plystrelåt alene mot vinden
        revet=dict(base=1, mel='B4:3 D5:2 E5:1 | D5:6 | B4:3 A4:2 G4:1 | E4:6 | G4:3 A4:2 B4:1 | C5:3 A4:3 | G4:2 F4:1 D4:2 F4:1 | G4:6', ak='G G Em C G F Dm G',
                   bunn=sammen(arp('harpe', '0 2 3 4 3 2', 46), bass('cello', 38, 40)), tema=[('pikkolo', 0, 58, 1.03)], svar=[('fiolin', 0, 54, 1.03)], kurve='5 5 5 5 5 6 5 4'),
    )), LAG, 2.6, .75, dict(bunn=.7, tema=1.0, svar=1.0, fyll=.55, puls=.42, kamp=1.05))

# --------------------------------------------- fjell: åpne kvinter, et horn langt unna, og kor når vinden snur
STYKKER['fjell'] = Stk(4, .62, med(
    dict(puls=sammen(slagverk('storslag', 36, 'X...x...|X...x.x.', 56), slagverk('haand', 64, '..x.x.xx', 50), puls('pizz', 54, 8, 40, kort=.6, tung=(0, 4)), bordun('fele', 40, 'X..xx.x.')),
         kamp=sammen(slagverk('taiko', 45, 'X..xX.x.X..xX.xx|X..xX.x.X.xxX.X.', 92), slagverk('storslag', 36, 'X...X...', 84), puls('cello', 62, 16, 40, kort=.6, tung=(0, 6, 12)),
                     puls('bass', 58, 8, 28, kort=.7, tung=(0, 3, 6)), puls('rask', 52, 16, 52, (1,), .6, (0, 6, 12)), satt('trombone', 54, 3, 48, 64))),
    drakt(
        dict(bunn=sammen(arp('harpe', '0 - 2 - 3 - 4 - | 0 - 3 - 5 - 4 -', 46, heng=2.4), bass('bass', 44), bass('cello', 38, 40)), tema=[('horn', -12, 78, 1.02)], svar=[('fele', 0, 58, 1.0)],
             fyll=sammen(satt('kor', 38, 4, 53, 72), satt('stryk', 32, 3, 55, 74)), kurve='6 6 6 7 7 7 6 5'),
        tema_a=dict(mel='G4:1.5 A4:.5 D5:2 | C5:.5 D5:.5 C5:.5 Bb4:.5 G4:2 | G4:1.5 A4:.5 F5:2 | Eb5:.5 F5:.5 Eb5:.5 D5:.5 C5:2 | D5:1.5 C5:.5 Bb4:2 | C5:.5 D5:.5 C5:.5 Bb4:.5 A4:2 | G4:.5 A4:.5 Bb4:1 Bb4:1 F4:1 | G4:4', ak='Gm Cm>Gm Gm>Bb Cm Bb F Eb>Bb Gm'),
        tema_b=dict(mel='D5:3 G4:1 | F5:3 D5:1 | Eb5:2 D5:1 C5:1 | D5:4 | G5:3 F5:1 | D5:2 Bb4:2 | C5:1 D5:1 A4:2 | G4:4', ak='Gm Bb Cm Gm Eb Bb F Gm', kurve='6 7 7 6 8 7 6 5',
                    fyll=sammen(satt('kor', 42, 4, 55, 74), satt('stryk', 36, 3, 55, 74), linje('trombone', 'Bb3:4 | D4:4 | C4:4 | Bb3:4 | Bb3:4 | F3:4 | A3:4 | Bb3:4', 50))),
        # Bare kor og klokker over snøen
        side_a=dict(mel='G4:4 | Bb4:2 C5:2 | D5:4 | -:4 | F5:2 Eb5:1 D5:1 | C5:4 | Bb4:2 A4:2 | G4:4', ak='Eb Eb>F Bb Bb Bb F Gm>Dm Gm', bunn=sammen(bass('cello', 42, 40), bass('bass', 42), arp('celesta', '2 - 4 - 3 - 5 -', 40, 52, 2)),
                    tema=[('oh', 0, 76, 1.04)], svar=[('horn', -12, 64, 1.03)], kurve='4 5 6 6 7 6 5 4'),
        stille=dict(mel='G4:1.5 A4:.5 D5:2 | -:4 | -:4 | G4:1.5 A4:.5 F5:2 | -:4 | -:4 | Eb5:1.5 D5:.5 Bb4:2 | G4:4', ak='Gm9 Gm9 F9 F9 Eb9 Eb9 Eb Gm9', bunn=sammen(bass('bass', 40), bass('cello', 34, 40), drypp('vibra', 44, 41, 8, 'G A Bb C D F', 62, 82)),
                    tema=[('horn', -12, 56, 1.04)], svar=[('floyte', 0, 52, 1.04)], fyll=satt('stryk', 26, 3, 55, 74), kurve='4 4 4 4 4 4 4 4'),
        # Nordlys
        natt=dict(mel='D5:2 G5:2 | F5:4 | Eb5:2 D5:2 | C5:4 | Bb4:2 C5:1 D5:1 | F4:4 | G4:4 | -:4', ak='Gm Bb Cm>Gm F9 Bb F Eb9 Gm9', bunn=sammen(satt('oh', 32, 3, 50, 67), bass('cello', 34, 40)),
                  tema=[('celesta', 0, 58, 1.2)], svar=[('vibra', 0, 56, 1.2)], fyll=sammen(satt('stryk', 26, 3, 58, 79), drypp('harpe', 38, 43, 9, 'G A Bb C D F', 74, 94)), kurve='4 4 4 4 5 4 4 3'),
        # Passet: en gammel bruremarsj, for porten her er den eneste veien over fjellet
        passet=dict(base=1, mel='D5:1 D5:.5 E5:.5 D5:1 B4:1 | C5:.5 B4:.5 A4:.5 B4:.5 C5:1 A4:1 | B4:1 B4:.5 C5:.5 B4:1 G4:1 | A4:1 D4:1 D4:2 | D5:1 D5:.5 E5:.5 D5:1 G5:1 | F#5:.5 E5:.5 D5:.5 E5:.5 C5:1 A4:1 | B4:.5 C5:.5 D5:.5 B4:.5 A4:1 F#4:1 | G4:3 -:1', ak='G Am G D G D>D7 G>D G',
                    bunn=sammen(arp('lutt', '0 2+3 1 2+3', 52, heng=.8), arp('pizz', '0 - 1 -', 52, 28, 1.1), slagverk('haand', 64, 'x...o.o.', 42)), tema=[('fele', 0, 62, .97)], svar=[('fagott', 0, 66, .96)], fyll=sammen(satt('stryk', 32, 3, 55, 72), bordun('fele', 38, 'X...x...')), kurve='6 6 6 6 6 7 6 6'),
        # Fossen: fossegrimen sitter bak vannet og spiller hardingfele
        fossen=dict(base=1, mel='G5:.5 F#5:.5 D5:.5 E5:.5 F#5:1 D5:1 | E5:.5 D5:.5 B4:.5 C#5:.5 D5:2 | G5:.5 F#5:.5 D5:.5 E5:.5 F#5:1 A5:1 | G5:.5 F#5:.5 E5:.5 D5:.5 E5:2 | D5:.5 E5:.5 D5:.5 B4:.5 C#5:1 A4:1 | B4:.5 C#5:.5 B4:.5 G4:.5 A4:2 | B4:.5 C#5:.5 D5:.5 B4:.5 A4:1 F#4:1 | G4:4', ak='G>D Em>G G>D Em G>A/G G>D G>D G',
                    bunn=sammen(arp('harpe', '7 6 5 4 3 2 3 4 | 6 5 4 3 2 3 4 5', 46), bass('cello', 38, 40)), tema=[('fele', 0, 60, .98)], svar=[('floyte', 0, 60, 1.0)], fyll=sammen(satt('stryk', 30, 3, 55, 72), bordun('fele', 36, 'X...X...')), kurve='5 5 5 5 5 6 5 4'),
        # Isen: klart, kaldt og helt stille rundt
        isen=dict(base=1, mel='G5:3 D5:1 | Eb5:4 | F5:3 C5:1 | D5:4 | Eb5:3 Bb4:1 | C5:4 | D5:2 A4:2 | G4:4', ak='Gm Cm F Bb Eb Cm Dm Gm',
                  bunn=sammen(arp('vibra', '2 - 3 - 4 - 3 -', 46, heng=2.4), bass('cello', 38, 40)), tema=[('celesta', 0, 62, 1.2)], svar=[('fiolin', 0, 50, 1.03)], fyll=sammen(satt('oh', 34, 3, 55, 72), satt('stryk', 26, 3, 60, 79)), kurve='5 5 5 5 5 5 5 4'),
    )), LAG, 4.0, .75, dict(bunn=.62, tema=1.0, svar=1.0, fyll=.6, puls=.42, kamp=1.05), kbit=40)

# --------------------------------------------- ild: fem slag, så du aldri finner hvilen. Lave messinginstrumenter og en glødende puls
STYKKER['ild'] = Stk(5, .4, med(
    dict(puls=sammen(slagverk('haand', 64, 'X..x..x.x.', 60), slagverk('tamburin', 54, 'o.x.o.xxo.', 48), slagverk('taiko', 45, 'X.....x...', 54), bordun('fele', 40, 'X.x.x.X.x.')),
         kamp=sammen(slagverk('taiko', 45, 'X..X..X.X.|X..X..X.Xx', 94), slagverk('storslag', 36, 'X.....X...', 84), puls('cello', 62, 10, 40, kort=.7, tung=(0, 3, 6, 8)), puls('bass', 58, 10, 28, kort=.7, tung=(0, 3, 6, 8)),
                     puls('rask', 52, 20, 52, (1,), .6, (0, 6, 12, 16)), satt('skjelv', 48, 3, 55, 72), slagverk('storslag', 49, 'X.........|..........|..........|..........', 44))),
    drakt(
        dict(bunn=sammen(arp('pizz', '0 - 0 1 - 0 2 - 1 -', 58, 34, .8), arp('fagott', '0 - - 0 - - 1 - 0 -', 44, 40, .3), bass('bass', 44)), tema=[('trombone', -12, 74, 1.0)], svar=[('fele', 0, 60, .98)],
             fyll=sammen(satt('skjelv', 34, 3, 53, 70), satt('kor', 32, 3, 48, 65)), kurve='6 6 6 6 7 7 6 6'),
        tema_a=dict(mel='G4:1.5 G4:.5 Ab4:1 D5:2 | C5:.5 D5:.5 C5:.5 Bb4:.5 Ab4:1 G4:2 | G4:1.5 G4:.5 Ab4:1 Eb5:2 | D5:.5 Eb5:.5 D5:.5 C5:.5 Bb4:3 | D5:1.5 Eb5:.5 F5:1 D5:2 | C5:1 Eb5:1 D5:1 Bb4:2 | Ab4:.5 Bb4:.5 Ab4:.5 Bb4:.5 C5:1 Ab4:2 | G4:5', ak='Gm Ab/G Cm Gm Bb Eb Ab Gm'),
        tema_b=dict(mel='Bb4:2 C5:1 D5:2 | Eb5:2 D5:1 C5:2 | Ab4:2 Bb4:1 C5:2 | D5:5 | Eb5:2 F5:1 G5:2 | F5:2 Eb5:1 D5:2 | C5:1 Bb4:1 Ab4:1 F4:2 | G4:5', ak='Gm Cm Ab Gm Eb Bb Fm Gm', kurve='6 6 6 6 8 7 6 6',
                    tema=[('horn', -12, 80, 1.0)]),
        # Noe stort som puster under bakken
        side_a=dict(mel='G4:5 | Ab4:3 G4:2 | F4:3 Ab4:2 | G4:5 | Bb4:3 G4:2 | C5:3 Bb4:2 | Ab4:3 F4:2 | G4:5', ak='Gq Ab/G Fm Gq Eb Ab Fm Gq', bunn=sammen(bass('bass', 56), bass('cello', 46, 40), slagverk('taiko', 41, 'X.x.......', 46)),
                    tema=[('cello', -12, 74, 1.03)], svar=[('trombone', -12, 62, 1.02)], kurve='5 5 5 5 6 6 5 5'),
        stille=dict(mel='G4:1.5 G4:.5 Ab4:1 D5:2 | -:5 | -:5 | G4:1.5 G4:.5 Ab4:1 Eb5:2 | -:5 | -:5 | D5:1.5 C5:.5 Bb4:3 | G4:5', ak='Gq Gq Ab/G Ab/G Cm Cm Gm Gq', bunn=sammen(bass('bass', 50), drypp('marimba', 46, 51, 12, 'G Ab Bb C D Eb', 55, 75)),
                    tema=[('englesk', 0, 58, 1.04)], svar=[('klarinett', -12, 56, 1.04)], fyll=satt('stryk', 26, 3, 50, 67), kurve='4 4 4 4 4 4 4 4'),
        natt=dict(mel='D5:3 Eb5:2 | D5:5 | C5:3 Ab4:2 | Bb4:5 | -:5 | F4:3 Ab4:2 | G4:5 | -:5', ak='Gm Gm Ab Gm Eb Fm Gq Gq', bunn=sammen(bass('bass', 50), bass('cello', 38, 40), arp('harpe', '0 - 2 - 3', 40, heng=2.4)),
                  tema=[('englesk', -12, 58, 1.04)], svar=[('cello', -12, 58, 1.04)], fyll=satt('oh', 32, 3, 50, 67), kurve='4 4 4 4 5 4 4 3'),
        # Askeveien: karavanen som venter på at aska skal legge seg
        askeveien=dict(base=1, mel='G4:1 Bb4:1 C5:1 D5:2 | Eb5:1 D5:1 C5:1 D5:2 | F5:1 Eb5:1 D5:1 C5:2 | D5:5 | G4:1 Bb4:1 C5:1 D5:2 | Eb5:1 F5:1 Eb5:1 C5:2 | Bb4:1 Ab4:1 F4:1 Ab4:2 | G4:5', ak='Gm Gm Ab Gm Gm Cm Fm Gm',
                       bunn=sammen(arp('lutt', '0 2 3 2 3', 56, heng=1.2), arp('pizz', '0 - - 1 -', 52, 28, 1), slagverk('haand', 64, 'x..o..x.o.', 46)), tema=[('fele', 0, 60, .98)], svar=[('englesk', 0, 60, .99)], fyll=satt('stryk', 30, 3, 55, 71), kurve='6 6 6 6 6 6 6 5'),
        # Krateret: koret synger ned i dypet
        krateret=dict(base=1, mel='D5:5 | Eb5:3 C5:2 | D5:5 | Bb4:3 G4:2 | G4:5 | Ab4:3 C5:2 | Bb4:3 F4:2 | G4:5', ak='Gm Cm Gm Eb Eb Ab Bb Gm',
                      bunn=sammen(arp('harpe', '0 2 3 4 3', 44, heng=2), bass('bass', 46), bass('cello', 40, 40)), tema=[('oh', 0, 76, 1.03)], svar=[('horn', -12, 66, 1.02)], fyll=sammen(satt('stryk', 30, 3, 50, 68), drypp('marimba', 40, 57, 10, 'G Ab Bb C D Eb', 60, 80)), kurve='5 6 5 5 5 6 5 4'),
        # Glohavna: sjøfolk som danser på varm stein
        glohavna=dict(base=1, mel='D5:1 C5:1 Bb4:1 G4:2 | C5:1 Bb4:1 Ab4:1 F4:2 | Bb4:1 Ab4:1 G4:1 Eb4:2 | F4:1 G4:1 Ab4:1 G4:2 | D5:1 C5:1 Bb4:1 D5:2 | Eb5:1 F5:1 Eb5:1 C5:2 | Bb4:1 C5:1 Ab4:1 F4:2 | G4:5', ak='Gm Fm Eb Ab/G Gm Cm Fm Gm',
                      bunn=sammen(arp('gitar', '0 2 3 1 3', 54, heng=1.2), arp('marimba', '- 4 - 5 - 4 - 3 - 4', 44, heng=.8), arp('pizz', '0 - - 1 -', 52, 28, 1), slagverk('haand', 64, 'x..x..x.x.', 46)), tema=[('trekkspill', 0, 62, .94)], svar=[('fele', 0, 60, .94)], fyll=satt('stryk', 30, 3, 55, 71)),
    )), LAG, 2.8, .75, dict(bunn=.72, tema=1.0, svar=1.0, fyll=.55, puls=.42, kamp=1.05))

# --------------------------------------------- tåke: en spilledåse noen har glemt å skru av. Moll og dur bytter plass
STYKKER['taake'] = Stk(3, .78, med(
    dict(puls=sammen(slagverk('storslag', 36, 'X.x...', 52), slagverk('haand', 64, '..x.xx', 44), arp('pizz', '0 2 3 1 3 2', 54, 34, .8), bordun('fele', 36, 'X.xx.x')),
         kamp=sammen(slagverk('taiko', 45, 'X..x..X.x.x.|X..x..X.xXxx', 92), slagverk('storslag', 36, 'X.....X.....', 84), puls('cello', 62, 12, 40, kort=.65, tung=(0, 3, 6, 9)), puls('bass', 58, 6, 28, kort=.7, tung=(0, 3)),
                     puls('rask', 52, 12, 52, (1, 2), .55, (0, 3, 6, 9)), satt('skjelv', 48, 3, 55, 72), satt('kor', 46, 3, 55, 72))),
    drakt(
        dict(bunn=sammen(arp('harpe', '0 - 2 - 3 - | - - 4 - 3 -', 42, heng=2.6), bass('cello', 40, 40), bass('bass', 36)), tema=[('boks', 12, 66, 1.2)], svar=[('fiolin', 0, 52, 1.03)],
             fyll=sammen(satt('oh', 36, 3, 55, 72), satt('stryk', 28, 3, 52, 69)), kurve='5 5 6 5 5 6 5 4'),
        tema_a=dict(mel='G4:1.5 G4:.5 A4:1 | D5:3 | Eb5:1 D5:1 Bb4:1 | G4:3 | G4:1.5 G4:.5 A4:1 | B4:3 | C5:1 B4:.5 A4:1.5 | G4:3', ak='Gq Gm Eb Eb Gs G D7 G'),
        tema_b=dict(mel='D5:2 Eb5:1 | D5:2 Bb4:1 | C5:2 Bb4:1 | A4:3 | D5:2 F5:1 | Eb5:2 C5:1 | B4:2 A4:1 | G4:3', ak='Gm Gm Cm D Bb Cm G Gs', kurve='5 5 5 5 6 7 6 4'),
        # En barneregle, langt inne i det grå
        side_a=dict(mel='D5:1 B4:1 D5:1 | B4:3 | C5:1 A4:1 C5:1 | A4:3 | Bb4:1 G4:1 Bb4:1 | G4:3 | A4:1 F#4:1 D4:1 | G4:3', ak='G G Am Am Eb Eb D G', bunn=sammen(bass('cello', 38, 40), drypp('vibra', 42, 61, 9, 'G A Bb B C D Eb F#', 55, 74)),
                    tema=[('boks', 12, 64, 1.1)], svar=[('oh', 0, 66, 1.0)], kurve='4 4 4 4 5 5 5 4'),
        stille=dict(mel='G4:1.5 G4:.5 A4:1 | D5:3 | -:3 | -:3 | G4:1.5 G4:.5 A4:1 | Eb5:3 | -:3 | D5:3', ak='Gs Gs Eb Eb Cm Cm Gm Gs', bunn=sammen(satt('oh', 32, 3, 48, 65), bass('bass', 40)), tema=[('boks', 0, 60, 1.3)], svar=[('klarinett', 0, 50, 1.04)],
                    fyll=drypp('klang', 40, 63, 6, 'G Bb C D Eb', 74, 90), kurve='4 4 3 3 4 4 3 4'),
        natt=dict(mel='Bb4:3 | A4:2 G4:1 | D5:3 | -:3 | Eb5:3 | D5:2 C5:1 | B4:3 | -:3', ak='Gm D Gm Gm Cm Gm G G', bunn=sammen(bass('bass', 44), bass('cello', 36, 40), drypp('celesta', 40, 67, 8, 'G A Bb B C D Eb', 72, 90)), tema=[('oh', 0, 66, 1.04)], svar=[('cello', -12, 56, 1.04)],
                  fyll=satt('stryk', 26, 3, 52, 69), kurve='4 4 4 4 5 5 4 3'),
        # De fire lyktevaktene har hver sin lille låt, så de vet hvem som er på vakt
        nordtaaka=dict(base=1, mel='G5:3 | D5:3 | Eb5:3 | Bb4:3 | C5:3 | G4:3 | A4:3 | D5:3', ak='Gm Gm Eb Eb Cm Cm D D', bunn=sammen(arp('harpe', '0 2 3 4 3 2', 42, heng=2), bass('cello', 38, 40)), tema=[('celesta', 0, 62, 1.2)], svar=[('klang', 0, 58, 1.2)]),
        oesttaaka=dict(base=1, mel='G4:1 Bb4:1 D5:1 | F#5:2 D5:1 | Eb5:1 D5:1 C5:1 | D5:3 | C5:1 Bb4:1 A4:1 | Bb4:2 G4:1 | A4:1 Bb4:1 F#4:1 | G4:3', ak='Gm D Cm Gm D7 Gm D Gm', bunn=sammen(arp('gitar', '0 2 3 4 3 2', 50, heng=1.8), arp('pizz', '0 - 1', 44, 28, 1.2)), tema=[('fele', 0, 58, .98)], svar=[('klarinett', 0, 56, 1.03)]),
        soertaaka=dict(base=1, mel='B4:2 C5:1 | D5:3 | C5:2 B4:1 | G4:3 | B4:2 D5:1 | G5:3 | Eb5:2 D5:1 | D5:3', ak='G G C Em G Eb Cm G', bunn=sammen(arp('gitar', '0 - 2 3 4 3', 50, heng=1.8), bass('cello', 36, 40)), tema=[('floyte', 0, 58, 1.03)], svar=[('boks', 12, 60, 1.2)]),
        # Reisen slutter der den begynte. Dette er hele temaet, som i Dalen, men på spilledåsa
        vesttaaka=dict(base=1, mel='G4:1.5 G4:.5 A4:1 | D5:3 | C5:1.5 B4:.5 G4:1 | A4:3 | G4:1.5 G4:.5 A4:1 | E5:3 | D5:1.5 B4:.5 A4:1 | G4:3', ak='G Bm C D Em C D G', bunn=sammen(arp('harpe', '0 2 3 4 3 2', 44, heng=2), bass('cello', 38, 40)), tema=[('boks', 12, 66, 1.2)], svar=[('horn', -12, 60, 1.03)], kurve='5 5 5 5 6 7 6 5'),
    )), LAG, 4.4, .65, dict(bunn=.62, tema=1.0, svar=.95, fyll=.6, puls=.42, kamp=1.05), kbit=40)

# --------------------------------------------- sjef: temaet i fullt orkester. `kamp` kommer når sjefen har under halve livet igjen
JAG = sammen(puls('cello', 62, 8, 40, kort=.7, tung=(0, 3, 6)), puls('bass', 60, 8, 28, kort=.7, tung=(0, 3, 6)))
STYKKER['sjef'] = Stk(4, .37, drakt(
    dict(bunn=sammen(JAG, slagverk('taiko', 45, 'X..x..X.|X..x.xXx|X..x..X.|X.xX.xXx', 92), slagverk('storslag', 36, 'X...X...', 88)), tema=[('horn', -12, 98, 1.0), ('trombone', -12, 74, 1.0)],
         fyll=sammen(satt('skjelv', 52, 3, 55, 72), satt('kor', 52, 4, 55, 76), puls('rask', 52, 8, 52, (1, 2), .5, (0, 3, 6))),
         kamp=sammen(puls('rask', 60, 16, 52, (3,), .6, (0, 6, 12)), slagverk('taiko', 41, 'X.xXx.xXX.xXxXxX', 84), slagverk('storslag', 49, 'X.......|........', 60), satt('trompet', 56, 3, 60, 77)), kurve='7 7 7 7 8 8 8 7'),
    # Den reiser seg: først bare trommene, så ropet
    start=dict(mel='-:4 | -:4 | G4:.5 G4:.5 A4:1 D5:2 | -:4 | -:4 | -:4 | G4:.5 G4:.5 A4:1 Eb5:2 | D5:4', ak='Gm Gm Gm Gm Gm Gm Cm D', bunn=sammen(slagverk('taiko', 45, 'X..x..X.|X..x..Xx|X..X..X.|x.x.X.X.', 98), slagverk('storslag', 36, 'X...X...', 92), fra(2, JAG)),
               fyll=sammen(fra(4, satt('kor', 52, 4, 55, 76)), fra(2, satt('skjelv', 50, 3, 55, 72)), lop('stryk', 'D4', 1, 70, skala='G A Bb C D Eb F#', til=8)), kurve='8 7 8 7 7 7 8 9'),
    tema_a=dict(mel='G4:1 G4:.5 A4:.5 D5:2 | Eb5:1 D5:1 Bb4:2 | G4:1 G4:.5 A4:.5 Eb5:2 | D5:4 | G5:1.5 F5:.5 Eb5:2 | D5:1 C5:1 Bb4:2 | C5:1 Eb5:1 D5:1 F#4:1 | G4:4', ak='Gm Eb Cm D Eb Bb Cm>D Gm'),
    tema_b=dict(mel='D5:3 C5:1 | Bb4:2 G4:2 | Ab4:3 Bb4:1 | C5:4 | D5:3 Eb5:1 | F5:2 D5:2 | Eb5:1 D5:1 C5:1 A4:1 | G4:4', ak='Gm Gm Ab Ab Bb Bb Cm>D7 Gm', tema=[('oh', 0, 96, 1.02), ('trompet', -12, 70, 1.0)], kurve='7 7 7 7 8 9 8 7'),
    # Den trekker pusten før neste angrep
    side_a=dict(mel='G4:2 Bb4:2 | A4:4 | G4:2 C5:2 | Bb4:2 A4:2 | G4:2 Bb4:2 | D5:4 | Eb5:2 D5:1 C5:1 | D5:4', ak='Gm D Cm Gm>D Gm Gm Cm>Dm D', tema=[('trombone', -12, 86, 1.0), ('cello', -12, 80, 1.0)],
                bunn=sammen(slagverk('taiko', 45, 'X.x.....|X.x...x.', 88), puls('bass', 60, 4, 28, kort=.8), fra(4, JAG)), kurve='6 6 6 6 7 7 8 9'),
), 'bunn tema fyll kamp', 2.0, .75, dict(bunn=.95, tema=.95, fyll=.65, kamp=.8), dybde=.1)

if __name__ == '__main__':
    lag_alle(STYKKER)
