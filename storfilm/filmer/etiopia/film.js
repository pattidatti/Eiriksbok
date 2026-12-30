// Etiopia: derfor stjal Italia en kjempestein. Fjorten glassvinduer på rekke. Kameraet går fra vindu til vindu, og steinen er med fra første til siste.
import * as V from './verktoy.js'; import { kamera, rolig, hast } from '/motor/kamera.js'; import * as A from './scener1.js'; import * as B from './scener2.js';
const { S, E, O, X, kl, myk, mix, sin } = V; let KAM, L, G; export const prove = {};
// [tegner, første replikk, lys, sol x, sol y, grunnlys]
const ST = [[A.aksum37, 0, .74, 420, 260, .74], [A.roma, 2, .72, 1100, 260, .74], [A.riket, 4, .74, 960, 420, .72], [A.ezana, 6, .74, 800, 330, .72], [A.kysten, 10, .74, 1400, 250, .74], [A.lalibela, 11, .76, 800, 300, .72], [B.afrika, 13, .74, 960, 420, .72], [B.menelik, 14, .78, 960, 380, .74], [B.adwa, 18, .76, 1050, 300, .74], [B.nyhet, 21, .80, 1000, 460, .74], [B.aar35, 22, .78, 1100, 330, .74], [B.genf, 23, .84, 700, 400, .72], [B.roma2, 24, .74, 1000, 320, .74], [B.hjem, 25, .74, 1050, 340, .74]];
export async function start() {
    await V.last(); const P = [], h = (k, x = 0, y = 0, z = 1) => [X(k) + x, y, z]; ST.forEach(([, r], k) => { const a = k ? S[r] + .9 : 0, n = ST[k + 1], b = n ? S[n[1]] - 1.9 : V.SL; P.push([a, ...h(k)]);
        if (k === 0) P.push([.1, ...h(k)]); if (k === 2) { P.push([O(4, 'mektig') - 1.6, ...h(k)], [O(4, 'rødehavet') - .2, ...h(k, 40, -10, 1.95)], [S[5] - .1, ...h(k, 40, -10, 1.95)], [S[5] + 2.8, ...h(k)]); } P.push([b, ...h(k)]); });
    const Q = rolig(P); KAM = kamera(Q); for (const x of hast(Q)) console.warn('Kamera haster', JSON.stringify(x)); L = document.createElement('canvas'); L.width = 1920; L.height = 1080; G = L.getContext('2d'); }
export function tegn(t) {
    const v = V.v, [x, y, z] = KAM(t); v.kam(x, y, z, '#7a1f38'); v.fin(.5); ST.forEach(([fn], k) => V.vindu(k, () => fn(t))); const p = kl(x / V.PITCH, 0, ST.length - 1), i = Math.floor(p), j = Math.min(ST.length - 1, i + 1), u = myk(.2, .8, p - i), q = (n) => mix(ST[i][n], ST[j][n], u);
    const B0 = V.glod(t, v.male({ T: t, KAM: [x, y], LYS: q(2) * myk(-1, .5, t), SOLX: q(3) + 330 * sin(t * .45), SOLY: q(4) + 60 * sin(t * .31), SOLR: 880, MORK: q(5) }), .36), ned = myk(V.SL - 1.7, V.SL - .15, t); if (ned <= 0) return B0; G.globalAlpha = 1; G.drawImage(B0, 0, 0); G.fillStyle = `rgba(6,4,12,${ned})`; G.fillRect(0, 0, 1920, 1080); return L; }
