import { chordMidi, chordName, findKey, stepToMidi, type Key } from '../latverksted/theory';
import type { Song } from '../latverksted/song';
import {
    newClip,
    newId,
    newProject,
    newTrack,
    type Clip,
    type Effects,
    type Note,
    type Project,
    type Track,
    type TrackKind,
} from './model';

const BAR = 4;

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
    text: string;
    group: LoopGroup;
    kind: TrackKind;
    sound: string;
    /** Tonene for én takt med trommer, eller for alle fire akkordene. */
    make: (key: Key, chords: number[]) => { notes: Note[]; src: number };
}

const note = (at: number, len: number, pitch: number, vel = 0.8): Note => ({
    id: newId(),
    at,
    len,
    pitch,
    vel,
});

/** Trommer skrevet som tekst: x er et vanlig slag, o er et svakt, 16 tegn per takt. */
function beat(rows: Record<number, string>): Loop['make'] {
    return () => ({
        notes: Object.entries(rows).flatMap(([drum, row]) =>
            [...row.replace(/ /g, '')].flatMap((c, i) =>
                c === '.' ? [] : [note(i / 4, 0.25, Number(drum), c === 'x' ? 0.9 : 0.45)]
            )
        ),
        src: (Object.values(rows)[0].replace(/ /g, '').length / 16) * BAR,
    });
}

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

/** [slag, halvtoner over grunntonen, lengde] */
const bassline = (pattern: [number, number, number][]) =>
    onChords((key, chord) =>
        pattern.map(([at, up, len]) => note(at, len, bassTone(key, chord) + up, 0.85))
    );

const comp = (pattern: [number, number][], vel = 0.6) =>
    onChords((key, chord) =>
        pattern.flatMap(([at, len]) => chordMidi(key, chord).map((p) => note(at, len, p, vel)))
    );

