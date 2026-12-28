import { MOUTH } from './mouth';
import {
    compAttack,
    compRelease,
    ECHO_TIMES,
    EQ_BANDS,
    eqActive,
    eqHertz,
    eqWidth,
    RATES,
    toHertz,
    type Device,
} from './devices';

/* Lydeffektene, bygget av det nettleseren har. En enhet har en inngang og en utgang. */

export interface Window {
    from: number;
    to: number;
    timeAt: (beat: number) => number;
    /** Når basstromma (0) eller skarptromma (1) slår i vinduet, på lydklokka. */
    hits?: () => { drum: number; vel: number; when: number }[];
}

export interface Unit {
    input: AudioNode;
    output: AudioNode;
    set: (values: Record<string, number>, bpm: number, time: number) => void;
    /** Bevegelser som følger takten. */
    move?: (values: Record<string, number>, window: Window) => void;
    /** Sekunder lyden blir forsinket. */
    delay?: number;
    stop?: () => void;
    /** Hvor mange desibel enheten demper akkurat nå. */
    reduction?: () => number;
}

/** Nettleseren skrur opp det kompressoren presser ned. Dette er hvor mye, i desibel. */
const makeup = (threshold: number, ratio: number) => -threshold * (1 - 1 / ratio) * 0.6;

/** To filtre etter hverandre gir et bratt kutt uten en topp i kanten. */
const STEEP = [-5.33, 2.32];

/** Filtrene i EQ-en for ett bånd. Brukes av lyden og av tegningen. */
export function eqFilters(ctx: BaseAudioContext, index: number): BiquadFilterNode[] {
    const { type, gain } = EQ_BANDS[index];
    return (gain ? [0] : STEEP).map((q) => {
        const node = ctx.createBiquadFilter();
        node.type = type;
        node.Q.value = q;
        return node;
    });
}
export function tuneEq(
    nodes: BiquadFilterNode[],
    index: number,
    values: Record<string, number>,
    time: number
): void {
    const { id, gain, wide } = EQ_BANDS[index];
    nodes.forEach((node) => {
        const top = node.context.sampleRate / 2 - 100;
        glide(node.frequency, Math.min(top, eqHertz(values[`${id}.f`])), time);
        if (gain) glide(node.gain, values[`${id}.g`], time);
        if (wide) glide(node.Q, eqWidth(values[`${id}.q`]), time);
    });
}

/** Det siste hver knott fikk beskjed om. En låt har flere hundre, og de fleste står stille. */
const sent = new WeakMap<AudioParam, { value: number; time: number }>();
/** Når noe annet enn `glide` flytter knotten. */
const forget = (param: AudioParam) => void sent.delete(param);

/** Myk overgang når noe spiller, med en gang når det bygges. */
export function glide(param: AudioParam, value: number, time: number): void {
    const last = sent.get(param);
    if (last?.value === value && time >= last.time) return;
    // Er noe alt bestilt lenger fram, vet vi ikke hvor verdien ender. Da sendes den neste uansett.
    const early = last !== undefined && time > 0 && time < last.time;
    sent.set(param, early ? { value: NaN, time: last.time } : { value, time });
    if (time > 0) param.setTargetAtTime(value, time, 0.012);
    else param.value = value;
}

export type RoomInput = (size: number) => AudioNode;

const COMP_DELAY = 0.006;

/** Varm, hard og brettet vreng. */
const BENDS = [Math.tanh, (x: number) => Math.max(-1, Math.min(1, x)), (x: number) => Math.sin(x)];

function curveOf(shape: (x: number) => number, size = 2049): Float32Array<ArrayBuffer> {
    const curve = new Float32Array(size);
    const half = (size - 1) / 2;
    for (let i = 0; i < size; i++) curve[i] = shape(i / half - 1);
    return curve;
}

/** Kaller `each` for hvert steg i rutenettet som starter i vinduet. */
function steps({ from, to }: Window, size: number, each: (beat: number, index: number) => void) {
    for (let i = Math.ceil(from / size - 1e-6); i * size < to - 1e-6; i++) each(i * size, i);
}

/** En jevn bølge i takt, som mange små rette linjer. */
function wave(param: AudioParam, window: Window, length: number, value: (phase: number) => number) {
    forget(param);
    steps(window, length / 16, (beat) => {
        const next = beat + length / 16;
        param.setTargetAtTime(value((next / length) % 1), window.timeAt(beat), 0.02);
    });
}

