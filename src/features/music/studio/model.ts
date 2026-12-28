import { findKey, KEYS, type Key } from '../latverksted/theory';

export const BEATS_PER_BAR = 4;
export const MIN_BPM = 50;
export const MAX_BPM = 200;
export const MAX_TRACKS = 16;
export const LOW_PITCH = 24;
export const HIGH_PITCH = 96;

export type TrackKind = 'drums' | 'synth' | 'audio';

/** En tone. Tid er i slag fra starten av klippet. For trommer er `pitch` nummeret på tromma. */
export interface Note {
    id: string;
    at: number;
    len: number;
    pitch: number;
    /** Styrke, 0-1. */
    vel: number;
}

export interface Clip {
    id: string;
    name: string;
    /** Plass i låta, i slag. */
    at: number;
    len: number;
    /** Lengden på mønsteret. Er klippet lengre, spilles mønsteret om igjen. */
    src: number;
    notes: Note[];
    /** Bare for opptak: hvilken lyd, og hvor i lyden klippet starter (sekunder). */
    audio?: { id: string; offset: number };
    fadeIn: number;
    fadeOut: number;
    gain: number;
}

export interface Tone {
    bright: number;
    attack: number;
    release: number;
}

export interface Effects {
    low: number;
    mid: number;
    high: number;
    drive: number;
    punch: number;
    echo: number;
    room: number;
}

export interface CurvePoint {
    at: number;
    v: number;
}

export interface Track {
    id: string;
    name: string;
    kind: TrackKind;
    /** Instrument eller trommesett. */
    sound: string;
    color: number;
    volume: number;
    pan: number;
    mute: boolean;
    solo: boolean;
    tone: Tone;
    fx: Effects;
    curve: CurvePoint[];
    clips: Clip[];
}

export interface Project {
    id: string;
    title: string;
    bpm: number;
    key: string;
    swing: number;
    volume: number;
    loop: { on: boolean; from: number; to: number };
    tracks: Track[];
    changed: number;
}

export const percent = (v: number) => `${Math.round(v * 100)} %`;

export const newId = (): string => crypto.randomUUID?.() ?? Math.random().toString(36).slice(2);

export const TRACK_COLORS = [
    'bg-gul',
    'bg-himmel',
    'bg-emerald-300',
    'bg-violet-300',
    'bg-rose-300',
    'bg-orange-300',
    'bg-teal-200',
    'bg-indigo-300',
];

export const NEUTRAL_TONE: Tone = { bright: 0.5, attack: 0.5, release: 0.5 };
export const NEUTRAL_FX: Effects = {
    low: 0,
    mid: 0,
    high: 0,
    drive: 0,
    punch: 0,
    echo: 0,
    room: 0.1,
};

export function newTrack(kind: TrackKind, name: string, sound: string, color: number): Track {
    return {
        id: newId(),
        name,
        kind,
        sound,
        color: color % TRACK_COLORS.length,
        volume: 0.8,
        pan: 0,
        mute: false,
        solo: false,
        tone: { ...NEUTRAL_TONE },
        fx: { ...NEUTRAL_FX },
        curve: [],
        clips: [],
    };
}

export function newClip(at: number, len: number, notes: Note[] = [], name = ''): Clip {
    return { id: newId(), name, at, len, src: len, notes, fadeIn: 0, fadeOut: 0, gain: 1 };
}

export function newProject(title = ''): Project {
    return {
        id: newId(),
        title,
        bpm: 100,
        key: 'C',
        swing: 0,
        volume: 0.8,
        loop: { on: false, from: 0, to: 16 },
        tracks: [],
        changed: Date.now(),
    };
}

/* --- Regning ---------------------------------------------------------------- */

export const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v));
export const snapTo = (beat: number, grid: number) => Math.round(beat / grid) * grid;
export const clipEnd = (clip: Clip) => clip.at + clip.len;
export const barCeil = (beat: number) => Math.ceil(beat / BEATS_PER_BAR - 1e-6) * BEATS_PER_BAR;
export const barFloor = (beat: number) => Math.floor(beat / BEATS_PER_BAR + 1e-6) * BEATS_PER_BAR;

export const projectEnd = (project: Project) =>
    Math.max(0, ...project.tracks.flatMap((track) => track.clips.map(clipEnd)));

/** Tonene i klippet slik de høres, med gjentakelser. `at` er i slag fra starten av klippet. */
export function soundingNotes(clip: Clip): Note[] {
    const out: Note[] = [];
    for (let start = 0; start < clip.len - 1e-6; start += clip.src) {
        clip.notes.forEach((note) => {
            const at = start + note.at;
            if (note.at >= clip.src - 1e-6 || at >= clip.len - 1e-6) return;
            out.push({ ...note, at, len: Math.min(note.len, clip.len - at) });
        });
    }
    return out;
}

/** Klippet med gjentakelsene skrevet ut som egne toner. */
export const flatten = (clip: Clip): Clip => ({
    ...clip,
    src: clip.len,
    notes: soundingNotes(clip).map((note) => ({ ...note, id: newId() })),
});

