// «Jeg spiste lunsj i Pompeii», første video i kanalen Tuva i feil tid. Ingen harde klipp: kameraet svinger, virvelen åpner seg, eller penselen børster fram neste sted.
import { W, H, lerret, lastFonter, kl, mix, myk, til, ved, strek, haand, merketekst, kamerafilter, flate, ell } from '/stiler/vlogg.js'; import { T, erme } from '/stiler/tuva.js'; import { varsel, sneglespyd } from '/filmer/kanalforslag/tuva.js'; import { kamera } from '/motor/kamera.js';
import * as S from './scener.js';
const R = (await (await fetch('/filmer/tuva-pompeii/data/tidslinje.json')).json()), M = await (await fetch('/filmer/tuva-pompeii/data/munn.json')).json(), A = R.replikker.map((r) => r.start), E = R.replikker.map((r) => r.slutt); export const SLUTT = R.slutt;
const sin = Math.sin, lag = []; let ut, u; export async function start() { [ut, u] = lerret(); for (let i = 0; i < 2; i++) lag.push(lerret()); await lastFonter(); }
const v = (t) => +(M[Math.round(t * 24)] ?? 0) / 9, mellom = (t, a, b, m = .3) => myk(a, a + m, t) * (1 - myk(b - m, b, t));
const blunk = (t, f = 0) => { const p = 3.3, k = Math.floor((t + f) / p), b = k * p + .6 + til(k + f) * 2.2 - f; return 1 - kl(Math.abs(t - b) / .09); };
/** Ansiktet følger lyden. o: ro (munnen i pausene), alvor (ingen glis), resten som i ansikt(). */
const fjes = (t, { ro = 'smil', alvor = false, ...o } = {}) => { const a = v(t); return { munn: a < .1 ? ro : a > .82 && !alvor ? 'glis' : 'snakk', aapen: a * (alvor ? .7 : .9), blunk: blunk(t), sving: sin(t * 1.9) * .4, ...o }; };
const nikk = (t) => .02 * sin(t * 1.7) + .025 * (v(t) + v(t + .05) + v(t - .05)) / 3;
/** Kameraet i et rom på w x h. Det stopper alltid ved kanten. */
const med = (g, [x, y, z], fn, w = W, h = H) => { x = kl(x, 960 / z, Math.max(960 / z, w - 960 / z)); y = kl(y, 540 / z, Math.max(540 / z, h - 540 / z)); g.save(); g.translate(960, 540); g.scale(z, z); g.translate(-x, -y); fn(); g.restore(); };
/** Glir mellom verdier: [[tid, verdi], ...], med mykt skifte på d sekunder ved hver tid. */
const kurve = (t, K, d = .5) => K.reduce((a, [s, x]) => (a === null ? x : mix(a, x, myk(s, s + d, t))), null);
const ORD = [2.8, 3.67, 4.67, 5.67, 6.55].map((x) => A[14] + x), TOPP = A[22] + .7, STROM = A[23] + .4;

