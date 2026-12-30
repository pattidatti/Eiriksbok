import { stepsPerBar, type Groove, type Note } from './groove';
import type { PadId } from './kit';

/* Regner ut trommenoter: hvor lange notene er, hvilke som bindes sammen, og hvor det er pause. */

/** Halve linjeavstander ned fra øverste linje. 0 er øverste linje, 8 er nederste. */
const STAFF_PLACE: Record<PadId, number> = {
    crash: -2,
    hat: -1,
    ride: 0,
    tom1: 1,
    tom2: 2,
    snare: 3,
    floor: 5,
    kick: 7,
};

/** Foten på hi-haten skrives under notelinjene. */
const PEDAL_PLACE = 9;
export const placeOf = ({ pad, kind }: Pick<Note, 'pad' | 'kind'>) =>
    kind === 'pedal' ? PEDAL_PLACE : STAFF_PLACE[pad];

/** Cymbaler skrives med kryss. */
export const isCymbal = (pad: PadId) => pad === 'crash' || pad === 'hat' || pad === 'ride';

export interface Length {
    /** 0 er en fjerdedel, 1 en åttedel, 2 en sekstendel, 3 en trettitodel. */
    beams: number;
    dotted: boolean;
}

export interface Chord extends Length {
    /** Ruta i takten. */
    step: number;
    notes: { note: Note; index: number }[];
}

export interface Rest extends Length {
    step: number;
}

/** Noter som hører til samme slag, og deler bjelke. */
export interface NoteGroup {
    chords: Chord[];
    rest: Rest | null;
    /** «3» over trioler, «6» over seksere. */
    tuplet: number | null;
    from: number;
    size: number;
}

const LENGTHS: [quarters: number, beams: number, dotted: boolean][] = [
    [1.5, 0, true],
    [1, 0, false],
    [0.75, 1, true],
    [0.5, 1, false],
    [0.375, 2, true],
    [0.25, 2, false],
    [0, 3, false],
];

function lengthOf(gap: number, { unit, perBeat }: Groove): Length {
    if (unit === 4 && perBeat === 3) return { beams: gap >= 2 ? 0 : 1, dotted: false };
    if (unit === 4 && perBeat === 6) {
        return { beams: gap >= 4 ? 0 : gap >= 2 ? 1 : 2, dotted: false };
    }
    const quarters = gap / (unit === 8 ? perBeat * 2 : perBeat);
    const [, beams, dotted] = LENGTHS.find(([size]) => quarters >= size) ?? LENGTHS[6];
    return { beams, dotted };
}

export function layoutBar(groove: Groove, bar: number): NoteGroup[] {
    const size = stepsPerBar(groove);
    const start = bar * size;
    const inBar = groove.notes
        .map((note, index) => ({ note, index }))
        .filter(({ note }) => note.step >= start && note.step < start + size);

    let from = 0;
    return groove.groups.map((beats): NoteGroup => {
        const length = beats * groove.perBeat;
        const [first, end] = [from, from + length];
        from = end;
        const steps = [...new Set(inBar.map(({ note }) => note.step - start))].filter(
            (step) => step >= first && step < end
        );
        const chords = steps.map((step, i) => ({
            step,
            notes: inBar.filter(({ note }) => note.step - start === step),
            ...lengthOf((steps[i + 1] ?? end) - step, groove),
        }));
        const lead = (steps[0] ?? end) - first;
        const { perBeat, unit } = groove;
        const odd = (step: number) => (perBeat === 3 ? step > first : (step - first) % 3 !== 0);
        return {
            chords,
            rest: lead > 0 ? { step: first, ...lengthOf(lead, groove) } : null,
            tuplet: unit === 4 && perBeat % 3 === 0 && steps.some(odd) ? perBeat : null,
            from: first,
            size: length,
        };
    });
}

export interface Beam {
    level: number;
    from: number;
    /** Er den lik `from`, er det en kort bit ved siden av stilken. */
    to: number;
    /** Hvilken vei den korte biten peker. */
    side?: 1 | -1;
}

/** Bjelkene i en gruppe. En note som står helt alene, får flagg i stedet, og gir ingen her. */
export function beamsOf(chords: Chord[]): Beam[] {
    const beamed = chords.filter(({ beams }) => beams > 0);
    if (beamed.length < 2) return [];
    return [1, 2, 3].flatMap((level) => {
        const beams: Beam[] = [];
        let run: number[] = [];
        const close = () => {
            if (run.length > 1) beams.push({ level, from: run[0], to: run[run.length - 1] });
            else if (run.length === 1) {
                const isFirst = run[0] === beamed[0].step;
                beams.push({ level, from: run[0], to: run[0], side: isFirst ? 1 : -1 });
            }
            run = [];
        };
        beamed.forEach(({ beams: count, step }) => {
            if (count >= level) run.push(step);
            else close();
        });
        close();
        return beams;
    });
}
