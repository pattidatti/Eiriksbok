// Normandie, sydd som ett langt teppe. Verden er 1080 høy og 27 000 lang. Kameraet flytter seg langs duken, og duken rulles ut foran det.
import { G, Deler, gruppe, linduk, skrift, former, spiss, naal, flate, strek, satin, sirkel, syForm } from '/stiler/broderi.js';
import { W, H, TAU, klem, myk, bland, lerret, tilf } from '/stiler/kunst.js';
import * as F from './folk.js'; import * as Q from './ting.js';
const { T, paa } = F, tl = await (await fetch('/filmer/normandie-broderi/data/tidslinje.json')).json(), SLUTT = tl.slutt;
const P2 = (t) => Math.floor(t * 12 + 1e-6) / 12, u = (a, b, t) => klem((t - a) / (b - a)), sprett = (x) => 1 + 2.2 * (x - 1) ** 3 + 1.2 * (x - 1) ** 2; // litt forbi målet og tilbake

// ---------------------------------------------------------------- kamera
// [tid, x, y, zoom, måte]. k = klipp, r = teppet rulles videre, ellers myk bevegelse fra forrige punkt.
const KAM = [
    [0, 360, 196, 3], [2.9, 900, 190, 2.7], [6.1, 1010, 540, 1], [8.9, 1090, 545, 1.02], [11.1, 1150, 560, 1.06],
    [12.1, 2150, 610, 1.22], [15.1, 2620, 600, 1.16], [15.35, 3760, 600, 1.3, 'k'], [18.35, 3960, 596, 1.42],
    [19.5, 5560, 540, 1, 'r'], [22.1, 5560, 540, 1.04], [22.2, 5330, 610, 1.95, 'k'], [24.75, 5190, 625, 2.05],
    [25.9, 7780, 540, 1, 'r'], [28.3, 7790, 550, 1.12], [28.5, 7790, 470, 2.35, 'k'], [32.3, 7800, 440, 2.5], [32.45, 7660, 600, 1.35, 'k'], [34.55, 7640, 600, 1.42], [34.7, 7810, 480, 2.5, 'k'], [36.0, 7812, 478, 2.75],
    [37.2, 10100, 540, 0.98, 'r'], [39.3, 10100, 540, 1.04], [40.2, 12700, 560, 1.12, 'r'], [43.4, 12700, 580, 1.3],
    [44.3, 14700, 545, 1.08, 'r'], [45.3, 15000, 545, 1.08], [46.3, 16250, 545, 1.05], [47.9, 17250, 545, 1.02], [48.05, 18700, 560, 1.5, 'k'], [49.9, 18715, 540, 1.8],
    [51.0, 21050, 540, 1, 'r'], [54.0, 21030, 540, 1.04], [54.9, 20960, 520, 1.4], [58.6, 21010, 520, 1.5], [58.85, 21170, 560, 1.3, 'k'], [59.9, 21170, 600, 1.4], [60.05, 21238, 820, 3.1, 'k'], [61.35, 21238, 814, 3.3], [61.45, 20795, 400, 2.6, 'k'], [62.15, 20790, 395, 2.7],
    [62.3, 20850, 500, 1.5, 'k'], [64.1, 20830, 500, 1.56], [64.25, 20610, 480, 1.7, 'k'], [65.35, 20560, 480, 1.8], [65.5, 20372, 455, 3, 'k'], [66.25, 20376, 450, 3.1], [66.4, 21030, 600, 1.35, 'k'], [68.4, 21150, 610, 1.45], [70.2, 21240, 560, 1.32], [70.9, 21300, 520, 1.04], [71.9, 21310, 520, 1.06],
    [72.05, 21820, 790, 2.5, 'k'], [73.75, 21820, 785, 2.65], [75.5, 25240, 540, 1.2, 'r'], [76.3, 25230, 530, 1.45], [78.3, 25230, 525, 1.55], [79.5, 23300, 540, 0.42], [81.3, 23330, 540, 0.415],
    [82.4, 25330, 540, 1.15, 'r'], [85.0, 25400, 530, 1.25], [85.15, 25560, 480, 2.0, 'k'], [87.0, 25760, 480, 2.05], [87.15, 21130, 540, 1.14, 'k'], [90.4, 21110, 535, 1.04], [SLUTT + 0.1, 21110, 535, 1.0],
];
function kamera(t) {
    let i = 0; while (i < KAM.length - 2 && KAM[i + 1][0] <= t) i++; const a = KAM[i], b = KAM[i + 1]; if (b[4] === 'k') return { x: a[1], y: a[2], z: a[3] };
    let e = klem((t - a[0]) / (b[0] - a[0])); const r = b[4] === 'r'; e = r ? e * e * e * (e * (6 * e - 15) + 10) : e * e * (3 - 2 * e); const z = Math.exp(bland(Math.log(a[3]), Math.log(b[3]), e)) * (r ? 1 - 0.36 * Math.sin(Math.PI * e) ** 1.4 : 1);
    return { x: bland(a[1], b[1], e), y: r ? bland(bland(a[2], b[2], e), 540, Math.sin(Math.PI * e)) : bland(a[2], b[2], e), z };
}
/** Hvor langt duken er rullet ut. Rullen henger litt etter kameraet, så vi ser den trille foran oss. */
const RULL = [[11.0, 4900], [18.35, 4900], [19.62, 7200], [24.75, 7200], [26.02, 9200], [36.0, 9200], [37.32, 11500], [39.3, 11500], [40.32, 14000], [43.4, 14000], [44.42, 19900], [49.9, 19900], [51.12, 22700], [73.85, 22700], [75.62, 27000]];
function rull(t) { let i = 0; if (t <= RULL[0][0]) return RULL[0][1]; while (i < RULL.length - 2 && RULL[i + 1][0] <= t) i++; const [a, x] = RULL[i], [b, y] = RULL[i + 1], e = klem((t - a) / (b - a)); return bland(x, y, e * e * e * (e * (6 * e - 15) + 10)); }

