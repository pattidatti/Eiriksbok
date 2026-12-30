import { fonter, lerret, ord, klistremerke, straaler } from '/motor/miniatyr.js'; import * as V from './verktoy.js'; import { P } from './folk.js'; import * as X from './ting.js';
const VARIANT = 1, { a, C } = V; export async function start() { await fonter(); await V.last(); }
const lag = (fn) => { a.ny('#000'); a.g.clearRect(0, 0, 1920, 1080); a.b.clearRect(0, 0, 1920, 1080); fn(); const [k, q] = lerret(); q.drawImage(a.c, 0, 0); return k; };
const scene = (fn) => { a.ny('#1a2f4b'); fn(); const [k, q] = lerret(); q.drawImage(a.ferdig(3), 0, 0); return k; };
export function tegn() {
    const [c, q] = lerret(), vann = (y) => { a.f(X.bolge(0, 1920, () => y, 26, 330, 1), '#1c4560', { sk: [0, 1080, 0, y, .6] }); X.skum(0, 1920, () => y, 26, 330, 1, '#9fc4c2', 9); };
    if (VARIANT === 2) { q.drawImage(scene(() => { a.f(V.rund(1500, 260, 190), '#e9dcb8'); X.tanker(1230, 720, 1.35, 1, { tank: 1 }); vann(740); X.ubat(560, 960, 1.1, 1, { vend: -1 }); }), 0, 0); ord(q, [['1 AV 7', '#ffd23c', 330]], 520, 250); return c; }
    q.drawImage(scene(() => { V.straaler(a, 700, 300, 18, '#24446a', '#1a2f4b'); X.tanker(560, 930, .92, 1, { f: ['#33485f', '#22354a', '#4b637b', '#2a3e53'], tank: 1 }); vann(940); }), 0, 0);
    klistremerke(q, lag(() => P('gutt', 1400, 2960, 2.02, 1, { glad: -.8, trist: 1, bryn: .5, blunk: 0, blikk: -.4, blikkY: .2, vest: 1 })), 15);
    ord(q, [['HELTENE', '#fff', 250], ['INGEN SÅ', '#ffd23c', 290]], 545, 260, { r: -.03, linje: 1.2 }); return c;
}
