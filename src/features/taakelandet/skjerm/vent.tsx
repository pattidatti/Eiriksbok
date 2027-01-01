// Skiva som tømmer seg over vernknappen mens du venter.

import { useVelg } from '../brukspill';
import type { Spill } from '../spill';

export const Vent = ({ s, hva = 'vern' }: { s: Spill; hva?: 'vern' | 'evne' }) => {
    const v = useVelg(s, (q) => q.tavle.s[hva]);
    // Nytt nummer gir en ny skive, så den begynner forfra.
    return v && <i key={v.nr} className="taake-vent" style={{ animationDuration: `${v.sek}s` }} />;
};
