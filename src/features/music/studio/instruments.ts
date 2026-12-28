import type { Tone } from './model';

/** Stopper tonen på et tidspunkt på lydklokka. */
export type Release = (time: number) => void;

interface Wave {
    type: OscillatorType;
    /** Avstand fra tonen i halvtoner. */
    semi?: number;
    /** Litt surt med vilje, i hundredels halvtoner. Gjør lyden fyldigere. */
    cents?: number;
    gain: number;
}

interface Envelope {
    attack: number;
    decay: number;
    sustain: number;
    release: number;
    gain: number;
}

type Recipe = Envelope &
    (
        | { kind: 'piano' }
        | { kind: 'pluck' }
        | { kind: 'fm'; ratio: number; depth: number; fade: number }
        | {
              kind: 'waves';
              waves: Wave[];
              cutoff: number;
              /** Hvor mye filteret åpner seg i starten av tonen. */
              sweep: number;
              q?: number;
              vibrato?: number;
          }
    );

export interface Instrument {
    id: string;
    name: string;
    /** Oktaven tastaturet starter i. */
    octave: number;
    recipe: Recipe;
}

const env = (a: number, d: number, s: number, r: number, gain: number): Envelope => ({
    attack: a,
    decay: d,
    sustain: s,
    release: r,
    gain,
});

export const INSTRUMENTS: Instrument[] = [
    {
        id: 'piano',
        name: 'Piano',
        octave: 4,
        recipe: { kind: 'piano', ...env(0.002, 9, 1, 0.12, 2.2) },
    },
    {
        id: 'elpiano',
        name: 'El-piano',
        octave: 4,
        recipe: { kind: 'fm', ratio: 1, depth: 1.6, fade: 0.5, ...env(0.003, 1.2, 0, 0.12, 0.34) },
    },
    {
        id: 'orgel',
        name: 'Orgel',
        octave: 4,
        recipe: {
            kind: 'waves',
            waves: [
                { type: 'sine', gain: 0.5 },
                { type: 'sine', semi: 12, gain: 0.35 },
                { type: 'sine', semi: 19, gain: 0.2 },
                { type: 'sine', semi: -12, gain: 0.3 },
            ],
            cutoff: 5000,
            sweep: 0,
            ...env(0.008, 0.1, 1, 0.03, 0.28),
        },
    },
    {
        id: 'klokkespill',
        name: 'Klokkespill',
        octave: 5,
        recipe: { kind: 'fm', ratio: 3.5, depth: 1.4, fade: 0.25, ...env(0.002, 0.9, 0, 0.5, 0.3) },
    },
    {
        id: 'gitar',
        name: 'Gitar',
        octave: 3,
        recipe: { kind: 'pluck', ...env(0.002, 9, 1, 0.08, 0.55) },
    },
    {
        id: 'bass',
        name: 'Bassgitar',
        octave: 2,
        recipe: {
            kind: 'waves',
            waves: [
                { type: 'triangle', gain: 0.8 },
                { type: 'sawtooth', gain: 0.18 },
            ],
            cutoff: 700,
            sweep: 1.5,
            ...env(0.004, 0.5, 0.45, 0.04, 0.62),
        },
    },
    {
        id: 'synthbass',
        name: 'Synthbass',
        octave: 2,
        recipe: {
            kind: 'waves',
            waves: [
                { type: 'sawtooth', cents: -6, gain: 0.45 },
                { type: 'square', cents: 6, gain: 0.35 },
                { type: 'sine', semi: -12, gain: 0.4 },
            ],
            cutoff: 480,
            sweep: 4,
            q: 5,
            ...env(0.004, 0.25, 0.6, 0.04, 0.42),
        },
    },
    {
        id: 'dypbass',
        name: 'Dyp 808-bass',
        octave: 2,
        recipe: {
            kind: 'waves',
            waves: [
                { type: 'sine', gain: 0.9 },
                { type: 'triangle', gain: 0.18 },
            ],
            cutoff: 900,
            sweep: 1,
            ...env(0.004, 1.2, 0.35, 0.09, 0.75),
        },
    },
    {
        id: 'lead',
        name: 'Synth-solo',
        octave: 4,
        recipe: {
            kind: 'waves',
            waves: [
                { type: 'sawtooth', cents: -7, gain: 0.4 },
                { type: 'square', cents: 7, gain: 0.3 },
            ],
            cutoff: 2400,
            sweep: 1.4,
            q: 2,
            vibrato: 9,
            ...env(0.01, 0.3, 0.7, 0.06, 0.32),
        },
    },
    {
        id: 'teppe',
        name: 'Synth-teppe',
        octave: 4,
        recipe: {
            kind: 'waves',
            waves: [
                { type: 'sawtooth', cents: -12, gain: 0.33 },
                { type: 'sawtooth', cents: 11, gain: 0.33 },
                { type: 'triangle', semi: -12, gain: 0.3 },
            ],
            cutoff: 1100,
            sweep: 0.6,
            ...env(0.35, 1, 0.85, 0.4, 0.24),
        },
    },
    {
        id: 'strykere',
        name: 'Strykere',
        octave: 4,
        recipe: {
            kind: 'waves',
            waves: [
                { type: 'sawtooth', cents: -8, gain: 0.35 },
                { type: 'sawtooth', cents: 7, gain: 0.35 },
            ],
            cutoff: 2300,
            sweep: 0.2,
            vibrato: 7,
            ...env(0.14, 0.6, 0.85, 0.18, 0.26),
        },
    },
    {
        id: 'floyte',
        name: 'Fløyte',
        octave: 5,
        recipe: {
            kind: 'waves',
            waves: [
                { type: 'sine', gain: 0.7 },
                { type: 'triangle', gain: 0.25 },
                { type: 'sine', semi: 12, gain: 0.1 },
            ],
            cutoff: 4000,
            sweep: 0,
            vibrato: 10,
            ...env(0.05, 0.2, 0.85, 0.07, 0.4),
        },
    },
];

