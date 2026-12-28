import { DRUMS, findKit } from './sounds';

/* Trommene regnes ut én gang og spilles som korte lyder etterpå. Det gir metall i cymbalene, kropp
   i skarptromma og mindre arbeid for maskinen enn å bygge hvert slag på nytt. */

const RATE = 44100;
type Data = Float32Array<ArrayBuffer>;

const lengthOf = (seconds: number) => Math.ceil(RATE * seconds);

function randomFrom(seed: number) {
    let state = (seed * 7919 + 17) >>> 0;
    return () => {
        state = (state * 1664525 + 1013904223) >>> 0;
        return state / 2147483648 - 1;
    };
}

function noise(seconds: number, seed: number): Data {
    const random = randomFrom(seed);
    return Float32Array.from({ length: lengthOf(seconds) }, random);
}

/** Vanlig filter: demper toppen, bunnen eller alt utenom ett område. */
function filter(data: Data, type: 'low' | 'high' | 'band', frequency: number, q = 0.7): Data {
    const w = (2 * Math.PI * Math.min(frequency, RATE * 0.45)) / RATE;
    const cos = Math.cos(w);
    const alpha = Math.sin(w) / (2 * q);
    const a0 = 1 + alpha;
    const side = type === 'low' ? (1 - cos) / 2 : type === 'high' ? (1 + cos) / 2 : alpha;
    const mid = type === 'low' ? 1 - cos : type === 'high' ? -1 - cos : 0;
    const last = type === 'band' ? -alpha : side;
    let [x1, x2, y1, y2] = [0, 0, 0, 0];
    const out = new Float32Array(data.length);
    for (let i = 0; i < data.length; i++) {
        const x = data[i];
        const y = (side * x + mid * x1 + last * x2 + 2 * cos * y1 - (1 - alpha) * y2) / a0;
        [x2, x1, y2, y1] = [x1, x, y1, y];
        out[i] = y;
    }
    return out;
}

/** Ganger lyden med en kurve over tid. */
const shaped = (data: Data, loud: (t: number) => number): Data =>
    data.map((v, i) => v * loud(i / RATE));

const fall =
    (decay: number, hold = 0) =>
    (t: number) =>
        t < hold ? 1 : Math.exp(-(t - hold) / decay);

/** En tone som faller fra høyt til lavt, som skinnet på ei tromme. */
function drop(seconds: number, from: number, to: number, time: number, decay: number, hold = 0) {
    const loud = fall(decay, hold);
    let phase = 0;
    return Float32Array.from({ length: lengthOf(seconds) }, (_, i) => {
        const t = i / RATE;
        phase += (2 * Math.PI * (to + (from - to) * Math.exp(-t / time))) / RATE;
        return Math.sin(phase) * loud(t);
    });
}

function mix(...parts: [Data, number, number?][]): Data {
    const late = (seconds = 0) => Math.round(seconds * RATE);
    const out = new Float32Array(Math.max(...parts.map(([d, , at]) => d.length + late(at))));
    parts.forEach(([data, gain, at]) => {
        const start = late(at);
        for (let i = 0; i < data.length; i++) out[start + i] += data[i] * gain;
    });
    return out;
}

const push = (data: Data, amount: number): Data =>
    amount <= 0
        ? data
        : data.map((v) => Math.tanh(v * (1 + amount * 3)) / Math.tanh(1 + amount * 3));

/** Seks firkantbølger som skurrer mot hverandre. Slik laget de gamle trommemaskinene cymbaler. */
const METAL = [205.3, 304.4, 369.6, 522.7, 635, 800];
const metal = (seconds: number, tune: number, seed: number): Data =>
    Float32Array.from({ length: lengthOf(seconds) }, (_, i) => {
        let sum = 0;
        for (let k = 0; k < 6; k++) {
            sum += ((i / RATE) * METAL[k] * tune * 2 + seed * 0.17 * k) % 1 < 0.5 ? 1 : -1;
        }
        return sum / 6;
    });

