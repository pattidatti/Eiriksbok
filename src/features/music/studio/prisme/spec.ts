import type { DeviceSpec, Param } from '../devices';

/* Prisme er den store synthen: to bølgekilder, filter, kurver som beveger alt, og effekter innebygd.
   Her står knottene og hvordan en lyd beskrives. Lyden regnes ut i prisme.worklet.ts. */

export const TABLE_NAMES = [
    'Grunnformer',
    'Puls',
    'Synk',
    'Superbølge',
    'A-E-I-O-U',
    'Robot',
    'Knurr',
    'Riv',
    'Metall',
    'Brett',
    'Data',
    'Klokke',
    'Glass',
    'Orgel',
    'Overtoner',
    'Kam',
    'Fløyte',
    'Strenger',
    'Spøkelse',
    'Laser',
] as const;

export const WARPS = [
    'Ingen',
    'Synk',
    'Bøy',
    'Klem',
    'Speil',
    'Trapp',
    'FM fra den andre',
    'Ring med den andre',
];
export const FILTERS = [
    'Mykt',
    'Bratt',
    'Fett',
    'Tynt',
    'Tynt, bratt',
    'Smalt',
    'Hull',
    'Kam',
    'Vokal',
];
export const NOISES = ['Hvit', 'Myk', 'Vind', 'Knitter'];
export const SUBS = ['Sinus', 'Trekant', 'Firkant'];
export const FX_DRIVES = ['Varm', 'Hard', 'Brett', 'Skjev', 'Knust'];

/** Lengden på én runde, i slag. */
export const LFO_RATES = [16, 8, 4, 3, 2, 1.5, 1, 0.75, 2 / 3, 0.5, 1 / 3, 0.25, 1 / 6, 0.125];
export const LFO_NAMES = [
    '4 takter',
    '2 takter',
    '1 takt',
    '1/2 punktert',
    '1/2',
    '1/4 punktert',
    '1/4',
    '1/8 punktert',
    '1/4 triol',
    '1/8',
    '1/8 triol',
    '1/16',
    '1/16 triol',
    '1/32',
];
export const LFO_MODES = ['Ny for hver tone', 'Går hele tida', 'Én gang'];
export const ECHO_BEATS = [0.25, 1 / 3, 0.5, 0.75, 1, 1.5];
export const LFO_POINTS = 32;

export interface PrismeParam extends Param {
    /** Kan beveges av kurvene, makroene og anslaget. */
    moves: boolean;
}

const percent = (v: number) => `${Math.round(v * 100)} %`;
const signed = (v: number) => `${v > 0 ? '+' : ''}${Math.round(v * 100)} %`;
const side = (v: number) =>
    Math.abs(v) < 0.02 ? 'Midt' : `${Math.round(Math.abs(v) * 100)} ${v < 0 ? 'V' : 'H'}`;
const seconds = (v: number) => {
    const s = envTime(v);
    return s < 1 ? `${Math.round(s * 1000)} ms` : `${s.toFixed(1).replace('.', ',')} s`;
};
/** Knotten går sakte i starten, for der hører man små forskjeller best. */
export const envTime = (v: number) => 0.001 + v ** 3 * 9;
export const filterHertz = (v: number) => 20 * 2 ** (v * 10);
const hertz = (v: number) => {
    const f = filterHertz(v);
    return f < 1000 ? `${Math.round(f)} Hz` : `${(f / 1000).toFixed(1).replace('.', ',')} kHz`;
};

const part = (id: string, name: string, rest = 0, show = percent): PrismeParam => ({
    id,
    name,
    min: 0,
    max: 1,
    rest,
    show,
    moves: true,
});
const both = (id: string, name: string, show = signed): PrismeParam => ({
    id,
    name,
    min: -1,
    max: 1,
    rest: 0,
    show,
    moves: true,
});
const pick = (
    id: string,
    name: string,
    choices: readonly string[],
    rest = 0,
    from = 0
): PrismeParam => ({
    id,
    name,
    min: from,
    max: from + choices.length - 1,
    rest,
    choices: [...choices],
    show: (v) => choices[Math.round(v) - from] ?? '',
    moves: false,
});
const fixed = (p: PrismeParam): PrismeParam => ({ ...p, moves: false });
const OFF_ON = ['Av', 'På'];
const steps = (from: number, to: number) =>
    Array.from({ length: to - from + 1 }, (_, i) => {
        const v = from + i;
        return v > 0 ? `+${v}` : String(v);
    });

