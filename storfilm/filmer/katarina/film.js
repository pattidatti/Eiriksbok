// Katarina den store: keiserinnen bak kulissene. Et papirteater fra 1700-tallet der kulissene skiftes for åpen scene.
// Slottet er en malt plate. Midt i filmen, og til slutt, snus det, og da ser vi hvem som holder det oppe.
import * as V from './verktoy.js'; import { fonter } from '/motor/miniatyr.js'; import * as X from './sett.js'; import * as S1 from './scener1.js'; import * as S2 from './scener2.js'; import * as S3 from './scener3.js';
const { g, p, C, S, E, O, LAG, lag, W, H, myk, klem } = V; let SC, KAM;
export async function start() {
    await fonter(); await V.last(); X.start();
    // [fra, til, scene]. En scene kan ligge litt over neste, så kulissene får gå ut.
    SC = [[0, S(2) + .2, S1.kupp], [S(2) - 1, S(5) + .4, S1.stettin], [S(5) - .8, S(7) + .1, S1.venner], [S(7) - 1, S(9) + .2, S1.brev], ...S2.scener(), ...S3.scener()];
    KAM = V.kam([[0, 960, 540, 1], [O(0, 'en') - .3, 960, 540, 1], [O(0, 'makten') - .8, 960, 548, 1.16], ...S2.kamera(), ...S3.kamera()]);
}
export function tegn(t) {
    for (const k in LAG) LAG[k].length = 0; for (const [a, b, fn] of SC) if (t >= a && t <= b) fn(t);
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.fillStyle = '#a8dbe0'; g.fillRect(0, 0, W, H); V.settKam(KAM(t)); const alle = (L) => { for (const f of L) f(); };
    lag(.75, () => alle(LAG.B)); lag(1, () => X.gulv()); lag(.88, () => alle(LAG.M)); lag(1, () => alle(LAG.A)); lag(1.08, () => alle(LAG.F)); lag(1, () => alle(LAG.T));
    const slutt = myk(V.SL - 2.6, V.SL - .9, t); lag(1.12, () => { X.teppe(t, Math.min(myk(.25, 2.1, t), 1 - slutt)); X.ramme(t); }); V.ferdig();
    const s = Math.max(1 - myk(0, .5, t), myk(V.SL - .8, V.SL - .05, t)); if (s > 0) { g.fillStyle = `rgba(14,8,22,${s})`; g.fillRect(0, 0, W, H); } return V.LER;
}
