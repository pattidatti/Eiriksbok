import type { PrismePatch } from './prisme/spec';
import { PRISME_GROUPS, PRISME_SOUNDS } from './prisme/presets';
import { patch, type Patch } from './synth';

/* Alle instrumentene. En lyd er en oppskrift: hvilke bølger som blandes, hvordan filteret beveger
   seg, og hvor fort tonen kommer og går. */

export interface Wave {
    type: OscillatorType | 'noise';
    semi: number;
    cents: number;
    gain: number;
}

export interface Envelope {
    attack: number;
    decay: number;
    sustain: number;
    release: number;
    gain: number;
}

export type Recipe = Envelope &
    (
        | { kind: 'piano' }
        | { kind: 'sample' }
        | { kind: 'crackle' }
        | { kind: 'pluck'; soft: number }
        | { kind: 'wt'; patch: Patch }
        | { kind: 'prisme'; patch: PrismePatch }
        | { kind: 'fm'; ratio: number; depth: number; fade: number }
        | {
              kind: 'waves';
              waves: Wave[];
              cutoff: number;
              sweep: number;
              sweepTime: number;
              q: number;
              vibrato: number;
              /** Tonen starter så mange halvtoner over (eller under) og glir på plass. */
              bend: number;
          }
    );

/** Et instrument som finnes som ekte opptak. Oppskriften brukes bare til opptaket er hentet. */
export interface Recorded {
    gain: number;
    release: number;
    /** Sekunder av anslaget som hoppes over, så trege toner ikke kommer for sent. */
    skip?: number;
}

export interface Instrument {
    id: string;
    name: string;
    group: SoundGroup;
    octave: number;
    recipe: Recipe;
    recorded?: Recorded;
}

export const SOUND_GROUPS = [
    ...PRISME_GROUPS,
    'Tangenter',
    'Orgel',
    'Klokker',
    'Gitar',
    'Bass',
    'Dubstep og neuro',
    'Synth-solo',
    'Plukk',
    'Teppe',
    'Strykere',
    'Blås',
    'Stemme',
    'Rare lyder',
] as const;
export type SoundGroup = (typeof SOUND_GROUPS)[number];

/** Attack, decay, sustain, release og styrke. */
type Shape = [number, number, number, number, number];

const shape = ([attack, decay, sustain, release, gain]: Shape): Envelope => ({
    attack,
    decay,
    sustain,
    release,
    gain,
});

const TYPES: Record<string, Wave['type']> = {
    si: 'sine',
    tr: 'triangle',
    sa: 'sawtooth',
    sq: 'square',
    no: 'noise',
};

/** «sa-7:.4 sq@12:.3» er en sagtann 7 cent under og en firkant 12 halvtoner over. */
const waves = (text: string): Wave[] =>
    text.split(' ').map((part) => {
        const [, type, semi, cents, gain] = /^(..)(?:@(-?\d+))?([+-]\d+)?:(.+)$/.exec(part)!;
        return {
            type: TYPES[type],
            semi: Number(semi ?? 0),
            cents: Number(cents ?? 0),
            gain: Number(gain),
        };
    });

interface Extra {
    sweep?: number;
    sweepTime?: number;
    q?: number;
    vibrato?: number;
    bend?: number;
}

const w = (
    group: SoundGroup,
    id: string,
    name: string,
    octave: number,
    mix: string,
    cutoff: number,
    env: Shape,
    { sweep = 0, sweepTime = 0.12, q = 0.7, vibrato = 0, bend = 0 }: Extra = {}
): Instrument => ({
    id,
    name,
    group,
    octave,
    recipe: {
        kind: 'waves',
        waves: waves(mix),
        cutoff,
        sweep,
        sweepTime,
        q,
        vibrato,
        bend,
        ...shape(env),
    },
});

const fm = (
    group: SoundGroup,
    id: string,
    name: string,
    octave: number,
    [ratio, depth, fade]: [number, number, number],
    env: Shape
): Instrument => ({
    id,
    name,
    group,
    octave,
    recipe: { kind: 'fm', ratio, depth, fade, ...shape(env) },
});

const pluck = (id: string, name: string, octave: number, soft: number, env: Shape): Instrument => ({
    id,
    name,
    group: 'Gitar',
    octave,
    recipe: { kind: 'pluck', soft, ...shape(env) },
});

/** Lyd på bølgesynthen. */
const wt = (
    id: string,
    name: string,
    octave: number,
    env: Shape,
    pulse: string,
    values: Record<string, number>
): Instrument => ({
    id,
    name,
    group: 'Dubstep og neuro',
    octave,
    recipe: { kind: 'wt', patch: patch(values, pulse), ...shape(env) },
});
const HOLD: Shape = [0.004, 0.3, 1, 0.03, 0.5];

