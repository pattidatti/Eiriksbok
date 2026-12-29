import type { PadId } from './kit';

/* Alle som viser trommesettet (banen, padsene, tegningen) hører på de samme slagene. */

export interface HitSignal {
    pad: PadId;
    /** 0 til 1. */
    loud: number;
}

type Listener = (hit: HitSignal) => void;
const listeners = new Set<Listener>();

export function onHit(listener: Listener): () => void {
    listeners.add(listener);
    return () => void listeners.delete(listener);
}

export const showHit = (hit: HitSignal) => listeners.forEach((listener) => listener(hit));
