import { Effects, soft } from './effects';
import { ECHO_BEATS, INDEX, LFO_POINTS, LFO_RATES, PARAMS, filterHertz } from './spec';
import { FRAME_LENGTH, FRAMES, MIP_AT, MIP_SIZES, TOP_HARMONIC } from './layout';

/* Lyden i Prisme. Kjører på nettleserens lydtråd og regner ut hver eneste prøve selv.
   Kurver og koblinger regnes ut 1500 ganger i sekundet, resten for hver prøve. */

declare const sampleRate: number;
declare const currentTime: number;
declare class AudioWorkletProcessor {
    port: MessagePort;
}
declare function registerProcessor(name: string, processor: unknown): void;

const TAU = Math.PI * 2;
const CHUNK = 32;
const MAX_VOICES = 16;
const MAX_UNISON = 9;
const COUNT = PARAMS.length;
const MIN = Float32Array.from(PARAMS, (p) => p.min);
const MAX = Float32Array.from(PARAMS, (p) => p.max);
const MOVES = PARAMS.map((p) => p.moves);
const I = INDEX;
/** Kildene i samme rekkefølge som SOURCES. */
const SOURCE_COUNT = 12;

/** Bølgetabellene deles av alle Prisme-sporene. */
const tables = new Map<number, Float32Array>();

type Message =
    { kind: 'watch'; on: boolean } | { kind: 'ping'; id: number } | { kind: 'end' } | Event_;
type Event_ =
    | {
          kind: 'set';
          time: number;
          values: Float32Array<ArrayBuffer>;
          /** Kilde, mål og størrelse etter hverandre. */
          links: Float32Array<ArrayBuffer>;
          shapes: Float32Array<ArrayBuffer>;
          bpm: number;
      }
    | { kind: 'on'; time: number; id: number; pitch: number; vel: number; pulse: number }
    | { kind: 'off'; time: number; id: number };

const envTime = (v: number) => 0.001 + v * v * v * 9;

/** En kurve med anslag, fall, hold og slipp. */
class Envelope {
    level = 0;
    stage = 0;
    start() {
        this.stage = 1;
    }
    stop() {
        this.stage = 3;
    }
    step(a: number, d: number, s: number, r: number): number {
        if (this.stage === 1) {
            this.level += CHUNK / (envTime(a) * sampleRate);
            if (this.level >= 1) {
                this.level = 1;
                this.stage = 2;
            }
        } else if (this.stage === 2) {
            this.level +=
                (s - this.level) * (1 - Math.exp((-4 * CHUNK) / (envTime(d) * sampleRate)));
        } else if (this.stage === 3) {
            this.level *= Math.exp((-5 * CHUNK) / (envTime(r) * sampleRate));
        }
        return this.level;
    }
}

class Voice {
    id = -1;
    active = false;
    held = false;
    born = 0;
    pitch = 60;
    now = 60;
    vel = 0;
    slump = 0;
    pulse = -1;
    fading = 1;
    stolen = false;
    env = [new Envelope(), new Envelope(), new Envelope()];
    lfo = [0, 0, 0];
    smooth = [0, 0, 0];
    phase = new Float64Array(MAX_UNISON * 2);
    sub = 0;
    amp = 0;
    gains = new Float32Array(8);
    cut = 0;
    z = new Float64Array(16);
    comb: Float32Array | null = null;
    combAt = 0;
    values = new Float32Array(COUNT);
    sources = new Float32Array(SOURCE_COUNT);
    fresh = true;
}

/** Formantene i vokalfilteret: A, E, I, O, U. */
const MOUTH = [
    [350, 700, 2300],
    [430, 850, 2500],
    [760, 1200, 2600],
    [540, 1850, 2600],
    [300, 2300, 3100],
];

const buffers = () => new Float32Array(CHUNK);
const aL = buffers();
const aR = buffers();
const bL = buffers();
const bR = buffers();
const fL = buffers();
const fR = buffers();
const dL = buffers();
const dR = buffers();

let seed = 22222;
const random = () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
};
const noise = () => random() * 2 - 1;

/** Hvor mye lysere bøyingen gjør bølgen. Avgjør hvor mange overtoner det er plass til. */
const reach = (type: number, w: number) => {
    if (type === 1) return 1 + w * 7;
    if (type === 2) return 1 + w * 5;
    if (type === 3) return 1 / (1 - w * 0.8);
    if (type === 4) return 1 + w;
    if (type === 6) return 1 + w * 1.5;
    return 1;
};

