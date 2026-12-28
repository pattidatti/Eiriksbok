import { findKey, KEYS, type Key } from '../latverksted/theory';
import { eqPlace, findDevice, newDevice, type Device } from './devices';
import { findInstrument } from './sounds';
import { readPrisme, type PrismePatch } from './prisme/spec';
import { cutCurves, repeatCurves, type Curves } from './curves';
import { PULSE_RATES, SHAPE_POINTS, SYNTH, type Patch } from './synth';

export const BEATS_PER_BAR = 4;
export const MIN_BPM = 50;
/** Hvor lenge et klipp i rutenettet venter før det starter, i slag. */
export const QUANTUMS = [
    { id: '4', label: 'Hel takt' },
    { id: '8', label: '2 takter' },
    { id: '1', label: '1 slag' },
    { id: '0.5', label: '1/8' },
    { id: '0.25', label: '1/16' },
    { id: '0', label: 'Med en gang' },
];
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
    /** Egen fart på pulsen i bølgesynthen. Nummeret i PULSE_RATES. */
    pulse?: number;
    /** Sjansen for at tonen spilles i hver runde. Uten denne kommer den alltid. */
    chance?: number;
    /** Hvor mange ganger tonen spilles på plassen sin. */
    rep?: number;
}

export interface AudioPart {
    id: string;
    offset: number;
    /** Tempoet lyden ble spilt inn i. */
    bpm: number;
    /** Strekk lyden når tempoet i låta endres, uten at tonen blir lysere eller mørkere. */
    warp: boolean;
    /** Flytter tonehøyden, i halvtoner. */
    semi: number;
    reverse: boolean;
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
    audio?: AudioPart;
    /** Skrudd av: ligger der, men høres ikke. */
    off?: boolean;
    /** Klossen klippet er laget av. */
    kloss?: string;
    /** Bevegelser som hører til klippet. Tid er i slag fra starten av mønsteret. */
    curves?: Curves;
    /** Hvordan rytmen gynger, og hvor mye. Går foran swingen på hele låta. */
    groove?: { id: string; amount: number };
    /** Hva som kommer etter klippet i rutenettet. */
    follow?: Follow;
    fadeIn: number;
    fadeOut: number;
    gain: number;
}

export interface Tone {
    bright: number;
    attack: number;
    release: number;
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
    devices: Device[];
    /** Kurver over tid. Nøkkelen er `volum`, `side` eller «enhet.verdi». */
    curves: Record<string, CurvePoint[]>;
    /** Klippene på tidslinja. */
    clips: Clip[];
    /** Klippene i rutenettet, ett per scene. */
    slots: (Clip | null)[];
    /** Det eleven har endret på bølgesynthen. Uten dette låter den som lyden er laget. */
    synth?: Patch;
    /** Det samme for Prisme. */
    prisme?: PrismePatch;
    /** Egen lyd brukt som instrument. */
    sample?: { id: string; offset: number };
    /** Trommer eleven har byttet ut. Resten kommer fra settet. */
    pads?: Record<number, Pad>;
}

/** En tromme som er byttet ut på ett spor. */
export interface Pad {
    kit: string;
    drum: number;
    /** Halvtoner opp eller ned. */
    tune: number;
    volume: number;
    /** 1 er hele lyden. Lavere tall kutter den. */
    length: number;
    /** Fra venstre (-1) til høyre (1). Uten denne står trommen der den pleier i et trommesett. */
    pan?: number;
    /** Elevens egen lyd i stedet for en fra et sett. */
    sample?: { id: string; offset: number; name: string };
}

/** Etter så mange takter tar noe annet over. */
export interface Follow {
    bars: number;
    to: 'neste' | 'tilfeldig' | 'forst' | 'stopp';
}
/** Navnet på en del av låta, og slaget den begynner på. */
export interface Mark {
    at: number;
    name: string;
}

