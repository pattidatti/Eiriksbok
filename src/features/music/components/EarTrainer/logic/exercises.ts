import type { Note } from './sounds';

export type ModeId = 'interval' | 'chord' | 'rhythm';

export interface Option {
    id: string;
    name: string;
    /** Noe eleven kan kjenne lyden igjen på. */
    hint: string;
    /** Halvtoner over den første tonen, eller antall slag i takten. */
    steps: number[];
}

export interface Level {
    id: number;
    name: string;
    options: string[];
    /** Toner: spill dem noen ganger samtidig. Takt: legg en melodi oppå. */
    harder?: boolean;
}

export interface Mode {
    id: ModeId;
    label: string;
    question: string;
    intro: string;
    options: Option[];
    levels: Level[];
}

export interface Question {
    answer: string;
    /** Den laveste tonen. */
    root: number;
    together: boolean;
    melody: number[] | null;
}

export const LOWEST_KEY = 48;
export const HIGHEST_KEY = 72;
export const ROUND_LENGTH = 10;

const INTERVALS: Option[] = [
    { id: '0', name: 'Prim', hint: 'Samme tone to ganger', steps: [0, 0] },
    { id: '1', name: 'Liten sekund', hint: 'Haisommer', steps: [0, 1] },
    { id: '2', name: 'Stor sekund', hint: 'Fader Jakob', steps: [0, 2] },
    { id: '3', name: 'Liten ters', hint: 'Smoke on the Water', steps: [0, 3] },
    { id: '4', name: 'Stor ters', hint: 'When the Saints', steps: [0, 4] },
    { id: '5', name: 'Kvart', hint: 'Brudemarsjen', steps: [0, 5] },
    { id: '6', name: 'Tritonus', hint: 'The Simpsons', steps: [0, 6] },
    { id: '7', name: 'Kvint', hint: 'Blinke, blinke', steps: [0, 7] },
    { id: '8', name: 'Liten sekst', hint: 'The Entertainer', steps: [0, 8] },
    { id: '9', name: 'Stor sekst', hint: 'My Bonnie', steps: [0, 9] },
    { id: '10', name: 'Liten septim', hint: 'Somewhere', steps: [0, 10] },
    { id: '11', name: 'Stor septim', hint: 'Take On Me', steps: [0, 11] },
    { id: '12', name: 'Oktav', hint: 'Over the Rainbow', steps: [0, 12] },
];

const CHORDS: Option[] = [
    { id: 'dur', name: 'Dur', hint: 'Lys og glad', steps: [0, 4, 7] },
    { id: 'moll', name: 'Moll', hint: 'Mørk og trist', steps: [0, 3, 7] },
    { id: 'dur7', name: 'Dur 7', hint: 'Vil videre, som i blues', steps: [0, 4, 7, 10] },
    { id: 'moll7', name: 'Moll 7', hint: 'Myk, som i soul', steps: [0, 3, 7, 10] },
    { id: 'sus4', name: 'Sus4', hint: 'Svever og venter', steps: [0, 5, 7] },
    { id: 'dim', name: 'Dim', hint: 'Skummel og spent', steps: [0, 3, 6] },
];

const METERS: Option[] = [
    { id: '3', name: '3 slag', hint: 'Som en vals', steps: [3] },
    { id: '4', name: '4 slag', hint: 'Som pop og rock', steps: [4] },
    { id: '5', name: '5 slag', hint: 'Skeiv og uvanlig', steps: [5] },
];

export const MODES: Mode[] = [
    {
        id: 'interval',
        label: 'Toner',
        question: 'Hvor langt er det mellom tonene?',
        intro: 'Avstanden mellom to toner kalles et intervall. Sangen på kortet har det samme hoppet.',
        options: INTERVALS,
        levels: [
            { id: 1, name: 'Tre å starte med', options: ['0', '7', '12'] },
            { id: 2, name: 'Fem hopp', options: ['0', '4', '5', '7', '12'] },
            { id: 3, name: 'Små trinn', options: ['1', '2', '3', '4', '5'] },
            { id: 4, name: 'Store sprang', options: ['7', '8', '9', '10', '11', '12'] },
            { id: 5, name: 'Alle', options: INTERVALS.map(({ id }) => id), harder: true },
        ],
    },
    {
        id: 'chord',
        label: 'Akkorder',
        question: 'Hvilken akkord hører du?',
        intro: 'En akkord er flere toner som klinger sammen. Trykk på kortene og hør stemningen.',
        options: CHORDS,
        levels: [
            { id: 1, name: 'Dur og moll', options: ['dur', 'moll'] },
            { id: 2, name: 'Med dur 7', options: ['dur', 'moll', 'dur7'] },
            { id: 3, name: 'Med moll 7', options: ['dur', 'moll', 'dur7', 'moll7'] },
            { id: 4, name: 'Alle', options: CHORDS.map(({ id }) => id) },
        ],
    },
    {
        id: 'rhythm',
        label: 'Takt',
        question: 'Hvor mange slag er det i hver takt?',
        intro: 'Det første slaget i takten er dypt og sterkt. Tell til det kommer igjen.',
        options: METERS,
        levels: [
            { id: 1, name: '3 eller 4', options: ['3', '4'] },
            { id: 2, name: '3, 4 eller 5', options: ['3', '4', '5'] },
            { id: 3, name: 'Med melodi', options: ['3', '4', '5'], harder: true },
        ],
    },
];

