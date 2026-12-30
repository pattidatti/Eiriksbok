// Jenta fra filmen ser på en potetplante som er frisk på den ene siden og svart på den andre. Kroken: hva skjedde på én natt?
import * as V from './verktoy.js'; import * as X from './ting.js'; import { person } from './folk.js'; import { fonter, lerret, ord, skygge } from '/motor/miniatyr.js';
export async function start() { await fonter(); await V.last(); }
export function tegn() { const forslag = 1;
    const { g, i } = V; g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; X.himmel('mini', ['#35457c', '#56619a', '#a87f92', '#e3ad7c'], [260, 480, 680]); X.aas('mini', 860, 20, V.C.jord, V.C.jord2, 5);
    if (forslag === 1) {
        person('jente', 1500, 1900, 5.0, 1.2, { vend: -1, tynn: 1, bryn: 'redd', munn: 'trist', blikk: 1, blikkY: .5, skygge: 0 });
        const p = (syk, x0, x1) => { g.save(); g.beginPath(); g.rect(x0, 0, x1 - x0, 1080); g.clip(); X.plante(960, 1010, 4.1, syk, 0); g.restore(); }; p(0, 0, 960); p(1, 960, 1920);
        const [c, k] = lerret(); k.drawImage(V.LER, 0, 0); ord(k, [['ÉN', '#fff', 300], ['NATT', '#ffd23c', 390]], 440, 290, { r: -.03, linje: 1.0 }); return c;
    }
    X.potet(1270, 560, 8, 'hel', -.2, 1); g.save(); g.beginPath(); g.rect(1270, 0, 700, 1080); g.clip(); X.potet(1270, 560, 8.1, 'grot', -.2, 1); g.restore(); const [c, k] = lerret(); k.drawImage(V.LER, 0, 0); ord(k, [['HVORFOR', '#fff', 230], ['HER?', '#ffd23c', 380]], 420, 330, { r: -.03 }); return c;
}
