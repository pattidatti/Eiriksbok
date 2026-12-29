// Krigsbarna: straffet for å ha tysk far. Skyggeteater der bare krigsbarna er lyse, og der folk ser skyggen av en soldat bak dem.
import { a, e, O, A, a_, W, H, last, tid, myk, blend, dykk, iris, plate, lerretsduk, hast } from './verktoy.js'; import * as X from './scener1.js'; import * as Y from './scener2.js'; let K = [];
export async function start() {
    await last(); X.start1(); Y.start2(); for (const [n, P] of Object.entries(X.KP)) for (const h of hast(P)) console.warn('Kamera haster', n, JSON.stringify(h)); const b = (f, t, d = 0.9) => [f, t - d, t, 'blend'], i = (f, t, x, y, d = 1.2) => [f, t - d, t, 'iris', x, y], p = (f, t, d = 1.1, r = 1) => [f, t - d, t, 'plate', r];
    K = [[X.ute], [X.rom, a[1] - 1.0, a[1] + 0.3, 'dykk', X.VINDU], i(X.kart, a[3] + 0.5, 640, 720), b(X.nord, a[5] + 0.3), i(X.barna, a[6] + 0.1, 960, 640, 1.0), p(X.vekt, a[7] + 0.1), b(X.hjem, a[8] + 0.2), b(X.gate, a[9] + 0.1, 1.1), b(X.haar, a[10] + 0.9, 0.9), p(X.redd, a[11] + 0.1, 1.2, -1), i(X.utvalg, a[13] + 0.1, 960, 300), b(X.rykter, a[16] + 0.2, 1),
        i(Y.klasse, a[17] + 0.1, 960, 900, 1.3), b(Y.hjemmet, O(18, 'noen') + 0.1, 1), p(Y.hemmelig, a[19] + 0.1), b(Y.livene, a[20] + 0.3, 1), i(Y.reise, a[21] + 0.1, 320, 700, 1.4), i(Y.scenen, a[22] + 0.1, 1010, 800, 1.1), b(Y.motet, a[23] + 0.1, 1), i(Y.krets, a[24] + 0.1, 960, 740, 1.4), b(Y.tale, a[25] + 0.1, 1), p(Y.retten, a[26] + 0.1), b(Y.mordre, a[27] + 0.3, 1), i(Y.aar, a[28] + 0.1, 330, 850, 1.3), i(Y.idag, a[29] + 0.1, 1560, 800, 1.3)];
}
export function tegn(t) {
    let n = 0; while (n + 1 < K.length && t >= K[n + 1][1]) n++; const [f, t0, t1, type, r, y] = K[n], f0 = K[n - 1]?.[0]; if (!type || t >= t1) f(t); else if (type === 'blend') blend(t, t0, t1, f0, f); else if (type === 'iris') iris(t, t0, t1, f0, f, r, y); else if (type === 'plate') plate(t, t0, t1, f0, f, r); else dykk(t, myk(t0, t1, t), f0, r, f);
    const s = Math.max(1 - myk(0, 1.0, t), myk(tid.slutt - 1.6, tid.slutt - 0.1, t)); A.setTransform(1, 0, 0, 1, 0, 0); A.globalAlpha = 1; if (s > 0) { A.fillStyle = `rgba(6,4,6,${s})`; A.fillRect(0, 0, W, H); } return lerretsduk(t, a_);
}
