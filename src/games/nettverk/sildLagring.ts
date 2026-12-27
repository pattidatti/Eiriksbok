// Lagrer den rolige utgaven i nettleseren, så eleven kan fortsette en annen dag.
// Hver del har sin egen lagring.
import { type Tilstand } from './sild';
import { type DelId } from './sildDeler';

const nokkel = (del: DelId) => `nettverk-${del}-2`;
/** Settes når eleven vil begynne på nytt, så scenen som lukkes ikke lagrer det gamle igjen. */
let slettet = false;

export function lesSild(del: DelId): Tilstand | undefined {
    slettet = false;
    try {
        const t = JSON.parse(localStorage.getItem(nokkel(del)) ?? 'null') as Tilstand | null;
        return t?.v === 2 ? t : undefined;
    } catch {
        return undefined;
    }
}
export function lagreSild(del: DelId, t: Tilstand) {
    if (slettet || !t.startet) return;
    try {
        localStorage.setItem(nokkel(del), JSON.stringify(t));
    } catch {
        // Uten lagring virker spillet likevel
    }
}
export function slettSild(del: DelId) {
    slettet = true;
    try {
        localStorage.removeItem(nokkel(del));
    } catch {
        // Ingenting å slette
    }
}