const RECORDED: Record<string, Recorded> = {
    gitar: { gain: 1.17, release: 0.09 },
    nylon: { gain: 0.89, release: 0.1 },
    elgitar: { gain: 1.07, release: 0.05 },
    palm: { gain: 2.2, release: 0.04 },
    ukulele: { gain: 0.97, release: 0.08 },
    bass: { gain: 1.56, release: 0.05 },
    kontrabass: { gain: 1.14, release: 0.07 },
    strykere: { gain: 0.69, release: 0.16, skip: 0.03 },
    cello: { gain: 0.76, release: 0.13, skip: 0.03 },
    fiolin: { gain: 0.42, release: 0.1, skip: 0.02 },
    staccato: { gain: 0.9, release: 0.12 },
    pizzicato: { gain: 1.28, release: 0.15 },
    harpe: { gain: 1.34, release: 0.5 },
    floyte: { gain: 0.69, release: 0.07 },
    klarinett: { gain: 0.59, release: 0.07 },
    obo: { gain: 0.49, release: 0.07 },
    trompet: { gain: 0.83, release: 0.06 },
    messing: { gain: 0.92, release: 0.08 },
    horn: { gain: 0.99, release: 0.1 },
    tuba: { gain: 1.42, release: 0.08 },
    saksofon: { gain: 0.53, release: 0.06 },
    marimba: { gain: 0.97, release: 0.2 },
    xylofon: { gain: 1.18, release: 0.15 },
    elpiano: { gain: 0.9, release: 0.08 },
    kirkeorgel: { gain: 0.6, release: 0.15 },
};

