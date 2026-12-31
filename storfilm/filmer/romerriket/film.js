// Romerrikets fall: falt det egentlig? Hele filmen er lagt i mosaikk. Mellom stedene snur steinene seg i en bølge, og på baksiden ligger det neste bildet.
import * as V from './verktoy.js'; import { fonter } from '/motor/miniatyr.js'; import * as A from './scener1.js'; import * as B from './scener2.js'; import * as D from './scener3.js'; import * as F from './scener4.js';
const { O, S, E, W, H, myk, lerret } = V; const [L2, g2] = lerret(), [L3, g3] = lerret(); let P;
// [tegning, når den tar over, hvor lenge bølgen varer, retning]
export async function start() {
    await fonter(); await V.last(); B.start(); F.start?.();
    P = [[A.tron, 0], [A.gate, O(1, 'men') - .15, 1.2, [1, .3]], [A.strid, S(2) - .55, 1.1, [-1, .2]], [B.kart, S(3) - 1.2, 1.4, [1, .5]], [B.sal, S(8) - .9, 1.3, [.3, 1]], [D.grav, S(12) - 1.2, 1.3, [1, -.4]], [D.leire, S(13) - .55, 1.1, [.2, 1]], [D.hjem, S(15) - .8, 1.1, [1, .2]], [D.snu, S(16) - 1, 1.2, [-1, .4]], [D.konge, S(17) - .45, 1.0, [1, .3]], [D.kirkeby, S(19) - .9, 1.2, [0, -1]], [F.maal, S(20) - .9, 1.1, [1, .3]], [F.is, S(21) - .5, 1.1, [.6, 1]], [F.by, S(22) - .7, 1.2, [-1, .2]], [F.ost, S(25) - 1, 1.3, [1, .1]], [F.strek, S(27) - .5, 1.1, [1, .2]], [F.slutt, S(28) - .6, 1.1, [.4, 1]]];
}
const mal = (fn, t, q) => { const f = V.paa_(q); q.setTransform(1, 0, 0, 1, 0, 0); q.globalAlpha = 1; q.globalCompositeOperation = 'source-over'; fn(t); q.setTransform(1, 0, 0, 1, 0, 0); V.paa_(f); };
export const skifter = () => P.map((p) => p[1]);
export function tegn(t) {
    const g = V.G0; let i = P.length - 1; while (i && t < P[i][1]) i--; const [fn, a, d = 1, r] = P[i]; g.setTransform(1, 0, 0, 1, 0, 0);
    if (i && t < a + d) { mal(P[i - 1][0], t, g2); mal(fn, t, g3); V.vend(g, L2, L3, (t - a) / d, { retning: r, fro: i + 3 }); } else mal(fn, t, g);
    V.ferdig(); const s = Math.max(1 - myk(0, .4, t), myk(V.SL - .7, V.SL - .05, t)); if (s > 0) { g.fillStyle = `rgba(20,14,16,${s})`; g.fillRect(0, 0, W, H); } return V.LER;
}
