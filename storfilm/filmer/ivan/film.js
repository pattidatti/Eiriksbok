// Ivan den grusomme: tsaren ingen kunne stoppe. Skyggeteater med farget silke. Fire vinduer i tronsalen viser hvem som kan si nei. De slukner, ett etter ett.
import { a, e, O, A, a_, W, H, last, tid, myk, blend, dykk, plate, lerretsduk, hast } from './verktoy.js'; import * as X from './scener1.js'; import * as Y from './scener2.js'; let K = [];
export async function start() {
    await last(); X.start1(); Y.start2(); for (const [n, P] of Object.entries(X.KP)) for (const h of hast(P)) console.warn('Kamera haster', n, JSON.stringify(h)); const v1 = X.vin(1, e[9] - 0.5, []), v2 = X.vin(2, e[18] - 0.5, [1]), v3 = X.vin(3, a[23] - 2.6, [1, 2]), b = (f, t, d = 0.9) => [f, t - d, t, 'blend'];
    K = [[X.ute], [X.sal1, O(0, 'tronen') - 1.3, O(0, 'tronen') + 0.4, 'inn', X.UTEVINDU], b(X.kroning, a[5] + 0.1, 1.2), b(X.sal2, a[7] + 0.2), b(X.haer, a[8] + 0.2), b(v1, e[9] - 0.7, 0.8), b(X.volga, a[10] + 0.1), b(X.kart, O(10, 'fire') + 1.2, 1.1), b(Y.anast, a[12] + 0.3, 1.2), b(Y.flukt, a[13] + 0.2), b(Y.oyne, O(13, 'ser') - 0.2, 0.8), b(Y.sledetur, a[14] + 0.1), b(Y.torg, a[15] + 0.2), b(Y.del, a[16] + 0.1), b(Y.gods, a[18] + 0.2, 1.1), b(v2, e[18] - 0.7, 0.8), b(Y.ritt, a[19] + 0.2, 1.2), b(Y.novgorod, a[21] + 0.2, 1.1), b(v3, a[23] - 2.9, 1.2), b(Y.land, a[23] + 0.2, 1), b(Y.sonn, a[24] + 0.1, 1.1), b(Y.arv, a[26] + 0.1, 1.2), b(Y.uro, O(26, 'senere') + 0.5, 1), b(Y.navn, a[27] + 0.2, 1), b(Y.slutt, a[28] + 0.1, 1.1)];
}
export function tegn(t) {
    let n = 0; while (n + 1 < K.length && t >= K[n + 1][1]) n++; const [f, t0, t1, type, r] = K[n]; if (!type || t >= t1) f(t); else if (type === 'blend') blend(t, t0, t1, K[n - 1][0], f); else dykk(t, myk(t0, t1, t), K[n - 1][0], r, f);
    const s = Math.max(1 - myk(0, 1.2, t), myk(tid.slutt - 1.6, tid.slutt - 0.1, t)); A.setTransform(1, 0, 0, 1, 0, 0); A.globalAlpha = 1; if (s > 0) { A.fillStyle = `rgba(6,4,6,${s})`; A.fillRect(0, 0, W, H); } return lerretsduk(t, a_);
}