export interface Project {
    id: string;
    title: string;
    bpm: number;
    key: string;
    swing: number;
    volume: number;
    loop: { on: boolean; from: number; to: number };
    /** Akkordrekka klossene følger. */
    progression?: string;
    /** Navnene på scenene i rutenettet. */
    scenes: string[];
    /** Hva som skjer etter hver av radene. Samme rekkefølge som `scenes`. */
    follows?: (Follow | null)[];
    /** Oppgaven som fulgte med, når låta er delt av en lærer. */
    task?: string;
    /** Delene på tidslinja. */
    marks?: Mark[];
    /** Klipp i rutenettet starter på neste hele antall slag. 0 er med en gang. */
    quantum: number;
    /** Effektene på hele låta, etter at sporene er blandet. */
    master: Device[];
    tracks: Track[];
    changed: number;
}

export const percent = (v: number) => `${Math.round(v * 100)} %`;

/** Plass i lydbildet, fra venstre til høyre. */
export const sideText = (v: number) =>
    Math.abs(v) < 0.05 ? 'Midt' : `${Math.round(Math.abs(v) * 100)} ${v < 0 ? 'V' : 'H'}`;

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
export const DEFAULT_SCENES = 8;

/** Tung bass skal være tørr og tett. Alt annet får et lite rom. Prisme har sine egne effekter. */
function startDevices(kind: TrackKind, sound: string): Device[] {
    const { group, recipe } = findInstrument(sound);
    if (kind === 'synth' && recipe.kind === 'prisme') return [];
    if (kind === 'synth' && group === 'Dubstep og neuro')
        return [newDevice('ott', { mengde: 0.35 })];
    return [newDevice('rom', { miks: 0.15 })];
}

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
        devices: startDevices(kind, sound),
        curves: {},
        clips: [],
        slots: [],
    };
}

export function newClip(at: number, len: number, notes: Note[] = [], name = ''): Clip {
    return { id: newId(), name, at, len, src: len, notes, fadeIn: 0, fadeOut: 0, gain: 1 };
}

/** Id-en til hele låta, der et spor ellers ville stått. */
export const MASTER = 'master';

/** En forsiktig master: se lyden, lim den sammen, og løft den litt. */
export const newMaster = (): Device[] => [
    newDevice('eq8', { 'kutt.f': eqPlace(28) }),
    newDevice('lim', { mengde: 0.3 }),
    newDevice('maks', { loft: 4 }),
];

export function newProject(title = ''): Project {
    return {
        id: newId(),
        title,
        bpm: 100,
        key: 'C',
        swing: 0,
        volume: 0.8,
        loop: { on: false, from: 0, to: 16 },
        scenes: Array<string>(DEFAULT_SCENES).fill(''),
        quantum: BEATS_PER_BAR,
        master: newMaster(),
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
    ...(clip.curves && { curves: repeatCurves(clip.curves, clip.src, clip.len) }),
});

/** Hvor mange sekunder av selve opptaket som brukes på så mange slag. */
export const soundSeconds = (audio: AudioPart, beats: number, bpm: number) =>
    (beats * 60) / (audio.warp ? audio.bpm : bpm);

