import { chordSteps, findKey, KEYS, ROWS } from './theory';

export const BARS = 4;
export const BAR_STEPS = 8;
export const PART_STEPS = BARS * BAR_STEPS;
export const MAX_PARTS = 12;

export type StyleId = 'pop' | 'rock' | 'ballade' | 'dans' | 'reggae';
export type BandId = 'drums' | 'bass' | 'piano';

export const PART_NAMES = ['Intro', 'Vers', 'Bro', 'Refreng', 'Mellomspill', 'Outro'] as const;
export type PartName = (typeof PART_NAMES)[number];

/** En tone i melodien. Tid er i åttedeler fra starten av delen. */
export interface MelodyNote {
    at: number;
    length: number;
    /** Rad i rutenettet: 0 er grunntonen. */
    row: number;
}

/** Fire takter med akkorder, melodi og tekst. */
export interface Part {
    id: string;
    name: PartName;
    times: number;
    /** Akkordtrinn i hver takt. null er en takt uten akkord. */
    chords: (number | null)[];
    melody: MelodyNote[];
    lyrics: string[];
    band: Record<BandId, boolean>;
}

export interface Song {
    id: string;
    title: string;
    key: string;
    style: StyleId;
    bpm: number;
    parts: Part[];
    changed: number;
}

export interface Mood {
    id: string;
    name: string;
    text: string;
    key: string;
    style: StyleId;
    bpm: number;
    chords: number[];
    /** Refrenget får egne akkorder når eleven legger til det. */
    chorus: number[];
}

export const MOODS: Mood[] = [
    {
        id: 'glad',
        name: 'Glad',
        text: 'Lys og lett, som en poplåt om sommeren',
        key: 'C',
        style: 'pop',
        bpm: 108,
        chords: [0, 4, 5, 3],
        chorus: [3, 4, 0, 5],
    },
    {
        id: 'rolig',
        name: 'Drømmende',
        text: 'Myk og langsom, med piano som flyter',
        key: 'F',
        style: 'ballade',
        bpm: 76,
        chords: [0, 2, 3, 0],
        chorus: [3, 0, 4, 5],
    },
    {
        id: 'trist',
        name: 'Trist',
        text: 'Mørk og vemodig, som en låt om savn',
        key: 'Am',
        style: 'pop',
        bpm: 84,
        chords: [0, 5, 2, 6],
        chorus: [5, 6, 0, 0],
    },
    {
        id: 'toff',
        name: 'Tøff',
        text: 'Hardt driv, som et rockeband på øving',
        key: 'Em',
        style: 'rock',
        bpm: 126,
        chords: [0, 0, 5, 6],
        chorus: [2, 6, 0, 5],
    },
];

export const newId = () => crypto.randomUUID?.() ?? Math.random().toString(36).slice(2);

export function newPart(name: PartName, chords: (number | null)[]): Part {
    return {
        id: newId(),
        name,
        times: 1,
        chords: [...chords],
        melody: [],
        lyrics: Array<string>(BARS).fill(''),
        band: { drums: true, bass: true, piano: true },
    };
}

export function songFromMood(mood: Mood): Song {
    return {
        id: newId(),
        title: '',
        key: mood.key,
        style: mood.style,
        bpm: mood.bpm,
        parts: [newPart('Vers', mood.chords)],
        changed: Date.now(),
    };
}

/** Legger til en tone og kutter eller fjerner det den dekker. Melodien har én tone om gangen. */
export function placeNote(melody: MelodyNote[], note: MelodyNote): MelodyNote[] {
    const end = note.at + note.length;
    const rest = melody.flatMap((old) => {
        const oldEnd = old.at + old.length;
        if (oldEnd <= note.at || old.at >= end) return [old];
        return old.at < note.at ? [{ ...old, length: note.at - old.at }] : [];
    });
    return [...rest, note].sort((a, b) => a.at - b.at);
}

/* --- Lagring ---------------------------------------------------------------
   Låtene ligger på elevens egen maskin. Deling skjer med en lenke som
   inneholder hele låta, så ingenting sendes til en database. */

const STORAGE_KEY = 'latverksted.v1';
const MIN_BPM = 60;
const MAX_BPM = 160;

