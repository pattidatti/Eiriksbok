/* Bandet som spiller sammen med eleven. Alt er skrevet i slag, så det følger tempoet. */

type Instrument = 'bass' | 'kontrabass' | 'palm' | 'elgitar' | 'gitar' | 'nylon' | 'elpiano';

/** Når i takten, halvtoner over grunntonen, hvor lenge, hvor hardt. */
type BassNote = [at: number, up: number | 'ters', length: number, loud?: number];
type Stab = [at: number, length: number, loud?: number];

/** Grunntonen i bassen, og tonene akkordinstrumentet spiller (MIDI). */
type Chord = [root: number, ...notes: number[]];

export interface BandStyle {
    name: string;
    /** Lengden på en takt, i slag. */
    beats: number;
    bass: Instrument;
    comp: Instrument;
    compLoud: number;
    chords: Chord[];
    bassLine: BassNote[];
    stabs: Stab[];
}

/** Den siste tredelen av et slag, der alt som svinger lander. */
const LATE = 2 / 3;
const even = (count: number, gap: number, length: number, up = 0): BassNote[] =>
    Array.from({ length: count }, (_, i) => [i * gap, up, length, i % 2 ? 0.75 : 1]);
const chugs = (count: number, gap: number): Stab[] =>
    Array.from({ length: count }, (_, i) => [i * gap, gap * 0.8, i % 2 ? 0.7 : 1]);

