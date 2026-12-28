import {
    plainName,
    qualityOf,
    rootName,
    spellTone,
    type Chord,
    type QualityId,
} from '../akkordbank/chords';

export type Mood = 'moll' | 'dur';

/** Tonearten: C er 0. */
export interface Key {
    root: number;
    mood: Mood;
}

/** En akkord regnet fra tonearten, så hele rekka flytter seg når eleven bytter toneart. */
export interface JamChord {
    /** Halvtoner over grunntonen i tonearten. */
    up: number;
    quality: QualityId;
}

export const sameChords = (a: JamChord[], b: JamChord[]) =>
    a.length === b.length && a.every((c, i) => c.up === b[i].up && c.quality === b[i].quality);

/* --- Skalaer ---------------------------------------------------------------- */

export type ScaleId =
    'femtoner' | 'blues' | 'hel' | 'dorisk' | 'frygisk' | 'miksolydisk' | 'lydisk' | 'akkord';

export interface Scale {
    id: ScaleId;
    name: string;
    /** Halvtoner over grunntonen. */
    steps: number[];
    text: string;
}

const CHORD_ONLY: Scale = {
    id: 'akkord',
    name: 'Bare akkorden',
    steps: [],
    text: 'Tonene skifter for hver akkord. Alt du spiller passer.',
};

export const SCALES: Record<Mood, Scale[]> = {
    moll: [
        {
            id: 'femtoner',
            name: 'Fem toner (pentaton)',
            steps: [0, 3, 5, 7, 10],
            text: 'Begynn her. Fem toner som låter bra i nesten all rock og blues.',
        },
        {
            id: 'blues',
            name: 'Bluesskala',
            steps: [0, 3, 5, 6, 7, 10],
            text: 'Pentaton med én ekstra sur tone. Gli forbi den, ikke bli stående.',
        },
        {
            id: 'hel',
            name: 'Hele mollskalaen',
            steps: [0, 2, 3, 5, 7, 8, 10],
            text: 'Alle sju tonene i moll. Flere valg, men lettere å bomme.',
        },
        {
            id: 'dorisk',
            name: 'Dorisk',
            steps: [0, 2, 3, 5, 7, 9, 10],
            text: 'Som moll, men sjette tone er høyere. Litt lysere.',
        },
        {
            id: 'frygisk',
            name: 'Frygisk',
            steps: [0, 1, 3, 5, 7, 8, 10],
            text: 'Som moll, men andre tone er lavere. Mørk, med spansk preg.',
        },
        CHORD_ONLY,
    ],
    dur: [
        {
            id: 'femtoner',
            name: 'Fem toner (pentaton)',
            steps: [0, 2, 4, 7, 9],
            text: 'Begynn her. Fem lyse toner som låter bra i pop og country.',
        },
        {
            id: 'hel',
            name: 'Hele durskalaen',
            steps: [0, 2, 4, 5, 7, 9, 11],
            text: 'Alle sju tonene i dur. Flere valg, men lettere å bomme.',
        },
        {
            id: 'miksolydisk',
            name: 'Miksolydisk',
            steps: [0, 2, 4, 5, 7, 9, 10],
            text: 'Som dur, men sjuende tone er lavere. Rocka.',
        },
        {
            id: 'lydisk',
            name: 'Lydisk',
            steps: [0, 2, 4, 6, 7, 9, 11],
            text: 'Som dur, men fjerde tone er høyere. Svevende, som filmmusikk.',
        },
        CHORD_ONLY,
    ],
};

export const findScale = (mood: Mood, id: ScaleId) =>
    SCALES[mood].find((scale) => scale.id === id) ?? SCALES[mood][0];

/* --- Navn ------------------------------------------------------------------- */

/** Hvor mange tonenavn opp hver halvtone ligger i tonearten. */
const LETTER = [0, 1, 1, 2, 2, 3, 4, 4, 5, 5, 6, 6];
export const NUMBERS = ['1', 'b2', '2', 'b3', '3', '4', 'b5', '5', 'b6', '6', 'b7', '7'];

export const keyRoot = ({ root, mood }: Key) => rootName({ root, quality: mood });
export const keyName = (key: Key) => `${keyRoot(key)}-${key.mood}`;

/** Dobbelt kryss og dobbel b er riktig, men uleselig. Da brukes det enkle navnet. */
const simple = (name: string, pitch: number) => (name.length > 2 ? plainName(pitch) : name);

export function toneName(key: Key, up: number): string {
    // Lydisk har en høy fjerde tone, ikke en lav femte.
    const letter = up === 6 && key.mood === 'dur' ? 3 : LETTER[up];
    return simple(spellTone(key.root, keyRoot(key), up, letter), key.root + up);
}

export const absolute = (key: Key, { up, quality }: JamChord): Chord => ({
    root: (key.root + up) % 12,
    quality,
});

export const jamChordName = (key: Key, chord: JamChord) =>
    toneName(key, chord.up) + qualityOf(absolute(key, chord)).suffix;

/* --- Tonene på halsen -------------------------------------------------------- */

export type Role = 'grunn' | 'akkord' | 'skala';

export const ROLE_STYLE: Record<Role, string> = {
    grunn: 'bg-korall text-blekk',
    akkord: 'bg-gul text-blekk',
    skala: 'bg-side text-blekk',
};

export interface Tone {
    name: string;
    number: string;
    role: Role;
}

