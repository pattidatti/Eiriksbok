import { findKey } from '../latverksted/theory';
import { findAny } from './blocks/blocks';
import { chordsOf } from './loops';
import { newId, readProject, type Clip, type Note, type Project } from './model';

/*
 * En låt i selve lenka. Ingenting lagres hos oss, og den som åpner den, trenger ikke logge inn.
 * Opptak er for store og blir ikke med. Alt som kommer inn, går gjennom `readProject`.
 */

export const START = '#start=';
/** Lengre lenker blir kuttet i noen meldingsprogrammer. */
export const LONG = 8000;
const LONGEST = 60_000;
const BIGGEST = 4_000_000;
export const TASK_LENGTH = 300;

const round = (v: number) => Math.round(v * 1000) / 1000;
const pack = ({ at, len, pitch, vel, pulse, chance, rep }: Note) => {
    const out = [
        round(at),
        round(len),
        pitch,
        round(vel),
        pulse ?? null,
        chance ?? null,
        rep ?? null,
    ];
    while (out[out.length - 1] === null) out.pop();
    return out;
};
const same = (a: Note[], b: Note[]) => JSON.stringify(a.map(pack)) === JSON.stringify(b.map(pack));

/** Tonene i en kloss lages på nytt fra navnet, så de trenger ikke ligge i lenka. */
const fromBlock = (kloss: string, key: string, progression: string) => {
    try {
        const block = findAny(kloss);
        if (block.id !== kloss) return null;
        return block.make(findKey(key), chordsOf(progression, findKey(key))).notes;
    } catch {
        return null;
    }
};

function slim(project: Project, task: string): unknown {
    const progression = project.progression ?? 'pop';
    // De samme tonene ligger ofte i flere klipp. Da står de bare ett sted i lenka.
    const pool: string[] = [];
    const place = (notes: Note[]) => {
        const text = JSON.stringify(notes.map(pack));
        const found = pool.indexOf(text);
        return found === -1 ? pool.push(text) - 1 : found;
    };
    const clip = (c: Clip | null) => {
        if (!c || c.audio) return null;
        const { id, notes, ...rest } = c;
        void id;
        const block = c.kloss ? fromBlock(c.kloss, project.key, progression) : null;
        return { ...rest, ...(block && same(block, notes) ? { k: 1 } : { n: place(notes) }) };
    };
    const tracks = project.tracks.map(({ sample, pads, ...track }) => {
        void sample;
        const kept = Object.entries(pads ?? {}).filter(([, pad]) => !pad.sample);
        return {
            ...track,
            ...(kept.length > 0 && { pads: Object.fromEntries(kept) }),
            clips: track.clips.map(clip).filter(Boolean),
            slots: track.slots.map(clip),
        };
    });
    return {
        ...project,
        task: task.slice(0, TASK_LENGTH),
        tracks,
        notes: pool.map((text): unknown => JSON.parse(text)),
    };
}

const isRecord = (v: unknown): v is Record<string, unknown> =>
    typeof v === 'object' && v !== null && !Array.isArray(v);

/** Fra det korte formatet til det `readProject` venter. Alt innhold sjekkes der etterpå. */
function widen(data: unknown): unknown {
    if (!isRecord(data) || !Array.isArray(data.tracks)) return null;
    const key = String(data.key);
    const pool: unknown[] = Array.isArray(data.notes) ? data.notes : [];
    const progression = typeof data.progression === 'string' ? data.progression : 'pop';
    const clip = (c: unknown) => {
        if (!isRecord(c)) return null;
        const found: unknown = typeof c.n === 'number' ? pool[c.n] : null;
        const packed: unknown[] = Array.isArray(found) ? found : [];
        const notes = c.k
            ? (fromBlock(String(c.kloss), key, progression) ?? [])
            : packed.filter(Array.isArray).map(([at, len, pitch, vel, pulse, chance, rep]) => ({
                  at,
                  len,
                  pitch,
                  vel,
                  pulse,
                  chance,
                  rep,
              }));
        return { ...c, audio: undefined, notes };
    };
    return {
        ...data,
        id: newId(),
        tracks: data.tracks.filter(isRecord).map((t) => ({
            ...t,
            sample: undefined,
            clips: Array.isArray(t.clips) ? t.clips.map(clip).filter(Boolean) : [],
            slots: Array.isArray(t.slots) ? t.slots.map(clip) : [],
        })),
    };
}

const UUID = /[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/g;

/** Pakker eller pakker ut. Stopper når resultatet blir større enn det noen låt trenger. */
async function squeeze(bytes: Uint8Array<ArrayBuffer>, how: 'inn' | 'ut'): Promise<Uint8Array> {
    const shape =
        how === 'inn'
            ? new CompressionStream('deflate-raw')
            : new DecompressionStream('deflate-raw');
    const reader = new Blob([bytes]).stream().pipeThrough(shape).getReader();
    const parts: Uint8Array[] = [];
    let size = 0;
    for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        size += value.length;
        if (size > BIGGEST) {
            void reader.cancel();
            throw new Error('for stor');
        }
        parts.push(value);
    }
    const out = new Uint8Array(size);
    let at = 0;
    parts.forEach((part) => {
        out.set(part, at);
        at += part.length;
    });
    return out;
}

/** Lenka til låta, eller null når den er for stor til å deles slik. */
export async function linkTo(project: Project, task: string): Promise<string | null> {
    const names = new Map<string, string>();
    const json = JSON.stringify(slim(project, task)).replace(UUID, (id) => {
        if (!names.has(id)) names.set(id, `~${names.size.toString(36)}~`);
        return names.get(id)!;
    });
    const small = await squeeze(new TextEncoder().encode(json), 'inn');
    const text = btoa(Array.from(small, (b) => String.fromCharCode(b)).join(''))
        .replaceAll('+', '-')
        .replaceAll('/', '_')
        .replace(/=+$/, '');
    if (text.length > LONGEST) return null;
    return `${window.location.origin}/musikk/studio${START}${text}`;
}

/** Låta i lenka, eller null når den er ødelagt. */
export async function songFrom(hash: string): Promise<Project | null> {
    const text = hash.slice(START.length);
    if (!hash.startsWith(START) || text.length > LONGEST) return null;
    try {
        const raw = atob(text.replaceAll('-', '+').replaceAll('_', '/'));
        const bytes = await squeeze(
            Uint8Array.from(raw, (c) => c.charCodeAt(0)),
            'ut'
        );
        const names = new Map<string, string>();
        const json = new TextDecoder().decode(bytes).replace(/~[0-9a-z]+~/g, (name) => {
            if (!names.has(name)) names.set(name, newId());
            return names.get(name)!;
        });
        const project = readProject(widen(JSON.parse(json)));
        return project && project.tracks.length > 0 ? project : null;
    } catch {
        return null;
    }
}
