import { allClips, newId, readProject, type Clip, type Project } from './model';

/* Prosjekter og opptak ligger i nettleserens egen database (IndexedDB) på elevens maskin.
   Ingenting herfra sendes til en tjener. */

/** Et opptak eller en importert lydfil, med 16 bit per prøve. */
interface StoredAudio {
    rate: number;
    channels: Int16Array[];
}

const DB_NAME = 'musikkstudio';
let opening: Promise<IDBDatabase> | null = null;

function open(): Promise<IDBDatabase> {
    opening ??= new Promise((resolve, reject) => {
        const request = indexedDB.open(DB_NAME, 1);
        request.onupgradeneeded = () => {
            request.result.createObjectStore('projects');
            request.result.createObjectStore('audio');
        };
        request.onsuccess = () => resolve(request.result);
        request.onerror = () => {
            opening = null;
            reject(request.error);
        };
    });
    return opening;
}

async function run<T>(
    store: 'projects' | 'audio',
    mode: IDBTransactionMode,
    work: (store: IDBObjectStore) => IDBRequest<T>
): Promise<T> {
    const db = await open();
    return new Promise((resolve, reject) => {
        const transaction = db.transaction(store, mode);
        const request = work(transaction.objectStore(store));
        transaction.oncomplete = () => resolve(request.result);
        transaction.onerror = () => reject(transaction.error);
        transaction.onabort = () => reject(transaction.error);
    });
}

export async function listProjects(): Promise<Project[]> {
    const all = await run<unknown[]>('projects', 'readonly', (s) => s.getAll());
    return all
        .map(readProject)
        .filter((p): p is Project => p !== null)
        .sort((a, b) => b.changed - a.changed);
}

export const loadProject = async (id: string) =>
    readProject(await run<unknown>('projects', 'readonly', (s) => s.get(id)));

export const saveProject = (project: Project) =>
    run('projects', 'readwrite', (s) => s.put(project, project.id));

export async function deleteProject(project: Project): Promise<void> {
    await run('projects', 'readwrite', (s) => s.delete(project.id));
    // Lydene har prosjektet først i navnet, så alle kan slettes samlet.
    await dropSounds(project.id);
}

/* --- Lyd ---------------------------------------------------------------------- */

const PEAKS_PER_SECOND = 100;

export interface BankSound {
    buffer: AudioBuffer;
    /** Høyeste utslag i hvert hundredels sekund, til bølgeformen. */
    peaks: Float32Array;
}

const bank = new Map<string, BankSound>();

function makePeaks(buffer: AudioBuffer): Float32Array {
    const data = buffer.getChannelData(0);
    const size = Math.floor(buffer.sampleRate / PEAKS_PER_SECOND);
    const peaks = new Float32Array(Math.ceil(data.length / size));
    for (let i = 0; i < data.length; i++) {
        const v = Math.abs(data[i]);
        const at = Math.floor(i / size);
        if (v > peaks[at]) peaks[at] = v;
    }
    return peaks;
}

export const getSound = (id: string) => bank.get(id);
export const PEAK_RATE = PEAKS_PER_SECOND;

function toStored(buffer: AudioBuffer): StoredAudio {
    const channels = Array.from({ length: Math.min(2, buffer.numberOfChannels) }, (_, c) => {
        const data = buffer.getChannelData(c);
        const out = new Int16Array(data.length);
        for (let i = 0; i < data.length; i++) {
            out[i] = Math.max(-1, Math.min(1, data[i])) * 32767;
        }
        return out;
    });
    return { rate: buffer.sampleRate, channels };
}

function fromStored({ rate, channels }: StoredAudio): AudioBuffer {
    const buffer = new AudioBuffer({
        length: Math.max(1, channels[0].length),
        numberOfChannels: channels.length,
        sampleRate: rate,
    });
    channels.forEach((data, c) => {
        const out = buffer.getChannelData(c);
        for (let i = 0; i < data.length; i++) out[i] = data[i] / 32767;
    });
    return buffer;
}

/** Legger lyden i minnet og lagrer den. `saved` er false når maskinen er full. */
export async function addSound(
    projectId: string,
    buffer: AudioBuffer
): Promise<{ id: string; saved: boolean }> {
    const id = `${projectId}/${newId()}`;
    bank.set(id, { buffer, peaks: makePeaks(buffer) });
    try {
        await run('audio', 'readwrite', (s) => s.put(toStored(buffer), id));
        return { id, saved: true };
    } catch {
        return { id, saved: false };
    }
}

const soundIds = (project: Project) => [
    ...new Set(
        project.tracks.flatMap((track) => [
            ...allClips(track).flatMap(({ audio }) => (audio ? [audio.id] : [])),
            ...(track.sample ? [track.sample.id] : []),
            ...Object.values(track.pads ?? {}).flatMap(({ sample }) => (sample ? [sample.id] : [])),
        ])
    ),
];