/** Alle tonene som passer nå: skalaen, og akkorden som spilles. Nøkkelen er tonen, der C er 0. */
export function tonesNow(key: Key, scale: Scale, chord: JamChord | null): Map<number, Tone> {
    const tones = new Map<number, Tone>();
    scale.steps.forEach((up) =>
        tones.set((key.root + up) % 12, {
            name: toneName(key, up),
            number: NUMBERS[up],
            role: 'skala',
        })
    );
    if (!chord) return tones;
    const { root } = absolute(key, chord);
    const { steps, letters } = qualityOf(absolute(key, chord));
    steps.forEach((step, i) => {
        const pitch = (root + step) % 12;
        tones.set(pitch, {
            name: simple(spellTone(root, toneName(key, chord.up), step, letters[i]), pitch),
            number: NUMBERS[(chord.up + step) % 12],
            role: i === 0 ? 'grunn' : 'akkord',
        });
    });
    return tones;
}

export const GUITAR = [40, 45, 50, 55, 59, 64];
export const BASS = [28, 33, 38, 43];
export const STRING_NAMES: Record<'gitar' | 'bass', string[]> = {
    gitar: ['E', 'A', 'D', 'G', 'H', 'E'],
    bass: ['E', 'A', 'D', 'G'],
};

/** Stedet på halsen der hånda kan stå stille og nå hele skalaen: fra og til bånd. */
export function handPosition(key: Key): [number, number] {
    const fret = (key.root + 12 - 4) % 12;
    return fret === 0 ? [0, 3] : [fret - 1, fret + 3];
}

/** Tastene A til Æ. */
export const KEY_COUNT = 11;

/** Toner nedenfra og opp fra laveste grunntone, til tastaturet. */
export function ladder(key: Key, pitches: Iterable<number>, count: number): number[] {
    const allowed = new Set(pitches);
    const start = 40 + ((key.root + 12 - 4) % 12);
    const notes: number[] = [];
    for (let midi = start; notes.length < count && midi < start + 36; midi++) {
        if (allowed.has(midi % 12)) notes.push(midi);
    }
    return notes;
}

/** Hvor tonen ligger på halsen, helst der hånda står. */
export function placeOnNeck(midi: number, [from, to]: [number, number]) {
    const away = (fret: number) => Math.max(from - fret, fret - to, 0);
    return GUITAR.map((open, string) => ({ string, fret: midi - open }))
        .filter(({ fret }) => fret >= 0 && fret <= 22)
        .sort((a, b) => away(a.fret) - away(b.fret))[0];
}

/* --- Akkordrekker ------------------------------------------------------------ */

export interface Progression {
    id: string;
    name: string;
    mood: Mood | 'begge';
    chords: JamChord[];
}

const row = (code: string): JamChord[] =>
    code.split(' ').map((part) => {
        const [up, quality = 'dur'] = part.split(':');
        return { up: Number(up), quality: quality as QualityId };
    });

export const PROGRESSIONS: Progression[] = [
    { id: 'episk', name: 'Storslått', mood: 'moll', chords: row('0:moll 8 3 10') },
    { id: 'bolge', name: 'Bølger', mood: 'moll', chords: row('0:moll 10 8 10') },
    { id: 'spansk', name: 'Spansk trapp', mood: 'moll', chords: row('0:moll 10 8 7') },
    { id: 'drivende', name: 'Drivende', mood: 'moll', chords: row('0:moll 8 10 0:moll') },
    { id: 'mork', name: 'Mørk', mood: 'moll', chords: row('0:moll 8 5:moll 10') },
    { id: 'alvor', name: 'Alvorlig', mood: 'moll', chords: row('0:moll 5:moll 0:moll 7') },
    { id: 'ring', name: 'I ring', mood: 'moll', chords: row('0:moll 5:moll 10 3') },
    { id: 'molljazz', name: 'Jazz i moll', mood: 'moll', chords: row('2:dim 7:7 0:moll 0:moll') },
    { id: 'pop', name: 'Popfavoritten', mood: 'dur', chords: row('0 7 9:moll 5') },
    { id: 'femti', name: '50-tallet', mood: 'dur', chords: row('0 9:moll 5 7') },
    { id: 'tre', name: 'Tre akkorder', mood: 'dur', chords: row('0 5 7 0') },
    { id: 'varm', name: 'Varm', mood: 'dur', chords: row('0 4:moll 5 7') },
    { id: 'rocka', name: 'Rocka', mood: 'dur', chords: row('0 10 5 0') },
    { id: 'vri', name: 'Med en vri', mood: 'dur', chords: row('0 4 5 5:moll') },
    { id: 'jazz', name: 'Jazz', mood: 'dur', chords: row('2:m7 7:7 0:maj7 0:maj7') },
    { id: 'jazzring', name: 'Jazz i ring', mood: 'dur', chords: row('0:maj7 9:m7 2:m7 7:7') },
    {
        id: 'blues12',
        name: '12-takters blues',
        mood: 'begge',
        chords: row('0:7 0:7 0:7 0:7 5:7 5:7 0:7 0:7 7:7 5:7 0:7 7:7'),
    },
    { id: 'blueskort', name: 'Kort blues', mood: 'begge', chords: row('0:7 5:7 0:7 7:7') },
    { id: 'mollblues', name: 'Mollblues', mood: 'moll', chords: row('0:m7 5:m7 0:m7 7:7') },
];

export const progressionsFor = (mood: Mood) =>
    PROGRESSIONS.filter((p) => p.mood === mood || p.mood === 'begge');

/** Akkordene eleven kan bygge med. */
export const BUILDING: Record<Mood, JamChord[]> = {
    moll: row('0:moll 3 5:moll 7:moll 7 8 10 0:7 5:7 7:7'),
    dur: row('0 2:moll 4:moll 5 7 9:moll 10 0:7 5:7 7:7'),
};
export const MAX_CHORDS = 16;
