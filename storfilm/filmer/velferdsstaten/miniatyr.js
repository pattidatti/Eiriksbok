// Ansiktet midt i fallet, med nettet under. Variant 2: de to som holder i tauet.
import { fonter, lerret, ord, klistremerke, straaler } from '/motor/miniatyr.js'; import * as V from './verktoy.js'; import { P } from './folk.js'; import * as X from './ting.js'; import { lagene } from './scener3.js';
const VARIANT = 1, { a, C, sin } = V; export async function start() { await fonter(); await V.last(); }
const lag = (fn) => { a.ny('#000'); a.g.clearRect(0, 0, 1920, 1080); a.b.clearRect(0, 0, 1920, 1080); fn(); const [k, q] = lerret(); q.drawImage(a.c, 0, 0); return k; };
export function tegn() {
    const [c, q] = lerret();
    if (VARIANT === 2) { straaler(q, 1300, 500, '#f2b441', '#f6c56a', 18); klistremerke(q, lag(() => { P('ung', 1330, 2700, 1.75, 1, { glad: 1, blunk: 0, blikk: .1, h: [[-110, -300], [150, -300]], ht: ['neve', 'neve'] }); a.s('M400,1010 H1960', C.gull2, 70); a.s('M400,1006 H1960', C.gull, 50); }), 16); ord(q, [['HVEM', '#fff', 300], ['HOLDER?', '#ffd23c', 330]], 560, 330, { r: -.04 }); return c; }
    straaler(q, 1420, 420, '#1f6d86', '#2b839c', 20);
    klistremerke(q, lag(() => P('bonde', 1420, 1930, 1.28, 1, { uten: 1, r: -.16, blunk: 0, glad: -1, munn: 1, bryn: 1.6, blikk: -.5, blikkY: 1, h: [[-330, -560], [330, -570]], bein: [[[-150, 260], [-230, 480]], [[150, 240], [270, 440]]] })), 16);
    klistremerke(q, lag(() => X.nett(-60, 1990, 935, 170, lagene([1, 1, 1, 1, 1]), 90, [], 13, 1)), 5, '#14101f');
    ord(q, [['HVEM', '#fff', 300], ['TAR IMOT?', '#ffd23c', 225]], 500, 230, { r: -.04, linje: 1 }); return c;
}
