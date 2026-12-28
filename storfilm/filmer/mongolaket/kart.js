// Kartet: land i garn på blått hav, Volga, riket som rives i biter, horden som rakner, og Moskva som vokser.
import { G, D, KART, flate, strek, satin, sirkel, syForm, T, O, S, E, u, inn, pop, klem, myk, bland, lerret, tilf, TAU, P12, navn, lapp, duk, verden, kam, H, W } from './verktoy.js'; import * as X from './ting.js'; import * as F from './folk.js';
let GR, P, HORDE, RUSS, KA, KB, KC, KD; const GS = 1.5, GX = -1500, GY = -900; export const ST = () => KART.steder;
/** Bitene av det gamle riket. Omtrentlige grenser. */
const BIT = { novgorod: [[-330, -430], [-60, -420], [-90, -300], [-190, -255], [-330, -230], [-400, -300]], smolensk: [[-400, -300], [-330, -230], [-190, -255], [-165, -190], [-165, -70], [-300, -40], [-430, -170]], tver: [[-190, -255], [-90, -300], [-60, -235], [-110, -195], [-165, -190]], moskva: [[-165, -190], [-110, -195], [-60, -235], [-20, -190], [-35, -135], [-90, -115], [-165, -70]], vladimir: [[-90, -300], [-60, -420], [120, -330], [150, -130], [40, -130], [-35, -135], [-20, -190], [-60, -235]], rjazan: [[-165, -70], [-90, -115], [-35, -135], [40, -130], [150, -130], [60, -20], [-150, 60], [-140, -20]], kyiv: [[-300, -40], [-165, -70], [-140, -20], [-150, 60], [-230, 200], [-450, 170], [-520, 0], [-430, -170]] };
const BF = { novgorod: '#8fb0c8', smolensk: '#b9c290', tver: '#7fa596', moskva: '#d98c78', vladimir: '#dfab84', rjazan: '#e3c07a', kyiv: '#bd9ab2' }, BK = { smolensk: '#8c9a6a', vladimir: '#b5683a', kyiv: '#8a5a7a' };
// ujevne kanter: samme kant blir lik fra begge sider
const kant = (a, b) => { const [p, r] = a[0] < b[0] || (a[0] === b[0] && a[1] < b[1]) ? [a, b] : [b, a], L = Math.hypot(r[0] - p[0], r[1] - p[1]), n = Math.max(2, Math.round(L / 9)), nx = -(r[1] - p[1]) / L, ny = (r[0] - p[0]) / L, ut = []; for (let i = 0; i <= n; i++) { const v = i / n, h = Math.sin(v * Math.PI) * (7 * Math.sin(v * 11 + p[0]) + 5 * Math.sin(v * 23 + r[1])); ut.push([p[0] + (r[0] - p[0]) * v + nx * h, p[1] + (r[1] - p[1]) * v + ny * h]); } return p === a ? ut : ut.reverse(); };
const poly = (l) => l.flatMap((p, i) => kant(p, l[(i + 1) % l.length]).slice(0, -1));
export function startKart() {
    P = Object.fromEntries(Object.entries(BIT).map(([k, l]) => [k, poly(l)])); HORDE = poly([[-330, 230], [-150, 80], [60, 0], [160, -110], [330, -200], [520, -160], [700, 20], [760, 240], [560, 330], [420, 300], [330, 340], [230, 420], [60, 400], [-60, 330], [-140, 330], [-260, 330]]);
    const [c, g] = lerret(3000 * GS, 1800 * GS); GR = c; g.scale(GS, GS); g.translate(-GX, -GY); duk(g, 'hav', 1, [GX, GY, 3000, 1800]);
    for (const l of KART.land) for (const r of l.ringer) syForm(g, flate(r, '#d9c79c', { dir: 0.5, avst: 3, w: 2.2, kant: '#b19a68', fin: 1 }));
    RUSS = KART.land.find((l) => l.navn === 'Russia').ringer;
    KA = kam([[0, ST().moskva[0], ST().moskva[1] - 30, 2.2], [S(3) + 0.4, ST().moskva[0], ST().moskva[1] - 30, 2.2], [S(3) + 4.6, 190, -110, 0.82], [999, 190, -110, 0.82]]);
}
const vann = (g, a = 1) => { if (a > 0) for (const [n, w] of [['volga', 11], ['don', 6]]) D(g, (d) => d.ny(`elv|${n}`, () => { const p = KART[n]; let s = `M${p[0]}`; for (let i = 0; i < p.length - 1; i++) { const a_ = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], e = p[Math.min(p.length - 1, i + 2)]; s += ` C${b[0] + (c[0] - a_[0]) / 6},${b[1] + (c[1] - a_[1]) / 6} ${c[0] - (e[0] - b[0]) / 6},${c[1] - (e[1] - b[1]) / 6} ${c[0]},${c[1]}`; } return [satin(s, '#4f86b0', w)]; }), a < 1 ? { q: a, tegnet: 0 } : {}); };
const land = (g) => g.drawImage(GR, GX, GY, 3000, 1800);
const prikk = (g, p, c = G.rod, r = 11, a = 1) => a > 0 && D(g, (d) => d.ny(`by|${c}|${r}`, () => [flate(sirkel(0, 0, r), c, { avst: 2, w: 3, kant: '#fbf1d4' })], T(p[0], p[1], a)));
/** Replikk 3: Moskva på kartet, og Russland som sys i gull. */
export function russland(g, t) {
    verden(g, KA(t), () => {
        land(g); const a = O(3, 'styre') - 0.9, v = u(t, a, 2.3); if (v > 0) D(g, (d) => RUSS.forEach((r, i) => d.ny(`russ|${i}`, () => [flate(r, G.gull, { dir: 0.9, avst: 3.2, w: 3.4, kant: '#7a5418' })])), { q: v, tegnet: 0.5, over: 1 });
        vann(g); prikk(g, ST().moskva, G.rod, 12, 1 + 0.5 * Math.max(0, Math.sin(t * 5)) * (1 - inn(t, a))); lapp(g, 'MOSKVA', ST().moskva[0] - 40, ST().moskva[1] - 92, 38, u(t, S(3) + 0.2, 0.9)); lapp(g, 'RUSSLAND I DAG', 470, -260, 56, u(t, a + 1.0, 1.1), '#7a3a2c');
        const h = O(3, 'hvordan') - 0.15; if (t > h) navn(g, '?', 470, 20, 300 * pop(t, h, 0.5), 1, G.rod, 15);
    }); }
