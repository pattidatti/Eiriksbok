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

const stjerneNokkel = (del: DelId) => `nettverk-${del}-stjerner`;
/** Beholder det beste resultatet, også når eleven begynner på nytt. */
export function lagreStjerner(del: DelId, n: number) {
    try {
        const for_ = Number(localStorage.getItem(stjerneNokkel(del))) || 0;
        if (n > for_) localStorage.setItem(stjerneNokkel(del), String(n));
    } catch {
        // Uten lagring vises ingen stjerner i menyen
    }
}
/** Hvor langt eleven er kommet, til menyen. */
export function lesStatus(del: DelId): { stjerner: number; oppdrag: number | null } {
    try {
        const t = JSON.parse(localStorage.getItem(nokkel(del)) ?? 'null') as Tilstand | null;
        return {
            stjerner: Number(localStorage.getItem(stjerneNokkel(del))) || 0,
            oppdrag: t?.v === 2 ? t.oppdrag : null,
        };
    } catch {
        return { stjerner: 0, oppdrag: null };
    }
}
