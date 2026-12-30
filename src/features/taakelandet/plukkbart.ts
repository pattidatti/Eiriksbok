// Det som ligger ved føttene dine og tas med hånda. Knappen er den samme på øya og ellers i landet.

import type { Ting } from './regler/natur';
import { vinkel } from './regler/tall';
import type { Bruk, Spill } from './spill';

const PLUKK: Partial<Record<Ting['slag'], string>> = {
    pinne: 'Plukk opp pinnen',
    smaastein: 'Plukk opp steinen',
    siv: 'Plukk sivet',
    urt: 'Plukk urter',
    silke: 'Ta silken',
    tonne: 'Tøm tønna',
};
export const plukkbart = (s: Spill): Bruk => {
    const j = s.jeg;
    let best = 9,
        ut: Ting | null = null;
    for (const t of s.natur.naert(j.x, j.z, 2.1)) {
        if (!PLUKK[t.slag] || Math.abs(t.y - j.y) > 1.6) continue;
        // Det du ser mot, går foran det som ligger bak deg.
        const d = Math.hypot(t.x - j.x, t.z - j.z),
            q = d + Math.abs(vinkel(j.r, Math.atan2(t.x - j.x, t.z - j.z))) * 0.3;
        if (d > 2.1 || q >= best) continue;
        best = q;
        ut = t;
    }
    const t = ut;
    return t && { tekst: PLUKK[t.slag]!, gjor: () => s.plukk(t) };
};
