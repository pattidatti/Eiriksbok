import { PADS, type PadId } from './kit';

/* Rytmene skrives som trommetabulatur: én linje per tromme, ett tegn per rute.
     -  ingenting      x  vanlig slag     X  hardt slag       g  spøkelsesslag (nesten uten lyd)
     o  åpen hi-hat    r  kantslag        f  flam (to slag nesten samtidig)
     p  hi-haten lukkes med foten
   `hand` sier hvilken hånd som slår: H eller V. Mellomrom og | er bare for lesbarheten. */

export type Kind = 'normal' | 'accent' | 'ghost' | 'open' | 'rim' | 'flam' | 'pedal';
export type Hand = 'H' | 'V';

export interface Note {
    /** Ruta slaget ligger i, talt fra starten av rytmen. */
    step: number;
    pad: PadId;
    kind: Kind;
    hand?: Hand;
}

export interface Meter {
    /** Slag i takten. */
    beats: number;
    /** 4: slaget er en fjerdedel. 8: slaget er en åttedel, som i 6/8 og 7/8. */
    unit: 4 | 8;
    /** Ruter per slag. */
    perBeat: number;
    /** Hvor mange slag som hører sammen. Styrer bjelkene i notene og de tunge klikkene. */
    groups: number[];
}

export interface Groove extends Meter {
    bars: number;
    notes: Note[];
    /** Navnet på delen hver takt hører til, i en konsert. */
    parts?: string[];
}

const LINES = {
    c: 'crash',
    h: 'hat',
    s: 'snare',
    t: 'tom1',
    m: 'tom2',
    f: 'floor',
    r: 'ride',
    k: 'kick',
} as const satisfies Record<string, PadId>;

const KINDS: Record<string, Kind> = {
    x: 'normal',
    X: 'accent',
    g: 'ghost',
    o: 'open',
    r: 'rim',
    f: 'flam',
    p: 'pedal',
};

export type Tab = Partial<Record<keyof typeof LINES | 'hand', string>>;

export function meter(beats: number, perBeat: number, unit: 4 | 8 = 4, groups?: number[]): Meter {
    return { beats, perBeat, unit, groups: groups ?? Array.from({ length: beats }, () => 1) };
}

export const stepsPerBar = ({ beats, perBeat }: Meter) => beats * perBeat;

export function groove(time: Meter, tab: Tab): Groove {
    const clean = (line: string) => line.replace(/[\s|]/g, '');
    const hands = clean(tab.hand ?? '');
    const notes: Note[] = [];
    let length = 0;
    (Object.keys(LINES) as (keyof typeof LINES)[]).forEach((key) => {
        const line = clean(tab[key] ?? '');
        if (!line) return;
        if (length && line.length !== length) throw new Error(`Linja ${key} har feil lengde`);
        length = line.length;
        [...line].forEach((char, step) => {
            if (char === '-') return;
            const kind = KINDS[char];
            if (!kind) throw new Error(`Ukjent tegn: ${char}`);
            const pad = LINES[key];
            const hand = pad === 'kick' || kind === 'pedal' ? '-' : hands[step];
            notes.push({
                step,
                pad,
                kind,
                hand: hand === 'H' || hand === 'V' ? hand : undefined,
            });
        });
    });
    const bars = length / stepsPerBar(time);
    if (!Number.isInteger(bars)) throw new Error('Rytmen går ikke opp i hele takter');
    if (hands && hands.length !== length) throw new Error('Linja hand har feil lengde');
    return { ...time, bars, notes: sortNotes(notes) };
}

const sortNotes = (notes: Note[]) =>
    notes.sort((a, b) => a.step - b.step || PADS.indexOf(a.pad) - PADS.indexOf(b.pad));

/** Setter rytmer etter hverandre til en låt. Alle må ha samme takt. */
export function song(parts: [name: string, groove: Groove, times?: number][]): Groove {
    const [[, first]] = parts;
    const notes: Note[] = [];
    const names: string[] = [];
    parts.forEach(([name, part, times = 1]) => {
        if (part.beats !== first.beats || part.perBeat !== first.perBeat) {
            throw new Error(`${name} har en annen takt`);
        }
        for (let i = 0; i < times; i++) {
            const from = names.length * stepsPerBar(first);
            part.notes.forEach((note) => notes.push({ ...note, step: note.step + from }));
            for (let bar = 0; bar < part.bars; bar++) names.push(name);
        }
    });
    return { ...first, bars: names.length, notes: sortNotes(notes), parts: names };
}

/** Gjentar rytmen til den er minst så mange takter. */
export function repeat(rhythm: Groove, bars: number): Groove {
    const times = Math.max(1, Math.ceil(bars / rhythm.bars));
    const size = rhythm.bars * stepsPerBar(rhythm);
    return {
        ...rhythm,
        bars: rhythm.bars * times,
        notes: Array.from({ length: times }, (_, i) =>
            rhythm.notes.map((note) => ({ ...note, step: note.step + i * size }))
        ).flat(),
        parts: rhythm.parts && Array.from({ length: times }, () => rhythm.parts ?? []).flat(),
    };
}

/** Trommene rytmen bruker, fra venstre til høyre. */
export const padsIn = ({ notes }: Groove): PadId[] =>
    PADS.filter((id) => notes.some(({ pad }) => pad === id));

const WORDS: Record<number, string[]> = {
    2: ['', 'og'],
    3: ['', 'og', 'a'],
    4: ['', 'e', 'og', 'a'],
};

/** Det trommeslagere teller høyt: «1 e og a 2 e og a». Tomt der ingen teller. */
export function countWord({ beats, perBeat }: Meter, step: number): string {
    const inBar = step % (beats * perBeat);
    const inBeat = inBar % perBeat;
    if (inBeat === 0) return String(inBar / perBeat + 1);
    return WORDS[perBeat]?.[inBeat] ?? '';
}

/** Slag som starter en gruppe, og får det tunge klikket. */
export function groupStarts({ groups }: Meter): number[] {
    let at = 0;
    return groups.map((size) => {
        const start = at;
        at += size;
        return start;
    });
}
