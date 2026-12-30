// De nasjonale minoritetene: da alle skulle bli like. Utklippet papir der nye, revne ark legges over de gamle.
import * as V from './verktoy.js'; import { fonter } from '/motor/miniatyr.js'; import * as X from './ting.js'; import * as A from './scener1.js'; import * as B from './scener2.js'; import * as D from './scener3.js';
const { g, p, S, E, W, H, myk, klem, tilf, n } = V; let PLAN;
const KANT = ((r) => { const a = []; for (let y = -60; y <= W + 60; y += 14) a.push([y, (r() - .5) * 9 + 9 * Math.sin(y * .011), 9 + r() * 9]); return a; })(tilf(31));
/** Et nytt ark med revet kant glir inn. fra: hoyre, topp eller bunn. med: det gamle arket følger med ut. */
function skift(u, fra, gml, ny, med = 0) {
    const e = u * u * u * (u * (6 * u - 15) + 10), v = fra === 'hoyre', L = v ? W : H, d = (1 - e) * (L + 40), sg = fra === 'topp' ? -1 : 1;
    g.save(); g.translate(v ? -med * e * W : 0, v ? 0 : -sg * med * e * H); gml(); g.restore(); g.save(); g.translate(v ? d : 0, v ? 0 : sg * d);
    const bane = (o) => { const q = new Path2D(); const y0 = fra === 'topp' ? H : 0; KANT.forEach(([a, b, c], i) => { const k = y0 + sg * (b + (o ? c : 0)); v ? q[i ? 'lineTo' : 'moveTo'](b + (o ? c : 0), a) : q[i ? 'lineTo' : 'moveTo'](a, k); }); if (v) { q.lineTo(W + 80, W + 60); q.lineTo(W + 80, -60); } else { q.lineTo(W + 80, y0 + sg * (H + 80)); q.lineTo(-80, y0 + sg * (H + 80)); } q.closePath(); return q; };
    p.f(bane(0), '#fffaf0', 16); g.clip(bane(1)); ny(); g.restore();
}
export async function start() {
    await fonter(); await V.last(); X.start(); D.start();
    // [fra, til, scenen, overgangen inn: [lengde, type, med]]
    PLAN = [[0, A.kontor], [S(4) - 2.9, A.kart, 2.6, 'kontrakt'], [S(7) - 2.6, A.skog, 2.6, 'kart'], [E(7) - .25, B.nord, 1.7, 'hoyre', 1], [E(9) - .15, B.skole, 1.7, 'hoyre', 1], [S(12) - 2.2, B.lov, 2, 'hoyre', .25], [S(14) - 1.9, B.grense, 1.8, 'hoyre', 1], [S(16) - 2.1, D.hullene, 2.1, 'topp', 0], [S(18) - 2.3, D.gard, 2.2, 'bunn', 1], [E(19) - .15, D.inne, 1.7, 'hoyre', 1], [S(22) - 2.9, D.tv, 2.6, 'tv'], [S(23) - 1.9, D.fest, 1.9, 'hoyre', .25], [E(24) + .05, D.slutt, 1.8, 'hoyre', 1], [E(25) + .1, D.rekka, 2.1, 'hoyre', 1]];
}
export function tegn(t) {
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; let i = PLAN.length - 1; while (i && t < PLAN[i][0]) i--; const [a, ny, d, type, med] = PLAN[i], u = d ? klem((t - a) / d) : 1;
    if (u >= 1) ny(t); else { const gml = () => PLAN[i - 1][1](t); if (type === 'kontrakt') A.kontraktskift(t, u, gml); else if (type === 'kart') A.kartskift(t, u); else if (type === 'tv') D.tvskift(t, u, gml); else skift(u, type, gml, () => ny(t), med); }
    V.ferdig(); const s = Math.max(1 - myk(0, .6, t), myk(V.SL - 1, V.SL - .05, t)); if (s > 0) { g.fillStyle = `rgba(28,24,30,${s})`; g.fillRect(0, 0, W, H); } return V.LER;
}
