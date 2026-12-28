import { chordMidi, chordName, findKey, stepToMidi, type Key } from '../latverksted/theory';
import { BEATS, BEAT_STYLES, type Beat } from './beats';
import { eqPlace, newDevice, type Device } from './devices';
import {
    newClip,
    newMaster,
    newId,
    newTrack,
    type Clip,
    type Note,
    type Track,
    type TrackKind,
} from './model';
import { findInstrument, findKit } from './sounds';

export const BAR = 4;

/* --- Akkordrekker ------------------------------------------------------------- */

export interface Progression {
    id: string;
    name: string;
    major: number[];
    minor: number[];
}

/** Fire takter med akkorder. Alle løkkene følger den rekka eleven har valgt, så alt passer sammen. */
export const PROGRESSIONS: Progression[] = [
    { id: 'pop', name: 'Pop', major: [0, 4, 5, 3], minor: [0, 5, 2, 6] },
    { id: 'rolig', name: 'Rolig', major: [0, 3, 0, 4], minor: [0, 3, 0, 4] },
    { id: 'klassisk', name: 'Femtitall', major: [0, 5, 3, 4], minor: [0, 3, 5, 6] },
    { id: 'drom', name: 'Drøm', major: [3, 0, 4, 5], minor: [5, 6, 0, 0] },
    { id: 'episk', name: 'Episk', major: [5, 3, 0, 4], minor: [0, 5, 6, 6] },
    { id: 'jazz', name: 'Jazz', major: [1, 4, 0, 5], minor: [3, 6, 2, 5] },
    { id: 'blues', name: 'Blues', major: [0, 3, 4, 0], minor: [0, 3, 4, 0] },
    { id: 'hap', name: 'Håp', major: [3, 4, 5, 0], minor: [5, 6, 0, 2] },
    { id: 'morke', name: 'Mørk', major: [5, 5, 3, 4], minor: [0, 0, 5, 4] },
    { id: 'trapp', name: 'Nedover', major: [0, 4, 3, 1], minor: [0, 6, 5, 4] },
    { id: 'sving', name: 'To akkorder', major: [0, 0, 3, 3], minor: [0, 0, 5, 5] },
    { id: 'en', name: 'Én akkord', major: [0, 0, 0, 0], minor: [0, 0, 0, 0] },
];

export const chordsOf = (id: string, key: Key) => {
    const found = PROGRESSIONS.find((p) => p.id === id) ?? PROGRESSIONS[0];
    return key.minor ? found.minor : found.major;
};
export const chordNames = (id: string, key: Key) =>
    chordsOf(id, key).map((step) => chordName(key, step));

/* --- Løkker --------------------------------------------------------------------- */

export type LoopGroup = 'Trommer' | 'Bass' | 'Akkorder' | 'Melodi';

export interface Loop {
    id: string;
    name: string;
    /** Undergruppe i biblioteket. */
    style: string;
    group: LoopGroup;
    kind: TrackKind;
    sound: string;
    make: (key: Key, chords: number[]) => { notes: Note[]; src: number };
}

const note = (at: number, len: number, pitch: number, vel = 0.8): Note => ({
    id: newId(),
    at,
    len,
    pitch,
    vel,
});

const FORCE: Record<string, number> = { x: 0.85, o: 0.42, X: 1 };

const fromBeat = (beat: Beat): Loop => ({
    id: beat.id,
    name: beat.name,
    style: beat.style,
    group: 'Trommer',
    kind: 'drums',
    sound: beat.kit,
    make: () => {
        const src = (Math.max(...Object.values(beat.rows).map((r) => r.length)) / 16) * BAR;
        return {
            src,
            notes: Object.entries(beat.rows).flatMap(([drum, row]) =>
                [...row].flatMap((c, i) =>
                    FORCE[c] ? [note(i / 4, 0.25, Number(drum), FORCE[c])] : []
                )
            ),
        };
    },
});

/** Et mønster som gjentas på hver akkord. */
const onChords =
    (bar: (key: Key, chord: number, index: number) => Note[]): Loop['make'] =>
    (key, chords) => ({
        notes: chords.flatMap((chord, i) =>
            bar(key, chord, i).map((n) => ({ ...n, at: n.at + i * BAR }))
        ),
        src: chords.length * BAR,
    });

