/* Trommesettet: hva delene heter, hvor de står, og hvordan eleven slår på dem. */

export const PADS = ['crash', 'hat', 'snare', 'tom1', 'tom2', 'floor', 'ride', 'kick'] as const;
export type PadId = (typeof PADS)[number];

export interface Pad {
    id: PadId;
    name: string;
    /** Brukes der det er trangt. */
    short: string;
    /** Brukes på telefon. */
    tiny: string;
    /** Midt i en setning: «slå på skarptromma». */
    the: string;
    /** CSS-variabelen med fargen. Den er lik på banen, i notene og på tegningen. */
    color: string;
    /** Tastene, som `KeyboardEvent.code`. To taster: én for hver hånd. */
    keys: string[];
}

/** Fra venstre til høyre, slik settet står foran den som spiller. Stortromma ligger nederst. */
export const KIT: Record<PadId, Pad> = {
    crash: {
        id: 'crash',
        name: 'Crash',
        short: 'Crash',
        tiny: 'Crash',
        the: 'crashen',
        color: '--color-himmel',
        keys: ['KeyS'],
    },
    hat: {
        id: 'hat',
        name: 'Hi-hat',
        short: 'Hi-hat',
        tiny: 'Hat',
        the: 'hi-haten',
        color: '--color-gul',
        keys: ['KeyD', 'KeyK'],
    },
    snare: {
        id: 'snare',
        name: 'Skarptromme',
        short: 'Skarp',
        tiny: 'Skarp',
        the: 'skarptromma',
        color: '--color-korall',
        keys: ['KeyF', 'KeyJ'],
    },
    tom1: {
        id: 'tom1',
        name: 'Lys tam',
        short: 'Lys tam',
        tiny: 'Lys',
        the: 'den lyse tammen',
        color: '--color-teal-400',
        keys: ['KeyU'],
    },
    tom2: {
        id: 'tom2',
        name: 'Mørk tam',
        short: 'Mørk tam',
        tiny: 'Mørk',
        the: 'den mørke tammen',
        color: '--color-violet-400',
        keys: ['KeyI'],
    },
    floor: {
        id: 'floor',
        name: 'Gulvtam',
        short: 'Gulvtam',
        tiny: 'Gulv',
        the: 'gulvtammen',
        color: '--color-pink-400',
        keys: ['KeyO'],
    },
    ride: {
        id: 'ride',
        name: 'Ride',
        short: 'Ride',
        tiny: 'Ride',
        the: 'riden',
        color: '--color-orange-300',
        keys: ['KeyL'],
    },
    kick: {
        id: 'kick',
        name: 'Stortromme',
        short: 'Stortromme',
        tiny: 'Stortromme',
        the: 'stortromma',
        color: '--color-fag-samfunn-sterk',
        keys: ['Space'],
    },
};

export const padColor = (id: PadId) => `var(${KIT[id].color})`;

export const keyName = (code: string) =>
    code === 'Space' ? 'Mellomrom' : code.replace(/^Key/, '');
export const keyNames = (id: PadId) => KIT[id].keys.map(keyName).join(' ');

/** Åpen hi-hat ligger på samme sted som hi-haten, men har egen tast. */
export const OPEN_HAT_KEY = 'KeyE';

const BY_KEY = new Map<string, PadId>(
    PADS.flatMap((id) => KIT[id].keys.map((code): [string, PadId] => [code, id]))
);

export interface Struck {
    pad: PadId;
    open?: boolean;
    rim?: boolean;
}

export function padForKey(code: string): Struck | null {
    if (code === OPEN_HAT_KEY) return { pad: 'hat', open: true };
    const pad = BY_KEY.get(code);
    return pad ? { pad } : null;
}

/** Tallene el-trommer sender. Nesten alle merker følger denne lista (General MIDI). */
const MIDI: Record<number, Struck> = {
    22: { pad: 'hat' },
    26: { pad: 'hat', open: true },
    35: { pad: 'kick' },
    36: { pad: 'kick' },
    37: { pad: 'snare', rim: true },
    38: { pad: 'snare' },
    39: { pad: 'snare' },
    40: { pad: 'snare' },
    41: { pad: 'floor' },
    42: { pad: 'hat' },
    43: { pad: 'floor' },
    44: { pad: 'hat' },
    45: { pad: 'tom2' },
    46: { pad: 'hat', open: true },
    47: { pad: 'tom2' },
    48: { pad: 'tom1' },
    49: { pad: 'crash' },
    50: { pad: 'tom1' },
    51: { pad: 'ride' },
    52: { pad: 'crash' },
    53: { pad: 'ride' },
    55: { pad: 'crash' },
    57: { pad: 'crash' },
    58: { pad: 'floor' },
    59: { pad: 'ride' },
};

export const padForMidi = (note: number, own: Record<string, PadId> = {}): Struck | null =>
    own[note] ? { pad: own[note] } : (MIDI[note] ?? null);
