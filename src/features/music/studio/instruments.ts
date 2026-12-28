import { getSound } from './audioBank';
import type { Track } from './model';
import { findInstrument, findKit } from './sounds';

/** Stopper tonen på et tidspunkt på lydklokka. */
export type Release = (time: number) => void;

export type Voice = Pick<Track, 'sound' | 'tone' | 'sample'>;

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

export function getNoise(): AudioBuffer {
    if (noise) return noise;
    noise = new AudioBuffer({ length: RATE * 2, sampleRate: RATE });
    const data = noise.getChannelData(0);
    const random = seeded(7);
    for (let i = 0; i < data.length; i++) data[i] = random();
    return noise;
}

const plucks = new Map<string, AudioBuffer>();

/** Strengelyd (Karplus-Strong): støy som går i ring og blir mykere for hver runde. */
function getPluck(pitch: number, soft: number): AudioBuffer {
    const key = `${pitch}/${soft}`;
    const ready = plucks.get(key);
    if (ready) return ready;
    const buffer = new AudioBuffer({ length: Math.floor(RATE * 2.8), sampleRate: RATE });
    const out = buffer.getChannelData(0);
    const period = RATE / toFrequency(pitch) - 0.5;
    const whole = Math.floor(period);
    const part = period - whole;
    const random = seeded(pitch + 1);
    let smooth = 0;
    let top = 0;
    for (let i = 0; i < out.length; i++) {
        if (i <= whole + 1) {
            smooth += soft * (random() - smooth);
            out[i] = smooth;
        } else {
            const a = (1 - part) * out[i - whole] + part * out[i - whole - 1];
            const b = (1 - part) * out[i - whole - 1] + part * (out[i - whole - 2] ?? 0);
            out[i] = 0.498 * (a + b);
        }
        top = Math.max(top, Math.abs(out[i]));
    }
    const fade = Math.floor(RATE * 0.3);
    for (let i = 0; i < out.length; i++) out[i] *= Math.min(1, (out.length - i) / fade) / top;
    plucks.set(key, buffer);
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
    { sound, tone, sample }: Voice,
    pitch: number,
    vel: number,
    when: number
): Release {
    const ctx = out.context;
    const { recipe } = findInstrument(sound);
    // Bølgesynthen har sin egen stemme, se synthVoice.ts.
    if (recipe.kind === 'wt') return () => undefined;
    const bright = 2 ** ((tone.bright - 0.5) * 5);
    const attack =
        recipe.attack * 2 ** ((tone.attack - 0.5) * 8) + Math.max(0, tone.attack - 0.5) * 0.3;
    const release = recipe.release * 2 ** ((tone.release - 0.5) * 7);
    const frequency = toFrequency(pitch);
    const top = recipe.gain * (0.15 + 0.85 * vel);

    const amp = ctx.createGain();
    amp.connect(out);
    amp.gain.setValueAtTime(0, when);
    amp.gain.setTargetAtTime(top, when, attack / 3);
    if (recipe.sustain < 1) {
        amp.gain.setTargetAtTime(top * recipe.sustain, when + attack, recipe.decay / 2);
    }

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.connect(amp);
    // Regnes ut for hver 128. prøve i stedet for hver eneste. Høres ikke, men sparer mye kraft.
    filter.frequency.automationRate = 'k-rate';
    const sources: AudioScheduledSourceNode[] = [];

    if (recipe.kind === 'piano' || recipe.kind === 'pluck' || recipe.kind === 'sample') {
        const source = ctx.createBufferSource();
        const own = recipe.kind === 'sample' && sample ? getSound(sample.id) : undefined;
        filter.frequency.value = own
            ? Math.min(20000, 20000 * Math.min(1, bright))
            : Math.min(18000, 6500 * bright * (0.5 + vel * 0.6));
        let offset = 0;
        if (own) {
            source.buffer = own.buffer;
            source.playbackRate.value = 2 ** ((pitch - 60) / 12);
            offset = sample!.offset;
        } else if (recipe.kind === 'piano' && pianoKeys.length > 0) {
            const near = pianoKeys.reduce((best, key) =>
                Math.abs(key.pitch - pitch) < Math.abs(best.pitch - pitch) ? key : best
            );
            source.buffer = near.buffer;
            source.playbackRate.value = 2 ** ((pitch - near.pitch) / 12);
        } else {
            source.buffer = getPluck(pitch, recipe.kind === 'pluck' ? recipe.soft : 0.5);
        }
        source.connect(filter);
        source.start(when, offset);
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
        carrier.start(when);
        modulator.start(when);
        sources.push(carrier, modulator);
    } else {
        const cutoff = Math.min(16000, recipe.cutoff * bright * (frequency / 262) ** 0.35);
        filter.Q.value = recipe.q;
        filter.frequency.setValueAtTime(Math.min(18000, cutoff * (1 + recipe.sweep * vel)), when);
        filter.frequency.setTargetAtTime(cutoff, when + Math.min(attack, 0.1), recipe.sweepTime);
        let wobble: GainNode | null = null;
        if (recipe.vibrato) {
            const lfo = ctx.createOscillator();
            lfo.frequency.value = 5.2;
            wobble = ctx.createGain();
            wobble.gain.setValueAtTime(0, when);
            wobble.gain.setTargetAtTime(recipe.vibrato, when + 0.25, 0.2);
            lfo.connect(wobble);
            lfo.start(when);
            sources.push(lfo);
        }
        recipe.waves.forEach(({ type, semi, cents, gain }) => {
            const level = ctx.createGain();
            level.gain.value = gain;
            level.connect(filter);
            if (type === 'noise') {
                const source = ctx.createBufferSource();
                source.buffer = getNoise();
                source.loop = true;
                source.connect(level);
                source.start(when);
                sources.unshift(source);
                return;
            }
            const osc = ctx.createOscillator();
            osc.type = type;
            osc.frequency.value = frequency * 2 ** (semi / 12);
            osc.detune.automationRate = 'k-rate';
            osc.detune.value = cents;
            if (recipe.bend) {
                osc.detune.setValueAtTime(cents + recipe.bend * 100, when);
                // Lange stigninger glir sakte, små «skliss» er over med en gang.
                osc.detune.setTargetAtTime(cents, when, Math.abs(recipe.bend) > 10 ? 0.5 : 0.03);
            }
            wobble?.connect(osc.detune);
            osc.connect(level);
            osc.start(when);
            sources.unshift(osc);
        });
    }
    sources[0].onended = () => amp.disconnect();

    return (time) => {
        const at = Math.max(time, when + 0.01);
        amp.gain.cancelScheduledValues(at);
        amp.gain.setTargetAtTime(0, at, release);
        sources.forEach((source) => source.stop(at + release * 7 + 0.02));
    };
}