/** Grunntonen dypt nede, mellom E og D#. */
function bassTone(key: Key, chord: number): number {
    const root = stepToMidi(key, chord) % 12;
    return root + (root < 4 ? 36 : 24);
}

/** Slag i takten skrevet som 16 ruter. Tallet er lengden i ruter. */
const rhythm = (text: string): [number, number][] =>
    [...text].flatMap((c, i): [number, number][] =>
        c === '.' || c === '-'
            ? []
            : [[i / 4, (1 + (/^-*/.exec(text.slice(i + 1))?.[0].length ?? 0)) / 4]]
    );

/** Bass som tekst: 1 er grunntonen, 8 oktaven over, 5 kvinten. Strek holder tonen. */
const UP: Record<string, number> = { '1': 0, '5': 7, '8': 12, '0': -5 };
const bassline = (text: string) =>
    onChords((key, chord) =>
        rhythm(text).map(([at, len]) =>
            note(at, len * 0.95, bassTone(key, chord) + UP[text[at * 4]], at % 1 === 0 ? 0.9 : 0.75)
        )
    );

/** Bass til bølgesynthen, én tekst per takt. Raden under velger farten på pulsen for hver tone:
    0 er en hel takt, 2 er 1/4, 4 er 1/8, 5 er triol, 6 er 1/16 og 8 er 1/32. */
const talk = (...bars: [string, string][]) =>
    onChords((key, chord, i) => {
        const [text, pulses] = bars[i % bars.length];
        const root = bassTone(key, chord);
        const near = (step: number) => stepToMidi(key, chord + step) - stepToMidi(key, chord);
        const up: Record<string, number> = { ...UP, '3': near(2), '7': near(6) - 12 };
        return rhythm(text).map(([at, len]) => {
            const pulse = Number(pulses[at * 4]);
            return {
                ...note(at, len * 0.97, root + up[text[at * 4]], at % 1 === 0 ? 0.95 : 0.8),
                ...(Number.isInteger(pulse) && { pulse }),
            };
        });
    });

const comp = (text: string, vel = 0.6, up = 0) =>
    onChords((key, chord) =>
        rhythm(text).flatMap(([at, len]) =>
            chordMidi(key, chord).map((p) => note(at, len * 0.95, p + up, vel))
        )
    );

const arpeggio = (order: number[], len: number, up = 0) =>
    onChords((key, chord) => {
        const [a, c, e] = chordMidi(key, chord);
        const tones = [a, c, e, a + 12, c + 12];
        return Array.from({ length: BAR / len }, (_, i) =>
            note(i * len, len, tones[order[i % order.length]] + up, i % 4 === 0 ? 0.75 : 0.55)
        );
    });

/** [slag, trinn over grunntonen i akkorden, lengde], ett mønster per takt. */
const tune = (bars: [number, number, number][][]) =>
    onChords((key, chord, i) =>
        bars[i % bars.length].map(([at, step, len]) => {
            // Melodien holder seg i samme leie, uansett akkord.
            const pitch = stepToMidi(key, chord + step);
            return note(at, len, pitch > 79 ? pitch - 12 : pitch, 0.85);
        })
    );

const HEAVY = 'Dubstep og neuro';
const loop =
    (group: LoopGroup) =>
    (id: string, name: string, style: string, sound: string, make: Loop['make']): Loop => ({
        id,
        name,
        style,
        group,
        kind: 'synth',
        sound,
        make,
    });
const bass = loop('Bass');
const chords = loop('Akkorder');
const melody = loop('Melodi');

