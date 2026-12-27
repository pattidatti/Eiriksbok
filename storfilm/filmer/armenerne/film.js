// Folkemordet på armenerne: bildene fra Musch. Skyggeteater. Filmen begynner og slutter i esken i Riksarkivet, og klassebildet går igjen.
// Hver scene er en funksjon av tida. KJEDE sier når den neste overtar, og hvordan.
import { a, e, O, A, a_, W, H, last, tid, myk, blend, dykk, plate, lerretsduk, hast } from './verktoy.js';
import * as X from './scener1.js'; import * as Y from './scener2.js'; let KJEDE = [];
export async function start() {
    await last(); X.start1(); Y.start2(); X.lagFoto(); for (const [n, P] of Object.entries(X.KP)) for (const h of hast(P)) console.warn('Kamera haster', n, JSON.stringify(h));
    const i_ = (r) => (t, u, fa, fb) => dykk(t, u, fa, typeof r === 'function' ? r() : r, fb);
    KJEDE = [[X.arkiv], [X.bord, a[1] - 1.0, a[1] + 0.2, 'blend'], [X.kart1, a[3] - 1.1, a[3] + 0.5, 'inn', i_(X.BODILFOTO)], [X.musch, a[4] - 0.7, a[4] + 0.5, 'blend'], [X.konst, a[7] - 1.3, a[7] + 0.1, 'plate'], [X.kart2, a[9] - 0.9, a[9] + 0.3, 'blend'], [Y.natt, a[11] - 1.4, a[11] + 0.1, 'blend'], [Y.ordre, a[13] - 1.1, a[13] + 0.2, 'plate'], [Y.landsby, a[14] - 0.6, a[14] + 0.6, 'blend'], [Y.orken, a[15] - 1.1, a[15] + 0.3, 'blend'], [Y.juli, a[17] - 1.6, a[17] + 0.1, 'blend'], [Y.hjem, a[19] - 1.4, a[19] + 0.1, 'blend'], [Y.lysene, a[20] - 0.8, a[20] + 0.5, 'blend'], [Y.staten, a[21] - 1.1, a[21] + 0.2, 'plate'], [Y.kilder, a[22] - 0.8, a[22] + 0.4, 'blend'], [Y.ordet, a[25] - 1.4, a[25] + 0.1, 'blend'], [Y.lamper, a[26] - 0.7, a[26] + 0.4, 'blend'], [Y.arkiv2, a[27] - 0.8, a[27] + 0.4, 'blend'], [Y.levende, a[28] + 2.6, a[28] + 6.2, 'inn', i_(Y.SLUTTFOTO)]];
}
export function tegn(t) {
    let n = 0; while (n + 1 < KJEDE.length && t >= KJEDE[n + 1][1]) n++; const [f, t0, t1, type, r] = KJEDE[n]; if (!type || t >= t1) f(t); else { const fa = KJEDE[n - 1][0]; if (type === 'blend') blend(t, t0, t1, fa, f); else if (type === 'plate') plate(t, t0, t1, fa, f); else r(t, myk(t0, t1, t), fa, f); }
    const s = Math.max(1 - myk(0, 1.4, t), myk(tid.slutt - 2.2, tid.slutt - 0.2, t)); A.setTransform(1, 0, 0, 1, 0, 0); A.globalAlpha = 1; if (s > 0) { A.fillStyle = `rgba(6,4,6,${s})`; A.fillRect(0, 0, W, H); } return lerretsduk(t, a_);
}