// ---------------------------------------------------------------- duk og bord
let LIN, FOLD, BORD_, VIG; const mal = [];
export function start() {
    LIN = linduk(); LIN.forEach(([c, s]) => { const g = lerret(1, 1)[1], p = g.createPattern(c, 'repeat'); p.setTransform(new DOMMatrix().scale(s)); mal.push(p); });
    const [f, g] = lerret(1024, 4), r = tilf(9); FOLD = f; const D = g.createImageData(1024, 4); for (let x = 0; x < 1024; x++) { const a = (x / 1024) * TAU, v = Math.sin(a * 3 + 1) * 0.5 + Math.sin(a * 7 + 2) * 0.3 + Math.sin(a * 13) * 0.2; for (let y = 0; y < 4; y++) { const k = (y * 1024 + x) * 4; D.data[k] = v > 0 ? 255 : 60; D.data[k + 1] = v > 0 ? 240 : 38; D.data[k + 2] = v > 0 ? 205 : 14; D.data[k + 3] = Math.abs(v) * 30; } } g.putImageData(D, 0, 0);
    const [b, B] = lerret(1600, 1200); B.fillStyle = '#2b1c12'; B.fillRect(0, 0, 1600, 1200); for (let i = 0; i < 6; i++) { const y = i * 200; B.fillStyle = `rgba(${70 + r() * 30},${44 + r() * 16},${24 + r() * 8},.5)`; B.fillRect(0, y, 1600, 196); for (let k = 0; k < 90; k++) { const w = y + r() * 196, a = r() * 5, fa = r() * TAU, al = 0.05 + r() * 0.12; B.strokeStyle = r() < 0.6 ? `rgba(14,8,4,${al * 1.6})` : `rgba(168,116,66,${al})`; B.lineWidth = 0.8 + r() * 1.6; B.beginPath(); for (let x = 0; x <= 1600; x += 40) B.lineTo(x, w + a * Math.sin((x / 1600) * TAU + fa)); B.stroke(); } B.fillStyle = 'rgba(6,3,1,.85)'; B.fillRect(0, y + 194, 1600, 6); } BORD_ = lerret(1, 1)[1].createPattern(b, 'repeat');
    const [v, V] = lerret(); VIG = v; const q = V.createRadialGradient(W * 0.47, H * 0.44, 480, W / 2, H / 2, 1230); q.addColorStop(0, 'rgba(50,28,8,0)'); q.addColorStop(0.6, 'rgba(50,28,8,.13)'); q.addColorStop(1, 'rgba(36,18,4,.5)'); V.fillStyle = q; V.fillRect(0, 0, W, H);
}
const CELLE = 176, KRONECELLE = 121; // løven som får kronen på hodet
const BFARGE = [G.gronn, G.rod, G.gull, G.blaa, G.rust];
function bord(d, x0, x1, t) {
    for (let i = Math.floor(x0 / CELLE) - 1; i <= Math.ceil(x1 / CELLE); i++) for (const o of [0, 1]) {
        const x = i * CELLE, y = o ? 1032 : 48, r = tilf(i * 7 + o * 131 + 5), c = i % 2 ? G.rod : G.gull; d.ny(`skraa|${c}`, () => [satin('M-20,34 L8,-34', c, 7), satin('M-2,34 L26,-34', c === G.rod ? G.gronn : G.rust, 7)], T(x, y));
        let n = (r() * 6) | 0, sx = r() < 0.5 ? -1 : 1; if (o && x < 6400) n = 2; if (!o && i === KRONECELLE) { n = 1; sx = -1; } if (!o && Math.abs(i - KRONECELLE) < 3 && i !== KRONECELLE) n = 0; if (x > 15800 && x < 18200) { sx = 1; n = [3, 1, 3, 0][i & 3]; }
        const lett = n === 0 && !o && Math.abs(i - KRONECELLE) < 3 && t > 70.9 && t < 72.05 ? P2(t) : 0, redd = x > 15800 && x < 18200 ? Math.abs(Math.sin(P2(t) * 9 + i)) * 9 * myk(45.6, 46.2, t) : 0;
        Q.dyr(d, T(x + 92 + redd * 1.5, y + (lett ? -14 * Math.abs(Math.sin(lett * 13 + i)) : 0) - redd, 0.8, 0, sx), n, BFARGE[(r() * 5) | 0], lett ? ((lett * 12) | 0) & 1 : i & 1);
    }
    for (let a = Math.floor(x0 / 700) * 700; a < x1; a += 700) for (const [y, c] of [[98, G.gronn], [982, G.gronn], [6, G.rust], [1074, G.rust]]) d.ny(`linje|${c}|${y}`, () => [strek(`M-2,0 L702,0`, c, y === 98 || y === 982 ? 7 : 4.5)], T(a, y));
}
/** Syr tekst med nål. a til b er tida det tar. */
function tekst(g, t, s, x, y, h, farger, w, a, b, o = {}) {
    if (t < a) return; const d = new Deler(); skrift(d, s, x, y, h, farger, w); const q_ = u(a, b, t), n = d.l.reduce((k, [n_, l]) => k + former(n_, l).length, 0); if (q_ >= 1) gruppe(g, d); else { const pos = q_ * n; let i = 0, sp; for (const [n_, l, m] of d.l) { const f = former(n_, l), e = new Deler(); for (const x_ of f) { const v = klem(pos - i); if (v > 0) { g.save(); g.transform(m.a, m.b, m.c, m.d, m.e, m.f); syForm(g, x_, v); g.restore(); const p = spiss(x_, v); sp = paa(m, p[0], p[1]); } i++; } } if (sp && !o.utenNaal) SPISS = [...sp, o.ns ?? 1, o.c ?? farger[0], t]; }
}
let SPISS = null; const ROMAN = [G.gronn, G.rod, G.dyp, G.gull];
function tegnNaal(g) { if (!SPISS) return; const [x, y, s, c, t] = SPISS, b = Math.abs(Math.sin(t * 8.5)), a = 2.35 + 0.12 * Math.sin(t * 3), X = x + 34 * b * s, Y = y - 34 * b * s; naal(g, X, Y, a, s, [[X + 190 * s, Y - 30 * s + 40 * Math.sin(t * 5) * s], [X + 110 * s, Y + 130 * s], [x + 24 * s, y + 50 * s], [x, y]], c); }

// ---------------------------------------------------------------- folk i filmen
const ROLLO = { kjortel: G.blaa, bord: G.gull, kappe: G.rod, kappelengde: 170, bred: 1.24, hose: '#7f6a44' }, RH = { haar: '#a8562a', stil: 'langt', skjegg: 'langt' }, KH = { haar: '#cdb27a', stil: 'langt', skjegg: 'bart', lue: 'krone' }, MH = { haar: '#d8b060', stil: 'flette', skjegg: 'stubb' }, MANN = { kjortel: G.salvie, bord: G.rod, hose: '#4f7486', bred: 0.86 };
const gange = (f, l = 46) => { const a = f * TAU; return { fN: [2 + Math.cos(a) * l, -Math.max(0, Math.sin(a)) * 30], fF: [2 - Math.cos(a) * l, -Math.max(0, -Math.sin(a)) * 30], ned: 3 * Math.cos(2 * a) }; };
const blunk = (t, f = 0) => ((t + f) % 3.1 < 0.12 ? 1 : 0);
const DEL = (g, f, o) => { const d = new Deler(); f(d); gruppe(g, d, o); };