interface Osc {
    on: boolean;
    table: Float32Array | undefined;
    form: number;
    voices: number;
    spread: number;
    width: number;
    warp: number;
    amount: number;
    pitch: number;
}

/** Fyller L og R med bølgen, så mange stemmer som er valgt. `mod` er den andre bølgekilden. */
function renderOsc(
    osc: Osc,
    phase: Float64Array,
    at: number,
    outL: Float32Array,
    outR: Float32Array,
    mod: Float32Array
) {
    outL.fill(0);
    outR.fill(0);
    const { table, voices, warp, amount: w } = osc;
    if (!osc.on || !table) return;
    const hertz = 440 * 2 ** ((osc.pitch - 69) / 12);
    const place = osc.form * (FRAMES - 1);
    const frame = Math.min(FRAMES - 2, Math.floor(place));
    const blend = place - frame;
    const loud = 1 / Math.sqrt(voices);
    const wide = osc.spread ** 1.7 * 75;
    const bent = warp !== 0 && (w > 0.0005 || warp === 7);
    const knee = 0.5 - 0.47 * w;
    const under = 0.5 / knee;
    const above = 0.5 / (1 - knee);
    const squeeze = 1 / (1 - w * 0.94);
    const stairs = 2 ** (6.5 - w * 5.5);
    const push = w * w * 1.6;
    for (let u = 0; u < voices; u++) {
        const spot = voices === 1 ? 0 : (2 * u) / (voices - 1) - 1;
        const step = (hertz * 2 ** ((spot * wide) / 1200)) / sampleRate;
        if (step >= 0.5) continue;
        // De ytterste stemmene går ut til sidene, og de innerste bytter plass.
        const side = (Math.abs(spot) > 0.55 ? spot : -spot) * osc.width;
        const gl = Math.cos((side + 1) * 0.25 * Math.PI) * 1.414 * loud;
        const gr = Math.sin((side + 1) * 0.25 * Math.PI) * 1.414 * loud;
        const need = Math.log2(TOP_HARMONIC * 2.1 * step * (bent ? reach(warp, w) : 1));
        const mip = Math.min(MIP_SIZES.length - 1, Math.max(0, Math.ceil(need)));
        const size = MIP_SIZES[mip];
        const low = frame * FRAME_LENGTH + MIP_AT[mip];
        const high = low + FRAME_LENGTH;
        let p = phase[at + u];
        for (let i = 0; i < CHUNK; i++) {
            let q = p;
            let gain = 1;
            if (bent) {
                if (warp === 1) {
                    q = p * (1 + w * 7);
                    q -= Math.floor(q);
                    // En myk kant der bølgen starter på nytt.
                    if (p > 0.96) gain = (1 - p) * 25;
                } else if (warp === 2) q = p < knee ? p * under : 0.5 + (p - knee) * above;
                else if (warp === 3) q = Math.min(0.99999, p * squeeze);
                else if (warp === 4) {
                    const fold = p < 0.5 ? p * 2 : 2 - p * 2;
                    q = Math.min(0.99999, p + (fold - p) * w);
                } else if (warp === 5) q = Math.floor(p * stairs) / stairs;
                else if (warp === 6) {
                    q = p + mod[i] * push;
                    q -= Math.floor(q);
                } else gain = 1 - w + w * mod[i] * 2.6;
            }
            const x = q * size;
            const n = x | 0;
            const f = x - n;
            const one = table[low + n];
            const two = table[high + n];
            const s1 = one + (table[low + n + 1] - one) * f;
            const s2 = two + (table[high + n + 1] - two) * f;
            const y = (s1 + (s2 - s1) * blend) * gain;
            outL[i] += y * gl;
            outR[i] += y * gr;
            p += step;
            if (p >= 1) p -= 1;
        }
        phase[at + u] = p;
    }
}

class Prisme extends AudioWorkletProcessor {
    base = new Float32Array(COUNT);
    goal = new Float32Array(COUNT);
    links = new Float32Array(0);
    shapes = new Float32Array(LFO_POINTS * 3);
    bpm = 120;
    voices: Voice[] = Array.from({ length: MAX_VOICES }, () => new Voice());
    events: Event_[] = [];
    /** Toner som holdes nede når synthen spiller én om gangen. */
    stack: { id: number; pitch: number }[] = [];
    lastPitch = -1;
    lastEnd = -1;
    free = [0, 0, 0];
    lead: Voice | null = null;
    fx = new Effects(sampleRate);
    global = new Float32Array(COUNT);
    ready = false;
    born = 0;
    quiet = 0;
    dead = false;
    watched = false;
    since = 0;
    pink = new Float64Array(8);
    wind = new Float64Array(6);
    dc = new Float64Array(4);
    out = -1;

