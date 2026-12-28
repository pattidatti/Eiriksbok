// Ivan pengesekken knuger pungen, og bak ham står khanen. Variant 2: den lille fyrsten foran kjempen.
import { fonter, lerret, ord, skygge } from '/motor/miniatyr.js'; import * as V from './verktoy.js'; import * as F from './folk.js'; import * as X from './ting.js';
const VARIANT = 1, { G, D, T } = V; export async function start() { await fonter(); await V.last(); V.startDuk(); }
export function tegn() {
    const [c, g] = lerret();
    if (VARIANT === 2) { V.duk(g, 'gull'); D(g, (d) => { F.mongol(d, T(1380, 1560, 2.35, 0, -1), { khan: 1, hF: [150, -150], sF: 'pek', hode: { munn: 'skrik', bryn: 'sint', blikk: [0.8, 0.7], stor: 1 } }); F.fyrste(d, T(560, 1050, 0.95), 'moskva', { len: 0.3, hF: [120, -90], hN: [90, -80], hode: { munn: 'glis', bryn: 'opp', blikk: [0.8, -0.8] } }); }); ord(g, [['JA,', '#fff', 300], ['SJEF!', '#ffd23c', 300]], 480, 200, { r: -0.04 }); return c; }
    V.duk(g, 'hav'); D(g, (d) => { const r = F.overkropp(d, T(1400, 1520, 3.5, 0, -1), { kjortel: G.rod, bord: G.gull, bred: 1.1, hF: [104, -30], hN: [96, -10], sF: 'grip', sN: 'grip', hode: { haar: '#6b4a30', skjegg: 'helt', munn: 'glis', bryn: 'skjev', blikk: [0.95, 0.15], stor: 1 } }); F.fyrstelue(d, r.HM, G.rod); X.pung(d, T(990, 1230, 3.7, -0.06), 1); });
    D(g, (d) => { for (const [x, y, s, v] of [[1740, 170, 2.8, 0], [1800, 430, 2.2, 1], [1660, 640, 1.8, 3]]) X.stormynt(d, T(x, y, s, 0.3 * v), v); });
    skygge(g, 'venstre', '10,24,50', 0.6, 0.6); ord(g, [['SKATT', '#fff', 350], ['= MAKT', '#ffd23c', 350]], 480, 250, { r: -0.04, linje: 1.02 }); return c;
}