// ---------------------------------------------------------------- scenene
/** 1: Seinen, landsbyen som herjes */
function seinen(g, t) {
    const p = P2(t), sy = (a, b) => u(a, b, t);
    DEL(g, (d) => { Q.bakke(d, -300, 4900, 596, 116, 2); }, { q: sy(3.2, 5.6), over: 14 }); DEL(g, (d) => { [[240, 0, 0.66], [520, 1, 0.54], [1390, 2, 0.6], [1660, 0, 0.7], [2240, 1, 0.62], [2700, 2, 0.7], [3080, 0, 0.6]].forEach(([x, v, s]) => Q.tre(d, T(x, 606, s), v)); Q.hus(d, T(830, 600, 0.62)); Q.hus(d, T(1080, 606, 0.5)); }, { q: sy(3.9, 6.6), over: 12 });
    // elva sys fra venstre mot høyre
    const fr = bland(-200, 5200, myk(6.5, 9.4, t) ** 1.6), glid = p * 34; if (t > 6.5) { g.save(); if (t < 9.6) { const c = new Path2D(); for (let i = 0; i < 6; i++) c.rect(-400, 640 + i * 58, 400 + fr - i * 70 + 26 * Math.sin(i * 9 + p * 20), 59); g.clip(c); } DEL(g, (d) => Q.vann(d, -300, 3420, 690, 280, glid)); g.restore(); if (t < 9.4 && fr < 2400) { const i = Math.floor(t * 6) % 5; SPISS = [fr - i * 60 - 20, 710 + i * 55, 1.1, G.blaa, t]; } }
    if (t > 9.4) tekst(g, t, 'SEINEN', 905, 770, 118, ['#f0e2b8'], 15, 9.55, 10.95, { c: '#e8d9ae' });
    // skipene kommer
    if (t > 10.6 && t < 19.8) { const x = bland(560, 2750, (t - 11) / 4.4); DEL(g, (d) => { Q.langskip(d, T(x - 1060, 748 + 5 * Math.sin(p * 2.1 + 1), 0.7, 0.012 * Math.sin(p * 2 + 2)), { fase: p * 0.62 + 0.3, farger: [G.rust, G.dyp], drage: G.gronn, nr: 1 }); }); DEL(g, (d) => Q.vann(d, x - 1900, Math.min(3420, x + 900), 768, 70, glid * 0.8 + 100, { farger: [G.gronn] })); DEL(g, (d) => Q.langskip(d, T(x, 836 + 7 * Math.sin(p * 2.2), 0.98, 0.014 * Math.sin(p * 2.2 + 1)), { fase: p * 0.62, nr: 0 })); DEL(g, (d) => Q.vann(d, x - 1900, Math.min(3420, x + 1200), 868, 104, glid * 1.3, { farger: [G.blaa, G.dyp] })); }
    // herjingen
    if (t > 14 && t < 20) { DEL(g, (d) => { Q.bakke(d, 3300, 4900, 850, 124, 5, [G.salvie, G.rust, G.gronn]); }); const v = Math.floor(t * 8);
        DEL(g, (d) => { Q.tre(d, T(4560, 866, 0.95), 1); Q.royk(d, T(3800, 470, 1.05), Math.floor(t * 4)); Q.royk(d, T(3930, 490, 0.85), Math.floor(t * 4) + 1); Q.hus(d, T(3860, 862, 1.12), 1); Q.ild(d, T(3860, 622, 1.05), v); Q.ild(d, T(3990, 742, 0.5), v + 2, 3);
            const x = bland(4190, 4420, u(15.3, 18.6, t)), f = p * 1.7; F.mann(d, T(x + 120, 890, 0.62), { ...gange(f, 60), lang: 1, kjortel: G.gull, bord: G.rod, hode: { lue: 'lin', munn: 'skrik', bryn: 'trist', hsx: 1 }, hN: [-90, -60], hF: [100, -90], sN: 'grip', sF: 'flat', sving: 0.8 }); F.mann(d, T(x + 20, 894, 0.42), { ...gange(f * 1.25 + 0.3, 56), kjortel: G.blaa, hode: { haar: '#6b4a30', munn: 'aapen', bryn: 'trist', stor: 2 }, hN: [-50, -40], hF: [120, -190], sF: 'flat' });
            const y = bland(3560, 3790, u(15.3, 18.6, t)); F.mann(d, T(y, 912, 0.8), { ...gange(p * 1.45), kjortel: G.rod, bord: G.gull, hode: { haar: '#a8602a', skjegg: 'helt', lue: 'hjelm', bryn: 'sint', munn: 'aapen' }, hN: [60, -120], sN: 'grip', hF: [120, -210 + 12 * Math.sin(p * 9)], sF: 'grip', len: 0.09, tN: (e, _, m) => F.rundskjold(e, m.multiply(T(78, -96, 1.02)), G.gronn, G.gull), tF: (e, h) => F.oks(e, h.multiply(T(8, 2, 1, -1.15))) });
            F.mann(d, T(y - 290, 926, 0.8), { ...gange(p * 1.45 + 0.5), kjortel: G.gronn, bord: G.rod, kappe: G.gull, kappelengde: 110, vind: 0.8, hode: { haar: '#d0a860', stil: 'langt', skjegg: 'langt', bryn: 'skjev', munn: 'flat' }, hN: [92, -60], hF: [120, -70], sN: 'grip', sF: 'grip', tF: (e, _, m) => e.ny('kiste', () => [flate('M50,-54 h118 v-62 h-118Z', '#8a5a30', { dir: 0, avst: 2.8 }), flate('M46,-114 C60,-154 158,-154 172,-114Z', '#a0703c', { dir: 0, avst: 2.8 }), satin('M74,-56 v-86', G.gull, 9), satin('M144,-56 v-86', G.gull, 9), flate('M100,-120 h18 v22 h-18Z', G.gull, { avst: 2.2, w: 2.2 })], m) }); }); }
    tekst(g, t, 'FRANKRIKE', 330, 146, 92, ROMAN, 12, 0.15, 3.5, { ns: 0.62 }); tekst(g, t, '911', 1340, 146, 92, [G.rod], 13, 4.0, 5.5, { ns: 0.9 });
}
/** 2: Paris */
function paris(g, t) {
    const p = P2(t), X = 5600, sy = (a, b) => u(a, b, t), redd = t > 21.5; DEL(g, (d) => { Q.tre(d, T(6480, 880, 0.95), 0); Q.tre(d, T(6740, 880, 0.8), 2); }, { q: sy(19, 20.6) });
    DEL(g, (d) => Q.by(d, T(X, 880, 0.98), !redd ? null : (d_, M) => { [[-420, 0], [-330, 1], [-235, 2], [-140, 3], [170, 4], [300, 5]].forEach(([x, i]) => { const opp = 34 * myk(21.9 + i * 0.09, 22.4 + i * 0.09, t), sk = Math.sin(p * 21 + i * 2) * 1.6 * myk(23, 23.5, t); F.overkropp(d_, M.multiply(T(x + sk, -118 - opp, 0.62, 0, -1)), { kjortel: [G.blaa, G.sand, G.rod][i % 3], hode: [{ lue: 'hjelm', skjegg: 'stubb', haar: '#6b4a30' }, { lue: 'lin' }, { haar: '#6b4a30' }][i % 3] && { ...[{ lue: 'hjelm', skjegg: 'stubb', haar: '#6b4a30' }, { lue: 'lin' }, { haar: '#6b4a30' }][i % 3], bryn: 'trist', munn: i % 2 ? 'aapen' : 'sur', stor: 2, blikk: [0.9, 0.7], lukk: blunk(t, i * 0.7) }, hN: [34, -108], hF: [66, -112], sN: 'grip', sF: 'grip', tF: i % 3 ? null : (e, _, m) => F.spyd(e, m.multiply(T(66, -140, 0.9, -1.45)), 360) }); }); }), { q: sy(18.9, 21.7), over: 5, tegnet: 0.7 });
    DEL(g, (d) => { Q.bakke(d, 4900, 7200, 868, 60, 7); Q.vann(d, 4600, 7200, 912, 66, p * 30, { farger: [G.blaa] }); }, {});
    // dragehodene glir inn fra venstre
    if (t > 20.5 && t < 26.4) { const x = bland(3980, 4560, myk(20.4, 24.9, t)); const vik = (d_, M) => F.overkropp(d_, M.multiply(T(330, -88, 0.62)), { kjortel: G.rod, bord: G.gull, hode: { haar: '#a8602a', skjegg: 'langt', stil: 'langt', bryn: 'sint', munn: 'skrik' }, hN: [30, -70], hF: [100, -250 + 26 * Math.sin(p * 13)], sF: 'grip', tF: (e, h) => F.oks(e, h.multiply(T(8, 0, 1.1, 0.5 + 0.35 * Math.sin(p * 13)))) }); DEL(g, (d) => Q.langskip(d, T(x, 902 + 5 * Math.sin(p * 2), 0.95), { fase: p * 0.5, nr: 0, vik })); DEL(g, (d) => Q.vann(d, 3420, 7200, 930, 48, p * 38, { farger: [G.gronn] })); }
    tekst(g, t, 'PARIS', 5420, 128, 92, [G.rod, G.gronn], 13, 20.6, 21.6);
}
/** 3: Karl den enfoldige */
function karl(g, t) {
    const p = P2(t), X = 7800, gulv = 905, sy = (a, b) => u(a, b, t), des = t > 34.6, vink = t > 32.4 && !des;
    if (!des) { DEL(g, (d) => { Q.vann(d, 7000, 8600, 730, 170, p * 26, { farger: [G.blaa, '#5f8c96'] }); }, { q: sy(25.2, 27.2) }); if (vink) { const x = bland(7010, 7560, (t - 32.4) / 2.2); DEL(g, (d) => Q.langskip(d, T(x, 780 + 4 * Math.sin(p * 2), 0.56), { fase: p * 0.5, nr: 1, drage: G.rod, vik: (e, M) => F.overkropp(e, M.multiply(T(322, -96, 0.76)), { kjortel: G.gull, bord: G.rod, hode: { haar: '#a8602a', skjegg: 'helt', munn: 'glis', bryn: 'skjev', lue: 'hjelm' }, hN: [30, -30], hF: [70, -250], sF: 'flat', vriF: 0.35 * Math.sin(p * 10) }) })); DEL(g, (d) => Q.vann(d, 6900, 8600, 796, 100, p * 40, { farger: [G.gronn, G.blaa] })); } }
    else { const v = Math.floor(t * 8); DEL(g, (d) => { for (let i = 0; i < 5; i++) Q.ild(d, T(7190 + i * 300, gulv - 10, 2.1), v + i, 7); }, { q: 1 }); }
    DEL(g, (d) => { Q.golv(d, 6900, 8700, gulv); Q.hall(d, T(X, gulv + 4, 0.92), 1500); }, { q: sy(24.9, 26.7), over: 16 });
    const pust = 2 * Math.sin(p * 2.2), h = des ? { ...KH, munn: 'skrik', bryn: 'trist', stor: 2, blikk: [Math.sign(Math.sin(p * 5)) * 0.8, -0.2] } : t > 32.4 ? { ...KH, munn: 'smil', bryn: 'opp', blikk: [-1, 0.2], lukk: blunk(t) } : t > 28.9 ? { ...KH, munn: 'smil', bryn: 'opp', blikk: [0.4, -1], lukk: blunk(t, 1.4) } : { ...KH, munn: 'smil', bryn: 'rolig', blikk: [0.5, 0], lukk: blunk(t) };
    DEL(g, (d) => { F.trone(d, T(X, gulv - 175 * 1.05, 1.05)); const M = T(X + (des ? Math.sin(p * 40) * 1.5 : 0), gulv - 184, 1.05); const o = F.konge(d, M, { hode: h, hy: pust, hr: des ? 0 : t > 28.9 && t < 32.4 ? -0.07 * myk(29, 29.6, t) : 0, fot: 0.12 + (t < 32 ? 0.18 * Math.max(0, Math.sin(p * 3)) : 0.1), ...(des ? { hN: [-52, -236], hF: [58, -238], sN: 'flat', sF: 'flat', vN: 1, vF: -1, vriN: 0.15, vriF: 0.1, foran: 1 } : vink ? { hN: [-150, -230], vN: -1, sN: 'flat', vriN: 0.4 * Math.sin(p * 10), hF: [92, -20] } : { hN: [66, -24], hF: [104, -34], sF: 'flat' }) });
        // fuglen som setter seg på krona
        if (t > 28.4 && t < 32.4) { const q_ = myk(28.6, 29.7, t), [kx, ky] = paa(o.HM, 4, -150), x = bland(kx - 420, kx, q_), y = bland(ky - 190, ky - 16, q_ ** 1.5) - 16 * Math.sin(q_ * Math.PI * 3) * (1 - q_), land = q_ >= 1, hopp = land ? 5 * Math.abs(Math.sin(p * 6)) * (Math.sin(p * 1.7) > 0.2 ? 1 : 0) : 0; Q.dyr(d, T(x, y - hopp, 0.72, land ? 0 : 0.1 * Math.sin(p * 9), Math.sin(p * 1.1) > 0.5 && land ? -1 : 1), 0, G.blaa, land ? 0 : Math.floor(t * 12) & 1); } }, { q: sy(25.4, 27.4), over: 14 });
    tekst(g, t, 'KARL', X - 150, 112, 62, [G.rod, G.gronn], 11, 26.75, 27.5, { ns: 0.8 });
}
/** 4: tittelen */
function tittel(g, t) { const X = 10100, p = P2(t), b = skrift(null, 'NORMANDIE', 0, 0, 270, [G.rod], 1);
    DEL(g, (d) => { d.ny('ranke', () => { const F_ = [satin(Array.from({ length: 170 }, (_, i) => [i * 10 - 850, 26 * Math.sin(i / 7.2)]), G.gronn, 9)]; for (let i = 0; i < 17; i++) { const x = -806 + i * 101, s = i % 2 ? 1 : -1; F_.push(flate(`M${x},${s * 4} C${x + 8},${s * 40} ${x + 34},${s * 56} ${x + 52},${s * 54} C${x + 54},${s * 30} ${x + 34},${s * 6} ${x},${s * 4}Z`, [G.gull, G.rod, G.salvie][i % 3], { dir: s * 0.9, avst: 2.7 })); } return F_; }, T(X, 772)); }, { q: u(36.9, 38.8, t), over: 6 }); DEL(g, (d) => { Q.dyr(d, T(X - 300, 210, 1.7), 5, G.rod); Q.dyr(d, T(X + 300, 210, 1.7, 0, -1), 5, G.rod); Q.dyr(d, T(X, 206, 1.7), 4, G.rod); }, { q: u(36.8, 38.2, t) });
    tekst(g, t, 'NORMANDIE', X - b / 2, 356, 270, [G.rod, G.dyp, G.gronn], 13, 36.7, 39.2, { ns: 1.5 }); }