const STYLE_IDS: StyleId[] = ['pop', 'rock', 'ballade', 'dans', 'reggae'];
const isRecord = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null;
const list = (v: unknown): unknown[] => (Array.isArray(v) ? v : []);
const text = (v: unknown, max: number) => (typeof v === 'string' ? v.slice(0, max) : '');
const whole = (v: unknown, min: number, max: number, fallback: number) =>
    typeof v === 'number' && Number.isInteger(v) && v >= min && v <= max ? v : fallback;

export const clampBpm = (bpm: number) => Math.min(MAX_BPM, Math.max(MIN_BPM, bpm));

/** Leser en låt utenfra (lenke eller lager) og slipper bare gjennom det som er gyldig. */
export function readSong(data: unknown): Song | null {
    if (!isRecord(data)) return null;
    const key = KEYS.some((k) => k.id === data.key) ? String(data.key) : 'C';
    const steps = chordSteps(findKey(key));
    const parts = list(data.parts)
        .slice(0, MAX_PARTS)
        .filter(isRecord)
        .map((part): Part => {
            const band = isRecord(part.band) ? part.band : {};
            let melody: MelodyNote[] = [];
            list(part.melody)
                .slice(0, PART_STEPS)
                .filter(isRecord)
                .forEach((note) => {
                    const at = whole(note.at, 0, PART_STEPS - 1, -1);
                    const row = whole(note.row, 0, ROWS - 1, -1);
                    if (at < 0 || row < 0) return;
                    const length = whole(note.length, 1, BAR_STEPS - (at % BAR_STEPS), 1);
                    melody = placeNote(melody, { at, row, length });
                });
            return {
                id: newId(),
                name: PART_NAMES.find((name) => name === part.name) ?? 'Vers',
                times: whole(part.times, 1, 4, 1),
                chords: Array.from({ length: BARS }, (_, i) => {
                    const step = list(part.chords)[i];
                    return typeof step === 'number' && steps.includes(step) ? step : null;
                }),
                melody,
                lyrics: Array.from({ length: BARS }, (_, i) => text(list(part.lyrics)[i], 80)),
                band: {
                    drums: band.drums !== false,
                    bass: band.bass !== false,
                    piano: band.piano !== false,
                },
            };
        });
    if (parts.length === 0) return null;
    return {
        id: text(data.id, 60) || newId(),
        title: text(data.title, 60),
        key,
        style: STYLE_IDS.find((id) => id === data.style) ?? 'pop',
        bpm: whole(data.bpm, MIN_BPM, MAX_BPM, 100),
        parts,
        changed: typeof data.changed === 'number' ? data.changed : Date.now(),
    };
}

export function loadSongs(): Song[] {
    try {
        return list(JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '[]'))
            .map(readSong)
            .filter((song): song is Song => song !== null)
            .sort((a, b) => b.changed - a.changed);
    } catch {
        return [];
    }
}

/** Gir false når maskinen ikke lar oss lagre, så eleven kan få vite det. */
export function saveSongs(songs: Song[]): boolean {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(songs));
        return true;
    } catch {
        return false;
    }
}

async function pipe(bytes: BlobPart, stream: GenericTransformStream): Promise<Uint8Array> {
    const body = new Blob([bytes]).stream().pipeThrough(stream);
    return new Uint8Array(await new Response(body).arrayBuffer());
}

const HASH = '#lat=';
/** En ekte låt blir et par kilobyte. Større enn dette er ikke laget her. */
const MAX_JSON = 200_000;

export async function shareLink(song: Song): Promise<string> {
    const bytes = await pipe(JSON.stringify(song), new CompressionStream('deflate-raw'));
    const code = btoa(String.fromCharCode(...bytes))
        .replace(/\+/g, '-')
        .replace(/\//g, '_')
        .replace(/=+$/, '');
    return `${window.location.origin}/musikk/latverksted${HASH}${code}`;
}

/** Låta i en delt lenke, som en ny kopi, så originalen til den andre aldri endres. */
export async function songFromHash(hash: string): Promise<Song | null> {
    if (!hash.startsWith(HASH) || hash.length > 20_000) return null;
    try {
        const code = hash.slice(HASH.length).replace(/-/g, '+').replace(/_/g, '/');
        const bytes = Uint8Array.from(atob(code), (c) => c.charCodeAt(0));
        const json = await pipe(bytes, new DecompressionStream('deflate-raw'));
        if (json.length > MAX_JSON) return null;
        const song = readSong(JSON.parse(new TextDecoder().decode(json)));
        return song && { ...song, id: newId(), changed: Date.now() };
    } catch {
        return null;
    }
}
