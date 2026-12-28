// Katarina har nettopp tatt kronen fra mannen sin. Variant 2: bonden som holder slottet oppe.
import { fonter, lerret, ord, klistremerke, straaler } from '/motor/miniatyr.js'; import * as V from './verktoy.js'; import * as X from './sett.js'; import { dukke } from './folk.js';
const VARIANT = 1, { g, p, C } = V; export async function start() { await fonter(); await V.last(); X.start(); }
const lag = (fn) => { g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, 1920, 1080); fn(); const [k, q] = lerret(); q.drawImage(V.LER, 0, 0); return k; };
export function tegn() {
    const [c, q] = lerret();
    if (VARIANT === 2) { straaler(q, 1300, 700, '#c98d78', '#d39c86', 18); q.drawImage(lag(() => V.I(1330, 760, 1.5, -.06, () => X.K.front())), 0, 0); klistremerke(q, lag(() => dukke('b1', 1330, 1900, 2, 3.1, { skygge: 0, blunk: 0, hender: [[-120, -560], [120, -560]], trist: 1, glad: -1, blikk: [-.3, -.6] })), 14); ord(q, [['HVEM', '#fff', 300], ['HOLDER', '#ffd23c', 300], ['DET OPPE?', '#fff', 220]], 480, 260, { r: -.04 }); return c; }
    straaler(q, 640, 640, '#1c5f63', '#23757a', 20);
    klistremerke(q, lag(() => dukke('peter', 1340, 1650, 1.7, 3, { skygge: 0, blunk: 0, speil: 0, vend: -.8, blikk: [-.9, -.5], glad: -1, aapen: 1, bryn: 1.8, sjokk: 1, hender: [[-130, -560], [130, -560]], over: 1 })), 13);
    klistremerke(q, lag(() => dukke('kat', 560, 1930, 2.55, 3, { skygge: 0, blunk: 0, krone: 1, vend: .5, blikk: [.95, 0], glad: 1.7, bryn: 1.1, hender: [[-150, -300], [150, -300]] })), 16);
    ord(q, [['HUN TOK', '#fff', 240], ['KRONEN', '#ffd23c', 340]], 1310, 180, { r: -.035, linje: .98 }); return c;
}