/** 5: gjengen får land */
function land(g, t) {
    const X = 12700, p = P2(t), glad = myk(41.8, 42.3, t), y = 880, j = (i) => -Math.abs(Math.sin(p * 7 + i * 1.3)) * 26 * glad * u(43.9, 43.2, t), H_ = (h) => ({ ...h, munn: glad ? 'glis' : 'flat', bryn: glad ? 'opp' : 'rolig', blikk: [0.3, glad ? 0 : 0.9] });
    DEL(g, (d) => { Q.tre(d, T(X - 800, y + 10, 1.05), 0); Q.tre(d, T(X + 830, y + 10, 1.1), 2); Q.hus(d, T(X + 560, y + 6, 0.86)); Q.hus(d, T(X - 1130, y, 0.8)); }, { q: u(41.7, 43.2, t), over: 14, tegnet: 0.7 * u(41.3, 41.7, t) });
    DEL(g, (d) => Q.bakke(d, X - 1300, X + 1300, y, 96, 3), { q: u(41.3, 42.6, t), over: 5, tegnet: 0.75 });
    const G_ = [[-560, 0.92, { kjortel: G.gull, bord: G.rod, hode: { haar: '#4b3a2c', skjegg: 'helt', lue: 'hjelm' } }], [-370, 1.0, { kjortel: G.gronn, bord: G.gull, hode: { haar: '#d0a860', stil: 'langt', skjegg: 'langt' } }], [230, 0.94, { ...MANN, hode: MH }], [400, 0.98, { kjortel: G.rust, bord: G.sand, hode: { haar: '#cfc6b0', skjegg: 'langt', lue: 'hjelm' } }]];
    DEL(g, (d) => { G_.forEach(([x, s, o], i) => F.mann(d, T(X + x, y + 22 + j(i), s, 0, x > 0 ? -1 : 1), { ...o, hode: { ...H_(o.hode), lukk: blunk(t, i * 0.8) }, hN: [20, -40 - 180 * glad], hF: [96, -70 - 170 * glad], sN: glad > 0.5 ? 'neve' : 'grip', sF: i === 1 || i === 3 ? 'grip' : 'neve', tF: i === 1 ? (e, h, m) => F.oks(e, h.multiply(T(8, 0, 1.05, 0.4))) : i === 3 ? (e, h, m) => F.spyd(e, m.multiply(T(96, -70 - 170 * glad, 0.9, -1.4)), 420) : null }));
        F.mann(d, T(X - 80, y + 30, 1.16), { ...ROLLO, hode: { ...H_(RH), munn: glad ? 'smil' : 'flat', lukk: blunk(t, 2) }, fN: [-44, 0], fF: [48, 0], hN: [-86, -14], hF: [104, -110], sF: 'grip', vN: 1, tF: (e, _, m) => { const M = m.multiply(T(104, -110, 1.1, -Math.PI / 2)); F.spyd(e, M, 560); e.ny(`fane|${Math.floor(t * 6) % 3}`, () => { const v = (Math.floor(t * 6) % 3) * 7; return [flate(`M170,6 C${160},${50 + v} ${176},${90 - v} 168,${150 + v} L236,${166 - v} L300,${146 + v} C${308},${90} ${292},${50 + v} 300,6Z`, G.rod, { dir: 1.55, avst: 2.9 }), satin(`M236,16 L236,${142 - v}`, G.gull, 13), satin(`M190,76 L284,${76 + v}`, G.gull, 13)]; }, M); } }); }, { q: u(39.7, 41.2, t), over: 26 });
}
/** 6: vikinger blir riddere */
function riddere(g, t) {
    const p = P2(t), y = 890; DEL(g, (d) => Q.bakke(d, 13900, 19900, y - 6, 92, 4)); DEL(g, (d) => { [[14250, 0, 0.9], [15420, 1, 0.8], [18050, 2, 0.95], [19300, 0, 1]].forEach(([x, v, s]) => Q.tre(d, T(x, y, s), v)); });
    if (t < 47.95) { DEL(g, (d) => F.mann(d, T(14600, y + 24, 1.02), { ...gange(p * 1.1, 40), kjortel: G.rod, bord: G.gull, hose: '#7f6a44', hode: { ...MH, haar: '#a8602a', skjegg: 'helt', munn: 'flat' }, hN: [40, -90], hF: [104, -140], sN: 'grip', sF: 'grip', tN: (e, _, m) => F.rundskjold(e, m.multiply(T(58, -84, 1.05)), G.gronn, G.gull), tF: (e, h) => F.oks(e, h.multiply(T(4, 0, 1.1, -0.9))) }), { q: u(43.7, 44.5, t), over: 12 });
        DEL(g, (d) => { F.hest(d, T(15190, y + 14, 0.98), { nikk: 0.05 * Math.sin(p * 3), f: [[-150, 0], [-86, 0], [70, 0], [128, -26 * Math.max(0, Math.sin(p * 6))]] }); F.mann(d, T(15020, y + 30, 1.0), { kjortel: G.rod, brynje: 1, bord: G.gull, erme: '#7f8b8a', hose: '#7f6a44', hode: { haar: '#a8602a', skjegg: 'helt', lue: 'hjelm', munn: 'smil' }, hN: [10, -30], hF: [150, -150], sF: 'flat' }); }, { q: u(44.6, 45.5, t), over: 14 });
        const lop = (x, f, o) => F.ridder(d_, T(x, y + 16, 1.02), { fase: p * 1.75 + f, ...o }); let d_ = new Deler(); const v = 620 * Math.max(0, t - 45.5); lop(15870 + v + 440, 0.4, { skjold: G.gronn, farge: '#5f8078', fjern: G.rust, man: '#2f3a44', lanse: 0.05 }); lop(15870 + v, 0, { skjold: G.rod, hode: { haar: '#a8602a', skjegg: 'helt' }, lanse: 0.1 }); lop(15870 + v - 470, 0.7, { skjold: G.dyp, farge: '#c9a35c', fjern: '#7a5a30', man: '#7a3b22', lanse: 0.14 }); gruppe(g, d_, { q: u(45.3, 46.05, t), over: 40 }); }
    else { const X = 18700, bryn = t > 48.9 ? 'skjev' : 'opp', n = 0.22 * myk(48.7, 49.1, t) - 0.12 * myk(49.35, 49.7, t); DEL(g, (d) => { F.hest(d, T(X + 270, y + 14, 1.06, 0, -1), { nikk: n, blikk: 1, sal: 1 }); F.mann(d, T(X - 270, y + 26, 1.08), { kjortel: G.rod, bord: G.gull, hose: '#7f6a44', hode: { haar: '#a8602a', skjegg: 'helt', bryn, munn: 'flat', blikk: [1, -0.1], lukk: blunk(t, 2.1) }, hr: 0.1 * myk(48.9, 49.2, t), hN: [44, -226], vN: 1, sN: 'pek', vriN: -0.2 + 0.2 * Math.sin(p * 11), hF: [40, -40] }); }, { q: 1 }); }
}
/** 7: historien om foten. t er tida i historien, så den kan stå stille mens filmen går. */
const KX = 21500, GULV = 905;
function fall(t) { const a = u(70.2, 70.85, t), r = 1.62 * a * a; return t > 70.85 ? 1.62 - 0.1 * Math.abs(Math.sin((t - 70.85) * 11)) * Math.exp(-(t - 70.85) * 5) : r; }
function foten(g, t, o = {}) {
    const p = P2(t), sy = (a, b) => (o.q !== undefined ? 1 : u(a, b, t)), opt = (a, b, over) => (o.q !== undefined ? { q: o.q, over: 260, tegnet: 0.95, hull: 1 } : { q: sy(a, b), over });
    const D1 = new Deler(); Q.golv(D1, 20100, 22350, GULV); Q.hall(D1, T(21150, GULV + 4, 0.92), 1980);
    // kongen
    const s = 1.04, strekk = 0.75 * myk(59.2, 59.8, t), vipp = t > 59.8 && t < 61.4 ? 0.1 * Math.sin(p * 11) : 0, loft = myk(68.7, 70.15, t), fot = t < 68.3 ? 0.12 + strekk + vipp : bland(0.87, 2.35, loft) + (t > 70.4 ? 0.2 * Math.sin(p * 16) * Math.exp(-(t - 70.4) * 0.9) : 0), rot = fall(t), PX = KX + 84 * s, KM = new DOMMatrix().translate(PX, GULV).rotate((rot * 180) / Math.PI).translate(-PX, -GULV).multiply(T(KX, GULV - 184, s, 0, -1)), TM = new DOMMatrix().translate(PX, GULV).rotate((rot * 180) / Math.PI).translate(-PX, -GULV).multiply(T(KX, GULV - 175 * s, s, 0, -1));
    const paaGolv = t > 72, kh = { ...KH, lue: t > 70.35 ? undefined : 'krone', ...(t < 55 ? { munn: 'flat', blikk: [0.6, 0] } : t < 59 ? { munn: 'smil', bryn: 'opp', blikk: [0.6, 0] } : t < 62.6 ? { munn: 'smil', bryn: 'rolig', blikk: [0.8, 0.5] } : t < 66.4 ? { munn: 'aapen', bryn: 'opp', blikk: [0.9, 0] } : t < 68.7 ? { munn: 'smil', bryn: 'rolig', blikk: [0.7, 0.7] } : t < 70.1 ? { munn: 'aapen', bryn: 'opp', blikk: [0.9, 0.4], stor: 2 } : paaGolv && t > 72.9 ? { munn: 'flat', bryn: 'skjev', blikk: [0.2, 0] } : { munn: 'skrik', bryn: 'trist', blikk: [0.2, -0.4], stor: 2 }), lukk: t < 70 || t > 72.1 ? blunk(t, 0.9) : 0 };
    const vift = t > 69.4 && t < 71.6 ? Math.sin(p * 17) * 34 : 0, D2 = new Deler(); F.trone(D2, TM); const K_ = F.konge(D2, KM, { hode: kh, fot, fot2: t > 70.2 ? 1.5 * u(70.2, 70.7, t) + 0.15 * Math.sin(p * 13) * u(71.9, 71.2, t) : 0.05, kne: 70 * loft, hy: 2 * Math.sin(p * 2) * (t < 68 ? 1 : 0), ...(t > 69.3 ? { hN: [-120, -190 + vift], hF: [130, -230 - vift], sN: 'flat', sF: 'flat', vN: -1, vF: -1 } : t > 54.8 && t < 59 ? { hN: [60, -24], hF: [146, -110], sF: 'flat', vriF: -0.2 } : { hN: [60, -24], hF: [104, -34] }) });
    // foten i verden, så mannen kan ta tak
    const FA = [116 + Math.sin(fot) * 150, 2 - 70 * loft + Math.cos(fot) * 150], [fx, fy] = paa(KM, ...FA);
    // vikingene
    const inn = (x, a = 53.2, b = 55) => bland(x - 760, x, myk(a, b, t)), gaar = t < 55 && t > 53.1, D3 = new Deler();
    { const x = inn(20230), ler = t > 70.6 ? Math.sin(p * 18) * 4 : 0; F.mann(D3, T(x, GULV + 34, 0.98), { ...(gaar ? gange(p * 1.5 + 0.2) : {}), kjortel: G.gull, bord: G.rod, bred: 1.1, hose: '#6f5a3a', hode: { haar: '#4b3a2c', skjegg: 'langt', lue: 'hjelm', munn: t > 70.6 ? 'glis' : 'flat', bryn: t > 70.6 ? 'opp' : 'rolig', blikk: [0.8, 0], lukk: blunk(t, 2.2) }, hy: ler, hN: t > 70.6 ? [40, -30] : [24, -60], hF: [92, -120], sF: 'grip', tF: (e, _, m) => F.spyd(e, m.multiply(T(92, -120, 0.95, -1.5)), 520) }); }
    const RX = inn(20790, 53.0, 54.8), nei = t > 62.25 && t < 64.25, peker = t >= 64.25 && t < 66.4, ned = t > 59.9 && t < 62.25, rh = { ...RH, bryn: nei ? 'sint' : t > 70.5 ? 'opp' : peker ? 'skjev' : ned && t > 61.7 ? 'sint' : 'rolig', munn: nei ? 'sur' : t > 70.5 ? 'glis' : peker ? 'smil' : 'flat', blikk: nei ? [-1, -0.3] : ned ? [t < 61.75 ? 0.9 : 1, t < 61.75 ? 1 : 0] : peker ? [-1, 0] : [0.9, t > 68 && t < 70 ? 0.6 : 0], lukk: nei && t > 62.9 ? 1 : blunk(t, 0.3) };
    const rArm = nei || (t > 66.4) ? { hN: [48, -100], vN: 1, hF: [-44, -112], vF: -1, foran: 1, sN: 'neve', sF: 'neve' } : peker ? { hN: [-86 - 6 * Math.sin(p * 8), -150], vN: 1, sN: 'tommel', vriN: -1.1, hF: [44, -30] } : t > 55 && t < 59 ? { hN: [24, -126], vN: 1, sN: 'flat', vriN: -0.2, hF: [66, -20] } : { hN: [-30, 6], hF: [70, 0] };
    F.mann(D3, T(RX, GULV + 26, 1.13), { ...ROLLO, ...(gaar ? { ...gange(p * 1.5), vind: 0.7 } : { fN: [-40, 0], fF: [44, 0] }), ...rArm, hode: rh, hr: nei ? -0.12 : ned ? 0.12 : 0, hsx: nei && t > 62.5 ? -1 : 1, hx: nei && t > 62.5 ? -6 : 0 });
    // mannen som må gjøre det: først bak Rollo, så fram til foten
    const D4 = new Deler(), gx = fx - 128, frem = myk(66.45, 68.0, t), mx = bland(inn(20420, 53.4, 55.2), gx, frem), boy = myk(67.7, 68.25, t) * (1 - 0.75 * loft), tak = myk(67.8, 68.3, t), slipp = u(70.25, 70.55, t), MS = 0.94, ny = t > 65.2 && t < 66.4;
    const my = GULV + 44, hand = (dx, dy) => { const m = T(mx, my - 210 * MS, MS), q_ = m.inverse().transformPoint(new DOMPoint(fx + dx, fy + dy)); return [q_.x, q_.y]; }, gn = [bland(-20, 34, ny ? 1 : 0), bland(0, -118, ny ? 1 : 0)], mix = (a, b, e) => a.map((v, i) => bland(v, b[i], e)), opp = [[70, -230 + 10 * Math.sin(p * 9)], [130, -210]];
    F.mann(D4, T(mx, my, MS), { ...MANN, ...(gaar || (frem > 0 && frem < 1) ? gange(p * 1.8) : boy > 0.05 || t > 68 ? { fN: [-62, 0], fF: [44, 0] } : {}), ned: 60 * boy, len: 0.55 * boy - 0.14 * loft * (1 - slipp), hN: mix(mix(gn, hand(-6, 26), tak), opp[0], slipp), hF: mix(mix([62, 0], hand(26, 30), tak), opp[1], slipp), sN: slipp > 0.5 ? 'flat' : ny ? 'pek' : tak > 0.5 ? 'grip' : 'neve', vriN: ny ? 2.6 : slipp > 0.5 ? -0.4 : 0, vN: 1, sF: slipp > 0.5 ? 'flat' : tak > 0.5 ? 'grip' : 'neve', hr: -0.35 * boy, hode: { ...MH, ...(ny ? { bryn: 'opp', munn: 'aapen', blikk: [t > 65.85 ? 1 : 0.9, t > 65.85 ? 0 : -0.1], stor: 2 } : t > 70.35 ? { bryn: 'opp', munn: t > 71 ? 'glis' : 'aapen', blikk: [0.8, 0.4] } : t > 68.4 ? { bryn: 'skjev', munn: 'glis', blikk: [0.9, t > 69 ? -0.5 : 0.3] } : { bryn: t > 66 ? 'skjev' : 'rolig', munn: t > 66.3 ? 'smil' : 'flat', blikk: [0.8, 0] }), lukk: blunk(t, 1.8) } });
    if (o.q !== undefined) { const A = new Deler(); A.l = [...D1.l, ...D2.l, ...D3.l, ...D4.l]; kronen(A, t); gruppe(g, A, opt()); return; }
    gruppe(g, D1, opt(50.3, 52.0, 16)); gruppe(g, D2, opt(51.0, 52.8, 16)); if (t > 53) { gruppe(g, D3); gruppe(g, D4); } const D5 = new Deler(); kronen(D5, t); gruppe(g, D5);
    tekst(g, t, 'ROLLO', 20620, 112, 62, [G.rod, G.gronn], 11, 53.8, 54.7, { ns: 0.8 }); if (t > 62.6 && t < 64.3) tekst(g, t, 'NEI', 21000, 330, 210, [G.rod], 17, 62.65, 63.2, { ns: 1.1 });
}
function kronen(d, t) { if (t < 70.35) return; const a = u(70.35, 71.25, t), x0 = KX + 150, y0 = GULV - 470, x1 = (KRONECELLE + 0.5) * CELLE - 42 + 5, y1 = 28; F.krone(d, T(bland(x0, x1, a), bland(y0, y1, a) - 190 * Math.sin(Math.PI * a) * (1 - a * 0.6), bland(1.04, 0.44, a), a < 1 ? -a * 6.6 : -0.32 + 0.12 * Math.sin((t - 71.25) * 12) * Math.exp(-(t - 71.25) * 4))); }
/** 8: tråden over de nesten hundre årene */
function aarene(g, t) { const q_ = u(73.4, 75.6, t); if (q_ <= 0) return; DEL(g, (d) => d.ny('livstraad', () => [strek(Array.from({ length: 330 }, (_, i) => { const x = 22260 + i * 8.4; return [x, 560 + 46 * Math.sin(i / 21) + 22 * Math.sin(i / 8.3)]; }), G.rod, 9)]), { q: q_, over: 0.001, tegnet: 0 }); if (t > 78.6) { const n = Math.floor(97 * u(79.0, 80.5, t)); DEL(g, (d) => { for (let i = 0; i < n; i++) { const x = 22470 + i * 24.3, c = i % 10 === 9 ? G.dyp : G.gull; d.ny(`aar|${c}`, () => [satin('M0,-1 V1', c, 12), satin(`M0,-${c === G.dyp ? 78 : 50} V${c === G.dyp ? 78 : 50}`, c, 13)], T(x, 560)); } }); } }
/** 9: Dudo og familien som bestilte historien */
const RAUD = '#a8562a';
function dudo(g, t) {
    const X = 25200, y = 905, p = P2(t), sy = (a, b) => u(a, b, t), fam = sy(82.9, 84.3), L = 2 + Math.floor(6 * sy(75.4, 81)), skriv = t < 82.9 || t > 84.6, sx = 10 * Math.sin(p * 11), se = t > 83.2 && t < 87;
    DEL(g, (d) => { Q.golv(d, 24560, 26800, y); d.ny('nisje', () => [satin('M-330,0 L-330,-430 C-330,-700 330,-700 330,-430 L330,0', G.gull, 17), strek('M-306,0 L-306,-426 C-306,-672 306,-672 306,-426 L306,0', G.brun, 4), satin('M-350,-3 L-300,-3 M300,-3 L350,-3', G.gull, 24)], T(X + 20, y)); }, { q: sy(74.2, 75.6), over: 8 });
    DEL(g, (d) => { d.ny('krakk', () => [flate('M-60,-150 h120 v20 h-120Z', G.brun, { dir: 0, avst: 2.8 }), satin('M-46,-130 L-56,0 M46,-130 L56,0 M-50,-60 H50', G.brun, 13)], T(X - 120, y + 10));
        const o = F.mann(d, T(X - 110, y + 14, 1.05), { lang: 1, kjortel: '#5a4636', bord: G.sand, belte: G.sand, ned: 64, bred: 1.05, len: 0.1, fN: [10, -4], fF: [52, 0], hode: { stil: 'tonsur', haar: '#6b4a30', munn: se ? 'smil' : 'flat', bryn: se ? 'opp' : 'rolig', blikk: se ? [-0.8, -0.6] : [0.7, 0.9], lukk: blunk(t, 0.5) }, hr: se ? 0 : 0.13, hN: [96, -96], sN: 'flat', hF: [150 + (skriv ? sx : 0), -146 + (skriv ? Math.sin(p * 17) * 3 : 0)], sF: 'grip', foran: 0 }); Q.pult(d, T(X + 96, y + 10, 1.05)); Q.bok(d, T(X + 100, y - 206, 1.05), L); const H_ = paa(o.L, 150 + (skriv ? sx : 0), -146); F.haand(d, T(H_[0] + 14, H_[1] + 4, 1.0, -0.1), 'grip'); Q.fjaer(d, T(H_[0] + 34, H_[1] - 8, 1.05)); Q.lys(d, T(X + 226, y - 236, 0.8), Math.floor(t * 6)); }, { q: sy(74.4, 75.8), over: 20 });
    // etterkommerne: alle med Rollos røde hår
    if (t > 82.8) { const peker = t > 84.0; DEL(g, (d) => {
        F.mann(d, T(X + 760, y + 10, 0.98, 0, -1), { lang: 1, kjortel: G.gronn, bord: G.gull, kappe: G.gull, kappelengde: 176, hode: { lue: 'lin', munn: 'smil', bryn: 'rolig', blikk: [t > 85 ? 0 : 0.8, 0], lukk: blunk(t, 0.8) }, hN: [30, -70], hF: [52, -74] });
        F.mann(d, T(X + 440, y + 20, 1.1, 0, -1), { ...ROLLO, kjortel: G.rod, kappe: G.dyp, bred: 1.18, hode: { haar: RAUD, stil: 'langt', skjegg: 'helt', lue: 'diadem', munn: 'smil', bryn: t > 85.6 ? 'opp' : 'rolig', blikk: [t > 85 ? 0.2 : 0.8, t > 85 ? 0 : 0.4], lukk: blunk(t, 1.6) }, hN: [-40, -10], hF: peker ? [132, -86 + 8 * Math.sin(p * 8)] : [90, -60], sF: 'pek', vF: 1 });
        F.mann(d, T(X + 610, y + 40, 0.62, 0, -1), { kjortel: G.gull, bord: G.rod, hose: G.dyp, hode: { haar: RAUD, munn: 'glis', bryn: 'opp', blikk: [0.4, 0], stor: 2, lukk: blunk(t, 0.2) }, hN: [70, -110 - 12 * Math.abs(Math.sin(p * 5))], hF: [100, -120 - 12 * Math.abs(Math.sin(p * 5))], sN: 'grip', sF: 'grip', tF: (e, _, m) => { const M = m.multiply(T(96, -168 - 12 * Math.abs(Math.sin(p * 5)), 0.9)); e.ny('leke', () => [flate('M-70,-6 C-40,14 40,14 70,-6 L84,-40 L66,-18 C30,-8 -30,-8 -66,-18 L-84,-40Z', G.rust, { dir: 0, avst: 2.5 }), satin('M0,-6 V-90', G.brun, 6), flate('M-34,-84 L34,-84 C44,-60 42,-40 36,-26 L-36,-26 C-30,-44 -28,-64 -34,-84Z', G.hvit, { dir: 1.5, avst: 2.5 }), satin('M-14,-80 V-30 M14,-80 V-30', G.rod, 9)], M); } });
        const k = u(84.0, 84.4, t); if (k > 0) d.ny('pung', () => [flate('M-10,-50 C-50,-30 -52,14 0,16 C52,14 50,-30 10,-50 L22,-66 L-22,-66Z', G.rust, { dir: 1.4, avst: 2.6 }), satin('M-14,-50 L14,-50', G.gull, 8), flate(sirkel(36, 12, 11), G.gull, { avst: 2.2, w: 2.2 }), flate(sirkel(-40, 13, 11), G.gull, { avst: 2.2, w: 2.2 })], T(X + 178, bland(y - 420, y - 262, k * k), 0.72, -0.35)); }, { q: fam, over: 60 }); }
    tekst(g, t, 'DUDO', X - 92, 122, 72, [G.rod, G.gronn], 12, 76.3, 77.2, { ns: 0.9 });
}

