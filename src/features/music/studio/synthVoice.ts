import { glide } from './effects';
import { getNoise, type Release } from './instruments';
import { curve, MOUTH } from './mouth';
import type { Tone } from './model';
import type { Envelope } from './sounds';
import { PULSE_RATES, RATIOS, VOICES, type Patch } from './synth';
import { FRAMES, tableWaves } from './wavetables';

/* Lyden i bølgesynthen. Hvert spor har ett rack. Det holder verdien på alle knottene som signaler,
   så en tone som alt klinger, følger med når eleven skrur eller en kurve beveger seg. */

/** Verdiene som styrer lyden mens den klinger. Resten leses når tonen starter. */
const SIGNALS = [
    'form',
    'fm',
    'stoy',
    'sub',
    'frekvens',
    'takt',
    'p_form',
    'p_filter',
    'p_fm',
    'p_volum',
    's_form',
    's_filter',
    's_fm',
] as const;
type Signal = (typeof SIGNALS)[number];

interface Last {
    pitch: number;
    end: number;
    choke: (time: number) => void;
}

export interface Rack {
    values: Record<string, number>;
    signals: Record<Signal, ConstantSourceNode>;
    pulse: AudioBuffer;
    points: number[] | null;
    bpm: number;
    tone: Tone;
    /** Alt unntatt suben går gjennom vrengen. */
    bus: GainNode;
    sub: GainNode;
    last: Last | null;
    /** En kurve styrer formen, så en lang tone kan ende hvor som helst i tabellen. */
    free: boolean;
    set: (patch: Patch, tone: Tone, bpm: number, time: number) => void;
    stop: () => void;
}

const PULSE_RATE = 44100;
const PULSE_SIZE = 2205;
/** Så mange ganger over full styrke vrengen kan presses. */
const PUSH = 24;
/** Så sterk synthen er ved siden av de andre lydene. */
const TRIM = 0.42;

const DRIVES = [
    (x: number) => Math.tanh(x),
    (x: number) => Math.max(-0.85, Math.min(0.85, x)),
    (x: number) => Math.sin(x * 1.4) * 0.9,
    (x: number) => (x > 0 ? Math.tanh(x * 1.6) : Math.tanh(x * 0.55) * 0.8),
].map((f) => curve((x) => f(x * PUSH), 16385));

/** En bølge i tabellen høres når formen er nær den. Naboene deler på resten.
    Den første og den siste tar over alt som ligger utenfor. */
const windows = new Map<string, Float32Array<ArrayBuffer>>();
function windowOf(i: number, first: number, last: number) {
    const key = `${i}/${first}/${last}`;
    const ready = windows.get(key);
    if (ready) return ready;
    const made = curve((x) => {
        const at = Math.min(last, Math.max(first, x * (FRAMES - 1)));
        return Math.max(0, 1 - Math.abs(at - i));
    });
    windows.set(key, made);
    return made;
}

/** Kortere forsinkelse gir lysere kam. */
const COMB = curve((x) => 0.5 / (60 * 2 ** (Math.max(0, x) * 6)) / 0.01);

export function buildRack(ctx: BaseAudioContext, out: AudioNode): Rack {
    const signals = Object.fromEntries(
        SIGNALS.map((id) => {
            const node = ctx.createConstantSource();
            node.offset.value = 0;
            node.start();
            return [id, node];
        })
    ) as Record<Signal, ConstantSourceNode>;
    const bus = ctx.createGain();
    const shaper = ctx.createWaveShaper();
    shaper.oversample = '2x';
    const thin = ctx.createBiquadFilter();
    thin.type = 'highpass';
    const level = ctx.createGain();
    const sub = ctx.createGain();
    bus.connect(shaper).connect(thin).connect(level).connect(out);
    sub.gain.value = TRIM;
    sub.connect(out);
    let type = -1;

    const rack: Rack = {
        values: {},
        signals,
        pulse: ctx.createBuffer(1, PULSE_SIZE, PULSE_RATE),
        points: null,
        bpm: 120,
        tone: { bright: 0.5, attack: 0.5, release: 0.5 },
        bus,
        sub,
        last: null,
        free: false,
        set: ({ values, shape }, tone, bpm, time) => {
            rack.values = values;
            rack.bpm = bpm;
            rack.tone = tone;
            const own: Partial<Record<Signal, number>> = {
                frekvens: values.frekvens + (tone.bright - 0.5) * 0.6,
                fm: values.fm ** 1.6,
                sub: values.sub * 0.75,
                stoy: values.stoy * 0.5,
                takt: pulseSpeed(PULSE_RATES[Math.round(values.fart)], bpm),
            };
            SIGNALS.forEach((id) => glide(signals[id].offset, own[id] ?? values[id], time));
            const push = 1 + values.vreng ** 2 * (PUSH - 1);
            glide(bus.gain, push / PUSH, time);
            glide(level.gain, TRIM / (1 + 1.5 * values.vreng), time);
            // Suben får bunnen for seg selv, så de to ikke slår hverandre i hjel.
            glide(thin.frequency, 20 + values.sub * 90, time);
            if (Math.round(values.vrengtype) !== type) {
                type = Math.round(values.vrengtype);
                shaper.curve = DRIVES[type];
            }
            if (shape !== rack.points) {
                rack.points = shape;
                rack.pulse = pulseBuffer(ctx, shape);
            }
        },
        stop: () => {
            SIGNALS.forEach((id) => signals[id].stop());
            level.disconnect();
            sub.disconnect();
        },
    };
    return rack;
}

