// Kongen hysjer om loven som ingen får lese. Variant 2: adelen med den siste NEI-plakaten.
import { fonter, lerret, ord, klistremerke, straaler } from '/motor/miniatyr.js'; import * as V from './verktoy.js'; import * as X from './ting.js'; import { dukke } from './folk.js';
const VARIANT = 1, { g, C } = V; export async function start() { await fonter(); await V.last(); }
const lag = (fn) => { g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.clearRect(0, 0, 1920, 1080); fn(); const [k, q] = lerret(); q.drawImage(V.LER, 0, 0); return k; };
export function tegn() {
    const [c, q] = lerret();
    if (VARIANT === 2) { straaler(q, 1350, 640, '#24507a', '#2d5f8f', 20); klistremerke(q, lag(() => dukke('adel1', 1330, 1900, 2.3, 3, { skygge: 0, blunk: 0, glad: -1, trist: 1, bryn: 1.4, blikk: [-.5, -.6], hender: [[-170, -480], [90, -164]], over: 1, hold: (k, h, f) => !k && !f && X.plakat(h[0], h[1], 1, -.12, 'NEI') })), 15); ord(q, [['SISTE', '#fff', 330], ['NEI', '#ffd23c', 430]], 470, 330, { r: -.04 }); return c; }
    straaler(q, 1330, 560, '#24507a', '#2f6091', 20);
    klistremerke(q, lag(() => dukke('kong', 1370, 1760, 2.35, 3, { skygge: 0, blunk: 0, krone: 1, vend: -.3, blikk: [-.95, .1], glad: 1.2, bryn: 1.5, hender: [[-120, -245], [30, -404]], over: 1, hold: (k, h, f) => !k && !f && X.kongelov(h[0] - 14, h[1] + 110, .6, -.1) })), 16);
    ord(q, [['HEMMELIG', '#fff', 240], ['LOV', '#ffd23c', 430]], 530, 300, { r: -.04, linje: 1 }); return c;
}
