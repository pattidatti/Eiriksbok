import { ECHO_TIMES, RATES, toHertz, type Device } from './devices';

/* Lydeffektene, bygget av det nettleseren har. En enhet har en inngang og en utgang. */

export interface Window {
    from: number;
    to: number;
    timeAt: (beat: number) => number;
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
}

/** Myk overgang når noe spiller, med en gang når det bygges. */
export function glide(param: AudioParam, value: number, time: number): void {
    if (time > 0) param.setTargetAtTime(value, time, 0.012);
    else param.value = value;
}

export type RoomInput = (size: number) => AudioNode;

const COMP_DELAY = 0.006;

function curveOf(shape: (x: number) => number): Float32Array<ArrayBuffer> {
    const curve = new Float32Array(2049);
    for (let i = 0; i < curve.length; i++) curve[i] = shape(i / 1024 - 1);
    return curve;
}

/** Kaller `each` for hvert steg i rutenettet som starter i vinduet. */
function steps({ from, to }: Window, size: number, each: (beat: number, index: number) => void) {
    for (let i = Math.ceil(from / size - 1e-6); i * size < to - 1e-6; i++) each(i * size, i);
}

/** En jevn bølge i takt, som mange små rette linjer. */
function wave(param: AudioParam, window: Window, length: number, value: (phase: number) => number) {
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
            return {
                input,
                output,
                set: ({ mengde, klang, miks }, _, t) => {
                    if (Math.abs(mengde - now) > 0.004) {
                        now = mengde;
                        const push = 1.5 + mengde ** 1.5 * 40;
                        const level = 0.9 - 0.55 * mengde;
                        shaper.curve = curveOf((x) => Math.tanh(push * x) * level);
                    }
                    glide(tone.frequency, 900 * 2 ** (klang * 4.3), t);
                    mix(miks, t);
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
            node.attack.value = 0.008;
            node.release.value = 0.12;
            node.connect(out);
            return {
                input: node,
                output: out,
                delay: COMP_DELAY,
                set: ({ mengde, ut }, _, t) => {
                    glide(node.threshold, -40 * mengde, t);
                    glide(node.ratio, 1 + 7 * mengde, t);
                    glide(out.gain, 10 ** (ut / 20), t);
                },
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
                move: ({ mengde, fart }, window) => {
                    if (mengde === 0) return;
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
            const line = ctx.createDelay(3);
            const again = ctx.createGain();
            const dull = filter('lowpass', 3400);
            const thin = filter('highpass', 180);
            const wet = ctx.createGain();
            input.connect(output);
            input.connect(line).connect(dull).connect(thin).connect(wet).connect(output);
            thin.connect(again).connect(line);
            return {
                input,
                output,
                set: ({ miks, tid, igjen }, bpm, t) => {
                    glide(line.delayTime, (ECHO_TIMES[Math.round(tid)] * 60) / bpm, t);
                    glide(again.gain, igjen * 0.85, t);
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