/* --- Trommer ------------------------------------------------------------------------- */

const kickCurve = Float32Array.from({ length: 513 }, (_, i) => Math.tanh(4 * (i / 256 - 1)) * 0.95);

export function playDrum(out: AudioNode, kitId: string, drum: number, vel: number, when: number) {
    const ctx = out.context;
    const { kick, snare, hat, tune, punch } = findKit(kitId);

    const thump = (
        from: number,
        to: number,
        drop: number,
        decay: number,
        gain: number,
        { type = 'sine' as OscillatorType, drive = 0, late = 0 } = {}
    ) => {
        const osc = ctx.createOscillator();
        const amp = ctx.createGain();
        const start = when + late;
        osc.type = type;
        osc.frequency.setValueAtTime(from, start);
        osc.frequency.setTargetAtTime(to, start, drop);
        amp.gain.setValueAtTime(gain * vel, start);
        amp.gain.setTargetAtTime(0, start + 0.02, decay);
        osc.connect(amp).connect(out);
        if (drive > 0) {
            const push = ctx.createWaveShaper();
            push.curve = kickCurve;
            const level = ctx.createGain();
            level.gain.value = drive * 0.5;
            amp.connect(push).connect(level).connect(out);
        }
        osc.start(start);
        osc.stop(start + 0.05 + decay * 7);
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

    switch (drum) {
        case 0:
            thump(kick.from, kick.to, kick.drop, kick.decay, 1, { drive: kick.drive });
            if (kick.click) hiss('lowpass', 3500, 0.004, kick.click);
            break;
        case 1:
            thump(snare.body * 1.6, snare.body, 0.012, 0.05 + punch * 0.05, snare.bodyGain, {
                drive: punch * 1.5,
            });
            if (punch) hiss('bandpass', 1900, 0.035, punch * 1.6);
            hiss('highpass', snare.wires, snare.decay, 0.5);
            break;
        case 2:
            [0, 0.011, 0.023].forEach((late) => hiss('bandpass', 1500 * tune, 0.006, 0.9, late));
            hiss('bandpass', 1500 * tune, 0.06, 0.8, 0.03);
            break;
        case 3:
            thump(1750 * tune, 1650 * tune, 0.01, 0.012, 0.8);
            hiss('bandpass', 2600, 0.008, 1.2);
            break;
        case 4:
            hiss('highpass', hat.cutoff, hat.decay, hat.gain * 2.6);
            break;
        case 5:
            hiss('highpass', hat.cutoff, hat.open, hat.gain * 1.1);
            break;
        case 6:
            thump(240 * tune, 130 * tune, 0.05, 0.13, 0.7);
            break;
        case 7:
            hiss('highpass', 5000, 0.45, 0.3);
            hiss('bandpass', 3400, 0.2, 0.2);
            break;
        case 8:
            thump(150 * tune, 78 * tune, 0.06, 0.18, 0.8);
            break;
        case 9:
            hiss('highpass', 7000, 0.28, 0.16);
            thump(5200, 5180, 0.1, 0.09, 0.07, { type: 'square' });
            break;
        case 10:
            hiss('highpass', 6000, 0.02, 0.25);
            hiss('highpass', 6500, 0.025, 0.45, 0.035);
            break;
        case 11:
            [0, 0.018].forEach((late) => hiss('highpass', 8500, 0.05, 0.4, late));
            break;
        case 12:
            thump(420 * tune, 340 * tune, 0.012, 0.075, 0.6);
            break;
        case 13:
            thump(270 * tune, 210 * tune, 0.015, 0.12, 0.65);
            break;
        case 14:
            thump(562, 560, 0.01, 0.07, 0.32, { type: 'square' });
            thump(845, 843, 0.01, 0.06, 0.28, { type: 'square' });
            break;
        default:
            hiss('bandpass', 2300, 0.014, 2.2);
            hiss('bandpass', 2700, 0.02, 1, 0.008);
    }
}