// ---------------------------------------------------------------- hele bildet
const [ut, U] = lerret(), [delb, DB] = lerret(); const STAAR = 72.08;
function tegnEn(g, t, k) {
    const s = k.z, S = new DOMMatrix([s, 0, 0, s, W / 2 - k.x * s, H / 2 - k.y * s]), x0 = k.x - W / 2 / s, x1 = k.x + W / 2 / s, XR = rull(t); g.setTransform(S); g.imageSmoothingQuality = 'high';
    g.fillStyle = BORD_; g.fillRect(x0, k.y - H / 2 / s, W / s, H / s); SPISS = null;
    // skyggen av duken, og duken
    if (s < 1.1) { for (const [d, a] of [[34, 0.16], [22, 0.2], [12, 0.25]]) { g.fillStyle = `rgba(4,2,0,${a})`; g.fillRect(x0 - 50, -14 + d * 0.4, Math.min(XR, x1 + 50) - x0 + 50 + d, 1108 + d); } }
    const xr = Math.min(XR, x1 + 40); if (xr > x0) { g.fillStyle = mal[s > 1.25 ? 0 : s > 0.55 ? 1 : 2]; g.fillRect(x0 - 20, -14, xr - x0 + 20, 1108); g.save(); g.beginPath(); g.rect(x0 - 20, -14, xr - x0 + 20, 1108); g.clip(); for (let a = Math.floor(x0 / 2600) * 2600; a < xr; a += 2600) g.drawImage(FOLD, a, -14, 2600, 1108);
        const B = new Deler(); bord(B, x0, xr, t); gruppe(g, B); const ser = (a, b) => x1 > a && x0 < b;
        if (ser(-300, 4900)) seinen(g, t); if (ser(4900, 7000) && t > 18.3) { paris(g, t); } if (ser(6950, 8800) && t > 24.8) karl(g, t); if (ser(9000, 11200) && t > 36.6) tittel(g, t); if (ser(11300, 14000) && t > 39.4) land(g, t); if (ser(13900, 19900) && t > 43.4) riddere(g, t);
        if (ser(20000, 22400) && t > 50) { if (t < 87.1) foten(g, Math.min(t, t > 72.05 && t < 73.8 ? t : t >= 73.8 ? 73.7 : t)); else foten(g, 70.52, { q: 1 - 0.995 * myk(87.7, 90.2, t) ** 0.8 }); }
        if (ser(22200, 25200) && t < 87.1) aarene(g, t); if (ser(24500, 27000) && t > 74) dudo(g, t);
        if (t > 87.1) slutt(g, t); g.restore(); }
    if (XR < x1 + 200) rullen(g, XR, x1, t); tegnNaal(g); g.setTransform(1, 0, 0, 1, 0, 0);
}
/** Rullen med resten av duken. */
function rullen(g, x, x1, t) { const r = 105; g.fillStyle = 'rgba(4,2,0,.4)'; g.fillRect(x - 20, -26, r * 2 + 66, 1170); g.save(); g.beginPath(); g.rect(x - r * 0.5, -24, r * 2, 1128); g.clip(); g.translate(-((x * 2) % 900), 0); g.fillStyle = mal[1]; g.fillRect(x - 200 + ((x * 2) % 900), -24, 700, 1128); g.restore(); const q = g.createLinearGradient(x - r * 0.5, 0, x + r * 1.5, 0); [[0, 'rgba(30,16,4,.62)'], [0.16, 'rgba(60,36,12,.28)'], [0.36, 'rgba(255,240,205,.3)'], [0.55, 'rgba(120,80,40,.12)'], [0.82, 'rgba(48,26,8,.55)'], [1, 'rgba(12,6,0,.86)']].forEach((c) => q.addColorStop(...c)); g.fillStyle = q; g.fillRect(x - r * 0.5, -24, r * 2, 1128); }
/** Slutten: igjen står opptegningen og et spørsmålstegn. */
function slutt(g, t) {
    const a = u(87.8, 90.3, t), r = tilf(31); if (a > 0) { const L = []; for (let i = 0; i < 26; i++) { const x = 20260 + r() * 1700, y = 330 + r() * 500, v = klem(a * 1.5 - r() * 0.5), c = [G.rod, G.gronn, G.gull, G.blaa, G.salvie][(r() * 5) | 0], f = r() * TAU, l = 90 + r() * 130; if (v <= 0) continue; const ned = Math.min(1, v) ** 2, y1 = bland(y, GULV + 18 + r() * 44, ned), pts = []; for (let k = 0; k <= 14; k++) { const e = k / 14; pts.push([x + (e - 0.5) * l * (0.5 + 0.7 * ned) + 16 * Math.sin(e * 9 + f), y1 + (16 + 26 * (1 - ned)) * Math.sin(e * 7 + f * 2) * 0.7]); } L.push([pts, c, Math.min(1, v * 4)]); } for (const [pts, c, al] of L) { g.globalAlpha = al; const F_ = strek(pts, c, 4.4)[0]; syForm(g, F_); } g.globalAlpha = 1; }
    tekst(g, t, '?', 21180, 330, 330, [G.rod], 16, 89.9, 91.2, { ns: 1.3 }); if (t >= 91.2) { const s = 21180 + 28 * 3.3, y = 330 + 98 * 3.3, sv = Math.sin((t - 91.2) * 2.2) * Math.exp(-(t - 91.2) * 0.5); const e = myk(91.2, 92.2, t), X = bland(s + 20, s + 190, e), Y = bland(y - 20, y + 96, e); naal(g, X + 70 * sv * 0.2, Y, 0.5 + sv * 0.08, 1.2, [[bland(X - 160, X - 170, e), Y + 40], [s + 6, y + 40], [s, y]], G.rod); }
}
export function tegn(t) {
    const a = kamera(t), b = kamera(t + 1 / 60), iKlipp = KAM.some((k) => k[4] === 'k' && k[0] > t && k[0] <= t + 1 / 60), fart = iKlipp ? 0 : Math.hypot((b.x - a.x) * a.z, (b.y - a.y) * a.z) + Math.abs(b.z / a.z - 1) * 700, n = fart > 14 ? Math.min(7, Math.ceil(fart / 9)) : 1;
    if (n === 1) tegnEn(U, t, a); else for (let i = 0; i < n; i++) { const k = kamera(t + (i / n) / 60); tegnEn(DB, t, k); U.setTransform(1, 0, 0, 1, 0, 0); U.globalAlpha = 1 / (i + 1); U.drawImage(delb, 0, 0); U.globalAlpha = 1; }
    U.setTransform(1, 0, 0, 1, 0, 0); U.drawImage(VIG, 0, 0); const m = Math.max(1 - myk(0, 0.7, t), myk(SLUTT - 1.0, SLUTT - 0.1, t)); if (m > 0) { U.fillStyle = `rgba(8,5,3,${m})`; U.fillRect(0, 0, W, H); } return ut;
}
