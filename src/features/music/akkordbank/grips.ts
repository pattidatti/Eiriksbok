import type { Chord, QualityId } from './chords';

export type FrettedId = 'gitar' | 'ukulele';

/** Et grep. Strengene står fra venstre mot høyre slik de tegnes; null er en streng som ikke spilles. */
export interface Grip {
    name: string;
    frets: (number | null)[];
    /** Fingeren på hver streng: 1 er pekefingeren. 0 er løs streng. */
    fingers?: number[];
}

/** Løse strenger som MIDI-toner. */
export const TUNING: Record<FrettedId, number[]> = {
    gitar: [40, 45, 50, 55, 59, 64],
    ukulele: [67, 60, 64, 69],
};

const frets = (code: string) => [...code].map((c) => (c === 'x' ? null : Number(c)));
const fingers = (code: string) => [...code].map((c) => (c === 'x' ? 0 : Number(c)));

/** Vanlige åpne grep: «grunntone kvalitet» gir bånd og fingre. */
const OPEN: Record<string, [string, string]> = {
    '0 dur': ['x32010', 'x32010'],
    '0 7': ['x32310', 'x32410'],
    '0 maj7': ['x32000', 'x32000'],
    '2 dur': ['xx0232', 'xx0132'],
    '2 moll': ['xx0231', 'xx0231'],
    '2 7': ['xx0212', 'xx0213'],
    '2 maj7': ['xx0222', 'xx0123'],
    '2 m7': ['xx0211', 'xx0211'],
    '2 sus2': ['xx0230', 'xx0130'],
    '2 sus4': ['xx0233', 'xx0134'],
    '4 dur': ['022100', '023100'],
    '4 moll': ['022000', '023000'],
    '4 7': ['020100', '020100'],
    '4 maj7': ['021100', '031200'],
    '4 m7': ['020000', '020000'],
    '4 sus4': ['022200', '023400'],
    '5 dur': ['xx3211', 'xx3211'],
    '5 maj7': ['xx3210', 'xx3210'],
    '7 dur': ['320003', '210003'],
    '7 7': ['320001', '320001'],
    '7 maj7': ['320002', '320001'],
    '9 dur': ['x02220', 'x01230'],
    '9 moll': ['x02210', 'x02310'],
    '9 7': ['x02020', 'x01020'],
    '9 maj7': ['x02120', 'x02130'],
    '9 m7': ['x02010', 'x02010'],
    '9 sus2': ['x02200', 'x01200'],
    '9 sus4': ['x02230', 'x01230'],
    '11 7': ['x21202', 'x21304'],
};

/** Grep som kan flyttes langs halsen. Grunntonen er den laveste strengen som spilles. */
const MOVABLE: Record<QualityId, [open: number, shape: string, fingers: string][]> = {
    dur: [
        [4, '022100', '134211'],
        [9, 'x02220', 'x12341'],
    ],
    moll: [
        [4, '022000', '134111'],
        [9, 'x02210', 'x13421'],
    ],
    '7': [
        [4, '020100', '131211'],
        [9, 'x02020', 'x13141'],
    ],
    maj7: [
        [4, '021100', '142311'],
        [9, 'x02120', 'x13241'],
    ],
    m7: [
        [4, '020000', '131111'],
        [9, 'x02010', 'x13121'],
    ],
    sus2: [[9, 'x02200', 'x13411']],
    sus4: [
        [4, '022200', '123411'],
        [9, 'x02230', 'x12341'],
    ],
    dim: [
        [9, 'x0121x', 'x1243x'],
        [2, 'xx0131', 'xx1243'],
    ],
};

function guitarGrips({ root, quality }: Chord): Grip[] {
    const open = OPEN[`${root} ${quality}`];
    const movable = MOVABLE[quality]
        .map(([base, shape, hand]) => ({ up: (root - base + 12) % 12, shape, hand }))
        // Ved løse strenger er det flyttbare grepet det samme som det åpne.
        .filter(({ up }) => up > 0 || !open)
        .map(({ up, shape, hand }) => ({ up: up || (quality === 'dim' ? 0 : 12), shape, hand }))
        .sort((a, b) => a.up - b.up)
        .map(({ up, shape, hand }): Grip => ({
            name: up ? `${up}. bånd` : 'Åpent grep',
            frets: frets(shape).map((fret) => (fret === null ? null : fret + up)),
            fingers: up ? fingers(hand) : undefined,
        }));
    if (!open) return movable;
    return [{ name: 'Åpent grep', frets: frets(open[0]), fingers: fingers(open[1]) }, ...movable];
}

/** Ett vanlig grep per akkord, fra C og opp. */
const UKULELE: Record<QualityId, string> = {
    dur: '0003 1114 2220 0331 4442 2010 3121 0232 5343 2100 3211 4322',
    moll: '0333 1104 2210 3321 0432 1013 2120 0231 4342 2000 3111 4222',
    '7': '0001 1112 2223 3334 1202 2313 3424 0212 1323 0100 1211 2322',
    maj7: '0002 1113 2224 3335 1302 2413 3524 0222 1333 1100 3210 4321',
    m7: '3333 1102 2213 3324 0202 1313 2424 0211 1322 0000 1111 2222',
    sus2: '0233 1344 2200 3311 4422 0013 1124 0230 1341 2452 3011 4122',
    sus4: '0013 1124 0230 1341 4400 3011 4122 0233 1344 2200 3311 4422',
    dim: '5323 0104 1215 2320 0401 1512 2020 0131 1242 2353 3101 4212',
};

export function gripsFor(chord: Chord, instrument: FrettedId): Grip[] {
    if (instrument === 'gitar') return guitarGrips(chord);
    return [{ name: 'Grep', frets: frets(UKULELE[chord.quality].split(' ')[chord.root]) }];
}

/** Tonene i grepet, fra første streng til siste. */
export const gripNotes = (grip: Grip, instrument: FrettedId) =>
    grip.frets.map((fret, i) => (fret === null ? null : TUNING[instrument][i] + fret));
