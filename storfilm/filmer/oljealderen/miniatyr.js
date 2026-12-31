// Sparegrisen med «3 mill. til deg?». Variant 1: riggen ingen vil leie.
import { fonter, lerret, ord, klistremerke, straaler } from '/motor/miniatyr.js'; import * as V from './verktoy.js'; import * as X from './ting.js'; import { P } from './folk.js';
const VARIANT = +(new URLSearchParams(location.search).get('v') ?? 2), { a, C } = V; export async function start() { await fonter(); await V.last(); }
const lag = (fn) => { a.ny('#000'); a.g.clearRect(0, 0, 1920, 1080); a.b.clearRect(0, 0, 1920, 1080); fn(); const [k, q] = lerret(); q.drawImage(a.c, 0, 0); return k; };
export function tegn() {
    const [c, q] = lerret();
    if (VARIANT === 2) { straaler(q, 1200, 500, '#1f7a80', '#2a8d92', 20); klistremerke(q, lag(() => X.gris(1230, 1190, 2.1, 1, { blikk: -1 })), 16); ord(q, [['3 MILL.', '#ffd23c', 330], ['TIL DEG?', '#fff', 280]], 520, 240, { r: -.04 }); return c; }
    straaler(q, 1400, 420, '#e8792f', '#f2a04a', 20);
    klistremerke(q, lag(() => { X.rigg(1330, 930, 1.12, 1, { skilt: ['TIL LEIE', 1.7, -.05], r: 0 }); }), 14);
    klistremerke(q, lag(() => P('phil', 470, 2120, 1.42, 1, { glad: -1, trist: 1, bryn: 1.5, blunk: 0, blikk: .9, h: [[-330, -330], [330, -330]] })), 16);
    ord(q, [['INGEN', '#fff', 300], ['VIL HA DEN', '#ffd23c', 230]], 1330, 190, { r: -.03, linje: .95 }); return c;
}
