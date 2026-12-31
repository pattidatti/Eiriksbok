// Statsministeren faller med sofaputene, og ordene er «2 var nok». Variant 1: de to med spaken.
import { fonter, lerret, ord, klistremerke, straaler } from '/motor/miniatyr.js'; import * as V from './verktoy.js'; import * as X from './ting.js'; import { dukke } from './folk.js';
const VARIANT = 2, { C } = V; export async function start() { await fonter(); }
const lag = (fn) => { const g = V.g; g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.clearRect(0, 0, 1920, 1080); fn(); const [k, q] = lerret(); q.drawImage(V.LER, 0, 0); return k; };
export function tegn() {
    const [c, q] = lerret();
    if (VARIANT === 1) { straaler(q, 600, 560, '#c9374a', '#d9485a', 20); klistremerke(q, lag(() => { X.spak(1290, 1180, .55, 700); dukke('s1', 1480, 1500, 1.7, 1, { snu: -.7, sint: 1, lukk: 0, h: [[-96, -262], [-4, -256]], skygge: 0 }); }), 16); ord(q, [['HVEM', '#fff', 330], ['DRAR?', '#ffd23c', 400]], 560, 330, { r: -.04 }); return c; }
    straaler(q, 1330, 600, '#6a489e', '#7a57b0', 20);
    klistremerke(q, lag(() => { X.pute(960, 930, 1.5, -.5, C.korall); X.pute(1740, 230, 1.25, .5, C.sennep); dukke('gerh', 1330, 1560, 2.05, 1, { skygge: 0, sjokk: 1, bryn: 1.6, trist: .6, lukk: 0, aapen: 1, glad: -.6, blikk: [0, .7], r: .13, h: [[-168, -470], [168, -470]] }); }), 16);
    ord(q, [['2 VAR', '#fff', 340], ['NOK', '#ffd23c', 440]], 520, 330, { r: -.04 }); return c;
}