/** Replikk 6, siste del: riket rives i biter, og hver bit får sin fyrste. */
export function biter(g, t) {
    verden(g, [-150, -110, 1.3], () => {
        land(g); vann(g); const r = O(6, 'ikke') - 0.1, v = pop(t, r, 0.7, 2.2), f = O(6, 'herskerne') - 0.35, C = [-150, -120], rist = t > r - 0.6 && t < r ? 4 * Math.sin(t * 60) : 0;
        D(g, (d) => { Object.entries(P).forEach(([k, l], i) => { const m = l.reduce((a, p) => [a[0] + p[0] / l.length, a[1] + p[1] / l.length], [0, 0]), dx = (m[0] - C[0]) * 0.3 * v, dy = (m[1] - C[1]) * 0.24 * v; d.ny(`bit|${k}|${t < r ? 1 : 0}`, () => [flate(l, t < r ? G.rod : BF[k], { dir: t < r ? 0.6 : i * 0.7, avst: 2.9, w: 3.4 })], T(dx + rist, dy, 1, (i % 2 ? 1 : -1) * 0.05 * v)); }); });
        if (t < r) navn(g, 'ETT RIKE', -150, -150, 58, u(t, S(6) + 5.6, 0.5), '#fbf1d4');
        Object.entries(P).forEach(([k, l], i) => { const m = l.reduce((a, p) => [a[0] + p[0] / l.length, a[1] + p[1] / l.length], [0, 0]), a = pop(t, f + i * 0.17, 0.4, 2.2); if (a > 0.05) D(g, (d) => F.fyrste(d, T(m[0] + (m[0] - C[0]) * 0.3, m[1] + (m[1] - C[1]) * 0.24 + 74, 0.36 * a, 0, i % 2 ? -1 : 1), F.FY[k] ? k : BK[k], { ned: 0, hode: { munn: 'aapen', bryn: 'sint', blikk: [0.8, 0] }, hF: [120, -170 + 26 * Math.sin(P12(t) * 9 + i)], sF: 'neve', vF: -1 })); });
    }); }
