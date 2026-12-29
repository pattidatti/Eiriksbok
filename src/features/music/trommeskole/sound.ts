import { heardTime } from '../audio/heardTime';
import { drumTake, isReady, loadRecording, takeFor } from '../studio/samples';
import { bandNotes, instrumentsIn, type BandId } from './band';
import { groupStarts, type Kind, type Meter } from './groove';
import type { RoundNote } from './judge';
import type { PadId, Struck } from './kit';

/* Lyden i Trommeskolen: ekte opptak av trommer og band, spilt rett på lydklokka. */

let context: AudioContext | null = null;
let master: AudioNode | null = null;

export function getContext(): AudioContext {
    context ??= new AudioContext({ latencyHint: 'interactive' });
    return context;
}

/** Runder av toppene, så mange harde slag på en gang ikke sprekker i høyttaleren. */
function softEdge(ctx: AudioContext): WaveShaperNode {
    const shaper = ctx.createWaveShaper();
    const size = 1024;
    const straight = 0.7;
    shaper.curve = Float32Array.from({ length: size }, (_, i) => {
        const x = (i / (size - 1)) * 2 - 1;
        const over = Math.abs(x) - straight;
        if (over <= 0) return x;
        return Math.sign(x) * (straight + (1 - straight) * 0.85 * Math.tanh(over / (1 - straight)));
    });
    return shaper;
}

function getMaster(): AudioNode {
    if (master) return master;
    const ctx = getContext();
    const limiter = ctx.createDynamicsCompressor();
    limiter.threshold.value = -8;
    limiter.ratio.value = 8;
    limiter.attack.value = 0.003;
    limiter.release.value = 0.15;
    const gain = ctx.createGain();
    gain.gain.value = 0.62;
    gain.connect(limiter).connect(softEdge(ctx)).connect(ctx.destination);
    master = gain;
    return gain;
}

/** Må kalles fra et klikk eller tastetrykk. */
export async function wake(): Promise<void> {
    const ctx = getContext();
    if (ctx.state !== 'running') await ctx.resume();
}

/** Henter trommene, og bandet hvis det skal være med. Svaret er nei hvis nettet svikter. */
export async function prepare(band?: BandId): Promise<boolean> {
    const files = ['trommer', ...(band ? instrumentsIn(band) : [])];
    await Promise.all(files.map(loadRecording));
    return files.every(isReady);
}

/** Tidspunktet eleven hører nå, eller hørte ved `atMs`. */
export const heardNow = (atMs?: number) => heardTime(getContext(), atMs);

/** Gjør et tidspunkt på lydklokka om til nettleserens klokke, for mikrofonen. */
export const toPerformanceMs = (time: number) =>
    performance.now() + (time - getContext().currentTime) * 1000;

/* --- Trommene --------------------------------------------------------------------------- */

interface Voice {
    /** Nummeret trommen har i opptaket. */
    drum: number;
    gain: number;
    rate?: number;
    pan?: number;
}

const VOICES: Record<PadId | 'open' | 'rim', Voice> = {
    kick: { drum: 0, gain: 1.35 },
    snare: { drum: 1, gain: 0.85 },
    rim: { drum: 3, gain: 1.2 },
    hat: { drum: 4, gain: 1.6, pan: -0.25 },
    open: { drum: 5, gain: 0.9, pan: -0.25 },
    tom1: { drum: 6, gain: 0.95, pan: -0.12 },
    tom2: { drum: 6, gain: 1, rate: 0.79, pan: 0.12 },
    floor: { drum: 8, gain: 1.1, pan: 0.3 },
    crash: { drum: 7, gain: 1.1, pan: -0.34 },
    ride: { drum: 9, gain: 2.4, pan: 0.36 },
};

let turn = 0;
/** Åpen hi-hat som fortsatt klinger. Neste slag på hi-haten lukker den. */
let ringing: GainNode | null = null;