const pulseSpeed = (beats: number, bpm: number) => PULSE_SIZE / PULSE_RATE / ((beats * 60) / bpm);

/** Rette linjer mellom punktene, men et stort hopp blir et hopp. */
function pulseBuffer(ctx: BaseAudioContext, points: number[]): AudioBuffer {
    const buffer = ctx.createBuffer(1, PULSE_SIZE, PULSE_RATE);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < PULSE_SIZE; i++) {
        const at = (i / PULSE_SIZE) * points.length;
        const a = points[Math.floor(at)];
        const b = points[(Math.floor(at) + 1) % points.length];
        data[i] = Math.abs(a - b) > 0.25 ? a : a + (b - a) * (at % 1);
    }
    return buffer;
}

interface NoteOptions {
    pitch: number;
    vel: number;
    when: number;
    /** Egen fart på pulsen for denne tonen. Nummeret i PULSE_RATES. */
    pulse?: number;
}

/** Starter en tone. Kall funksjonen du får tilbake for å slippe den. */
export function playWave(rack: Rack, env: Envelope, note: NoteOptions): Release {
    const { pitch, vel, when, pulse } = note;
    const { signals, values, tone } = rack;
    const ctx = rack.bus.context;
    const frequency = 440 * 2 ** ((pitch - 69) / 12);
    const attack =
        env.attack * 2 ** ((tone.attack - 0.5) * 8) + Math.max(0, tone.attack - 0.5) * 0.3;
    const release = env.release * 2 ** ((tone.release - 0.5) * 7);
    const sources: AudioScheduledSourceNode[] = [];

    const mono = Math.round(values.mono) === 1;
    const { last } = rack;
    const slide = values.glid > 0.01 && last && last.end > when - 0.06 ? last.pitch - pitch : 0;
    if (mono && last && last.end > when) last.choke(when);

    const gain = (value = 0) => {
        const node = ctx.createGain();
        node.gain.value = value;
        return node;
    };
    // Signalene lever videre med sporet. Når tonen er over, må den slippe taket i dem.
    const links: (() => void)[] = [];
    const tap = (id: Signal, to: AudioParam) => {
        signals[id].connect(to);
        links.push(() => signals[id].disconnect(to));
    };
    /** Et signal ganget med knotten som bestemmer hvor mye av det som skal med. */
    const amount = (from: AudioNode, id: Signal) => {
        const node = gain();
        tap(id, node.gain);
        return from.connect(node);
    };

    // Pulsen og slaget: de to som beveger lyden.
    const runner = ctx.createBufferSource();
    runner.buffer = rack.pulse;
    runner.loop = true;
    if (pulse === undefined) {
        runner.playbackRate.value = 0;
        tap('takt', runner.playbackRate);
    } else {
        runner.playbackRate.value = pulseSpeed(PULSE_RATES[pulse], rack.bpm);
    }
    const soft = ctx.createBiquadFilter();
    soft.type = 'lowpass';
    soft.frequency.value = 110;
    soft.Q.value = -3;
    runner.connect(soft);
    runner.start(when);
    const hit = ctx.createConstantSource();
    hit.offset.setValueAtTime(1, when);
    hit.offset.setTargetAtTime(0, when, 0.01 + values.s_tid ** 2 * 0.8);
    hit.start(when);
    sources.push(runner, hit);

    const moving = (base: Signal, byPulse: Signal, byHit: Signal) => {
        const sum = gain(1);
        signals[base].connect(sum);
        links.push(() => signals[base].disconnect(sum));
        amount(soft, byPulse).connect(sum);
        amount(hit, byHit).connect(sum);
        return sum;
    };
    const form = moving('form', 'p_form', 's_form');
    const open = moving('frekvens', 'p_filter', 's_filter');
    const wild = moving('fm', 'p_fm', 's_fm');

    const tuned = (param: AudioParam, cents: number) => {
        param.automationRate = 'k-rate';
        param.value = cents;
        if (!slide) return;
        param.setValueAtTime(cents + slide * 100, when);
        param.setTargetAtTime(cents, when, 0.005 + values.glid ** 2 * 0.12);
    };
    const osc = (f: number, cents: number) => {
        const node = ctx.createOscillator();
        node.frequency.value = f;
        tuned(node.detune, cents);
        node.start(when);
        sources.push(node);
        return node;
    };

    // FM: en skjult bølge som rister i tonehøyden, så fort at det blir klang.
    const ratio = RATIOS[Math.round(values.fmtone)];
    const shake = gain();
    const reach = gain(frequency * Math.max(1, ratio) * 5);
    wild.connect(shake.gain);
    osc(frequency * ratio, 0)
        .connect(shake)
        .connect(reach);

    // Bølgene: seks former for hver stemme, og `form` velger hvilke som høres.
    const sides = ctx.createChannelMerger(2);
    const voices = VOICES[Math.round(values.stemmer)];
    const quiet = 1 / Math.sqrt(voices);
    const wide = voices === 1 ? 0 : Math.min(0.85, 0.3 + values.spredning);
    const across = [0, 1].map((side) => {
        const own = gain(quiet);
        const other = gain(quiet * (1 - wide));
        own.connect(sides, 0, side);
        other.connect(sides, 0, 1 - side);
        return [own, other];
    });
    // Bare bølgene denne tonen kan nå, blir laget. Det sparer mye kraft.
    const { p_form: swing, s_form: kick } = values;
    const spot = (v: number) => Math.min(1, Math.max(0, v)) * (FRAMES - 1);
    const lowest = values.form + Math.min(0, swing) + Math.min(0, kick);
    const highest = values.form + Math.max(0, swing) + Math.max(0, kick);
    const first = rack.free ? 0 : Math.floor(spot(lowest) + 1e-6);
    const final = rack.free ? FRAMES - 1 : Math.ceil(spot(highest) - 1e-6);
    const faders = Array.from({ length: final - first + 1 }, (_, i) => {
        const choose = ctx.createWaveShaper();
        choose.curve = windowOf(first + i, first, final);
        form.connect(choose);
        return [0, 1].map((side) => {
            const node = gain();
            choose.connect(node.gain);
            // Litt av hver side går over på den andre. Hvor lite, avgjør bredden.
            node.connect(across[side][0]);
            node.connect(across[side][1]);
            return node;
        });
    });
    const waves = tableWaves(ctx, Math.round(values.bolge)).slice(first, final + 1);
    for (let v = 0; v < voices; v++) {
        const place = voices === 1 ? 0 : (2 * v) / (voices - 1) - 1;
        const cents = place * values.spredning ** 1.5 * 90;
        waves.forEach((wave, i) => {
            const node = osc(frequency, cents);
            node.setPeriodicWave(wave);
            reach.connect(node.frequency);
            // Stemmene legges annenhver til venstre og høyre. Den i midten går til begge.
            if (place <= 0) node.connect(faders[i][0]);
            if (place >= 0) node.connect(faders[i][1]);
        });
    }
    const hiss = ctx.createBufferSource();
    hiss.buffer = getNoise();
    hiss.loop = true;
    const air = gain();
    tap('stoy', air.gain);
    hiss.connect(air);
    air.connect(sides, 0, 0);
    air.connect(sides, 0, 1);
    hiss.start(when);
    sources.push(hiss);

    const gate = gain(1);
    const filtered = addFilter(ctx, sides, open, values);
    // Pulsen på volumet: full styrke på toppen av formen, og stille i bunnen når knotten er på fullt.
    amount(soft, 'p_volum').connect(gate.gain);
    const less = gain(-1);
    signals.p_volum.connect(less).connect(gate.gain);
    links.push(() => signals.p_volum.disconnect(less));

    const top = env.gain * (0.3 + 0.7 * vel);
    const amp = gain();
    const shapeAmp = (param: AudioParam, size: number, quick = 1) => {
        param.setValueAtTime(0, when);
        param.setTargetAtTime(size, when, Math.max(0.0008, (attack / 3) * quick));
        if (env.sustain < 1) {
            param.setTargetAtTime(size * env.sustain, when + attack, env.decay / 2);
        }
    };
    shapeAmp(amp.gain, top);
    filtered.connect(gate).connect(amp).connect(rack.bus);

    const deep = osc(pitch < 40 ? frequency : frequency / 2, 0);
    const deepLevel = gain();
    tap('sub', deepLevel.gain);
    const deepAmp = gain();
    // Suben starter et par millisekunder mykere, så den ikke klikker.
    shapeAmp(deepAmp.gain, 0.4 + 0.6 * vel, 2);
    deep.connect(deepLevel).connect(deepAmp).connect(rack.sub);

    sources[0].onended = () => {
        amp.disconnect();
        deepAmp.disconnect();
        links.forEach((unlink) => unlink());
    };

    const end = (time: number, length: number) => {
        const at = Math.max(time, when + 0.005);
        [amp, deepAmp].forEach(({ gain: param }) => {
            param.cancelScheduledValues(at);
            param.setTargetAtTime(0, at, length);
        });
        sources.forEach((source) => source.stop(at + length * 7 + 0.02));
    };
    let choked = false;
    const mine: Last = {
        pitch,
        end: Infinity,
        choke: (time) => {
            choked = true;
            end(time, 0.004);
        },
    };
    rack.last = mine;
    return (time) => {
        // Den neste tonen kan alt ha tatt over.
        if (choked) return;
        mine.end = time;
        end(time, release);
    };
}

