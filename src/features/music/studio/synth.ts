import type { DeviceSpec, Param } from './devices';
import { TABLES } from './wavetables';

/* Bølgesynthen: knottene, pulsformene og hvordan en lyd beskrives. Lyden lages i synthVoice.ts. */

export const SHAPE_POINTS = 32;

export interface Patch {
    values: Record<string, number>;
    /** Formen på pulsen (LFO), 32 punkter fra 0 til 1. */
    shape: number[];
}

/** Lengden på én runde av pulsen, i slag. */
export const PULSE_RATES = [4, 2, 1, 2 / 3, 0.5, 1 / 3, 0.25, 1 / 6, 0.125];
export const PULSE_NAMES = [
    '1 takt',
    '1/2',
    '1/4',
    '1/4 triol',
    '1/8',
    '1/8 triol',
    '1/16',
    '1/16 triol',
    '1/32',
];

const draw = (f: (x: number) => number) =>
    Array.from({ length: SHAPE_POINTS }, (_, i) => Math.min(1, Math.max(0, f(i / SHAPE_POINTS))));

export const PULSE_SHAPES: { name: string; points: number[] }[] = [
    { name: 'Wob', points: draw((x) => 0.5 - 0.5 * Math.cos(2 * Math.PI * x)) },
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
];

const percent = (v: number) => `${Math.round(v * 100)} %`;
const part = (id: string, name: string, rest = 0): Param => ({
    id,
    name,
    min: 0,
    max: 1,
    rest,
    show: percent,
});
const both = (id: string, name: string): Param => ({
    id,
    name,
    min: -1,
    max: 1,
    rest: 0,
    show: (v) => `${v > 0 ? '+' : ''}${percent(v)}`,
});
const pick = (id: string, name: string, choices: string[], rest = 0): Param => ({
    id,
    name,
    min: 0,
    max: choices.length - 1,
    rest,
    choices,
    show: (v) => choices[Math.round(v)] ?? '',
});

export const VOICES = [1, 2, 3, 5];
/** Hvor fort den skjulte bølgen i FM svinger, mot tonen selv. */
export const RATIOS = [0.5, 1, 1.5, 2, 3, 4, 7, 1.41];

export const SYNTH: DeviceSpec = {
    id: 'synth',
    name: 'Bølgesynth',
    text: 'Bygg lyden helt fra bunnen',
    group: 'Lyd',
    params: [
        pick(
            'bolge',
            'Bølge',
            TABLES.map(({ name }) => name)
        ),
        part('form', 'Form', 0.4),
        pick('stemmer', 'Stemmer', VOICES.map(String)),
        part('spredning', 'Spredning', 0.3),
        part('fm', 'FM'),
        pick('fmtone', 'FM-tone', ['1/2', '1', '1 1/2', '2', '3', '4', '7', 'Skeiv'], 1),
        part('stoy', 'Støy'),
        part('sub', 'Sub', 0.4),
        pick('filter', 'Filter', ['Mykt', 'Bratt', 'Smalt', 'Tynt', 'Snakk', 'Kam', 'Hull'], 1),
        part('frekvens', 'Åpning', 0.6),
        part('spiss', 'Spiss', 0.2),
        part('vreng', 'Vreng', 0.2),
        pick('vrengtype', 'Vrengtype', ['Varm', 'Hard', 'Brett', 'Skjev']),
        pick('fart', 'Fart', PULSE_NAMES, 4),
        both('p_form', 'Form'),
        both('p_filter', 'Åpning'),
        both('p_fm', 'FM'),
        part('p_volum', 'Volum'),
        part('s_tid', 'Tid', 0.35),
        both('s_form', 'Form'),
        both('s_filter', 'Åpning'),
        both('s_fm', 'FM'),
        part('glid', 'Gli'),
        pick('mono', 'Spiller', ['Akkorder', 'Én tone']),
    ],
};

/** Navn på knotten når den står alene, for eksempel i lista over kurver. */
export const fullName = ({ id, name }: Param) =>
    id.startsWith('p_') ? `Puls til ${name}` : id.startsWith('s_') ? `Slag til ${name}` : name;

export const patch = (values: Record<string, number>, shape = 'Wob'): Patch => ({
    values: { ...Object.fromEntries(SYNTH.params.map((p) => [p.id, p.rest])), ...values },
    shape: PULSE_SHAPES.find(({ name }) => name === shape)!.points,
});

const any = (size: number) => Math.floor(Math.random() * size);
const between = (low: number, high: number) => low + Math.random() * (high - low);
const some = (chance: number, low: number, high: number) =>
    Math.random() < chance ? between(low, high) : 0;

/** En tilfeldig lyd som alltid har kraft og bevegelse. */
export function surprisePatch(): Patch {
    return patch(
        {
            bolge: any(TABLES.length),
            form: between(0.1, 0.8),
            stemmer: any(VOICES.length),
            spredning: between(0.1, 0.5),
            fm: some(0.6, 0.1, 0.6),
            fmtone: any(RATIOS.length - 1),
            stoy: some(0.25, 0.05, 0.2),
            sub: between(0.4, 0.7),
            filter: any(7),
            frekvens: between(0.3, 0.6),
            spiss: between(0.1, 0.6),
            vreng: between(0.2, 0.75),
            vrengtype: any(4),
            fart: 2 + any(6),
            p_form: some(0.7, -0.7, 0.9),
            p_filter: between(0.2, 0.5),
            p_fm: some(0.5, 0.1, 0.7),
            p_volum: some(0.3, 0.4, 1),
            s_tid: between(0.1, 0.6),
            s_form: some(0.4, -0.6, 0.6),
            s_filter: some(0.4, 0.1, 0.5),
            s_fm: some(0.4, 0.1, 0.7),
            glid: some(0.4, 0.1, 0.5),
            mono: 1,
        },
        PULSE_SHAPES[any(PULSE_SHAPES.length)].name
    );
}
