import * as Tone from 'tone';
import type { Note } from '../components/EarTrainer/logic/sounds';
import { ensureAudioReady } from './rhythmTransport';

const SECONDS = 2.6;
const buffers = new Map<number, AudioBuffer>();

/** En strengelyd laget med Karplus-Strong: litt støy som går i ring og blir mykere for hver runde. */
export function pluckBuffer(midi: number): AudioBuffer {
    const ready = buffers.get(midi);
    if (ready) return ready;
    const context = Tone.getContext();
    const rate = context.sampleRate;
    const buffer = context.createBuffer(1, Math.floor(rate * SECONDS), rate);
    const out = buffer.getChannelData(0);
    const period = rate / Tone.Frequency(midi, 'midi').toFrequency();
    // Filteret i ringen forsinker en halv prøve. Resten av perioden tas med brøk, ellers blir det surt.
    const whole = Math.floor(period - 0.5);
    const part = period - 0.5 - whole;

    let soft = 0;
    for (let i = 0; i <= whole; i++) {
        soft += 0.45 * (Math.random() * 2 - 1 - soft);
        out[i] = soft;
    }
    const at = (i: number) => (i < 0 ? 0 : out[i]);
    const delayed = (i: number) => (1 - part) * at(i - whole) + part * at(i - whole - 1);
    for (let i = whole + 1; i < out.length; i++) {
        out[i] = 0.996 * 0.5 * (delayed(i) + delayed(i - 1));
    }
    const fade = Math.floor(rate * 0.3);
    for (let i = 0; i < fade; i++) out[out.length - 1 - i] *= i / fade;
    const top = out.reduce((max, v) => Math.max(max, Math.abs(v)), 0);
    for (let i = 0; i < out.length; i++) out[i] /= top;

    buffers.set(midi, buffer);
    return buffer;
}

let sources: Tone.ToneBufferSource[] = [];
let timers: number[] = [];
let playId = 0;

export function stopPlucks(): void {
    playId += 1;
    timers.forEach((timer) => window.clearTimeout(timer));
    timers = [];
    sources.forEach((source) => source.stop());
    sources = [];
}

/** Som playNotes for piano, men med strengelyd. */
export async function playPlucks(
    notes: Note[],
    onSounding: (index: number | null) => void,
    onEnd?: () => void
): Promise<void> {
    stopPlucks();
    const id = playId;
    await ensureAudioReady();
    if (id !== playId) return;

    const start = Tone.now() + 0.06;
    const lead = (start - Tone.immediate()) * 1000;
    sources = notes.map(({ midi, at, length, volume = 0.8 }) => {
        const source = new Tone.ToneBufferSource({ url: pluckBuffer(midi), fadeOut: 0.08 });
        source.toDestination();
        source.start(start + at, 0, length, volume * 0.45);
        return source;
    });
    notes.forEach(({ at }, i) =>
        timers.push(window.setTimeout(() => onSounding(i), lead + at * 1000))
    );
    const end = Math.max(...notes.map((note) => note.at + note.length));
    timers.push(
        window.setTimeout(
            () => {
                onSounding(null);
                onEnd?.();
            },
            lead + end * 1000
        )
    );
}