const arpeggio = (order: number[], len: number, up = 0) =>
    onChords((key, chord) => {
        const [a, b, c] = chordMidi(key, chord);
        const tones = [a, b, c, a + 12, b + 12];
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

const loop = (
    group: LoopGroup,
    kind: TrackKind,
    id: string,
    name: string,
    text: string,
    sound: string,
    make: Loop['make']
): Loop => ({ id, name, text, group, kind, sound, make });

export const LOOPS: Loop[] = [
    loop(
        'Trommer',
        'drums',
        'tr-pop',
        'Poptakt',
        'Lett og fast',
        'band',
        beat({ 0: 'x.....x.x.......', 1: '....x.......x...', 4: 'x.o.x.o.x.o.x.o.' })
    ),
    loop(
        'Trommer',
        'drums',
        'tr-rock',
        'Rocketakt',
        'Hardt driv',
        'band',
        beat({ 0: 'x.......x.x.....', 1: '....x.......x...', 4: 'x.x.x.x.x.x.x.x.' })
    ),
    loop(
        'Trommer',
        'drums',
        'tr-klubb',
        'Klubb',
        'Bass på hvert slag',
        'klubb',
        beat({ 0: 'x...x...x...x...', 2: '....x.......x...', 5: '..x...x...x...x.' })
    ),
    loop(
        'Trommer',
        'drums',
        'tr-hiphop',
        'Hiphop',
        'Tung og lat',
        'hiphop',
        beat({ 0: 'x..x......x.....', 1: '....x.......x...', 4: 'x.o.x.o.x.oox.o.' })
    ),
    loop(
        'Trommer',
        'drums',
        'tr-trap',
        'Trap',
        'Rask hi-hat',
        'hiphop',
        beat({ 0: 'x.....x...x.....', 2: '........x.......', 4: 'xoxoxoxoxoxoxxxx' })
    ),
    loop(
        'Trommer',
        'drums',
        'tr-reggae',
        'Reggae',
        'Tungt på tredje slag',
        'band',
        beat({ 0: '........x.......', 3: '........x.......', 4: 'x.o.x.o.x.o.x.o.' })
    ),
    loop(
        'Trommer',
        'drums',
        'tr-ballade',
        'Ballade',
        'Rolig, god plass',
        'band',
        beat({ 0: 'x...............', 3: '........x.......', 4: 'x...o...x...o...' })
    ),
    loop(
        'Trommer',
        'drums',
        'tr-hat',
        'Bare hi-hat',
        'Fin i en intro',
        'band',
        beat({ 4: 'x.o.x.o.x.o.x.o.' })
    ),
    loop(
        'Trommer',
        'drums',
        'tr-fyll',
        'Fyll',
        'Rett før refrenget',
        'band',
        beat({ 0: 'x...x...x...x...', 1: 'x.x.xx..xxxx....', 6: '............xxxx' })
    ),

    loop(
        'Bass',
        'synth',
        'ba-lang',
        'Lange toner',
        'Én tone per takt',
        'bass',
        bassline([[0, 0, 4]])
    ),
    loop(
        'Bass',
        'synth',
        'ba-pop',
        'Popbass',
        'Følger basstromma',
        'bass',
        bassline([
            [0, 0, 1.5],
            [1.5, 0, 0.5],
            [2, 0, 1],
            [3, 7, 1],
        ])
    ),
    loop(
        'Bass',
        'synth',
        'ba-rock',
        'Rockebass',
        'Rett fram, åtte i takten',
        'bass',
        bassline([0, 0.5, 1, 1.5, 2, 2.5, 3, 3.5].map((at) => [at, 0, 0.45]))
    ),
    loop(
        'Bass',
        'synth',
        'ba-klubb',
        'Klubbass',
        'Mellom slagene',
        'synthbass',
        bassline([
            [0.5, 0, 0.4],
            [1.5, 0, 0.4],
            [2.5, 0, 0.4],
            [3.5, 12, 0.4],
        ])
    ),
    loop(
        'Bass',
        'synth',
        'ba-funk',
        'Funkbass',
        'Hopper i oktaver',
        'synthbass',
        bassline([
            [0, 0, 0.4],
            [0.75, 0, 0.25],
            [1.5, 12, 0.25],
            [2, 0, 0.4],
            [2.75, 7, 0.25],
            [3.5, 12, 0.25],
        ])
    ),
    loop(
        'Bass',
        'synth',
        'ba-808',
        '808-bass',
        'Dyp og lang',
        'dypbass',
        bassline([
            [0, 0, 1.4],
            [1.5, 0, 0.9],
            [2.5, 0, 1.4],
        ])
    ),

    loop('Akkorder', 'synth', 'ak-lang', 'Lange akkorder', 'Rolig teppe', 'teppe', comp([[0, 4]])),
    loop(
        'Akkorder',
        'synth',
        'ak-pop',
        'Popkomp',
        'Tre støt i takten',
        'piano',
        comp([
            [0, 1.5],
            [1.5, 1.5],
            [3, 1],
        ])
    ),
    loop(
        'Akkorder',
        'synth',
        'ak-klubb',
        'Klubbstøt',
        'Korte og tøffe',
        'elpiano',
        comp(
            [
                [0, 0.3],
                [0.75, 0.3],
                [1.5, 0.3],
                [2.5, 0.3],
                [3.25, 0.3],
            ],
            0.75
        )
    ),
    loop(
        'Akkorder',
        'synth',
        'ak-reggae',
        'Baktakt',
        'På slag to og fire',
        'orgel',
        comp(
            [
                [1, 0.3],
                [3, 0.3],
            ],
            0.75
        )
    ),
    loop(
        'Akkorder',
        'synth',
        'ak-gitar',
        'Gitarplukk',
        'En tone om gangen',
        'gitar',
        arpeggio([0, 2, 3, 2, 4, 2, 3, 2], 0.5)
    ),
    loop(
        'Akkorder',
        'synth',
        'ak-piano',
        'Pianobølger',
        'Myk og rolig',
        'piano',
        arpeggio([0, 1, 2, 3, 2, 1, 2, 1], 0.5)
    ),
    loop(
        'Akkorder',
        'synth',
        'ak-stryk',
        'Strykere',
        'Stort og høytidelig',
        'strykere',
        comp([[0, 4]], 0.7)
    ),

    loop(
        'Melodi',
        'synth',
        'me-krok',
        'Popkrok',
        'Setter seg på hjernen',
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
    loop(
        'Melodi',
        'synth',
        'me-lang',
        'Sangbar',
        'Lange, rolige toner',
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
    loop(
        'Melodi',
        'synth',
        'me-klokke',
        'Klokker',
        'Lett og glitrende',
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
    loop(
        'Melodi',
        'synth',
        'me-rask',
        'Rask synth',
        'Seksten toner i takten',
        'lead',
        arpeggio([0, 1, 2, 3, 2, 1, 2, 3], 0.25, 12)
    ),
    loop(
        'Melodi',
        'synth',
        'me-mork',
        'Mørk film',
        'Spent og langsom',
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
];

export const findLoop = (id: string) => LOOPS.find((l) => l.id === id) ?? LOOPS[0];

/** Løkka som et klipp på fire takter. */
export function loopClip(l: Loop, keyId: string, progression: string, at = 0, bars = 4): Clip {
    const key = findKey(keyId);
    const { notes, src } = l.make(key, chordsOf(progression, key));
    return { ...newClip(at, bars * BAR, notes, l.name), src };
}

export function loopTrack(l: Loop, color: number, name?: string): Track {
    return newTrack(l.kind, name ?? (l.group === 'Trommer' ? 'Trommer' : l.name), l.sound, color);
}

/* --- Maler ------------------------------------------------------------------------ */

interface TemplateTrack {
    name: string;
    volume?: number;
    pan?: number;
    fx?: Partial<Effects>;
    /** [løkke, første takt, antall takter] */
    clips: [string, number, number][];
}

export interface Template {
    id: string;
    name: string;
    text: string;
    tile: string;
    key: string;
    bpm: number;
    swing?: number;
    progression: string;
    tracks: TemplateTrack[];
}

export const TEMPLATES: Template[] = [
    {
        id: 'pop',
        name: 'Poplåt',
        text: 'Band med vers og refreng',
        tile: 'bg-gul text-blekk',
        key: 'C',
        bpm: 106,
        progression: 'pop',
        tracks: [
            {
                name: 'Trommer',
                clips: [
                    ['tr-hat', 0, 4],
                    ['tr-pop', 4, 7],
                    ['tr-fyll', 11, 1],
                    ['tr-rock', 12, 8],
                ],
            },
            {
                name: 'Bass',
                clips: [
                    ['ba-lang', 4, 8],
                    ['ba-pop', 12, 8],
                ],
            },
            {
                name: 'Piano',
                volume: 0.7,
                pan: -0.2,
                fx: { room: 0.3 },
                clips: [
                    ['ak-piano', 0, 12],
                    ['ak-pop', 12, 8],
                ],
            },
            { name: 'Teppe', volume: 0.6, fx: { room: 0.4 }, clips: [['ak-lang', 12, 8]] },
            {
                name: 'Solo',
                volume: 0.62,
                pan: 0.2,
                fx: { echo: 0.35, room: 0.3 },
                clips: [['me-krok', 12, 8]],
            },
        ],
    },
    {
        id: 'klubb',
        name: 'Klubb',
        text: 'Dansebeat som bygger seg opp',
        tile: 'bg-aksent text-white',
        key: 'Am',
        bpm: 124,
        progression: 'pop',
        tracks: [
            {
                name: 'Trommer',
                fx: { punch: 0.3 },
                clips: [
                    ['tr-klubb', 4, 12],
                    ['tr-klubb', 20, 8],
                ],
            },
            {
                name: 'Bass',
                clips: [
                    ['ba-klubb', 8, 8],
                    ['ba-klubb', 20, 8],
                ],
            },
            {
                name: 'Støt',
                volume: 0.7,
                fx: { echo: 0.25, room: 0.25 },
                clips: [
                    ['ak-klubb', 0, 16],
                    ['ak-klubb', 20, 8],
                ],
            },
            { name: 'Teppe', volume: 0.62, fx: { room: 0.6 }, clips: [['ak-lang', 16, 12]] },
            {
                name: 'Synth',
                volume: 0.55,
                pan: 0.25,
                fx: { echo: 0.4 },
                clips: [
                    ['me-rask', 12, 4],
                    ['me-rask', 20, 8],
                ],
            },
        ],
    },
    {
        id: 'hiphop',
        name: 'Hiphop',
        text: 'Tung beat du kan rappe over',
        tile: 'bg-blekk text-white',
        key: 'Cm',
        bpm: 84,
        swing: 0.35,
        progression: 'rolig',
        tracks: [
            { name: 'Trommer', fx: { punch: 0.3 }, clips: [['tr-hiphop', 2, 16]] },
            { name: '808', clips: [['ba-808', 2, 16]] },
            {
                name: 'El-piano',
                volume: 0.7,
                fx: { room: 0.3, high: -4 },
                clips: [['ak-klubb', 0, 18]],
            },
            {
                name: 'Klokker',
                volume: 0.6,
                pan: 0.3,
                fx: { echo: 0.4, room: 0.4 },
                clips: [['me-klokke', 10, 8]],
            },
        ],
    },
    {
        id: 'film',
        name: 'Filmmusikk',
        text: 'Stort, mørkt og spennende',
        tile: 'bg-himmel text-blekk',
        key: 'Dm',
        bpm: 72,
        progression: 'drom',
        tracks: [
            { name: 'Strykere', fx: { room: 0.6 }, clips: [['ak-stryk', 0, 16]] },
            { name: 'Dyp bass', volume: 0.75, fx: { room: 0.3 }, clips: [['ba-lang', 4, 12]] },
            {
                name: 'Fiolin',
                volume: 0.72,
                pan: 0.2,
                fx: { room: 0.6 },
                clips: [['me-mork', 4, 12]],
            },
            {
                name: 'Klokker',
                volume: 0.55,
                pan: -0.3,
                fx: { echo: 0.4, room: 0.7 },
                clips: [['me-klokke', 8, 8]],
            },
            { name: 'Trommer', volume: 0.75, fx: { room: 0.6 }, clips: [['tr-ballade', 8, 8]] },
        ],
    },
];

export function projectFromTemplate(template: Template): Project {
    return {
        ...newProject(template.name),
        bpm: template.bpm,
        key: template.key,
        swing: template.swing ?? 0,
        tracks: template.tracks.map(({ name, volume, pan, fx, clips }, i) => {
            const track = loopTrack(findLoop(clips[0][0]), i, name);
            return {
                ...track,
                volume: volume ?? track.volume,
                pan: pan ?? 0,
                fx: { ...track.fx, ...fx },
                clips: clips.map(([id, bar, bars]) =>
                    loopClip(findLoop(id), template.key, template.progression, bar * BAR, bars)
                ),
            };
        }),
    };
}

/* --- Fra Låtverksted ----------------------------------------------------------------- */

/** Gjør en låt fra Låtverksted om til spor: trommer, bass, piano og melodi. */
export async function projectFromSong(song: Song): Promise<Project> {
    const { STYLES } = await import('../latverksted/player');
    const { bassMidi } = await import('../latverksted/theory');
    const style = STYLES.find(({ id }) => id === song.style) ?? STYLES[0];
    const key = findKey(song.key);
    const tracks = [
        newTrack('drums', 'Trommer', song.style === 'dans' ? 'klubb' : 'band', 0),
        newTrack('synth', 'Bass', 'bass', 1),
        { ...newTrack('synth', 'Piano', 'piano', 2), volume: 0.7 },
        newTrack('synth', 'Melodi', 'piano', 3),
    ];
    let start = 0;
    song.parts.forEach((part) => {
        const src = part.chords.length * BAR;
        const [drums, bass, piano, melody]: Note[][] = [[], [], [], []];
        part.chords.forEach((chord, bar) => {
            const at = (step: number) => bar * BAR + step / 2;
            if (part.band.drums) {
                style.kick.forEach((s) => drums.push(note(at(s), 0.25, 0, 0.9)));
                style.snare.forEach((s) => drums.push(note(at(s), 0.25, 1, 0.9)));
                style.hat.forEach((s) => drums.push(note(at(s), 0.25, 4, s % 2 ? 0.45 : 0.9)));
            }
            if (chord === null) return;
            if (part.band.bass) {
                style.bass.forEach(([s, up, len]) =>
                    bass.push(note(at(s), len / 2, bassMidi(key, chord) - 12 + up, 0.85))
                );
            }
            if (part.band.piano) {
                const tones = chordMidi(key, chord);
                style.piano.forEach(([s, len]) =>
                    (style.broken ? [tones[[0, 1, 2, 1][s % 4]]] : tones).forEach((p) =>
                        piano.push(note(at(s), len / 2, p, 0.55))
                    )
                );
            }
        });
        part.melody.forEach((n) =>
            melody.push(note(n.at / 2, n.length / 2, stepToMidi(key, n.row), 0.95))
        );
        [drums, bass, piano, melody].forEach((notes, i) => {
            if (notes.length === 0) return;
            tracks[i].clips.push({ ...newClip(start, src * part.times, notes, part.name), src });
        });
        start += src * part.times;
    });
    return {
        ...newProject(song.title || 'Fra Låtverksted'),
        key: song.key,
        bpm: song.bpm,
        tracks: tracks.filter((track) => track.clips.length > 0),
    };
}
