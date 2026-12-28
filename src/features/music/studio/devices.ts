import { newId } from './model';
import { SYNTH } from './synth';

/* Enhetene eleven kan sette på et spor. `Toner` endrer tonene før de spilles, `Lyd` endrer lyden etterpå. */

export interface Device {
    id: string;
    type: string;
    on: boolean;
    values: Record<string, number>;
}

export interface Param {
    id: string;
    name: string;
    min: number;
    max: number;
    rest: number;
    /** Faste valg. Verdien er plassen i lista. */
    choices?: string[];
    show: (v: number) => string;
}

export interface DeviceSpec {
    id: string;
    name: string;
    text: string;
    group: 'Lyd' | 'Toner';
    params: Param[];
    /** Verdier som høres med en gang, i stedet for nullstilt. */
    start?: Record<string, number>;
}

const percent = (v: number) => `${Math.round(v * 100)} %`;
const part = (id: string, name: string, rest = 0): Param => ({
    id,
    name,
    min: 0,
    max: 1,
    rest,
    show: percent,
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
const decibel = (id: string, name: string, size = 15): Param => ({
    id,
    name,
    min: -size,
    max: size,
    rest: 0,
    show: (v) => `${v > 0 ? '+' : ''}${Math.round(v)} dB`,
});

/** Frekvens på en skala øret opplever som jevn. */
export const toHertz = (v: number) => 40 * 2 ** (v * 8.8);
const hertz = (v: number) => {
    const f = toHertz(v);
    return f >= 1000 ? `${(f / 1000).toFixed(1).replace('.', ',')} kHz` : `${Math.round(f)} Hz`;
};

/** Lengde i slag for hvert valg av tempo. */
export const RATES = [4, 2, 1, 0.5, 1 / 3, 0.25, 0.125];
const RATE_NAMES = ['1 takt', '1/2', '1/4', '1/8', '1/8 triol', '1/16', '1/32'];
export const ECHO_TIMES = [0.25, 0.5, 0.75, 1, 1.5];

export const DEVICES: DeviceSpec[] = [
    {
        id: 'akkord',
        name: 'Akkord',
        text: 'Én tangent spiller en hel akkord',
        group: 'Toner',
        params: [pick('type', 'Type', ['Treklang', 'Septim', 'Kvint', 'Oktav', 'Åpen'])],
    },
    {
        id: 'arp',
        name: 'Arpeggio',
        text: 'Spiller akkorden tone for tone',
        group: 'Toner',
        params: [
            pick('fart', 'Fart', RATE_NAMES, 5),
            pick('vei', 'Retning', ['Opp', 'Ned', 'Opp og ned', 'Tilfeldig']),
            pick('oktaver', 'Oktaver', ['1', '2', '3'], 1),
            part('lengde', 'Lengde', 0.6),
        ],
    },
    {
        id: 'eq',
        name: 'Tonekontroll',
        text: 'Mer eller mindre bass og diskant',
        group: 'Lyd',
        params: [decibel('bass', 'Bass'), decibel('midt', 'Midt'), decibel('topp', 'Topp')],
    },
    {
        id: 'filter',
        name: 'Filter',
        text: 'Tar bort toppen eller bunnen, gjerne i takt',
        group: 'Lyd',
        params: [
            pick('type', 'Type', ['Demp topp', 'Demp bunn', 'Smal']),
            { id: 'frekvens', name: 'Frekvens', min: 0, max: 1, rest: 0.6, show: hertz },
            part('spiss', 'Spiss', 0.2),
            part('sveip', 'Sveip'),
            pick('fart', 'Fart', RATE_NAMES, 1),
        ],
        start: { frekvens: 0.6, spiss: 0.35, sveip: 0.5 },
    },
    {
        id: 'vreng',
        name: 'Vreng',
        text: 'Gjør lyden røff og sint',
        group: 'Lyd',
        params: [
            part('mengde', 'Mengde', 0.4),
            part('klang', 'Klang', 0.7),
            part('miks', 'Miks', 1),
            pick('type', 'Type', ['Varm', 'Hard', 'Brett']),
        ],
    },
    {
        id: 'forsterker',
        name: 'Gitarforsterker',
        text: 'Gir elgitaren trøkk. Fra ren til metall',
        group: 'Lyd',
        params: [
            pick('type', 'Type', ['Ren', 'Rock', 'Metall'], 1),
            part('mengde', 'Trøkk', 0.5),
            part('bass', 'Bass', 0.5),
            part('midt', 'Midt', 0.5),
            part('topp', 'Topp', 0.5),
        ],
    },
    {
        id: 'knus',
        name: 'Bitknuser',
        text: 'Som et gammelt dataspill',
        group: 'Lyd',
        params: [part('mengde', 'Mengde', 0.5), part('miks', 'Miks', 0.7)],
    },
    {
        id: 'komp',
        name: 'Kompressor',
        text: 'Tettere og sterkere lyd',
        group: 'Lyd',
        params: [part('mengde', 'Mengde', 0.4), decibel('ut', 'Ut', 12)],
    },
    {
        id: 'ott',
        name: 'Trebånd',
        text: 'Presser bass, midt og topp hver for seg. Gjør lyden stor og sint',
        group: 'Lyd',
        params: [
            part('mengde', 'Mengde', 0.5),
            decibel('bass', 'Bass', 12),
            decibel('midt', 'Midt', 12),
            decibel('topp', 'Topp', 12),
        ],
    },
    {
        id: 'snakk',
        name: 'Snakkefilter',
        text: 'Lyden sier vokaler, som en munn som åpner seg',
        group: 'Lyd',
        params: [
            part('vokal', 'Vokal', 0.3),
            part('spiss', 'Spiss', 0.5),
            part('sveip', 'Sveip'),
            pick('fart', 'Fart', RATE_NAMES, 3),
            part('miks', 'Miks', 0.8),
        ],
        start: { sveip: 0.5 },
    },
    {
        id: 'hull',
        name: 'Hullfilter',
        text: 'Hull i lyden som flytter seg. Kjent fra neurofunk',
        group: 'Lyd',
        params: [
            { id: 'frekvens', name: 'Frekvens', min: 0, max: 1, rest: 0.35, show: hertz },
            part('bredde', 'Bredde', 0.6),
            part('sveip', 'Sveip'),
            pick('fart', 'Fart', RATE_NAMES, 0),
        ],
        start: { sveip: 0.4 },
    },
    {
        id: 'bredde',
        name: 'Bredde',
        text: 'Bredere eller smalere lyd. Bassen blir i midten',
        group: 'Lyd',
        params: [
            {
                id: 'bredde',
                name: 'Bredde',
                min: 0,
                max: 2,
                rest: 1,
                show: (v) => `${Math.round(v * 100)} %`,
            },
        ],
        start: { bredde: 1.5 },
    },
    {
        id: 'pump',
        name: 'Sidechain',
        text: 'Sporet dukker unna når basstromma slår, så det pumper i takt',
        group: 'Lyd',
        params: [
            pick('kilde', 'Styres av', ['Takten', 'Basstromme', 'Skarptromme', 'Begge to']),
            part('mengde', 'Mengde', 0.7),
            part('slipp', 'Slipp', 0.4),
            pick('fart', 'Takt', RATE_NAMES, 2),
        ],
        // Prosjekter fra før har ingen kilde. De følger takten, som de alltid har gjort.
        start: { kilde: 1 },
    },
    {
        id: 'hakk',
        name: 'Hakker',
        text: 'Klipper lyden opp i takt',
        group: 'Lyd',
        params: [
            part('mengde', 'Mengde', 0.9),
            pick('fart', 'Fart', RATE_NAMES, 5),
            part('lengde', 'Lengde', 0.5),
        ],
    },
    {
        id: 'panner',
        name: 'Vandrer',
        text: 'Lyden går fra side til side',
        group: 'Lyd',
        params: [part('mengde', 'Mengde', 0.7), pick('fart', 'Fart', RATE_NAMES, 1)],
    },
    {
        id: 'kor',
        name: 'Kor',
        text: 'Bredere og mykere, som flere på en gang',
        group: 'Lyd',
        params: [part('dybde', 'Dybde', 0.5), part('fart', 'Fart', 0.3), part('miks', 'Miks', 0.5)],
    },
    {
        id: 'faser',
        name: 'Faser',
        text: 'Svevende sus gjennom lyden',
        group: 'Lyd',
        params: [
            part('dybde', 'Dybde', 0.7),
            part('fart', 'Fart', 0.25),
            part('miks', 'Miks', 0.5),
        ],
    },
    {
        id: 'ekko',
        name: 'Ekko',
        text: 'Gjentar lyden i takt',
        group: 'Lyd',
        params: [
            part('miks', 'Miks', 0.35),
            pick('tid', 'Tid', ['1/16', '1/8', '1/8 punktert', '1/4', '1/4 punktert'], 2),
            part('igjen', 'Gjentak', 0.45),
        ],
    },
    {
        id: 'rom',
        name: 'Romklang',
        text: 'Setter lyden i et rom',
        group: 'Lyd',
        params: [
            part('miks', 'Miks', 0.35),
            pick('rom', 'Rom', ['Stue', 'Konsertsal', 'Katedral'], 1),
        ],
    },
    {
        id: 'styrke',
        name: 'Styrke',
        text: 'Skru sporet opp eller ned',
        group: 'Lyd',
        params: [decibel('volum', 'Volum', 24)],
    },
];

export const findDevice = (type: string) =>
    type === SYNTH.id ? SYNTH : DEVICES.find((d) => d.id === type);

export function newDevice(type: string, values: Record<string, number> = {}): Device {
    const spec = findDevice(type) ?? DEVICES[0];
    const rest = Object.fromEntries(spec.params.map((p) => [p.id, p.rest]));
    return { id: newId(), type: spec.id, on: true, values: { ...rest, ...spec.start, ...values } };
}