/** Mange skjeve toner som dør ut hver for seg, de lyseste først. Brukes til crash og ride. */
function bronze(
    seconds: number,
    low: number,
    high: number,
    count: number,
    decay: number,
    seed: number
) {
    const random = randomFrom(seed);
    const out = new Float32Array(lengthOf(seconds));
    for (let k = 0; k < count; k++) {
        const f = low * (high / low) ** ((k + 0.5 + random() * 0.45) / count);
        const step = (2 * Math.PI * f) / RATE;
        const dies = Math.exp(-1 / (RATE * decay * (low / f) ** 0.45));
        let loud = (0.6 + 0.4 * random()) / Math.sqrt(count);
        let phase = random() * Math.PI;
        for (let i = 0; i < out.length; i++) {
            out[i] += Math.sin(phase) * loud;
            phase += step;
            loud *= dies;
        }
    }
    return out;
}

interface Style {
    /** Alt over dette er dempet, som på gammel tape. */
    top?: number;
    dirt?: number;
    /** Hvor mye metall det er i hi-haten, mot rent sus. */
    metal?: number;
    /** Skarptromma har et stort rom som blir klippet rett av, som på 80-tallet. */
    gate?: number;
}
const STYLES: Record<string, Style> = {
    lofi: { top: 5200, dirt: 0.5, metal: 0.35 },
    boombap: { top: 8800, dirt: 0.45, metal: 0.4 },
    hiphop: { metal: 0.8 },
    trap: { metal: 0.75 },
    techno: { metal: 0.7, dirt: 0.2 },
    klubb: { metal: 0.6 },
    synthwave: { gate: 0.2, metal: 0.7 },
    dubstep: { dirt: 0.25 },
    neuro: { dirt: 0.3 },
    dataspill: { metal: 0 },
};

/** Venstre og høyre side. Like sider betyr at lyden står midt i bildet. */
type Sides = [Data, Data];

