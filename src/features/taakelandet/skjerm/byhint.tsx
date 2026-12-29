// Én knapp under kartet som sier hvor du finner folk. Den blir borte når du har sett bykartet én gang.

import { useByhint } from '../byhint';
import type { Spill } from '../spill';

export const Byhint = ({ s, beroring }: { s: Spill; beroring: boolean }) =>
    useByhint(s) && (
        <button type="button" className="taake-byhint" onClick={() => s.vindu('kart')}>
            Finn folk i byen
            {!beroring && <kbd>M</kbd>}
        </button>
    );
