import type { DrumId } from '../audio/drumKit';

export type Hits = Record<DrumId, number[]>;

/** Én takt trommer. Rutene telles fra 0. */
export interface Rhythm {
    bpm: number;
    /** Taktslag i takten: 4 i de fleste låter, 3 i en vals. */
    beats: number;
    /** Ruter per taktslag. */
    perBeat: number;
    hits: Hits;
}

export interface Preset extends Rhythm {
    id: string;
    name: string;
    /** Hva eleven skal høre etter. */
    listen: string;
}

/** Rekkefølgen i rutenettet: lyse lyder øverst, mørke nederst, som i trommenoter. */
export const DRUMS: { id: DrumId; name: string; color: string }[] = [
    { id: 'open', name: 'Åpen hi-hat', color: 'bg-teal-400' },
    { id: 'hat', name: 'Hi-hat', color: 'bg-gul' },
    { id: 'rim', name: 'Kantslag', color: 'bg-violet-400' },
    { id: 'snare', name: 'Skarptromme', color: 'bg-korall' },
    { id: 'kick', name: 'Stortromme', color: 'bg-aksent' },
];

export const stepCount = ({ beats, perBeat }: Rhythm) => beats * perBeat;

export const every = (gap: number, count: number, from = 0) =>
    Array.from({ length: count }, (_, i) => i).filter((i) => i >= from && (i - from) % gap === 0);

const hits = (some: Partial<Hits>): Hits => ({
    kick: [],
    snare: [],
    rim: [],
    hat: [],
    open: [],
    ...some,
});

export const PRESETS: Preset[] = [
    {
        id: 'rock',
        name: 'Rock',
        bpm: 110,
        beats: 4,
        perBeat: 4,
        hits: hits({ kick: [0, 8], snare: [4, 12], hat: every(2, 16) }),
        listen: 'Stortromma slår på 1 og 3. Skarptromma svarer på 2 og 4. Klapp med på skarptromma!',
    },
    {
        id: 'disko',
        name: 'Disko',
        bpm: 118,
        beats: 4,
        perBeat: 4,
        hits: hits({
            kick: every(4, 16),
            snare: [4, 12],
            hat: every(4, 16),
            open: every(4, 16, 2),
        }),
        listen: 'Stortromma slår på hvert eneste slag. Den åpne hi-haten freser midt mellom slagene.',
    },
    {
        id: 'hiphop',
        name: 'Hiphop',
        bpm: 90,
        beats: 4,
        perBeat: 4,
        hits: hits({ kick: [0, 3, 10], snare: [4, 12], hat: every(2, 16) }),
        listen: 'Stortromma kommer rett før slag 2, og midt mellom slag 3 og 4. Derfor gynger det.',
    },
    {
        id: 'funk',
        name: 'Funk',
        bpm: 100,
        beats: 4,
        perBeat: 4,
        hits: hits({ kick: [0, 2, 10, 13], snare: [4, 7, 12], hat: every(1, 16) }),
        listen: 'Slag 1 er tungt og tydelig. Etterpå hopper trommene inn mellom slagene.',
    },
    {
        id: 'reggae',
        name: 'Reggae',
        bpm: 76,
        beats: 4,
        perBeat: 4,
        hits: hits({ kick: [8], rim: [8], hat: every(2, 16) }),
        listen: 'Stortromma er stille på slag 1. Det tunge slaget kommer først på 3.',
    },
    {
        id: 'bossa',
        name: 'Bossa nova',
        bpm: 66,
        beats: 4,
        perBeat: 4,
        hits: hits({
            kick: [0, 3, 4, 7, 8, 11, 12, 15],
            rim: [0, 3, 6, 10, 13],
            hat: every(1, 16),
        }),
        listen: 'Følg kantslaget. Det lager sitt eget mønster oppå de jevne trommene.',
    },
    {
        id: 'shuffle',
        name: 'Shuffle',
        bpm: 112,
        beats: 4,
        perBeat: 3,
        hits: hits({ kick: [0, 6], snare: [3, 9], hat: [0, 2, 3, 5, 6, 8, 9, 11] }),
        listen: 'Hvert slag er delt i tre, og hi-haten hopper over den midterste. Det gir en humpete gang.',
    },
    {
        id: 'vals',
        name: 'Vals',
        bpm: 140,
        beats: 3,
        perBeat: 2,
        hits: hits({ kick: [0], rim: [2, 4], hat: every(2, 6) }),
        listen: 'Tell til tre: ett tungt slag, to lette. En vals har bare tre slag i takten.',
    },
];