function make(kitId: string, drum: number, turn: number): Sides {
    const { kick, snare, hat, tune, punch } = findKit(kitId);
    const style = STYLES[kitId] ?? {};
    const both = (data: Data): Sides => [data, data];
    const seed = drum * 31 + turn * 7 + 1;
    const wide = (one: (seed: number) => Data): Sides => [one(seed), one(seed + 500)];

    switch (drum) {
        case 0: {
            const seconds = Math.min(1.6, kick.decay * 7 + 0.05);
            const body = drop(seconds, kick.from, kick.to, kick.drop, kick.decay, 0.02);
            const beater = shaped(filter(noise(0.03, seed), 'band', 3200, 0.6), fall(0.005));
            const knock = drop(0.06, kick.from * 3, kick.to * 3, 0.008, 0.014);
            const hit = mix(
                [body, 1],
                [knock, 0.25 + kick.click * 0.35],
                [beater, kick.click * 1.6]
            );
            return both(push(hit, kick.drive * 0.8 + (style.dirt ?? 0) * 0.4));
        }
        case 1: {
            const ring = 0.05 + punch * 0.03;
            const tight = Math.max(snare.decay, 0.05);
            const skin = mix(
                [drop(0.35, snare.body * 1.7, snare.body, 0.01, ring), 1],
                [drop(0.35, snare.body * 2.6, snare.body * 1.78, 0.008, ring * 0.7), 0.55]
            );
            const crack = shaped(filter(noise(0.03, seed), 'high', 2500), fall(0.004));
            return wide((s) => {
                const rattle = filter(noise(0.7, s), 'high', Math.max(700, snare.wires * 0.8));
                const presence = filter(noise(0.7, s + 9), 'band', 3800, 0.7);
                const loud = style.gate
                    ? (t: number) =>
                          Math.exp(-t / 0.3) * (t < style.gate! ? 1 : fall(0.012)(t - style.gate!))
                    : fall(tight, 0.006);
                const wires = shaped(mix([rattle, 0.45], [presence, 0.9]), loud);
                const hit = mix(
                    [skin, snare.bodyGain * 0.9],
                    [wires, 0.55],
                    [crack, 0.5 + punch * 0.5]
                );
                return push(hit, punch * 0.7 + (style.dirt ?? 0) * 0.5);
            });
        }
        case 2:
            return wide((s) => {
                const hands = [0, 0.0105, 0.0205, 0.031].map((late, i): [Data, number, number] => [
                    shaped(noise(0.3, s + i), fall(i === 3 ? 0.075 : 0.0045)),
                    i === 3 ? 0.8 : 1,
                    late,
                ]);
                const air = filter(mix(...hands), 'band', 1250 * tune, 0.9);
                return mix([air, 1.7], [filter(mix(...hands), 'high', 4500), 0.16]);
            });
        case 3: {
            const wood = mix(
                [drop(0.12, 1750 * tune, 1680 * tune, 0.01, 0.014), 0.6],
                [drop(0.12, 480 * tune, 460 * tune, 0.01, 0.02), 0.45]
            );
            const tick = shaped(filter(noise(0.05, seed), 'band', 3200), fall(0.005));
            return both(mix([wood, 1], [tick, 1.1]));
        }
        case 4:
        case 5: {
            const open = drum === 5;
            const decay = open ? hat.open * 1.15 : hat.decay * 1.25;
            const seconds = decay * 7 + 0.02;
            const share = style.metal ?? 0.5;
            const ringing = metal(seconds, tune * 1.05, turn);
            return wide((s) => {
                const raw = mix([ringing, share * 1.5], [noise(seconds, s), 1 - share * 0.55]);
                const thin = filter(filter(raw, 'high', hat.cutoff), 'high', hat.cutoff * 0.8);
                return shaped(thin, (t) => fall(decay)(t) + 0.7 * fall(0.006)(t));
            });
        }
        case 6:
        case 8: {
            const [from, to, decay] = drum === 6 ? [240, 128, 0.17] : [155, 76, 0.24];
            const skin = drop(1.4, from * tune, to * tune, 0.045, decay, 0.008);
            const over = drop(0.5, from * tune * 1.6, to * tune * 1.55, 0.03, decay * 0.35);
            const stick = shaped(filter(noise(0.08, seed), 'band', 2400), fall(0.009));
            return both(push(mix([skin, 0.9], [over, 0.25], [stick, 0.55]), 0.15));
        }
        case 7:
            return wide((s) => {
                const wash = shaped(filter(noise(2.6, s), 'high', 4200), fall(0.5));
                const splash = shaped(filter(noise(0.4, s + 3), 'high', 2600), fall(0.06));
                return mix([bronze(2.6, 700, 11000, 36, 1.5, s), 0.5], [wash, 0.42], [splash, 0.4]);
            });
        case 9:
            return wide((s) => {
                const ping = drop(0.4, 3150 * tune, 3140 * tune, 0.1, 0.09);
                const wash = shaped(filter(noise(1.6, s), 'high', 7000), fall(0.3));
                return mix(
                    [bronze(1.6, 900, 9500, 22, 0.9, seed), 0.3],
                    [ping, 0.16],
                    [wash, 0.14]
                );
            });
        case 10:
            return wide((s) => {
                const beads = filter(filter(noise(0.2, s), 'high', 5200), 'low', 11500);
                return shaped(beads, (t) =>
                    t < 0.032 ? 0.35 * (t / 0.032) ** 2 : 0.75 * Math.exp(-(t - 0.032) / 0.024)
                );
            });
        case 11:
            return wide((s) => {
                const jingles = bronze(0.5, 5200, 13500, 16, 0.12, s);
                const shake = shaped(filter(noise(0.5, s), 'high', 7500), fall(0.045));
                return mix([jingles, 0.55], [shake, 0.35], [jingles, 0.4, 0.021]);
            });
        case 12:
        case 13: {
            const [f, decay] = drum === 12 ? [345, 0.1] : [212, 0.16];
            const skin = drop(0.8, f * 1.2 * tune, f * tune, 0.012, decay);
            const over = drop(0.4, f * 1.62 * tune, f * 1.6 * tune, 0.01, decay * 0.4);
            const palm = shaped(filter(noise(0.05, seed), 'band', 1700), fall(0.007));
            return both(mix([skin, 0.6], [over, 0.22], [palm, 0.6]));
        }
        case 14: {
            const bell = Float32Array.from({ length: lengthOf(0.6) }, (_, i) => {
                const t = i / RATE;
                return ((t * 562) % 1 < 0.5 ? 0.5 : -0.5) + ((t * 845) % 1 < 0.5 ? 0.5 : -0.5);
            });
            const loud = (t: number) => 0.6 * fall(0.02)(t) + 0.4 * fall(0.1)(t);
            return both(shaped(filter(bell, 'band', 1600, 0.8), loud));
        }
        default:
            return wide((s) => {
                const snap = shaped(filter(noise(0.2, s), 'band', 2300, 1.6), fall(0.016));
                return mix([snap, 2.4], [drop(0.05, 1500, 1100, 0.01, 0.008), 0.3]);
            });
    }
}