export const findInstrument = (id: string) =>
    INSTRUMENTS.find((instrument) => instrument.id === id) ?? INSTRUMENTS[0];

const toFrequency = (pitch: number) => 440 * 2 ** ((pitch - 69) / 12);

/* --- Lyder som lages eller lastes én gang ------------------------------------------ */

/** Fast «tilfeldig» støy, så lydfila blir helt lik det eleven hørte. */
function seeded(seed: number) {
    let state = seed;
    return () => {
        state = (state * 1664525 + 1013904223) >>> 0;
        return state / 2147483648 - 1;
    };
}

const RATE = 44100;
let noise: AudioBuffer | null = null;

function getNoise(): AudioBuffer {
    if (noise) return noise;
    noise = new AudioBuffer({ length: RATE * 2, sampleRate: RATE });
    const data = noise.getChannelData(0);
    const random = seeded(7);
    for (let i = 0; i < data.length; i++) data[i] = random();
    return noise;
}

const plucks = new Map<number, AudioBuffer>();

/** Strengelyd (Karplus-Strong): støy som går i ring og blir mykere for hver runde. */
function getPluck(pitch: number): AudioBuffer {
    const ready = plucks.get(pitch);
    if (ready) return ready;
    const buffer = new AudioBuffer({ length: Math.floor(RATE * 2.8), sampleRate: RATE });
    const out = buffer.getChannelData(0);
    const period = RATE / toFrequency(pitch) - 0.5;
    const whole = Math.floor(period);
    const part = period - whole;
    const random = seeded(pitch + 1);
    let soft = 0;
    let top = 0;
    for (let i = 0; i < out.length; i++) {
        if (i <= whole + 1) {
            soft += 0.5 * (random() - soft);
            out[i] = soft;
        } else {
            const a = (1 - part) * out[i - whole] + part * out[i - whole - 1];
            const b = (1 - part) * out[i - whole - 1] + part * (out[i - whole - 2] ?? 0);
            out[i] = 0.498 * (a + b);
        }
        top = Math.max(top, Math.abs(out[i]));
    }
    const fade = Math.floor(RATE * 0.3);
    for (let i = 0; i < out.length; i++) {
        out[i] *= Math.min(1, (out.length - i) / fade) / top;
    }
    plucks.set(pitch, buffer);
    return buffer;
}

/** Pianolyd: Salamander Grand Piano av Alexander Holm (CC BY 3.0). */
const PIANO_FILES: [number, string][] = [
    [45, 'A2'],
    [51, 'Ds3'],
    [57, 'A3'],
    [63, 'Ds4'],
    [69, 'A4'],
];
const pianoKeys: { pitch: number; buffer: AudioBuffer }[] = [];
let pianoLoading: Promise<void> | null = null;

export function loadPiano(): Promise<void> {
    pianoLoading ??= Promise.all(
        PIANO_FILES.map(async ([pitch, file]) => {
            const response = await fetch(`/audio/piano/${file}.mp3`);
            const decoder = new OfflineAudioContext(1, 1, RATE);
            const buffer = await decoder.decodeAudioData(await response.arrayBuffer());
            pianoKeys.push({ pitch, buffer });
        })
    ).then(
        () => undefined,
        () => {
            // Prøv igjen neste gang. Til da spiller strengelyden i stedet.
            pianoLoading = null;
        }
    );
    return pianoLoading;
}