/** Biten av klippet mellom to steder i låta. */
export function cutClip(clip: Clip, from: number, to: number, bpm: number): Clip {
    const at = Math.max(from, clip.at);
    const len = Math.min(to, clipEnd(clip)) - at;
    if (clip.audio) {
        const skipped = ((at - clip.at) * 60) / bpm;
        return {
            ...clip,
            id: newId(),
            at,
            len,
            src: len,
            audio: { ...clip.audio, offset: clip.audio.offset + skipped },
            fadeIn: at === clip.at ? clip.fadeIn : 0,
            fadeOut: at + len === clipEnd(clip) ? clip.fadeOut : 0,
        };
    }
    const shift = at - clip.at;
    const wholeRounds = Math.abs(shift / clip.src - Math.round(shift / clip.src)) < 1e-6;
    if (wholeRounds) return { ...clip, id: newId(), at, len };
    const all = flatten(clip);
    return {
        ...all,
        id: newId(),
        at,
        len,
        src: len,
        notes: all.notes
            .filter((note) => note.at >= shift - 1e-6 && note.at < shift + len - 1e-6)
            .map((note) => ({ ...note, at: note.at - shift })),
    };
}

/** Legger klippet på sporet. Det som lå under fra før, blir klippet bort. */
export function placeClip(clips: Clip[], clip: Clip, bpm: number): Clip[] {
    const end = clipEnd(clip);
    const rest = clips
        .filter(({ id }) => id !== clip.id)
        .flatMap((old) => {
            if (clipEnd(old) <= clip.at + 1e-6 || old.at >= end - 1e-6) return [old];
            const pieces: Clip[] = [];
            if (old.at < clip.at - 1e-6) {
                pieces.push({ ...cutClip(old, old.at, clip.at, bpm), id: old.id });
            }
            if (clipEnd(old) > end + 1e-6) pieces.push(cutClip(old, end, clipEnd(old), bpm));
            return pieces;
        });
    return [...rest, clip].sort((a, b) => a.at - b.at);
}

export const mapTrack = (project: Project, id: string, change: (t: Track) => Track): Project => ({
    ...project,
    tracks: project.tracks.map((track) => (track.id === id ? change(track) : track)),
});

export const mapClip = (project: Project, id: string, change: (c: Clip) => Clip): Project => ({
    ...project,
    tracks: project.tracks.map((track) =>
        track.clips.some((clip) => clip.id === id)
            ? { ...track, clips: track.clips.map((clip) => (clip.id === id ? change(clip) : clip)) }
            : track
    ),
});

export function findClip(project: Project | null, id: string | null) {
    for (const track of project?.tracks ?? []) {
        const clip = track.clips.find((c) => c.id === id);
        if (clip) return { track, clip };
    }
    return null;
}

export function curveAt(curve: CurvePoint[], beat: number): number {
    if (curve.length === 0) return 1;
    const next = curve.findIndex((point) => point.at > beat);
    if (next === -1) return curve[curve.length - 1].v;
    if (next === 0) return curve[0].v;
    const [a, b] = [curve[next - 1], curve[next]];
    return a.v + ((b.v - a.v) * (beat - a.at)) / (b.at - a.at);
}

/** Opptak kan ikke strekkes, så klippet varer like mange sekunder når tempoet endres. */
export function setTempo(project: Project, bpm: number): Project {
    const ratio = bpm / project.bpm;
    return {
        ...project,
        bpm,
        tracks: project.tracks.map((track) =>
            track.kind !== 'audio'
                ? track
                : {
                      ...track,
                      clips: track.clips.map((clip) => ({
                          ...clip,
                          len: clip.len * ratio,
                          src: clip.src * ratio,
                      })),
                  }
        ),
    };
}

const MAJOR = [0, 2, 4, 5, 7, 9, 11];
const MINOR = [0, 2, 3, 5, 7, 8, 10];
export const scaleOf = (key: Key) => (key.minor ? MINOR : MAJOR);

export const inScale = (key: Key, pitch: number) =>
    scaleOf(key).includes((((pitch - key.tonic) % 12) + 12) % 12);

const SHARPS = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'Bb', 'H'];

/** Norsk tonenavn, skrevet slik tonearten vil ha det. */
export function pitchName(key: Key, pitch: number): string {
    const step = scaleOf(key).indexOf((((pitch - key.tonic) % 12) + 12) % 12);
    return step === -1 ? SHARPS[((pitch % 12) + 12) % 12] : key.notes[step];
}

