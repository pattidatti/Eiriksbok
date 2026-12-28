import { FRAME_LENGTH, FRAMES, MIP_AT, MIP_SIZES, SIZE, TOP_HARMONIC } from './layout';
import { TABLE_NAMES } from './spec';

/* Bølgetabellene til Prisme. En tabell er 32 bølger som glir over i hverandre når «Form» skrus.
   Hver bølge lagres i mange utgaver med færre og færre overtoner, så høye toner ikke skurrer. */

const TAU = Math.PI * 2;
const mix = (a: number, b: number, m: number) => a + (b - a) * m;
const bump = (x: number, middle: number, width: number) => Math.exp(-(((x - middle) / width) ** 2));
const chance = (n: number) => {
    const x = Math.sin(n * 127.1 + 11.7) * 43758.5453;
    return x - Math.floor(x);
};

/** Bølgen ved plass x i runden (0-1), når formen er m (0-1). */
type Shape = (x: number, m: number) => number;
/** Styrken på overtone k, og fasen den starter i. */
type Partial_ = (k: number, m: number) => [number, number?];
type Table = { shape: Shape } | { partial: Partial_; count?: number };

const saw = (x: number) => 1 - 2 * (x - Math.floor(x));

const vowels = (formants: number[][], base: number, narrow: number): Table => ({
    partial: (k, m) => {
        const at = m * (formants.length - 1);
        const low = Math.min(formants.length - 2, Math.floor(at));
        const f = k * base;
        const size = formants[low].reduce((all, a, i) => {
            const middle = mix(a, formants[low + 1][i], at - low);
            return all + bump(f, middle, (80 + i * 55) * narrow) * [1, 0.75, 0.45][i];
        }, 0.22 / k);
        return [size, k * k * 0.07];
    },
    count: 90,
});

