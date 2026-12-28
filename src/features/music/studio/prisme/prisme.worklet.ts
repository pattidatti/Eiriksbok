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

/** Hvor langt de tre kurvene går i ett steg: anslag, fall og slipp. Likt for alle stemmene. */
const ENV = new Float64Array(9);
const HOLD_AT = [I.e1_s, I.e2_s, I.e3_s];
const ENV_SEEN = new Float32Array(9).fill(-1);
const ENV_KNOBS = [
    [I.e1_a, I.e1_d, I.e1_r],
    [I.e2_a, I.e2_d, I.e2_r],
    [I.e3_a, I.e3_d, I.e3_r],
].flat();
function readEnvelopes(base: Float32Array) {
    for (let i = 0; i < 9; i++) {
        const v = base[ENV_KNOBS[i]];
        if (v === ENV_SEEN[i]) continue;
        ENV_SEEN[i] = v;
        const part = CHUNK / (envTime(v) * sampleRate);
        ENV[i] = i % 3 === 0 ? part : i % 3 === 1 ? 1 - Math.exp(-4 * part) : Math.exp(-5 * part);
    }
}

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
    step(n: number, hold: number): number {
        if (this.stage === 1) {
            this.level += ENV[n];
            if (this.level >= 1) {
                this.level = 1;
                this.stage = 2;
            }
        } else if (this.stage === 2) {
            this.level += (hold - this.level) * ENV[n + 1];
        } else if (this.stage === 3) {
            this.level *= ENV[n + 2];
        }
        return this.level;
    }
}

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
const newOsc = (): Osc => ({
    on: false,
    table: undefined,
    form: 0,
    voices: 1,
    spread: 0,
    width: 0,
    warp: 0,
    amount: 0,
    pitch: 60,
});

/** Tonehøyden og plassen til hver av de unisone stemmene. Regnes ut når knottene endres. */
interface Spread {
    voices: number;
    spread: number;
    width: number;
    ratio: Float64Array;
    left: Float64Array;
    right: Float64Array;
    /** Når formen står stille, ligger bølgen ferdig blandet her. */
    pitch: number;
    hertz: number;
    flat: Float32Array | null;
    table: Float32Array | undefined;
    place: number;
    mip: number;
    mixed: boolean;
}
const newSpread = (): Spread => ({
    voices: 0,
    spread: 0,
    width: 0,
    ratio: new Float64Array(MAX_UNISON),
    left: new Float64Array(MAX_UNISON),
    right: new Float64Array(MAX_UNISON),
    pitch: NaN,
    hertz: 0,
    flat: null,
    table: undefined,
    place: -1,
    mip: -1,
    mixed: false,
});

/** Potenser er dyre, og knottene står som regel stille. Her huskes det siste svaret på hver plass. */
class Powers {
    seen = new Float64Array(8).fill(NaN);
    kept = new Float64Array(8);
    of(slot: number, x: number, power: number): number {
        if (this.seen[slot] !== x) {
            this.seen[slot] = x;
            this.kept[slot] = x ** power;
        }
        return this.kept[slot];
    }
    /** Vinkelen filteret trenger for å stå på en åpning. */
    angle(cut: number): number {
        if (this.seen[7] !== cut) {
            this.seen[7] = cut;
            this.kept[7] = Math.tan(Math.PI * Math.min(0.46, filterHertz(cut) / sampleRate));
        }
        return this.kept[7];
    }
}

