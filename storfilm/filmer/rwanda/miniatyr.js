// Kortet i nærbilde, med pennen som nettopp har skrevet. Variant 2: ansiktet hennes, halvt i farge og halvt i blekk.
import { fonter, lerret, ord, skygge, utsnitt } from '/motor/miniatyr.js'; import * as V from './verktoy.js'; import * as F from './folk.js'; import * as X from './ting.js';
const VARIANT = +(new URLSearchParams(location.search).get('v') ?? 2), { G, C } = V; export async function start() { await fonter(); await V.last(); }
export function tegn() {
    const [c, q] = lerret(), T = V.T; T.ny('#fff');
    if (VARIANT === 2) { V.T.op(0, V.flate(V.REKT(-50, -50, 2100, 1200)), '#7fb0b8'); const f = () => F.hun(700, 2560, 5.8, { ny: 1, hode: { munn: 'tynn', bryn: .7, blikk: [.5, 0] } }); f(); V.klipp(V.REKT(770, -50, 1400, 1200), () => { T.op(0, V.flate(V.REKT(-50, -50, 2100, 1200)), '#faf6ec'); T.op(1, V.flate(V.REKT(-50, -50, 2100, 1200)), '#000'); V.blek(1, f); }); }
    else { V.T.op(0, V.flate(V.REKT(-50, -50, 2100, 1200)), '#5d3f3a'); X.kort(700, 610, 2.05, -.05, { ord: [['tutsi', 1]], p: { type: 'kjole', c: C.gul, hode: { fem: 1, tork: C.rod, bryn: .8, blikk: [.8, 0] } } }); X.pennen(1130, 860, 1.7, .5); }
    utsnitt(q, T.ferdig({ T: 1, ramme: 0, vaat: .6 }), 960, 540, 1, { metning: 1.3 });
    if (VARIANT === 2) ord(q, [['ETT', '#14101f', 330], ['ORD', '#b5472f', 330]], 1540, 330, { kantfarge: '#faf6ec' }); else { skygge(q, 'hoyre', '30,16,24', .8, .5); ord(q, [['ETT', '#fff', 300], ['ORD', '#ffd23c', 300]], 1600, 250, {}); } return c;
}