const TABLES: Record<(typeof TABLE_NAMES)[number], Table> = {
    Grunnformer: {
        // Sinus, trekant, sag og firkant.
        partial: (k, m) => {
            const odd = k % 2 === 1;
            const waves = [
                k === 1 ? 1 : 0,
                odd ? (((k - 1) / 2) % 2 ? -0.81 : 0.81) / (k * k) : 0,
                0.637 / k,
                odd ? 1.1 / k : 0,
            ];
            const at = m * 3;
            const low = Math.min(2, Math.floor(at));
            return [mix(waves[low], waves[low + 1], at - low)];
        },
    },
    Puls: { shape: (x, m) => (x < mix(0.5, 0.03, m) ? 1 : -1) },
    Synk: { shape: (x, m) => saw(x * (1 + m * 7)) * (1 - x) ** 0.4 },
    Superbølge: {
        partial: (k, m) => {
            // Overtonene tynnes ut til oktaver og kvinter.
            const near = [1, 2, 3, 4, 6, 8, 12, 16, 24, 32, 48, 64].includes(k) ? 1 : 1 - m;
            return [near / k ** mix(1, 0.75, m), k * m * 2.1];
        },
    },
    'A-E-I-O-U': vowels(
        [
            [760, 1200, 2600],
            [520, 1850, 2600],
            [290, 2350, 3200],
            [430, 820, 2500],
            [310, 680, 2300],
        ],
        58,
        1
    ),
    Robot: vowels(
        [
            [250, 600, 1500],
            [480, 1400, 2400],
            [900, 1600, 3300],
            [600, 2600, 4200],
            [1200, 3400, 5200],
        ],
        72,
        0.55
    ),
    Knurr: {
        shape: (x, m) =>
            Math.tanh(
                2.4 * Math.sin(TAU * x + (0.3 + m * 6) * Math.sin(TAU * 2 * x + 1.3 * m)) +
                    0.6 * Math.sin(TAU * x)
            ),
    },
    Riv: {
        shape: (x, m) => {
            const fast = Math.sin(TAU * x * (1 + Math.floor(m * 4)) + m * 9 * saw(x));
            return Math.tanh(3 * (0.5 * saw(x) + fast * (0.4 + m * 0.8)) * (1 - 0.4 * x));
        },
    },
    Metall: {
        shape: (x, m) =>
            Math.sin(TAU * x + (0.2 + m * 4.4) * Math.sin(TAU * 7 * x)) +
            0.7 * m * Math.sin(TAU * 11 * x + 3 * m * Math.sin(TAU * 3 * x)),
    },
    Brett: {
        shape: (x, m) =>
            Math.sin((1.2 + m * 10) * Math.sin(TAU * x) + 0.9 * m) + 0.25 * Math.sin(TAU * x),
    },
    Data: {
        shape: (x, m) => {
            const count = Math.round(mix(40, 4, m));
            const at = Math.floor(x * count);
            return mix(saw(at / count), 1 - 2 * (((at * 7) % count) / count), m);
        },
    },
    Klokke: {
        shape: (x, m) =>
            Math.sin(TAU * x + (0.2 + m * 2.4) * Math.sin(TAU * 3 * x)) +
            0.45 * Math.sin(TAU * 4 * x + m * 2.6 * Math.sin(TAU * 9 * x)),
    },
    Glass: {
        partial: (k, m) => [
            k === 1 ? 0.9 : bump(Math.log2(k), 2 + m * 3.6, 0.45) * (0.3 + 0.7 * chance(k * 3)),
            chance(k) * TAU,
        ],
        count: 120,
    },
    Orgel: {
        partial: (k, m) => {
            const bars = [1, 2, 3, 4, 6, 8, 10, 12, 16];
            const at = bars.indexOf(k);
            return [at === -1 ? 0 : bump(at / 8, m, 0.35) + (k === 1 ? 0.7 : 0.08), at * 1.1];
        },
        count: 16,
    },
    Overtoner: {
        // En smal topp som vandrer oppover rekka.
        partial: (k, m) => [bump(k, 1 + m * 23, 1.1) + (k === 1 ? 0.5 : 0), 0],
        count: 32,
    },
    Kam: {
        partial: (k, m) => [Math.abs(Math.cos(Math.PI * k * mix(0.5, 0.06, m))) ** 1.5 / k ** 0.8],
        count: 600,
    },
    Fløyte: {
        partial: (k, m) => [[1, 0.35, 0.2, 0.06, 0.04][k - 1] * mix(1, k * 1.5, m) || 0, k],
        count: 5,
    },
    Strenger: {
        partial: (k, m) => {
            const body = 0.5 + bump(k * 90, 480, 260) + 0.8 * bump(k * 90, 2700, 900);
            return [
                (body * mix(1, 0.5 + chance(k + 9), 0.8)) / k ** mix(1.35, 0.8, m),
                k * k * 0.31,
            ];
        },
        count: 300,
    },
    Spøkelse: {
        partial: (k, m) => {
            // Tilfeldige overtoner som glir over i hverandre.
            const at = m * 5;
            const low = Math.floor(at);
            const pick = (n: number) => chance(k * 7.3 + n * 31.7) ** 3;
            const size = mix(pick(low), pick(low + 1), at - low);
            return [(k === 1 ? 0.6 : size) / k ** 0.6, chance(k) * TAU];
        },
        count: 64,
    },
    Laser: {
        shape: (x, m) => Math.sin(TAU * (1 + m * 14) * (1 - x) ** (2 + m * 3)) * (1 - x * 0.6),
    },
};