    constructor() {
        super();
        this.port.onmessage = ({ data }: MessageEvent<Message>) => {
            if (data.kind === 'watch') this.watched = data.on;
            else if (data.kind === 'ping') this.port.postMessage({ kind: 'pong', id: data.id });
            else if (data.kind === 'end') this.dead = true;
            else {
                // Sorteres etter tid. De fleste kommer sist.
                let i = this.events.length;
                while (i > 0 && this.events[i - 1].time > data.time) i -= 1;
                this.events.splice(i, 0, data);
            }
        };
    }

    handle(event: Event_) {
        if (event.kind === 'set') {
            this.goal = event.values;
            this.links = event.links;
            this.shapes = event.shapes;
            this.bpm = event.bpm;
            if (!this.ready) this.base.set(event.values);
            this.ready = true;
        } else if (event.kind === 'on') this.noteOn(event);
        else this.noteOff(event.id);
    }

    noteOn({ id, pitch, vel, pulse, time }: Extract<Event_, { kind: 'on' }>) {
        const mono = Math.round(this.goal[I.mono]);
        const sounding = mono > 0 ? this.voices.find((v) => v.active && !v.stolen) : undefined;
        if (mono > 0) this.stack.push({ id, pitch });
        const near = this.lastPitch >= 0 && time - this.lastEnd < 0.12;
        const from = near || sounding ? this.lastPitch : pitch;
        this.lastPitch = pitch;
        this.lastEnd = Infinity;
        if (sounding) {
            const tied = mono === 2 && sounding.held;
            Object.assign(sounding, { id, pitch, vel, pulse, held: true });
            if (!tied) this.strike(sounding, false);
            this.lead = sounding;
            return;
        }
        let voice = this.voices.find((v) => !v.active);
        // Er alle opptatt, må den eldste som er sluppet, vike.
        voice ??= [...this.voices].sort(
            (a, b) => Number(a.held) - Number(b.held) || a.born - b.born
        )[0];
        Object.assign(voice, { id, pitch, vel, pulse, held: true, stolen: false, fading: 1 });
        voice.now = this.goal[I.glid] > 0.01 ? from : pitch;
        this.strike(voice, true);
        this.lead = voice;
    }

    strike(voice: Voice, clean: boolean) {
        voice.active = true;
        voice.born = this.born++;
        voice.slump = noise();
        voice.env.forEach((env) => {
            if (clean) env.level = 0;
            env.start();
        });
        voice.lfo.fill(0);
        if (!clean) return;
        voice.fresh = true;
        voice.amp = 0;
        voice.sub = 0;
        voice.z.fill(0);
        voice.comb?.fill(0);
        voice.smooth.fill(-1);
        // Én stemme starter likt hver gang, så bassen treffer hardt. Flere stemmer sprer seg.
        ['a', 'b'].forEach((x, o) => {
            const many = this.goal[I[`${x}_stem`]] > 1;
            for (let u = 0; u < MAX_UNISON; u++) {
                voice.phase[o * MAX_UNISON + u] = many ? random() : 0;
            }
        });
    }

    noteOff(id: number) {
        const mono = Math.round(this.goal[I.mono]) > 0;
        this.stack = this.stack.filter((note) => note.id !== id);
        const voice = this.voices.find((v) => v.active && v.held && v.id === id);
        if (!voice) return;
        const back = mono ? this.stack[this.stack.length - 1] : undefined;
        if (back) {
            Object.assign(voice, back);
            this.lastPitch = back.pitch;
            return;
        }
        voice.held = false;
        voice.env.forEach((env) => env.stop());
        this.lastEnd = currentTime;
    }

    shapeAt(n: number, phase: number): number {
        const at = Math.min(0.99999, phase) * LFO_POINTS;
        const i = Math.floor(at);
        const a = this.shapes[n * LFO_POINTS + i];
        const b = this.shapes[n * LFO_POINTS + ((i + 1) % LFO_POINTS)];
        return Math.abs(a - b) > 0.25 ? a : a + (b - a) * (at - i);
    }

