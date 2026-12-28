import { LEVELS } from './levels';
import {
    ECHO_BEATS,
    FILTERS,
    FX_DRIVES,
    LFO_NAMES,
    NOISES,
    prisme,
    SUBS,
    TABLE_NAMES,
    WARPS,
    type PrismePatch,
} from './spec';

/* De ferdige lydene i Prisme. Hver lyd har fire makroer: de fire tingene det er gøyest å skru på. */

export const PRISME_GROUPS = [
    'Prisme: bass',
    'Prisme: knurr',
    'Prisme: solo',
    'Prisme: akkorder',
    'Prisme: plukk',
    'Prisme: teppe',
    'Prisme: rare',
] as const;
type Group = (typeof PRISME_GROUPS)[number];

export interface PrismeSound {
    id: string;
    name: string;
    group: Group;
    octave: number;
    patch: PrismePatch;
}

type Table = (typeof TABLE_NAMES)[number];

/** Én bølgekilde: bølge, form, styrke, stemmer, spredning, og resten ved navn. */
interface Source {
    okt?: number;
    halv?: number;
    fin?: number;
    boy?: [string, number];
    bred?: number;
    side?: number;
}
const source =
    (x: 'a' | 'b') =>
    (table: Table, form: number, level: number, voices = 1, spread = 0.2, more: Source = {}) => ({
        [`${x}_pa`]: 1,
        [`${x}_bolge`]: TABLE_NAMES.indexOf(table),
        [`${x}_form`]: form,
        [`${x}_niva`]: level,
        [`${x}_stem`]: voices,
        [`${x}_spred`]: spread,
        [`${x}_okt`]: more.okt ?? 0,
        [`${x}_halv`]: more.halv ?? 0,
        [`${x}_fin`]: more.fin ?? 0,
        [`${x}_bred`]: more.bred ?? 0.7,
        [`${x}_side`]: more.side ?? 0,
        [`${x}_boytype`]: more.boy ? WARPS.indexOf(more.boy[0]) : 0,
        [`${x}_boy`]: more.boy?.[1] ?? 0,
    });
const A = source('a');
const B = source('b');
const sub = (level: number, octave = -1, form = 'Sinus') => ({
    sub_niva: level,
    sub_okt: octave,
    sub_form: SUBS.indexOf(form),
});
const hiss = (level: number, type = 'Hvit') => ({
    stoy_niva: level,
    stoy_type: NOISES.indexOf(type),
});
const filter = (type: string, open: number, peak = 0.1, push = 0, follow = 0) => ({
    f_type: FILTERS.indexOf(type),
    f_apning: open,
    f_spiss: peak,
    f_driv: push,
    f_folg: follow,
});
const env = (n: number, a: number, d: number, s: number, r: number) => ({
    [`e${n}_a`]: a,
    [`e${n}_d`]: d,
    [`e${n}_s`]: s,
    [`e${n}_r`]: r,
});
/** Farten på de tre pulsene. */
const rates = (...names: string[]) =>
    Object.fromEntries(names.map((name, i) => [`l${i + 1}_fart`, LFO_NAMES.indexOf(name)]));
const echo = (wet: number, beats = 0.75, again = 0.4) => ({
    x_ekko: wet,
    x_ekkotid: ECHO_BEATS.indexOf(beats),
    x_ekkoigjen: again,
});
const room = (wet: number, size = 0.5) => ({ x_rom: wet, x_romstr: size });
const drive = (amount: number, type = 'Varm') => ({
    x_vreng: amount,
    x_vrengtype: FX_DRIVES.indexOf(type),
});

interface Spec {
    v: Record<string, number>[];
    /** Koblinger, slik `prisme` leser dem. */
    k?: string;
    /** Formen på de tre pulsene. */
    p?: string[];
    /** «Lysere f_apning:.3 f_spiss:.1» */
    m: string[];
}
const sound =
    (group: Group) =>
    (id: string, name: string, octave: number, { v, k = '', p, m }: Spec): PrismeSound => {
        const macros = m.map((text) => text.split(' '));
        const links = macros.flatMap(([, ...to], i) => to.map((link) => `m${i + 1}>${link}`));
        const values = Object.assign({}, ...v) as Record<string, number>;
        return {
            id,
            name,
            group,
            octave,
            patch: prisme(
                { ...values, ut: LEVELS[id] ?? 0.4 },
                [k, ...links].join(' '),
                p,
                macros.map(([title]) => title)
            ),
        };
    };

const bass = sound('Prisme: bass');
const growl = sound('Prisme: knurr');
const solo = sound('Prisme: solo');
const chord = sound('Prisme: akkorder');
const pluck = sound('Prisme: plukk');
const pad = sound('Prisme: teppe');
const odd = sound('Prisme: rare');

const MONO = { mono: 1 };
const TIED = { mono: 2 };
const SHORT = env(1, 0.05, 0.4, 1, 0.16);
const DARK = 'Lysere f_apning:.35';
const DIRT = 'Vreng x_vreng:.6';
const PRESS = 'Press x_press:.7';
const ROOM = 'Rom x_rom:.6';
const ECHO = 'Ekko x_ekko:.6';