const osc = (x: 'a' | 'b', on: number): PrismeParam[] => [
    pick(`${x}_pa`, 'På', OFF_ON, on),
    pick(`${x}_bolge`, 'Bølge', TABLE_NAMES),
    part(`${x}_form`, 'Form', 0.66),
    pick(`${x}_okt`, 'Oktav', steps(-3, 3), 0, -3),
    pick(`${x}_halv`, 'Halvtoner', steps(-12, 12), 0, -12),
    both(`${x}_fin`, 'Fin', (v) => `${v > 0 ? '+' : ''}${Math.round(v * 100)} cent`),
    pick(`${x}_stem`, 'Stemmer', ['1', '2', '3', '4', '5', '6', '7', '8', '9'], 1, 1),
    part(`${x}_spred`, 'Spredning', 0.25),
    part(`${x}_bred`, 'Bredde', 0.7),
    pick(`${x}_boytype`, 'Bøying', WARPS),
    part(`${x}_boy`, 'Bøy', 0),
    part(`${x}_niva`, 'Styrke', 0.75),
    both(`${x}_side`, 'Side', side),
];
const env = (n: number, a: number, d: number, s: number, r: number): PrismeParam[] => [
    fixed(part(`e${n}_a`, 'Anslag', a, seconds)),
    fixed(part(`e${n}_d`, 'Fall', d, seconds)),
    fixed(part(`e${n}_s`, 'Hold', s)),
    fixed(part(`e${n}_r`, 'Slipp', r, seconds)),
];
const lfo = (n: number, rate: number): PrismeParam[] => [
    pick(`l${n}_fart`, 'Fart', LFO_NAMES, rate),
    pick(`l${n}_modus`, 'Starter', LFO_MODES),
];

export const PARAMS: PrismeParam[] = [
    ...osc('a', 1),
    ...osc('b', 0),
    pick('sub_form', 'Sub', SUBS),
    pick('sub_okt', 'Sub-oktav', ['-2', '-1', '0'], -1, -2),
    part('sub_niva', 'Sub'),
    pick('stoy_type', 'Støy', NOISES),
    part('stoy_niva', 'Støy'),
    pick('f_pa', 'Filter på', OFF_ON, 1),
    pick('f_type', 'Filter', FILTERS, 1),
    part('f_apning', 'Åpning', 0.75, hertz),
    part('f_spiss', 'Spiss', 0.1),
    part('f_driv', 'Driv', 0),
    fixed(part('f_folg', 'Følg tonen', 0)),
    part('f_miks', 'Miks', 1),
    pick('f_a', 'Bølge A', OFF_ON, 1),
    pick('f_b', 'Bølge B', OFF_ON, 1),
    pick('f_s', 'Sub', OFF_ON, 0),
    pick('f_n', 'Støy', OFF_ON, 1),
    ...env(1, 0.05, 0.4, 1, 0.22),
    ...env(2, 0.02, 0.38, 0, 0.3),
    ...env(3, 0.02, 0.3, 0, 0.3),
    ...lfo(1, 9),
    ...lfo(2, 6),
    ...lfo(3, 2),
    both('tone', 'Tonehøyde', (v) => `${v > 0 ? '+' : ''}${(v * 24).toFixed(1).replace('.', ',')}`),
    fixed(part('glid', 'Gli', 0)),
    pick('mono', 'Spiller', ['Akkorder', 'Én tone', 'Én tone, bundet']),
    part('volum', 'Tonestyrke', 0.7),
    part('ut', 'Volum', 0.5),
    part('x_vreng', 'Vreng'),
    pick('x_vrengtype', 'Vrengtype', FX_DRIVES),
    part('x_press', 'Trebånd'),
    part('x_kor', 'Kor'),
    part('x_ekko', 'Ekko'),
    pick(
        'x_ekkotid',
        'Ekko-tid',
        ['1/16', '1/8 triol', '1/8', '1/8 punktert', '1/4', '1/4 punktert'],
        3
    ),
    fixed(part('x_ekkoigjen', 'Gjentar', 0.4)),
    part('x_rom', 'Rom'),
    fixed(part('x_romstr', 'Størrelse', 0.5)),
    part('m1', 'Makro 1'),
    part('m2', 'Makro 2'),
    part('m3', 'Makro 3'),
    part('m4', 'Makro 4'),
];
export const INDEX: Record<string, number> = Object.fromEntries(PARAMS.map(({ id }, i) => [id, i]));
export const paramOf = (id: string) => PARAMS[INDEX[id]];

/** Det som kan bevege knottene. */
export const SOURCES = [
    { id: 'e2', name: 'Kurve 2' },
    { id: 'e3', name: 'Kurve 3' },
    { id: 'l1', name: 'Puls 1' },
    { id: 'l2', name: 'Puls 2' },
    { id: 'l3', name: 'Puls 3' },
    { id: 'slag', name: 'Anslag' },
    { id: 'hoyde', name: 'Tonehøyde' },
    { id: 'slump', name: 'Tilfeldig' },
    { id: 'm1', name: 'Makro 1' },
    { id: 'm2', name: 'Makro 2' },
    { id: 'm3', name: 'Makro 3' },
    { id: 'm4', name: 'Makro 4' },
] as const;
export type SourceId = (typeof SOURCES)[number]['id'];
export const SOURCE_INDEX = Object.fromEntries(SOURCES.map(({ id }, i) => [id, i])) as Record<
    SourceId,
    number
>;

/** Én kobling: kilden beveger knotten så mye, fra -1 til 1 av hele veien. */
export interface Link {
    from: SourceId;
    to: string;
    size: number;
}
export const MAX_LINKS = 24;

