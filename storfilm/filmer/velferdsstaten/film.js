// Velferdsstaten: én lang plakatvegg fra låven i 1935 til i dag. Tråden av gull fører kameraet, og nettet blir tettere for hvert sted.
import * as V from './verktoy.js'; import { fonter } from '/motor/miniatyr.js'; import * as X from './ting.js'; import * as A from './scener1.js'; import * as B from './scener2.js'; import * as N from './scener3.js'; import * as D from './scener4.js';
const { a, C, S, E, O, lag, ved, synlig, myk, bland, STED, klem, rund } = V; let KAM, FJ, AAS, AAS2, SKOG;
const ST = [['gard', A.gard], ['kasse', A.kasse], ['hull', A.hull], ['krig', B.krig], ['bygg', B.bygg], ['nett', N.nettet], ['igjen', D.igjen], ['dag', D.dag]], FORST = [0, 4, 6, 8, 11, 13, 20, 23];
export async function start() { await fonter(); await V.last(); FJ = X.fjell(5, 640, 330, -1600, 9000); AAS = X.aas(730, '', 60, 11, -1600, 14000); AAS2 = X.aas(A.G - 70, '', 34, 4, -1600, 21000);
    const P = []; ST.forEach(([s], i) => { const x = STED[s]; P.push([i ? S(FORST[i]) + .9 : 0, x, 540, 1], [i < 7 ? S(FORST[i + 1]) - 1.95 : V.SL, x, 540, 1]); }); KAM = V.kam(P); }
/** Fargene i himmelen og landet, sted for sted: [himmel, stråle, sol, fjell, ås, bakke, bakkeskygge] */
const FARGE = [['#f2c063', '#f7d78f', '#fbe9bd', '#c98a58', '#8f8a4a', '#6f8a45', '#4d6a38'], ['#d9a05c', '#e2b173', '#f3d9a4', '#8a6a5a', '#7d6a48', '#6a6340', '#4a4630'], ['#e8a24e', '#f0b566', '#fbe3a4', '#a8705a', '#8a7a48', '#66763f', '#465530'], ['#8fa9bd', '#9db5c7', '#d5e0e6', '#6d88a0', '#b9cad6', '#e4ecf0', '#b4c5d2'], ['#f0b45e', '#f6c67c', '#fbe9bd', '#6f97a0', '#5f9a7a', '#7ba858', '#557d40'], ['#2b6d86', '#347b94', '#fbe3a4', '#1d5570', '#1f6a6a', '#2f7a58', '#1f5a44'], ['#8fd0c8', '#a3dad0', '#fff3cf', '#5fa5a8', '#5d9a6b', '#7cb35e', '#558a48'], ['#f6c56a', '#fbd58a', '#fff3cf', '#5f9fae', '#4d9088', '#5fa565', '#3f7d50']].map((r) => r.map((h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16))));
const farge = (i, x, q, w = 0) => { const p = klem((x - 960) / 2100, 0, 7), u = Math.floor(p), v = Math.min(7, u + 1), f = p - u; let c = FARGE[u][i].map((z, k) => bland(z, FARGE[v][i][k], f)); if (q) c = c.map((z, k) => bland(z, FARGE[6][i][k], w)); return `rgb(${c.map(Math.round)})`; };
export function tegn(t) {
    const K = KAM(t), x = K[0]; V.settKam(K); const w = t < S(4) ? myk(O(2, 'dag') - .3, O(2, 'dag') + .3, t) * (1 - myk(O(3, 'fattig') - .3, O(3, 'fattig') + .4, t)) : 0, f = (i) => farge(i, x, w > 0, w);
    a.ny(f(0)); const sx = 1300 - (x - 960) * .02, sy = 400; V.straaler(a, sx, sy, 22, f(1), f(0), t * .025); for (const [r, k] of [[250, .5], [190, 1]]) { a.g.globalAlpha = k; a.f(rund(sx, sy, r), f(2)); a.g.globalAlpha = 1; }
    lag(.12, () => { for (let i = 0; i < 10; i++) X.sky(-300 + i * 620 + ((t * 9) % 620), 170 + (i * 97) % 170, .7 + (i % 3) * .22, f(2)); });
    lag(.35, () => { a.f(FJ.d, f(3), { sk: [0, 760, 0, 400, .35] }); a.f(FJ.sno, '#f4f1e6'); });
    if (t > S(3) - 1 && t < S(4)) lag(1, () => A.oljebak(t));
    lag(.65, () => a.f(AAS, f(4), { sk: [0, 1000, 0, 690, .5] }));
    if (t > S(22) - 1 && t < S(23) + 1) lag(1, () => ved('igjen', 1, () => D.hav(t)));
    lag(1, () => { a.f(AAS2, f(5), { mork: f(6), d: [0, 12], sk: [0, 1160, 0, 880, .45] }); for (const [i, [s, fn]] of ST.entries()) if (synlig(s, 900) && t > S(FORST[i]) - 3 && (i === 7 || t < S(FORST[i + 1]) + 1)) ved(s, 1, () => fn(t)); });
    return a.ferdig(t);
}
