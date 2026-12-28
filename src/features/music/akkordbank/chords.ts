export type QualityId = 'dur' | 'moll' | '7' | 'maj7' | 'm7' | 'sus2' | 'sus4' | 'dim';

export interface Quality {
    id: QualityId;
    name: string;
    /** Det som skrives etter grunntonen: Cm7. */
    suffix: string;
    /** Halvtoner over grunntonen. */
    steps: number[];
    /** Hvor mange tonenavn opp hver tone ligger: tersen er 2, kvinten 4. */
    letters: number[];
    text: string;
}

const quality = (
    id: QualityId,
    name: string,
    suffix: string,
    steps: number[],
    letters: number[],
    text: string
): Quality => ({ id, name, suffix, steps, letters, text });

export const QUALITIES: Quality[] = [
    quality('dur', 'Dur', '', [0, 4, 7], [0, 2, 4], 'Lys og åpen. Den vanligste akkorden i pop.'),
    quality('moll', 'Moll', 'm', [0, 3, 7], [0, 2, 4], 'Mørkere enn dur. Bare én tone er flyttet.'),
    quality('7', '7', '7', [0, 4, 7, 10], [0, 2, 4, 6], 'Urolig. Den vil videre til neste akkord.'),
    quality('maj7', 'Maj7', 'maj7', [0, 4, 7, 11], [0, 2, 4, 6], 'Myk og drømmende.'),
    quality(
        'm7',
        'Moll 7',
        'm7',
        [0, 3, 7, 10],
        [0, 2, 4, 6],
        'Moll med en rundere og mykere klang.'
    ),
    quality('sus2', 'Sus2', 'sus2', [0, 2, 7], [0, 1, 4], 'Svevende. Verken dur eller moll.'),
    quality(
        'sus4',
        'Sus4',
        'sus4',
        [0, 5, 7],
        [0, 3, 4],
        'Spent. Den vil gjerne falle på plass i dur.'
    ),
    quality('dim', 'Dim', 'dim', [0, 3, 6], [0, 2, 4], 'Spent og skummel, som i en grøsser.'),
];

export interface Chord {
    /** Grunntonen, der C er 0. */
    root: number;
    quality: QualityId;
}

export const qualityOf = ({ quality: id }: Chord) => QUALITIES.find((q) => q.id === id)!;
export const sameChord = (a: Chord, b: Chord) => a.root === b.root && a.quality === b.quality;

const LETTERS = ['C', 'D', 'E', 'F', 'G', 'A', 'H'];
const NATURAL = [0, 2, 4, 5, 7, 9, 11];

const ROOTS = ['C', 'Db', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'Ab', 'A', 'Bb', 'H'];
/** I moll og dim skrives noen grunntoner med kryss, så tonene får enkle navn. */
const MINOR_ROOTS: Record<number, string> = { 1: 'C#', 8: 'G#' };
const DIM_ROOTS: Record<number, string> = { 1: 'C#', 3: 'D#', 8: 'G#', 10: 'A#' };

export function rootName({ root, quality: id }: Chord): string {
    const special = id === 'dim' ? DIM_ROOTS : id === 'moll' || id === 'm7' ? MINOR_ROOTS : {};
    return special[root] ?? ROOTS[root];
}

export const chordName = (chord: Chord) => rootName(chord) + qualityOf(chord).suffix;

/** Navnet på tonen `step` halvtoner over en grunntone, når den ligger `letter` tonenavn opp. */
export function spellTone(root: number, rootLabel: string, step: number, letter: number): string {
    const at = (LETTERS.indexOf(rootLabel[0].replace('B', 'H')) + letter) % 7;
    const change = ((root + step - NATURAL[at] + 18) % 12) - 6;
    // Tonen under H heter Bb, ikke Hb.
    const name = at === 6 && change < 0 ? 'B' : LETTERS[at];
    return name + (change > 0 ? '#'.repeat(change) : 'b'.repeat(-change));
}

/** Navnet på hver tone, skrevet slik den heter i akkorden: Eb i Cm, ikke D#. */
export function toneNames(chord: Chord): string[] {
    const { steps, letters } = qualityOf(chord);
    return steps.map((step, i) => spellTone(chord.root, rootName(chord), step, letters[i]));
}

/** Det enkleste navnet på en tone, uten å vite hvilken akkord den hører til. */
export const plainName = (pitch: number) => ROOTS[pitch % 12];

const ROLES: Record<number, string> = {
    0: 'Grunntone',
    2: 'Sekund',
    3: 'Liten ters',
    4: 'Stor ters',
    5: 'Kvart',
    6: 'Forminsket kvint',
    7: 'Kvint',
    10: 'Liten septim',
    11: 'Stor septim',
};
export const toneRoles = (chord: Chord) => qualityOf(chord).steps.map((step) => ROLES[step]);

