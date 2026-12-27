// Nora stengt inne bak vinduet, og viruset som ler. Løftet er spørsmålet i filmen: hvorfor ble alt stengt?
import { fonter, lerret, ord, klistremerke, straaler } from '/motor/miniatyr.js'; import * as V from './verktoy.js'; import { folk, ARM } from './folk.js';
const VARIANT = 1; const { a } = V; export async function start() { await fonter(); }
export function tegn() {
    const [c, g] = lerret(), lag = (fn) => { for (const q of [a.g, a.b]) { q.setTransform(1, 0, 0, 1, 0, 0); q.clearRect(0, 0, 1920, 1080); } fn(); const [k, q] = lerret(); q.drawImage(a.c, 0, 0); return k; };
    if (VARIANT === 2) { straaler(g, 1300, 540, '#2f8f96', '#27808a'); klistremerke(g, lag(() => V.kvittering(1330, -30, 760, 1000, { topp: 'REGNING', tom: 1 })), 14); klistremerke(g, lag(() => folk('nora', 470, 1560, 1.95, 3, { armer: null, nikk: 0.05, mine: { smil: -0.75, blikk: 0.9, bryn: 1.1, blunk: 0 } })), 15); ord(g, [['HVEM', '#fff', 330], ['BETALER?', '#ff6a55', 330]], 1300, 420, { r: -0.05 }); return c; }
    a.ny('#1f2a63'); for (let r = 0; r < 4; r++) for (let i = 0; i < 6; i++) { const x = 60 + i * 330, y = 40 + r * 270, paa = (i * 3 + r * 5) % 4; a.f(V.boks(x, y, 250, 180, 8), paa ? '#33407f' : '#7fc4e4', paa ? {} : { ly: [x + 125, y + 80, 180, 0.6] }); a.s(V.boks(x, y, 250, 180, 8), '#46549a', 10); } g.drawImage(a.ferdig(0), 0, 0);
    klistremerke(g, lag(() => folk('nora', 420, 1600, 2.05, 3, { armer: null, nikk: 0.05, mine: { smil: -0.75, blikk: 0.7, blikkY: 0.1, bryn: 1.1, blunk: 0 } })), 15);
    klistremerke(g, lag(() => V.virus(1660, 235, 150, 1, { humor: 1, blikk: [-0.9, 0.5] })), 12); ord(g, [['ALT', '#fff', 330], ['STENGT', '#ffd23c', 430]], 1230, 330, { r: -0.05, linje: 0.95 }); return c;
}