/* --- Toner ------------------------------------------------------------------------- */

export function playTone(
    out: AudioNode,
    soundId: string,
    tone: Tone,
    pitch: number,
    vel: number,
    when: number
): Release {
    const ctx = out.context;
    const { recipe } = findInstrument(soundId);
    const bright = 2 ** ((tone.bright - 0.5) * 5);
    const attack =
        recipe.attack * 2 ** ((tone.attack - 0.5) * 8) +
        (tone.attack > 0.5 ? tone.attack - 0.5 : 0) * 0.3;
    const release = recipe.release * 2 ** ((tone.release - 0.5) * 7);
    const frequency = toFrequency(pitch);

    const amp = ctx.createGain();
    amp.connect(out);
    amp.gain.setValueAtTime(0, when);
    amp.gain.setTargetAtTime(recipe.gain * (0.15 + 0.85 * vel), when, attack / 3);
    if (recipe.sustain < 1) {
        amp.gain.setTargetAtTime(
            recipe.gain * (0.15 + 0.85 * vel) * recipe.sustain,
            when + attack,
            recipe.decay / 2
        );
    }

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.connect(amp);
    // Regnes ut for hver 128. prøve i stedet for hver eneste. Høres ikke, men sparer mye kraft.
    filter.frequency.automationRate = 'k-rate';
    const sources: AudioScheduledSourceNode[] = [];

    if (recipe.kind === 'piano' || recipe.kind === 'pluck') {
        filter.frequency.value = Math.min(18000, 6500 * bright * (0.5 + vel * 0.6));
        const source = ctx.createBufferSource();
        if (recipe.kind === 'piano' && pianoKeys.length > 0) {
            const near = pianoKeys.reduce((best, key) =>
                Math.abs(key.pitch - pitch) < Math.abs(best.pitch - pitch) ? key : best
            );
            source.buffer = near.buffer;
            source.playbackRate.value = 2 ** ((pitch - near.pitch) / 12);
        } else {
            source.buffer = getPluck(pitch);
        }
        source.connect(filter);
        sources.push(source);
    } else if (recipe.kind === 'fm') {
        filter.frequency.value = Math.min(18000, 7000 * bright);
        const carrier = ctx.createOscillator();
        const modulator = ctx.createOscillator();
        const depth = ctx.createGain();
        carrier.frequency.value = frequency;
        modulator.frequency.value = frequency * recipe.ratio;
        depth.gain.setValueAtTime(frequency * recipe.depth * (0.3 + vel) * Math.sqrt(bright), when);
        depth.gain.setTargetAtTime(frequency * 0.12, when, recipe.fade / 2);
        modulator.connect(depth).connect(carrier.frequency);
        carrier.connect(filter);
        sources.push(carrier, modulator);
    } else {
        const cutoff = Math.min(16000, recipe.cutoff * bright * (frequency / 262) ** 0.35);
        filter.Q.value = recipe.q ?? 0.7;
        filter.frequency.setValueAtTime(Math.min(18000, cutoff * (1 + recipe.sweep * vel)), when);
        filter.frequency.setTargetAtTime(cutoff, when + attack, 0.12);
        let wobble: GainNode | null = null;
        if (recipe.vibrato) {
            const lfo = ctx.createOscillator();
            lfo.frequency.value = 5.2;
            wobble = ctx.createGain();
            wobble.gain.setValueAtTime(0, when);
            wobble.gain.setTargetAtTime(recipe.vibrato, when + 0.25, 0.2);
            lfo.connect(wobble);
            sources.push(lfo);
        }
        recipe.waves.forEach(({ type, semi = 0, cents = 0, gain }) => {
            const osc = ctx.createOscillator();
            osc.type = type;
            osc.frequency.value = frequency * 2 ** (semi / 12);
            osc.detune.value = cents;
            osc.detune.automationRate = 'k-rate';
            wobble?.connect(osc.detune);
            const level = ctx.createGain();
            level.gain.value = gain;
            osc.connect(level).connect(filter);
            sources.push(osc);
        });
    }
    sources.forEach((source) => source.start(when));
    sources[0].onended = () => amp.disconnect();

    return (time) => {
        const at = Math.max(time, when + 0.01);
        amp.gain.cancelScheduledValues(at);
        amp.gain.setTargetAtTime(0, at, release);
        sources.forEach((source) => source.stop(at + release * 7 + 0.02));
    };
}

/* --- Trommer ------------------------------------------------------------------------- */