export const BANDS = {
    rock: {
        name: 'Rock',
        beats: 4,
        bass: 'bass',
        comp: 'palm',
        compLoud: 0.55,
        chords: [
            [33, 45, 52, 57],
            [29, 41, 48, 53],
            [36, 48, 55, 60],
            [31, 43, 50, 55],
        ],
        bassLine: even(8, 0.5, 0.45),
        stabs: chugs(8, 0.5),
    },
    pop: {
        name: 'Pop',
        beats: 4,
        bass: 'bass',
        comp: 'elpiano',
        compLoud: 0.4,
        chords: [
            [36, 60, 64, 67],
            [31, 59, 62, 67],
            [33, 57, 60, 64],
            [29, 57, 60, 65],
        ],
        bassLine: [
            [0, 0, 1.4],
            [1.5, 0, 0.45, 0.8],
            [2, 0, 1.4],
            [3.5, 7, 0.45, 0.8],
        ],
        stabs: [
            [0, 1.8],
            [2, 1.4, 0.8],
            [3.5, 0.45, 0.7],
        ],
    },
    ballade: {
        name: 'Rolig',
        beats: 4,
        bass: 'bass',
        comp: 'gitar',
        compLoud: 0.45,
        chords: [
            [33, 57, 60, 64],
            [29, 57, 60, 65],
            [36, 55, 60, 64],
            [31, 55, 59, 62],
        ],
        bassLine: [
            [0, 0, 1.9],
            [2, 7, 1.4, 0.8],
            [3.5, 0, 0.45, 0.7],
        ],
        stabs: [
            [0, 1.9],
            [2, 1.9, 0.75],
        ],
    },
    disko: {
        name: 'Disko',
        beats: 4,
        bass: 'bass',
        comp: 'gitar',
        compLoud: 0.42,
        chords: [
            [33, 60, 64, 67],
            [38, 60, 65, 69],
            [31, 59, 62, 65],
            [36, 60, 64, 67],
        ],
        bassLine: Array.from({ length: 8 }, (_, i): BassNote => [i / 2, i % 2 ? 12 : 0, 0.4]),
        stabs: [
            [0.5, 0.2],
            [1.5, 0.2],
            [2.5, 0.2],
            [3.25, 0.15, 0.7],
            [3.5, 0.2],
        ],
    },
    funk: {
        name: 'Funk',
        beats: 4,
        bass: 'bass',
        comp: 'elpiano',
        compLoud: 0.42,
        chords: [
            [28, 56, 62, 67],
            [28, 56, 62, 67],
            [33, 55, 61, 66],
            [28, 56, 62, 67],
        ],
        bassLine: [
            [0, 0, 0.4],
            [0.75, 0, 0.2, 0.7],
            [1.5, 10, 0.2, 0.8],
            [1.75, 12, 0.4],
            [2.5, 0, 0.3, 0.9],
            [3.25, 7, 0.2, 0.7],
            [3.5, 10, 0.4, 0.9],
        ],
        stabs: [
            [0.5, 0.15],
            [1.75, 0.3],
            [3.25, 0.15, 0.8],
        ],
    },
    hiphop: {
        name: 'Hiphop',
        beats: 4,
        bass: 'bass',
        comp: 'elpiano',
        compLoud: 0.42,
        chords: [
            [33, 55, 60, 64],
            [38, 57, 60, 65],
            [28, 55, 59, 62],
            [33, 55, 60, 64],
        ],
        bassLine: [
            [0, 0, 0.7],
            [0.75, 0, 0.6, 0.8],
            [2.5, 0, 0.7],
            [3.5, 7, 0.4, 0.8],
        ],
        stabs: [
            [0, 1.3],
            [2.5, 0.9, 0.8],
        ],
    },
    shuffle: {
        name: 'Blues',
        beats: 4,
        bass: 'bass',
        comp: 'elgitar',
        compLoud: 0.34,
        chords: [
            [33, 57, 61, 67],
            [33, 57, 61, 67],
            [38, 57, 60, 66],
            [33, 57, 61, 67],
            [28, 56, 62, 64],
            [38, 57, 60, 66],
            [33, 57, 61, 67],
            [28, 56, 62, 64],
        ],
        bassLine: [0, 4, 7, 9].flatMap((up, beat): BassNote[] => [
            [beat, up, 0.6],
            [beat + LATE, up, 0.28, 0.7],
        ]),
        stabs: [
            [1, 0.3],
            [LATE + 2, 0.3, 0.8],
            [3, 0.3],
        ],
    },
    jazz: {
        name: 'Jazz',
        beats: 4,
        bass: 'kontrabass',
        comp: 'elpiano',
        compLoud: 0.36,
        chords: [
            [38, 53, 57, 60, 64],
            [31, 53, 57, 59, 64],
            [36, 52, 55, 59, 62],
            [33, 55, 58, 61, 64],
        ],
        bassLine: [
            [0, 0, 0.9],
            [1, 'ters', 0.9, 0.85],
            [2, 7, 0.9],
            [3, 6, 0.9, 0.85],
        ],
        stabs: [
            [0, 0.9, 0.9],
            [1 + LATE, 0.4],
        ],
    },
    vals: {
        name: 'Jazzvals',
        beats: 3,
        bass: 'kontrabass',
        comp: 'elpiano',
        compLoud: 0.36,
        chords: [
            [33, 55, 60, 64],
            [38, 54, 57, 60],
            [31, 54, 59, 62],
            [36, 52, 55, 59],
        ],
        bassLine: [
            [0, 0, 1.9],
            [2, 7, 0.9, 0.8],
        ],
        stabs: [
            [1, 0.5],
            [2, 0.5, 0.8],
        ],
    },
    seks: {
        name: 'Ballade i seks',
        beats: 6,
        bass: 'bass',
        comp: 'elpiano',
        compLoud: 0.38,
        chords: [
            [36, 60, 64, 67],
            [33, 57, 60, 64],
            [29, 57, 60, 65],
            [31, 55, 59, 65],
        ],
        bassLine: [
            [0, 0, 2.8],
            [3, 7, 1.8, 0.8],
            [5, 0, 0.9, 0.8],
        ],
        stabs: [
            [0, 2.8],
            [3, 2.8, 0.75],
        ],
    },
    reggae: {
        name: 'Reggae',
        beats: 4,
        bass: 'bass',
        comp: 'elgitar',
        compLoud: 0.36,
        chords: [
            [33, 57, 60, 64],
            [33, 57, 60, 64],
            [38, 57, 62, 65],
            [28, 55, 59, 64],
        ],
        bassLine: [
            [0.5, 0, 0.4],
            [1, 0, 0.8],
            [2, 7, 0.4, 0.9],
            [2.5, 5, 0.4, 0.8],
            [3, 0, 0.8],
        ],
        stabs: [
            [1, 0.18],
            [3, 0.18],
        ],
    },
    bossa: {
        name: 'Bossa nova',
        beats: 4,
        bass: 'kontrabass',
        comp: 'nylon',
        compLoud: 0.5,
        chords: [
            [38, 53, 57, 60, 64],
            [31, 53, 57, 59, 64],
            [36, 52, 55, 59, 62],
            [33, 55, 57, 61, 64],
        ],
        bassLine: [
            [0, 0, 1.3],
            [1.5, 7, 0.45, 0.8],
            [2, 7, 1.3],
            [3.5, 0, 0.45, 0.8],
        ],
        stabs: [
            [0, 0.6],
            [0.75, 0.5, 0.8],
            [1.5, 0.7],
            [2.5, 0.6],
            [3.25, 0.5, 0.8],
        ],
    },
    metal: {
        name: 'Metal',
        beats: 4,
        bass: 'bass',
        comp: 'palm',
        compLoud: 0.62,
        chords: [
            [28, 40, 47, 52],
            [28, 40, 47, 52],
            [31, 43, 50, 55],
            [29, 41, 48, 53],
        ],
        bassLine: even(8, 0.5, 0.4),
        stabs: [
            ...chugs(2, 0.5),
            [1, 0.2, 0.8],
            [1.25, 0.2, 0.7],
            [1.5, 0.4],
            ...chugs(4, 0.5).map(([at, length, loud]): Stab => [at + 2, length, loud]),
        ],
    },
    fem: {
        name: 'Fem slag',
        beats: 5,
        bass: 'kontrabass',
        comp: 'elpiano',
        compLoud: 0.4,
        chords: [
            [28, 55, 59, 64],
            [28, 55, 59, 64],
            [33, 57, 60, 64],
            [35, 54, 59, 62],
        ],
        bassLine: [
            [0, 0, 1.3],
            [1.5, 7, 0.9, 0.85],
            [3, 0, 0.9],
            [4, 7, 0.9, 0.85],
        ],
        stabs: [
            [0, 1.3],
            [1.5, 0.5, 0.8],
            [3, 0.8],
        ],
    },
    sju: {
        name: 'Sju slag',
        beats: 7,
        bass: 'bass',
        comp: 'palm',
        compLoud: 0.55,
        chords: [
            [28, 40, 47, 52],
            [31, 43, 50, 55],
            [33, 45, 52, 57],
            [31, 43, 50, 55],
        ],
        bassLine: [
            [0, 0, 1.8],
            [2, 0, 0.9, 0.8],
            [3, 7, 0.9, 0.8],
            [4, 0, 1.8],
            [6, 10, 0.9, 0.8],
        ],
        stabs: chugs(7, 1),
    },
} satisfies Record<string, BandStyle>;

