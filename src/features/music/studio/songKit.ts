import { eqPlace, newDevice, findDevice, type Device } from './devices';
import { MIXES, type EqPlan } from './songsMix';
import {
    BEATS_PER_BAR,
    newClip,
    newId,
    newProject,
    newTrack,
    type Clip,
    type Note,
    type Project,
    type Track,
} from './model';

/* Et lite notespråk for de ferdige låtene. All lengde er i sekstendedeler, så en takt er 16.

   Toner:   «c4:2 e4.g4:6 -:8 | ...»  e4 og g4 sammen i seks ruter, så pause i åtte.
            ! er hardt, ? er svakt, ~4 velger farten på pulsen i bølgesynthen.
            Uten lengde brukes den samme som sist.
   Trommer: «x...o...»  X hardt, x vanlig, o svakt, - så vidt, 2 og 3 er to eller tre raske slag. */

export interface Phrase {
    notes: Note[];
    len: number;
}

const STEPS: Record<string, number> = { c: 0, d: 2, e: 4, f: 5, g: 7, a: 9, b: 11 };

/** «c4» er 60, «eb3» er 51. */
export function toMidi(name: string): number {
    const found = /^([a-g])([#b]?)(-?\d)$/.exec(name);
    if (!found) throw new Error(`Ukjent tone: ${name}`);
    const [, step, sign, octave] = found;
    const bend = sign === '#' ? 1 : sign === 'b' ? -1 : 0;
    return STEPS[step] + bend + (Number(octave) + 1) * 12;
}

const make = (at: number, len: number, pitch: number, vel: number, pulse?: number): Note => ({
    id: newId(),
    at,
    len,
    pitch,
    vel,
    ...(pulse !== undefined && { pulse }),
});

const FORCE: Record<string, number> = { '!': 0.98, '?': 0.52 };

/** Leser toner. `tight` er hvor stor del av lengden tonen klinger. */
export function line(text: string, tight = 0.95): Phrase {
    let at = 0;
    let steps = 4;
    const notes: Note[] = [];
    text.split('|').forEach((bar, index) => {
        const start = at;
        const tokens = bar.trim().split(/\s+/).filter(Boolean);
        tokens.forEach((token) => {
            const found = /^([a-g#b\d.-]+?)(?::([\d.]+))?([!?])?(?:~(\d))?$/.exec(token);
            if (!found) throw new Error(`Ukjent tegn: ${token}`);
            const [, names, length, force, pulse] = found;
            if (length) steps = Number(length);
            const len = steps / 4;
            if (names !== '-') {
                const vel = force ? FORCE[force] : (at - start) % 1 === 0 ? 0.82 : 0.74;
                names.split('.').forEach((name) => {
                    const speed = pulse === undefined ? undefined : Number(pulse);
                    notes.push(make(at, len * tight, toMidi(name), vel, speed));
                });
            }
            at += len;
        });
        if (Math.abs(at - start - BEATS_PER_BAR) > 0.001) {
            throw new Error(`Takt ${index + 1} har ${(at - start) * 4} ruter: ${bar.trim()}`);
        }
    });
    return { notes, len: at };
}

/** [slag, lengde, styrke] for hver tone i en rytme: x vanlig, X hardt, o svakt, - holder. */
const beatsOf = (text: string): [number, number, number, string][] =>
    [...text].flatMap((c, i): [number, number, number, string][] => {
        if (c === '.' || c === '-') return [];
        const held = /^-*/.exec(text.slice(i + 1))?.[0].length ?? 0;
        const vel = c === 'X' ? 0.92 : c === 'o' ? 0.48 : i % 4 === 0 ? 0.76 : 0.68;
        return [[i / 4, (1 + held) / 4, vel, c]];
    });

/** Akkorder i en rytme. Én akkord per takt, og rytmene går på rundgang. */
export function comp(chords: string, rhythms: string | string[], tight = 0.95): Phrase {
    const patterns = [rhythms].flat();
    const bars = chords.split('|').map((c) => c.trim());
    const notes = bars.flatMap((bar, b) => {
        // To akkorder i samme takt deler den i to.
        const halves = bar.split(/\s+/);
        return beatsOf(patterns[b % patterns.length]).flatMap(([at, len, vel]) => {
            const chord = halves[Math.floor((at / BEATS_PER_BAR) * halves.length)];
            return chord
                .split('.')
                .map((name) => make(b * BEATS_PER_BAR + at, len * tight, toMidi(name), vel));
        });
    });
    return { notes, len: bars.length * BEATS_PER_BAR };
}

/** Bass over grunntoner. 1 er grunntonen, ellers er tegnet avstanden i halvtoner. */
const ABOVE: Record<string, number> = {
    '1': 0,
    '2': 2,
    '3': 3,
    '4': 5,
    '5': 7,
    '6': 9,
    '7': 10,
    '8': 12,
    '0': -5,
    m: -2,
    M: 4,
    l: -1,
};
export function bass(roots: string, rhythms: string | string[], tight = 0.92): Phrase {
    const patterns = [rhythms].flat();
    const bars = roots.trim().split(/\s+/);
    const notes = bars.flatMap((root, b) =>
        beatsOf(patterns[b % patterns.length]).map(([at, len, , sign]) =>
            make(
                b * BEATS_PER_BAR + at,
                len * tight,
                toMidi(root) + ABOVE[sign],
                at === 0 ? 0.92 : at % 1 === 0 ? 0.84 : 0.76
            )
        )
    );
    return { notes, len: bars.length * BEATS_PER_BAR };
}

/** Går opp og ned i en akkord. Rekkefølgen er plassen i akkorden, og punktum er pause. */
export function arp(chords: string, order: string, step = 1, tight = 0.8): Phrase {
    const bars = chords.split('|').map((c) =>
        c
            .trim()
            .split(/\s+/)
            .map((half) => half.split('.').map(toMidi))
    );
    const count = 16 / step;
    const notes = bars.flatMap((halves, b) =>
        Array.from({ length: count }, (_, i) => i).flatMap((i) => {
            const chord = halves[Math.floor((i / count) * halves.length)];
            const sign = order[(b * count + i) % order.length];
            if (sign === '.') return [];
            const n = Number(sign);
            const pitch = chord[n % chord.length] + 12 * Math.floor(n / chord.length);
            const at = (i * step) / 4;
            return [
                make(
                    b * BEATS_PER_BAR + at,
                    (step / 4) * tight,
                    pitch,
                    at % 1 === 0 ? 0.8 : at % 0.5 === 0 ? 0.62 : 0.5
                ),
            ];
        })
    );
    return { notes, len: bars.length * BEATS_PER_BAR };
}

const DRUM: Record<string, number> = {
    kick: 0,
    snare: 1,
    clap: 2,
    rim: 3,
    hat: 4,
    open: 5,
    hi: 6,
    crash: 7,
    low: 8,
    ride: 9,
    shaker: 10,
    tamb: 11,
    conga: 12,
    conga2: 13,
    bell: 14,
    snap: 15,
};
export type Rows = Partial<Record<keyof typeof DRUM, string>>;
const HIT: Record<string, number> = { X: 1, x: 0.82, o: 0.52, '-': 0.27 };

/** Trommer. Rader som er kortere enn den lengste, gjentas. */
export function drums(rows: Rows, bars?: number): Phrase {
    const clean = Object.entries(rows).map(([name, row]): [number, string] => [
        DRUM[name],
        (row ?? '').replace(/[\s|]/g, ''),
    ]);
    const steps = bars ? bars * 16 : Math.max(...clean.map(([, row]) => row.length));
    const notes = clean.flatMap(([drum, row]) => {
        if (row.length % 16 !== 0) throw new Error(`Trommerad med ${row.length} ruter: ${row}`);
        return Array.from({ length: steps }, (_, i) => i).flatMap((i) => {
            const c = row[i % row.length];
            if (c === '2' || c === '3') {
                const n = Number(c);
                return Array.from({ length: n }, (__, k) =>
                    make((i + k / n) / 4, 0.25 / n, drum, 0.45 + (0.35 * k) / (n - 1))
                );
            }
            return HIT[c] ? [make(i / 4, 0.25, drum, HIT[c])] : [];
        });
    });
    return { notes, len: steps / 4 };
}

/** Setter fraser etter hverandre. */
export const chain = (...parts: Phrase[]): Phrase => {
    let at = 0;
    const notes = parts.flatMap((part) => {
        const moved = part.notes.map((n) => ({ ...n, id: newId(), at: n.at + at }));
        at += part.len;
        return moved;
    });
    return { notes, len: at };
};
export const times = (n: number, part: Phrase): Phrase =>
    chain(...Array.from({ length: n }, () => part));
/** Flere fraser på en gang. */
export const stack = (...parts: Phrase[]): Phrase => ({
    notes: parts.flatMap((p) => p.notes.map((n) => ({ ...n, id: newId() }))),
    len: Math.max(...parts.map((p) => p.len)),
});
export const move = (part: Phrase, semi: number, soft = 1): Phrase => ({
    ...part,
    notes: part.notes.map((n) => ({ ...n, id: newId(), pitch: n.pitch + semi, vel: n.vel * soft })),
});
/** Noen få toner som klinger fra slaget de er satt på: [slag, lengde i slag, tone]. */
export const hits = (bars: number, ...list: [number, number, string, number?][]): Phrase => ({
    notes: list.map(([at, len, name, vel = 0.85]) => make(at, len, toMidi(name), vel)),
    len: bars * BEATS_PER_BAR,
});

/* --- Låta ------------------------------------------------------------------------------- */

export interface SongTrack {
    name: string;
    kind?: 'drums';
    sound: string;
    devices?: [string, Record<string, number>?][];
    /** Hvor løst det spilles: 0 er helt på slaget, 1 er et menneske. */
    feel?: number;
    /** Alle tonene kommer litt sent, i slag. */
    late?: number;
    /** Tonene i en akkord kommer etter hverandre, i slag. */
    strum?: number;
    parts: Record<string, Phrase>;
    /** Kurver, fra og til i hver del. «filter.frekvens» eller «volum». */
    moves?: Record<string, Record<string, [number, number]>>;
}

export interface SongSpec {
    id: string;
    name: string;
    text: string;
    tile: string;
    key: string;
    bpm: number;
    swing?: number;
    /** Delene i rekkefølge, med antall takter. «Vers 2» låner det den mangler, fra «Vers». */
    form: [string, number][];
    tracks: SongTrack[];
}

/** «Vers 2» er en utgave av «Vers». */
const pick = <T>(parts: Record<string, T>, section: string): T | undefined =>
    parts[section] ?? parts[section.replace(/ \d$/, '')];

/** Fast «tilfeldighet», så låta er lik hver gang. */
const chance = (n: number) => {
    const x = Math.sin(n * 127.1 + 11.7) * 43758.5453;
    return (x - Math.floor(x)) * 2 - 1;
};

/** Gjør en frase mer levende: litt ulik styrke, og aldri helt på streken. */
function human(phrase: Phrase, { feel = 0, late = 0, strum = 0 }: SongTrack): Note[] {
    const order = new Map<number, number>();
    return [...phrase.notes]
        .sort((a, b) => a.at - b.at || a.pitch - b.pitch)
        .map((note, i) => {
            const place = order.get(note.at) ?? 0;
            order.set(note.at, place + 1);
            const at = note.at + late + place * strum + chance(i) * feel * 0.012;
            return {
                ...note,
                id: newId(),
                at: Math.max(0, at),
                vel: Math.min(1, Math.max(0.08, note.vel * (1 + chance(i + 500) * feel * 0.14))),
            };
        });
}

function curvesFor(track: SongTrack, devices: Device[], form: SongSpec['form']): Track['curves'] {
    return Object.fromEntries(
        Object.entries(track.moves ?? {}).map(([id, sections]) => {
            const [type, value] = id.split('.');
            const device = devices.find((d) => d.type === type);
            const param = device && findDevice(type)?.params.find((p) => p.id === value);
            const rest = param ? (device.values[value] - param.min) / (param.max - param.min) : 1;
            let at = 0;
            const points = form.flatMap(([section, bars]) => {
                const [from, to] = pick(sections, section) ?? [rest, rest];
                const start = at;
                at += bars * BEATS_PER_BAR;
                return [
                    { at: start, v: from },
                    { at: at - 0.02, v: to },
                ];
            });
            return [device ? `${device.id}.${value}` : id, points];
        })
    );
}

/** EQ-en slik miksen beskriver den: [hertz, desibel, hvor smalt]. */
export function eqFrom(plan: EqPlan, out = plan.ut ?? 0): Device {
    const values: Record<string, number> = { ut: out };
    if (plan.kutt) values['kutt.f'] = eqPlace(plan.kutt);
    if (plan.tak) values['tak.f'] = eqPlace(plan.tak);
    (['bunn', 'a', 'b', 'c', 'luft'] as const).forEach((id) => {
        const [hertz, gain, wide] = plan[id] ?? [];
        if (hertz === undefined || gain === undefined) return;
        values[`${id}.f`] = eqPlace(hertz);
        values[`${id}.g`] = gain;
        if (wide !== undefined) values[`${id}.q`] = wide;
    });
    return newDevice('eq8', values);
}

/** Enhetene som lager selve klangen. EQ-en kommer etter dem, og før alt som gir rom og bevegelse. */
const SHAPERS = ['filter', 'hull', 'vreng', 'knus', 'forsterker', 'ott', 'snakk'];

export function buildSong(spec: SongSpec): Project {
    const mix = MIXES[spec.id];
    const sections = [...new Set(spec.form.map(([name]) => name))];
    const tracks = spec.tracks.map((track, i): Track => {
        const { volume, pan = 0, ut = 0, eq } = mix.tracks[track.name];
        const devices = (track.devices ?? []).map(([type, values]) => newDevice(type, values));
        const last = Math.max(
            ...SHAPERS.map((type) => devices.map((d) => d.type).lastIndexOf(type))
        );
        devices.splice(last + 1, 0, eqFrom(eq, ut));
        const clipFor = (section: string, at: number, bars: number): Clip | null => {
            const phrase = pick(track.parts, section);
            if (!phrase || phrase.notes.length === 0) return null;
            const clip = newClip(at, bars * BEATS_PER_BAR, human(phrase, track), section);
            return { ...clip, src: phrase.len };
        };
        let bar = 0;
        const clips = spec.form.flatMap(([section, bars]) => {
            const clip = clipFor(section, bar * BEATS_PER_BAR, bars);
            bar += bars;
            return clip ? [clip] : [];
        });
        return {
            ...newTrack(track.kind ?? 'synth', track.name, track.sound, i),
            volume,
            pan,
            devices,
            curves: curvesFor(track, devices, spec.form),
            clips,
            slots: sections.map((section) => {
                const clip = clipFor(section, 0, 1);
                return clip && { ...clip, len: clip.src };
            }),
        };
    });
    let start = 0;
    const marks = spec.form.map(([name, bars]) => {
        const at = start;
        start += bars * BEATS_PER_BAR;
        return { at, name };
    });
    return {
        ...newProject(spec.name),
        marks,
        bpm: spec.bpm,
        key: spec.key,
        swing: spec.swing ?? 0,
        master: [
            eqFrom(mix.master.eq),
            newDevice('lim', { mengde: mix.master.lim }),
            newDevice('bredde', { bredde: mix.master.bredde }),
            newDevice('maks', { loft: mix.master.loft }),
        ],
        scenes: [...sections, ...Array<string>(Math.max(0, 8 - sections.length)).fill('')],
        tracks,
    };
}