export const DRUMS = [
    { name: 'Basstromme' },
    { name: 'Skarptromme' },
    { name: 'Klapp' },
    { name: 'Kantslag' },
    { name: 'Hi-hat' },
    { name: 'Åpen hi-hat' },
    { name: 'Tom-tom' },
    { name: 'Crash' },
];

interface Kit {
    id: string;
    name: string;
    kick: { from: number; to: number; drop: number; decay: number; click: number };
    snare: { body: number; bodyGain: number; wires: number; decay: number };
    hat: { cutoff: number; decay: number; open: number; gain: number };
    tom: { from: number; to: number; decay: number };
}

export const KITS: Kit[] = [
    {
        id: 'band',
        name: 'Bandtrommer',
        kick: { from: 160, to: 52, drop: 0.03, decay: 0.11, click: 0.35 },
        snare: { body: 190, bodyGain: 0.5, wires: 1500, decay: 0.075 },
        hat: { cutoff: 7500, decay: 0.022, open: 0.13, gain: 0.32 },
        tom: { from: 190, to: 105, decay: 0.13 },
    },
    {
        id: 'hiphop',
        name: 'Hiphop 808',
        kick: { from: 130, to: 44, drop: 0.045, decay: 0.3, click: 0.15 },
        snare: { body: 170, bodyGain: 0.4, wires: 2200, decay: 0.06 },
        hat: { cutoff: 9000, decay: 0.014, open: 0.11, gain: 0.28 },
        tom: { from: 130, to: 78, decay: 0.2 },
    },
    {
        id: 'klubb',
        name: 'Klubb',
        kick: { from: 260, to: 50, drop: 0.022, decay: 0.14, click: 0.6 },
        snare: { body: 220, bodyGain: 0.3, wires: 1200, decay: 0.1 },
        hat: { cutoff: 8200, decay: 0.026, open: 0.16, gain: 0.34 },
        tom: { from: 240, to: 120, decay: 0.1 },
    },
];

export const findKit = (id: string) => KITS.find((kit) => kit.id === id) ?? KITS[0];

export function playDrum(out: AudioNode, kitId: string, drum: number, vel: number, when: number) {
    const ctx = out.context;
    const kit = findKit(kitId);

    const thump = (from: number, to: number, drop: number, decay: number, gain: number) => {
        const osc = ctx.createOscillator();
        const amp = ctx.createGain();
        osc.frequency.setValueAtTime(from, when);
        osc.frequency.setTargetAtTime(to, when, drop);
        amp.gain.setValueAtTime(gain * vel, when);
        amp.gain.setTargetAtTime(0, when + 0.02, decay);
        osc.connect(amp).connect(out);
        osc.start(when);
        osc.stop(when + 0.05 + decay * 7);
        osc.onended = () => amp.disconnect();
    };
    const hiss = (type: BiquadFilterType, freq: number, decay: number, gain: number, late = 0) => {
        const source = ctx.createBufferSource();
        const filter = ctx.createBiquadFilter();
        const amp = ctx.createGain();
        source.buffer = getNoise();
        filter.type = type;
        filter.frequency.value = freq;
        amp.gain.setValueAtTime(gain * vel, when + late);
        amp.gain.setTargetAtTime(0, when + late + 0.004, decay);
        source.connect(filter).connect(amp).connect(out);
        // Starter på ulike steder i støyen, så to slag aldri er helt like.
        source.start(when + late, (Math.round(when * 1000) % 700) / 1000, 0.05 + decay * 7);
        source.onended = () => amp.disconnect();
    };

    const { kick, snare, hat, tom } = kit;
    switch (drum) {
        case 0:
            thump(kick.from, kick.to, kick.drop, kick.decay, 1);
            hiss('lowpass', 3500, 0.004, kick.click);
            break;
        case 1:
            thump(snare.body * 1.6, snare.body, 0.012, 0.05, snare.bodyGain);
            hiss('highpass', snare.wires, snare.decay, 0.5);
            break;
        case 2:
            [0, 0.011, 0.023].forEach((late) => hiss('bandpass', 1500, 0.006, 0.9, late));
            hiss('bandpass', 1500, 0.06, 0.8, 0.03);
            break;
        case 3:
            thump(1750, 1650, 0.01, 0.012, 0.8);
            hiss('bandpass', 2600, 0.008, 1.2);
            break;
        case 4:
            hiss('highpass', hat.cutoff, hat.decay, hat.gain * 2.6);
            break;
        case 5:
            hiss('highpass', hat.cutoff, hat.open, hat.gain * 1.1);
            break;
        case 6:
            thump(tom.from, tom.to, 0.05, tom.decay, 0.7);
            break;
        default:
            hiss('highpass', 5000, 0.45, 0.3);
            hiss('bandpass', 3400, 0.2, 0.2);
    }
}
