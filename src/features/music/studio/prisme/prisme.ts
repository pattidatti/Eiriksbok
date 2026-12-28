import type { Release } from '../instruments';
import { buildTable } from './tables';
import { INDEX, LFO_POINTS, PARAMS, SOURCE_INDEX, type PrismePatch } from './spec';
import code from './prisme.worklet.ts?worker&url';

/* Broen til lydtråden: henter koden, sender knottene, og bestiller toner fram i tid. */

const loads = new WeakMap<BaseAudioContext, Promise<boolean>>();
const loaded = new WeakSet<BaseAudioContext>();
/** Noden som tar imot bølgetabellene, og hvilke den alt har fått. */
interface Keeper {
    node: AudioWorkletNode;
    has: Set<number>;
}
const keepers = new WeakMap<BaseAudioContext, Keeper>();

function keeperOf(ctx: BaseAudioContext): Keeper {
    const ready = keepers.get(ctx);
    if (ready) return ready;
    const node = new AudioWorkletNode(ctx, 'prisme-tabeller', { numberOfInputs: 0 });
    node.connect(ctx.destination);
    const keeper = { node, has: new Set<number>() };
    keepers.set(ctx, keeper);
    return keeper;
}

/** Sann når synthen kan spille. Nettlesere tillater den bare på sikre adresser (https). */
export const canPrisme = () => window.isSecureContext && 'AudioWorkletNode' in window;
export const isPrismeReady = (ctx: BaseAudioContext) => loaded.has(ctx);

export function loadPrisme(ctx: BaseAudioContext): Promise<boolean> {
    if (!canPrisme()) return Promise.resolve(false);
    const waiting = loads.get(ctx);
    if (waiting) return waiting;
    const load = ctx.audioWorklet.addModule(code).then(
        () => {
            loaded.add(ctx);
            return true;
        },
        () => {
            // Nettet kan ha falt ut. Neste forsøk får en ny sjanse.
            loads.delete(ctx);
            return false;
        }
    );
    loads.set(ctx, load);
    return load;
}

/** Det skjermen trenger for å vise at lyden beveger seg. */
export interface Look {
    on: boolean;
    values: Float32Array;
    lfo: number[];
    env: number[];
}

export interface PrismeNode {
    node: AudioWorkletNode;
    set: (patch: PrismePatch, bpm: number, time: number) => void;
    play: (note: { pitch: number; vel: number; when: number; pulse?: number }) => Release;
    /** Venter til lydtråden har tatt imot alt som er sendt. */
    settled: () => Promise<void>;
    watch: (look: ((look: Look) => void) | null) => void;
    stop: () => void;
}

let ids = 0;

export function buildPrisme(ctx: BaseAudioContext, out: AudioNode): PrismeNode {
    const node = new AudioWorkletNode(ctx, 'prisme', {
        numberOfInputs: 0,
        outputChannelCount: [2],
    });
    node.connect(out);
    const { port } = node;
    let seen: ((look: Look) => void) | null = null;
    const pings = new Map<number, () => void>();
    port.onmessage = ({ data }) => {
        if (data.kind === 'look') seen?.(data as Look);
        else if (data.kind === 'pong') {
            pings.get(data.id)?.();
            pings.delete(data.id);
        }
    };
    const keeper = keeperOf(ctx);
    let before = '';
    let sent: PrismePatch | null = null;
    let sentBpm = 0;

    return {
        node,
        set: (patch, bpm, time) => {
            if (patch === sent && bpm === sentBpm) return;
            sent = patch;
            sentBpm = bpm;
            const mark = JSON.stringify([patch.values, patch.links, patch.shapes, bpm]);
            if (mark === before) return;
            before = mark;
            [patch.values.a_bolge, patch.values.b_bolge].forEach((v) => {
                const id = Math.round(v);
                if (keeper.has.has(id)) return;
                keeper.has.add(id);
                keeper.node.port.postMessage({ id, data: buildTable(id) });
            });
            port.postMessage({
                kind: 'set',
                time,
                bpm,
                values: Float32Array.from(PARAMS, (p) => patch.values[p.id]),
                links: Float32Array.from(
                    patch.links.flatMap((l) => [SOURCE_INDEX[l.from], INDEX[l.to], l.size])
                ),
                shapes: Float32Array.from(
                    patch.shapes.flatMap((points) => points.slice(0, LFO_POINTS))
                ),
            });
        },
        play: ({ pitch, vel, when, pulse = -1 }) => {
            const id = ids++;
            port.postMessage({ kind: 'on', time: when, id, pitch, vel, pulse });
            return (time) =>
                port.postMessage({ kind: 'off', time: Math.max(time, when + 0.005), id });
        },
        settled: async () => {
            const id = ids++;
            const tables = keeper.node.port;
            await Promise.all([
                new Promise<void>((resolve) => {
                    pings.set(id, resolve);
                    port.postMessage({ kind: 'ping', id });
                }),
                new Promise<void>((resolve) => {
                    const heard = ({ data }: MessageEvent<number>) => {
                        if (data !== id) return;
                        tables.removeEventListener('message', heard);
                        resolve();
                    };
                    tables.addEventListener('message', heard);
                    tables.start();
                    tables.postMessage({ id });
                }),
            ]);
        },
        watch: (look) => {
            if (look === seen) return;
            seen = look;
            port.postMessage({ kind: 'watch', on: look !== null });
        },
        stop: () => {
            port.postMessage({ kind: 'end' });
            node.disconnect();
        },
    };
}