/** Biten av klippet mellom to steder i låta. */
export function cutClip(clip: Clip, from: number, to: number, bpm: number): Clip {
    const at = Math.max(from, clip.at);
    const len = Math.min(to, clipEnd(clip)) - at;
    const shift = at - clip.at;
    const wholeRounds = Math.abs(shift / clip.src - Math.round(shift / clip.src)) < 1e-6;
    if (clip.audio) {
        const beats = clip.audio.reverse ? clipEnd(clip) - at - len : at - clip.at;
        const skipped = soundSeconds(clip.audio, beats, bpm);
        return {
            ...clip,
            id: newId(),
            at,
            len,
            src: len,
            audio: { ...clip.audio, offset: clip.audio.offset + skipped },
            ...(clip.curves && {
                curves: cutCurves(repeatCurves(clip.curves, clip.src, clip.len), shift, len),
            }),
            fadeIn: at === clip.at ? clip.fadeIn : 0,
            fadeOut: at + len === clipEnd(clip) ? clip.fadeOut : 0,
        };
    }
    if (wholeRounds) return { ...clip, id: newId(), at, len };
    const all = flatten(clip);
    return {
        ...all,
        id: newId(),
        at,
        len,
        src: len,
        ...(all.curves && { curves: cutCurves(all.curves, shift, len) }),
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

/** Legger tonene på sporet sammen med det som alt ligger der. */
export function layNotes(track: Track, fresh: Clip, bpm: number): Track {
    const under = track.clips.filter((c) => c.at < clipEnd(fresh) && clipEnd(c) > fresh.at);
    const from = Math.min(fresh.at, ...under.map((c) => c.at));
    const to = Math.max(clipEnd(fresh), ...under.map(clipEnd));
    const notes = [...under.map(flatten), fresh].flatMap((c) =>
        c.notes.map((n) => ({ ...n, at: n.at + c.at - from }))
    );
    const made = { ...fresh, at: from, len: to - from, src: to - from, notes };
    return { ...track, clips: placeClip(track.clips, made, bpm) };
}

/** Endrer effektene på et spor, eller på hele låta. */
export const mapDevices = (
    project: Project,
    id: string,
    change: (devices: Device[]) => Device[]
): Project =>
    id === MASTER
        ? { ...project, master: change(project.master) }
        : mapTrack(project, id, (t) => ({ ...t, devices: change(t.devices) }));

export const mapTrack = (project: Project, id: string, change: (t: Track) => Track): Project => ({
    ...project,
    tracks: project.tracks.map((track) => (track.id === id ? change(track) : track)),
});

export const mapClip = (project: Project, id: string, change: (c: Clip) => Clip): Project => ({
    ...project,
    tracks: project.tracks.map((track) => {
        if (!allClips(track).some((clip) => clip.id === id)) return track;
        const swap = (clip: Clip) => (clip.id === id ? change(clip) : clip);
        return {
            ...track,
            clips: track.clips.map(swap),
            slots: track.slots.map((slot) => slot && swap(slot)),
        };
    }),
});

export const allClips = (track: Track): Clip[] => [
    ...track.clips,
    ...track.slots.filter((slot): slot is Clip => slot !== null),
];

export function findClip(project: Project | null, id: string | null) {
    for (const track of project?.tracks ?? []) {
        const clip = track.clips.find((c) => c.id === id);
        if (clip) return { track, clip, scene: null };
        const scene = track.slots.findIndex((slot) => slot?.id === id);
        if (scene !== -1) return { track, clip: track.slots[scene]!, scene };
    }
    return null;
}

/** Setter et klipp (eller ingenting) i en rute. */
export function setFollow(project: Project, scene: number, follow: Follow | null): Project {
    const follows = project.scenes.map((_, i) => project.follows?.[i] ?? null);
    follows[scene] = follow;
    return { ...project, follows };
}

export function setSlot(track: Track, scene: number, clip: Clip | null): Track {
    const slots = [...track.slots];
    while (slots.length <= scene) slots.push(null);
    slots[scene] = clip && { ...clip, at: 0 };
    return { ...track, slots };
}

/** Opptak uten strekk varer like mange sekunder som før når tempoet endres. */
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
                      clips: track.clips.map((clip) =>
                          clip.audio?.warp
                              ? clip
                              : { ...clip, len: clip.len * ratio, src: clip.src * ratio }
                      ),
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
    const moveClip = (clip: Clip): Clip => ({
        ...clip,
        notes: clip.notes.map((n) => ({ ...n, pitch: move(n.pitch) })),
    });
    return {
        ...project,
        key: to.id,
        tracks: project.tracks.map((track) =>
            track.kind !== 'synth'
                ? track
                : {
                      ...track,
                      clips: track.clips.map(moveClip),
                      slots: track.slots.map((slot) => slot && moveClip(slot)),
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

function readClip(data: Record<string, unknown>, bpm: number): Clip {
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
                ...(typeof note.pulse === 'number' && {
                    pulse: Math.round(num(note.pulse, 0, PULSE_RATES.length - 1, 4)),
                }),
                ...(typeof note.chance === 'number' && { chance: num(note.chance, 0, 1, 1) }),
                ...(typeof note.rep === 'number' && { rep: Math.round(num(note.rep, 1, 16, 1)) }),
            })),
        ...(audio && {
            audio: {
                id: text(audio.id, 120),
                offset: num(audio.offset, 0, 10_000, 0),
                bpm: num(audio.bpm, 10, 1000, bpm),
                warp: audio.warp !== false,
                semi: Math.round(num(audio.semi, -24, 24, 0)),
                reverse: audio.reverse === true,
            },
        }),
        fadeIn: num(data.fadeIn, 0, 30, 0),
        fadeOut: num(data.fadeOut, 0, 30, 0),
        gain: num(data.gain, 0, 3, 1),
        ...(data.off === true && { off: true }),
        ...(typeof data.kloss === 'string' && { kloss: text(data.kloss, 40) }),
        ...(isRecord(data.follow) && { follow: readFollow(data.follow) ?? undefined }),
        ...(isRecord(data.groove) && {
            groove: { id: text(data.groove.id, 20), amount: num(data.groove.amount, 0, 1, 0.7) },
        }),
        ...(isRecord(data.curves) && { curves: readCurves(data.curves) }),
    };
}

function readPatch(data: Record<string, unknown>): Patch {
    const values = isRecord(data.values) ? data.values : {};
    const shape = Array.isArray(data.shape) ? data.shape : [];
    return {
        values: Object.fromEntries(
            SYNTH.params.map((p) => [p.id, num(values[p.id], p.min, p.max, p.rest)])
        ),
        shape: Array.from({ length: SHAPE_POINTS }, (_, i) => num(shape[i], 0, 1, 0)),
    };
}

const DRUM_COUNT = 16;

export function readPads(data: unknown): Record<number, Pad> | undefined {
    if (!isRecord(data)) return undefined;
    const pads = Object.entries(data).flatMap(([key, pad]): [number, Pad][] => {
        const at = Number(key);
        if (!Number.isInteger(at) || at < 0 || at >= DRUM_COUNT || !isRecord(pad)) return [];
        const sample = isRecord(pad.sample) ? pad.sample : null;
        return [
            [
                at,
                {
                    kit: text(pad.kit),
                    drum: Math.round(num(pad.drum, 0, DRUM_COUNT - 1, at)),
                    tune: num(pad.tune, -24, 24, 0),
                    volume: num(pad.volume, 0, 1, 0.8),
                    length: num(pad.length, 0, 1, 1),
                    ...(typeof pad.pan === 'number' && { pan: num(pad.pan, -1, 1, 0) }),
                    ...(sample && {
                        sample: {
                            id: text(sample.id, 120),
                            offset: num(sample.offset, 0, 10_000, 0),
                            name: text(sample.name) || 'Egen lyd',
                        },
                    }),
                },
            ],
        ];
    });
    return pads.length > 0 ? Object.fromEntries(pads) : undefined;
}

const MAX_DEVICES = 12;

const deviceList = (data: unknown): Device[] =>
    list(data)
        .slice(0, MAX_DEVICES)
        .flatMap((device) => {
            const spec = findDevice(text(device.type));
            if (!spec) return [];
            const values = isRecord(device.values) ? device.values : {};
            const read = spec.params.map((p) => [p.id, num(values[p.id], p.min, p.max, p.rest)]);
            const id = text(device.id) || newId();
            return [
                { id, type: spec.id, on: device.on !== false, values: Object.fromEntries(read) },
            ];
        });

function readDevices(track: Record<string, unknown>): Device[] {
    if (Array.isArray(track.devices)) return deviceList(track.devices);
    // Prosjekter fra første utgave hadde faste effekter i stedet for enheter.
    const fx = isRecord(track.fx) ? track.fx : {};
    const v = (id: string, size = 1) => num(fx[id], -size, size, 0);
    const out: Device[] = [];
    if (v('low', 15) || v('mid', 15) || v('high', 15)) {
        out.push(newDevice('eq', { bass: v('low', 15), midt: v('mid', 15), topp: v('high', 15) }));
    }
    if (v('drive')) out.push(newDevice('vreng', { mengde: v('drive') }));
    if (v('punch')) out.push(newDevice('komp', { mengde: v('punch') }));
    if (v('echo')) out.push(newDevice('ekko', { miks: v('echo') }));
    if (v('room')) out.push(newDevice('rom', { miks: v('room') }));
    return out;
}

const readCurve = (data: unknown): CurvePoint[] =>
    list(data)
        .slice(0, 2000)
        .map((p) => ({ at: num(p.at, 0, MAX_BEAT, 0), v: num(p.v, 0, 1, 1) }))
        .sort((a, b) => a.at - b.at);

const readCurves = (data: Record<string, unknown>): Curves =>
    Object.fromEntries(
        Object.entries(data)
            .slice(0, 40)
            .map(([id, points]): [string, CurvePoint[]] => [id, readCurve(points)])
            .filter(([, points]) => points.length > 0)
    );

const MAX_SCENES = 40;
const GOALS: Follow['to'][] = ['neste', 'tilfeldig', 'forst', 'stopp'];
const readFollow = (data: unknown): Follow | null => {
    if (!isRecord(data)) return null;
    const to = GOALS.find((id) => id === data.to);
    return to ? { to, bars: Math.round(num(data.bars, 1, 64, 8)) } : null;
};

/** Slipper bare gjennom det som er gyldig, så en ødelagt fil ikke kan stoppe siden. */
export function readProject(data: unknown): Project | null {
    if (!isRecord(data) || !Array.isArray(data.tracks)) return null;
    const loop = isRecord(data.loop) ? data.loop : {};
    const from = num(loop.from, 0, MAX_BEAT, 0);
    const bpm = num(data.bpm, MIN_BPM, MAX_BPM, 100);
    const scenes = Array.isArray(data.scenes)
        ? data.scenes.slice(0, MAX_SCENES).map((name) => text(name, 30))
        : [];
    while (scenes.length < DEFAULT_SCENES) scenes.push('');
    return {
        id: text(data.id) || newId(),
        title: text(data.title),
        bpm,
        key: KEYS.some(({ id }) => id === data.key) ? String(data.key) : 'C',
        swing: num(data.swing, 0, 1, 0),
        volume: num(data.volume, 0, 1, 0.8),
        loop: { on: loop.on === true, from, to: num(loop.to, from + 1, MAX_BEAT + 1, from + 16) },
        scenes,
        ...(typeof data.progression === 'string' && { progression: text(data.progression, 20) }),
        ...(text(data.task) && { task: text(data.task, 300) }),
        ...(Array.isArray(data.follows) && {
            follows: scenes.map((_, i) => readFollow((data.follows as unknown[])[i])),
        }),
        ...(Array.isArray(data.marks) && {
            marks: list(data.marks)
                .slice(0, 100)
                .map((m) => ({ at: num(m.at, 0, MAX_BEAT, 0), name: text(m.name, 30) }))
                .sort((a, b) => a.at - b.at),
        }),
        quantum: num(data.quantum, 0, 16, BEATS_PER_BAR),
        // Låter fra før masteren fantes, skal høres ut som de gjorde.
        master: deviceList(data.master),
        tracks: list(data.tracks)
            .slice(0, MAX_TRACKS)
            .map((track, i): Track => {
                const tone = isRecord(track.tone) ? track.tone : {};
                const sample = isRecord(track.sample) ? track.sample : null;
                const curves = isRecord(track.curves) ? track.curves : { volum: track.curve };
                const kind: TrackKind =
                    track.kind === 'drums' || track.kind === 'audio' ? track.kind : 'synth';
                const pads = kind === 'drums' ? readPads(track.pads) : undefined;
                return {
                    id: text(track.id) || newId(),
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
                    devices: readDevices(track),
                    curves: readCurves(curves),
                    clips: list(track.clips)
                        .slice(0, 500)
                        .map((clip) => readClip(clip, bpm))
                        .filter((clip) => (kind === 'audio') === Boolean(clip.audio)),
                    slots: (Array.isArray(track.slots) ? track.slots : [])
                        .slice(0, MAX_SCENES)
                        .map((slot: unknown) => (isRecord(slot) ? readClip(slot, bpm) : null))
                        .map((clip) =>
                            clip && (kind === 'audio') === Boolean(clip.audio) ? clip : null
                        ),
                    ...(isRecord(track.synth) && { synth: readPatch(track.synth) }),
                    ...(isRecord(track.prisme) && { prisme: readPrisme(track.prisme) }),
                    ...(sample && {
                        sample: {
                            id: text(sample.id, 120),
                            offset: num(sample.offset, 0, 10_000, 0),
                        },
                    }),
                    ...(pads && { pads }),
                };
            }),
        changed: num(data.changed, 0, Number.MAX_SAFE_INTEGER, Date.now()),
    };
}
