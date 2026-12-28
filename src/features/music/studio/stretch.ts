import { getSound } from './audioBank';
import type { AudioPart, Project } from './model';
import { allClips } from './model';

/* Strekker opptak til tempoet i låta uten at tonen endres (WSOLA): lyden deles i korte biter som
   legges tettere eller lenger fra hverandre, der de passer best sammen. Regnes ut utenfor siden,
   så ingenting hakker mens det pågår. */

const CODE = `
onmessage = ({ data: { key, channels, speed, reverse, rate } }) => {
    if (reverse) channels.forEach((c) => c.reverse());
    if (Math.abs(speed - 1) < 0.001) return postMessage({ key, channels }, channels.map((c) => c.buffer));
    const size = Math.floor(rate * 0.06) & ~1, hop = size / 2, seek = Math.floor(rate * 0.012);
    const input = channels[0], length = Math.max(1, Math.floor(input.length / speed));
    const out = channels.map(() => new Float32Array(length + size));
    const fade = Float32Array.from({ length: size }, (_, i) => 0.5 - 0.5 * Math.cos((2 * Math.PI * i) / size));
    let last = 0;
    for (let at = 0, n = 0; at < length; at += hop, n++) {
        const wanted = Math.floor(at * speed);
        let best = wanted;
        if (n > 0) {
            // Finn stedet som likner mest på det som ville kommet naturlig etter forrige bit.
            const natural = last + hop;
            let top = -Infinity;
            const score = (from, step) => {
                let sum = 0, power = 1e-9;
                for (let i = 0; i < hop; i += step) {
                    const v = input[from + i] || 0;
                    sum += v * (input[natural + i] || 0);
                    power += v * v;
                }
                return sum / Math.sqrt(power);
            };
            for (let from = Math.max(0, wanted - seek); from <= wanted + seek; from += 8) {
                const s = score(from, 8);
                if (s > top) { top = s; best = from; }
            }
            const near = best;
            top = -Infinity;
            for (let from = Math.max(0, near - 8); from <= near + 8; from++) {
                const s = score(from, 4);
                if (s > top) { top = s; best = from; }
            }
        }
        channels.forEach((c, k) => {
            const o = out[k];
            for (let i = 0; i < size; i++) o[at + i] += (c[best + i] || 0) * (n === 0 && i < hop ? 1 : fade[i]);
        });
        last = best;
    }
    const done = out.map((o) => o.slice(0, length));
    postMessage({ key, channels: done }, done.map((c) => c.buffer));
};`;

const ready = new Map<string, AudioBuffer>();
const waiting = new Map<string, { promise: Promise<void>; done: () => void }>();
const MAX_KEPT = 40;
let worker: Worker | null = null;
let onReady: () => void = () => undefined;

/** Kalles når en strukket lyd er klar, så den kan ta over for reserven. */
export const whenStretched = (call: () => void) => (onReady = call);

function getWorker(): Worker {
    if (worker) return worker;
    const url = URL.createObjectURL(new Blob([CODE], { type: 'text/javascript' }));
    worker = new Worker(url);
    worker.onmessage = ({ data }: MessageEvent<{ key: string; channels: Float32Array[] }>) => {
        const { key, channels } = data;
        const rate = Number(key.split('|')[3]);
        const buffer = new AudioBuffer({
            length: channels[0].length,
            numberOfChannels: channels.length,
            sampleRate: rate,
        });
        channels.forEach((c, i) => buffer.copyToChannel(c as Float32Array<ArrayBuffer>, i));
        if (ready.size >= MAX_KEPT) ready.delete(ready.keys().next().value!);
        ready.set(key, buffer);
        waiting.get(key)?.done();
        waiting.delete(key);
        onReady();
    };
    return worker;
}

export interface Playable {
    buffer: AudioBuffer;
    /** Avspillingsfart. Gjør også tonen lysere eller mørkere. */
    rate: number;
    /** Sekunder i `buffer` for hvert sekund i det ekte opptaket. */
    scale: number;
    /** Er lyden klar slik den skal høres? */
    exact: boolean;
}

/** Lyden slik den skal spilles i dette tempoet. Er den ikke ferdig strukket, kommer en reserve. */
export function playable(audio: AudioPart, bpm: number): Playable | null {
    const sound = getSound(audio.id);
    if (!sound) return null;
    const speed = audio.warp ? bpm / audio.bpm : 1;
    const rate = 2 ** (audio.semi / 12);
    const stretch = speed / rate;
    const plain = Math.abs(stretch - 1) < 0.001;
    if (plain && !audio.reverse) return { buffer: sound.buffer, rate, scale: 1, exact: true };
    const key = [audio.id, stretch.toFixed(4), audio.reverse, sound.buffer.sampleRate].join('|');
    const done = ready.get(key);
    if (done) return { buffer: done, rate, scale: plain ? 1 : 1 / stretch, exact: true };
    if (!waiting.has(key)) {
        let resolve = () => undefined as void;
        const promise = new Promise<void>((r) => (resolve = r));
        waiting.set(key, { promise, done: resolve });
        const channels = Array.from({ length: sound.buffer.numberOfChannels }, (_, c) =>
            sound.buffer.getChannelData(c).slice()
        );
        getWorker().postMessage(
            {
                key,
                channels,
                speed: plain ? 1 : stretch,
                reverse: audio.reverse,
                rate: sound.buffer.sampleRate,
            },
            channels.map((c) => c.buffer)
        );
    }
    return audio.reverse ? null : { buffer: sound.buffer, rate: speed, scale: 1, exact: false };
}

/** Gjør klar alle opptakene i prosjektet. Brukes før lydfila lages. */
export async function stretchAll(project: Project): Promise<void> {
    project.tracks.flatMap(allClips).forEach(({ audio }) => audio && playable(audio, project.bpm));
    await Promise.all([...waiting.values()].map(({ promise }) => promise));
}
