// De tre plassene for åpne verdener i nettleseren.
import type { Tilstand } from '../sild';

export const PLASSER = [1, 2, 3] as const;
export interface Lagret {
    /** Når eleven sist spilte. */
    sist: number;
    t: Tilstand;
}
const nokkel = (plass: number) => `nettverk-verden-${plass}`;
/** Plassen er tømt, så scenen som lukkes, ikke skal lagre det gamle igjen. */
const slettet = new Set<number>();

export function lesVerden(plass: number): Lagret | undefined {
    try {
        const l = JSON.parse(localStorage.getItem(nokkel(plass)) ?? 'null') as Lagret | null;
        return l?.t?.v === 3 && l.t.verden?.v === 1 ? l : undefined;
    } catch {
        return undefined;
    }
}
export function aapneVerden(plass: number) {
    slettet.delete(plass);
    return lesVerden(plass)?.t;
}
export function lagreVerden(plass: number, t: Tilstand) {
    if (slettet.has(plass) || !t.startet) return;
    try {
        localStorage.setItem(nokkel(plass), JSON.stringify({ sist: Date.now(), t }));
    } catch {
        // Uten lagring virker spillet likevel
    }
}
export function slettVerden(plass: number) {
    slettet.add(plass);
    try {
        localStorage.removeItem(nokkel(plass));
    } catch {
        // Ingenting å slette
    }
}
/** Verdenen eleven spilte sist. */
export function sisteVerden() {
    const alle = PLASSER.flatMap((plass) => {
        const l = lesVerden(plass);
        return l ? [{ plass, ...l }] : [];
    });
    return alle.sort((a, b) => b.sist - a.sist)[0];
}