    /** Verdien på alle knottene for én tone, med det som beveger dem. */
    move(values: Float32Array, sources: Float32Array) {
        values.set(this.base);
        const { links } = this;
        for (let i = 0; i < links.length; i += 3) {
            const to = links[i + 1];
            values[to] += sources[links[i]] * links[i + 2] * (MAX[to] - MIN[to]);
        }
        for (let i = 0; i < links.length; i += 3) {
            const to = links[i + 1];
            values[to] = Math.min(MAX[to], Math.max(MIN[to], values[to]));
        }
    }

    step(voice: Voice) {
        const { base } = this;
        const s = voice.sources;
        const env = (n: number) =>
            voice.env[n - 1].step(
                base[I[`e${n}_a`]],
                base[I[`e${n}_d`]],
                base[I[`e${n}_s`]],
                base[I[`e${n}_r`]]
            );
        const level = env(1);
        s[0] = env(2);
        s[1] = env(3);
        for (let n = 0; n < 3; n++) {
            const mode = Math.round(base[I.l1_modus + n * 2]);
            const fixed = n === 0 && voice.pulse >= 0;
            const beats = fixed ? voice.pulse : LFO_RATES[Math.round(base[I.l1_fart + n * 2])];
            voice.lfo[n] += (CHUNK / sampleRate) * (this.bpm / 60 / beats);
            if (mode === 2) voice.lfo[n] = Math.min(1, voice.lfo[n]);
            else if (voice.lfo[n] >= 1) voice.lfo[n] %= 1;
            const raw = this.shapeAt(n, mode === 1 && !fixed ? this.free[n] : voice.lfo[n]);
            voice.smooth[n] =
                voice.smooth[n] < 0 ? raw : voice.smooth[n] + (raw - voice.smooth[n]) * 0.42;
            s[2 + n] = voice.smooth[n];
        }
        s[5] = voice.vel;
        s[6] = (voice.pitch - 60) / 36;
        s[7] = voice.slump;
        for (let n = 0; n < 4; n++) s[8 + n] = base[I.m1 + n];
        this.move(voice.values, s);
        return level;
    }

    osc(voice: Voice, x: 'a' | 'b'): Osc {
        const v = voice.values;
        const o = I[`${x}_pa`];
        return {
            on: v[o] > 0.5,
            table: tables.get(Math.round(v[o + 1])),
            form: v[o + 2],
            pitch:
                voice.now +
                v[I.tone] * 24 +
                Math.round(v[o + 3]) * 12 +
                Math.round(v[o + 4]) +
                v[o + 5],
            voices: Math.min(MAX_UNISON, Math.max(1, Math.round(v[o + 6]))),
            spread: v[o + 7],
            width: v[o + 8],
            warp: Math.round(v[o + 9]),
            amount: v[o + 10],
        };
    }

    /** Legger en lyd til filteret eller rett ut, med myk overgang når styrken endres. */
    send(voice: Voice, slot: number, l: Float32Array, r: Float32Array, gain: number, side: number) {
        const filtered = this.base[I.f_pa] > 0.5 && this.base[I.f_a + (slot >> 1)] > 0.5;
        const [outL, outR] = filtered ? [fL, fR] : [dL, dR];
        const gl = gain * Math.min(1, 1 - side);
        const gr = gain * Math.min(1, 1 + side);
        let a = voice.fresh ? gl : voice.gains[slot];
        let b = voice.fresh ? gr : voice.gains[slot + 1];
        const stepA = (gl - a) / CHUNK;
        const stepB = (gr - b) / CHUNK;
        for (let i = 0; i < CHUNK; i++) {
            outL[i] += l[i] * a;
            outR[i] += r[i] * b;
            a += stepA;
            b += stepB;
        }
        voice.gains[slot] = gl;
        voice.gains[slot + 1] = gr;
    }