export const LOOPS: Loop[] = [
    ...BEATS.map(fromBeat),

    bass('ba-lang', 'Lange toner', 'Rolig', 'bass', bassline('1---------------')),
    bass('ba-halve', 'Halve toner', 'Rolig', 'kontrabass', bassline('1-------5-------')),
    bass('ba-sub', 'Dypt teppe', 'Rolig', 'sub', bassline('1-------------5-')),
    bass('ba-walking', 'Jazzgange', 'Rolig', 'kontrabass', bassline('1---5---8---5---')),
    bass('ba-pop', 'Popbass', 'Pop og rock', 'bass', bassline('1-----1-1---5---')),
    bass('ba-rock', 'Rockebass', 'Pop og rock', 'bass', bassline('1.1.1.1.1.1.1.1.')),
    bass('ba-motown', 'Motownbass', 'Pop og rock', 'bass', bassline('1--1..5.8-.5..1.')),
    bass('ba-80', '80-tallsbass', 'Pop og rock', 'fmbass', bassline('1.8.1.8.1.8.1.8.')),
    bass('ba-klubb', 'Klubbass', 'Klubb', 'synthbass', bassline('..1...1...1...8.')),
    bass('ba-house', 'Housebass', 'Klubb', 'housebass', bassline('1..1..1...1..5..')),
    bass('ba-acid', 'Acid', 'Klubb', 'acid', bassline('1.181.1.8.1.1.58')),
    bass('ba-rull', 'Rullende', 'Klubb', 'synthbass', bassline('.111.111.111.111')),
    bass('ba-funk', 'Funkbass', 'Funk', 'slapp', bassline('1-.1..8.1-.5..8.')),
    bass('ba-disco', 'Discobass', 'Funk', 'bass', bassline('1.8.1.8.1.8.1.85')),
    bass('ba-808', '808-bass', 'Hiphop', 'dypbass', bassline('1-----1---1-----')),
    bass('ba-trap', 'Trapbass', 'Hiphop', 'dypbass', bassline('1------1..1---8-')),
    bass('ba-drill', 'Drillbass', 'Hiphop', 'dypbass', bassline('1--1------8--5--')),
    bass('ba-reese', 'Reese', 'Hiphop', 'reese', bassline('1---------1-----')),
    bass('ba-reggae', 'Reggaebass', 'Karibisk', 'bass', bassline('1---..1.5---1---')),
    bass('ba-ton', 'Reggaetonbass', 'Karibisk', 'sub', bassline('1--1--1-1--1--5-')),

    bass(
        'ba-wobbel',
        'Klassisk wobbel',
        HEAVY,
        'b-wobbel',
        talk(
            ['1---------------', '4...............'],
            ['1-------1-------', '2.......5.......'],
            ['1---------------', '6...............'],
            ['1---1---7---3---', '4...5...6...6...']
        )
    ),
    bass(
        'ba-halvtakt',
        'Halvtaktswobbel',
        HEAVY,
        'b-wobbel',
        talk(['1-----------1-1-', '2...........4.4.'], ['1-------8---5---', '4.......6...6...'])
    ),
    bass(
        'ba-knurr',
        'Knurr',
        HEAVY,
        'b-knurr',
        talk(
            ['1-----1-........', '4.....6.........'],
            ['1---1-1-....1-1-', '5...6.6.....4.4.'],
            ['1-----1-........', '4.....6.........'],
            ['1-1-1---........', '4.4.6...........']
        )
    ),
    bass(
        'ba-yoi',
        'Yoi-svar',
        HEAVY,
        'b-yoi',
        talk(
            ['..........1---1-', '..........3...4.'],
            ['........1---....', '........2.......'],
            ['..........1---8-', '..........3...4.'],
            ['........1---1-1-', '........4...5.5.']
        )
    ),
    bass(
        'ba-riddim',
        'Riddim',
        HEAVY,
        'b-riddim',
        talk(['1--1--1-1--1--1-', '5..5..5.5..5..5.'], ['1--1--1-1---7---', '5..5..5.6...6...'])
    ),
    bass(
        'ba-skrik',
        'Skrik',
        HEAVY,
        'b-skrik',
        talk(
            ['........1-----..', '........5.......'],
            ['............8-5-', '............6.6.'],
            ['........1-----..', '........6.......'],
            ['........8-7-5-3-', '........6.6.6.6.']
        )
    ),
    bass(
        'ba-maskin',
        'Maskin',
        HEAVY,
        'b-maskin',
        talk(['1-..1-..1-1-..1-', '5...6...5.6...5.'], ['1-..1-..7---....', '5...6...7.......'])
    ),
    bass(
        'ba-nreese',
        'Rullende reese',
        HEAVY,
        'n-reese',
        talk(
            ['1-------------7-', '0...............'],
            ['1---------3---7-', '0...............'],
            ['1-------------5-', '0...............'],
            ['1-----7---5---7-', '0...............']
        )
    ),
    bass(
        'ba-neuro',
        'Neurofunk',
        HEAVY,
        'n-neuro',
        talk(
            ['1--1----..1-..1-', '4..2......4...4.'],
            ['1-----1-..1---7-', '3.....6...4...4.'],
            ['1--1----..1-..8-', '4..2......4...6.'],
            ['1-1---7-3---7---', '6.4...4.5...6...']
        )
    ),
    bass(
        'ba-nsnakk',
        'Neurosnakk',
        HEAVY,
        'n-snakk',
        talk(
            ['......1-1-......', '......4.6.......'],
            ['....1-..1-....1-', '....4...4.....6.'],
            ['......1-1---....', '......6.5.......'],
            ['....1---..8-1-8-', '....3.....6.6.6.']
        )
    ),
    bass('ba-nstikk', 'Neurostikk', HEAVY, 'n-stikk', bassline('1..1..1...1..1.8')),
    bass(
        'ba-vegg',
        'Lydvegg',
        HEAVY,
        'n-vegg',
        talk(['1---------------', '1...............'], ['1-----------7---', '2...........4...'])
    ),

    chords('ak-himmel', 'Mørk himmel', 'Teppe', 'n-atmos', comp('x---------------', 0.7)),
    chords('ak-lang', 'Lange akkorder', 'Teppe', 'teppe', comp('x---------------')),
    chords('ak-stryk', 'Strykere', 'Teppe', 'strykere', comp('x---------------', 0.7)),
    chords('ak-kor', 'Kor', 'Teppe', 'kor', comp('x---------------', 0.7)),
    chords('ak-is', 'Istoner', 'Teppe', 'is', comp('x---------------', 0.6, 12)),
    chords('ak-pop', 'Popkomp', 'Piano', 'piano', comp('x-----x-----x---')),
    chords('ak-ballade', 'Balladepiano', 'Piano', 'piano', comp('x---x---x---x---', 0.5)),
    chords('ak-piano', 'Pianobølger', 'Piano', 'piano', arpeggio([0, 1, 2, 3, 2, 1, 2, 1], 0.5)),
    chords('ak-lofi', 'Lofi-tangenter', 'Piano', 'rhodes', comp('x------x--x-----', 0.55)),
    chords('ak-jazz', 'Jazzkomp', 'Piano', 'elpiano', comp('x-....x-......x-', 0.6)),
    chords('ak-klubb', 'Klubbstøt', 'Rytmisk', 'elpiano', comp('x..x..x...x..x..', 0.75)),
    chords('ak-house', 'Housepiano', 'Rytmisk', 'piano', comp('x..x..x..x..x.x.', 0.8)),
    chords('ak-dyphouse', 'Dyp house', 'Rytmisk', 'dyp-house', comp('...x..x....x..x.', 0.75)),
    chords('ak-trance', 'Trancestøt', 'Rytmisk', 'trance', comp('x.xx.xx.x.xx.xx.', 0.7)),
    chords('ak-supersag', 'EDM-vegg', 'Rytmisk', 'supersag', comp('x--x--x--x--x-x-', 0.8)),
    chords('ak-reggae', 'Baktakt', 'Rytmisk', 'orgel', comp('....x.......x...', 0.75)),
    chords('ak-messing', 'Blåserstøt', 'Rytmisk', 'messing', comp('x.....x.x.......', 0.8)),
    chords('ak-funk', 'Funkgitar', 'Gitar', 'elgitar', comp('x.xx.x.xx.xx.x.x', 0.7, 12)),
    chords('ak-elgitar', 'Elgitar, lang', 'Gitar', 'elgitar', comp('x-----x-x-------', 0.75)),
    chords('ak-gitar', 'Gitarplukk', 'Gitar', 'gitar', arpeggio([0, 2, 3, 2, 4, 2, 3, 2], 0.5)),
    chords('ak-nylon', 'Bossagitar', 'Gitar', 'nylon', comp('x--x--x---x--x--', 0.65)),
    chords('ak-uke', 'Ukulele', 'Gitar', 'ukulele', comp('x---x-x-..x-x-x-', 0.7, 12)),
    chords('ak-harpe', 'Harpe', 'Gitar', 'harpe', arpeggio([0, 1, 2, 3, 4, 3, 2, 1], 0.25)),

    melody(
        'me-krok',
        'Popkrok',
        'Solo',
        'lead',
        tune([
            [
                [0, 0, 0.5],
                [0.5, 2, 0.5],
                [1, 4, 1],
                [2.5, 2, 0.5],
                [3, 1, 1],
            ],
            [
                [0, 0, 0.5],
                [0.5, 2, 0.5],
                [1, 4, 1.5],
                [3, 2, 1],
            ],
        ])
    ),
    melody(
        'me-edm',
        'Festivalkrok',
        'Solo',
        'supersag',
        tune([
            [
                [0, 4, 0.75],
                [0.75, 4, 0.75],
                [1.5, 2, 0.5],
                [2, 4, 0.75],
                [2.75, 5, 0.75],
                [3.5, 4, 0.5],
            ],
            [
                [0, 2, 0.75],
                [0.75, 2, 0.75],
                [1.5, 0, 0.5],
                [2, 2, 2],
            ],
        ])
    ),
    melody(
        'me-gfunk',
        'G-funk',
        'Solo',
        'gfunk',
        tune([
            [
                [0, 4, 1.5],
                [1.5, 2, 0.5],
                [2, 1, 1],
                [3, 0, 1],
            ],
            [
                [0, 2, 3],
                [3, 1, 1],
            ],
        ])
    ),
    melody(
        'me-sax',
        'Saksofon',
        'Solo',
        'saksofon',
        tune([
            [
                [0.5, 0, 0.5],
                [1, 1, 0.5],
                [1.5, 2, 1.5],
                [3, 4, 1],
            ],
            [
                [0, 2, 2],
                [2.5, 1, 0.5],
                [3, 0, 1],
            ],
        ])
    ),
    melody(
        'me-spill',
        'Dataspill',
        'Solo',
        'spill',
        tune([
            [
                [0, 0, 0.25],
                [0.25, 2, 0.25],
                [0.5, 4, 0.25],
                [0.75, 7, 0.5],
                [1.5, 4, 0.5],
                [2, 5, 0.5],
                [2.5, 4, 0.5],
                [3, 2, 1],
            ],
            [
                [0, 0, 0.5],
                [0.5, 1, 0.5],
                [1, 2, 1],
                [2.5, 4, 0.5],
                [3, 2, 1],
            ],
        ])
    ),
    melody(
        'me-lang',
        'Sangbar',
        'Rolig',
        'floyte',
        tune([
            [
                [0, 4, 2],
                [2, 2, 1],
                [3, 1, 1],
            ],
            [
                [0, 2, 3],
                [3, 1, 1],
            ],
            [
                [0, 0, 2],
                [2, 2, 2],
            ],
            [[0, 2, 4]],
        ])
    ),
    melody(
        'me-mork',
        'Mørk film',
        'Rolig',
        'strykere',
        tune([
            [
                [0, 0, 3],
                [3, 1, 1],
            ],
            [[0, 2, 4]],
            [
                [0, 1, 3],
                [3, 0, 1],
            ],
            [[0, 0, 4]],
        ])
    ),
    melody(
        'me-cello',
        'Cello',
        'Rolig',
        'cello',
        tune([
            [
                [0, 0, 2],
                [2, 1, 2],
            ],
            [
                [0, 2, 3],
                [3, 1, 1],
            ],
        ])
    ),
    melody(
        'me-stemme',
        'Stemmebiter',
        'Rolig',
        'kutt',
        tune([
            [
                [0, 4, 0.5],
                [0.75, 4, 0.25],
                [1.5, 2, 1],
                [3, 0, 0.5],
            ],
            [
                [0.5, 2, 0.5],
                [1.5, 4, 1],
                [3, 2, 0.5],
            ],
        ])
    ),
    melody(
        'me-klokke',
        'Klokker',
        'Plukk',
        'klokkespill',
        tune([
            [
                [0, 0, 0.5],
                [0.75, 2, 0.5],
                [1.5, 4, 0.5],
                [2.5, 2, 0.5],
            ],
            [
                [0, 4, 0.5],
                [0.75, 2, 0.5],
                [1.5, 0, 1],
            ],
        ])
    ),
    melody(
        'me-tropisk',
        'Tropisk',
        'Plukk',
        'tropisk',
        tune([
            [
                [0, 0, 0.5],
                [0.75, 4, 0.5],
                [1.5, 2, 0.5],
                [2, 4, 0.5],
                [2.75, 5, 0.5],
                [3.5, 4, 0.5],
            ],
            [
                [0, 2, 0.5],
                [0.75, 4, 0.5],
                [1.5, 2, 0.5],
                [2.25, 1, 0.75],
                [3, 0, 1],
            ],
        ])
    ),
    melody('me-stig', 'Lang stigning', 'Bølger og effekter', 'n-stig', (key) => ({
        notes: [note(0, 15.9, stepToMidi(key, 0), 0.9)],
        src: 16,
    })),
    melody(
        'me-zap',
        'Zap',
        'Bølger og effekter',
        'n-laser',
        tune([
            [
                [1.5, 0, 0.25],
                [3.5, 4, 0.25],
            ],
            [
                [2.75, 7, 0.25],
                [3, 0, 0.25],
            ],
        ])
    ),
    melody('me-marimba', 'Marimba', 'Plukk', 'marimba', arpeggio([0, 2, 1, 2, 3, 2, 1, 2], 0.25)),
    melody('me-rask', 'Rask synth', 'Plukk', 'plukk', arpeggio([0, 1, 2, 3, 2, 1, 2, 3], 0.25, 12)),
    melody('me-trance', 'Trance', 'Plukk', 'trance', arpeggio([0, 3, 2, 3, 1, 3, 2, 4], 0.25, 12)),
    melody('me-pizz', 'Pizzicato', 'Plukk', 'pizzicato', arpeggio([0, 2, 1, 2], 0.5, 12)),
];