export const loadSounds = (project: Project) => loadIds(soundIds(project));

/** Legger en kopi av lyden et annet sted, så den ikke blir borte sammen med originalen. */
export async function copySound(id: string, home: string): Promise<string | null> {
    await loadIds([id]);
    const sound = bank.get(id);
    return sound ? (await addSound(home, sound.buffer)).id : null;
}

/** Sletter alle lydene som hører til et prosjekt eller et eget trommesett. */
export const dropSounds = (home: string) =>
    run('audio', 'readwrite', (s) => s.delete(IDBKeyRange.bound(`${home}/`, `${home}/\uffff`)));

export async function loadIds(ids: string[]): Promise<void> {
    await Promise.all(
        ids
            .filter((id) => !bank.has(id))
            .map(async (id) => {
                const stored = await run<StoredAudio | undefined>('audio', 'readonly', (s) =>
                    s.get(id)
                );
                if (!stored?.channels?.length) return;
                const buffer = fromStored(stored);
                bank.set(id, { buffer, peaks: makePeaks(buffer) });
            })
    );
}

/** Rydder minnet, og sletter opptak som ikke lenger brukes i prosjektet. */
export async function releaseSounds(project: Project): Promise<void> {
    const used = new Set(soundIds(project));
    bank.clear();
    const range = IDBKeyRange.bound(`${project.id}/`, `${project.id}/\uffff`);
    const keys = await run<IDBValidKey[]>('audio', 'readonly', (s) => s.getAllKeys(range));
    await Promise.all(
        keys
            .filter((key) => !used.has(String(key)))
            .map((key) => run('audio', 'readwrite', (s) => s.delete(key)))
    );
}

/* --- Prosjektfil ---------------------------------------------------------------- */

const FILE_TYPE = 'eiriksbok-studio';
const MAX_FILE = 400_000_000;

const toBase64 = (data: Int16Array) =>
    new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result).split(',')[1] ?? '');
        reader.onerror = () => reject(reader.error);
        reader.readAsDataURL(new Blob([data as Int16Array<ArrayBuffer>]));
    });

function fromBase64(code: string): Int16Array {
    const text = atob(code);
    const bytes = new Uint8Array(text.length - (text.length % 2));
    for (let i = 0; i < bytes.length; i++) bytes[i] = text.charCodeAt(i);
    return new Int16Array(bytes.buffer);
}

/** Hele prosjektet med opptak i én fil, så det kan flyttes til en annen maskin. */
export async function projectFile(project: Project): Promise<Blob> {
    const sounds: Record<string, { rate: number; channels: string[] }> = {};
    for (const id of soundIds(project)) {
        const sound = bank.get(id);
        if (!sound) continue;
        const { rate, channels } = toStored(sound.buffer);
        sounds[id] = { rate, channels: await Promise.all(channels.map(toBase64)) };
    }
    const json = JSON.stringify({ type: FILE_TYPE, project, sounds });
    const stream = new Blob([json]).stream().pipeThrough(new CompressionStream('gzip'));
    return new Response(stream).blob();
}

/** Åpner en prosjektfil som et nytt prosjekt. Gir null når fila ikke er herfra. */
export async function openProjectFile(file: File): Promise<Project | null> {
    if (file.size > MAX_FILE) return null;
    try {
        const stream = file.stream().pipeThrough(new DecompressionStream('gzip'));
        const data = (await new Response(stream).json()) as {
            type?: unknown;
            project?: unknown;
            sounds?: Record<string, { rate: number; channels: string[] }>;
        };
        const read = data.type === FILE_TYPE ? readProject(data.project) : null;
        if (!read) return null;
        const project = { ...read, id: newId(), changed: Date.now() };
        const names = new Map<string, string>();
        for (const [old, { rate, channels }] of Object.entries(data.sounds ?? {})) {
            const buffer = fromStored({ rate, channels: channels.map(fromBase64) });
            names.set(old, (await addSound(project.id, buffer)).id);
        }
        const rename = (id: string) => names.get(id) ?? id;
        const moveClip = (clip: Clip): Clip =>
            clip.audio ? { ...clip, audio: { ...clip.audio, id: rename(clip.audio.id) } } : clip;
        const moved: Project = {
            ...project,
            tracks: project.tracks.map((track) => ({
                ...track,
                clips: track.clips.map(moveClip),
                slots: track.slots.map((slot) => slot && moveClip(slot)),
                ...(track.sample && {
                    sample: { ...track.sample, id: rename(track.sample.id) },
                }),
                ...(track.pads && {
                    pads: Object.fromEntries(
                        Object.entries(track.pads).map(([drum, pad]) => [
                            drum,
                            pad.sample
                                ? { ...pad, sample: { ...pad.sample, id: rename(pad.sample.id) } }
                                : pad,
                        ])
                    ),
                }),
            })),
        };
        await saveProject(moved);
        return moved;
    } catch {
        return null;
    }
}
