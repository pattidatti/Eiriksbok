// Én knapp under kartet som sier hvor du finner folk. Den blir borte når du har sett bykartet én gang.

import { useByhint } from '../byhint';
import { useVelg } from '../brukspill';
import type { Spill } from '../spill';

export const Byhint = ({ s, beroring }: { s: Spill; beroring: boolean }) => {
    const hint = useByhint(s),
        // Spør en annen elev deg om noe, står det på samme sted. Da må hintet vente.
        spurt = useVelg(s, (q) => !!(q.nett?.spor ?? q.nett?.bytte.spor));
    if (!hint || spurt) return null;
    return (
        <button type="button" className="taake-byhint" onClick={() => s.vindu('kart')}>
            Finn folk i Klokkeheim
            {!beroring && <kbd>M</kbd>}
        </button>
    );
};