export const pitchClasses = (chord: Chord) =>
    qualityOf(chord).steps.map((step) => (chord.root + step) % 12);

/** Grunntonen nederst, fra C midt på pianoet. */
export const pianoNotes = (chord: Chord) =>
    qualityOf(chord).steps.map((step) => 60 + chord.root + step);

/** Akkorder fra samme toneart, som låter bra etter denne. */
export function friends({ root, quality: id }: Chord): Chord[] {
    const at = (up: number, q: QualityId): Chord => ({ root: (root + up) % 12, quality: q });
    if (id === 'moll' || id === 'm7') {
        return [at(3, 'dur'), at(5, 'moll'), at(8, 'dur'), at(10, 'dur')];
    }
    if (id === '7') return [at(5, 'dur'), at(5, 'moll')];
    if (id === 'dim') return [at(1, 'dur'), at(1, 'moll')];
    if (id === 'sus2' || id === 'sus4') return [at(0, 'dur'), at(0, 'moll')];
    return [at(5, 'dur'), at(7, 'dur'), at(9, 'moll'), at(2, 'moll')];
}

const ALIASES: Record<string, QualityId> = {
    '': 'dur',
    dur: 'dur',
    maj: 'dur',
    major: 'dur',
    moll: 'moll',
    m: 'moll',
    min: 'moll',
    minor: 'moll',
    '7': '7',
    maj7: 'maj7',
    m7: 'm7',
    min7: 'm7',
    moll7: 'm7',
    sus: 'sus4',
    sus2: 'sus2',
    sus4: 'sus4',
    dim: 'dim',
    '°': 'dim',
};

/** Leser det eleven skriver: «Am», «f#m7», «Bb», «a-moll». B leses som H, slik det er på engelsk. */
export function parseChord(text: string): Chord | null {
    const match = /^([a-h])([#b♯♭]?)(.*)$/i.exec(text.replace(/[\s-]/g, ''));
    if (!match) return null;
    const [, letter, sign, rest] = match;
    const upper = letter.toUpperCase() === 'B' ? 'H' : letter.toUpperCase();
    const change = { '#': 1, '♯': 1, b: -1, '♭': -1 }[sign.toLowerCase()] ?? 0;
    // Stor M betyr maj7 i CM7, mens liten m betyr moll.
    const id = rest === 'M7' ? 'maj7' : ALIASES[rest.toLowerCase()];
    if (!id) return null;
    return { root: (NATURAL[LETTERS.indexOf(upper)] + change + 12) % 12, quality: id };
}

/* --- Øvelsen ---------------------------------------------------------------- */

export interface PracticeLevel {
    id: number;
    name: string;
    roots: number[];
    qualities: QualityId[];
}

const WHITE = [0, 2, 4, 5, 7, 9];
const ALL = Array.from({ length: 12 }, (_, i) => i);

export const LEVELS: PracticeLevel[] = [
    { id: 1, name: 'Dur', roots: WHITE, qualities: ['dur'] },
    { id: 2, name: 'Dur og moll', roots: WHITE, qualities: ['dur', 'moll'] },
    { id: 3, name: 'Alle tangenter', roots: ALL, qualities: ['dur', 'moll'] },
    { id: 4, name: 'Fire toner', roots: WHITE, qualities: ['7', 'maj7', 'm7'] },
];

export const ROUND_LENGTH = 5;
export const starsFor = (correct: number) => Math.max(0, correct - 2);

export function practiceRound({ roots, qualities }: PracticeLevel): Chord[] {
    const pool = roots.flatMap((root) => qualities.map((id) => ({ root, quality: id })));
    return Array.from(
        { length: ROUND_LENGTH },
        () => pool.splice(Math.floor(Math.random() * pool.length), 1)[0]
    );
}

/* --- Lagring ---------------------------------------------------------------- */

export const MAX_MINE = 12;

interface Saved {
    mine: Chord[];
    /** Flest riktige på første forsøk, per nivå. */
    best: Record<string, number>;
}

const KEY = 'akkordbank.v1';

const isChord = (c: Chord) =>
    Number.isInteger(c?.root) &&
    c.root >= 0 &&
    c.root < 12 &&
    QUALITIES.some(({ id }) => id === c.quality);

export function loadSaved(): Saved {
    try {
        const saved = JSON.parse(localStorage.getItem(KEY) ?? '{}') as Partial<Saved>;
        const mine = Array.isArray(saved.mine) ? saved.mine.filter(isChord) : [];
        return { mine: mine.slice(0, MAX_MINE), best: saved.best ?? {} };
    } catch {
        return { mine: [], best: {} };
    }
}

export function store(saved: Saved): void {
    try {
        localStorage.setItem(KEY, JSON.stringify(saved));
    } catch {
        // Uten lagring huskes akkordene bare til siden lukkes.
    }
}