export const PRISME_SOUNDS: PrismeSound[] = [
    /* --- Bass --- */
    bass('p-sub', 'Ren sub', 2, {
        v: [
            A('Grunnformer', 0.03, 0.85),
            sub(0),
            filter('Mykt', 0.62),
            SHORT,
            TIED,
            { glid: 0.15 },
        ],
        k: 'e2>tone:.06',
        m: ['Lysere a_form:.4 f_apning:.2', DIRT, 'Press x_press:.5', 'Dypere sub_niva:.7'],
    }),
    bass('p-808', '808 med trøkk', 2, {
        v: [
            A('Grunnformer', 0.06, 0.95),
            filter('Mykt', 0.72),
            env(1, 0.02, 0.62, 0, 0.36),
            env(2, 0.01, 0.17, 0, 0.1),
            drive(0.18),
            TIED,
            { glid: 0.3 },
        ],
        k: 'e2>tone:.5',
        m: ['Lysere a_form:.45 f_apning:.2', DIRT, 'Lengde f_driv:.6', PRESS],
    }),
    bass('p-808v', '808, vrengt', 2, {
        v: [
            A('Grunnformer', 0.1, 0.95),
            filter('Mykt', 0.78, 0.1, 0.35),
            env(1, 0.02, 0.66, 0, 0.32),
            env(2, 0.01, 0.16, 0, 0.1),
            drive(0.52),
            { x_press: 0.25 },
            TIED,
            { glid: 0.35 },
        ],
        k: 'e2>tone:.6',
        m: ['Lysere f_apning:.2 a_form:.3', 'Vreng x_vreng:.45', 'Knus f_driv:.6', PRESS],
    }),
    bass('p-reese', 'Reese', 2, {
        v: [
            A('Grunnformer', 0.66, 0.8, 3, 0.42, { bred: 0.6 }),
            B('Grunnformer', 0.66, 0.6, 2, 0.6, { fin: 0.12, bred: 0.8 }),
            sub(0.6),
            filter('Bratt', 0.55, 0.15, 0.2),
            SHORT,
            rates('1 takt'),
            TIED,
            { glid: 0.25 },
        ],
        k: 'l1>f_apning:.12',
        m: [DARK, 'Bredde a_spred:.4 b_spred:.3', DIRT, PRESS],
    }),
    bass('p-hule', 'Hul bass', 2, {
        v: [
            A('Puls', 0.35, 0.8),
            sub(0.6),
            filter('Bratt', 0.42, 0.3, 0.1),
            env(2, 0.02, 0.36, 0.1, 0.2),
            SHORT,
            MONO,
        ],
        k: 'e2>f_apning:.25 slag>f_apning:.08',
        m: [DARK, 'Puls a_form:.5', DIRT, PRESS],
    }),
    bass('p-house', 'Husbass', 2, {
        v: [
            A('Orgel', 0.25, 0.85),
            B('Grunnformer', 0.66, 0.25, 1, 0, { okt: 1 }),
            sub(0.5),
            filter('Bratt', 0.5, 0.2, 0.15),
            env(1, 0.02, 0.38, 0.35, 0.18),
            env(2, 0.01, 0.25, 0, 0.15),
            MONO,
        ],
        k: 'e2>f_apning:.25',
        m: [DARK, DIRT, 'Klang a_form:.5', ROOM],
    }),
    bass('p-ukgarage', 'Garasjebass', 2, {
        v: [
            A('Brett', 0.2, 0.85),
            sub(0.7),
            filter('Bratt', 0.52, 0.25, 0.25),
            env(1, 0.02, 0.36, 0.5, 0.16),
            env(2, 0.01, 0.22, 0, 0.15),
            MONO,
            { glid: 0.2 },
        ],
        k: 'e2>a_form:.4 e2>f_apning:.2',
        m: [DARK, 'Brett a_form:.5', DIRT, PRESS],
    }),
    bass('p-acid', 'Syrebass', 3, {
        v: [
            A('Grunnformer', 0.66, 0.9),
            filter('Fett', 0.34, 0.86, 0.35),
            env(1, 0.02, 0.5, 0.8, 0.14),
            env(2, 0.01, 0.3, 0, 0.2),
            TIED,
            { glid: 0.28 },
            drive(0.25),
            echo(0.12),
        ],
        k: 'e2>f_apning:.42 slag>f_apning:.12',
        m: ['Lysere f_apning:.4', 'Hyl f_spiss:.14', DIRT, ECHO],
    }),
    bass('p-fmbass', 'Gummibass', 2, {
        v: [
            A('Grunnformer', 0, 0.9, 1, 0, { boy: ['FM fra den andre', 0.2] }),
            B('Grunnformer', 0, 0, 1, 0, { okt: 1 }),
            sub(0.3),
            filter('Mykt', 0.85),
            env(1, 0.02, 0.45, 0.4, 0.2),
            env(2, 0.01, 0.28, 0, 0.2),
            MONO,
        ],
        k: 'e2>a_boy:.5 slag>a_boy:.15',
        m: ['Hardere a_boy:.4', DIRT, 'Kor x_kor:.5', PRESS],
    }),
    bass('p-sag', 'Tykk sagbass', 2, {
        v: [
            A('Grunnformer', 0.66, 0.8, 5, 0.3, { bred: 0.9 }),
            sub(0.7, -1, 'Firkant'),
            filter('Fett', 0.55, 0.2, 0.2),
            env(2, 0.02, 0.33, 0.2, 0.2),
            SHORT,
            MONO,
        ],
        k: 'e2>f_apning:.25',
        m: [DARK, 'Bredde a_spred:.5', DIRT, PRESS],
    }),
    bass('p-synkbass', 'Synkbass', 2, {
        v: [
            A('Grunnformer', 0.66, 0.85, 1, 0, { boy: ['Synk', 0.2] }),
            sub(0.6),
            filter('Bratt', 0.72, 0.1, 0.2),
            env(2, 0.01, 0.34, 0, 0.2),
            SHORT,
            MONO,
        ],
        k: 'e2>a_boy:.5',
        m: [DARK, 'Synk a_boy:.6', DIRT, PRESS],
    }),

    /* --- Knurr: dubstep, neuro og riddim --- */
    growl('p-knurr', 'Knurrehund', 2, {
        v: [
            A('Knurr', 0.2, 0.85, 1, 0, { boy: ['Bøy', 0.1] }),
            B('A-E-I-O-U', 0.4, 0.45, 2, 0.2),
            sub(0.7),
            filter('Fett', 0.62, 0.3, 0.4),
            SHORT,
            rates('1/8', '1/4'),
            drive(0.4),
            { x_press: 0.45 },
            MONO,
        ],
        k: 'l1>a_form:.7 l1>f_apning:.25 l1>b_form:-.4 l2>a_boy:.3',
        p: ['Yoi', 'Bølge'],
        m: ['Snakk b_form:.5 a_form:.2', 'Bøy a_boy:.6', DIRT, 'Press x_press:.5'],
    }),
    growl('p-wob', 'Wobbel', 2, {
        v: [
            A('Grunnformer', 0.66, 0.85, 3, 0.25),
            B('Puls', 0.2, 0.5, 1, 0, { okt: -1 }),
            sub(0.7),
            filter('Fett', 0.28, 0.45, 0.35),
            SHORT,
            rates('1/8'),
            drive(0.3),
            { x_press: 0.3 },
            MONO,
        ],
        k: 'l1>f_apning:.5',
        m: ['Dybde f_apning:.25', 'Hyl f_spiss:.4', DIRT, 'Press x_press:.6'],
    }),
    growl('p-snakk', 'Snakkebass', 2, {
        v: [
            A('A-E-I-O-U', 0, 0.9, 2, 0.15),
            B('Riv', 0.4, 0.45, 1, 0, { okt: -1 }),
            sub(0.6),
            filter('Vokal', 0.2, 0.55, 0.45),
            SHORT,
            rates('1/4', '1/8'),
            drive(0.35),
            { x_press: 0.5 },
            MONO,
        ],
        k: 'l1>f_apning:.8 l1>a_form:.7 l2>b_form:.4',
        p: ['Bølge', 'Nedover'],
        m: ['Vokal f_apning:.6', 'Riv b_niva:.4', DIRT, 'Press x_press:.5'],
    }),
    growl('p-riddim', 'Riddim', 2, {
        v: [
            A('Data', 0.3, 0.85, 1, 0, { boy: ['Synk', 0.15] }),
            B('Knurr', 0.5, 0.5, 1, 0, { okt: -1 }),
            sub(0.6),
            filter('Bratt', 0.5, 0.35, 0.4),
            env(1, 0.02, 0.4, 1, 0.12),
            rates('1/8 triol'),
            drive(0.5, 'Hard'),
            { x_press: 0.45 },
            MONO,
        ],
        k: 'l1>f_apning:.35 l1>a_boy:.45',
        p: ['Nedover'],
        m: [DARK, 'Synk a_boy:.5', 'Vreng x_vreng:.45', 'Press x_press:.5'],
    }),
    growl('p-neuro', 'Neuro', 2, {
        v: [
            A('Grunnformer', 0.66, 0.8, 3, 0.4, { boy: ['Bøy', 0.2] }),
            B('Metall', 0.2, 0.5, 2, 0.3),
            sub(0.7),
            filter('Hull', 0.4, 0.5, 0.3),
            SHORT,
            rates('1/2', '1 takt', '1/8'),
            drive(0.45, 'Brett'),
            { x_press: 0.55 },
            TIED,
            { glid: 0.2 },
        ],
        k: 'l1>f_apning:.45 l2>a_boy:.5 l3>b_form:.35',
        p: ['Bølge', 'Trekant', 'Hakkete'],
        m: ['Sveip f_apning:.4', 'Bøy a_boy:.5', DIRT, 'Metall b_niva:.5'],
    }),
    growl('p-nreese', 'Neuro-reese', 2, {
        v: [
            A('Grunnformer', 0.66, 0.8, 5, 0.5),
            B('Grunnformer', 0.66, 0.6, 3, 0.35, { fin: 0.15 }),
            sub(0.75),
            filter('Hull', 0.45, 0.65, 0.35),
            SHORT,
            rates('2 takter', '1/2 punktert'),
            drive(0.35),
            { x_press: 0.5 },
            TIED,
            { glid: 0.25 },
        ],
        k: 'l1>f_apning:.35 l2>a_spred:.25',
        m: ['Sveip f_apning:.4', 'Bredde a_spred:.4 b_spred:.3', DIRT, 'Press x_press:.5'],
    }),
    growl('p-skrik', 'Skrik', 3, {
        v: [
            A('Laser', 0.4, 0.8, 1, 0, { boy: ['FM fra den andre', 0.3] }),
            B('Synk', 0.5, 0.4, 1, 0, { okt: 1 }),
            sub(0.5, -2),
            filter('Smalt', 0.62, 0.35, 0.5),
            env(1, 0.02, 0.4, 1, 0.14),
            rates('1/8', '1/16'),
            drive(0.5, 'Hard'),
            { x_press: 0.4 },
            MONO,
            room(0.12, 0.3),
        ],
        k: 'l1>f_apning:.3 l1>a_boy:.4 l2>a_form:.3',
        p: ['Yoi', 'Bølge'],
        m: [DARK, 'Villere a_boy:.5', 'Vreng x_vreng:.4', ROOM],
    }),
    growl('p-robotmunn', 'Robotmunn', 2, {
        v: [
            A('Robot', 0.1, 0.9, 1, 0, { boy: ['Klem', 0.2] }),
            B('Robot', 0.6, 0.45, 1, 0, { okt: 1 }),
            sub(0.6),
            filter('Fett', 0.68, 0.2, 0.35),
            SHORT,
            rates('1/8 punktert', '1/16'),
            drive(0.38, 'Brett'),
            { x_press: 0.5 },
            MONO,
        ],
        k: 'l1>a_form:.8 l1>a_boy:.3 l2>b_form:.3',
        p: ['Trekant', 'Hakkete'],
        m: ['Munn a_form:.5', 'Klem a_boy:.6', DIRT, 'Press x_press:.5'],
    }),
    growl('p-motor', 'Motor', 1, {
        v: [
            A('Riv', 0.3, 0.85, 2, 0.3),
            B('Knurr', 0.3, 0.6, 1, 0, { halv: 0 }),
            sub(0.6, 0),
            filter('Bratt', 0.55, 0.2, 0.5),
            SHORT,
            rates('1/16', '1 takt'),
            drive(0.45, 'Skjev'),
            { x_press: 0.4 },
            MONO,
        ],
        k: 'l1>a_niva:-.5 l2>a_form:.5 l2>f_apning:.2',
        m: ['Turtall a_form:.5 f_apning:.2', 'Riv b_form:.6', DIRT, 'Press x_press:.5'],
    }),
    growl('p-vegg', 'Lydvegg', 2, {
        v: [
            A('Grunnformer', 0.66, 0.8, 7, 0.45, { bred: 1 }),
            B('Knurr', 0.5, 0.6, 3, 0.3, { okt: -1 }),
            sub(0.7),
            filter('Fett', 0.72, 0.15, 0.4),
            SHORT,
            rates('1/2'),
            drive(0.45),
            { x_press: 0.6 },
            MONO,
            room(0.1, 0.4),
        ],
        k: 'l1>f_apning:.15 l1>b_form:.4',
        p: ['Nedover'],
        m: [DARK, 'Bredde a_spred:.4', DIRT, 'Press x_press:.4'],
    }),
    growl('p-dropp', 'Dråpebass', 2, {
        v: [
            A('Brett', 0.5, 0.85, 1, 0, { boy: ['Speil', 0.3] }),
            sub(0.7),
            filter('Kam', 0.45, 0.6, 0.3),
            { f_miks: 0.6 },
            SHORT,
            rates('1/4', '1/8'),
            drive(0.35),
            { x_press: 0.4 },
            MONO,
        ],
        k: 'l1>f_apning:.4 l2>a_form:-.4',
        p: ['Nedover', 'To hopp'],
        m: ['Kam f_apning:.4', 'Speil a_boy:.6', DIRT, 'Press x_press:.5'],
    }),

    /* --- Solo --- */
    solo('p-lead', 'Klar solo', 4, {
        v: [
            A('Grunnformer', 0.66, 0.8, 3, 0.2),
            B('Puls', 0.2, 0.4, 1, 0, { fin: 0.07 }),
            filter('Bratt', 0.8, 0.15),
            SHORT,
            rates('1/8', '1/4', '1/8 triol'),
            { l3_modus: 1 },
            TIED,
            { glid: 0.2 },
            echo(0.22),
            room(0.18),
        ],
        k: 'e2>f_apning:.12',
        m: [DARK, 'Bredde a_spred:.5 a_bred:.3', ECHO, ROOM],
    }),
    solo('p-supersolo', 'Supersolo', 4, {
        v: [
            A('Grunnformer', 0.66, 0.8, 7, 0.38, { bred: 0.9 }),
            B('Grunnformer', 0.66, 0.5, 5, 0.3, { okt: 1 }),
            hiss(0.12),
            filter('Mykt', 0.92),
            SHORT,
            { x_press: 0.2 },
            echo(0.2),
            room(0.25),
        ],
        m: ['Mørkere f_apning:-.4', 'Bredde a_spred:.4 b_spred:.4', ECHO, ROOM],
    }),
    solo('p-synk', 'Synksolo', 4, {
        v: [
            A('Grunnformer', 0.66, 0.85, 2, 0.12, { boy: ['Synk', 0.35] }),
            filter('Bratt', 0.86, 0.1, 0.15),
            env(2, 0.02, 0.45, 0.2, 0.3),
            SHORT,
            TIED,
            { glid: 0.22 },
            drive(0.2),
            echo(0.22),
            room(0.15),
        ],
        k: 'e2>a_boy:.45',
        m: ['Synk a_boy:.6', DIRT, ECHO, ROOM],
    }),
    solo('p-gfunk', 'G-plystre', 5, {
        v: [
            A('Grunnformer', 0.3, 0.85),
            B('Grunnformer', 0.66, 0.15),
            filter('Mykt', 0.72),
            env(1, 0.12, 0.4, 1, 0.24),
            rates('1/8 triol'),
            { l1_modus: 1 },
            TIED,
            { glid: 0.42 },
            echo(0.12),
            room(0.2),
        ],
        k: 'l1>tone:.006',
        m: ['Lysere a_form:.35 f_apning:.2', 'Skarpere b_niva:.4', ECHO, ROOM],
    }),
    solo('p-stemme', 'Syngende synth', 4, {
        v: [
            A('A-E-I-O-U', 0.1, 0.85, 3, 0.15),
            filter('Vokal', 0.35, 0.3),
            { f_miks: 0.5 },
            env(1, 0.17, 0.4, 1, 0.28),
            rates('1/2', '1/4 triol'),
            { l2_modus: 1 },
            TIED,
            { glid: 0.3 },
            echo(0.2),
            room(0.35, 0.6),
        ],
        k: 'l1>a_form:.35 l2>tone:.004',
        p: ['Pust'],
        m: ['Vokal a_form:.8 f_apning:.5', 'Bredde a_spred:.4', ECHO, ROOM],
    }),
    solo('p-floyte', 'Luftfløyte', 5, {
        v: [
            A('Fløyte', 0.25, 0.85),
            hiss(0.24, 'Myk'),
            filter('Mykt', 0.76, 0.1, 0, 0.3),
            env(1, 0.19, 0.4, 0.9, 0.26),
            env(2, 0.05, 0.26, 0, 0.2),
            rates('1/8 triol'),
            { l1_modus: 1 },
            echo(0.15),
            room(0.35, 0.6),
        ],
        k: 'e2>stoy_niva:.3 l1>tone:.004 slag>f_apning:.12',
        m: ['Luft stoy_niva:.4', 'Lysere a_form:.7', ECHO, ROOM],
    }),
    solo('p-8bit', 'Spillkonsoll', 5, {
        v: [
            A('Puls', 0.5, 0.8),
            filter('Mykt', 1),
            env(1, 0.01, 0.35, 0.6, 0.12),
            rates('1/16'),
            { x_vrengtype: FX_DRIVES.indexOf('Knust') },
            MONO,
        ],
        k: 'l1>a_form:-.2',
        p: ['Av og på'],
        m: ['Puls a_form:.5', 'Knus x_vreng:.7', ECHO, 'Kor x_kor:.6'],
    }),
    solo('p-skarp', 'Skarp kniv', 4, {
        v: [
            A('Riv', 0.25, 0.8, 3, 0.2),
            B('Synk', 0.35, 0.4, 1, 0, { okt: 1 }),
            filter('Bratt', 0.82, 0.2, 0.3),
            SHORT,
            rates('1/8'),
            TIED,
            { glid: 0.2 },
            drive(0.35),
            echo(0.18),
            room(0.15),
        ],
        k: 'l1>a_form:.2 slag>f_apning:.1',
        m: ['Riv a_form:.6', DIRT, ECHO, ROOM],
    }),
    solo('p-retro', 'Åttitallssolo', 4, {
        v: [
            A('Grunnformer', 0.66, 0.75, 2, 0.18),
            B('Grunnformer', 0.66, 0.5, 1, 0, { fin: 0.09, okt: -1 }),
            filter('Fett', 0.72, 0.15),
            env(2, 0.12, 0.45, 0.5, 0.3),
            env(1, 0.1, 0.4, 1, 0.26),
            rates('1/8 triol'),
            { l1_modus: 1 },
            { x_kor: 0.4 },
            echo(0.25),
            room(0.3, 0.6),
            { glid: 0.2 },
        ],
        k: 'e2>f_apning:.12 l1>tone:.003',
        m: [DARK, 'Kor x_kor:.6', ECHO, ROOM],
    }),

    /* --- Akkorder --- */
    chord('p-supersag', 'Superstor sag', 4, {
        v: [
            A('Grunnformer', 0.66, 0.8, 7, 0.4, { bred: 1 }),
            B('Grunnformer', 0.66, 0.55, 7, 0.32, { okt: 1, bred: 1 }),
            sub(0.35),
            hiss(0.1),
            filter('Mykt', 0.94),
            env(1, 0.04, 0.4, 1, 0.27),
            { x_press: 0.2 },
            room(0.25, 0.55),
        ],
        m: ['Mørkere f_apning:-.5', 'Bredde a_spred:.4 b_spred:.4', 'Press x_press:.6', ROOM],
    }),
    chord('p-futurebass', 'Future bass', 4, {
        v: [
            A('Grunnformer', 0.66, 0.8, 7, 0.42, { bred: 1 }),
            B('Superbølge', 0.4, 0.5, 5, 0.35, { okt: 1, bred: 1 }),
            sub(0.45),
            filter('Bratt', 0.55, 0.1, 0.1),
            env(1, 0.08, 0.4, 1, 0.25),
            rates('1/8 triol'),
            { x_press: 0.35 },
            room(0.25, 0.5),
        ],
        k: 'l1>volum:-.35 l1>f_apning:.35',
        p: ['Pumpe'],
        m: [DARK, 'Bredde a_spred:.4', 'Press x_press:.5', ROOM],
    }),
    chord('p-stab', 'Klubbstøt', 4, {
        v: [
            A('Grunnformer', 0.66, 0.8, 5, 0.3, { bred: 0.9 }),
            B('Grunnformer', 1, 0.4, 3, 0.2),
            filter('Fett', 0.52, 0.25, 0.2),
            env(1, 0.02, 0.38, 0.1, 0.22),
            env(2, 0.01, 0.3, 0, 0.2),
            room(0.2, 0.4),
        ],
        k: 'e2>f_apning:.35 slag>f_apning:.1',
        m: [DARK, DIRT, ECHO, ROOM],
    }),
    chord('p-dyphouse', 'Dyp husakkord', 4, {
        v: [
            A('Orgel', 0.35, 0.8, 2, 0.12),
            B('Grunnformer', 0.33, 0.5),
            filter('Bratt', 0.6, 0.1),
            env(1, 0.02, 0.42, 0.2, 0.28),
            env(2, 0.01, 0.3, 0, 0.2),
            { x_kor: 0.25 },
            echo(0.15),
            room(0.25, 0.5),
        ],
        k: 'e2>f_apning:.15',
        m: [DARK, 'Orgel a_form:.6', ECHO, ROOM],
    }),
    chord('p-messing', 'Synthblås', 4, {
        v: [
            A('Grunnformer', 0.66, 0.8, 3, 0.22),
            B('Grunnformer', 0.66, 0.5, 2, 0.2, { okt: -1 }),
            filter('Fett', 0.44, 0.15, 0.15),
            env(1, 0.14, 0.45, 0.85, 0.26),
            env(2, 0.22, 0.45, 0.45, 0.3),
            { x_kor: 0.2 },
            room(0.25, 0.5),
        ],
        k: 'e2>f_apning:.36 slag>f_apning:.12',
        m: [DARK, 'Bredde a_spred:.4', 'Kor x_kor:.5', ROOM],
    }),
    chord('p-elpiano', 'Glasspiano', 4, {
        v: [
            A('Grunnformer', 0, 0.85, 1, 0, { boy: ['FM fra den andre', 0.12] }),
            B('Klokke', 0.1, 0.16, 1, 0, { okt: 2 }),
            filter('Mykt', 0.85),
            env(1, 0.01, 0.6, 0.12, 0.34),
            env(2, 0.01, 0.34, 0, 0.3),
            { x_kor: 0.3 },
            room(0.22, 0.5),
        ],
        k: 'e2>a_boy:.16 slag>a_boy:.12 e2>b_niva:.2',
        m: ['Klang a_boy:.35', 'Klokke b_niva:.4', 'Kor x_kor:.5', ROOM],
    }),
    chord('p-hakk', 'Hakkeakkord', 4, {
        v: [
            A('Superbølge', 0.3, 0.8, 5, 0.3, { bred: 1 }),
            B('Grunnformer', 0.66, 0.5, 3, 0.25),
            filter('Bratt', 0.62, 0.25),
            env(1, 0.05, 0.4, 1, 0.24),
            rates('1/16', '1 takt'),
            { l1_modus: 1 },
            echo(0.2),
            room(0.25, 0.5),
        ],
        k: 'l1>volum:-.6 l2>f_apning:.2',
        p: ['Av og på', 'Bølge'],
        m: [DARK, 'Bredde a_spred:.4', ECHO, ROOM],
    }),
    chord('p-orgel', 'Romorgel', 4, {
        v: [
            A('Orgel', 0.3, 0.8, 2, 0.08),
            B('Orgel', 0.7, 0.35, 1, 0, { okt: 1 }),
            filter('Mykt', 0.85),
            env(1, 0.06, 0.4, 1, 0.24),
            rates('1/8 triol', '4 takter'),
            { l1_modus: 1, l2_modus: 1, x_kor: 0.4 },
            room(0.35, 0.65),
        ],
        k: 'l1>a_side:.2 l2>a_form:.3',
        m: ['Registre a_form:.6 b_niva:.3', DIRT, 'Kor x_kor:.5', ROOM],
    }),

    /* --- Plukk --- */
    pluck('p-plukk', 'Klart plukk', 4, {
        v: [
            A('Grunnformer', 0.66, 0.8, 3, 0.2),
            filter('Bratt', 0.38, 0.2),
            env(1, 0.01, 0.46, 0, 0.3),
            env(2, 0.01, 0.32, 0, 0.25),
            echo(0.25),
            room(0.25, 0.5),
        ],
        k: 'e2>f_apning:.45 slag>f_apning:.1',
        m: [DARK, 'Bredde a_spred:.5', ECHO, ROOM],
    }),
    pluck('p-trance', 'Superplukk', 4, {
        v: [
            A('Grunnformer', 0.66, 0.8, 7, 0.35, { bred: 1 }),
            B('Grunnformer', 0.66, 0.4, 3, 0.25, { okt: 1 }),
            filter('Bratt', 0.42, 0.15),
            env(1, 0.01, 0.48, 0, 0.3),
            env(2, 0.01, 0.35, 0, 0.25),
            echo(0.3, 0.75, 0.5),
            room(0.3, 0.6),
        ],
        k: 'e2>f_apning:.45',
        m: [DARK, 'Bredde a_spred:.4', ECHO, ROOM],
    }),
    pluck('p-klokke', 'Isklokke', 5, {
        v: [
            A('Klokke', 0.3, 0.8),
            B('Glass', 0.3, 0.3, 2, 0.1, { okt: 1 }),
            filter('Mykt', 0.92),
            env(1, 0.01, 0.62, 0, 0.42),
            env(2, 0.01, 0.4, 0, 0.3),
            echo(0.2),
            room(0.4, 0.65),
        ],
        k: 'e2>a_form:.3 slag>a_form:.15',
        m: ['Metall a_form:.5', 'Glass b_niva:.4', ECHO, ROOM],
    }),
    pluck('p-tropisk', 'Tropeplukk', 5, {
        v: [
            A('Grunnformer', 0.2, 0.85),
            B('Fløyte', 0.3, 0.35, 1, 0, { okt: 1 }),
            hiss(0.02, 'Hvit'),
            filter('Mykt', 0.72),
            env(1, 0.01, 0.4, 0, 0.26),
            env(2, 0.01, 0.14, 0, 0.1),
            echo(0.2),
            room(0.25, 0.5),
        ],
        k: 'e2>tone:.12 e2>stoy_niva:.25',
        m: ['Lysere a_form:.45 f_apning:.2', 'Slag stoy_niva:.2', ECHO, ROOM],
    }),
    pluck('p-glassplukk', 'Glassperler', 5, {
        v: [
            A('Glass', 0.2, 0.8, 2, 0.08),
            filter('Mykt', 0.95),
            env(1, 0.01, 0.55, 0, 0.4),
            echo(0.32, 0.75, 0.55),
            room(0.45, 0.7),
        ],
        k: 'slump>a_form:.12 slag>a_form:.3 slump>a_side:.35',
        m: ['Glass a_form:.6', 'Kor x_kor:.6', ECHO, ROOM],
    }),
    pluck('p-kalimba', 'Stjernekalimba', 5, {
        v: [
            A('Grunnformer', 0, 0.85, 1, 0, { boy: ['FM fra den andre', 0.05] }),
            B('Grunnformer', 0, 0.12, 1, 0, { okt: 2, halv: 4 }),
            filter('Mykt', 0.9),
            env(1, 0.01, 0.48, 0, 0.32),
            env(2, 0.01, 0.2, 0, 0.15),
            room(0.3, 0.5),
            echo(0.12),
        ],
        k: 'e2>a_boy:.25 e2>b_niva:.3',
        m: ['Tre a_boy:.3', 'Klang b_niva:.4', ECHO, ROOM],
    }),
    pluck('p-kutt', 'Stemmeplukk', 4, {
        v: [
            A('A-E-I-O-U', 0.15, 0.85, 3, 0.18),
            filter('Vokal', 0.4, 0.45),
            env(1, 0.03, 0.4, 0, 0.24),
            env(2, 0.02, 0.32, 0, 0.2),
            echo(0.25),
            room(0.3, 0.5),
        ],
        k: 'e2>a_form:.4 slump>f_apning:.12',
        m: ['Vokal a_form:.7 f_apning:.4', 'Bredde a_spred:.4', ECHO, ROOM],
    }),
    pluck('p-tre', 'Treklang', 4, {
        v: [
            A('Brett', 0.15, 0.85),
            B('Grunnformer', 0, 0.4, 1, 0, { okt: 1 }),
            filter('Bratt', 0.6, 0.15, 0, 0.3),
            env(1, 0.01, 0.34, 0, 0.2),
            env(2, 0.01, 0.2, 0, 0.12),
            room(0.18, 0.35),
        ],
        k: 'e2>a_form:.3 e2>f_apning:.2',
        m: ['Hardere a_form:.4', DARK, ECHO, ROOM],
    }),
    pluck('p-kamstreng', 'Kamstreng', 4, {
        v: [
            { a_pa: 0 },
            hiss(0.9, 'Hvit'),
            filter('Kam', 0.371, 0.985, 0, 1),
            env(1, 0.01, 0.56, 0, 0.34),
            env(2, 0.01, 0.08, 0, 0.05),
            room(0.25, 0.5),
            A('Strenger', 0.3, 0.55),
        ],
        k: 'e2>stoy_niva:.1',
        m: ['Klang a_form:.6', 'Kor x_kor:.5', ECHO, ROOM],
    }),

    /* --- Teppe --- */
    pad('p-varm', 'Varmt teppe', 4, {
        v: [
            A('Grunnformer', 0.66, 0.7, 5, 0.3, { bred: 0.9 }),
            B('Grunnformer', 0.33, 0.5, 2, 0.15, { okt: -1 }),
            filter('Bratt', 0.52, 0.05),
            env(1, 0.42, 0.5, 1, 0.52),
            rates('4 takter'),
            { l1_modus: 1, x_kor: 0.35 },
            room(0.35, 0.65),
        ],
        k: 'l1>f_apning:.1',
        m: [DARK, 'Bredde a_spred:.4', 'Kor x_kor:.5', ROOM],
    }),
    pad('p-himmel', 'Åpen himmel', 4, {
        v: [
            A('Superbølge', 0.6, 0.65, 7, 0.3, { bred: 1 }),
            B('Glass', 0.4, 0.3, 3, 0.2, { okt: 1 }),
            hiss(0.1, 'Vind'),
            filter('Bratt', 0.66, 0.05),
            env(1, 0.48, 0.5, 1, 0.6),
            rates('4 takter', '2 takter'),
            { l1_modus: 1, l2_modus: 1 },
            echo(0.2),
            room(0.6, 0.85),
        ],
        k: 'l1>a_form:-.4 l1>f_apning:.12 l2>b_form:.3',
        m: [DARK, 'Glitter b_niva:.4', 'Vind stoy_niva:.4', ROOM],
    }),
    pad('p-kor', 'Drømmekor', 4, {
        v: [
            A('A-E-I-O-U', 0.1, 0.75, 5, 0.22, { bred: 1 }),
            B('A-E-I-O-U', 0.7, 0.4, 3, 0.2, { okt: 1 }),
            hiss(0.06, 'Myk'),
            filter('Mykt', 0.76),
            env(1, 0.42, 0.5, 1, 0.52),
            rates('2 takter', '1/4 triol'),
            { l1_modus: 1, l2_modus: 1, x_kor: 0.3 },
            room(0.5, 0.75),
        ],
        k: 'l1>a_form:.3 l2>tone:.003',
        m: ['Vokal a_form:.8', DARK, 'Kor x_kor:.5', ROOM],
    }),
    pad('p-stryk', 'Synthstrykere', 4, {
        v: [
            A('Strenger', 0.4, 0.75, 5, 0.25, { bred: 0.9 }),
            B('Grunnformer', 0.66, 0.4, 3, 0.2),
            filter('Mykt', 0.72, 0.05),
            env(1, 0.32, 0.5, 1, 0.44),
            rates('1/8 triol'),
            { l1_modus: 1, x_kor: 0.3 },
            room(0.4, 0.7),
        ],
        k: 'l1>tone:.0025 slag>f_apning:.12',
        m: [DARK, 'Bue a_form:.6', 'Kor x_kor:.5', ROOM],
    }),
    pad('p-mork', 'Mørk skog', 3, {
        v: [
            A('Spøkelse', 0.2, 0.75, 3, 0.25),
            B('Grunnformer', 0.66, 0.4, 5, 0.35, { okt: -1 }),
            hiss(0.14, 'Vind'),
            filter('Fett', 0.46, 0.2),
            env(1, 0.45, 0.5, 1, 0.58),
            rates('4 takter', '2 takter'),
            { l1_modus: 1, l2_modus: 1 },
            room(0.5, 0.8),
        ],
        k: 'l1>a_form:.6 l2>f_apning:.12',
        m: [DARK, 'Vind stoy_niva:.5', DIRT, ROOM],
    }),
    pad('p-glass', 'Glassteppe', 4, {
        v: [
            A('Glass', 0.3, 0.7, 5, 0.18, { bred: 1 }),
            B('Grunnformer', 0.2, 0.4),
            filter('Mykt', 0.82),
            env(1, 0.42, 0.5, 1, 0.56),
            rates('2 takter'),
            { l1_modus: 1, x_kor: 0.3 },
            echo(0.2),
            room(0.55, 0.8),
        ],
        k: 'l1>a_form:.35 slump>a_side:.2',
        m: ['Glass a_form:.6', DARK, ECHO, ROOM],
    }),
    pad('p-pustende', 'Pustende teppe', 4, {
        v: [
            A('Grunnformer', 0.66, 0.75, 7, 0.36, { bred: 1 }),
            sub(0.35),
            filter('Bratt', 0.6, 0.1),
            env(1, 0.3, 0.5, 1, 0.48),
            rates('1/4', '4 takter'),
            { l1_modus: 1, l2_modus: 1 },
            room(0.4, 0.7),
        ],
        k: 'l1>volum:-.5 l2>f_apning:.15',
        p: ['Nedover'],
        m: [DARK, 'Bredde a_spred:.4', 'Press x_press:.6', ROOM],
    }),
    pad('p-vandrer', 'Vandrende bølge', 4, {
        v: [
            A('Overtoner', 0.1, 0.75, 3, 0.12, { bred: 1 }),
            B('Orgel', 0.3, 0.4, 2, 0.1, { okt: -1 }),
            filter('Mykt', 0.8),
            env(1, 0.4, 0.5, 1, 0.55),
            rates('4 takter', '1/4 punktert'),
            { l1_modus: 1, l2_modus: 1 },
            echo(0.25),
            room(0.45, 0.75),
        ],
        k: 'l1>a_form:.7 l2>a_side:.4',
        p: ['Trekant'],
        m: ['Overtoner a_form:.7', DARK, ECHO, ROOM],
    }),

    /* --- Rare lyder --- */
    odd('p-stig', 'Stigning', 4, {
        v: [
            A('Grunnformer', 0.66, 0.7, 7, 0.45, { bred: 1 }),
            hiss(0.45),
            filter('Bratt', 0.3, 0.3),
            env(1, 0.5, 0.5, 1, 0.3),
            rates('4 takter', '1/16'),
            { l1_modus: 2 },
            room(0.35, 0.6),
        ],
        k: 'l1>tone:.5 l1>f_apning:.6 l1>stoy_niva:.3 l2>volum:-.25',
        p: ['Oppover', 'Av og på'],
        m: ['Støy stoy_niva:.5', 'Bredde a_spred:.4', DIRT, ROOM],
    }),
    odd('p-fall', 'Fall', 4, {
        v: [
            A('Synk', 0.6, 0.7, 3, 0.3),
            hiss(0.4),
            filter('Bratt', 0.92, 0.2),
            env(1, 0.02, 0.78, 0, 0.4),
            env(2, 0.02, 0.75, 0, 0.4),
            echo(0.25),
            room(0.45, 0.8),
            { tone: -1 },
        ],
        k: 'e2>tone:1 e2>f_apning:-.1',
        m: ['Støy stoy_niva:.5', DIRT, ECHO, ROOM],
    }),
    odd('p-vindkast', 'Vindkast', 4, {
        v: [
            { a_pa: 0 },
            hiss(0.95, 'Vind'),
            filter('Smalt', 0.5, 0.55),
            env(1, 0.42, 0.5, 1, 0.5),
            rates('2 takter'),
            { l1_modus: 1 },
            room(0.4, 0.8),
        ],
        k: 'l1>f_apning:.3 hoyde>f_apning:.3',
        m: [DARK, 'Tone f_spiss:.4', ECHO, ROOM],
    }),
    odd('p-ufo', 'Ufo', 4, {
        v: [
            A('Grunnformer', 0.1, 0.8),
            B('Laser', 0.3, 0.3, 1, 0, { okt: 1 }),
            filter('Mykt', 0.85),
            env(1, 0.2, 0.5, 1, 0.45),
            rates('1/8', '2 takter'),
            { l1_modus: 1, l2_modus: 1 },
            echo(0.4, 0.75, 0.6),
            room(0.4, 0.8),
        ],
        k: 'l1>tone:.12 l2>b_form:.6',
        m: ['Laser b_niva:.6', 'Knus f_driv:.6', ECHO, ROOM],
    }),
    odd('p-data', 'Datamaskin', 5, {
        v: [
            A('Data', 0.6, 0.75),
            filter('Bratt', 0.7, 0.3),
            env(1, 0.01, 0.4, 1, 0.14),
            rates('1/16', '1/8'),
            { l1_modus: 1, l2_modus: 1 },
            echo(0.2),
            room(0.15, 0.4),
        ],
        k: 'l1>tone:.25 l2>a_form:-.5 l1>f_apning:.15',
        p: ['Hakkete', 'Trapp'],
        m: ['Kaos a_form:.4', 'Vreng x_vreng:.6', ECHO, ROOM],
    }),
    odd('p-drone', 'Romskip', 2, {
        v: [
            A('Metall', 0.2, 0.7, 3, 0.35, { bred: 1 }),
            B('Spøkelse', 0.4, 0.5, 3, 0.3),
            sub(0.6),
            hiss(0.15, 'Vind'),
            filter('Fett', 0.5, 0.3, 0.2),
            env(1, 0.5, 0.5, 1, 0.6),
            rates('4 takter', '2 takter'),
            { l1_modus: 1, l2_modus: 1 },
            room(0.5, 0.9),
        ],
        k: 'l1>a_form:.5 l2>b_form:.5 l1>f_apning:.15',
        m: [DARK, 'Metall a_form:.5', DIRT, ROOM],
    }),
    odd('p-knitre', 'Knitrende plate', 4, {
        v: [
            A('Grunnformer', 0.25, 0.7, 2, 0.12),
            hiss(0.55, 'Knitter'),
            filter('Bratt', 0.62, 0.1),
            { f_n: 0 },
            env(1, 0.05, 0.55, 0.5, 0.35),
            rates('1/2 punktert'),
            { l1_modus: 1, x_kor: 0.3 },
            room(0.2, 0.4),
        ],
        k: 'l1>tone:.004',
        m: [DARK, 'Knitring stoy_niva:.4', 'Knus x_vreng:.4', ROOM],
    }),
    odd('p-smell', 'Smell', 3, {
        v: [
            A('Grunnformer', 0, 0.9),
            hiss(0.6),
            filter('Bratt', 0.85, 0.1),
            { f_a: 0 },
            env(1, 0.01, 0.66, 0, 0.5),
            env(2, 0.01, 0.26, 0, 0.2),
            env(3, 0.01, 0.6, 0, 0.4),
            drive(0.35),
            room(0.5, 0.85),
            { tone: -0.5 },
        ],
        k: 'e2>tone:.5 e3>f_apning:.1 l1>f_apning:-.4',
        p: ['Oppover'],
        m: ['Støy stoy_niva:.4', DIRT, ECHO, ROOM],
    }),
];
