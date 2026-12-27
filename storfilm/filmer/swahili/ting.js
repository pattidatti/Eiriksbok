// Skip, hus, varer og natur i utklippet papir.
import { p, g, K, rund, boks, sin, cos, PI, klem, bland, tilf, farge, med, fj, KART } from './verktoy.js';
const n = (x) => +x.toFixed(1);
/** En dhow fra siden, baugen mot høyre. Null er vannlinja midt på. fyll: -1 (vind imot) til 1 (full vind). opp: hvor mye av seilet som er heist. */
export function dhow(x, y, s, o = {}, sx = 1) {
    const f = o.fyll ?? 1, opp = o.opp ?? 1, c = o.seil ?? K.krem, c2 = o.stripe ?? K.rosa; p.i(x, y, s, o.r ?? 0, () => {
        p.s('M20,-60 L52,-430', K.tre2, 17, 6);
        const X = 60 + 120 * f, Y = -210, bunn = bland(-330, -92, opp); if (opp > .05) { const d = `M-196,${n(bunn - 20)} L232,-560 Q${n(X + 175)},${n(bland(-420, Y - 40, opp))} ${n(170 + 44 * f)},${bunn} Q${n(20 + 60 * f)},${n(bunn + 26)} -196,${n(bunn - 20)}Z`, q = p.f(d, c, 11); g.save(); g.clip(q); for (const k of [0, 1]) p.s(`M-240,${n(bunn - 40 - k * 74)} Q${n(60 + 80 * f)},${n(bunn - 20 - k * 74)} 330,${n(bunn - 130 - k * 74)}`, c2, 24, 0); if (o.merke) o.merke(X, Y); g.restore(); }
        p.s(`M-214,${n(bland(-300, -112, opp))} L244,-572`, K.tre, 13, 5); p.s('M52,-430 L-230,-50 M52,-430 L262,-74', 'rgba(60,30,30,.55)', 3.5, 0);
        o.folk?.();
        const h = p.f('M-282,-112 L-236,-96 C-120,-52 130,-52 236,-78 L306,-118 C280,-20 220,42 130,46 L-160,46 C-236,40 -272,-30 -282,-112Z', o.skrog ?? K.tre, 10); g.save(); g.clip(h); for (const k of [0, 1, 2]) p.s(`M-300,${-66 + k * 34} C-120,${-20 + k * 34} 130,${-20 + k * 34} 310,${-76 + k * 34}`, K.tre2, 5, 0); for (let i = 0; i < 24; i++) p.f(rund(-262 + i * 23, -30 + 12 * sin(i * .28), 3), K.sand2, 0); g.restore();
        p.s('M-280,-108 C-120,-46 130,-46 302,-112', o.kant ?? K.gul, 11, 3);
    }, sx);
}
/** Liten dhow til kartet. */
export function smaa(x, y, s, r, c = K.krem, sx = 1) { p.i(x, y, s, r, () => { p.f('M-24,-10 L40,-86 Q58,-34 30,-10Z', c, 6); p.s('M4,-4 L14,-62', K.tre2, 5, 0); p.f('M-46,-10 L52,-14 C44,14 28,20 10,20 L-18,20 C-34,18 -44,8 -46,-10Z', K.tre, 6); }, sx); }
/** Portugisisk skip: firkantede seil med rødt kors. luke 0-1 åpner lukene og skyver kanonene ut. */
export function karavell(x, y, s, o = {}, sx = 1) {
    p.i(x, y, s, o.r ?? 0, () => {
        const fl = o.fl ?? 0; for (const [mx, h, b, ut] of [[-170, 430, 100, 0], [30, 560, 150, 1], [215, 400, 88, 2]]) { p.s(`M${mx},-120 V${-h - 40}`, K.tre2, 15, 5); p.f(`M${mx},${-h - 44} q36,${-14 + 7 * sin(fl * 5 + ut)} 74,${4 + 8 * sin(fl * 6 + ut)} q-36,8 -74,24Z`, K.rosa, 4);
            const q = (y0, y1, w) => { const d = `M${mx - w},${y0} Q${mx},${y0 - 16} ${mx + w},${y0} Q${mx + w + 26},${(y0 + y1) / 2} ${mx + w - 4},${y1} Q${mx},${y1 - 26} ${mx - w + 4},${y1} Q${mx - w + 22},${(y0 + y1) / 2} ${mx - w},${y0}Z`; p.f(d, '#fff8e6', 9); if (o.kors !== 0) { const m = (y0 + y1) / 2 - 4, k = w * .42; p.f(`M${mx - k * .24 + 9},${m - k} h${k * .48} v${k * .76} h${k * .76} v${k * .48} h${-k * .76} v${k * .76} h${-k * .48} v${-k * .76} h${-k * .76} v${-k * .48} h${k * .76}Z`, K.rosa, 0); } }; q(-h, -h * .42 - 40, b); }
        o.folk?.();
        const h = p.f('M-330,-250 L-190,-250 L-176,-150 C-60,-122 130,-122 216,-150 L236,-214 L330,-214 C320,-60 270,44 170,56 L-190,56 C-290,44 -324,-90 -330,-250Z', '#5a2c3f', 12); g.save(); g.clip(h); for (const k of [0, 1]) p.s(`M-340,${-150 + k * 100} C-100,${-86 + k * 100} 130,${-86 + k * 100} 340,${-140 + k * 100}`, K.gul2, 9, 0); g.restore();
        for (let i = 0; i < 5; i++) { const u = klem((o.luke ?? 0) * 1.0 - i * .0), xx = -170 + i * 88, yy = -54 + 6 * Math.abs(i - 2); const v = klem(((o.luke ?? 0) * 5 - i) / 1); p.f(boks(xx - 22, yy - 20, 44, 40, 4), v > 0 ? '#1a0f1f' : '#40202e', 0); if (v > 0) { p.f(boks(xx - 22, yy - 20 - 30 * v, 44, 30 * v, 3), K.rosa2, 4); p.i(xx, yy, 1, 0, () => { p.f(rund(0, 0, 12 + 17 * v), '#3b3a45', 6 * v); p.f(rund(2, 2, 6 + 11 * v), '#0d0a12', 0); }); } }
    }, sx);
}
/** Hus av korallstein. u: hvor mye som har reist seg. ruin 0-1. */
export function hus(x, y, w, h, u, o = {}) {
    if (u <= .01) return; const ru = o.ruin ?? 0, c = farge(o.farge ?? K.korall, '#b9aa95', ru * .8), c2 = farge(K.korall2, '#93856f', ru), H = h * u * (1 - .42 * ru * (o.fall ?? 1)); let d = `M${-w / 2},0 L${-w / 2},${n(-H)}`; const N = 5, r = tilf(Math.round(x * 7 + y)); r();
    p.i(x, y, 1, 0, () => { for (let i = 0; i < N; i++) { const a = -w / 2 + (w * i) / N, b = w / N, j = ru * h * .34 * (r() - .35), t = 0; d += ` L${n(a)},${n(-H - t + j)} L${n(a + b * .56)},${n(-H - t + j * .8)} L${n(a + b * .56)},${n(-H + j * .7)} L${n(a + b)},${n(-H + j * .4)}`; } const q = p.f(d + ` L${w / 2},0Z`, c, 10); if (ru < .3) p.f(boks(-w / 2 - 7, -H - 9, w + 14, Math.min(17, h * .12), 3), o.kant ?? '#fffaf0', 5); g.save(); g.clip(q); for (let i = 0; i < w * h / 2600; i++) { const xx = (r() - .5) * w, yy = -r() * h; p.f(boks(xx, yy * u, 20 + r() * 18, 11, 5), c2, 0); } p.f(boks(w / 2 - w * .16, -h * 1.3, w * .2, h * 1.4), 'rgba(120,60,50,.13)', 0); g.restore();
        if (o.tom) return; const ly = o.lys ?? 0, vc = farge(K.lilla2, K.gul, ly * (1 - ru)); p.f(`M${-w * .1 - 6},0 V${n(-h * .36 * u)} Q0,${n(-h * .52 * u)} ${w * .1 + 6},${n(-h * .36 * u)} V0Z`, ru > .5 ? '#5d5148' : K.tre2, 0); if (ru < .5) p.s(`M0,-4 V${n(-h * .4 * u)}`, K.gul2, 4, 0);
        for (const k of [-1, 1]) if (ru < .3 && (w > 110 || k > 0)) p.f(`M${k * w * .32 - 13},${n(-h * .5 * u)} v${n(-h * .16 * u)} q13,${-14 * u} 26,0 v${n(h * .16 * u)}Z`, vc, 0); if (o.markise && ru < .4) { const m = w * .3; p.f(`M${-m},${n(-h * .5 * u)} L${m},${n(-h * .5 * u)} L${m + 18},${n(-h * .34 * u)} L${-m - 18},${n(-h * .34 * u)}Z`, o.markise, 7); }
    });
}
/** Moskeen i Kilwa: lav og bred, med rader av buer og mange små kupler på taket. */
export function moske(x, y, s, u, o = {}) {
    if (u <= .01) return; const ru = o.ruin ?? 0, c = farge('#fff3da', '#c2b49d', ru), H = 150 * u; p.i(x, y, s, 0, () => {
        for (const [i, k] of [-160, -80, 0, 80, 160].entries()) { if (ru > .4 && i % 2) continue; const r = i === 2 ? 62 : 42, v = fj(u, .45 + i * .06, .4) || (u >= 1 ? 1 : 0); p.f(`M${k - r},${-H + 6} C${k - r},${-H - r * 1.25 * v} ${k + r},${-H - r * 1.25 * v} ${k + r},${-H + 6}Z`, farge(i === 2 ? K.hav2 : K.hav3, '#a3967f', ru), 7); if (ru < .4) p.f(rund(k, -H - r * .98 * v, 6), K.gul, 2); }
        p.f(boks(-226, -H, 452, H, 4), c, 10); p.f(boks(-226, -H, 452, 15), farge(K.gul, '#a3967f', ru), 0); for (let i = 0; i < 5; i++) { const k = -168 + i * 84; p.f(`M${k - 27},0 V${n(-70 * u)} Q${k},${n(-128 * u)} ${k + 27},${n(-70 * u)} V0Z`, ru > .5 ? '#6b5d50' : farge(K.lilla2, K.gul2, o.lys ?? 0), 0); }
    });
}
export function palme(x, y, s, t, f = 0, o = {}) { p.i(x, y, s, 0, () => { const v = 14 * sin(t * 1.1 + f) + (o.vind ?? 0) * 60, X = 46 + v, Y = -390; p.s(`M0,0 Q${-24 + v * .1},-210 ${X},${Y}`, K.tre, 27, 7); for (let i = 1; i < 8; i++) { const u = i / 8, a = 2 * u * (1 - u) * (-24) + u * u * X; p.s(`M${n(a - 11)},${n(-390 * u + 4)} l22,-4`, K.tre2, 5, 0); } for (let i = 0; i < 8; i++) { const a = -PI + (i / 7) * PI * 1.24 - .36 + .06 * sin(t * 1.7 + i + f) + (o.vind ?? 0) * .16, l = 190 - 24 * (i % 2), dx = cos(a) * l, dy = sin(a) * l * .8; p.f(`M${n(X)},${Y} Q${n(X + dx * .5)},${n(Y + dy - 34)} ${n(X + dx)},${n(Y + dy + 66)} Q${n(X + dx * .46)},${n(Y + dy * .8 + 24)} ${n(X)},${Y + 10}Z`, i % 2 ? K.gronn : K.gronn2, 7); } if (o.notter !== 0) for (const k of [-14, 14]) p.f(rund(X + k, Y + 20, 16), K.tre2, 4); }); }
export const nott = (x, y, s, r = 0) => p.i(x, y, s, r, () => { p.f(rund(0, 0, 24, 26), K.tre2, 6); for (const [a, b] of [[-7, -8], [7, -8], [0, 4]]) p.f(rund(a, b, 3.5), '#2a1510', 0); });
// ---------- varene ----------
export const gull = (x, y, s, r = 0) => p.i(x, y, s, r, () => { p.f('M-46,22 L-32,-20 L32,-20 L46,22Z', K.gul, 7); p.f('M-32,-20 L32,-20 L26,-8 L-26,-8Z', '#ffe79a', 0); p.s('M-24,10 H20', K.gul2, 6, 0); });
export const tann = (x, y, s, r = 0) => p.i(x, y, s, r, () => { p.f('M-80,20 C-40,44 50,30 84,-44 C40,-4 -20,-10 -76,-10 C-90,-8 -92,12 -80,20Z', '#fffaf0', 8); p.f('M-80,20 C-92,12 -90,-8 -76,-10 L-58,-10 L-56,24Z', K.korall2, 0); });
export const silke = (x, y, s, r = 0, c = K.rosa, c2 = K.rosa2) => p.i(x, y, s, r, () => { p.f(boks(-62, -26, 124, 52, 22), c, 8); p.f(rund(-46, 0, 17, 25), c2, 0); p.s('M-46,-12 q12,12 0,22', c, 5, 0); p.s('M-14,-24 V24 M22,-24 V24', K.gul, 5, 0); });
export const perler = (x, y, s, r = 0) => p.i(x, y, s, r, () => { for (let i = 0; i < 11; i++) { const a = i / 11 * PI * 2; p.f(rund(46 * cos(a), 34 * sin(a), 12), [K.rosa, K.hav3, K.gul, K.blaa][i % 4], 4); } });
/** Kinesisk porselen, blått på hvitt. */
export const fat = (x, y, s, r = 0, o = {}) => p.i(x, y, s, r, () => { p.f(rund(0, 0, 74), '#f7fbff', o.h ?? 8); p.g.lineCap = 'butt'; p.s(rund(0, 0, 63), K.blaa, 6, 0); for (let i = 0; i < 12; i++) p.i(0, 0, 1, i * PI / 6, () => p.f('M-7,-56 Q0,-42 7,-56Z', K.blaa, 0)); const q = rund(0, 0, 40); g.save(); g.clip(q); p.f(rund(0, 0, 40), '#dcebfa', 0); for (let i = 0; i < 3; i++) { let d = `M-60,${4 + i * 13}`; for (let k = 0; k < 7; k++) d += ` q10,-12 20,0`; p.f(d + ' V60 H-60Z', [`#8fb6e6`, `#5a8ad2`, K.blaa][i], 0); } p.f('M-10,-2 L8,-26 L14,-2Z', K.blaa, 0); g.restore(); });
export const krukke = (x, y, s, r = 0) => p.i(x, y, s, r, () => { p.f('M-22,-66 L22,-66 L18,-48 C62,-30 56,40 26,60 L-26,60 C-56,40 -62,-30 -18,-48Z', '#f7fbff', 8); p.s('M-46,-8 Q0,8 46,-8 M-44,22 Q0,38 44,22', K.blaa, 7, 0); for (const k of [-24, 0, 24]) p.f(rund(k, 10, 7), K.blaa, 0); });
export const skaar = (x, y, s, r = 0) => p.i(x, y, s, r, () => { p.f('M-40,-22 L10,-44 L46,-8 L22,36 L-30,28Z', '#f7fbff', 7); p.s('M-30,-14 Q4,-30 34,-4 M-22,14 Q4,-4 22,22', K.blaa, 7, 0); });
export const mynt = (x, y, s, r = 0, sn = 1) => p.i(x, y, s, r, () => p.i(0, 0, 1, 0, () => { p.f(rund(0, 0, 30), K.gul2, 6); p.f(rund(0, 0, 24), '#e8a04a', 0); p.s('M-12,-7 q12,-8 24,0 M-14,3 h28 M-9,12 h18', '#8c4f2d', 4, 0); }, Math.max(.12, Math.abs(sn))));
export const kiste = (x, y, s, aapen, o = {}) => p.i(x, y, s, 0, () => { p.f(`M-90,-70 L-82,${n(-70 - 74 * aapen - 20)} Q0,${n(-94 - 84 * aapen)} 82,${n(-90 - 74 * aapen)} L90,-70Z`, aapen > .4 ? K.tre2 : K.tre, 8); if (o.full) for (let i = 0; i < 7; i++) p.f(rund(-60 + i * 20, -74 - 8 * (i % 2), 19), i % 2 ? K.gul : K.gul2, 3); p.f(boks(-94, -72, 188, 82, 8), K.tre, 10); for (const k of [-60, 52]) p.f(boks(k, -72, 14, 82), K.gul2, 0); p.f(boks(-14, -62, 28, 32, 5), K.gul, 4); });
export const kasse = (x, y, s, c = K.tre) => p.i(x, y, s, 0, () => { p.f(boks(-70, -110, 140, 112, 6), c, 9); p.s('M-60,-98 L60,-8 M-62,-74 H62 M-62,-38 H62', K.tre2, 6, 0); });
/** Portrommet i steinveggen: rader med store steiner. */
export function mur(x0, y0, x1, y1, f = 3) { p.f(boks(x0, y0, x1 - x0, y1 - y0, 6), K.korall3, 12); const r = tilf(f); for (let y = y0 + 8, k = 0; y < y1 - 20; y += 78, k++) for (let x = x0 + 8 - (k % 2) * 60; x < x1 - 10;) { const w = 96 + r() * 70, a = Math.max(x, x0 + 8), b = Math.min(x + w - 9, x1 - 8), c = [K.korall, '#f1d0ad', '#ecc79f', '#f9e4cb'][Math.floor(r() * 4)]; if (b - a > 14) { p.f(boks(a, y, b - a, 69, 13), c, 3); if (r() > .5) p.f(rund(a + (b - a) * r(), y + 14 + r() * 40, 5 + r() * 5), K.korall2, 0); } x += w; } }
// ---------- kartet ----------
const ark = KART.ringer.map((r) => { const q = new Path2D(); r.p.forEach(([x, y], i) => (i ? q.lineTo(x, y) : q.moveTo(x, y))); q.closePath(); return { q, hull: r.hull, stor: r.p.length }; });
export const AFRIKA = new Path2D('M' + KART.afrika.map((q) => q.join(',')).join('L') + 'Z');
export function kart(t, o = {}) {
    g.fillStyle = o.hav ?? K.hav2; g.fillRect(-2500, -2500, 9000, 7000);
    for (const [i, w] of [[0, 190], [1, 110], [2, 46]]) { g.lineJoin = 'round'; g.lineWidth = w; g.strokeStyle = (o.kyst ?? ['#24a0a6', '#3fb3b1', '#74cdbf'])[i]; for (const a of ark) if (!a.hull) g.stroke(a.q); }
    if (o.under) o.under();
    for (const a of ark) if (!a.hull) p.f(a.q, o.land ?? K.sand, 13); for (const a of ark) if (a.hull) { g.fillStyle = '#3fb3b1'; g.fill(a.q); }
}
