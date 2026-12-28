import { SAMPLE_MAP } from './sampleMap';

/* Ekte opptak av instrumenter. Hvert instrument er én lydfil med noen få toner etter hverandre,
   og hentes først når et spor bruker det. Kilder: public/audio/instrumenter/kilder.txt. */

export interface Take {
    buffer: AudioBuffer;
    /** Hvor opptaket ligger i lydfila, i sekunder. */
    from: number;
    len: number;
    /** Tonen som ble spilt inn, som MIDI med desimaler. */
    pitch: number;
    loop?: [number, number];
}

const RATE = 44100;
/** Ferdig åpnet tar hvert instrument 5-25 MB, så en Chromebook kan ikke holde på alle. */
const MAX_FILES = 14;
const files = new Map<string, AudioBuffer>();
const loading = new Map<string, Promise<void>>();

export const isRecorded = (id: string) => id in SAMPLE_MAP;
export const isReady = (id: string) => !isRecorded(id) || files.has(id);

export function loadRecording(id: string): Promise<void> {
    const ready = files.get(id);
    if (ready) {
        // Sist brukt ligger sist, så den ryddes bort til slutt.
        files.delete(id);
        files.set(id, ready);
    }
    if (isReady(id)) return Promise.resolve();
    const old = loading.get(id);
    if (old) return old;
    const job = fetch(`/audio/instrumenter/${id}.mp3`)
        .then((response) => {
            if (!response.ok) throw new Error(String(response.status));
            return response.arrayBuffer();
        })
        .then((data) => new OfflineAudioContext(2, 1, RATE).decodeAudioData(data))
        .then(
            (buffer) => {
                files.set(id, buffer);
                loading.delete(id);
                const [oldest] = files.keys();
                if (files.size > MAX_FILES) files.delete(oldest);
            },
            // Uten nett spiller den kunstige lyden videre. Vi prøver igjen senere.
            () => void window.setTimeout(() => loading.delete(id), 5000)
        );
    loading.set(id, job);
    return job;
}

const pickOne = <T>(items: T[], turn: number) => items[Math.abs(turn) % items.length];

/** Opptaket som ligger nærmest tonen. Finnes det flere av samme tone, brukes de på skift. */
export function takeFor(id: string, pitch: number, turn: number): Take | null {
    const buffer = files.get(id);
    if (!buffer) return null;
    const zones = SAMPLE_MAP[id];
    const near = Math.min(...zones.map(([p]) => Math.abs(p - pitch)));
    const best = zones.filter(([p]) => Math.abs(p - pitch) < near + 0.4);
    const [root, from, len, start, end] = pickOne(best, turn);
    const loop: Take['loop'] = end ? [from + start, from + end] : undefined;
    return { buffer, from, len, pitch: root, loop };
}

/** Et ekte trommeslag, svakt eller hardt. */
export function drumTake(drum: number, vel: number, turn: number): Take | null {
    const buffer = files.get('trommer');
    if (!buffer) return null;
    const all = SAMPLE_MAP.trommer.filter(([d]) => d === drum);
    if (all.length === 0) return null;
    const near = Math.min(...all.map(([, power]) => Math.abs(power - vel)));
    const best = all.filter(([, power]) => Math.abs(power - vel) < near + 0.01);
    const [, , from, len] = pickOne(best, turn);
    return { buffer, from, len, pitch: 0 };
}
