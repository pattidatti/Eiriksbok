import { loadDelay } from '../lib/progressStore';
import { PADS, type PadId } from './kit';

export type Source = 'tast' | 'skjerm' | 'midi' | 'mik';

export interface Saved {
    /** Det raskeste tempoet eleven har klart, per øvelse. */
    best: Record<string, number>;
    source: Source;
    view: 'bane' | 'noter';
    click: boolean;
    band: boolean;
    /** Farten øker av seg selv mellom rundene. */
    ramp: boolean;
    /** Så mye for sent lyden kommer, i millisekunder, per måte å spille på. */
    delay: Partial<Record<Source, number>>;
    /** Egne plasser for el-trommer som sender uvanlige tall. */
    midiMap: Record<string, PadId>;
    /** Trommelyd fra maskinen når eleven spiller på el-trommer. */
    midiSound: boolean;
    /** Hvor lett mikrofonen reagerer, 0 til 1. */
    sensitivity: number;
}

const KEY = 'trommeskolen.v1';

const isTouch = () =>
    typeof window !== 'undefined' &&
    window.matchMedia('(pointer: coarse)').matches &&
    !window.matchMedia('(any-pointer: fine)').matches;

const defaults = (): Saved => ({
    best: {},
    source: isTouch() ? 'skjerm' : 'tast',
    view: 'bane',
    click: true,
    band: true,
    ramp: false,
    delay: {},
    midiMap: {},
    midiSound: true,
    sensitivity: 0.5,
});

const SOURCES: Source[] = ['tast', 'skjerm', 'midi', 'mik'];

function numbers<T extends string>(value: unknown): Partial<Record<T, number>> {
    if (typeof value !== 'object' || value === null) return {};
    return Object.fromEntries(
        Object.entries(value).filter(([, n]) => typeof n === 'number' && Number.isFinite(n))
    ) as Partial<Record<T, number>>;
}

export function loadSaved(): Saved {
    const start = defaults();
    try {
        const saved = JSON.parse(localStorage.getItem(KEY) ?? '{}') as Partial<Saved>;
        const flag = (key: 'click' | 'band' | 'ramp' | 'midiSound') =>
            typeof saved[key] === 'boolean' ? saved[key] : start[key];
        const level = Number(saved.sensitivity ?? start.sensitivity);
        return {
            best: numbers(saved.best) as Record<string, number>,
            source: SOURCES.find((id) => id === saved.source) ?? start.source,
            view: saved.view === 'noter' ? 'noter' : 'bane',
            click: flag('click'),
            band: flag('band'),
            ramp: flag('ramp'),
            midiSound: flag('midiSound'),
            delay: numbers<Source>(saved.delay),
            midiMap: Object.fromEntries(
                Object.entries(saved.midiMap ?? {}).filter(([, pad]) => PADS.includes(pad))
            ),
            sensitivity: level >= 0 && level <= 1 ? level : start.sensitivity,
        };
    } catch {
        return start;
    }
}

export function store(saved: Saved): void {
    try {
        localStorage.setItem(KEY, JSON.stringify(saved));
    } catch {
        // Uten lagring huskes stjernene bare til siden lukkes.
    }
}

/** Har eleven stilt inn lyden i Rytmetrening, gjelder det her også. */
export const delayFor = (saved: Saved) => saved.delay[saved.source] ?? loadDelay();
