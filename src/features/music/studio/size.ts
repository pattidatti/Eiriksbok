import { useEffect } from 'react';
import { create } from 'zustand';
import { say } from './store';

/* Hvor stort alt i Studio er. Eleven velger selv, og valget huskes på maskinen. */

interface Sizes {
    /** 1 er vanlig. Virker på alt: knapper, tekst, knotter og ruter. */
    scale: number;
    /** Bredden på biblioteket, høyden på sporene og bredden på feltet med spornavn. */
    browser: number;
    lane: number;
    head: number;
    /** Bredden på et spor i rutenettet. */
    column: number;
    /** Høyden på feltet med lyd og effekter, og på tangentene. */
    devices: number;
}

/** Fra halv til dobbel størrelse, som i Ableton. */
export const [SCALE_MIN, SCALE_MAX] = [0.5, 2];
/** Minst, størst og vanlig, i punkter ved vanlig størrelse. */
export const LIMITS = {
    browser: [220, 480, 272],
    lane: [40, 160, 56],
    head: [170, 380, 224],
    column: [96, 220, 126],
    devices: [206, 460, 0],
} as const;
type Part = keyof typeof LIMITS;

const KEY = 'studio-storrelse';
const usual: Sizes = {
    scale: 1,
    browser: LIMITS.browser[2],
    lane: LIMITS.lane[2],
    head: LIMITS.head[2],
    column: LIMITS.column[2],
    devices: LIMITS.devices[2],
};

function read(): Sizes {
    try {
        const saved: unknown = JSON.parse(localStorage.getItem(KEY) ?? '{}');
        const found = saved as Partial<Record<keyof Sizes, unknown>>;
        const pick = (id: Part) => {
            const v = Number(found[id]);
            const [min, max, rest] = LIMITS[id];
            return v >= min && v <= max ? v : rest;
        };
        const size = Number(found.scale);
        const scale = size >= SCALE_MIN && size <= SCALE_MAX ? size : 1;
        return {
            scale,
            browser: pick('browser'),
            lane: pick('lane'),
            head: pick('head'),
            column: pick('column'),
            devices: pick('devices'),
        };
    } catch {
        return usual;
    }
}

export const useSizes = create<Sizes>(() => read());

function save(part: Partial<Sizes>): void {
    useSizes.setState(part);
    try {
        localStorage.setItem(KEY, JSON.stringify(useSizes.getState()));
    } catch {
        // Uten lagring gjelder valget bare til siden lukkes.
    }
}

/** Setter størrelsen på en del. `size` er i punkter på skjermen. */
export function resizePart(part: Part, size: number): void {
    const [min, max] = LIMITS[part];
    save({ [part]: Math.round(Math.min(max, Math.max(min, size / useSizes.getState().scale))) });
}
export const resetPart = (part: Part) => save({ [part]: LIMITS[part][2] });

export const setScale = (scale: number) =>
    save({ scale: Math.min(SCALE_MAX, Math.max(SCALE_MIN, Math.round(scale * 20) / 20)) });

/** Ti prosent større eller mindre. */
export function changeScale(by: number): void {
    setScale(useSizes.getState().scale + by / 10);
    say(`Størrelse: ${Math.round(useSizes.getState().scale * 100)} %`);
}
export const resetSizes = () => save(usual);

export const useScale = (): number => useSizes((s) => s.scale);

/** Hele Studio måles ut fra skriftstørrelsen på siden. Settes tilbake når eleven går ut. */
export function useRootScale(): void {
    const scale = useScale();
    useEffect(() => {
        const page = document.documentElement;
        page.style.fontSize = scale === 1 ? '' : `${scale * 100}%`;
        // Den minste skrifta følger bare med ned når eleven selv velger å krympe alt.
        page.style.setProperty('--minst', `${Math.min(13, 14.4 * scale)}px`);
        return () => {
            page.style.fontSize = '';
            page.style.removeProperty('--minst');
        };
    }, [scale]);
}
