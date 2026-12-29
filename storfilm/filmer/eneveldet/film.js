// Eneveldet: dagene som ga kongen all makt. Én lang verden i utklippet papir: byporten, slottet, salen, plassen, havet, bygda og Eidsvoll.
// Tråden er NEI-plakatene. De faller i bakken i 1660, og ungdommer plukker dem opp til slutt.
import * as V from './verktoy.js'; import { fonter } from '/motor/miniatyr.js'; import * as X from './ting.js'; import * as S1 from './scener1.js'; import * as S2 from './scener2.js'; import * as S3 from './scener3.js'; import * as S4 from './scener4.js';
const { g, p, C, S, E, O, W, H, myk, STED: D } = V; let KAM;
const ST = [['by', S1.by], ['slott', S1.slott], ['sal', S2.sal], ['plass', S3.plass], ['bygd', S4.bygd], ['eids', S4.eids]];
export async function start() { await fonter(); await V.last(); X.start();
    const h = (a, b, c, z = 1, y = 540) => [[a, D[c], y, z], [b, D[c], y, z]];
    KAM = V.kam([...h(0, E(1) - .1, 'by'), ...h(S(2) + 1.1, E(6) + .1, 'slott'), ...h(S(7) + 1.4, E(12) - .3, 'sal'), ...h(S(13) + 2.7, E(17) + 1.2, 'plass'), ...h(S(18) + 1.6, E(22) + .1, 'bygd'), ...h(S(23) + 1.0, V.SL, 'eids')]);
}
export function tegn(t) {
    const K = KAM(t), k = K[0]; g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; V.settKam(K); X.himmel(k);
    V.lag(.2, () => { X.sol(960 + (k > 9500 ? 2150 : 400), 230, 74, t); X.skyer(t, [[300, 210, .9], [1260, 150, .8], [1900, 270, 1], [2500, 160, .8], [3050, 240, .9], [3600, 170, .8]].map(([x, y, s]) => [x, y, s]), '#fffaf0'); });
    if (k > 9000) V.lag(.45, () => { V.ved('bygd', .45, () => X.K.fjell(1000, 800)); V.ved('eids', .45, () => X.K.fjell(1500, 830)); }); else V.lag(.6, () => { V.ved('by', .6, () => X.K.by(960, 720)); if (k > 4500) V.ved('plass', .6, () => X.K.by(1100, 740)); if (k > 3800 && k < 7000) V.ved('sal', .6, () => X.K.by(1000, 760)); });
    if (k > 9000) V.lag(.7, () => { V.ved('bygd', .7, () => { X.aas(760, '#a3c07a', 46, 1, -900, 4000); }); });
    V.lag(1, () => { if (k > 7900 && k < 11600) X.hav(t); X.gulv(k); for (const [c, fn] of ST) if (Math.abs(k - D[c]) < 2150) V.her(c, () => fn(t)); });
    V.ferdig(); const s = Math.max(1 - myk(0, .5, t), myk(V.SL - .8, V.SL - .05, t)); if (s > 0) { g.fillStyle = `rgba(20,12,24,${s})`; g.fillRect(0, 0, W, H); } return V.LER;
}