const MIXED: Instrument[] = [
    {
        id: 'piano',
        name: 'Piano',
        group: 'Tangenter',
        octave: 4,
        recipe: { kind: 'piano', ...shape([0.002, 9, 1, 0.12, 1.77]) },
    },
    {
        id: 'flygel-myk',
        name: 'Dempet piano',
        group: 'Tangenter',
        octave: 4,
        recipe: { kind: 'piano', ...shape([0.02, 3, 0.2, 0.25, 1.95]) },
    },
    fm('Tangenter', 'elpiano', 'El-piano', 4, [1, 1.6, 0.5], [0.003, 1.2, 0, 0.12, 0.39]),
    fm('Tangenter', 'rhodes', 'Mykt el-piano', 4, [1, 0.8, 0.9], [0.004, 1.8, 0, 0.18, 0.32]),
    fm('Tangenter', 'dx', '80-talls piano', 4, [7, 0.35, 0.3], [0.002, 1.3, 0, 0.2, 0.32]),
    w(
        'Tangenter',
        'clav',
        'Funky clavinet',
        4,
        'sq:.4 sa+4:.3',
        1800,
        [0.002, 0.28, 0.1, 0.03, 0.81],
        { sweep: 2.5, q: 4 }
    ),
    w('Tangenter', 'cembalo', 'Cembalo', 4, 'sa:.4 sq@12:.25', 6500, [0.001, 0.5, 0, 0.05, 1.25], {
        sweep: 1,
    }),
    w('Tangenter', 'spill', 'Dataspill', 4, 'sq:.5', 9000, [0.001, 0.2, 0.55, 0.03, 0.6]),

    w(
        'Orgel',
        'orgel',
        'Orgel',
        4,
        'si:.5 si@12:.35 si@19:.2 si@-12:.3',
        5000,
        [0.008, 0.1, 1, 0.03, 0.26]
    ),
    w(
        'Orgel',
        'kirkeorgel',
        'Kirkeorgel',
        4,
        'si:.4 tr@12:.3 si@24:.2 si@-12:.4 sa@12:.05',
        6000,
        [0.06, 0.1, 1, 0.12, 0.29]
    ),
    w(
        'Orgel',
        'house-orgel',
        'House-orgel',
        3,
        'si:.6 si@12:.3 si@7:.18 sq@24:.04',
        3500,
        [0.002, 0.25, 0.35, 0.05, 0.44]
    ),
    w(
        'Orgel',
        'trekkspill',
        'Trekkspill',
        4,
        'sa-9:.3 sa+9:.3 sq@12:.12',
        2800,
        [0.05, 0.2, 0.9, 0.06, 0.6],
        { vibrato: 5 }
    ),
    w(
        'Orgel',
        'munnspill',
        'Munnspill',
        4,
        'sq:.35 sa+6:.25',
        2400,
        [0.04, 0.2, 0.85, 0.05, 0.47],
        { vibrato: 14 }
    ),

    fm('Klokker', 'klokkespill', 'Klokkespill', 5, [3.5, 1.4, 0.25], [0.002, 0.9, 0, 0.5, 0.34]),
    fm('Klokker', 'vibrafon', 'Vibrafon', 4, [4, 0.35, 0.2], [0.003, 1.6, 0, 0.5, 0.31]),
    fm('Klokker', 'marimba', 'Marimba', 4, [4, 0.6, 0.05], [0.001, 0.32, 0, 0.12, 0.54]),
    fm('Klokker', 'xylofon', 'Xylofon', 5, [3, 1, 0.04], [0.001, 0.2, 0, 0.08, 0.73]),
    fm('Klokker', 'kirkeklokke', 'Kirkeklokke', 4, [1.41, 2.4, 1.4], [0.002, 3, 0, 1.2, 0.27]),
    fm('Klokker', 'spilledase', 'Spilledåse', 6, [5, 0.5, 0.12], [0.001, 0.7, 0, 0.3, 0.3]),
    fm('Klokker', 'kalimba', 'Tommelpiano', 5, [2.8, 0.7, 0.06], [0.001, 0.6, 0, 0.15, 0.39]),
    fm('Klokker', 'steeldrum', 'Steel drum', 4, [1.98, 1.1, 0.35], [0.003, 0.7, 0, 0.12, 0.37]),

    pluck('gitar', 'Kassegitar', 3, 0.5, [0.002, 9, 1, 0.08, 0.75]),
    pluck('nylon', 'Nylongitar', 3, 0.22, [0.002, 9, 1, 0.12, 0.68]),
    pluck('elgitar', 'Elgitar', 3, 0.6, [0.002, 9, 1, 0.08, 0.8]),
    pluck('ukulele', 'Ukulele', 4, 0.35, [0.002, 0.7, 0.1, 0.08, 1.23]),
    pluck('palm', 'Dempet elgitar', 3, 0.4, [0.002, 0.12, 0.03, 0.04, 1.91]),
    pluck('harpe', 'Harpe', 4, 0.28, [0.002, 9, 1, 0.8, 0.82]),
    pluck('koto', 'Koto', 4, 0.95, [0.001, 9, 1, 0.2, 1.26]),

    w('Bass', 'trekant', 'Dataspillbass', 2, 'tr:1', 12000, [0.001, 0.3, 0.8, 0.02, 0.6]),
    w('Bass', 'bass', 'Bassgitar', 2, 'tr:.8 sa:.18', 700, [0.004, 0.5, 0.45, 0.04, 0.54], {
        sweep: 1.5,
    }),
    w('Bass', 'kontrabass', 'Kontrabass', 2, 'tr:.8 si:.4', 480, [0.01, 0.5, 0.15, 0.06, 0.44], {
        sweep: 1.5,
        bend: -0.5,
    }),
    w('Bass', 'slapp', 'Slapp-bass', 2, 'sa:.4 tr:.6', 700, [0.002, 0.25, 0.2, 0.03, 0.84], {
        sweep: 6,
        sweepTime: 0.04,
        q: 3,
    }),
    w(
        'Bass',
        'synthbass',
        'Synthbass',
        2,
        'sa-6:.45 sq+6:.35 si@-12:.4',
        480,
        [0.004, 0.25, 0.6, 0.04, 0.55],
        { sweep: 4, q: 5 }
    ),
    w('Bass', 'dypbass', 'Dyp 808-bass', 2, 'si:.9 tr:.18', 900, [0.004, 1.2, 0.35, 0.09, 0.55], {
        sweep: 1,
        bend: 5,
    }),
    w('Bass', 'sub', 'Sub', 2, 'si:1', 400, [0.008, 0.1, 1, 0.05, 0.43]),
    w('Bass', 'acid', 'Acid', 2, 'sa:.6', 340, [0.002, 0.2, 0.3, 0.03, 1.24], {
        sweep: 9,
        sweepTime: 0.09,
        q: 14,
    }),
    w(
        'Bass',
        'reese',
        'Reese',
        2,
        'sa-16:.4 sa+16:.4 si@-12:.35',
        620,
        [0.01, 0.2, 0.95, 0.06, 0.59],
        { q: 2 }
    ),
    w(
        'Bass',
        'wobbel',
        'Røff synthbass',
        2,
        'sq-9:.35 sa+9:.4 sq@-12:.3',
        900,
        [0.004, 0.3, 0.8, 0.05, 0.49],
        { sweep: 1.5, q: 7 }
    ),
    w(
        'Bass',
        'housebass',
        'Rund housebass',
        2,
        'sq:.35 si:.6',
        520,
        [0.002, 0.18, 0.25, 0.03, 0.68],
        { sweep: 2.5, q: 2 }
    ),
    fm('Bass', 'fmbass', '80-talls bass', 2, [1, 2.4, 0.12], [0.002, 0.5, 0.2, 0.04, 0.48]),

    wt('b-start', 'Bølgesynth', 2, HOLD, 'Wob', { mono: 1 }),
    wt('b-wobbel', 'Wobbel', 2, HOLD, 'Wob', {
        bolge: 0,
        form: 0.72,
        stemmer: 2,
        spredning: 0.25,
        sub: 0.6,
        filter: 1,
        frekvens: 0.22,
        spiss: 0.35,
        vreng: 0.45,
        p_filter: 0.42,
        fart: 4,
        mono: 1,
    }),
    wt('b-knurr', 'Knurr', 2, HOLD, 'Yoi', {
        bolge: 4,
        form: 0.1,
        stemmer: 1,
        spredning: 0.2,
        fm: 0.3,
        fmtone: 1,
        sub: 0.55,
        filter: 4,
        frekvens: 0.15,
        spiss: 0.45,
        vreng: 0.6,
        vrengtype: 1,
        p_form: 0.75,
        p_filter: 0.7,
        p_fm: 0.25,
        fart: 4,
        mono: 1,
    }),
    wt('b-yoi', 'Yoi', 2, HOLD, 'Yoi', {
        bolge: 3,
        form: 0,
        stemmer: 2,
        spredning: 0.18,
        fm: 0.12,
        fmtone: 3,
        sub: 0.55,
        filter: 4,
        frekvens: 0.05,
        spiss: 0.7,
        vreng: 0.5,
        p_form: 0.9,
        p_filter: 0.9,
        fart: 2,
        mono: 1,
    }),
    wt('b-skrik', 'Skrik', 3, HOLD, 'Hakkete', {
        bolge: 2,
        form: 0.35,
        stemmer: 2,
        spredning: 0.3,
        fm: 0.35,
        fmtone: 3,
        sub: 0.35,
        filter: 2,
        frekvens: 0.62,
        spiss: 0.35,
        vreng: 0.75,
        vrengtype: 2,
        p_form: 0.6,
        p_filter: 0.2,
        s_fm: 0.4,
        s_tid: 0.4,
        fart: 5,
        mono: 1,
        glid: 0.3,
    }),
    wt('b-riddim', 'Riddim', 2, HOLD, 'Nedover', {
        bolge: 1,
        form: 0.3,
        stemmer: 1,
        spredning: 0.12,
        fm: 0.2,
        fmtone: 1,
        sub: 0.65,
        filter: 5,
        frekvens: 0.2,
        spiss: 0.5,
        vreng: 0.65,
        vrengtype: 1,
        p_form: 0.5,
        p_filter: 0.6,
        p_volum: 0.7,
        fart: 5,
        mono: 1,
    }),
    wt('b-maskin', 'Maskin', 2, HOLD, 'Trapp', {
        bolge: 7,
        form: 0.25,
        stemmer: 1,
        spredning: 0.15,
        fm: 0.15,
        fmtone: 4,
        sub: 0.55,
        filter: 1,
        frekvens: 0.45,
        spiss: 0.55,
        vreng: 0.6,
        vrengtype: 2,
        p_form: 0.65,
        p_filter: 0.25,
        fart: 5,
        mono: 1,
    }),
    wt('n-reese', 'Neuro-reese', 2, [0.01, 0.3, 1, 0.05, 0.5], 'Wob', {
        bolge: 0,
        form: 0.66,
        stemmer: 3,
        spredning: 0.34,
        sub: 0.55,
        filter: 6,
        frekvens: 0.35,
        spiss: 0.6,
        vreng: 0.5,
        vrengtype: 0,
        p_filter: 0.3,
        fart: 0,
        mono: 1,
        glid: 0.35,
    }),
    wt('n-neuro', 'Neurobass', 2, HOLD, 'Yoi', {
        bolge: 5,
        form: 0.15,
        stemmer: 2,
        spredning: 0.26,
        fm: 0.25,
        fmtone: 1,
        sub: 0.55,
        filter: 6,
        frekvens: 0.3,
        spiss: 0.8,
        vreng: 0.7,
        vrengtype: 0,
        p_form: 0.55,
        p_filter: 0.45,
        p_fm: 0.35,
        fart: 3,
        mono: 1,
        glid: 0.25,
    }),
    wt('n-snakk', 'Neurosnakk', 2, HOLD, 'To hopp', {
        bolge: 4,
        form: 0.25,
        stemmer: 2,
        spredning: 0.22,
        fm: 0.35,
        fmtone: 0,
        sub: 0.55,
        filter: 4,
        frekvens: 0.25,
        spiss: 0.6,
        vreng: 0.7,
        vrengtype: 2,
        p_form: 0.4,
        p_filter: 0.6,
        p_fm: 0.3,
        fart: 4,
        mono: 1,
        glid: 0.2,
    }),
    wt('n-stikk', 'Neurostikk', 2, [0.002, 0.18, 0.25, 0.04, 0.6], 'Nedover', {
        bolge: 6,
        form: 0.1,
        stemmer: 2,
        spredning: 0.3,
        fm: 0.2,
        fmtone: 3,
        sub: 0.6,
        filter: 1,
        frekvens: 0.35,
        spiss: 0.4,
        vreng: 0.65,
        s_form: 0.8,
        s_filter: 0.45,
        s_fm: 0.5,
        s_tid: 0.28,
        fart: 4,
        mono: 1,
    }),
    wt('n-vegg', 'Lydvegg', 2, [0.02, 0.4, 1, 0.1, 0.5], 'Wob', {
        bolge: 6,
        form: 0.3,
        stemmer: 3,
        spredning: 0.45,
        fm: 0.1,
        sub: 0.5,
        filter: 5,
        frekvens: 0.35,
        spiss: 0.7,
        vreng: 0.55,
        p_form: 0.35,
        p_filter: 0.35,
        fart: 1,
        mono: 1,
    }),
    wt('n-laser', 'Zap', 4, [0.001, 0.12, 0, 0.05, 1.7], 'Nedover', {
        bolge: 2,
        form: 0.2,
        stemmer: 0,
        fm: 0.1,
        fmtone: 6,
        sub: 0,
        filter: 1,
        frekvens: 0.6,
        spiss: 0.4,
        vreng: 0.35,
        s_form: 0.8,
        s_filter: 0.3,
        s_fm: 0.9,
        s_tid: 0.25,
    }),
    wt('n-atmos', 'Mørk himmel', 4, [0.6, 1, 0.9, 0.35, 0.6], 'Wob', {
        bolge: 5,
        form: 0.1,
        stemmer: 1,
        spredning: 0.4,
        fm: 0.05,
        fmtone: 3,
        stoy: 0.12,
        sub: 0.2,
        filter: 1,
        frekvens: 0.52,
        spiss: 0.15,
        vreng: 0.05,
        p_form: 0.3,
        p_filter: 0.12,
        fart: 0,
    }),

    wt('n-stig', 'Lang stigning', 4, [7, 1, 1, 0.05, 0.9], 'Nedover', {
        bolge: 2,
        form: 0.2,
        stemmer: 2,
        spredning: 0.5,
        stoy: 0.35,
        sub: 0,
        filter: 1,
        frekvens: 0.72,
        spiss: 0.2,
        vreng: 0.3,
        p_form: 0.5,
        p_volum: 0.6,
        fart: 6,
    }),
    w(
        'Synth-solo',
        'lead',
        'Synth-solo',
        4,
        'sa-7:.4 sq+7:.3',
        2400,
        [0.01, 0.3, 0.7, 0.06, 0.62],
        { sweep: 1.4, q: 2, vibrato: 9 }
    ),
    w(
        'Synth-solo',
        'supersag',
        'Supersag',
        4,
        'sa-18:.22 sa-8:.24 sa+9:.24 sa+19:.22',
        6500,
        [0.005, 0.4, 0.75, 0.12, 0.76],
        { sweep: 0.5 }
    ),
    w(
        'Synth-solo',
        'firkant',
        'Firkant-solo',
        5,
        'sq:.4 sq@-12+5:.2',
        3800,
        [0.005, 0.2, 0.8, 0.05, 0.49],
        { vibrato: 12 }
    ),
    w('Synth-solo', 'gfunk', 'G-funk', 5, 'si:.5 sa:.12', 3000, [0.03, 0.2, 0.95, 0.08, 0.44], {
        vibrato: 22,
        bend: -1.5,
    }),
    w(
        'Synth-solo',
        'hoover',
        'Rave-solo',
        4,
        'sa-22:.3 sq@-12:.25 sa+20:.3',
        3600,
        [0.01, 0.3, 0.8, 0.12, 0.62],
        { sweep: 0.8, bend: -4 }
    ),
    w(
        'Synth-solo',
        'skarp',
        'Skarp solo',
        4,
        'sa:.45 sa@7+6:.22',
        4200,
        [0.004, 0.3, 0.65, 0.05, 0.83],
        { sweep: 1, q: 3, vibrato: 7 }
    ),

    w('Plukk', 'plukk', 'Synth-plukk', 4, 'sa-8:.35 sa+8:.35', 900, [0.002, 0.25, 0, 0.1, 1.78], {
        sweep: 6,
        sweepTime: 0.07,
        q: 2,
    }),
    w(
        'Plukk',
        'trance',
        'Trance-plukk',
        4,
        'sa-14:.26 sa:.2 sa+14:.26 sq@12:.08',
        1600,
        [0.002, 0.3, 0.05, 0.14, 1.68],
        { sweep: 4, sweepTime: 0.1 }
    ),
    w(
        'Plukk',
        'dyp-house',
        'Dyp house',
        4,
        'sq:.35 tr@12:.2',
        700,
        [0.002, 0.22, 0.05, 0.12, 1.32],
        { sweep: 3.5, sweepTime: 0.06 }
    ),
    w('Plukk', 'glass', 'Glass', 5, 'tr:.5 si@19:.18', 5000, [0.001, 0.4, 0, 0.3, 0.95]),
    fm('Plukk', 'tropisk', 'Tropisk', 5, [2, 0.9, 0.08], [0.002, 0.35, 0, 0.12, 0.53]),
    w('Plukk', 'pizzicato', 'Pizzicato', 4, 'sa:.4 tr:.4', 1500, [0.002, 0.13, 0, 0.09, 1.7], {
        sweep: 1.5,
        sweepTime: 0.04,
    }),

    w(
        'Teppe',
        'teppe',
        'Synth-teppe',
        4,
        'sa-12:.33 sa+11:.33 tr@-12:.3',
        1100,
        [0.35, 1, 0.85, 0.4, 0.38],
        { sweep: 0.6 }
    ),
    w(
        'Teppe',
        'varm',
        'Varmt teppe',
        4,
        'tr-7:.45 tr+7:.45 si@-12:.3',
        1300,
        [0.4, 1, 0.9, 0.5, 0.23]
    ),
    w(
        'Teppe',
        'lyst',
        'Lyst teppe',
        4,
        'sa-10:.25 sa@12+9:.18 sa+12:.25',
        3200,
        [0.5, 1, 0.85, 0.6, 0.51]
    ),
    w(
        'Teppe',
        'is',
        'Is',
        5,
        'si:.4 si@12+5:.25 si@19-6:.18 tr:.1',
        7000,
        [0.6, 1.5, 0.8, 0.9, 0.28],
        { vibrato: 6 }
    ),
    w(
        'Teppe',
        'mork',
        'Mørkt teppe',
        3,
        'sa-15:.35 sa+15:.35 sq@-12:.2',
        480,
        [0.7, 1, 0.9, 0.7, 0.34],
        { q: 2 }
    ),
    w('Teppe', 'sveip', 'Sveip', 4, 'sa-13:.33 sa+13:.33', 700, [0.15, 1, 0.9, 0.5, 0.44], {
        sweep: 7,
        sweepTime: 0.9,
        q: 4,
    }),

    w(
        'Strykere',
        'strykere',
        'Strykere',
        4,
        'sa-8:.35 sa+7:.35',
        2300,
        [0.14, 0.6, 0.85, 0.18, 0.46],
        { sweep: 0.2, vibrato: 7 }
    ),
    w('Strykere', 'fiolin', 'Fiolin', 5, 'sa:.5', 3200, [0.07, 0.4, 0.9, 0.08, 0.45], {
        vibrato: 16,
    }),
    w('Strykere', 'cello', 'Cello', 3, 'sa:.5 tr@-12:.12', 1500, [0.08, 0.5, 0.85, 0.12, 0.53], {
        vibrato: 11,
    }),
    w(
        'Strykere',
        'staccato',
        'Korte strykere',
        4,
        'sa-9:.35 sa+9:.35',
        2800,
        [0.012, 0.16, 0.12, 0.08, 1.44],
        { sweep: 0.6 }
    ),
    w(
        'Strykere',
        'disco',
        'Discostrykere',
        5,
        'sa-11:.3 sa+11:.3 sa@-12:.2',
        4200,
        [0.05, 0.5, 0.85, 0.14, 0.51],
        { vibrato: 8 }
    ),

    w(
        'Blås',
        'floyte',
        'Fløyte',
        5,
        'si:.7 tr:.25 si@12:.1 no:.03',
        4000,
        [0.05, 0.2, 0.85, 0.07, 0.3],
        { vibrato: 10 }
    ),
    w(
        'Blås',
        'panfloyte',
        'Panfløyte',
        5,
        'si:.6 si@19:.06 no:.09',
        3500,
        [0.06, 0.3, 0.7, 0.12, 0.47],
        { vibrato: 8 }
    ),
    w('Blås', 'obo', 'Obo', 5, 'sa:.3 sq:.2', 2600, [0.03, 0.2, 0.9, 0.06, 0.5], {
        q: 2,
        vibrato: 8,
    }),
    w('Blås', 'horn', 'Valthorn', 3, 'sa:.35 tr:.4', 900, [0.05, 0.3, 0.85, 0.09, 0.5], {
        sweep: 1,
    }),
    w('Blås', 'trompet', 'Trompet', 4, 'sa:.5 sq:.12', 1900, [0.03, 0.2, 0.8, 0.05, 0.56], {
        sweep: 1.2,
        sweepTime: 0.08,
        q: 2,
        vibrato: 7,
    }),
    w(
        'Blås',
        'messing',
        'Messingrekke',
        4,
        'sa-8:.32 sa+8:.32 sa@-12:.18',
        1900,
        [0.02, 0.25, 0.7, 0.06, 0.82],
        { sweep: 1.8, sweepTime: 0.1 }
    ),
    w(
        'Blås',
        'saksofon',
        'Saksofon',
        4,
        'sq:.28 sa+5:.32 no:.02',
        1700,
        [0.03, 0.3, 0.8, 0.06, 0.59],
        { sweep: 0.8, q: 3, vibrato: 13, bend: -0.7 }
    ),
    w('Blås', 'klarinett', 'Klarinett', 4, 'sq:.45', 1700, [0.04, 0.2, 0.9, 0.06, 0.47], {
        vibrato: 4,
    }),
    w('Blås', 'tuba', 'Tuba', 2, 'sa:.4 si:.5', 520, [0.03, 0.2, 0.8, 0.06, 0.42], { sweep: 0.8 }),

    w(
        'Stemme',
        'kor',
        'Aah-kor',
        4,
        'sa-10:.28 sa+9:.28 no:.02',
        900,
        [0.25, 0.6, 0.9, 0.35, 0.52],
        { q: 5, vibrato: 9 }
    ),
    w('Stemme', 'ooh', 'Ooh-kor', 4, 'tr-9:.4 sa+8:.12 si:.3', 620, [0.2, 0.6, 0.9, 0.35, 0.27], {
        q: 3,
        vibrato: 9,
    }),
    w(
        'Stemme',
        'kutt',
        'Oppkuttet stemme',
        5,
        'sa:.4 sq@12:.08',
        1100,
        [0.01, 0.2, 0.3, 0.06, 1.25],
        { sweep: 1.4, sweepTime: 0.07, q: 7, bend: -2 }
    ),

    w('Rare lyder', 'laser', 'Laser', 5, 'sq:.3 sa:.2', 7000, [0.001, 0.2, 0, 0.05, 0.84], {
        bend: 30,
    }),
    w('Rare lyder', 'ufo', 'Ufo', 5, 'si:.5 tr:.2', 5000, [0.1, 0.2, 0.9, 0.2, 0.31], {
        vibrato: 90,
    }),
    w('Rare lyder', 'vind', 'Vind', 4, 'no:.6', 700, [0.5, 1, 0.8, 0.6, 0.57], {
        sweep: 1.5,
        sweepTime: 0.8,
        q: 7,
    }),
    w(
        'Rare lyder',
        'stigning',
        'Stigning',
        4,
        'no:.25 sa-10:.2 sa+10:.2',
        2600,
        [1.6, 1, 1, 0.08, 0.7],
        { bend: -12 }
    ),
    w('Rare lyder', 'fall', 'Fall', 4, 'no:.4 sa:.15', 1200, [0.002, 1.6, 0, 0.4, 0.53], {
        sweep: 6,
        sweepTime: 0.7,
        bend: 14,
    }),
    w('Rare lyder', 'sus', 'Sus opp', 5, 'no:.6', 9000, [2.2, 1, 1, 0.04, 0.5], {
        sweep: -0.97,
        sweepTime: 1.6,
        q: 2,
    }),
    w('Rare lyder', 'smell', 'Smell', 2, 'si:.9 tr:.25 no:.16', 700, [0.002, 1.5, 0, 0.5, 0.9], {
        sweep: 9,
        sweepTime: 0.18,
        bend: 9,
    }),
    {
        id: 'knitring',
        name: 'Gammel plate',
        group: 'Rare lyder',
        octave: 4,
        recipe: { kind: 'crackle', ...shape([0.3, 9, 1, 0.3, 0.5]) },
    },
    fm('Rare lyder', 'robot', 'Robot', 3, [1.5, 5, 0.6], [0.004, 0.6, 0.4, 0.08, 0.27]),
];