function addFilter(
    ctx: BaseAudioContext,
    input: AudioNode,
    open: AudioNode,
    values: Record<string, number>
): AudioNode {
    const type = Math.round(values.filter);
    const { spiss } = values;
    const biquad = (kind: BiquadFilterType, base: number, q: number) => {
        const node = ctx.createBiquadFilter();
        node.type = kind;
        node.frequency.automationRate = 'k-rate';
        node.detune.automationRate = 'k-rate';
        node.frequency.value = base;
        node.Q.value = q;
        return node;
    };
    const scaled = (size: number) => {
        const node = ctx.createGain();
        node.gain.value = size;
        open.connect(node);
        return node;
    };
    if (type === 4) {
        const out = ctx.createGain();
        const body = ctx.createGain();
        body.gain.value = 0.12;
        input.connect(body).connect(out);
        MOUTH.forEach((curveOf, i) => {
            const top = biquad('bandpass', 200, 3 + spiss * 9);
            const where = ctx.createWaveShaper();
            where.curve = curveOf;
            const cents = ctx.createGain();
            cents.gain.value = 6000;
            open.connect(where).connect(cents).connect(top.detune);
            const level = ctx.createGain();
            level.gain.value = [1.7, 1.5, 1.1][i] * (1 + spiss);
            input.connect(top).connect(level).connect(out);
        });
        return out;
    }
    if (type === 5) {
        const out = ctx.createGain();
        out.gain.value = 0.75;
        const where = ctx.createWaveShaper();
        where.curve = COMB;
        const span = ctx.createGain();
        span.gain.value = 0.01;
        open.connect(where).connect(span);
        input.connect(out);
        let node = input;
        // To kammer etter hverandre når spissen er oppe.
        [1, 2].forEach((times) => {
            const line = ctx.createDelay(0.05);
            line.delayTime.value = 0;
            const part = ctx.createGain();
            part.gain.value = times === 1 ? 0.9 : spiss * 0.9;
            span.connect(line.delayTime);
            node = node.connect(line);
            node.connect(part).connect(out);
        });
        return out;
    }
    const cents = scaled(10560);
    if (type === 6) {
        return [1, 2.1, 4.3, 8.5].reduce<AudioNode>((node, up) => {
            const hole = biquad('notch', 40 * up, 1.6 - spiss * 1.1);
            cents.connect(hole.detune);
            return node.connect(hole);
        }, input);
    }
    const kind = (['lowpass', 'lowpass', 'bandpass', 'highpass'] as const)[type] ?? 'lowpass';
    const first = biquad(kind, 40, type === 2 ? 0.6 + spiss * 7 : 0.5 + spiss * 17);
    cents.connect(first.detune);
    input.connect(first);
    if (type !== 1) return first;
    const second = biquad('lowpass', 40, 0.5 + spiss * 3);
    cents.connect(second.detune);
    return first.connect(second);
}
