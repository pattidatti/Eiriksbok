import { SOURCES, type SourceId } from './spec';

/** Fargen til hver kilde. Den samme på brikken, ringen rundt knotten og prikkene. */
export const INK: Record<SourceId | 'e1', string> = {
    e1: 'var(--studio-kilde-e1, #2456e6)',
    e2: 'var(--studio-kilde-e2, #d97706)',
    e3: 'var(--studio-kilde-e3, #0f766e)',
    l1: 'var(--studio-kilde-l1, #e11d48)',
    l2: 'var(--studio-kilde-l2, #9333ea)',
    l3: 'var(--studio-kilde-l3, #0284c7)',
    slag: 'var(--studio-kilde-slag, #4d7c0f)',
    hoyde: 'var(--studio-kilde-hoyde, #78716c)',
    slump: 'var(--studio-kilde-slump, #a16207)',
    m1: 'var(--color-blekk)',
    m2: 'var(--color-blekk)',
    m3: 'var(--color-blekk)',
    m4: 'var(--color-blekk)',
};
export const sourceName = (id: SourceId | 'e1', macros: string[]) =>
    id === 'e1'
        ? 'Kurve 1'
        : id[0] === 'm'
          ? macros[Number(id[1]) - 1] || `Makro ${id[1]}`
          : SOURCES.find((s) => s.id === id)!.name;