/** Replikk 8-9: Saraj, Volga og den lange reisen. */
export function reisen(g, t) {
    const m = ST().moskva, s = ST().saraj, tilt = O(9, 'uker'); KB ??= kam([[0, 60, 20, 1.55], [O(9, 'ri') - 0.4, 60, 20, 1.55], [999, 60, 20, 1.55]]);
    verden(g, KB(t), () => {
        land(g); const hv = u(t, S(8) - 0.3, 1.8); D(g, (d) => d.ny('horde', () => [flate(HORDE, '#5d8fb0', { dir: 0.3, avst: 3.1, w: 3.4 })]), hv < 1 ? { q: hv, tegnet: 0, over: 1 } : {}); vann(g, 1); const vv = u(t, O(8, 'volga') - 0.7, 0.9); if (vv > 0 && vv < 1) prikk(g, KART.volga[Math.min(KART.volga.length - 1, Math.floor(vv * KART.volga.length))], '#cfe6f2', 14);
        lapp(g, 'VOLGA', 395, 60, 34, u(t, O(8, 'volga') - 0.2, 0.7), '#2f5f8a'); prikk(g, m); lapp(g, 'MOSKVA', m[0] - 130, m[1] - 20, 34, u(t, S(8), 0.8));
        const a = O(8, 'byen') - 0.1, k = pop(t, a, 0.5); if (k > 0) D(g, (d) => { X.jurt(d, T(s[0] - 66, s[1] - 10, 0.42 * k), 1); X.jurt(d, T(s[0] + 76, s[1] - 4, 0.4 * k), 2); X.jurt(d, T(s[0], s[1] + 26, 0.62 * k), 0); }); lapp(g, 'SARAJ', s[0] + 4, s[1] + 52, 40, u(t, a + 0.3, 0.8), '#2f5f8a');
        const kh = pop(t, S(8) + 0.25, 0.5) * (1 - inn(t, a - 0.3, 0.4)); if (kh > 0.05) D(g, (d) => F.khanSitter(d, T(s[0] - 40, s[1] - 40, 0.62 * kh, 0, -1), { hF: [110, -150], sF: 'pek', vF: -1, hode: { munn: 'glis', bryn: 'sint' } }));
        const r0 = O(9, 'ri') - 0.5, v = klem((t - r0) / (O(9, 'lov') - r0 - 0.1)); if (t > S(9) - 0.3) { const x = bland(m[0] + 20, s[0] - 110, v), y = bland(m[1] + 20, s[1] + 10, v) - 30 * Math.sin(v * Math.PI), n = 12; g.save(); g.setLineDash([12, 9]); g.lineWidth = 6; g.strokeStyle = G.rod; g.beginPath(); for (let i = 0; i <= 40 * v; i++) { const w = i / 40; g.lineTo(bland(m[0] + 20, s[0] - 110, w), bland(m[1] + 20, s[1] + 10, w) - 30 * Math.sin(w * Math.PI)); } g.stroke(); g.restore();
            D(g, (d) => { for (let i = 0; i < n; i++) { const w = (i + 0.5) / n, a_ = pop(t, r0 + w * (O(9, 'lov') - r0), 0.3, 2.5); if (a_ > 0) X.solen(d, T(bland(m[0] + 60, s[0] - 80, w) + 20, bland(m[1] - 20, s[1] - 60, w) - 60 - 30 * Math.sin(w * Math.PI), 0.27 * a_, t * 0.5), i % 2 ? '#e8e2cc' : G.gull); } F.rytter(d, T(x, y + 20, 0.3), { slag: 'moskva', fase: (t * 2.1) % 1, rolig: v >= 1 || v <= 0 }); }); }
    }); }
/** Replikk 18: sølvet til Saraj, og det som blir liggende. */
export function solvet(g, t) {
    const m = ST().moskva, s = ST().saraj; KC ??= kam([[0, 80, 30, 1.6], [999, 80, 30, 1.6]]);
    verden(g, KC(t), () => {
        land(g); D(g, (d) => d.ny('horde', () => [flate(HORDE, '#5d8fb0', { dir: 0.3, avst: 3.1, w: 3.4 })])); vann(g); D(g, (d) => { X.jurt(d, T(s[0] - 66, s[1] - 10, 0.42), 1); X.jurt(d, T(s[0] + 76, s[1] - 4, 0.4), 2); X.jurt(d, T(s[0], s[1] + 26, 0.62), 0); }); lapp(g, 'SARAJ', s[0] + 4, s[1] + 52, 40, 1, '#2f5f8a');
        const a = S(18) - 0.6, no = O(18, 'noe') - 0.4, n = u(t, no, 2.4); D(g, (d) => { X.treby(d, T(m[0] - 30, m[1] + 30, 0.36)); X.haug(d, T(m[0] - 30, m[1] + 104, 0.52), 0.06 + 0.94 * n); }); lapp(g, 'MOSKVA', m[0] - 30, m[1] + 124, 36, 1);
        D(g, (d) => { X.strom(d, X.bue([m[0] + 60, m[1] + 30], [s[0] - 30, s[1] - 70], 120), t, a, no + 0.8, 40, 0.95, 1.5); X.strom(d, (v, i) => [bland(m[0] + 60, m[0] - 30 + ((i * 37) % 120) - 60, v), m[1] + 20 - 150 * 4 * v * (1 - v) * 0.8 + 40 * v], t, no, no + 2.6, 26, 0.9, 0.8); });
        D(g, (d) => { const x = m[0] - 190, y = m[1] + 130; F.fyrste(d, T(x, y, 0.42), 'moskva', { hN: [30, -60], hF: [130, -90 - 60 * Math.abs(Math.sin(P12(t) * 5)) * (t > no ? 1 : 0.2)], sF: 'flat', hode: { munn: t > no ? 'glis' : 'smil', blikk: [t > no ? 0.9 : 0.5, 0.5], bryn: 'opp' } }); });
    }); }
