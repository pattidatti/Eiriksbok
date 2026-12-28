import { plainName } from '../akkordbank/chords';
import { GUITAR, STRING_NAMES, type JamChord, type Key } from './theory';

/* --- Finn tonen -------------------------------------------------------------- */

export interface FindLevel {
    id: number;
    name: string;
    strings: number[];
    /** Tonene som kan komme, der C er 0. */
    pitches: number[];
}

const PLAIN = [0, 2, 4, 5, 7, 9, 11];
const ALL_STRINGS = [0, 1, 2, 3, 4, 5];

export const FIND_LEVELS: FindLevel[] = [
    { id: 1, name: 'Tykkeste streng', strings: [0], pitches: PLAIN },
    { id: 2, name: 'To strenger', strings: [0, 1], pitches: PLAIN },
    { id: 3, name: 'Alle strenger', strings: ALL_STRINGS, pitches: PLAIN },
    { id: 4, name: 'Med # og b', strings: ALL_STRINGS, pitches: [1, 3, 6, 8, 10] },
];

export interface Question {
    string: number;
    pitch: number;
}

export const FIND_LENGTH = 5;

export function findRound({ strings, pitches }: FindLevel): Question[] {
    const pool = strings.flatMap((string) =>
        pitches
            // Den løse strengen er for lett: navnet står jo der.
            .filter((pitch) => pitch !== GUITAR[string] % 12)
            .map((pitch) => ({ string, pitch }))
    );
    return Array.from(
        { length: FIND_LENGTH },
        () => pool.splice(Math.floor(Math.random() * pool.length), 1)[0]
    );
}

export const STRING_TEXT = STRING_NAMES.gitar.map((name, i) =>
    i === 0
        ? 'den tykkeste strengen (E)'
        : i === 5
          ? 'den tynneste strengen (E)'
          : `${name}-strengen`
);

/** Hvor eleven bør lete, ut fra det som ble trykket. */
export function findHint({ string, pitch }: Question, pressed: { string: number; fret: number }) {
    if (pressed.string !== string) return `Du er på feil streng. Let på ${STRING_TEXT[string]}.`;
    const target = (pitch - (GUITAR[string] % 12) + 12) % 12;
    const here = (GUITAR[string] + pressed.fret) % 12;
    const steps = Math.abs(target - pressed.fret);
    const way = target > pressed.fret ? 'høyere' : 'lavere';
    return `Det var ${plainName(here)}. ${plainName(pitch)} ligger ${steps} bånd ${way}.`;
}

/* --- Land på grunntonen ------------------------------------------------------ */

export interface LandLevel {
    id: number;
    name: string;
    bpm: number;
    /** Hva halsen viser: farger og navn, bare navn, eller ingenting. */
    help: 'farger' | 'navn' | 'ingen';
    key: () => Key;
    chords: JamChord[];
}

const A_MINOR = () => ({ root: 9, mood: 'moll' }) as const;
const minor = (up: number): JamChord => ({ up, quality: 'moll' });
const major = (up: number): JamChord => ({ up, quality: 'dur' });
const twice = (chords: JamChord[]) => [...chords, ...chords];

export const LAND_LEVELS: LandLevel[] = [
    {
        id: 1,
        name: 'To akkorder',
        bpm: 72,
        help: 'farger',
        key: A_MINOR,
        chords: twice([minor(0), minor(0), major(10), major(10)]),
    },
    {
        id: 2,
        name: 'Fire akkorder',
        bpm: 80,
        help: 'farger',
        key: A_MINOR,
        chords: twice([minor(0), major(8), major(3), major(10)]),
    },
    {
        id: 3,
        name: 'Uten farger',
        bpm: 80,
        help: 'navn',
        key: () => ({ root: [4, 7, 9, 11, 2][Math.floor(Math.random() * 5)], mood: 'moll' }),
        chords: twice([minor(0), major(10), major(8), minor(5)]),
    },
    {
        id: 4,
        name: 'Uten navn',
        bpm: 80,
        help: 'ingen',
        key: A_MINOR,
        chords: twice([minor(0), major(8), major(3), major(10)]),
    },
];

/** Hvor nær akkordskiftet eleven må treffe, i slag. */
export const EARLY = 0.5;
export const LATE = 2;

export const findStars = (correct: number) => Math.max(0, correct - 2);
export const landStars = (correct: number) =>
    correct === 8 ? 3 : correct >= 6 ? 2 : correct >= 4 ? 1 : 0;