export const INSTRUMENTS: Instrument[] = [
    ...PRISME_SOUNDS.map(({ patch: made, ...sound }): Instrument => ({
        ...sound,
        recipe: { kind: 'prisme', patch: made, ...shape([0.01, 0.3, 1, 0.1, 0.5]) },
    })),
    ...MIXED.map((i) => ({ ...i, recorded: RECORDED[i.id] })),
];

/** Elevens egen lyd, spilt lysere og mørkere på tangentene. */
const SAMPLE: Instrument = {
    id: 'sample',
    name: 'Egen lyd',
    group: 'Rare lyder',
    octave: 4,
    recipe: { kind: 'sample', ...shape([0.002, 9, 1, 0.06, 1]) },
};

export const findInstrument = (id: string) =>
    id === 'sample' ? SAMPLE : (INSTRUMENTS.find((i) => i.id === id) ?? MIXED[0]);

/* --- Trommesett ---------------------------------------------------------------- */

export const DRUMS = [
    'Basstromme',
    'Skarptromme',
    'Klapp',
    'Kantslag',
    'Hi-hat',
    'Åpen hi-hat',
    'Tom, lys',
    'Crash',
    'Tom, dyp',
    'Ride',
    'Shaker',
    'Tamburin',
    'Conga, lys',
    'Conga, dyp',
    'Kubjelle',
    'Knips',
];

