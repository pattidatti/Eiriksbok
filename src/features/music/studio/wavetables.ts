/* Bølgetabellene til bølgesynthen. En tabell er seks bølger som glir over i hverandre når
   eleven skrur på «Form». */

export const FRAMES = 6;
const SIZE = 2048;
const HARMONICS = 700;

const TAU = Math.PI * 2;
const mix = (a: number, b: number, m: number) => a + (b - a) * m;

/** Bølgen ved plass x (0-1) i runden, når formen er m (0-1). */
type Shape = (x: number, m: number) => number;

const saw = (x: number) => 1 - 2 * x;
const triangle = (x: number) => 1 - 4 * Math.abs(((x + 0.25) % 1) - 0.5);

/** Klanglyd som en stemme: overtonene nær disse frekvensene er sterkest. */
const VOWELS = [
    [300, 700, 2200],
    [420, 850, 2500],
    [760, 1200, 2600],
    [560, 1800, 2600],
    [400, 2100, 2900],
    [280, 2400, 3300],
];
const voice: Shape = (x, m) => {
    const at = m * (VOWELS.length - 1);
    const low = Math.min(VOWELS.length - 2, Math.floor(at));
    let sum = 0;
    for (let k = 1; k <= 72; k++) {
        const f = k * 55;
        const size = VOWELS[low].reduce((all, a, i) => {
            const middle = mix(a, VOWELS[low + 1][i], at - low);
            return all + Math.exp(-(((f - middle) / (90 + i * 60)) ** 2)) * [1, 0.8, 0.5][i];
        }, 0.35 / k);
        // Fasene spres, så bølgen ikke blir én høy topp.
        sum += size * Math.sin(TAU * k * x + k * k * 0.07);
    }
    return sum;
};

export const TABLES: { name: string; shape: Shape }[] = [
    {
        name: 'Klassisk',
        shape: (x, m) => {
            const waves = [Math.sin(TAU * x), triangle(x), saw(x), x < 0.5 ? 1 : -1];
            const at = m * 3;
            const low = Math.min(2, Math.floor(at));
            return mix(waves[low], waves[low + 1], at - low);
        },
    },
    { name: 'Puls', shape: (x, m) => (x < mix(0.5, 0.04, m) ? 1 : -1) },
    {
        name: 'Riv',
        shape: (x, m) => {
            // En rask bølge som starter på nytt hver runde.
            const fast = (x * (1 + m * 6)) % 1;
            return saw(fast) * (1 - x) ** 0.6;
        },
    },
    { name: 'Stemme', shape: voice },
    {
        name: 'Knurr',
        shape: (x, m) =>
            Math.tanh(
                2.2 * Math.sin(TAU * x + (0.4 + m * 5.5) * Math.sin(TAU * 2 * x + 1.2 * m)) +
                    0.5 * Math.sin(TAU * x)
            ),
    },
    {
        name: 'Metall',
        shape: (x, m) =>
            Math.sin(TAU * x + (0.3 + m * 4) * Math.sin(TAU * 7 * x)) +
            0.7 * m * Math.sin(TAU * 11 * x + 3 * m * Math.sin(TAU * 3 * x)),
    },
    {
        name: 'Brett',
        shape: (x, m) =>
            Math.sin((1.4 + m * 9) * Math.sin(TAU * x) + 0.9 * m) + 0.25 * Math.sin(TAU * x),
    },
    {
        name: 'Data',
        shape: (x, m) => {
            const steps = Math.round(mix(32, 5, m));
            const at = Math.floor(x * steps);
            const jump = ((at * 7) % steps) / steps;
            return mix(saw(at / steps), 1 - 2 * jump, m);
        },
    },
];

/** Deler bølgen i overtoner. */
function transform(data: Float64Array): { real: Float32Array; imag: Float32Array } {
    const n = data.length;
    const re = Float64Array.from(data);
    const im = new Float64Array(n);
    for (let i = 1, j = 0; i < n; i++) {
        let bit = n >> 1;
        for (; j & bit; bit >>= 1) j ^= bit;
        j ^= bit;
        if (i < j) [re[i], re[j]] = [re[j], re[i]];
    }
    for (let size = 2; size <= n; size *= 2) {
        const half = size / 2;
        for (let k = 0; k < half; k++) {
            const c = Math.cos((TAU * k) / size);
            const s = -Math.sin((TAU * k) / size);
            for (let i = k; i < n; i += size) {
                const j = i + half;
                const a = re[j] * c - im[j] * s;
                const b = re[j] * s + im[j] * c;
                re[j] = re[i] - a;
                im[j] = im[i] - b;
                re[i] += a;
                im[i] += b;
            }
        }
    }
    const real = new Float32Array(HARMONICS);
    const imag = new Float32Array(HARMONICS);
    for (let k = 1; k < HARMONICS; k++) {
        real[k] = (2 * re[k]) / n;
        imag[k] = (-2 * im[k]) / n;
    }
    return { real, imag };
}

const LOUD = 0.32;
const cycles = new Map<string, Float64Array>();

/** Én runde av bølgen, like sterk uansett form. */
export function cycle(table: number, m: number, size = SIZE): Float64Array {
    const key = `${table}/${m.toFixed(3)}/${size}`;
    const ready = cycles.get(key);
    if (ready) return ready;
    const { shape } = TABLES[table] ?? TABLES[0];
    const out = Float64Array.from({ length: size }, (_, i) => shape(i / size, m));
    const middle = out.reduce((a, b) => a + b, 0) / size;
    let power = 0;
    for (let i = 0; i < size; i++) {
        out[i] -= middle;
        power += out[i] ** 2;
    }
    const gain = LOUD / Math.sqrt(power / size || 1);
    for (let i = 0; i < size; i++) out[i] *= gain;
    if (cycles.size > 400) cycles.clear();
    cycles.set(key, out);
    return out;
}

const spectra = new Map<number, { real: Float32Array; imag: Float32Array }[]>();
const ready = new WeakMap<BaseAudioContext, Map<number, PeriodicWave[]>>();

export function tableWaves(ctx: BaseAudioContext, table: number): PeriodicWave[] {
    const mine = ready.get(ctx) ?? new Map<number, PeriodicWave[]>();
    ready.set(ctx, mine);
    const old = mine.get(table);
    if (old) return old;
    const parts =
        spectra.get(table) ??
        Array.from({ length: FRAMES }, (_, i) => transform(cycle(table, i / (FRAMES - 1))));
    spectra.set(table, parts);
    const waves = parts.map(({ real, imag }) =>
        ctx.createPeriodicWave(new Float32Array(real), new Float32Array(imag), {
            disableNormalization: true,
        })
    );
    mine.set(table, waves);
    return waves;
}