const K1 = kamera([[0, 700, 560, 1.32], [3.1, 700, 560, 1.32], [5.2, 960, 540, 1], [E[3] + 1.5, 960, 540, 1], [E[3] + 4.1, 1291, 702, 7]]);
function hjemme(g, t) {
    const inn = E[3] + .55, tr = myk(inn - .4, inn, t), teller = t < A[2] + 2 ? 0 : Math.min(79, Math.floor((t - A[2] - 2) * 30)), n = t < inn ? teller : Math.max(0, 79 - Math.floor((t - inn) * 32));
    med(g, K1(t), () => S.kjokken(g, t, { tall: String(n).padStart(4, '0'), lys: .2 + .25 * mellom(t, 4, 9) + .8 * tr, virvel: Math.max(0, t - inn) * 1.6 + t * .2, rist: tr * 5 * sin(t * 40), hopp: 26 * Math.abs(sin((t - 4.4) * 6)) * mellom(t, 4.4, 5.45, .1), nikk: nikk(t), vink: mellom(t, .7, 3.4, .5), arm: myk(A[2] + .6, A[2] + 1.4, t), trykk: Math.max(tr, t > A[2] + 2 && teller < 79 ? .5 + .5 * sin(t * 22) : 0),
        hode: fjes(t, { vri: kurve(t, [[0, .05], [3.4, .8], [6.3, .15], [A[2] + 1, .8], [A[3], .15], [E[3] - .1, .85]]), blikk: [kurve(t, [[0, 0], [3.4, 1], [6.3, 0], [A[2] + 1, 1], [A[3], 0], [E[3] - .1, 1]]), .1], bryn: kurve(t, [[0, .6], [A[1], .1], [A[1] + 1.6, .9], [A[3], .5]]), ro: t > A[1] && t < E[1] ? 'skeptisk' : 'smil' }) }));
    S.merke(g, t, A[2] + 4.4, E[3] + .2, '79 sekunder\n= år 79', 1330, 130, { px: 104, farge: '#ff7a4d' });
    return { lys: [1290, 640, 'rgba(170,255,235,.6)'], vignett: '#8f7fae' };
}
const K2 = kamera([[27, 960, 540, 1], [A[5] + .1, 960, 540, 1], [A[5] + 2, 850, 390, 1.42], [A[6] - .3, 850, 390, 1.42], [A[6] + 1.2, 960, 540, 1], [52, 960, 540, 1]]);
function gata(g, t) {
    const f = myk(A[5] + .3, A[5] + 1.8, t) * (1 - myk(A[6] - .2, A[6] + 1, t)); med(g, K2(t), () => S.gate(g, t, f));
    S.selfie(g, t, { dx: -760 * f, dy: 120 * f, nikk: nikk(t) - .08 * f, hode: fjes(t, { vri: kurve(t, [[0, .35], [A[4] + 4.8, -.3], [A[5], .4]]), blikk: [kurve(t, [[0, .3], [A[4] + 4.8, -.9], [A[5], .9], [A[6], .3], [E[6] - .1, .9]]), -.1 - .3 * f], bryn: kurve(t, [[0, .8], [A[5], .4], [A[6], -.1]]), ro: t < A[4] ? 'glis' : 'smil', aapen: t < A[4] ? .6 : v(t) * .9 }) });
    S.merke(g, t, A[5] + 1.4, A[6] - .3, 'Vesuv', 1330, 250, { px: 130, farge: '#e8432e' }); varsel(g, 48, 44, 'POMPEII, ÅR 79');
    return { lys: [1300, 120] };
}
const K3 = kamera([[45, 960, 690, 1], [A[8] - .2, 960, 690, 1], [E[8] - 1.1, 2330, 690, 1], [A[9] - .6, 2330, 690, 1], [A[9] + 3.6, 1650, 900, .6], [79, 1650, 900, .6]]);
function veggen(g, t) {
    const V = S.vegg(); med(g, K3(t), () => { g.drawImage(V, 0, 0); // svar og hjerter spretter opp, som i et kommentarfelt
        for (let i = 0; i < 16; i++) { const a = sprettA(t, A[10] + 1 + i * .13); if (a > 0) ved(g, 240 + (i % 8) * 390 + til(i) * 120, i < 8 ? 300 + til(i + 3) * 160 : 1020 + til(i + 5) * 170, a * 1.5, .06 * sin(t * 2 + i), (q) => { flate(q, 'M-74,-50 h148 q18,0 18,18 v60 q0,18 -18,18 h-96 l-30,34 l0,-34 h-22 q-18,0 -18,-18 v-60 q0,-18 18,-18 Z', '#fff', { w: 8 }); if (i % 3) strek(q, 'M-46,-16 h90 M-46,14 h58', 10, '#8a7f96'); else flate(q, 'M0,34 C-46,4 -42,-32 -18,-32 C-6,-32 0,-22 0,-14 C0,-22 6,-32 18,-32 C42,-32 46,4 0,34 Z', '#e8432e', { w: 6 }); }); } }, ...S.VEGG);
    const ned = 1 - myk(A[9] - .4, A[9] + 2.4, t), dx = mix(-190, -120, ned);
    ved(g, 960 + dx, 1080, mix(.72, .92, ned), 0, (q) => { q.translate(-960, -1080); S.selfie(q, t, { dx: -330, dy: 150, nikk: nikk(t), arm: true, hode: fjes(t, { vri: kurve(t, [[0, .5], [A[8], .85], [E[8], .2], [A[10] + .6, .6]]), blikk: [kurve(t, [[0, .6], [A[7] + 1.2, 1], [E[8], .1], [A[10], .1], [A[10] + 1, 1]]), -.3], bryn: kurve(t, [[0, .9], [A[9], .3], [A[10], .8]]), ro: t > A[10] ? 'glis' : 'smil', aapen: v(t) > .1 ? v(t) * .9 : .35 }) }); });
    const a = A[8]; for (const [s, x0, x1, b, f] of [['kjærlighet', .9, 2.2, 1000, '#e8432e'], ['vitser', 2.25, 3.05, 1100, '#ff7a4d'], ['dikt', 3.1, 3.7, 1200, '#2fa39a'], ['fornærmelser', 3.75, 5.0, 1240, '#7a3f8f'], ['valgkamp', 5.4, 8.6, 1010, '#e8432e']]) S.merke(g, t, a + x0, a + x1, s, b, 250, { px: 116, farge: f });
    S.merke(g, t, A[9] + 3.7, E[10] - 1.5, 'over 11 000', 1230, 210, { px: 190, font: 'Anton', farge: '#ffd23c', kant: 34, kantfarge: '#221a2b' }); varsel(g, 48, 44, 'POMPEII, ÅR 79');
    return { lys: [1300, 120] };
}
const sprettA = (t, a) => S.sprett((t - a) / .35), HANE = [1545, 270, 2], ENDER = [430, 280, 1.9], VID = [960, 540, 1];
const K4 = kamera([[74, ...VID], [E[12] + .2, ...VID], [A[13] + .7, ...HANE], [A[13] + 1.9, ...HANE], [A[13] + 3.1, ...ENDER], [E[13] - .9, ...ENDER], [A[14] + .6, ...VID], [120, ...VID]]);
const vertFjes = (t, o = {}) => ({ blunk: blunk(t, 1.3), munn: 'smil', bryn: .5, blikk: [-.6, .5], vri: -.3, ...o });
function disken(g, t) {
    med(g, K4(t), () => S.disk(g, t, { hopp: ORD.map((o) => Math.max(0, sin(kl((t - o) / .5) * Math.PI))), vert: { nikk: .03 * sin(t * 1.1), hode: vertFjes(t) } }));
    S.merke(g, t, A[11] + 2.5, A[12] - .1, 'thermopolium', 1130, 470, { px: 130, farge: '#2fa39a' });
    // merkelappene, som til slutt flyr ned i samme skål
    const ned = myk(A[15] + .1, A[15] + 1.2, t); ['and', 'gris', 'geit', 'fisk', 'snegler'].forEach((n, i) => { const k = sprettA(t, ORD[i]) * (1 - .8 * ned); if (k > .01 && ned < .99) ved(g, mix(S.KX(i), 960, ned), mix(470, 960, ned) - 200 * sin(ned * Math.PI), k, ned * 2 * (i % 2 ? 1 : -1), (q) => merketekst(q, n, 0, 0, { px: 88, r: (i % 2 ? 1 : -1) * .05, kant: 22 })); });
    const opp = myk(E[15] - .1, A[16] + .5, t), borte = Math.max(myk(E[12] + .1, A[13] + .5, t) * (1 - myk(E[13] - .8, A[14] + .5, t)), opp);
    const pek = mellom(t, A[12] + .8, A[12] + 3.3, .5); if (pek > 0) { const x = 480 + 40 * sin(t * 1.4), y = 980 - 210 * pek; erme(g, `M330,1130 C380,1100 ${x - 60},${y + 190} ${x},${y + 60}`, 100); ved(g, x, y + 50, .95, .35, (q) => haand(q, 'pek', T.hud, T.skygge)); }
    if (borte < 1) S.hjorne(g, t, { dy: 640 * borte, nikk: nikk(t), hode: fjes(t, { vri: kurve(t, [[0, .1], [A[11] + 2, .7], [A[12], .2], [A[12] + 1, .8], [E[13], .2], [ORD[0], .6], [A[15], .1]]), blikk: [kurve(t, [[0, .1], [A[12] + 1, .9], [E[13], .1], [ORD[0], .9], [A[15], .1]]), -.35], bryn: kurve(t, [[0, .9], [A[12], .5], [ORD[4], 1], [A[15], .2]]), ro: t > A[15] ? 'skeptisk' : 'smil' }) });
    if (ned > 0 && opp < 1) ved(g, 960, 1010 + 260 * (1 - ned) + 400 * opp, 1.3, 0, skaal);
    if (opp > 0) smaker(g, t, opp); varsel(g, 48, 44, 'POMPEII, ÅR 79'); return { lys: [900, 200] };
}
const skaal = (q) => { flate(q, 'M-130,-30 C-120,70 120,70 130,-30 Z', '#b9603a', { mork: '#8f4226', w: 9 }); flate(q, ell(0, -30, 130, 32), '#a9552c', { w: 9 }); };
function smaker(g, t, opp) { // Tuva løfter spydet, tygger, tenker, og blir glad
    const b = E[16] + .3, opp2 = myk(E[16] - .4, b, t) * (1 - myk(b + .45, b + 1, t)), tygg = t > b + .3 && t < b + 2.7, glad = t >= b + 2.7;
    S.selfie(g, t, { dy: 1150 * (1 - opp), dx: 100, nikk: nikk(t) + .03 * opp2 + (tygg ? .02 * sin(t * 13) : 0), hode: fjes(t, { vri: .3 - .5 * opp2, blikk: tygg ? [.7 * sin(t * 1.6), -.7] : [.3 - opp2, 0], bryn: tygg ? [-.3, .9] : glad ? 1.1 : [-.2, .8], munn: opp2 > .5 ? 'snakk' : tygg ? (sin(t * 13) > 0 ? 'rolig' : 'skeptisk') : glad ? 'glis' : v(t) > .1 ? 'snakk' : 'skeptisk', aapen: opp2 > .5 ? 1 : glad ? .8 : v(t), oye: glad ? 1.12 : 1 }),
        venstre: (q) => { const x = mix(200, 610, opp2), y = mix(850, 1030, opp2); erme(q, `M350,1040 C240,1080 ${x - 30},${y + 150} ${x - 4},${y + 30}`, 130); ved(q, x, y, 1.25, .08 + .62 * opp2 + .04 * sin(t * 2.3), (r) => { ved(r, 0, -88, 1, .05, sneglespyd); haand(r, 'grep', T.hud, T.skygge); }); } });
}
const K5 = kamera([[108, ...VID], [A[18] - .1, ...VID], [A[18] + 1.7, 1050, 590, 1.45], [E[18] - .1, 1050, 590, 1.45], [A[19] + .9, 600, 680, 1.45], [145, 600, 680, 1.45]]);
function utgraving(g, t) {
    const b = (t - A[18] - 1.6) / 3.6, m = myk(A[19] + 1.5, E[20], t); med(g, K5(t), () => { S.grav(g, t, { borst: kl(b, 0, 1.1), borster: mellom(t, A[17] - 1, E[18] + 1.5), blunk2: blunk(t, 2) }); S.hjorne(g, t, { dx: 40 + 160 * myk(A[19], A[19] + 1.2, t), dy: -90 * myk(A[19], A[19] + 1.2, t), nikk: nikk(t) - .05 * myk(E[20], E[20] + .6, t), hode: fjes(t, { alvor: t > A[19] + 2, ro: t > E[18] ? 'rolig' : 'smil', vri: kurve(t, [[0, .1], [A[18], .8], [A[19], .1], [E[20], -.5]]), blikk: [kurve(t, [[0, 0], [A[18], 1], [A[19], 0], [E[20], -.6]]), kurve(t, [[0, 0], [E[20], -.9]])], bryn: kurve(t, [[0, .5], [A[19], .9], [A[19] + 2, .1]]), sving: .2 * sin(t * 1.2) }) }); });
    S.merke(g, t, A[18] + .3, A[18] + 2.4, '2020', 1130, 170, { px: 190, font: 'Anton', farge: '#ffd23c', kant: 34, kantfarge: '#221a2b' });
    g.fillStyle = `rgba(40,30,80,${.3 * m})`; g.fillRect(0, 0, W, H); return { lys: [900, 120, 'rgba(255,240,200,.6)'], vignett: '#a998a8' };
}
const K6 = kamera([[130, 1000, 540, 1], [E[23] + 2.1, 1000, 540, 1], [A[24] + 1.8, 2830, 560, 1.03], [A[25] - 1, 2830, 560, 1.03], [A[25] + 1.6, 3040, 595, 1.6], [185, 3040, 595, 1.6]]);
function vulkanen(g, t) {
    med(g, K6(t), () => S.fjellet(g, t, { utbrudd: t - TOPP, strom: t - STROM, morke: myk(TOPP + 1.6, TOPP + 8, t), skriver: myk(A[25] - .5, A[25] + 1, t) }), ...S.BUKT); const b = kl((t - TOPP) / 1.4); if (b > 0 && b < 1) { g.save(); g.globalAlpha = .3 * (1 - b); strek(g, ell(800, 250, 1500 * b), 40, '#fff1d6'); g.restore(); }
    return { lys: [840, 260, 'rgba(255,214,160,.5)'], vignett: '#a08fae' };
}
const K7 = kamera([[170, 1450, 760, .72], [A[27] - .2, 1450, 760, .72], [A[27] + 1.3, 470, 1040, 1.3], [A[27] + 2, 560, 1040, 1.3], [A[27] + 3.2, 1250, 1040, 1.3], [A[27] + 4, 1330, 1040, 1.3], [E[27] - .1, 2262, 1050, 1.35], [E[27] + 1, 2262, 1050, 1.35], [E[27] + 3.4, 2272, 1036, 2.27], [200, 2272, 1036, 2.27]]);
function asken(g, t) {
    const a = A[27]; med(g, K7(t), () => S.snitt(g, t, { aske: myk(A[26] - 2, A[26] + 2.4, t), tid: myk(A[26] + 2.6, A[26] + 5.2, t), regn: 1 - myk(A[26] + 1.5, A[26] + 3, t), maal: myk(A[26] + 2.4, A[26] + 3.4, t) * (1 - myk(a - .3, a + .4, t)), lys: [mellom(t, a + .9, a + 2.6), mellom(t, a + 2.3, a + 4.2), myk(a + 4, a + 4.6, t)] }), ...S.SNITT);
    S.merke(g, t, A[26] + 3.1, a - .1, '6-7 meter', 1560, 470, { px: 120, farge: '#e8432e' }); return { lys: [960, 100, 'rgba(255,236,200,.5)'], vignett: '#b9a8b4' };
}
const K8 = kamera([[180, ...VID], [A[29] - .2, ...VID], [E[29] + 1.5, 1000, 420, 1.42], [225, 1000, 420, 1.42]]);
function minnet(g, t) {
    const tb = myk(A[29] + 5.6, A[29] + 6.8, t); med(g, K8(t), () => S.disk(g, t, { vert: { nikk: .03 * sin(t * 1.1) - .06 * tb, tilbud: tb, hode: vertFjes(t, { bryn: .5 + .5 * tb, munn: tb > .3 ? 'glis' : 'smil', aapen: .25 }) } }));
    S.hjorne(g, t, { nikk: nikk(t), dx: 60 * myk(A[29], E[29], t), hode: fjes(t, { alvor: true, ro: t > E[29] ? 'smil' : 'rolig', vri: kurve(t, [[0, .1], [A[29] + 3, .8], [A[30] - .3, 0]], .8), blikk: [kurve(t, [[0, 0], [A[29] + 3, 1], [A[30] - .3, 0]], .8), kurve(t, [[0, 0], [A[29] + 3, -.7], [A[30] - .3, 0]], .8)], bryn: .35, sving: .15 * sin(t) }) });
    g.save(); g.globalCompositeOperation = 'soft-light'; g.fillStyle = 'rgba(255,170,70,.4)'; g.fillRect(0, 0, W, H); g.restore(); return { lys: [1300, 100, 'rgba(255,206,120,.9)'], vignett: '#a98f98' };
}
const HJEM = E[30] + .5;
function tilbake(g, t) { const s = t - HJEM - 2; med(g, [960, 540, 1], () => S.kjokken(g, t, { tall: '2026', lys: 1 - .85 * myk(1, 2, s), virvel: t, nikk: .02 * sin(t * 1.6) - .04 * myk(1.4, 2, s), vink: 0, arm: 0, trykk: 0, spyd: true, hode: fjes(t, { vri: kurve(s, [[-9, .6], [1.1, .85]]), blikk: [kurve(s, [[-9, .4], [1.1, 1]]), .1], bryn: .6, ro: 'smil' }) })); return { lys: [1290, 640, 'rgba(170,255,235,.5)'], vignett: '#8f7fae' }; }