export interface Kit {
    id: string;
    name: string;
    kick: { from: number; to: number; drop: number; decay: number; click: number; drive: number };
    snare: { body: number; bodyGain: number; wires: number; decay: number };
    hat: { cutoff: number; decay: number; open: number; gain: number };
    /** Stemmer resten av settet lysere eller dypere. */
    tune: number;
    /** Ekstra trøkk i skarptromma, 0-1. */
    punch: number;
}

const kit = (
    id: string,
    name: string,
    [from, to, drop, decay, click, drive]: number[],
    [body, bodyGain, wires, snareDecay]: number[],
    [cutoff, hatDecay, open, gain]: number[],
    tune = 1,
    punch = 0
): Kit => ({
    id,
    name,
    kick: { from, to, drop, decay, click, drive },
    snare: { body, bodyGain, wires, decay: snareDecay },
    hat: { cutoff, decay: hatDecay, open, gain },
    tune,
    punch,
});

export const KITS: Kit[] = [
    kit(
        'band',
        'Bandtrommer',
        [160, 52, 0.03, 0.11, 0.35, 0],
        [190, 0.5, 1500, 0.075],
        [7500, 0.022, 0.13, 0.32]
    ),
    kit(
        'rock',
        'Rockesett',
        [190, 48, 0.026, 0.13, 0.7, 0.3],
        [175, 0.65, 1100, 0.11],
        [6800, 0.026, 0.18, 0.36],
        0.9
    ),
    kit(
        'jazz',
        'Jazzsett',
        [130, 62, 0.02, 0.09, 0.2, 0],
        [230, 0.35, 2400, 0.05],
        [8200, 0.02, 0.16, 0.26],
        1.15
    ),
    kit(
        'hiphop',
        'Hiphop 808',
        [130, 44, 0.045, 0.3, 0.15, 0],
        [170, 0.4, 2200, 0.06],
        [9000, 0.014, 0.11, 0.28],
        0.95
    ),
    kit(
        'boombap',
        'Boom bap',
        [170, 55, 0.025, 0.1, 0.5, 0.5],
        [200, 0.6, 900, 0.07],
        [5600, 0.022, 0.1, 0.36],
        0.92
    ),
    kit(
        'trap',
        'Trap',
        [150, 40, 0.05, 0.42, 0.3, 0.35],
        [240, 0.35, 1800, 0.09],
        [9800, 0.011, 0.1, 0.3],
        1.05
    ),
    kit(
        'klubb',
        'Klubb',
        [260, 50, 0.022, 0.14, 0.6, 0.2],
        [220, 0.3, 1200, 0.1],
        [8200, 0.026, 0.16, 0.34]
    ),
    kit(
        'techno',
        'Techno 909',
        [230, 46, 0.03, 0.2, 0.4, 0.6],
        [205, 0.45, 1000, 0.12],
        [7600, 0.02, 0.2, 0.38],
        0.88
    ),
    kit(
        'lofi',
        'Lofi',
        [120, 54, 0.03, 0.1, 0.1, 0.2],
        [180, 0.5, 700, 0.06],
        [4200, 0.02, 0.09, 0.4],
        0.9
    ),
    kit(
        'synthwave',
        '80-tall',
        [180, 50, 0.03, 0.16, 0.5, 0.2],
        [185, 0.6, 900, 0.17],
        [7000, 0.02, 0.15, 0.32],
        0.85
    ),
    kit(
        'dataspill',
        'Dataspill',
        [420, 60, 0.02, 0.07, 0, 1],
        [420, 0.4, 3000, 0.05],
        [6000, 0.012, 0.07, 0.34],
        1.6
    ),
    kit(
        'dubstep',
        'Dubstep',
        [320, 48, 0.02, 0.15, 0.7, 0.7],
        [185, 0.8, 900, 0.13],
        [8600, 0.018, 0.16, 0.3],
        0.9,
        0.9
    ),
    kit(
        'neuro',
        'Neurofunk',
        [360, 55, 0.016, 0.085, 0.9, 0.8],
        [215, 0.85, 1300, 0.075],
        [9400, 0.016, 0.1, 0.34],
        1.05,
        1
    ),
];

export const findKit = (id: string) => KITS.find((k) => k.id === id) ?? KITS[0];