    fillNoise(type: number, l: Float32Array, r: Float32Array) {
        const { pink, wind } = this;
        for (let c = 0; c < 2; c++) {
            const out = c === 0 ? l : r;
            const o = c * 4;
            for (let i = 0; i < CHUNK; i++) {
                const white = noise();
                if (type === 0) out[i] = white * 0.5;
                else if (type === 3) out[i] = random() > 0.9985 ? white * 2.4 : white * 0.01;
                else {
                    pink[o] = 0.997 * pink[o] + white * 0.03;
                    pink[o + 1] = 0.96 * pink[o + 1] + white * 0.075;
                    pink[o + 2] = 0.6 * pink[o + 2] + white * 0.2;
                    const p = pink[o] * 2 + pink[o + 1] * 1.4 + pink[o + 2] * 0.7 + white * 0.06;
                    if (type === 1) out[i] = p * 0.6;
                    else {
                        // Vind: en smal topp som vandrer langsomt.
                        const k = c * 3;
                        if (i === 0) wind[k + 2] += noise() * 0.06 - wind[k + 2] * 0.004;
                        const g = 0.05 * 2 ** (wind[k + 2] * 1.6);
                        const high = p - wind[k + 1] - 0.12 * wind[k];
                        wind[k] += g * high;
                        wind[k + 1] += g * wind[k];
                        out[i] = soft(wind[k] * 1.1);
                    }
                }
            }
        }
    }

    filter(voice: Voice) {
        const v = voice.values;
        const { z } = voice;
        const type = Math.round(v[I.f_type]);
        const res = v[I.f_spiss];
        const wet = v[I.f_miks];
        const push = 1 + v[I.f_driv] ** 1.5 * 14;
        const trim = push ** -0.62;
        const follow = (this.base[I.f_folg] * (voice.now - 60)) / 120;
        const cut = Math.min(1, Math.max(0, v[I.f_apning] + follow));
        const from = voice.fresh ? cut : voice.cut;
        voice.cut = cut;
        const angle = (x: number) =>
            Math.tan(Math.PI * Math.min(0.46, filterHertz(x) / sampleRate));

        if (type === 7) return this.combed(voice, cut, res, push, trim, wet);
        if (type === 8) {
            const at = cut * (MOUTH.length - 1);
            const low = Math.min(MOUTH.length - 2, Math.floor(at));
            const k = 0.34 - res * 0.26;
            const g = [0, 1, 2].map((n) => {
                const f = MOUTH[low][n] + (MOUTH[low + 1][n] - MOUTH[low][n]) * (at - low);
                return Math.tan((Math.PI * f) / sampleRate);
            });
            for (let c = 0; c < 2; c++) {
                const data = c === 0 ? fL : fR;
                for (let i = 0; i < CHUNK; i++) {
                    const x = soft(data[i] * push) * trim;
                    let y = x * 0.1;
                    for (let n = 0; n < 3; n++) {
                        const o = c * 6 + n * 2;
                        const a1 = 1 / (1 + g[n] * (g[n] + k));
                        const v3 = x - z[o + 1];
                        const v1 = a1 * z[o] + g[n] * a1 * v3;
                        const v2 = z[o + 1] + g[n] * v1;
                        z[o] = 2 * v1 - z[o];
                        z[o + 1] = 2 * v2 - z[o + 1];
                        y += v1 * k * [2.6, 2.3, 1.7][n];
                    }
                    data[i] += (y - data[i]) * wet;
                }
            }
            return;
        }

        const steep = type === 1 || type === 2 || type === 4;
        const fat = type === 2;
        const k = 2 - res * 1.94;
        const k2 = 1.55 - res * 0.5;
        let g = angle(from);
        const step = (angle(cut) - g) / CHUNK;
        for (let i = 0; i < CHUNK; i++) {
            g += step;
            const a1 = 1 / (1 + g * (g + k));
            const b1 = 1 / (1 + g * (g + k2));
            for (let c = 0; c < 2; c++) {
                const data = c === 0 ? fL : fR;
                const o = c * 4;
                const dry = data[i];
                const x = push > 1.001 || fat ? soft(dry * push * (fat ? 1.5 : 1)) * trim : dry;
                const v3 = x - z[o + 1];
                const v1 = a1 * z[o] + g * a1 * v3;
                const v2 = z[o + 1] + g * v1;
                z[o] = 2 * v1 - z[o];
                z[o + 1] = 2 * v2 - z[o + 1];
                if (fat) z[o] = soft(z[o] * 0.8) * 1.25;
                let y = v2;
                if (type === 3 || type === 4) y = x - k * v1 - v2;
                else if (type === 5) y = v1 * (0.6 + k * 0.4);
                else if (type === 6) y = x - k * v1;
                if (steep) {
                    const w3 = y - z[o + 3];
                    const w1 = b1 * z[o + 2] + g * b1 * w3;
                    const w2 = z[o + 3] + g * w1;
                    z[o + 2] = 2 * w1 - z[o + 2];
                    z[o + 3] = 2 * w2 - z[o + 3];
                    y = type === 4 ? y - k2 * w1 - w2 : w2;
                }
                data[i] = dry + (y - dry) * wet;
            }
        }
    }