export interface PrismePatch {
    values: Record<string, number>;
    links: Link[];
    /** Formen på de tre pulsene, 32 punkter hver. */
    shapes: number[][];
    /** Hva de fire makroknottene heter i denne lyden. */
    macros: string[];
}

export const PRISME: DeviceSpec = {
    id: 'prisme',
    name: 'Prisme',
    text: 'Den store synthen',
    group: 'Lyd',
    params: PARAMS,
};

/** Navn på knotten når den står alene. */
export function longName(id: string, macros?: string[]): string {
    if (/^m\d$/.test(id)) return macros?.[Number(id[1]) - 1] || paramOf(id).name;
    const { name } = paramOf(id);
    if (id.startsWith('a_')) return `A: ${name}`;
    if (id.startsWith('b_')) return `B: ${name}`;
    return name;
}

const draw = (f: (x: number) => number) =>
    Array.from({ length: LFO_POINTS }, (_, i) => Math.min(1, Math.max(0, f(i / LFO_POINTS))));
export const LFO_SHAPES: { name: string; points: number[] }[] = [
    { name: 'Bølge', points: draw((x) => 0.5 - 0.5 * Math.cos(2 * Math.PI * x)) },
    { name: 'Trekant', points: draw((x) => 1 - Math.abs(2 * x - 1)) },
    { name: 'Nedover', points: draw((x) => (1 - x) ** 1.6) },
    { name: 'Oppover', points: draw((x) => x ** 1.6) },
    { name: 'Av og på', points: draw((x) => (x < 0.5 ? 1 : 0)) },
    { name: 'Yoi', points: draw((x) => Math.sin(Math.PI * Math.min(1, x * 1.35)) ** 0.7) },
    { name: 'To hopp', points: draw((x) => (x < 0.4 ? 1 - x * 2 : 1.1 - (x - 0.4) * 1.8)) },
    { name: 'Trapp', points: draw((x) => Math.floor(x * 4) / 3) },
    {
        name: 'Hakkete',
        points: draw((x) => [1, 0.2, 0.7, 0, 0.9, 0.45, 0.1, 0.6][Math.floor(x * 8)]),
    },
    { name: 'Pumpe', points: draw((x) => Math.min(1, x * 1.5) ** 0.6) },
    { name: 'Pust', points: draw((x) => (x < 0.25 ? x * 4 : (1 - x) / 0.75) ** 1.3) },
];
const shapeOf = (name: string) => LFO_SHAPES.find((s) => s.name === name)!.points;

const RESTS = Object.fromEntries(PARAMS.map((p) => [p.id, p.rest]));

/** «l1>f_apning:.5» er puls 1 som beveger åpningen halve veien opp. */
export function prisme(
    values: Record<string, number>,
    links = '',
    shapes: string[] = [],
    macros: string[] = []
): PrismePatch {
    return {
        values: { ...RESTS, ...values },
        links: links
            .split(/\s+/)
            .filter(Boolean)
            .map((text) => {
                const [, from, to, size] = /^(\w+)>(\w+):(-?[\d.]+)$/.exec(text)!;
                return { from: from as SourceId, to, size: Number(size) };
            }),
        shapes: [0, 1, 2].map((i) => shapeOf(shapes[i] ?? 'Bølge')),
        macros: [0, 1, 2, 3].map((i) => macros[i] ?? ''),
    };
}
export const EMPTY = prisme({});

/* --- Lagring ------------------------------------------------------------------------ */

const limit = (v: unknown, min: number, max: number, rest: number) =>
    typeof v === 'number' && Number.isFinite(v) ? Math.min(max, Math.max(min, v)) : rest;

/** Slipper bare gjennom gyldige verdier fra en fil. */
export function readPrisme(data: Record<string, unknown>): PrismePatch {
    const values = (data.values ?? {}) as Record<string, unknown>;
    const links = Array.isArray(data.links) ? (data.links as Partial<Link>[]) : [];
    const shapes = Array.isArray(data.shapes) ? (data.shapes as unknown[]) : [];
    const macros = Array.isArray(data.macros) ? (data.macros as unknown[]) : [];
    return {
        values: Object.fromEntries(
            PARAMS.map((p) => [p.id, limit(values[p.id], p.min, p.max, p.rest)])
        ),
        links: links
            .filter((l) => l && l.from! in SOURCE_INDEX && PARAMS[INDEX[l.to!]]?.moves)
            .slice(0, MAX_LINKS)
            .map((l) => ({ from: l.from!, to: l.to!, size: limit(l.size, -1, 1, 0) })),
        shapes: [0, 1, 2].map((i) => {
            const points = Array.isArray(shapes[i]) ? (shapes[i] as unknown[]) : [];
            return LFO_SHAPES[0].points.map((rest, k) => limit(points[k], 0, 1, rest));
        }),
        macros: [0, 1, 2, 3].map((i) =>
            typeof macros[i] === 'string' ? (macros[i] as string).slice(0, 20) : ''
        ),
    };
}
