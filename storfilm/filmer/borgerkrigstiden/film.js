// Borgerkrigstiden: sjakkbrikker i hvalrosstann på ett langt bord. Kameraet glir forbi utskårne søyler fra sted til sted.
import * as V from './verktoy.js'; import * as X from './ting.js'; import * as A from './scener1.js'; import * as C from './scener2.js'; import { tegnKo } from './felles.js'; import { fonter } from '/motor/miniatyr.js';
const { g, W, H, S, E, O, myk, klem } = V, D = 2700, XX = (i) => 960 + D * i; let ST, KAM, FLOR;
export async function start() {
    await fonter(); await V.last(); A.start1();
    ST = [['kirke', A.kirke, A.kirkeForan, 1], ['hall', A.hall, A.hallForan, 1], ['ute', A.ute, A.uteForan, 1], ['rod', C.kroning, C.kroningForan, 1], ['kyst', C.kyst, C.kystForan, 0], ['hall2', C.slutt, C.sluttForan, 1]];
    const p = (i, a) => [[a, XX(i - 1), 540, 1], [a + 3.6, XX(i), 540, 1]], ga = A.GA;
    KAM = V.kam([[0, XX(0), 540, 1], [ga - 1.2, XX(0), 540, 1], [ga + 1.0, XX(0) - 420, 770, 1.6], [ga + 5.2, XX(0) + 420, 770, 1.6], [ga + 7.8, XX(0), 540, 1], ...p(1, E(3) + .1), [S(8) - .3, XX(1), 540, 1], [S(8) + 1.7, XX(1), 540, .9], [E(8) + .2, XX(1), 540, .9], [E(8) + 3.8, XX(2), 540, 1], ...p(3, S(14) - 3.4), ...p(4, S(19) - 3.1), ...p(5, S(23) - 3.3), [O(28, 'jern') - .3, XX(5), 540, 1], [E(28) + .6, XX(5) - 10, 556, 1.09]]);
    const c = document.createElement('canvas'); c.width = W; c.height = H; const q = c.getContext('2d', { willReadFrequently: true }), v = q.createRadialGradient(960, 470, 420, 960, 540, 1220); v.addColorStop(0, '#fffaf0'); v.addColorStop(.55, '#fbeedd'); v.addColorStop(1, '#8a6a72'); q.fillStyle = v; q.fillRect(0, 0, W, H); FLOR = c;
}
export function tegn(t) {
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.fillStyle = '#2a1712'; g.fillRect(0, 0, W, H); const K = KAM(t); V.settKam(K); const z = K[2], sx = (x) => 960 + (x - K[0]) * z, syn = ST.map((_, i) => i).filter((i) => sx(XX(i) - 1350) < W && sx(XX(i) + 1350) > 0);
    for (const i of syn) { // veggen, klippet mellom søylene
        g.save(); g.beginPath(); const a = i ? sx(XX(i) - 1350) : -10, b = i < 5 ? sx(XX(i) + 1350) : W + 10; g.rect(a, 0, b - a, H); g.clip(); V.lag(.55, () => { g.save(); g.translate(960 + (XX(i) - 960) * .55, 815); V.legg(g, X.VEGG[ST[i][0]]()); g.restore(); }); if (ST[i][0] === 'ute') { const m = A.uteMork(t); if (m > .01) { g.fillStyle = `rgba(38,16,40,${m * .62})`; g.fillRect(0, 0, W, H); } } g.restore();
    }
    V.lag(1, () => { const B = X.bord(); for (let k = Math.floor((K[0] - 960 / z) / 1920) ; k * 1920 < K[0] + 960 / z; k++) { g.save(); g.translate(k * 1920 + (k & 1 ? 1920 : 0), 800); g.scale(k & 1 ? -1.0005 : 1.0005, 1); V.legg(g, B); g.restore(); } const q = g.createLinearGradient(0, 760, 0, 850); q.addColorStop(0, 'rgba(20,6,4,.6)'); q.addColorStop(1, 'rgba(20,6,4,0)'); g.fillStyle = q; g.fillRect(K[0] - 1200, 764, 2400, 90); });
    const i0 = ST.reduce((b, _, i) => (Math.abs(XX(i) - K[0]) < Math.abs(XX(b) - K[0]) ? i : b), 0);
    for (const i of syn) V.lag(1, () => { g.translate(XX(i), 0); if (ST[i][3]) { g.save(); g.translate(0, 830); V.leggSkygge(g, X.brett(), 0, 16, .5); V.legg(g, X.brett()); g.restore(); } if (Math.abs(XX(i) - K[0]) < 2300) { ST[i][1](t); tegnKo(); } });
    for (const i of syn) V.lag(1, () => { g.translate(XX(i), 0); ST[i][2](t); });
    for (let i = 0; i < 5; i++) { const x = XX(i) + 1350; if (Math.abs(sx(x) - 960) < 1250) V.lag(1, () => { V.I(x, 930, 1, 0, () => { V.leggSkygge(g, X.soyle(), 40, 10, .5); V.legg(g, X.soyle()); }); }); }
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'multiply'; g.drawImage(FLOR, 0, 0); g.globalCompositeOperation = 'source-over';
    const s = Math.max(1 - myk(0, .5, t), myk(V.SL - .9, V.SL - .05, t)); if (s > 0) { g.fillStyle = `rgba(14,6,8,${s})`; g.fillRect(0, 0, W, H); } return V.LER;
}