export const findLoop = (id: string) => LOOPS.find((l) => l.id === id) ?? LOOPS[0];
export const LOOP_STYLES: Record<LoopGroup, readonly string[]> = {
    Trommer: BEAT_STYLES,
    Bass: [HEAVY, 'Pop og rock', 'Hiphop', 'Klubb', 'Funk', 'Karibisk', 'Rolig'],
    Akkorder: ['Piano', 'Gitar', 'Teppe', 'Rytmisk'],
    Melodi: ['Solo', 'Plukk', 'Rolig', 'Bølger og effekter'],
};

/** Løkka som et klipp. Trommer er ett mønster som gjentas, resten følger akkordrekka. */
export function loopClip(l: Loop, keyId: string, progression: string, at = 0, bars = 4): Clip {
    const key = findKey(keyId);
    const { notes, src } = l.make(key, chordsOf(progression, key));
    return { ...newClip(at, bars * BAR, notes, l.name), src };
}

/** Lengden et klipp skal ha i rutenettet: én runde. */
export const oneRound = (clip: Clip): Clip => ({ ...clip, at: 0, len: clip.src });

/** Hver rolle får sin plass: bassen eier bunnen, og resten går av veien for den og sangen. */
const PLACES = {
    beats: { kutt: 30, 'a.f': 380, 'a.g': -2.5, 'c.f': 3600, 'c.g': 2.5 },
    bass: { kutt: 34, 'a.f': 260, 'a.g': -2.5, 'b.f': 850, 'b.g': 2 },
    akkorder: { kutt: 140, 'a.f': 340, 'a.g': -3, 'c.f': 3200, 'c.g': 2, 'luft.g': 1.5 },
    teppe: { kutt: 220, 'a.f': 420, 'a.g': -3, 'c.f': 2600, 'c.g': -1.5, 'luft.g': 2 },
    melodi: { kutt: 180, 'a.f': 350, 'a.g': -2, 'c.f': 3000, 'c.g': 2.5, 'luft.g': 1.5 },
};
type Part = keyof typeof PLACES;
const PART_OF: Record<LoopGroup, Part> = {
    Trommer: 'beats',
    Bass: 'bass',
    Akkorder: 'akkorder',
    Melodi: 'melodi',
};
export function partEq(part: Part): Device {
    const { kutt, ...rest } = PLACES[part];
    const values = Object.entries(rest).map(([id, v]) => [id, id.endsWith('.f') ? eqPlace(v) : v]);
    return newDevice('eq8', { 'kutt.f': eqPlace(kutt), ...Object.fromEntries(values) });
}