/** Miksen mellom ren lyd og effekt. */
function blend(ctx: BaseAudioContext) {
    const input = ctx.createGain();
    const output = ctx.createGain();
    const dry = ctx.createGain();
    const wet = ctx.createGain();
    input.connect(dry).connect(output);
    wet.connect(output);
    return {
        input,
        output,
        wet,
        mix: (v: number, time: number) => {
            glide(dry.gain, Math.cos((v * Math.PI) / 2), time);
            glide(wet.gain, Math.sin((v * Math.PI) / 2), time);
        },
    };
}

export function buildUnit(ctx: BaseAudioContext, device: Device, room: RoomInput): Unit | null {
    const filter = (type: BiquadFilterType, frequency: number) => {
        const node = ctx.createBiquadFilter();
        node.type = type;
        node.frequency.value = frequency;
        return node;
    };
    const lfo = (rate: number) => {
        const osc = ctx.createOscillator();
        osc.frequency.value = rate;
        osc.start();
        return osc;
    };

    switch (device.type) {
        case 'eq': {
            const low = filter('lowshelf', 180);
            const mid = filter('peaking', 1000);
            mid.Q.value = 0.8;
            const high = filter('highshelf', 4500);
            low.connect(mid).connect(high);
            return {
                input: low,
                output: high,
                set: ({ bass, midt, topp }, _, t) => {
                    glide(low.gain, bass, t);
                    glide(mid.gain, midt, t);
                    glide(high.gain, topp, t);
                },
            };
        }
        case 'eq8': {
            const input = ctx.createGain();
            const output = ctx.createGain();
            input.connect(output);
            const made = new Map<number, BiquadFilterNode[]>();
            let shape = '';
            return {
                input,
                output,
                set: (values, _, t) => {
                    const on = EQ_BANDS.flatMap((b, i) => (eqActive(b, values) ? [i] : []));
                    const fresh = on.filter((i) => !made.has(i));
                    fresh.forEach((i) => made.set(i, eqFilters(ctx, i)));
                    on.forEach((i) => tuneEq(made.get(i)!, i, values, fresh.includes(i) ? 0 : t));
                    glide(output.gain, 10 ** ((values.ut ?? 0) / 20), t);
                    if (on.join() === shape) return;
                    // Bare båndene som er i bruk, er koblet til.
                    shape = on.join();
                    input.disconnect();
                    made.forEach((nodes) => nodes.forEach((node) => node.disconnect()));
                    on.flatMap((i) => made.get(i)!)
                        .reduce<AudioNode>((node, next) => node.connect(next), input)
                        .connect(output);
                },
            };
        }
        case 'filter': {
            const node = filter('lowpass', 1000);
            node.frequency.automationRate = 'k-rate';
            node.detune.automationRate = 'k-rate';
            return {
                input: node,
                output: node,
                set: ({ type, frekvens, spiss, sveip }, _, t) => {
                    node.type = (['lowpass', 'highpass', 'bandpass'] as const)[Math.round(type)];
                    glide(node.frequency, Math.min(18000, toHertz(frekvens)), t);
                    glide(node.Q, 0.3 + spiss * (node.type === 'bandpass' ? 6 : 16), t);
                    if (sveip === 0) glide(node.detune, 0, t);
                },
                move: ({ sveip, fart }, window) => {
                    if (sveip === 0) return;
                    wave(
                        node.detune,
                        window,
                        RATES[Math.round(fart)] * 2,
                        (phase) => -Math.cos(phase * 2 * Math.PI) * sveip * 3000
                    );
                },
            };
        }
        case 'vreng': {
            const { input, output, wet, mix } = blend(ctx);
            const shaper = ctx.createWaveShaper();
            shaper.oversample = '2x';
            const tone = filter('lowpass', 8000);
            input.connect(shaper).connect(tone).connect(wet);
            let now = -1;
            let kind = -1;
            return {
                input,
                output,
                set: ({ mengde, klang, miks, type = 0 }, _, t) => {
                    if (Math.abs(mengde - now) > 0.004 || type !== kind) {
                        now = mengde;
                        kind = type;
                        const bend = BENDS[Math.round(type)];
                        const push = 1.5 + mengde ** 1.5 * 40;
                        const level = 0.9 - 0.55 * mengde;
                        shaper.curve = curveOf((x) => bend(push * x) * level);
                    }
                    glide(tone.frequency, 900 * 2 ** (klang * 4.3), t);
                    mix(miks, t);
                },
            };
        }
        case 'forsterker': {
            // Som i en ekte forsterker: to rør etter hverandre, toneknapper og så høyttalerkassa.
            const input = ctx.createGain();
            const tight = filter('highpass', 90);
            const first = ctx.createWaveShaper();
            const between = filter('highpass', 160);
            const second = ctx.createWaveShaper();
            first.oversample = '2x';
            second.oversample = '2x';
            const push = ctx.createGain();
            const drive = ctx.createGain();
            const peak = (frequency: number, gain: number, q: number) => {
                const node = filter('peaking', frequency);
                node.gain.value = gain;
                node.Q.value = q;
                return node;
            };
            const low = filter('lowshelf', 160);
            const middle = peak(700, 0, 0.7);
            const high = filter('highshelf', 2200);
            const box = [
                filter('highpass', 75),
                peak(115, 3, 1.1),
                peak(380, -3.5, 0.9),
                peak(2700, 5, 1),
                peak(3900, -3, 3),
                filter('lowpass', 5200),
                filter('lowpass', 5600),
            ];
            box[5].Q.value = 1.5;
            const out = ctx.createGain();
            const chain = [
                tight,
                push,
                first,
                between,
                drive,
                second,
                low,
                middle,
                high,
                ...box,
                out,
            ];
            chain.reduce<AudioNode>((node, next) => node.connect(next), input);
            // Rørene klipper mykt, og litt mer på den ene siden. Det gir den varme klangen.
            const tube = (lean: number) => {
                const rest = Math.tanh(lean);
                return curveOf((x) => (Math.tanh(x * 5 + lean) - rest) / (1 + Math.abs(rest)));
            };
            first.curve = tube(0.35);
            second.curve = tube(-0.15);
            return {
                input,
                output: out,
                set: ({ type, mengde, bass, midt, topp }, _, t) => {
                    const kind = Math.round(type);
                    glide(tight.frequency, [60, 95, 130][kind], t);
                    glide(push.gain, [0.12, 0.5, 1.1][kind] * 2 ** (mengde * 3.2), t);
                    glide(drive.gain, [0.22, 0.45, 0.9][kind] * 2 ** (mengde * 1.6), t);
                    glide(low.gain, (bass - 0.5) * 20, t);
                    glide(middle.gain, (midt - 0.5) * 18 + [0, 1.5, -2][kind], t);
                    glide(high.gain, (topp - 0.5) * 20, t);
                    glide(
                        out.gain,
                        [0.95, 0.42, 0.34][kind] * 2 ** (-mengde * [1.8, 0.5, 0.15][kind]),
                        t
                    );
                },
            };
        }
        case 'knus': {
            const { input, output, wet, mix } = blend(ctx);
            const shaper = ctx.createWaveShaper();
            input.connect(shaper).connect(wet);
            let now = -1;
            return {
                input,
                output,
                set: ({ mengde, miks }, _, t) => {
                    if (Math.abs(mengde - now) > 0.004) {
                        now = mengde;
                        const levels = 2 ** (7 - mengde * 5.5);
                        shaper.curve = curveOf((x) => Math.round(x * levels) / levels);
                    }
                    mix(miks, t);
                },
            };
        }
        case 'komp': {
            const node = ctx.createDynamicsCompressor();
            const out = ctx.createGain();
            node.connect(out);
            return {
                input: node,
                output: out,
                delay: COMP_DELAY,
                reduction: () => node.reduction,
                set: ({ mengde, ut, anslag = 0.5, slipp = 0.5 }, _, t) => {
                    glide(node.threshold, -40 * mengde, t);
                    glide(node.ratio, 1 + 7 * mengde, t);
                    node.attack.value = compAttack(anslag);
                    node.release.value = compRelease(slipp);
                    glide(out.gain, 10 ** (ut / 20), t);
                },
            };
        }
        case 'lim': {
            // Sakte og mykt. Slagene får slippe gjennom før kompressoren tar tak.
            const node = ctx.createDynamicsCompressor();
            const out = ctx.createGain();
            node.knee.value = 12;
            node.attack.value = 0.03;
            node.release.value = 0.18;
            node.connect(out);
            return {
                input: node,
                output: out,
                delay: COMP_DELAY,
                reduction: () => node.reduction,
                set: ({ mengde, ut }, _, t) => {
                    const threshold = -8 - 20 * mengde;
                    const ratio = 1 + 2 * mengde;
                    glide(node.threshold, threshold, t);
                    glide(node.ratio, ratio, t);
                    // Like høyt som før, så eleven hører limet og ikke bare mer volum.
                    glide(out.gain, 10 ** ((ut - makeup(threshold, ratio) * 0.55) / 20), t);
                },
            };
        }
        case 'maks': {
            const input = ctx.createGain();
            const node = ctx.createDynamicsCompressor();
            const [threshold, ratio] = [-4, 14];
            node.threshold.value = threshold;
            node.ratio.value = ratio;
            node.knee.value = 3;
            node.attack.value = 0.001;
            node.release.value = 0.09;
            const back = ctx.createGain();
            const shaper = ctx.createWaveShaper();
            shaper.oversample = '4x';
            // Rett til 0,8, så en myk kant. Tar de raskeste toppene, som kompressoren ikke rekker.
            const REACH = 3;
            back.gain.value = 10 ** ((3 - makeup(threshold, ratio)) / 20) / REACH;
            shaper.curve = curveOf((x) => {
                const v = Math.abs(x * REACH);
                return Math.sign(x) * (v < 0.8 ? v : 0.8 + 0.18 * Math.tanh((v - 0.8) / 0.18));
            }, 8193);
            input.connect(node).connect(back).connect(shaper);
            return {
                input,
                output: shaper,
                delay: COMP_DELAY,
                reduction: () => node.reduction,
                set: ({ loft }, _, t) => glide(input.gain, 10 ** (loft / 20), t),
            };
        }
        case 'ott': {
            const input = ctx.createGain();
            const output = ctx.createGain();
            const split = [180, 2200];
            // To like filtre etter hverandre, så båndene passer sammen igjen etterpå.
            const twice = (type: BiquadFilterType, frequency: number, from: AudioNode) =>
                [0, 1].reduce<AudioNode>((node) => {
                    const next = filter(type, frequency);
                    next.Q.value = -3;
                    return node.connect(next);
                }, from);
            const above = twice('highpass', split[0], input);
            const bands = [
                twice('lowpass', split[0], input),
                twice('lowpass', split[1], above),
                twice('highpass', split[1], above),
            ].map((from, i) => {
                const squeeze = ctx.createDynamicsCompressor();
                squeeze.knee.value = 6;
                squeeze.attack.value = [0.02, 0.008, 0.003][i];
                squeeze.release.value = [0.14, 0.09, 0.06][i];
                const level = ctx.createGain();
                from.connect(squeeze).connect(level).connect(output);
                return { squeeze, level };
            });
            return {
                input,
                output,
                delay: COMP_DELAY,
                reduction: () => Math.min(...bands.map(({ squeeze }) => squeeze.reduction)),
                set: ({ mengde, bass, midt, topp }, _, t) => {
                    bands.forEach(({ squeeze, level }, i) => {
                        glide(squeeze.threshold, -42 * mengde, t);
                        glide(squeeze.ratio, 1 + 9 * mengde, t);
                        const more = [bass, midt, topp][i] - mengde * [7, 5, 3][i];
                        glide(level.gain, 10 ** (more / 20), t);
                    });
                },
            };
        }
        case 'snakk': {
            const { input, output, wet, mix } = blend(ctx);
            const mouth = ctx.createConstantSource();
            mouth.offset.value = 0;
            mouth.start();
            const tops = MOUTH.map((shape, i) => {
                const top = filter('bandpass', 200);
                top.detune.automationRate = 'k-rate';
                const where = ctx.createWaveShaper();
                where.curve = shape;
                const cents = ctx.createGain();
                cents.gain.value = 6000;
                mouth.connect(where).connect(cents).connect(top.detune);
                const level = ctx.createGain();
                level.gain.value = [2, 1.8, 1.4][i];
                input.connect(top).connect(level).connect(wet);
                return top;
            });
            return {
                input,
                output,
                stop: () => mouth.stop(),
                set: ({ vokal, spiss, sveip, miks }, _, t) => {
                    if (sveip === 0) glide(mouth.offset, vokal, t);
                    tops.forEach((top) => glide(top.Q, 2 + spiss * 10, t));
                    mix(miks, t);
                },
                move: ({ vokal, sveip, fart }, window) => {
                    if (sveip === 0) return;
                    wave(mouth.offset, window, RATES[Math.round(fart)], (phase) =>
                        Math.min(1, vokal + sveip * (0.5 - 0.5 * Math.cos(phase * 2 * Math.PI)))
                    );
                },
            };
        }
        case 'hull': {
            const input = ctx.createGain();
            const sweep = ctx.createConstantSource();
            sweep.offset.value = 0;
            sweep.start();
            const holes = [1, 2.1, 4.3, 8.5].map((up) => {
                const hole = filter('notch', 40 * up);
                hole.detune.automationRate = 'k-rate';
                sweep.connect(hole.detune);
                return hole;
            });
            const output = holes.reduce<AudioNode>((node, hole) => node.connect(hole), input);
            return {
                input,
                output,
                stop: () => sweep.stop(),
                set: ({ frekvens, bredde, sveip }, _, t) => {
                    if (sveip === 0) glide(sweep.offset, frekvens * 10560, t);
                    holes.forEach((hole) => glide(hole.Q, 3 - bredde * 2.6, t));
                },
                move: ({ frekvens, sveip, fart }, window) => {
                    if (sveip === 0) return;
                    wave(
                        sweep.offset,
                        window,
                        RATES[Math.round(fart)] * 2,
                        (phase) => frekvens * 10560 - Math.cos(phase * 2 * Math.PI) * sveip * 2800
                    );
                },
            };
        }
        case 'bredde': {
            const input = ctx.createGain();
            // Et spor med bare én kanal skal telle likt på begge sider.
            input.channelCount = 2;
            input.channelCountMode = 'explicit';
            const parts = ctx.createChannelSplitter(2);
            const output = ctx.createChannelMerger(2);
            const times = (gain: number) => {
                const node = ctx.createGain();
                node.gain.value = gain;
                return node;
            };
            const middle = times(0.5);
            const side = times(1);
            const minus = times(-0.5);
            const plus = times(0.5);
            input.connect(parts);
            parts.connect(middle, 0);
            parts.connect(middle, 1);
            parts.connect(plus, 0);
            parts.connect(minus, 1);
            const thin = filter('highpass', 140);
            plus.connect(thin);
            minus.connect(thin);
            thin.connect(side);
            const flip = times(-1);
            side.connect(flip);
            [middle, side].forEach((node) => node.connect(output, 0, 0));
            [middle, flip].forEach((node) => node.connect(output, 0, 1));
            return {
                input,
                output,
                set: ({ bredde }, _, t) => glide(side.gain, bredde, t),
            };
        }
        case 'pump': {
            const node = ctx.createGain();
            return {
                input: node,
                output: node,
                set: ({ mengde }, _, t) => {
                    if (mengde === 0) glide(node.gain, 1, t);
                },
                move: ({ mengde, fart, kilde = 0, slipp = 0.4 }, window) => {
                    if (mengde === 0) return;
                    forget(node.gain);
                    const from = Math.round(kilde);
                    if (from > 0) {
                        // 60 ms er kort og tett, 400 ms er lange, pustende drag.
                        const back = 0.02 + slipp ** 1.5 * 0.13;
                        window.hits?.().forEach(({ drum, vel, when }) => {
                            if (from !== 3 && drum !== from - 1) return;
                            node.gain.setTargetAtTime(
                                1 - mengde * Math.min(1, vel * 1.2),
                                when,
                                0.003
                            );
                            node.gain.setTargetAtTime(1, when + 0.03 + back * 0.8, back);
                        });
                        return;
                    }
                    const length = RATES[Math.round(fart)];
                    steps(window, length, (beat) => {
                        const at = window.timeAt(beat);
                        const span = window.timeAt(beat + length) - at;
                        node.gain.setTargetAtTime(1 - mengde, at, 0.004);
                        node.gain.setTargetAtTime(1, at + span * 0.22, span * 0.17);
                    });
                },
            };
        }
        case 'hakk': {
            const node = ctx.createGain();
            return {
                input: node,
                output: node,
                set: ({ mengde }, _, t) => {
                    if (mengde === 0) glide(node.gain, 1, t);
                },
                move: ({ mengde, fart, lengde }, window) => {
                    if (mengde === 0) return;
                    forget(node.gain);
                    const length = RATES[Math.round(fart)];
                    steps(window, length, (beat) => {
                        const at = window.timeAt(beat);
                        const span = window.timeAt(beat + length) - at;
                        node.gain.setTargetAtTime(1, at, 0.002);
                        node.gain.setTargetAtTime(
                            1 - mengde,
                            at + span * (0.1 + 0.85 * lengde),
                            0.004
                        );
                    });
                },
            };
        }
        case 'panner': {
            const node = ctx.createStereoPanner();
            return {
                input: node,
                output: node,
                set: ({ mengde }, _, t) => {
                    if (mengde === 0) glide(node.pan, 0, t);
                },
                move: ({ mengde, fart }, window) => {
                    if (mengde === 0) return;
                    wave(
                        node.pan,
                        window,
                        RATES[Math.round(fart)] * 2,
                        (phase) => Math.sin(phase * 2 * Math.PI) * mengde
                    );
                },
            };
        }
        case 'kor': {
            const { input, output, wet, mix } = blend(ctx);
            const osc = lfo(0.6);
            const depths = [-0.7, 0.7].map((side) => {
                const line = ctx.createDelay(0.1);
                line.delayTime.value = 0.018;
                const depth = ctx.createGain();
                const pan = ctx.createStereoPanner();
                pan.pan.value = side;
                osc.connect(depth).connect(line.delayTime);
                input.connect(line).connect(pan).connect(wet);
                return { depth, sign: Math.sign(side) };
            });
            return {
                input,
                output,
                stop: () => osc.stop(),
                set: ({ dybde, fart, miks }, _, t) => {
                    glide(osc.frequency, 0.1 + fart * 4, t);
                    depths.forEach(({ depth, sign }) =>
                        glide(depth.gain, (sign * dybde * 0.006) / (1 + fart * 3), t)
                    );
                    mix(miks, t);
                },
            };
        }
        case 'faser': {
            const { input, output, wet, mix } = blend(ctx);
            const osc = lfo(0.3);
            const depth = ctx.createGain();
            osc.connect(depth);
            let node: AudioNode = input;
            [400, 800, 1600, 3200].forEach((frequency) => {
                const step = filter('allpass', frequency);
                step.detune.automationRate = 'k-rate';
                depth.connect(step.detune);
                node = node.connect(step);
            });
            node.connect(wet);
            return {
                input,
                output,
                stop: () => osc.stop(),
                set: ({ dybde, fart, miks }, _, t) => {
                    glide(osc.frequency, 0.05 + fart ** 2 * 5, t);
                    glide(depth.gain, dybde * 1800, t);
                    mix(miks, t);
                },
            };
        }
        case 'ekko': {
            const input = ctx.createGain();
            const output = ctx.createGain();
            const wet = ctx.createGain();
            input.connect(output);
            wet.connect(output);
            // To linjer. Rett fram brukes bare den første. Ellers kaster de ekkoet mellom seg.
            const lines = [0, 1].map(() => {
                const line = ctx.createDelay(3);
                const end = filter('highpass', 180);
                const pan = ctx.createStereoPanner();
                line.connect(filter('lowpass', 3400)).connect(end).connect(pan).connect(wet);
                const [self, cross] = [ctx.createGain(), ctx.createGain()];
                cross.gain.value = 0;
                end.connect(self).connect(line);
                end.connect(cross);
                return { line, pan, self, cross };
            });
            lines.forEach(({ cross }, i) => cross.connect(lines[1 - i].line));
            input.connect(lines[0].line);
            return {
                input,
                output,
                set: ({ miks, tid, igjen, vei = 0 }, bpm, t) => {
                    const sides = Math.round(vei) === 1;
                    lines.forEach(({ line, pan, self, cross }, i) => {
                        glide(line.delayTime, (ECHO_TIMES[Math.round(tid)] * 60) / bpm, t);
                        glide(self.gain, sides ? 0 : igjen * 0.85, t);
                        glide(cross.gain, sides ? igjen * 0.85 : 0, t);
                        glide(pan.pan, sides ? (i ? 0.8 : -0.8) : 0, t);
                    });
                    glide(wet.gain, miks * 0.9, t);
                },
            };
        }
        case 'rom': {
            const node = ctx.createGain();
            const send = ctx.createGain();
            send.gain.value = 0;
            node.connect(send);
            let size = -1;
            return {
                input: node,
                output: node,
                set: ({ miks, rom }, _, t) => {
                    if (Math.round(rom) !== size) {
                        send.disconnect();
                        size = Math.round(rom);
                        send.connect(room(size));
                    }
                    glide(send.gain, miks ** 1.4, t);
                },
                stop: () => send.disconnect(),
            };
        }
        case 'styrke': {
            const node = ctx.createGain();
            return {
                input: node,
                output: node,
                set: ({ volum }, _, t) => glide(node.gain, 10 ** (volum / 20), t),
            };
        }
        default:
            return null;
    }
}
