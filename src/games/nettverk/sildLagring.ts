// Lagrer reisen gjennom Hansaen i nettleseren, så eleven kan fortsette en annen dag.
import { type Tilstand } from './sild';

const NOKKEL = 'nettverk-reisen';
/** Settes når eleven vil begynne på nytt, så scenen som lukkes ikke lagrer det gamle igjen. */
let slettet = false;

export function lesReise(): Tilstand | undefined {
    slettet = false;
    try {
        const t = JSON.parse(localStorage.getItem(NOKKEL) ?? 'null') as Tilstand | null;
        return t?.v === 3 ? t : undefined;
    } catch {
        return undefined;
    }
}
export function lagreReise(t: Tilstand) {
    if (slettet || !t.startet) return;
    try {
        localStorage.setItem(NOKKEL, JSON.stringify(t));
    } catch {
        // Uten lagring virker spillet likevel
    }
}
export function slettReise() {
    slettet = true;
    try {
        localStorage.removeItem(NOKKEL);
    } catch {
        // Ingenting å slette
    }
}
/** Legger inn en ferdig spilt reise, så eleven kan begynne på et senere kapittel. */
export function settReise(t: Tilstand) {
    slettet = false;
    lagreReise(t);
}