const BEAT_SEC = 0.46;
const BARS = 3;
const BASS_KEYS = [48, 55, 48];
const CHORD_KEYS = [60, 64, 67];
const MELODY_KEYS = [67, 69, 72, 64];

const pick = <T>(list: T[]): T => list[Math.floor(Math.random() * list.length)];

/** Trekker et nytt spørsmål. Samme svar kan komme igjen, men aldri tre ganger på rad. */
export function nextQuestion(mode: Mode, level: Level, earlier: string[]): Question {
    const [a, b] = earlier.slice(-2);
    const pool =
        a !== undefined && a === b ? level.options.filter((id) => id !== a) : level.options;
    const answer = pick(pool);
    const top = Math.max(...optionOf(mode, answer).steps);
    const room = mode.id === 'rhythm' ? 0 : Math.min(9, HIGHEST_KEY - LOWEST_KEY - top);
    const melody =
        mode.id === 'rhythm' && level.harder
            ? Array.from({ length: BARS * 5 * 2 }, () =>
                  Math.random() < 0.6 ? pick(MELODY_KEYS) : 0
              )
            : null;
    return {
        answer,
        root: LOWEST_KEY + Math.floor(Math.random() * (room + 1)),
        together: mode.id === 'interval' && !!level.harder && Math.random() < 0.5,
        melody,
    };
}

export function optionOf(mode: Mode, id: string): Option {
    return mode.options.find((option) => option.id === id) ?? mode.options[0];
}

/** Bass på eneren og akkorder på resten, så øret finner starten på takten. */
function meterNotes(beats: number, melody: number[] | null): Note[] {
    const notes: Note[] = [];
    for (let beat = 0; beat < beats * BARS; beat++) {
        const at = beat * BEAT_SEC;
        if (beat % beats === 0) {
            notes.push({ midi: BASS_KEYS[beat / beats], at, length: 0.5, volume: 1 });
        } else {
            CHORD_KEYS.forEach((midi) => notes.push({ midi, at, length: 0.2, volume: 0.32 }));
        }
        [0, 1].forEach((half) => {
            const midi = melody?.[beat * 2 + half];
            if (midi)
                notes.push({ midi, at: at + (half * BEAT_SEC) / 2, length: 0.2, volume: 0.45 });
        });
    }
    return notes;
}

/** Lyden til ett av svarene, på samme tone som spørsmålet, så de kan sammenlignes. */
export function notesFor(mode: Mode, optionId: string, question: Question): Note[] {
    const { steps } = optionOf(mode, optionId);
    if (mode.id === 'rhythm') return meterNotes(steps[0], question.melody);
    const keys = steps.map((step) => question.root + step);
    if (mode.id === 'chord') {
        // Først samlet, så tone for tone.
        return [
            ...keys.map((midi) => ({ midi, at: 0, length: 1.3 })),
            ...keys.map((midi, i) => ({ midi, at: 1.4 + i * 0.32, length: 0.5, volume: 0.6 })),
        ];
    }
    return keys.map((midi, i) => ({
        midi,
        at: question.together ? 0 : i * 0.7,
        length: question.together ? 1.4 : i === 0 ? 0.65 : 1,
    }));
}

/** Hvilket slag i takten en tid hører til, fra 0. */
export function beatAtTime(at: number, beats: number): number {
    return Math.floor(at / BEAT_SEC + 0.01) % beats;
}

export function starsFor(correct: number): number {
    if (correct >= 9) return 3;
    if (correct >= 7) return 2;
    return correct >= 5 ? 1 : 0;
}