/** Fourier på stedet. `way` 1 deler i overtoner, -1 setter dem sammen igjen. */
function fourier(re: Float64Array, im: Float64Array, way: 1 | -1): void {
    const n = re.length;
    for (let i = 1, j = 0; i < n; i++) {
        let bit = n >> 1;
        for (; j & bit; bit >>= 1) j ^= bit;
        j ^= bit;
        if (i < j) {
            [re[i], re[j]] = [re[j], re[i]];
            [im[i], im[j]] = [im[j], im[i]];
        }
    }
    for (let size = 2; size <= n; size *= 2) {
        const half = size / 2;
        for (let k = 0; k < half; k++) {
            const c = Math.cos((TAU * k) / size);
            const s = -way * Math.sin((TAU * k) / size);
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
}

/** Overtonene i én bølge, like sterke uansett form. */
function spectrum(table: number, m: number): { re: Float64Array; im: Float64Array } {
    const spec = TABLES[TABLE_NAMES[table]] ?? TABLES.Grunnformer;
    let re = new Float64Array(SIZE);
    let im = new Float64Array(SIZE);
    if ('shape' in spec) {
        re = Float64Array.from({ length: SIZE }, (_, i) => spec.shape(i / SIZE, m));
        fourier(re, im, 1);
    } else {
        const last = Math.min(TOP_HARMONIC, spec.count ?? TOP_HARMONIC);
        for (let k = 1; k <= last; k++) {
            const [size, phase = 0] = spec.partial(k, m);
            // Sinus med denne fasen.
            re[k] = (size * Math.sin(phase) * SIZE) / 2;
            im[k] = (-size * Math.cos(phase) * SIZE) / 2;
        }
    }
    re[0] = im[0] = 0;
    let power = 0;
    for (let k = 1; k <= TOP_HARMONIC; k++) power += re[k] ** 2 + im[k] ** 2;
    const gain = (0.32 * SIZE) / Math.sqrt(2 * power || 1);
    // Bare den nedre halvdelen brukes. Resten speiles når bølgen settes sammen.
    re = re.map((v, k) => (k <= TOP_HARMONIC ? v * gain : 0));
    im = im.map((v, k) => (k <= TOP_HARMONIC ? v * gain : 0));
    return { re, im };
}

/** Én runde av bølgen, med så mange overtoner det er plass til. */
function cycleOf({ re, im }: ReturnType<typeof spectrum>, size: number, harmonics: number) {
    const a = new Float64Array(size);
    const b = new Float64Array(size);
    const last = Math.min(harmonics, size / 2 - 1);
    for (let k = 1; k <= last; k++) {
        // De aller øverste dempes, så kanten ikke ringer.
        const soft = k > last * 0.8 && last > 4 ? 1 - ((k / last - 0.8) / 0.2) * 0.7 : 1;
        a[k] = a[size - k] = (re[k] * soft) / SIZE;
        b[k] = (im[k] * soft) / SIZE;
        b[size - k] = -b[k];
    }
    fourier(a, b, -1);
    return a;
}

const built = new Map<number, Float32Array<ArrayBuffer>>();
export function buildTable(table: number): Float32Array<ArrayBuffer> {
    const ready = built.get(table);
    if (ready) return ready;
    const out = new Float32Array(FRAME_LENGTH * FRAMES);
    for (let frame = 0; frame < FRAMES; frame++) {
        const parts = spectrum(table, frame / (FRAMES - 1));
        MIP_SIZES.forEach((size, mip) => {
            const wave = cycleOf(parts, size, TOP_HARMONIC >> mip);
            const at = frame * FRAME_LENGTH + MIP_AT[mip];
            out.set(wave, at);
            out[at + size] = wave[0];
        });
    }
    built.set(table, out);
    return out;
}

/** Bølgene til tegningen: `count` former med `points` punkter hver, fra -1 til 1. */
const drawn = new Map<number, Float32Array[]>();
export const DRAW_POINTS = 96;
export function drawTable(table: number): Float32Array[] {
    const ready = drawn.get(table);
    if (ready) return ready;
    const waves = Array.from({ length: FRAMES }, (_, frame) => {
        const wave = cycleOf(spectrum(table, frame / (FRAMES - 1)), 256, 60);
        const points = Float32Array.from(
            { length: DRAW_POINTS },
            (_x, i) => wave[Math.floor((i / DRAW_POINTS) * 256)]
        );
        const top = points.reduce((best, v) => Math.max(best, Math.abs(v)), 0.01);
        return points.map((v) => v / top);
    });
    drawn.set(table, waves);
    return waves;
}
