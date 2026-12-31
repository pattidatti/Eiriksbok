// Oljealderen: derfor ble Norge rikt. Plakat i 70-tallsdrakt. De fem stripene er oljen, og de feier oss fra sted til sted.
import * as V from './verktoy.js'; import { fonter } from '/motor/miniatyr.js'; import * as A from './scener1.js'; import * as B from './scener2.js'; import * as D from './scener3.js'; import * as F from './scener4.js';
const { a, S, O, C, skift } = V; let PLAN; const MORK = ['#1c2c3a', '#223a4a', '#2a4a5a', '#335a6a', '#3d6a78'];
export async function start() { await fonter(); await V.last();
    PLAN = [[0, 0, '', A.rigg0], [S(2) - 1.5, 1.7, 'v', A.kyst], [S(4) - .75, 1.5, 'opp', A.kartet], [S(8) - 1.7, 1.8, 'ned', B.leting], [S(13) - .75, 1.5, 'opp', B.gave], [S(14) - 1.5, 1.8, 'v', D.verdi], [O(15, 'slik') - .9, 1.5, 'h', D.stortinget], [S(17) - .8, 1.5, 'v', D.statoil], [S(18) - 2.1, 2.2, 'ned', F.kielland, { F: MORK }], [S(20) - 1.3, 2, 'h', F.sveis, { F: MORK }], [S(21) - 1.9, 1.9, 'opp', D.strom], [S(23) - .7, 1.5, 'ring', D.grisen, { x: 960, y: 620 }], [S(26) - 1.7, 1.8, 'h', D.veien], [S(27) - 1.1, 1.6, 'ring', D.kloden, { x: 960, y: 540 }], [S(28) - 1.1, 1.7, 'v', F.slutten]]; }
export function tegn(t) {
    a.ny(C.natt); let i = 0; while (i + 1 < PLAN.length && t >= PLAN[i + 1][0]) i++; const [t0, d, type, fn, o] = PLAN[i];
    if (i && t < t0 + d) skift(t, t0, d, () => PLAN[i - 1][3](t), () => fn(t), type, o); else fn(t);
    return a.ferdig(t);
}