/** Hvor sterkt hver tromme skal være i settet. */
const LEVELS = [
    1.1, 1.5, 0.5, 1.9, 1.4, 0.6, 0.62, 0.52, 0.68, 0.32, 0.54, 0.52, 0.9, 0.9, 1.2, 1.4,
];

export const drumLevel = (drum: number) => LEVELS[drum] ?? 0.5;

const ready = new Map<string, AudioBuffer>();
/** Slag som gjentas mye, finnes i flere utgaver, så de ikke høres ut som en maskin. */
const TURNS: Record<number, number> = { 1: 3, 2: 2, 4: 4, 5: 2, 10: 3, 11: 2 };

export function drumSound(kitId: string, drum: number, hit: number): AudioBuffer {
    const turn = Math.abs(hit) % (TURNS[drum] ?? 1);
    const kit = findKit(kitId);
    const key = `${kit.id}/${drum}/${turn}`;
    const old = ready.get(key);
    if (old) return old;
    const { top } = STYLES[kit.id] ?? {};
    const sides = make(kit.id, drum, turn).map((d) => (top ? filter(d, 'low', top) : d));
    let peak = 0;
    sides.forEach((data) => data.forEach((v) => (peak = Math.max(peak, Math.abs(v)))));
    const hats = drum === 4 || drum === 5 ? kit.hat.gain / 0.32 : 1;
    const gain = ((LEVELS[drum] ?? 0.5) * hats) / (peak || 1);
    const buffer = new AudioBuffer({
        length: sides[0].length,
        numberOfChannels: 2,
        sampleRate: RATE,
    });
    const fade = 200;
    sides.forEach((data, side) =>
        buffer.copyToChannel(
            data.map((v, i) => v * gain * Math.min(1, (data.length - i) / fade)),
            side
        )
    );
    ready.set(key, buffer);
    return buffer;
}

const warmed = new Set<string>();
/** Lager lydene i små biter på forhånd, så avspillingen ikke hakker første gang. */
export function warmDrums(kitId: string): void {
    if (warmed.has(kitId)) return;
    warmed.add(kitId);
    const next = (drum: number, turn: number) => {
        if (drum >= DRUMS.length) return;
        drumSound(kitId, drum, turn);
        const more = turn + 1 < (TURNS[drum] ?? 1);
        window.setTimeout(() => (more ? next(drum, turn + 1) : next(drum + 1, 0)), 4);
    };
    window.setTimeout(() => next(0, 0), 0);
}