export type BandId = keyof typeof BANDS;

export interface BandNote {
    instrument: Instrument;
    pitch: number;
    /** Når tonen kommer og hvor lenge den varer, i slag fra starten av runden. */
    at: number;
    length: number;
    loud: number;
}

/** Tersen i akkorden: tre halvtoner i moll, fire i dur. */
const thirdOf = (root: number, notes: number[]) =>
    notes.some((pitch) => (pitch - root) % 12 === 3) &&
    !notes.some((pitch) => (pitch - root) % 12 === 4)
        ? 3
        : 4;

/**
 * Alle tonene bandet spiller i de første `bars` taktene. Med `ending` lander bandet på én lang
 * akkord i siste takt, slik en låt slutter.
 */
export function bandNotes(id: BandId, bars: number, ending = false): BandNote[] {
    const style: BandStyle = BANDS[id];
    return Array.from({ length: bars }, (_, bar) => {
        const from = bar * style.beats;
        if (ending && bar === bars - 1) {
            const [root, ...notes] = style.chords[0];
            const length = style.beats * 0.9;
            return [
                { instrument: style.bass, pitch: root, at: from, length, loud: 0.55 },
                ...notes.map((pitch) => ({
                    instrument: style.comp,
                    pitch,
                    at: from,
                    length,
                    loud: (style.compLoud * 1.1) / Math.sqrt(notes.length),
                })),
            ];
        }
        const [root, ...notes] = style.chords[bar % style.chords.length];
        return [
            ...style.bassLine.map(([at, up, length, loud = 1]) => ({
                instrument: style.bass,
                pitch: root + (up === 'ters' ? thirdOf(root, notes) : up),
                at: from + at,
                length,
                loud: loud * 0.5,
            })),
            ...style.stabs.flatMap(([at, length, loud = 1]) =>
                notes.map((pitch) => ({
                    instrument: style.comp,
                    pitch,
                    at: from + at,
                    length,
                    loud: (loud * style.compLoud) / Math.sqrt(notes.length),
                }))
            ),
        ];
    }).flat();
}

export const instrumentsIn = (id: BandId): Instrument[] => [BANDS[id].bass, BANDS[id].comp];
