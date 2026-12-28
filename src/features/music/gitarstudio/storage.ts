import { QUALITIES, type QualityId } from '../akkordbank/chords';
import { FEELS, type Player } from './band';
import { MAX_CHORDS, PROGRESSIONS, SCALES, type JamChord, type Mood, type ScaleId } from './theory';

export interface Settings {
    root: number;
    mood: Mood;
    scale: Record<Mood, ScaleId>;
    chords: JamChord[];
    feel: string;
    bpm: number;
    muted: Player[];
    labels: 'navn' | 'tall';
    view: 'hals' | 'hand';
    frets: 15 | 22;
    left: boolean;
}

export interface Mine {
    name?: string;
    root: number;
    mood: Mood;
    chords: JamChord[];
}

interface Saved {
    settings: Settings;
    mine: Mine[];
    /** Flest riktige per øvelse og nivå: «finn1», «land2». */
    best: Record<string, number>;
}

export const DEFAULTS: Settings = {
    root: 9,
    mood: 'moll',
    scale: { moll: 'femtoner', dur: 'femtoner' },
    chords: PROGRESSIONS[0].chords,
    feel: 'rock',
    bpm: 100,
    muted: [],
    labels: 'navn',
    view: 'hals',
    frets: 15,
    left: false,
};

export const MIN_BPM = 50;
export const MAX_BPM = 180;
export const clampBpm = (bpm: number) => Math.min(MAX_BPM, Math.max(MIN_BPM, bpm));
export const MAX_MINE = 12;

const KEY = 'gitarstudio.v3';
const OLD_SAVED = 'gitarstudio.savedProgressions.v1';

const isRoot = (n: unknown): n is number =>
    typeof n === 'number' && Number.isInteger(n) && n >= 0 && n < 12;
const isMood = (m: unknown): m is Mood => m === 'moll' || m === 'dur';

function readChords(value: unknown): JamChord[] {
    if (!Array.isArray(value)) return [];
    return value
        .filter((c) => isRoot(c?.up) && QUALITIES.some(({ id }) => id === c.quality))
        .map(({ up, quality }) => ({ up, quality }))
        .slice(0, MAX_CHORDS);
}

function readSettings(value: Partial<Settings> = {}): Settings {
    const pick = <T>(ok: boolean, saved: T | undefined, fallback: T) => (ok ? saved! : fallback);
    const scale = (mood: Mood) =>
        SCALES[mood].find(({ id }) => id === value.scale?.[mood])?.id ?? DEFAULTS.scale[mood];
    const chords = readChords(value.chords);
    return {
        root: pick(isRoot(value.root), value.root, DEFAULTS.root),
        mood: pick(isMood(value.mood), value.mood, DEFAULTS.mood),
        scale: { moll: scale('moll'), dur: scale('dur') },
        chords: Array.isArray(value.chords) ? chords : DEFAULTS.chords,
        feel: FEELS.find(({ id }) => id === value.feel)?.id ?? DEFAULTS.feel,
        bpm: clampBpm(Number(value.bpm) || DEFAULTS.bpm),
        muted: (['trommer', 'bass', 'piano'] as const).filter((p) => value.muted?.includes?.(p)),
        labels: value.labels === 'tall' ? 'tall' : 'navn',
        view: value.view === 'hand' ? 'hand' : 'hals',
        frets: value.frets === 22 ? 22 : 15,
        left: value.left === true,
    };
}

const OLD_ROOTS = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
const OLD_QUALITIES: Record<string, QualityId> = {
    Major: 'dur',
    Minor: 'moll',
    '7': '7',
    Maj7: 'maj7',
    Min7: 'm7',
    Sus4: 'sus4',
    Dim: 'dim',
};

/** Akkordrekkene eleven lagret i forrige utgave av Gitarstudio. */
function readOld(): Mine[] {
    const saved: unknown = JSON.parse(localStorage.getItem(OLD_SAVED) ?? '[]');
    if (!Array.isArray(saved)) return [];
    return saved.flatMap((item): Mine[] => {
        const old = (Array.isArray(item?.chords) ? item.chords : [])
            .map((c: { root: string; quality: string }) => ({
                root: OLD_ROOTS.indexOf(c?.root),
                quality: OLD_QUALITIES[c?.quality],
            }))
            .filter((c: { root: number; quality?: QualityId }) => c.root >= 0 && c.quality);
        if (old.length === 0) return [];
        const { root, quality } = old[0];
        return [
            {
                name: typeof item.name === 'string' ? item.name : undefined,
                root,
                mood: ['moll', 'm7', 'dim'].includes(quality) ? 'moll' : 'dur',
                chords: old.slice(0, MAX_CHORDS).map((c: { root: number; quality: QualityId }) => ({
                    up: (c.root - root + 12) % 12,
                    quality: c.quality,
                })),
            },
        ];
    });
}

export function loadSaved(): Saved {
    try {
        const raw = localStorage.getItem(KEY);
        if (!raw) return { settings: DEFAULTS, mine: readOld().slice(0, MAX_MINE), best: {} };
        const saved = JSON.parse(raw) as Partial<Saved>;
        const mine = (Array.isArray(saved.mine) ? saved.mine : [])
            .filter((m) => isRoot(m?.root) && isMood(m.mood))
            .map((m) => ({ ...m, chords: readChords(m.chords) }))
            .filter((m) => m.chords.length > 0);
        return {
            settings: readSettings(saved.settings),
            mine: mine.slice(0, MAX_MINE),
            best: saved.best ?? {},
        };
    } catch {
        return { settings: DEFAULTS, mine: [], best: {} };
    }
}

export function store(saved: Saved): void {
    try {
        localStorage.setItem(KEY, JSON.stringify(saved));
    } catch {
        // Uten lagring huskes valgene bare til siden lukkes.
    }
}