export function loopTrack(l: Loop, color: number, name?: string, sound = l.sound): Track {
    const found = l.kind === 'drums' ? findKit(sound).name : findInstrument(sound).name;
    return {
        ...newTrack(l.kind, name ?? found, sound, color),
        devices: [partEq(PART_OF[l.group])],
    };
}

/** Ferdige mastere. Eleven velger en, og kan skru videre på hver del. */
export const MASTERS: { id: string; name: string; text: string; make: () => Device[] }[] = [
    { id: 'ren', name: 'Ren', text: 'Litt lim og litt løft', make: newMaster },
    {
        id: 'varm',
        name: 'Varm',
        text: 'Rundere bunn, mykere topp og litt varm vreng',
        make: () => [
            newDevice('eq8', {
                'kutt.f': eqPlace(28),
                'bunn.g': 1.5,
                'c.g': -1,
                'luft.g': -1.5,
            }),
            newDevice('vreng', { mengde: 0.05, klang: 0.95, miks: 0.25 }),
            newDevice('lim', { mengde: 0.45 }),
            newDevice('maks', { loft: 3 }),
        ],
    },
    {
        id: 'klar',
        name: 'Klar og bred',
        text: 'Mindre grøt, mer luft og bredere lyd',
        make: () => [
            newDevice('eq8', {
                'kutt.f': eqPlace(30),
                'a.g': -2,
                'c.g': 1.5,
                'luft.g': 2.5,
            }),
            newDevice('lim', { mengde: 0.3 }),
            newDevice('bredde', { bredde: 1.25 }),
            newDevice('maks', { loft: 3 }),
        ],
    },
    {
        id: 'klubb',
        name: 'Klubb',
        text: 'Høyt og tett, laget for dans',
        make: () => [
            newDevice('eq8', { 'kutt.f': eqPlace(30), 'bunn.g': 1.5, 'a.g': -1.5, 'luft.g': 1.5 }),
            newDevice('ott', { mengde: 0.12 }),
            newDevice('lim', { mengde: 0.5 }),
            newDevice('maks', { loft: 6 }),
        ],
    },
];