    combed(voice: Voice, cut: number, res: number, push: number, trim: number, wet: number) {
        const size = 4096;
        voice.comb ??= new Float32Array(size * 2);
        const { comb } = voice;
        const delay = Math.min(size - 3, Math.max(2, sampleRate / filterHertz(cut)));
        const whole = Math.floor(delay);
        const part = delay - whole;
        const back = 0.3 + res * 0.66;
        for (let i = 0; i < CHUNK; i++) {
            voice.combAt = (voice.combAt + 1) & (size - 1);
            for (let c = 0; c < 2; c++) {
                const data = c === 0 ? fL : fR;
                const o = c * size;
                const x = soft(data[i] * push) * trim;
                const a = comb[o + ((voice.combAt - whole) & (size - 1))];
                const b = comb[o + ((voice.combAt - whole - 1) & (size - 1))];
                const y = x + (a + (b - a) * part) * back;
                comb[o + voice.combAt] = soft(y);
                data[i] += (y * 0.7 - data[i]) * wet;
            }
        }
    }

    play(voice: Voice, left: Float32Array, right: Float32Array, at: number) {
        const level = this.step(voice);
        const v = voice.values;
        const glid = v[I.glid];
        voice.now +=
            (voice.pitch - voice.now) *
            (glid > 0.01 ? 1 - Math.exp(-CHUNK / (sampleRate * (0.002 + glid ** 2 * 0.3))) : 1);
        [fL, fR, dL, dR].forEach((data) => data.fill(0));

        const a = this.osc(voice, 'a');
        const b = this.osc(voice, 'b');
        // Den som bøyes av den andre, må regnes ut sist.
        if (a.warp >= 6) {
            renderOsc(b, voice.phase, MAX_UNISON, bL, bR, aL);
            renderOsc(a, voice.phase, 0, aL, aR, bL);
        } else {
            renderOsc(a, voice.phase, 0, aL, aR, bL);
            renderOsc(b, voice.phase, MAX_UNISON, bL, bR, aL);
        }
        if (a.on) this.send(voice, 0, aL, aR, v[I.a_niva] ** 1.6, v[I.a_side]);
        if (b.on) this.send(voice, 2, bL, bR, v[I.b_niva] ** 1.6, v[I.b_side]);
        if (v[I.sub_niva] > 0.001 || voice.gains[4] > 0.001) {
            const form = Math.round(v[I.sub_form]);
            const pitch = voice.now + v[I.tone] * 24 + Math.round(v[I.sub_okt]) * 12;
            const step = (440 * 2 ** ((pitch - 69) / 12)) / sampleRate;
            for (let i = 0; i < CHUNK; i++) {
                const s = Math.sin(TAU * voice.sub);
                aL[i] = aR[i] =
                    form === 0 ? s * 0.5 : form === 1 ? Math.asin(s) * 0.36 : soft(s * 5) * 0.34;
                voice.sub += step;
                if (voice.sub >= 1) voice.sub -= 1;
            }
            this.send(voice, 4, aL, aR, v[I.sub_niva] ** 1.6, 0);
        }
        if (v[I.stoy_niva] > 0.001 || voice.gains[6] > 0.001) {
            this.fillNoise(Math.round(v[I.stoy_type]), aL, aR);
            this.send(voice, 6, aL, aR, v[I.stoy_niva] ** 1.8, 0);
        }
        if (this.base[I.f_pa] > 0.5) this.filter(voice);

        if (voice.stolen) voice.fading *= 0.6;
        const top = level * (0.35 + 0.65 * voice.vel) * v[I.volum] ** 1.6 * voice.fading;
        const step = (top - voice.amp) / CHUNK;
        for (let i = 0; i < CHUNK; i++) {
            voice.amp += step;
            left[at + i] += (fL[i] + dL[i]) * voice.amp;
            right[at + i] += (fR[i] + dR[i]) * voice.amp;
        }
        voice.fresh = false;
        const over = voice.env[0].stage === 3 || this.base[I.e1_s] < 0.001;
        if (voice.env[0].stage > 1 && over && level < 0.0002) voice.active = false;
    }

