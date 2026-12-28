import type { Clip, Note } from './model';

/* Det som gjør at tonene ikke låter som en maskin: groove på klippet, og sjanse på hver tone. */

export interface GrooveSpec {
    id: string;
    name: string;
    text: string;
    /** Hvor sent hver sekstendedel i takta kommer, i sekstendedeler. */
    late: number[];
    /** Hvor sterk hver av dem er. */
    loud: number[];
    /** Små, ulike avvik fra slag til slag. */
    loose?: number;
}

const bar = (beat: number[]) => [...beat, ...beat, ...beat, ...beat];
const EVEN = Array<number>(16).fill(1);

export const GROOVES: GrooveSpec[] = [
    {
        id: 'sving',
        name: 'Swing',
        text: 'Annenhver sekstendedel kommer sent. Vanlig i hiphop og house',
        late: bar([0, 0.36, 0, 0.36]),
        loud: bar([1, 0.86, 0.96, 0.86]),
    },
    {
        id: 'shuffle',
        name: 'Shuffle',
        text: 'Lang, kort, lang, kort. Slik blues og rock and roll går',
        late: bar([0, 0.33, 0.67, 0.33]),
        loud: bar([1, 0.8, 0.86, 0.8]),
    },
    {
        id: 'slentre',
        name: 'Slentrende',
        text: 'Skarptromma henger litt etter. Vanlig i lofi og soul',
        late: [
            0, 0.34, 0.1, 0.4, 0.24, 0.34, 0.1, 0.4, 0.04, 0.34, 0.1, 0.4, 0.28, 0.34, 0.12, 0.44,
        ],
        loud: bar([1, 0.72, 0.9, 0.76]),
        loose: 0.05,
    },
    {
        id: 'trommis',
        name: 'Ekte trommis',
        text: 'Små feil hele veien, som når et menneske spiller',
        late: bar([0, 0.05, 0.03, 0.07]),
        loud: bar([1, 0.7, 0.88, 0.74]),
        loose: 0.12,
    },
    {
        id: 'bolge',
        name: 'Bølgende',
        text: 'Rett på slaget, men sterkt og svakt om hverandre',
        late: EVEN.map(() => 0),
        loud: bar([1, 0.5, 0.78, 0.42]),
    },
    {
        id: 'samba',
        name: 'Samba',
        text: 'Trykket ligger på første og siste sekstendedel',
        late: bar([0, 0.2, 0.26, 0.1]),
        loud: bar([1, 0.62, 0.68, 0.94]),
    },
];
const findGroove = (id: string) => GROOVES.find((g) => g.id === id);

/** Et tall mellom 0 og 1 som virker tilfeldig, men er likt hver gang. Da blir lydfila som i nettleseren. */
export function dice(a: number, b = 0, c = 0): number {
    let h =
        Math.imul(Math.round(a * 480) + 7, 0x9e3779b1) ^
        Math.imul(Math.round(b * 480) + 13, 0x85ebca6b);
    h ^= Math.imul(Math.round(c * 480) + 31, 0xc2b2ae35);
    h = Math.imul(h ^ (h >>> 15), 0x2c1b3c6d);
    h = Math.imul(h ^ (h >>> 12), 0x297a2d39);
    return ((h ^ (h >>> 15)) >>> 0) / 4294967296;
}

/** Swing for hele låta: hver andre sekstendedel kommer litt sent. */
function swung(beat: number, swing: number): number {
    if (swing === 0) return beat;
    const step = Math.round(beat * 4);
    return Math.abs(beat * 4 - step) < 0.05 && step % 2 !== 0 ? beat + swing * 0.12 : beat;
}

type Timed = Pick<Note, 'at' | 'pitch' | 'vel' | 'chance'> & { of?: number };

/** Når og hvor sterkt en tone spilles i runden som startet på `began`. null når den hopper over. */
export function feel(
    note: Timed,
    { groove }: Pick<Clip, 'groove'>,
    began: number,
    swing: number
): { beat: number; vel: number } | null {
    const home = note.of ?? note.at;
    // Alle slagene i en gjentakelse følger det samme terningkastet.
    if (note.chance !== undefined && dice(home, note.pitch, began) >= note.chance) return null;
    const beat = began + note.at;
    const spec = groove && findGroove(groove.id);
    if (!spec) return { beat: swung(beat, swing), vel: note.vel };
    const step = Math.round(note.at * 4);
    const near = Math.abs(note.at * 4 - step) < 0.3;
    const i = ((step % 16) + 16) % 16;
    const loose = (spec.loose ?? 0) * (dice(note.at, note.pitch, began + 0.5) + 0.0001);
    const late = near ? spec.late[i] + loose : loose;
    const quiet = near ? 1 - spec.loud[i] : 0;
    return {
        beat: beat + late * 0.25 * groove.amount,
        vel: Math.max(0.05, note.vel * (1 - quiet * groove.amount)),
    };
}

/** En tone med gjentakelser blir flere korte. Den første er sterkest. */
export function withRepeats(note: Note, span: number): (Note & { of?: number })[] {
    const times = Math.round(note.rep ?? 1);
    if (times < 2) return [note];
    const len = span / times;
    return Array.from({ length: times }, (_, i) => ({
        ...note,
        at: note.at + i * len,
        len: len * 0.9,
        vel: i === 0 ? note.vel : note.vel * (0.68 + (0.2 * i) / times),
        of: note.at,
    }));
}
