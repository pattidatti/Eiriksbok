// Kappløpet mot Sydpolen. Én lang vei sørover i utklippet papir: polen, jordkloden, kaia, havet, Arktis, huset på isen, depotene, turen, Scott, polen igjen, stormen og i dag.
import * as V from './verktoy.js'; import { fonter } from '/motor/miniatyr.js'; import * as X from './ting.js'; import * as S1 from './scener1.js'; import * as S2 from './scener2.js'; import * as S3 from './scener3.js';
const { g, p, S, E, O, W, H, myk, STED: D } = V; let KA, KB;
const ST = [['norge', S1.norge], ['hav', S1.hav], ['arktis', S2.arktis], ['hus', S2.hus], ['depot', S2.depot], ['tur', S2.tur], ['scott', S3.scott], ['pol', S1.pol], ['leir', S3.leir], ['slutt', S3.slutt]];
export async function start() { await fonter(); await V.last(); X.start(); const h = (a, b, c, z = 1, y = 540) => [[a, D[c], y, z], [b, D[c], y, z]];
    KB = V.kam([...h(0, E(5) + .1, 'norge'), ...h(S(6) + 1.35, E(7) - .1, 'hav'), ...h(S(8) + .3, E(10) - .1, 'arktis'), ...h(S(11) + .15, E(11) - .3, 'hus'), ...h(S(12) + .9, E(13) + .2, 'depot'), ...h(S(14) + 1, E(15) + .1, 'tur'), ...h(S(16) + 1.35, E(17) - .1, 'scott'), ...h(S(18) - .1, E(20) - .5, 'pol'), ...h(S(21) + .3, E(22) + 2.3, 'leir'), ...h(S(23) + .8, V.SL, 'slutt')]);
}
function verden(t, K) {
    const k = K[0]; V.settKam(K); X.himmel(k); const nat = V.klem(1 - Math.abs(k - D.arktis) / 1700); if (nat > .01) S2.nordlys(t, nat);
    V.lag(.12, () => { const c = 960 + (k - 960) * .12, sx = k > 14500 && k < 19400 ? 300 + ((t * 26 + 500) % 1500) : 1500; if (k < 19300 && nat < .5) X.sol(c - 960 + sx, k < 2100 ? 210 : 300, 54); if (k > 21600) X.sol(c + 60, 330 + 140 * (1 - myk(S(23) - 1, S(24), t)), 66, '#ffb98a'); if (k < 19300 && nat < .7) for (const [x, y, s] of [[250, 190, .9], [860, 120, .7], [1500, 260, .8]]) V.al(1 - nat * 1.5, () => X.sky(c - 960 + ((x + t * 9) % 2300) - 150, y, s, '#fff')); });
    if (k < 3400) V.lag(.95, () => { X.K.fjelln(860, 800, .8); X.K.by(620, 806); });
    const gul = V.klem(1 - Math.abs(k - D.scott) / 1500), flat = myk(13900, 15300, k) * (1 - myk(21300, 22500, k)), mork = myk(18900, 20000, k) * (1 - myk(21100, 22300, k)), f = (a, b, c, l, q) => V.blandf(V.blandf(V.blandf(a, b, mork), c, gul * .8), l, nat * q);
    if (flat < .99) V.lag(.35, () => { const c = 960 + (k - 960) * .35; for (let i = 0; i < 5; i++) { const x = 4000 + i * 2350; if (Math.abs(x - c) < 2300) { X.K.fjell(x, 730 + 560 * flat, .8); V.al(nat * 1.6, () => X.K.fjellv(x, 730, .8)); } } });
    V.lag(.6, () => X.snoland(0, k, f('#c3deee', '#7f98be', '#eadcb4', '#9c9fce', .9), 9, .6));
    if (Math.abs(k - D.hus) < 2050) V.lag(1, () => V.her('hus', () => { g.save(); g.beginPath(); g.rect(-560, -200, 3100, 1500); g.clip(); S2.husBak(t); g.restore(); }));
    V.lag(1, () => { V.her('hav', () => S1.hav(t)); X.snoland(1, k, f('#dcebf5', '#9fb4d3', '#f6ecd2', '#c9c3e2', .8)); X.snoland(2, k, f('#eff6fb', '#b9cae1', '#fbf5e6', '#e2dcf0', .7));
        for (const [c, fn] of ST) if (c !== 'hav') V.her(c, () => fn(t)); X.snoland(3, k, f('#fbfdff', '#c9d8ea', '#fffaf0', '#f0ebf8', .6), 8); });
    V.tone('120,150,215', S2.kaldt(t)); V.tone('96,104,170', S2.skumring(t));
}
export function tegn(t) {
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; const [a, b] = S1.KLODE(), pol = [D.pol, 540, 1];
    if (t < a) verden(t, pol); else if (t < b) S1.globus(t, (nr) => { verden(t, nr ? KB(t) : pol); }); else verden(t, KB(t));
    V.ferdig(); const s = Math.max(1 - myk(0, .5, t), myk(V.SL - .8, V.SL - .05, t)); if (s > 0) { g.fillStyle = `rgba(14,18,34,${s})`; g.fillRect(0, 0, W, H); } return V.LER;
}
