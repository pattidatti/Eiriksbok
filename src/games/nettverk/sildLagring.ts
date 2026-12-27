// Lagrer «Sild og salt» i nettleseren, så eleven kan fortsette en annen dag.
import { type Tilstand } from './sild';

const NOKKEL = 'nettverk-sild-1';
/** Settes når eleven vil begynne på nytt, så scenen som lukkes ikke lagrer det gamle igjen. */
let slettet = false;

export function lesSild(): Tilstand | undefined {
    slettet = false;
    try {
        const t = JSON.parse(localStorage.getItem(NOKKEL) ?? 'null') as Tilstand | null;
        return t?.v === 1 ? t : undefined;
    } catch {
        return undefined;
    }
}
export function lagreSild(t: Tilstand) {
    if (slettet) return;
    try {
        localStorage.setItem(NOKKEL, JSON.stringify(t));
    } catch {
        // Uten lagring virker spillet likevel
    }
}
export function slettSild() {
    slettet = true;
    try {
        localStorage.removeItem(NOKKEL);
    } catch {
        // Ingenting å slette
    }
}
