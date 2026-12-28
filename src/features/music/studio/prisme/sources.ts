import { SOURCES, type SourceId } from './spec';

/** Fargen til hver kilde. Den samme på brikken, ringen rundt knotten og prikkene. */
export const INK: Record<SourceId | 'e1', string> = {
    e1: '#2456e6',
    e2: '#d97706',
    e3: '#0f766e',
    l1: '#e11d48',
    l2: '#9333ea',
    l3: '#0284c7',
    slag: '#4d7c0f',
    hoyde: '#78716c',
    slump: '#a16207',
    m1: '#10203f',
    m2: '#10203f',
    m3: '#10203f',
    m4: '#10203f',
};
export const sourceName = (id: SourceId | 'e1', macros: string[]) =>
    id === 'e1'
        ? 'Kurve 1'
        : id[0] === 'm'
          ? macros[Number(id[1]) - 1] || `Makro ${id[1]}`
          : SOURCES.find((s) => s.id === id)!.name;