export function strike(
    { pad, open, rim }: Struck,
    loud: number,
    time = 0,
    out: AudioNode = getMaster()
): void {
    const ctx = getContext();
    const when = Math.max(time, ctx.currentTime);
    const voice = VOICES[open ? 'open' : rim ? 'rim' : pad];
    const take = drumTake(voice.drum, loud, turn++);
    if (!take) return;
    if (pad === 'hat') ringing?.gain.setTargetAtTime(0, when, 0.02);
    const source = ctx.createBufferSource();
    source.buffer = take.buffer;
    source.playbackRate.value = voice.rate ?? 1;
    const gain = ctx.createGain();
    gain.gain.value = voice.gain * loud;
    const side = ctx.createStereoPanner();
    side.pan.value = voice.pan ?? 0;
    source.connect(gain).connect(side).connect(out);
    source.start(when, take.from, take.len);
    if (open) ringing = gain;
}

const LOUD: Record<Kind, number> = {
    normal: 0.75,
    accent: 1,
    ghost: 0.2,
    open: 0.75,
    rim: 0.8,
    flam: 0.9,
    pedal: 0.5,
};

export function strikeNote(
    { pad, kind }: Pick<RoundNote, 'pad' | 'kind'>,
    time?: number,
    out?: AudioNode
): void {
    if (kind === 'flam' && time) strike({ pad }, 0.3, time - 0.03, out);
    strike({ pad, open: kind === 'open', rim: kind === 'rim' }, LOUD[kind], time, out);
}

/* --- Bandet og metronomen ----------------------------------------------------------------- */

const TONES: Record<string, { gain: number; release: number }> = {
    bass: { gain: 1.56, release: 0.05 },
    kontrabass: { gain: 1.3, release: 0.07 },
    palm: { gain: 2.2, release: 0.04 },
    elgitar: { gain: 1.07, release: 0.05 },
    gitar: { gain: 1.17, release: 0.09 },
    nylon: { gain: 0.95, release: 0.1 },
    elpiano: { gain: 0.9, release: 0.08 },
};

function tone(
    id: string,
    pitch: number,
    length: number,
    loud: number,
    when: number,
    out: AudioNode
): void {
    const take = takeFor(id, pitch, turn++);
    if (!take) return;
    const ctx = getContext();
    const { gain: level, release } = TONES[id];
    const source = ctx.createBufferSource();
    source.buffer = take.buffer;
    source.playbackRate.value = 2 ** ((pitch - take.pitch) / 12);
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(level * loud, when);
    gain.gain.setTargetAtTime(0, when + length, release);
    source.connect(gain).connect(out);
    source.start(when, take.from, Math.min(take.len, length + release * 6));
}

export function click(heavy: boolean, when: number, out: AudioNode = getMaster(), loud = 1): void {
    const ctx = getContext();
    const wave = ctx.createOscillator();
    wave.type = 'square';
    wave.frequency.value = heavy ? 1900 : 1250;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime((heavy ? 0.16 : 0.1) * loud, when);
    gain.gain.exponentialRampToValueAtTime(0.0005, when + 0.035);
    wave.connect(gain).connect(out);
    wave.start(when);
    wave.stop(when + 0.04);
}

/** Publikum etter en konsert: et par hundre klapp som tynnes ut. */
export function applause(): void {
    const ctx = getContext();
    const seconds = 3.2;
    const buffer = ctx.createBuffer(2, ctx.sampleRate * seconds, ctx.sampleRate);
    for (let side = 0; side < 2; side++) {
        const data = buffer.getChannelData(side);
        for (let clap = 0; clap < 260; clap++) {
            const at = Math.random() ** 1.6 * (seconds - 0.1);
            const loud = (0.25 + Math.random() * 0.75) * (1 - at / seconds);
            const start = Math.floor(at * ctx.sampleRate);
            const fade = ctx.sampleRate * (0.004 + Math.random() * 0.006);
            for (let i = 0; i < fade * 6 && start + i < data.length; i++) {
                data[start + i] += (Math.random() * 2 - 1) * loud * Math.exp(-i / fade);
            }
        }
    }
    const source = ctx.createBufferSource();
    source.buffer = buffer;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 1500;
    filter.Q.value = 0.6;
    const gain = ctx.createGain();
    gain.gain.value = 0.35;
    source.connect(filter).connect(gain).connect(getMaster());
    source.start();
}

