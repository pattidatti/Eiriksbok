import { getSound } from './audioBank';
import type { Track } from './model';
import { drumSound } from './drumSounds';
import { findInstrument } from './sounds';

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

let crackle: AudioBuffer | null = null;

/** Knitring fra en gammel plate: svakt sus og små smell. */
function getCrackle(): AudioBuffer {
    if (crackle) return crackle;
    const length = RATE * 5;
    crackle = new AudioBuffer({ length, numberOfChannels: 2, sampleRate: RATE });
    for (let side = 0; side < 2; side++) {
        const data = crackle.getChannelData(side);
        const random = seeded(23 + side);
        let hiss = 0;
        let pop = 0;
        for (let i = 0; i < length; i++) {
            hiss += 0.35 * (random() - hiss);
            if (random() > 0.99955) pop = random() ** 3;
            pop *= 0.86;
            data[i] = hiss * 0.035 + pop * 0.9;
        }
    }
    return crackle;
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
    const { recipe, group } = findInstrument(sound);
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

    if (recipe.kind !== 'fm' && recipe.kind !== 'waves') {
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
        } else if (recipe.kind === 'crackle') {
            source.buffer = getCrackle();
            source.loop = true;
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
        // Bølger som er stemt litt ned, går til venstre, og de som er stemt opp, til høyre.
        const wide =
            group !== 'Bass' &&
            pitch >= 48 &&
            recipe.waves.some((wave) => wave.cents < 0) &&
            recipe.waves.some((wave) => wave.cents > 0);
        const sides = wide ? ctx.createChannelMerger(2) : null;
        sides?.connect(filter);
        recipe.waves.forEach(({ type, semi, cents, gain }) => {
            const level = ctx.createGain();
            level.gain.value = sides && cents !== 0 ? gain * 1.3 : gain;
            if (!sides) level.connect(filter);
            else {
                if (cents <= 0) level.connect(sides, 0, 0);
                if (cents >= 0) level.connect(sides, 0, 1);
            }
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

/** Den siste åpne hi-haten på hvert spor. Den lukkede stopper den, som på et ekte trommesett. */
const ringing = new WeakMap<AudioNode, { amp: GainNode; when: number }>();

export function playDrum(out: AudioNode, kitId: string, drum: number, vel: number, when: number) {
    const ctx = out.context;
    const source = ctx.createBufferSource();
    const amp = ctx.createGain();
    source.buffer = drumSound(kitId, drum, Math.round(when * 997));
    amp.gain.setValueAtTime(vel, when);
    if (vel < 0.7) {
        // Et forsiktig slag er mørkere, ikke bare svakere.
        const soft = ctx.createBiquadFilter();
        soft.type = 'lowpass';
        soft.frequency.value = 3500 + vel * 18000;
        source.connect(soft).connect(amp);
    } else {
        source.connect(amp);
    }
    amp.connect(out);
    source.start(when);
    source.onended = () => amp.disconnect();
    if (drum !== 4 && drum !== 5) return;
    const last = ringing.get(out);
    if (last && last.when < when) last.amp.gain.setTargetAtTime(0, when, 0.008);
    if (drum === 5) ringing.set(out, { amp, when });
    else ringing.delete(out);
}