class Voice {
    powers = new Powers();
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
    spread = [newSpread(), newSpread()];
    oscs = [newOsc(), newOsc()];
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

/** Inn, midt og bunn for hver filtertype. Midten 1 betyr et bånd, og ganges med spissen ellers. */
const MIXES = [
    [0, 0, 1],
    [0, 0, 1],
    [0, 0, 1],
    [1, -1, -1],
    [1, -1, -1],
    [0, 1, 0],
    [1, -1, 0],
];

/** Formantene i vokalfilteret: A, E, I, O, U. */
const MOUTH = [
    [350, 700, 2300],
    [430, 850, 2500],
    [760, 1200, 2600],
    [540, 1850, 2600],
    [300, 2300, 3100],
];

const LOUD_MOUTH = [2.6, 2.3, 1.7];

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
    // Bare bitregning. Å dele med rest er mange ganger tregere.
    seed ^= seed << 13;
    seed ^= seed >>> 17;
    seed ^= seed << 5;
    return (seed >>> 0) / 4294967296;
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

function spreadOut({ voices, spread, width }: Osc, now: Spread) {
    if (now.voices === voices && now.spread === spread && now.width === width) return;
    Object.assign(now, { voices, spread, width });
    const loud = 1 / Math.sqrt(voices);
    const wide = spread ** 1.7 * 75;
    for (let u = 0; u < voices; u++) {
        const spot = voices === 1 ? 0 : (2 * u) / (voices - 1) - 1;
        // De ytterste stemmene går ut til sidene, og de innerste bytter plass.
        const side = (Math.abs(spot) > 0.55 ? spot : -spot) * width;
        now.ratio[u] = 2 ** ((spot * wide) / 1200);
        now.left[u] = Math.cos((side + 1) * 0.25 * Math.PI) * 1.414 * loud;
        now.right[u] = Math.sin((side + 1) * 0.25 * Math.PI) * 1.414 * loud;
    }
}

/** Hvor i bølgen hver prøve skal leses, og hvor sterk den er, når bølgen bøyes. */
const places = new Float64Array(CHUNK);
const sizes = new Float64Array(CHUNK);
function bend(warp: number, w: number, from: number, step: number, mod: Float32Array) {
    const knee = 0.5 - 0.47 * w;
    const under = 0.5 / knee;
    const above = 0.5 / (1 - knee);
    const squeeze = 1 / (1 - w * 0.94);
    const stairs = warp === 5 ? 2 ** (6.5 - w * 5.5) : 1;
    const push = w * w * 1.6;
    let p = from;
    for (let i = 0; i < CHUNK; i++) {
        let q = p;
        let gain = 1;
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
        places[i] = q;
        sizes[i] = gain;
        p += step;
        if (p >= 1) p -= 1;
    }
}

/** Blander de to nærmeste bølgene én gang, når formen er den samme som sist. */
function settle(
    now: Spread,
    table: Float32Array,
    place: number,
    mip: number,
    low: number,
    blend: number,
    size: number
) {
    if (now.table !== table || now.place !== place || now.mip !== mip) {
        now.table = table;
        now.place = place;
        now.mip = mip;
        now.mixed = false;
        return;
    }
    if (now.mixed) return;
    now.flat ??= new Float32Array(MIP_SIZES[0] + 1);
    for (let n = 0; n <= size; n++) {
        const one = table[low + n];
        now.flat[n] = one + (table[low + FRAME_LENGTH + n] - one) * blend;
    }
    now.mixed = true;
}

/** Fyller L og R med bølgen, så mange stemmer som er valgt. `mod` er den andre bølgekilden. */
function renderOsc(
    osc: Osc,
    phase: Float64Array,
    at: number,
    outL: Float32Array,
    outR: Float32Array,
    mod: Float32Array,
    spread: Spread
) {
    outL.fill(0);
    outR.fill(0);
    const { table, voices, warp, amount: w } = osc;
    if (!osc.on || !table) return;
    if (spread.pitch !== osc.pitch) {
        spread.pitch = osc.pitch;
        spread.hertz = 440 * 2 ** ((osc.pitch - 69) / 12);
    }
    const { hertz } = spread;
    const place = osc.form * (FRAMES - 1);
    const frame = Math.min(FRAMES - 2, Math.floor(place));
    const blend = place - frame;
    const bent = warp !== 0 && (w > 0.0005 || warp === 7);
    spreadOut(osc, spread);
    const { ratio, left, right } = spread;
    const lift = TOP_HARMONIC * 2.1 * (bent ? reach(warp, w) : 1);
    for (let u = 0; u < voices; u++) {
        const step = (hertz * ratio[u]) / sampleRate;
        if (step >= 0.5) continue;
        const gl = left[u];
        const gr = right[u];
        // En utgave med færre overtoner for hver oktav oppover, så ingenting folder seg.
        const need = lift * step;
        let mip = 0;
        for (let most = 1; need > most && mip < MIP_SIZES.length - 1; most *= 2) mip++;
        const size = MIP_SIZES[mip];
        const low = frame * FRAME_LENGTH + MIP_AT[mip];
        const high = low + FRAME_LENGTH;
        let p = phase[at + u];
        if (u === 0) settle(spread, table, place, mip, low, blend, size);
        const flat = spread.mixed && spread.mip === mip ? spread.flat : null;
        if (flat && !bent) {
            for (let i = 0; i < CHUNK; i++) {
                const x = p * size;
                const n = x | 0;
                const one = flat[n];
                const y = one + (flat[n + 1] - one) * (x - n);
                outL[i] += y * gl;
                outR[i] += y * gr;
                p += step;
                if (p >= 1) p -= 1;
            }
        } else if (bent) {
            bend(warp, w, p, step, mod);
            for (let i = 0; i < CHUNK; i++) {
                const x = places[i] * size;
                const n = x | 0;
                const f = x - n;
                const one = table[low + n];
                const two = table[high + n];
                const s1 = one + (table[low + n + 1] - one) * f;
                const s2 = two + (table[high + n + 1] - two) * f;
                const y = (s1 + (s2 - s1) * blend) * sizes[i];
                outL[i] += y * gl;
                outR[i] += y * gr;
                p += step;
                if (p >= 1) p -= 1;
            }
        } else {
            for (let i = 0; i < CHUNK; i++) {
                const x = p * size;
                const n = x | 0;
                const f = x - n;
                const one = table[low + n];
                const two = table[high + n];
                const s1 = one + (table[low + n + 1] - one) * f;
                const s2 = two + (table[high + n + 1] - two) * f;
                const y = s1 + (s2 - s1) * blend;
                outL[i] += y * gl;
                outR[i] += y * gr;
                p += step;
                if (p >= 1) p -= 1;
            }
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
    settled = false;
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
            this.settled = false;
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
        const { env } = voice;
        const level = env[0].step(0, base[HOLD_AT[0]]);
        s[0] = env[1].step(3, base[HOLD_AT[1]]);
        s[1] = env[2].step(6, base[HOLD_AT[2]]);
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

    osc(voice: Voice, n: 0 | 1): Osc {
        const v = voice.values;
        const o = n === 0 ? I.a_pa : I.b_pa;
        const osc = voice.oscs[n];
        osc.on = v[o] > 0.5;
        osc.table = tables.get(Math.round(v[o + 1]));
        osc.form = v[o + 2];
        osc.pitch =
            voice.now +
            v[I.tone] * 24 +
            Math.round(v[o + 3]) * 12 +
            Math.round(v[o + 4]) +
            v[o + 5];
        osc.voices = Math.min(MAX_UNISON, Math.max(1, Math.round(v[o + 6])));
        osc.spread = v[o + 7];
        osc.width = v[o + 8];
        osc.warp = Math.round(v[o + 9]);
        osc.amount = v[o + 10];
        return osc;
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
            if (type === 0) {
                for (let i = 0; i < CHUNK; i++) out[i] = random() - 0.5;
                continue;
            }
            if (type === 3) {
                for (let i = 0; i < CHUNK; i++) {
                    out[i] = noise() * (random() > 0.9985 ? 2.4 : 0.01);
                }
                continue;
            }
            const o = c * 4;
            const k = c * 3;
            let p0 = pink[o];
            let p1 = pink[o + 1];
            let p2 = pink[o + 2];
            let w0 = wind[k];
            let w1 = wind[k + 1];
            // Vind: en smal topp som vandrer langsomt.
            if (type === 2) wind[k + 2] += noise() * 0.06 - wind[k + 2] * 0.004;
            const g = type === 2 ? 0.05 * 2 ** (wind[k + 2] * 1.6) : 0;
            for (let i = 0; i < CHUNK; i++) {
                const white = noise();
                p0 = 0.997 * p0 + white * 0.03;
                p1 = 0.96 * p1 + white * 0.075;
                p2 = 0.6 * p2 + white * 0.2;
                const p = p0 * 2 + p1 * 1.4 + p2 * 0.7 + white * 0.06;
                if (type === 1) out[i] = p * 0.6;
                else {
                    w0 += g * (p - w1 - 0.12 * w0);
                    w1 += g * w0;
                    out[i] = soft(w0 * 1.1);
                }
            }
            pink[o] = p0;
            pink[o + 1] = p1;
            pink[o + 2] = p2;
            wind[k] = w0;
            wind[k + 1] = w1;
        }
    }

    filter(voice: Voice) {
        const v = voice.values;
        const { z } = voice;
        const type = Math.round(v[I.f_type]);
        const res = v[I.f_spiss];
        const wet = v[I.f_miks];
        const { powers } = voice;
        const push = 1 + powers.of(5, v[I.f_driv], 1.5) * 14;
        const trim = powers.of(6, push, -0.62);
        const follow = (this.base[I.f_folg] * (voice.now - 60)) / 120;
        const cut = Math.min(1, Math.max(0, v[I.f_apning] + follow));
        const from = voice.fresh ? cut : voice.cut;
        voice.cut = cut;

        if (type === 7) return this.combed(voice, cut, res, push, trim, wet);
        if (type === 8) {
            const at = cut * (MOUTH.length - 1);
            const low = Math.min(MOUTH.length - 2, Math.floor(at));
            const k = 0.34 - res * 0.26;
            const g = [0, 1, 2].map((n) => {
                const f = MOUTH[low][n] + (MOUTH[low + 1][n] - MOUTH[low][n]) * (at - low);
                return Math.tan((Math.PI * f) / sampleRate);
            });
            const open = g.map((x) => 1 / (1 + x * (x + k)));
            for (let c = 0; c < 2; c++) {
                const data = c === 0 ? fL : fR;
                for (let i = 0; i < CHUNK; i++) {
                    const x = soft(data[i] * push) * trim;
                    let y = x * 0.1;
                    for (let n = 0; n < 3; n++) {
                        const o = c * 6 + n * 2;
                        const a1 = open[n];
                        const v3 = x - z[o + 1];
                        const v1 = a1 * z[o] + g[n] * a1 * v3;
                        const v2 = z[o + 1] + g[n] * v1;
                        z[o] = 2 * v1 - z[o];
                        z[o + 1] = 2 * v2 - z[o + 1];
                        y += v1 * k * LOUD_MOUTH[n];
                    }
                    data[i] += (y - data[i]) * wet;
                }
            }
            return;
        }

        const steep = type === 1 || type === 2 || type === 4;
        const fat = type === 2;
        const driven = push > 1.001 || fat;
        const drive = push * (fat ? 1.5 : 1);
        const k = 2 - res * 1.94;
        const k2 = 1.55 - res * 0.5;
        const begin = powers.angle(from);
        const move = cut === from ? 0 : (powers.angle(cut) - begin) / CHUNK;
        // Alle typene er en blanding av det som går inn, midten og bunnen.
        const [m0, m1, m2] = MIXES[type] ?? MIXES[0];
        const mid = m1 === 1 ? 0.6 + k * 0.4 : m1 * k;
        const topOnly = type === 4;
        for (let c = 0; c < 2; c++) {
            const data = c === 0 ? fL : fR;
            const o = c * 4;
            let z0 = z[o];
            let z1 = z[o + 1];
            let z2 = z[o + 2];
            let z3 = z[o + 3];
            let g = begin + move;
            let a1 = 1 / (1 + g * (g + k));
            let b1 = 1 / (1 + g * (g + k2));
            for (let i = 0; i < CHUNK; i++) {
                if (move !== 0 && i > 0) {
                    g += move;
                    a1 = 1 / (1 + g * (g + k));
                    if (steep) b1 = 1 / (1 + g * (g + k2));
                }
                const dry = data[i];
                const x = driven ? soft(dry * drive) * trim : dry;
                const v1 = a1 * (z0 + g * (x - z1));
                const v2 = z1 + g * v1;
                z0 = 2 * v1 - z0;
                z1 = 2 * v2 - z1;
                if (fat) z0 = soft(z0 * 0.8) * 1.25;
                let y = m0 * x + mid * v1 + m2 * v2;
                if (steep) {
                    const w1 = b1 * (z2 + g * (y - z3));
                    const w2 = z3 + g * w1;
                    z2 = 2 * w1 - z2;
                    z3 = 2 * w2 - z3;
                    y = topOnly ? y - k2 * w1 - w2 : w2;
                }
                data[i] = dry + (y - dry) * wet;
            }
            z[o] = z0;
            z[o + 1] = z1;
            z[o + 2] = z2;
            z[o + 3] = z3;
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
        const { powers } = voice;
        const glid = v[I.glid];
        voice.now +=
            (voice.pitch - voice.now) *
            (glid > 0.01 ? 1 - Math.exp(-CHUNK / (sampleRate * (0.002 + glid ** 2 * 0.3))) : 1);
        fL.fill(0);
        fR.fill(0);
        dL.fill(0);
        dR.fill(0);

        const a = this.osc(voice, 0);
        const b = this.osc(voice, 1);
        // Den som bøyes av den andre, må regnes ut sist.
        if (a.warp >= 6) {
            renderOsc(b, voice.phase, MAX_UNISON, bL, bR, aL, voice.spread[1]);
            renderOsc(a, voice.phase, 0, aL, aR, bL, voice.spread[0]);
        } else {
            renderOsc(a, voice.phase, 0, aL, aR, bL, voice.spread[0]);
            renderOsc(b, voice.phase, MAX_UNISON, bL, bR, aL, voice.spread[1]);
        }
        if (a.on) this.send(voice, 0, aL, aR, powers.of(0, v[I.a_niva], 1.6), v[I.a_side]);
        if (b.on) this.send(voice, 2, bL, bR, powers.of(1, v[I.b_niva], 1.6), v[I.b_side]);
        if (v[I.sub_niva] > 0.001 || voice.gains[4] > 0.001) {
            const form = Math.round(v[I.sub_form]);
            const pitch = voice.now + v[I.tone] * 24 + Math.round(v[I.sub_okt]) * 12;
            const step = (440 * 2 ** ((pitch - 69) / 12)) / sampleRate;
            let p = voice.sub;
            for (let i = 0; i < CHUNK; i++) {
                if (form === 1) aL[i] = (0.25 - Math.abs(((p + 0.75) % 1) - 0.5)) * -TAU * 0.36;
                else {
                    const s = Math.sin(TAU * p);
                    aL[i] = form === 0 ? s * 0.5 : soft(s * 5) * 0.34;
                }
                aR[i] = aL[i];
                p += step;
                if (p >= 1) p -= 1;
            }
            voice.sub = p;
            this.send(voice, 4, aL, aR, powers.of(2, v[I.sub_niva], 1.6), 0);
        }
        if (v[I.stoy_niva] > 0.001 || voice.gains[6] > 0.001) {
            this.fillNoise(Math.round(v[I.stoy_type]), aL, aR);
            this.send(voice, 6, aL, aR, powers.of(3, v[I.stoy_niva], 1.8), 0);
        }
        if (this.base[I.f_pa] > 0.5) this.filter(voice);

        if (voice.stolen) voice.fading *= 0.6;
        // En tone ingen kan høre lenger, toner helt ut og slipper plassen.
        const { stage } = voice.env[0];
        const over = stage === 3 || (stage > 1 && this.base[I.e1_s] < 0.001);
        const gone = over && level * voice.fading < 0.001;
        const top = gone
            ? 0
            : level * (0.35 + 0.65 * voice.vel) * powers.of(4, v[I.volum], 1.6) * voice.fading;
        let { amp } = voice;
        const step = (top - amp) / CHUNK;
        for (let i = 0; i < CHUNK; i++) {
            amp += step;
            left[at + i] += (fL[i] + dL[i]) * amp;
            right[at + i] += (fR[i] + dR[i]) * amp;
        }
        voice.amp = top;
        voice.fresh = false;
        if (gone) voice.active = false;
    }

    /** Knottene glir dit eleven setter dem. Når alle er framme, er det ikke mer å gjøre. */
    slide(base: Float32Array, goal: Float32Array) {
        let far = 0;
        for (let i = 0; i < COUNT; i++) {
            const left = goal[i] - base[i];
            if (MOVES[i] && Math.abs(left) > 1e-5) {
                base[i] += left * 0.12;
                far++;
            } else base[i] = goal[i];
        }
        this.settled = far === 0;
    }

    /** Pulsene som går uavhengig av tonene. */
    rest(count: number) {
        for (let k = 0; k < 3; k++) {
            const beats = LFO_RATES[Math.round(this.base[I.l1_fart + k * 2])];
            this.free[k] = (this.free[k] + (count / sampleRate) * (this.bpm / 60 / beats)) % 1;
        }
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
            // En synth som er stille, skal ikke koste noe.
            if (this.quiet > sampleRate * 0.4 && !this.voices.some((v) => v.active)) {
                base.set(goal);
                this.rest(CHUNK);
                continue;
            }
            readEnvelopes(base);
            if (!this.settled) this.slide(base, goal);
            this.rest(CHUNK);
            let any = false;
            for (const voice of this.voices) {
                if (!voice.active) continue;
                any = true;
                this.play(voice, left, right, at);
            }
            if (any) this.quiet = 0;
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
            let gain = this.out;
            let [d0, d1, d2, d3] = dc;
            for (let i = at; i < at + CHUNK; i++) {
                const x = left[i];
                const y = right[i];
                d1 = x - d0 + 0.9993 * d1;
                d3 = y - d2 + 0.9993 * d3;
                d0 = x;
                d2 = y;
                gain += grow;
                const l = d1 * gain;
                const r = d3 * gain;
                left[i] = l;
                right[i] = r;
                // Kvadratene legges sammen. Da merkes også tall som har løpt løpsk.
                top += l * l + r * r;
            }
            dc[0] = d0;
            dc[1] = d1;
            dc[2] = d2;
            dc[3] = d3;
            this.out = loud;
            if (!Number.isFinite(top)) {
                // Noe har løpt løpsk. Start effektene på nytt i stedet for å sende støy ut.
                this.fx = new Effects(sampleRate);
                dc.fill(0);
                left.fill(0);
                right.fill(0);
                this.voices.forEach((voice) => (voice.active = false));
            }
            this.quiet = any || top > 1e-9 ? 0 : this.quiet + CHUNK;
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
