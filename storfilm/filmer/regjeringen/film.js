// Regjeringen: hvem kan kaste den? Et dukkehus i utklippet papir. Hvert rom er et sted i historien, og kameraet flytter seg fra rom til rom. Til slutt ser vi hele huset.
import * as V from './verktoy.js'; import { fonter } from '/motor/miniatyr.js'; import * as X from './ting.js'; import * as A from './rom1.js'; import * as B from './rom2.js'; import * as D from './rom3.js'; import * as F from './rom4.js';
const { g, p, C, S, E, O, W, H, myk } = V, { PX, PY } = X; let KAM; const ROM = { stua: [0, 1, A.stua], luka: [1, 1, B.luka], fest: [2, 1, D.fest], valg: [1, 0, F.valg], slott: [2, 0, D.slott], gruve: [1, 2, F.gruve] };
export async function start() {
    await fonter(); await V.last(); A.start(); B.start(); F.start(); const h = (a, b, r, z = 1, dx = 0, dy = 0) => { const x = ROM[r][0] * PX + 960 + dx, y = (ROM[r][1] - 1) * PY + 540 + dy; return [[a, x, y, z], [b, x, y, z]]; };
    KAM = V.kam([...h(0, O(1, 'blir') - .1, 'stua', 1.86, -60, -175), ...h(O(1, 'blir') + 2.9, E(2) - .05, 'stua'), ...h(E(2) + 2.9, E(4) - .1, 'luka', 1.5, -320, -100), ...h(E(4) + 1.9, O(5, 'jo') + .1, 'luka'), ...h(O(5, 'jo') + 2.95, E(7) + 1.2, 'fest'), ...h(S(8) - .05, E(9) - .1, 'slott'), ...h(E(9) + 2.65, E(12) - .1, 'valg'), ...h(E(12) + 1.75, E(18) + 1.2, 'luka'), ...h(E(18) + 3.3, E(20) - .1, 'gruve'), ...h(E(20) + 3.3, E(22) + 1.5, 'valg'), ...h(E(22) + 3.35, E(27) - .1, 'luka'), ...h(E(27) + 2.65, O(28, 'hvem') - .2, 'stua'), ...h(O(28, 'hvem') + 5.9, V.SL, 'luka', .235, 0, -430)]);
}
export function tegn(t) {
    const [kx, ky, z] = KAM(t), sett = () => { g.setTransform(z, 0, 0, z, 960 - kx * z, 540 - ky * z); }; g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; sett();
    const hx = 960 / z, hy = 540 / z, inne = z > .999 && Object.values(ROM).some(([c, r]) => Math.abs(kx - c * PX - 960) < .6 && Math.abs(ky - (r - 1) * PY - 540) < .6) || z > 1.01 && t < 20; if (!inne) X.hus(t);
    for (const [c, r, fn] of Object.values(ROM)) { const x = c * PX, y = (r - 1) * PY; if (x + W < kx - hx || x > kx + hx || y + H < ky - hy || y > ky + hy) continue; g.save(); g.translate(x, y); g.beginPath(); g.rect(0, 0, W, H); g.clip(); fn(t); g.restore(); if (!inne) { p.s(V.boks(x, y, W, H, 4), C.tre3, 10, 0); p.s(V.boks(x - 9, y - 9, W + 18, H + 18, 8), V.C.hvit, 9, 5); } }
    // stanga går gjennom gulvet mellom Stortinget og spaken
    if (!inne && t > S(20) && t < S(24)) p.f(V.boks(PX + 1571, -PY + H, 18, PY - H, 0), C.gull2, 0);
    V.ferdig(); const s = Math.max(1 - myk(0, .4, t), myk(V.SL - .7, V.SL - .05, t)); if (s > 0) { g.fillStyle = `rgba(20,16,30,${s})`; g.fillRect(0, 0, W, H); } return V.LER;
}
