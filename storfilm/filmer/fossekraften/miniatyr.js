// Birkeland med ildskiva og ansiktet fullt av undring. Variant 2: fossen med prislapp.
import { fonter, lerret, ord, klistremerke, straaler } from '/motor/miniatyr.js'; import * as V from './verktoy.js'; import * as X from './ting.js'; import { folk } from './folk.js';
const VARIANT = 1; const { a } = V; export async function start() { await fonter(); await V.last(); }
export function tegn() {
    const [c, g] = lerret(), lag = (fn) => { for (const q of [a.g, a.b]) { q.setTransform(1, 0, 0, 1, 0, 0); q.clearRect(0, 0, 1920, 1080); } fn(); const [k, q] = lerret(); q.drawImage(a.c, 0, 0); return k; };
    if (VARIANT === 2) { a.ny('#33748a'); X.foss(1400, -40, 1010, 420, 1, {}); g.drawImage(a.ferdig(0), 0, 0); klistremerke(g, lag(() => X.lapp(1400, 180, 2.3, 1, 0, 'TIL SALGS')), 14); ord(g, [['HVEM', '#fff', 330], ['EIER', '#fff', 330], ['FOSSEN?', '#ffd23c', 330]], 560, 230, { r: -0.04 }); return c; }
    straaler(g, 760, 760, '#0f4f43', '#146053', 22); { const q = g.createRadialGradient(700, 830, 100, 700, 830, 900); q.addColorStop(0, 'rgba(255,170,60,.75)'); q.addColorStop(1, 'rgba(255,170,60,0)'); g.fillStyle = q; g.fillRect(0, 0, 1920, 1080); }
    g.drawImage(lag(() => V.skiva(690, 850, 330, 1.3)), 0, 0);
    klistremerke(g, lag(() => folk('birk', 1500, 1850, 2.4, 2, { speil: 1, nikk: -0.04, armer: null, mine: { smil: -0.1, munn: 0.6, bryn: 1.6, blikk: 0.9, blikkY: 0.5, blunk: 0 } })), 15);
    ord(g, [['BARE ET', '#fff', 240], ['UHELL?', '#ffd23c', 400]], 590, 190, { r: -0.05, linje: 0.98 }); return c;
}