export const emptyRhythm = (): Rhythm => ({ bpm: 100, beats: 4, perBeat: 4, hits: hits({}) });

export function toggleHit<T extends Rhythm>(rhythm: T, drum: DrumId, step: number): T {
    const row = rhythm.hits[drum];
    const next = row.includes(step)
        ? row.filter((s) => s !== step)
        : [...row, step].sort((a, b) => a - b);
    return { ...rhythm, hits: { ...rhythm.hits, [drum]: next } };
}

const MIN_BPM = 50;
const MAX_BPM = 180;
export const clampBpm = (bpm: number) => Math.min(MAX_BPM, Math.max(MIN_BPM, bpm));

/* --- Bygg etter øret -------------------------------------------------------- */

export interface EarLevel {
    id: number;
    name: string;
    perBeat: number;
    /** Trommene eleven skal finne. Resten er fylt ut. */
    find: DrumId[];
}

export const EAR_LEVELS: EarLevel[] = [
    { id: 1, name: 'Stortromma', perBeat: 2, find: ['kick'] },
    { id: 2, name: 'To trommer', perBeat: 2, find: ['kick', 'snare'] },
    { id: 3, name: 'Små ruter', perBeat: 4, find: ['kick'] },
];

export const ROUND_LENGTH = 5;
export const starsFor = (correct: number) => Math.max(0, correct - 2);

function pick(from: number[], count: number): number[] {
    const left = [...from];
    return Array.from(
        { length: count },
        () => left.splice(Math.floor(Math.random() * left.length), 1)[0]
    ).sort((a, b) => a - b);
}

function earRhythm({ perBeat, find }: EarLevel): Rhythm {
    const count = 4 * perBeat;
    const rest = every(1, count, 1);
    // Slag 1 er alltid med, så eleven har et sted å begynne å telle fra.
    const kick = [0, ...pick(rest, 1 + Math.floor(Math.random() * (perBeat === 4 ? 3 : 2)))];
    const snare = find.includes('snare')
        ? pick(
              rest.filter((s) => !kick.includes(s)),
              1 + Math.floor(Math.random() * 2)
          )
        : [perBeat, 3 * perBeat];
    return {
        bpm: perBeat === 4 ? 76 : 88,
        beats: 4,
        perBeat,
        hits: hits({ kick: kick.sort((a, b) => a - b), snare, hat: every(perBeat / 2, count) }),
    };
}

/** Fem rytmer der ingen er like. */
export function earRound(level: EarLevel): Rhythm[] {
    const seen = new Map<string, Rhythm>();
    while (seen.size < ROUND_LENGTH) {
        const rhythm = earRhythm(level);
        seen.set(JSON.stringify(rhythm.hits), rhythm);
    }
    return [...seen.values()];
}

/* --- Lagring ---------------------------------------------------------------- */

export interface OwnRhythm extends Rhythm {
    id: string;
    name: string;
}

interface Saved {
    own: OwnRhythm[];
    /** Flest riktige på første forsøk, per nivå. */
    best: Record<string, number>;
}

const KEY = 'rytmebank.v1';

const isRhythm = (r: OwnRhythm) =>
    typeof r?.id === 'string' &&
    typeof r.name === 'string' &&
    [r.bpm, r.beats, r.perBeat].every((n) => Number.isInteger(n) && n > 0) &&
    DRUMS.every(({ id }) => Array.isArray(r.hits?.[id]));

export function loadSaved(): Saved {
    try {
        const saved = JSON.parse(localStorage.getItem(KEY) ?? '{}') as Partial<Saved>;
        const own = Array.isArray(saved.own) ? saved.own.filter(isRhythm) : [];
        return { own, best: saved.best ?? {} };
    } catch {
        return { own: [], best: {} };
    }
}

export function store(saved: Saved): void {
    try {
        localStorage.setItem(KEY, JSON.stringify(saved));
    } catch {
        // Uten lagring huskes rytmene bare til siden lukkes.
    }
}