/* --- En runde ------------------------------------------------------------------------------ */

const AHEAD_SEC = 0.16;
const TICK_MS = 25;
const FIRST_SEC = 0.25;

export interface Bus {
    out: GainNode;
    /** Stopper alt som er bestilt, uten smell i høyttaleren. */
    close: () => void;
}

export function openBus(): Bus {
    const ctx = getContext();
    const out = ctx.createGain();
    out.connect(getMaster());
    return {
        out,
        close: () => {
            out.gain.setTargetAtTime(0, ctx.currentTime, 0.015);
            window.setTimeout(() => out.disconnect(), 200);
        },
    };
}

/** Kaller `book` litt før hver hendelse skal høres. */
export function lookAhead(book: (until: number) => void): () => void {
    const look = () => book(getContext().currentTime + AHEAD_SEC);
    look();
    const timer = window.setInterval(look, TICK_MS);
    return () => window.clearInterval(timer);
}

export interface RoundSettings {
    click: boolean;
    band: boolean;
}

export interface RoundOptions {
    time: Meter;
    bpm: number;
    bars: number;
    notes: RoundNote[];
    band: BandId;
    /** Leses mens runden går, så knappene virker med en gang. */
    getSettings: () => RoundSettings;
    /** Maskinen spiller alle trommene. */
    demo?: boolean;
    /** Bandet avslutter låta i siste takt. */
    ending?: boolean;
}

export interface Round {
    /** Første slag i rytmen, på lydklokka. */
    startTime: number;
    secPerBeat: number;
    /** Lengden på nedtellingen, i slag. */
    countIn: number;
    /** Lengden på runden, i slag. */
    beats: number;
    stop: () => void;
}

interface Booking {
    at: number;
    play: (when: number, settings: RoundSettings) => void;
}

/** Teller inn én takt og spiller runden. `wake` og `prepare` må være ferdige. */
export function startRound(options: RoundOptions): Round {
    const { time, bpm, bars, notes, band, getSettings, demo, ending } = options;
    const bus = openBus();
    const secPerBeat = 60 / bpm;
    const countIn = time.beats;
    const beats = bars * time.beats;
    const heavy = groupStarts(time);
    const firstOnly = time.unit === 4;
    const isHeavy = (beat: number) =>
        firstOnly ? beat % time.beats === 0 : heavy.includes(beat % time.beats);

    const bookings: Booking[] = [];
    for (let beat = -countIn; beat < 0; beat++) {
        const loud = isHeavy(beat + countIn) ? 0.9 : 0.65;
        bookings.push({
            at: beat,
            play: (when) => strike({ pad: 'snare', rim: true }, loud, when, bus.out),
        });
    }
    for (let beat = 0; beat < beats; beat++) {
        bookings.push({
            at: beat,
            play: (when, settings) => settings.click && click(isHeavy(beat), when, bus.out),
        });
    }
    bandNotes(band, bars, ending).forEach(({ at, instrument, pitch, length, loud }) =>
        bookings.push({
            at,
            play: (when, settings) =>
                settings.band && tone(instrument, pitch, length * secPerBeat, loud, when, bus.out),
        })
    );
    notes
        .filter(({ auto }) => demo || auto)
        .forEach((note) =>
            bookings.push({ at: note.at, play: (when) => strikeNote(note, when, bus.out) })
        );
    bookings.sort((a, b) => a.at - b.at);

    const startTime = getContext().currentTime + FIRST_SEC + countIn * secPerBeat;
    let next = 0;
    const stopLooking = lookAhead((until) => {
        while (next < bookings.length) {
            const { at, play } = bookings[next];
            const when = startTime + at * secPerBeat;
            if (when > until) return;
            // Har maskinen hakket, hopper vi over i stedet for å spille alt på en gang.
            const now = getContext().currentTime;
            if (when > now - 0.08) play(Math.max(when, now), getSettings());
            next += 1;
        }
    });

    return {
        startTime,
        secPerBeat,
        countIn,
        beats,
        stop: () => {
            stopLooking();
            bus.close();
        },
    };
}