/** Bytter toneart og flytter alle toner med, så låta er den samme, bare i ny toneart. */
export function changeKey(project: Project, id: string): Project {
    const [from, to] = [findKey(project.key), findKey(id)];
    // Hver toneart har en fast plass rundt C, så låta havner likt når eleven bytter tilbake.
    const place = (key: Key) => ((key.tonic + 6) % 12) - 6;
    const shift = place(to) - place(from);
    const move = (pitch: number) => {
        const step = scaleOf(from).indexOf((((pitch - from.tonic) % 12) + 12) % 12);
        const change = step === -1 ? 0 : scaleOf(to)[step] - scaleOf(from)[step];
        const moved = pitch + shift + change;
        return moved < LOW_PITCH ? moved + 12 : moved > HIGH_PITCH ? moved - 12 : moved;
    };
    return {
        ...project,
        key: to.id,
        tracks: project.tracks.map((track) =>
            track.kind !== 'synth'
                ? track
                : {
                      ...track,
                      clips: track.clips.map((clip) => ({
                          ...clip,
                          notes: clip.notes.map((n) => ({ ...n, pitch: move(n.pitch) })),
                      })),
                  }
        ),
    };
}

/* --- Lese inn prosjekter utenfra --------------------------------------------- */

const isRecord = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null;
const list = (v: unknown): Record<string, unknown>[] =>
    Array.isArray(v) ? v.filter(isRecord) : [];
const text = (v: unknown, max = 60) => (typeof v === 'string' ? v.slice(0, max) : '');
const num = (v: unknown, min: number, max: number, fallback: number) =>
    typeof v === 'number' && Number.isFinite(v) ? clamp(v, min, max) : fallback;

const MAX_BEAT = 4000;

function readClip(data: Record<string, unknown>): Clip {
    const len = num(data.len, 0.05, MAX_BEAT, 4);
    const audio = isRecord(data.audio) ? data.audio : null;
    return {
        id: newId(),
        name: text(data.name),
        at: num(data.at, 0, MAX_BEAT, 0),
        len,
        src: num(data.src, 0.25, MAX_BEAT, len),
        notes: list(data.notes)
            .slice(0, 5000)
            .map((note) => ({
                id: newId(),
                at: num(note.at, 0, MAX_BEAT, 0),
                len: num(note.len, 0.01, MAX_BEAT, 0.25),
                pitch: Math.round(num(note.pitch, 0, 127, 60)),
                vel: num(note.vel, 0.05, 1, 0.8),
            })),
        ...(audio && {
            audio: { id: text(audio.id, 120), offset: num(audio.offset, 0, 10_000, 0) },
        }),
        fadeIn: num(data.fadeIn, 0, 30, 0),
        fadeOut: num(data.fadeOut, 0, 30, 0),
        gain: num(data.gain, 0, 3, 1),
    };
}

/** Slipper bare gjennom det som er gyldig, så en ødelagt fil ikke kan stoppe siden. */
export function readProject(data: unknown): Project | null {
    if (!isRecord(data) || !Array.isArray(data.tracks)) return null;
    const loop = isRecord(data.loop) ? data.loop : {};
    const from = num(loop.from, 0, MAX_BEAT, 0);
    return {
        id: text(data.id) || newId(),
        title: text(data.title),
        bpm: num(data.bpm, MIN_BPM, MAX_BPM, 100),
        key: KEYS.some(({ id }) => id === data.key) ? String(data.key) : 'C',
        swing: num(data.swing, 0, 1, 0),
        volume: num(data.volume, 0, 1, 0.8),
        loop: { on: loop.on === true, from, to: num(loop.to, from + 1, MAX_BEAT + 1, from + 16) },
        tracks: list(data.tracks)
            .slice(0, MAX_TRACKS)
            .map((track, i): Track => {
                const tone = isRecord(track.tone) ? track.tone : {};
                const fx = isRecord(track.fx) ? track.fx : {};
                const kind: TrackKind =
                    track.kind === 'drums' || track.kind === 'audio' ? track.kind : 'synth';
                return {
                    id: newId(),
                    name: text(track.name) || 'Spor',
                    kind,
                    sound: text(track.sound),
                    color: Math.round(num(track.color, 0, TRACK_COLORS.length - 1, i % 8)),
                    volume: num(track.volume, 0, 1, 0.8),
                    pan: num(track.pan, -1, 1, 0),
                    mute: track.mute === true,
                    solo: track.solo === true,
                    tone: {
                        bright: num(tone.bright, 0, 1, 0.5),
                        attack: num(tone.attack, 0, 1, 0.5),
                        release: num(tone.release, 0, 1, 0.5),
                    },
                    fx: {
                        low: num(fx.low, -15, 15, 0),
                        mid: num(fx.mid, -15, 15, 0),
                        high: num(fx.high, -15, 15, 0),
                        drive: num(fx.drive, 0, 1, 0),
                        punch: num(fx.punch, 0, 1, 0),
                        echo: num(fx.echo, 0, 1, 0),
                        room: num(fx.room, 0, 1, 0),
                    },
                    curve: list(track.curve)
                        .slice(0, 500)
                        .map((p) => ({ at: num(p.at, 0, MAX_BEAT, 0), v: num(p.v, 0, 1, 1) }))
                        .sort((a, b) => a.at - b.at),
                    clips: list(track.clips)
                        .slice(0, 500)
                        .map(readClip)
                        .filter((clip) => (kind === 'audio') === Boolean(clip.audio)),
                };
            }),
        changed: num(data.changed, 0, Number.MAX_SAFE_INTEGER, Date.now()),
    };
}