/** Ferdige effektkjeder: ett trykk gir en hel lyd. */
export const CHAINS: { id: string; name: string; text: string; make: () => Device[] }[] = [
    {
        id: 'k-pumpe',
        name: 'Pumpende teppe',
        text: 'Sidechain, kor og romklang',
        make: () => [
            newDevice('pump', { mengde: 0.85 }),
            newDevice('kor'),
            newDevice('rom', { miks: 0.4 }),
        ],
    },
    {
        id: 'k-rengitar',
        name: 'Ren gitar',
        text: 'Forsterker uten vreng, kor og litt rom',
        make: () => [
            newDevice('forsterker', { type: 0, mengde: 0.3 }),
            newDevice('kor', { dybde: 0.35, fart: 0.2, miks: 0.3 }),
            newDevice('rom', { miks: 0.2, rom: 0 }),
        ],
    },
    {
        id: 'k-rockgitar',
        name: 'Rockegitar',
        text: 'Vrengt forsterker i et lite rom. Fin til kraftakkorder',
        make: () => [
            newDevice('forsterker', { type: 1, mengde: 0.55 }),
            newDevice('komp', { mengde: 0.25 }),
            newDevice('rom', { miks: 0.15, rom: 0 }),
        ],
    },
    {
        id: 'k-metallgitar',
        name: 'Metallgitar',
        text: 'Tung og tett forsterker',
        make: () => [
            newDevice('forsterker', { type: 2, mengde: 0.7, bass: 0.6, midt: 0.35, topp: 0.6 }),
            newDevice('komp', { mengde: 0.3 }),
        ],
    },
    {
        id: 'k-solo',
        name: 'Gitarsolo',
        text: 'Vreng, ekko og romklang',
        make: () => [
            newDevice('forsterker', { type: 1, mengde: 0.8, midt: 0.7 }),
            newDevice('ekko', { miks: 0.28, tid: 3, igjen: 0.35 }),
            newDevice('rom', { miks: 0.25 }),
        ],
    },
    {
        id: 'k-monster',
        name: 'Monsterbass',
        text: 'Trebånd, brettet vreng og snakkefilter',
        make: () => [
            newDevice('ott', { mengde: 0.7 }),
            newDevice('vreng', { mengde: 0.35, klang: 0.8, miks: 0.5, type: 2 }),
            newDevice('snakk', { vokal: 0.2, sveip: 0.6, fart: 3, miks: 0.5 }),
            newDevice('ott', { mengde: 0.4 }),
        ],
    },
    {
        id: 'k-neuro',
        name: 'Neurokjede',
        text: 'Hull som vandrer, vreng og bredde. Slik neurofunk ofte lages',
        make: () => [
            newDevice('hull', { frekvens: 0.35, bredde: 0.8, sveip: 0.5, fart: 1 }),
            newDevice('vreng', { mengde: 0.4, klang: 0.85, miks: 0.6 }),
            newDevice('hull', { frekvens: 0.55, bredde: 0.5, sveip: 0.35, fart: 0 }),
            newDevice('ott', { mengde: 0.65, topp: 2 }),
            newDevice('bredde', { bredde: 1.4 }),
        ],
    },
    {
        id: 'k-radio',
        name: 'Gammel radio',
        text: 'Tynn og skrapete',
        make: () => [
            newDevice('filter', { type: 2, frekvens: 0.57, spiss: 0.2, sveip: 0 }),
            newDevice('vreng', { mengde: 0.45, klang: 0.4 }),
        ],
    },
    {
        id: 'k-lofi',
        name: 'Lofi-kassett',
        text: 'Varm, dempet og litt sur',
        make: () => [
            newDevice('filter', { type: 0, frekvens: 0.66, spiss: 0.1, sveip: 0.04 }),
            newDevice('knus', { mengde: 0.3, miks: 0.35 }),
            newDevice('kor', { dybde: 0.35, fart: 0.15, miks: 0.35 }),
        ],
    },
    {
        id: 'k-vokal',
        name: 'Klar vokal',
        text: 'Gjør sang tydelig i miksen',
        make: () => [
            newDevice('eq', { bass: -6, midt: 2, topp: 4 }),
            newDevice('komp', { mengde: 0.5, ut: 3 }),
            newDevice('ekko', { miks: 0.15, igjen: 0.25 }),
            newDevice('rom', { miks: 0.25 }),
        ],
    },
    {
        id: 'k-katedral',
        name: 'Katedral',
        text: 'Stort og fjernt',
        make: () => [
            newDevice('ekko', { miks: 0.3, tid: 3 }),
            newDevice('rom', { miks: 0.75, rom: 2 }),
        ],
    },
    {
        id: 'k-trommer',
        name: 'Feite trommer',
        text: 'Tett og hardt trommesett',
        make: () => [
            newDevice('eq', { bass: 4, topp: 3 }),
            newDevice('vreng', { mengde: 0.2, miks: 0.35 }),
            newDevice('komp', { mengde: 0.55, ut: 2 }),
        ],
    },
    {
        id: 'k-romferd',
        name: 'Romferd',
        text: 'Svevende og bredt',
        make: () => [
            newDevice('faser', { dybde: 0.8 }),
            newDevice('panner'),
            newDevice('ekko', { miks: 0.45, igjen: 0.65 }),
            newDevice('rom', { miks: 0.6, rom: 2 }),
        ],
    },
    {
        id: 'k-hakket',
        name: 'Hakket trance',
        text: 'Lange toner blir rytme',
        make: () => [newDevice('hakk'), newDevice('filter', { sveip: 0.5 }), newDevice('ekko')],
    },
    {
        id: 'k-fingre',
        name: 'Magiske fingre',
        text: 'Én tangent blir en hel arpeggio',
        make: () => [
            newDevice('akkord'),
            newDevice('arp'),
            newDevice('ekko', { miks: 0.3 }),
            newDevice('rom', { miks: 0.35 }),
        ],
    },
];