/** Replikk 26: riket til khanene rakner. */
export function rakner(g, t) {
    const s = ST().saraj; KD ??= kam([[0, 190, 100, 1.5], [999, 190, 100, 1.5]]);
    verden(g, KD(t), () => {
        land(g); const r = O(26, 'riket') - 0.7, v = 1 - klem((t - r) / (E(26) + 0.1 - r)); g.save(); D(g, (d) => d.ny('horde', () => [flate(HORDE, '#5d8fb0', { dir: 0.3, avst: 3.1, w: 3.4 })]), v < 1 ? { q: v, tegnet: 0.6, over: 1 } : {}); g.restore(); vann(g);
        if (v < 1 && v > 0) { const y = bland(-200, 420, v); g.save(); g.lineWidth = 7; g.strokeStyle = '#5d8fb0'; g.beginPath(); for (let i = 0; i <= 60; i++) { const w = i / 60; g.lineTo(200 + 900 * w, y - 120 * w + 34 * Math.sin(w * 22 + t * 9) * (1 - w)); } g.stroke(); g.restore(); }
        const kr = O(26, 'krangler') - 0.3, pe = O(26, 'pesten') - 0.25, pl = O(26, 'plyndret') - 0.7, ut = 1 - inn(t, pe - 0.2, 0.5), p = P12(t); prikk(g, ST().moskva); lapp(g, 'MOSKVA', ST().moskva[0] - 130, ST().moskva[1] - 20, 34, 1);
        const brann = t > pl; D(g, (d) => { X.jurt(d, T(s[0] - 66, s[1] - 10, 0.42, brann ? 0.18 : 0), 1); X.jurt(d, T(s[0] + 76, s[1] - 4, 0.4, brann ? -0.2 : 0), 2); X.jurt(d, T(s[0], s[1] + 26, 0.62), 0); if (brann) { X.ild(d, T(s[0] - 40, s[1] + 16, 0.55 * pop(t, pl, 0.4)), Math.floor(t * 8)); X.ild(d, T(s[0] + 60, s[1] + 14, 0.5 * pop(t, pl + 0.2, 0.4)), Math.floor(t * 8) + 2); X.royk(d, T(s[0], s[1] - 30, 0.5), Math.floor(t * 5)); } }); lapp(g, 'SARAJ', s[0] + 4, s[1] + 52, 40, 1, '#2f5f8a');
        if (ut > 0.02) D(g, (d) => { const dr = 26 * Math.sin(p * 8) * (t > kr ? 1 : 0.15); for (const [x, y, sx, i] of [[210, 120, 1, 0], [440, 120, -1, 1]]) F.mongol(d, T(x + dr, y + 60, 0.5 * ut * pop(t, S(26) - 0.2 + i * 0.2, 0.5), 0.05 * dr / 26, sx), { khan: 1, kjortel: i ? '#7a3550' : F.BLAA, lue: i ? '#7a3550' : F.BLAA, hF: [150, -150], hN: [130, -140], sF: 'grip', sN: 'grip', hode: { munn: 'skrik', bryn: 'sint', blikk: [0.9, 0] } }); F.krone(d, T(325 + dr, 8 + 60 * (1 - ut), 0.85 * ut, 0.1 * Math.sin(p * 8))); });
        const pq = klem((t - pe) / 1.5); if (pq > 0) D(g, (d) => { const R = tilf(5); for (let i = 0; i < 34; i++) { const x = -40 + R() * 660, y = -60 + R() * 330; if (pq * 1.1 < R()) continue; d.ny('pest', () => [satin('M-11,-11 L11,11 M11,-11 L-11,11', '#2a2527', 7)], T(x, y, 1 + 0.15 * Math.sin(t * 6 + i))); } });
    }); }