    process(_: Float32Array[][], [output]: Float32Array[][]): boolean {
        if (this.dead) return false;
        const left = output[0];
        const right = output[1] ?? output[0];
        const n = left.length;
        for (let at = 0; at < n; at += CHUNK) {
            const now = currentTime + at / sampleRate;
            const until = now + CHUNK / sampleRate / 2;
            while (this.events.length > 0 && this.events[0].time <= until) {
                this.handle(this.events.shift()!);
            }
            if (!this.ready) continue;
            const { base, goal } = this;
            for (let i = 0; i < COUNT; i++) {
                base[i] = MOVES[i] ? base[i] + (goal[i] - base[i]) * 0.12 : goal[i];
            }
            for (let k = 0; k < 3; k++) {
                const beats = LFO_RATES[Math.round(base[I.l1_fart + k * 2])];
                this.free[k] = (this.free[k] + (CHUNK / sampleRate) * (this.bpm / 60 / beats)) % 1;
            }
            let any = false;
            for (const voice of this.voices) {
                if (!voice.active) continue;
                any = true;
                this.play(voice, left, right, at);
            }
            if (any) this.quiet = 0;
            else if (this.quiet > sampleRate * 0.4) continue;
            // Effektene følger den siste tonen, eller bare makroene når det er stille.
            if (this.lead) {
                for (let k = 0; k < 4; k++) this.lead.sources[8 + k] = base[I.m1 + k];
                this.move(this.global, this.lead.sources);
            } else this.global.set(base);
            const g = this.global;
            this.fx.run(left, right, at, at + CHUNK, {
                vreng: g[I.x_vreng],
                vrengtype: Math.round(g[I.x_vrengtype]),
                press: g[I.x_press],
                kor: g[I.x_kor],
                ekko: g[I.x_ekko],
                ekkotid: (ECHO_BEATS[Math.round(g[I.x_ekkotid])] * 60) / this.bpm,
                igjen: g[I.x_ekkoigjen],
                rom: g[I.x_rom],
                storrelse: g[I.x_romstr],
            });
            // Noen bøyinger dytter bølgen til én side. Det høres ikke, men stjeler plass i miksen.
            const { dc } = this;
            const loud = 4 * g[I.ut] ** 2;
            if (this.out < 0) this.out = loud;
            const grow = (loud - this.out) / CHUNK;
            let top = 0;
            for (let i = at; i < at + CHUNK; i++) {
                const [x, y] = [left[i], right[i]];
                dc[1] = x - dc[0] + 0.9993 * dc[1];
                dc[3] = y - dc[2] + 0.9993 * dc[3];
                dc[0] = x;
                dc[2] = y;
                this.out += grow;
                left[i] = dc[1] * this.out;
                right[i] = dc[3] * this.out;
                top = Math.max(top, Math.abs(left[i]), Math.abs(right[i]));
            }
            if (!Number.isFinite(top)) {
                // Noe har løpt løpsk. Start effektene på nytt i stedet for å sende støy ut.
                this.fx = new Effects(sampleRate);
                dc.fill(0);
                left.fill(0);
                right.fill(0);
                this.voices.forEach((voice) => (voice.active = false));
            }
            this.quiet = any || top > 0.00003 ? 0 : this.quiet + CHUNK;
        }
        this.since += n;
        if (this.watched && this.since > sampleRate / 30) {
            this.since = 0;
            const { lead } = this;
            this.port.postMessage({
                kind: 'look',
                on: lead?.active ?? false,
                values: lead ? lead.values : this.base,
                lfo: lead?.active
                    ? [0, 1, 2].map((k) =>
                          Math.round(this.base[I.l1_modus + k * 2]) === 1
                              ? this.free[k]
                              : lead.lfo[k]
                      )
                    : this.free,
                env: lead ? lead.env.map((env) => env.level) : [0, 0, 0],
            });
        }
        return true;
    }
}

/** Tar imot bølgetabellene. Det finnes én slik for hele lydtråden. */
class Tables extends AudioWorkletProcessor {
    constructor() {
        super();
        this.port.onmessage = ({ data }: MessageEvent<{ id: number; data?: Float32Array }>) => {
            if (data.data) tables.set(data.id, data.data);
            else this.port.postMessage(data.id);
        };
    }
    process() {
        return true;
    }
}

registerProcessor('prisme-tabeller', Tables);
registerProcessor('prisme', Prisme);
