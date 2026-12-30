// Scott ser det norske teltet: «For sent». Variant 2: Amundsen med isen i barten.
import { fonter, lerret, ord, klistremerke, straaler } from '/motor/miniatyr.js'; import * as V from './verktoy.js'; import * as X from './ting.js'; import { mann } from './folk.js';
const VARIANT = 1, { g } = V; export async function start() { await fonter(); await V.last(); X.start(); }
const lag = (fn) => { g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.clearRect(0, 0, 1920, 1080); fn(); const [k, q] = lerret(); q.drawImage(V.LER, 0, 0); return k; };
export function tegn() {
    const [c, q] = lerret();
    if (VARIANT === 2) { straaler(q, 1350, 560, '#2f5f95', '#3a70aa', 20); klistremerke(q, lag(() => mann('amund', 1350, 1830, 2.45, 3, { skygge: 0, blunk: 0, frys: 1, rim: 1, glad: -1, sjokk: .5, blikk: [-.6, 0] })), 16); ord(q, [['HVORFOR', '#fff', 270], ['VANT HAN?', '#ffd23c', 270]], 520, 330, { r: -.04 }); return c; }
    straaler(q, 1500, 420, '#1f416b', '#28507f', 22);
    klistremerke(q, lag(() => X.telt(1560, 830, 1.6, 1.2, 1)), 13);
    klistremerke(q, lag(() => mann('scott', 900, 1940, 2.75, 3, { skygge: 0, blunk: 0, glad: -1, trist: 1, sjokk: .9, bryn: 1.3, aapen: .75, vend: .9, blikk: [.95, -.25] })), 16);
    ord(q, [['FOR', '#fff', 330], ['SENT', '#ffd23c', 360]], 330, 260, { r: -.05, linje: .98 }); return c;
}
