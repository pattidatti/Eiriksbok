// To konger drar i den samme krona. Variant 2: Harald barbeint på glødende jern.
import { fonter, lerret, ord, klistremerke, straaler } from '/motor/miniatyr.js'; import * as V from './verktoy.js'; import * as X from './ting.js'; import { brikke, gaar, krone } from './folk.js';
const VARIANT = 1, { g } = V; export async function start() { await fonter(); await V.last(); }
const lag = (fn) => { g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.clearRect(0, 0, 1920, 1080); fn(); const [k, q] = lerret(); q.drawImage(V.LER, 0, 0); const d = q.getImageData(0, 0, 1920, 1080); for (let i = 3; i < d.data.length; i += 4) if (d.data[i] < 170) d.data[i] = 0; q.putImageData(d, 0, 0); return k; }; // uten de myke skyggene, så klistremerket får ren kant
export function tegn() {
    const [c, q] = lerret();
    if (VARIANT === 2) {
        straaler(q, 700, 700, '#1f3a63', '#264877', 20); const jern = lag(() => { for (let i = 0; i < 4; i++) { V.del(X.jernVarmt(), 230 + i * 470, 985, 3.0, 0, { skygge: 0 }); V.glo(230 + i * 470, 960, 420, '255,120,40', .55); } }); q.drawImage(jern, 0, 0);
        klistremerke(q, lag(() => gaar(620, 960, 1.55, 3, [[480, 860, -.3], [740, 930, 0]], { vend: .5, blikk: [.5, .9], bryn: 1.5, glad: -1, aapen: 1, blunk: 0, hender: [[-190, -420], [190, -420]] })), 14); ord(q, [['BARBEINT?!', '#ffd23c', 290]], 1330, 300, { r: -.05 }); ord(q, [['9 GLØDENDE JERN', '#fff', 130]], 1380, 520, { r: -.05 }); return c;
    }
    straaler(q, 960, 420, '#1f6f6a', '#268079', 22); const f = { blunk: 0, krone: 0, bryn: -1.1, glad: -.9, aapen: .75, skygge: 0 };
    klistremerke(q, lag(() => { brikke('gille', 380, 1880, 2.45, 3, { ...f, vend: .8, blikk: [1, -.3], hode: .06, hender: [[-60, -262], [205, -520]] }); brikke('magnus1', 1540, 1880, 2.45, 3, { ...f, vend: -.8, blikk: [-1, -.3], hode: -.06, hender: [[-205, -520], [60, -262]] }); V.I(960, 660, 2.9, .04, () => { V.leggSkygge(g, krone(), 6, 12, .5); V.legg(g, krone()); }); }), 15);
    ord(q, [['2 KONGER', '#fff', 250]], 960, 165, { r: -.02 }); ord(q, [['1 KRONE', '#ffd23c', 270]], 960, 905, { r: -.02 }); return c;
}
