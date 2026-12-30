// En mor som holder rundt sønnen, og hullet etter det andre barnet: «Hvem tok barna?». Variant 2: den grå rekka og én som skiller seg ut.
import { fonter, lerret, ord, klistremerke, skygge } from '/motor/miniatyr.js'; import * as V from './verktoy.js'; import { person } from './folk.js'; import * as D from './scener3.js';
const VARIANT = 1, { g } = V; export async function start() { await fonter(); await V.last(); D.start(); }
const lag = (fn) => { g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.clearRect(0, 0, 1920, 1080); fn(); const [k, q] = lerret(); q.drawImage(V.LER, 0, 0); return k; };
export function tegn() {
    const [c, q] = lerret(); const vegg = (f) => lag(() => { V.ground(f); V.monster('tapet', -200, -200, 2320, 1500); });
    if (VARIANT === 2) { q.drawImage(vegg('#dfe3e4'), 0, 0); for (const x of [150, 1770]) q.drawImage(lag(() => person('nab1', x, 1500, 1.7, 3, { skygge: 0, gra: 1, glad: 0, lukk: 0 })), 0, 0); klistremerke(q, lag(() => person('mor', 960, 1560, 1.95, 3, { skygge: 0, lukk: 0, trist: .7, blikk: [0, 0] })), 14); ord(q, [['BLI SOM OSS', '#ffd23c', 250]], 960, 930, { r: -.02 }); return c; }
    q.drawImage(vegg('#5f8c8a'), 0, 0); skygge(q, 'hoyre', '16,34,40', .8, .62);
    q.drawImage(lag(() => V.I(930, 1190, 1.95, 0, () => D.barnhull('jente'))), 0, 0);
    klistremerke(q, lag(() => { person('mor', 470, 1880, 2.3, 3, { skygge: 0, lukk: 0, trist: 1, snu: .9, blikk: [1, .25], glad: -.7, over: 1, hender: [[-68, -243], [160, -340]] }); }), 14);
    ord(q, [['HVEM TOK', '#fff', 195], ['BARNA?', '#ffcf4a', 262]], 1500, 330, { r: -.03, linje: .98 }); return c;
}