// ---------- overgangene ----------
const POMP = E[3] + 4.1, VEGGEN = E[6] + .9, DISKEN = E[10] + .9, BORST = E[16] + 4.4, OPP = E[20] + .9, ASKE = E[25] + .8, MINNE = E[27] + 2.1;
function til_(i, fn, t) { const [c, g] = lag[i]; g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, W, H); g.save(); const f = fn(g, t); g.restore(); kamerafilter(g, f); return c; }
const sving = (fra, ny, t, a, d, x, y) => { const s = myk(0, 1, (t - a) / d); if (s <= 0) return u.drawImage(til_(0, fra, t), 0, 0); if (s >= 1) return u.drawImage(til_(0, ny, t), 0, 0); u.drawImage(til_(0, fra, t), -x * W * s, -y * H * s); u.drawImage(til_(1, ny, t), x * W * (1 - s), y * H * (1 - s)); };
/** Virvelen vokser, fyller bildet og åpner seg mot neste sted. m: når den dekker alt. */
const reise = (fra, ny, t, m) => { if (t < m) { u.drawImage(til_(0, fra, t), 0, 0); S.virvel(u, t, myk(m - 1, m, t) ** 1.5); return; } const h = myk(m + .5, m + 1.9, t); if (h >= 1) return u.drawImage(til_(0, ny, t), 0, 0); S.virvel(u, t, 1); if (h > 0) { const z = 1.7 - .7 * h; u.save(); u.beginPath(); u.ellipse(960, 540, 1150 * h, 1150 * h, 0, 0, 7); u.clip(); u.translate(960 * (1 - z), 540 * (1 - z)); u.scale(z, z); u.drawImage(til_(0, ny, t), 0, 0); u.restore(); strek(u, ell(960, 540, 1150 * h), 26, '#effff8'); } };
export function tegn(t) {
    u.setTransform(1, 0, 0, 1, 0, 0); u.globalAlpha = 1;
    if (t < VEGGEN - 1) reise(hjemme, gata, t, POMP - .1);
    else if (t < DISKEN - 1) sving(gata, veggen, t, VEGGEN, 1.7, 1, 0);
    else if (t < BORST - .5) sving(veggen, disken, t, DISKEN, 1.7, 1, 0);
    else if (t < OPP - .5) { const s = (t - BORST) / 2.1; if (s <= 0) u.drawImage(til_(0, disken, t), 0, 0); else if (s >= 1) u.drawImage(til_(0, utgraving, t), 0, 0); else { // penselen børster fram utgravningen
        const x = mix(-200, W + 260, myk(0, 1, s)), pp = new Path2D(); pp.moveTo(-10, -10); for (let y = -10; y <= H + 10; y += 30) pp.lineTo(x + 40 * sin(y * .02 + 1) + 26 * (til(y) - .5), y); pp.lineTo(-10, H + 10); pp.closePath(); u.drawImage(til_(0, disken, t), 0, 0); u.save(); u.clip(pp); u.drawImage(til_(1, utgraving, t), 0, 0); u.restore();
        for (let i = 0; i < 36; i++) { u.globalAlpha = .5; u.fillStyle = i % 2 ? '#d9c9ac' : '#b9a58a'; u.fill(ell(x + (til(i) - .3) * 260, til(i + 9) * H, 14 + til(i + 4) * 50)); } u.globalAlpha = 1; const y = 540 + 330 * sin(s * 15); ved(u, x + 30, y, 3.2, .1 + .2 * sin(s * 15), (q) => { flate(q, 'M40,-16 L330,-24 L330,24 L40,16 Z', '#d9a15c', { mork: '#b57c3c', w: 5 }); flate(q, 'M20,-46 L60,-34 L60,34 L20,46 Z', '#c9ced2', { w: 5 }); flate(q, 'M26,-46 L-70,-64 C-90,-20 -90,20 -70,64 L26,46 Z', '#f4e3b8', { mork: '#d6bd86', w: 5 }); strek(q, 'M16,-30 L-74,-40 M16,-10 L-80,-12 M16,10 L-80,14 M16,30 L-74,42', 3, '#a98a52'); }); } }
    else if (t < ASKE - 1) sving(utgraving, vulkanen, t, OPP, 2.4, 0, -1);
    else if (t < MINNE - .5) sving(vulkanen, asken, t, ASKE, 2.2, 0, 1);
    else if (t < HJEM - 1.5) { const s = myk(MINNE, MINNE + 1.8, t); if (s < 1) u.drawImage(til_(0, asken, t), 0, 0); if (s > 0) { u.globalAlpha = s; u.drawImage(til_(1, minnet, t), 0, 0); u.globalAlpha = 1; } }
    else reise(minnet, tilbake, t, HJEM + 1);
    const slutt = myk(SLUTT - 1, SLUTT - .1, t) + 1 - myk(0, .5, t + .1); if (slutt > 0) { u.fillStyle = `rgba(20,14,30,${Math.min(1, slutt)})`; u.fillRect(0, 0, W, H); } return ut;
}
