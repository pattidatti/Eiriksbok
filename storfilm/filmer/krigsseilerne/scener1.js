// Replikk 0 til 10: natta på havet, kartet, den britiske havna og dekket. fn(t, 1) tegner det som ligger foran vannet.
import { a, C, T, S, E, O, I, al, inn, ut, mel, paa, kv, kp, klem, myk, bland, sin, cos, PI, rund, boks, bue, n, tilf, KART } from './verktoy.js'; import { P, gang, LIGG } from './folk.js'; import * as X from './ting.js';
export const F0 = ['#33485f', '#22354a', '#3f566d', '#2a3e53'], F1 = ['#26394f', '#1b2c40', '#2f455c', '#20334a'];
const LF = { andre: '#d8c79c', strek: '#8d7a52', norge: '#d8c79c', uk: '#d8c79c', tyskland: '#d8c79c' };
export function sno(t, k = 1, s = 60) { const r = tilf(8); for (let i = 0; i < s; i++) { const x = r() * 2100, y = r() * 1000, v = .6 + r(); const px = (((x - t * 330 * v) % 2100) + 2100) % 2100 - 90, py = (y + t * 210 * v) % 1000 - 20; al(k * (.35 + .4 * r()), () => a.s(`M${n(px)},${n(py)} l-16,10`, C.krem, 3 + 2 * v, { over: 1 })); } }
const isolert = (h) => () => { a.f(boks(-300, -300, 600, 600), h); };
export function natt(t, foran) {
    const be = O(0, 'bensin') - .5, so = O(1, 'soldater') - .5, va = O(1, 'vanlige') - .35, ub = O(1, 'ubåter') - .6, hv = O(1, 'hvorfor') - .1, sv = O(2, 'sover') - .5, ve = O(2, 'redningsvesten') - .3, kr = O(2, 'krigsseilere') - .4, sb = O(0, 'storbritannia') - .5;
    if (!foran) {
        for (const [x, y, s, i] of [[230, 610, .2, 0], [640, 596, .16, 1], [1130, 604, .18, 0], [1500, 592, .15, 1], [1820, 610, .2, 0]]) (i ? X.lasteskip : X.tanker)(x + t * 5, y + 6, s, t + x, { f: F1, flagg: 0, royk: 0, pipe: F1[3] });
        X.tanker(bland(640, 1010, myk(-1, S(2), t)), 700, 1.12, t, { f: F0, pipe: '#5d2a2a', tank: myk(be, be + .5, t) * (1 - myk(so - .4, so + .3, t)), r: .012 * sin(t * .8) });
        return;
    }
    const u = myk(ub, ub + 4, t); if (t > ub) { X.ubat(bland(2350, 1330, u) - 40 * myk(hv, E(2) + 3, t), 960, .92, t, {}); for (let i = 0; i < 3; i++) { const q = ((t * .5 + i / 3) % 1); if (t > ub + 2 && t < sv + 1) al(.5 * (1 - q), () => a.s(`M${n(960 - 260 * q)},${n(860 - 60 * q)} Q${n(930 - 330 * q)},960 ${n(960 - 260 * q)},${n(1050 + 60 * q)}`, C.skum, 5, { over: 1 })); } }
    sno(t, 1 - .6 * myk(sv, sv + .5, t));
    const s0 = paa(t, .7, sb - .1); if (s0 > 0) { X.skilt(370, 150 - 300 * (1 - s0), 1, 'ATLANTERHAVET', C.krem, C.natt, 84, -.02); const s1 = paa(t, 1.3, sb - .1); if (s1 > 0) X.skilt(370, 268, s1, 'ANDRE VERDENSKRIG', C.rust, C.krem, 50, .01); }
    // kartet i skipsvinduet: her er vi, og dit skal vi
    X.koie(360, 270, 205, paa(t, sb, va - .3), () => { a.f(boks(-300, -300, 600, 600), '#2b6377'); X.kart(-50, 50, .42, { ...LF, uk: C.gull }); const r = myk(sb + .3, be + .4, t), A = [-165, 70], B = [98, -8]; a.g.save(); a.g.setLineDash([12, 10]); a.s(`M${A} Q-40,-30 ${n(bland(A[0], B[0], r))},${n(bland(A[1], B[1], r) - 34 * sin(PI * r))}`, C.krem, 5, { over: 1 }); a.g.restore(); X.smaaskip(-62, 14, 1.5, C.rust); X.skilt(40, 112, .62, 'STORBRITANNIA', C.gull, C.natt, 52); });
    // folkene om bord
    [['kokk', 390, va - .1, 1], ['gutt', 800, va + .25, 1], ['maskin', 1210, va + .6, -1]].forEach(([w, x, t0, v], i) => X.koie(x, 265, 165, paa(t, t0, sv - .25 + i * .05), () => { a.f(boks(-200, -200, 400, 400), ['#3e5a66', '#54606b', '#5a4a3c'][i]); a.s(`M-200,${-70 + i * 20} H200 M${-110 + 90 * i},-200 V200`, 'rgba(10,17,31,.35)', 14); P(w, -10, 960, .76, t, { vend: v, glad: t > hv ? -.3 : .4, blikkY: t > hv ? 1 : 0, bryn: t > hv ? .5 : 0, nikk: t > hv ? .12 : 0, trist: t > hv ? 1 : 0 }); }));
    // skroget åpner seg: lugaren der de sover
    const k = paa(t, sv, S(3) - .4); if (k > 0) { const D = boks(-560, -260, 1120, 520, 30); I(960, 350, k, .012 * sin(t * 1.1), () => { a.f(boks(-586, -286, 1172, 572, 44), C.gra3, { mork: C.natt, d: [8, -10] }); a.i({ klipp: D }, () => {
        a.f(D, '#4c4436', { sk: [0, 260, 0, -200, .7] }); for (let i = 0; i < 9; i++) a.s(`M${-520 + i * 130},-260 V260`, '#3a3429', 6); const lx = 80 * sin(t * 1.1); a.s(`M60,-260 L${n(60 + lx * .3)},-170`, C.natt, 5); a.f(rund(60 + lx * .3, -156, 20), C.gull); a.spray(D, [60 + lx * .4, -150, 460, .5], 1);
        for (const [y, w, f, i] of [[-20, 'styr', '#5d6b78', 0], [200, 'gutt', '#7a5a44', 1]]) { a.f(boks(-520, y - 6, 560, 26, 4), C.tre, { mork: C.tre2, d: [0, -9] }); a.f(boks(-510, y - 56, 120, 48, 20), C.krem, { mork: C.krem2, d: [0, -10] }); P(w, 60, y - 52, .41, t, { r: -PI / 2, bein: LIGG, blunk: 1, glad: 0, nikk: .1, uten: 0, h: [[-60, -190], [120, -160]] }); const q = 5 * sin(t * 1.5 + i); a.f(`M-150,${n(y - 92 - q)} C-60,${n(y - 116 - q)} 20,${n(y - 104)} 44,${y - 84} V${y - 6} H-150Z`, f, { mork: C.natt, d: [6, -10], sk: [0, y, 0, y - 90, .5] }); } a.s('M-526,-150 V250 M46,-150 V250', C.gra2, 16);
        a.f(boks(140, 150, 90, 100, 6), C.tre2); X.lem; const sg = .16 * sin(t * 1.3) + .3 * mel(t, ve, ve + .6) * sin(t * 9); I(360, -190, 1.1 + .22 * mel(t, ve, kr, .4), sg, () => { a.s('M0,-20 V26', C.krem2, 7); for (const q of [-100, 12]) { a.f(boks(q, 24, 88, 210, 18), '#c9702f', { mork: '#8b4720', d: [10, -8], ly: [q + 60, 60, 80, .4] }); a.s(`M${q},96 h88 M${q},160 h88`, '#8b4720', 7); } a.s('M-14,80 H14 M-14,150 H14', C.krem, 9); }); a.f(rund(360, -212, 10), C.gull2); }); a.s(D, C.natt, 8); }); }
    const q = paa(t, kr, S(3) - .4); if (q > 0) X.skilt(960, 700 + 300 * (1 - q), q, 'KRIGSSEILERE', C.gull, C.natt, 120, -.015);
}
// ---------- 3-6 kartet, heist mellom to master
const KX = 1080, KY = 665, KS = 1.05, pk = ([x, y]) => [KX + x * KS, KY + y * KS];
const FLAATE = (() => { const r = tilf(21), U = []; const sone = [[-420, 60, 330, 150, 26], [60, 170, 150, 110, 8], [-760, 170, 130, 130, 7], [40, -230, 170, 70, 7], [330, 260, 40, 20, 0], [-250, -130, 200, 60, 8]]; for (const [x, y, b, h, k] of sone) for (let i = 0; i < k; i++) U.push([x + (r() - .5) * 2 * b, y + (r() - .5) * 2 * h, r()]); return U; })();
export function kart(t, foran) {
    if (foran) return; const ap = O(3, 'april') - .9, ty = O(3, 'tyskland') - .3, no = O(3, 'norge') - .3, ta = O(3, 'tapt') - .5, sk = O(4, 'over') - .3, q0 = S(5) - .2, til = O(5, 'norge') - .3, td = O(5, 'tyskland') - .2, ut0 = O(5, 'utenfor') - .5, ka = O(5, 'alle') - .3, nei = O(5, 'nei') - .15, re = O(6, 'regjeringen') - .3, fl = O(6, 'flyktet') - .3, lo = O(6, 'london') - .2, sa = O(6, 'samler') - .3, nt = O(6, 'nortraship') - .4, st = O(6, 'største') - .4;
    const V0 = [80, 60, 1760, 860], sv = 10 * sin(t * .9); for (const x of [56, 1864]) a.f(boks(x - 15, -40, 30, 1140, 4), C.tre2, { mork: C.tre3, d: [8, 0] }); a.s('M56,70 L90,66 M1864,70 L1830,66', C.krem2, 8);
    const D = `M80,60 Q960,${n(84 + sv)} 1840,60 L${n(1846)},900 Q960,${n(930 + sv)} 74,900Z`; a.f(D, C.krem, { mork: C.krem2, d: [-8, -10] }); const inn_ = `M108,92 Q960,${n(114 + sv)} 1812,92 L1816,872 Q960,${n(900 + sv)} 104,872Z`; a.f(inn_, '#2b6377', { ly: [900, 400, 900, .12] });
    a.i({ klipp: inn_ }, () => {
        for (let i = 0; i < 9; i++) a.s(`M${100 + i * 220},60 V940 M60,${120 + i * 110} H1860`, '#36718a', 2);
        const ned = myk(ta, ta + .9, t); X.kart(KX, KY, KS, { ...LF, tyskland: t > ty ? C.rust : LF.andre, norge: t > no ? '#f3d391' : LF.andre, uk: t > lo ? C.gull : LF.andre }); if (ned > 0) a.i({ x: KX, y: KY, s: KS }, () => { const [x, y] = [590, -200]; a.i({ klipp: rund(x, y, 700 * ned) }, () => a.f(KART.land.norge, C.rust2)); });
        // angrepet
        const v = myk(no, no + .8, t) * (1 - myk(sk - .3, sk, t)); if (v > 0) for (const [p, q, h] of [[[560, -238], [488, -352], 30], [[540, -230], [402, -372], 60], [[552, -236], [430, -470], 90]]) { const P0 = []; for (let i = 0; i <= 14; i++) { const u = (i / 14) * v; P0.push(pk(bue(p, q, u, -h * .4).map((z, j) => (j ? z : z - h * sin(PI * u) * .6)))); } a.s(X.strek(P0), C.natt, 15); const [x, y] = P0.at(-1), [x2, y2] = P0.at(-3); I(x, y, 1, Math.atan2(y - y2, x - x2), () => a.f('M-8,-26 L34,0 L-8,26Z', C.natt)); }
        // skipene ute på havet
        const L = pk(KART.S.london); FLAATE.forEach(([x, y, r], i) => { const k = inn(t, sk + 1.6 * (i / FLAATE.length), .4); if (k <= 0) return; const [px, py] = pk([x, y]), g = t > sa ? .55 * myk(sa + r * .8, sa + 2.6 + r, t) : 0, w = t > q0 && t < sa ? 0 : 0; const mx = bland(px, L[0] - 60, g) + 8 * sin(t * .7 + i) + w, my = bland(py, L[1] + 40, g) + 5 * sin(t * 1.6 + i); X.smaaskip(mx, my, 1.25 * k * (t > nei && t < nei + .5 ? 1.35 : 1), t > sa ? C.gull : C.krem); });
        // Quisling vil ha dem inn. Pilene peker dit
        for (const [t0, y, f] of [[til, 300, C.rust2], [td, 430, C.rust], [ut0, 560, C.gra3]]) { const k = paa(t, t0, nei + .1); if (k > 0) { const P0 = []; for (let i = 0; i <= 12; i++) P0.push([bland(700, 1130, i / 12 * k), bland(500, y, i / 12 * k)]); a.g.save(); a.g.setLineDash([26, 16]); a.g.lineDashOffset = -t * 60; a.s(X.strek(P0), C.krem, 10, { over: 1 }); a.g.restore(); } }
        for (let i = 0; i < 4; i++) { const u = (t * .45 + i / 4) % 1; if (t > q0 + .8 && t < nei) al((1 - u) * .8, () => a.s(rund(...pk(KART.S.oslo), 30 + 620 * u), C.krem, 6, { over: 1 })); }
        // flukten til London
        const f = myk(fl, lo + .3, t); if (f > 0) { const p = pk(KART.S.norge), P0 = []; for (let i = 0; i <= 16; i++) { const u = (i / 16) * f; P0.push(bue([p[0] - 40, p[1]], L, u, -10).map((z, j) => (j ? z : z - 90 * sin(PI * u)))); } a.g.save(); a.g.setLineDash([14, 12]); a.s(X.strek(P0), C.krem, 8, { over: 1 }); a.g.restore(); X.smaaskip(...P0.at(-1), 2, C.rust); }
        if (t > lo) { const k = inn(t, lo, .4); a.f(rund(...L, 16 * k), C.rust); a.s(rund(...L, 28 * k + 8 * sin(t * 4)), C.krem, 5, { over: 1 }); }
        T('AMERIKA', 330, 600, 46, '#8d7a52'); T('ATLANTERHAVET', 850, 800, 54, '#6fa3ae', 'Anton', { sperr: 10 });
    });
    const k0 = paa(t, ap, sk - .2); if (k0 > 0) X.kalender(330, 330 - 500 * (1 - k0), 1.25, 'APRIL 1940', '9', -.04, 210);
    const nn = paa(t, no, q0 - .1); if (nn > 0) X.skilt(t > ta + .4 ? 1290 : 1400, 210, .8 * nn, t > ta + .4 ? 'NORGE OKKUPERT' : 'NORGE', t > ta + .4 ? C.rust2 : C.krem, t > ta + .4 ? C.krem : C.natt, 64); const tt = paa(t, ty, q0 - .1); if (tt > 0) X.skilt(1690, 590, .75 * tt, 'TYSKLAND', C.rust, C.krem, 60);
    const o = paa(t, sk + .1, q0 - .1); if (o > 0) X.skilt(560, 190 - 300 * (1 - o), 1, 'OVER 800 SKIP', C.gull, C.natt, 118, -.02);
    // Quisling og de tre kapteinene
    const qx = paa(t, q0, nei + .7, .6); if (qx > 0) { I(0, 700 * (1 - qx), 1, 0, () => { P('quis', 1700, 1100, .66, t, { vend: -1, glad: t > nei ? -.9 : -.1, bryn: t > nei ? 1 : -.7, munn: t < ka ? .35 + .35 * sin(t * 13) : .1, blikk: .8, h: [[-100, -240], t < ka ? [270, -500 + 16 * sin(t * 5)] : [200, -300]], ht: ['neve', t < ka ? 'apen' : 'neve'] }); X.skilt(1650, 890, .9, 'VIDKUN QUISLING', C.natt, C.krem, 52); }); }
    for (const [t0, y, tx, f] of [[til, 300, 'NORGE', C.rust2], [td, 430, 'TYSKLAND', C.rust], [ut0, 560, 'UTENFOR KRIGEN', C.gra3]]) { const k = paa(t, t0, nei + .1); if (k > 0) X.skilt(1290, y, k * .85, tx, f, C.krem, 58, (t > nei ? .1 : 0)); }
    [['kapt', 330, 1], ['kapt2', 640, 1], ['kapt3', 930, 1]].forEach(([w, x, v], i) => { const k = paa(t, ka + i * .16, re - .1 + i * .06, .5); if (k <= 0) return; const r = t > nei ? .16 * sin((t - nei) * 15) * Math.exp(-(t - nei) * 1.4) : 0; P(w, x, 1190 + 860 * (1 - k), .76, t, { vend: v, glad: t > nei ? -.4 : .1, bryn: t > nei ? -.9 : .3, blikk: t > nei ? .1 + r * 5 : .9, nikk: r, munn: t > nei && t < nei + .4 ? .8 : 0, h: [[-70, -210], [90, -230]], ht: ['neve', 'neve'] }); const s = inn(t, nei + i * .1, .25); if (s > 0) X.skilt(x + 10, 815, s, 'NEI', C.rust, C.krem, 110, -.08 + i * .07); });
    // regjeringen i London, og rederiet
    const rk = paa(t, re, nt - .1); if (rk > 0) X.skilt(1090, 330 - 440 * (1 - rk), .9, 'NORGES REGJERING', C.krem, C.natt, 60, .01); const lk = paa(t, lo, nt - .1); if (lk > 0) X.skilt(1090, 440, .9 * lk, 'I LONDON', C.gull, C.natt, 60, -.01);
    const nk = inn(t, nt, .5); if (nk > 0) { X.skilt(760, 270 - 460 * (1 - nk), 1, 'NORTRASHIP', C.natt, C.gull, 170, -.015); const s = inn(t, st, .4); if (s > 0) X.skilt(780, 430, s, 'VERDENS STØRSTE REDERI', C.rust, C.krem, 64, .012); }
}
// ---------- 7-8 en britisk havn
function maaler(x, y, k, s) { I(x, y, s, 0, () => { a.f(rund(8, 10, 172), 'rgba(6,10,20,.4)'); a.f(rund(0, 0, 170), C.krem, { mork: C.krem2, d: [8, -10] }); a.s(rund(0, 0, 168), C.natt, 14); for (let i = 0; i <= 8; i++) { const v = PI * (1 + i / 8); a.s(`M${n(118 * cos(v))},${n(118 * sin(v))} L${n(142 * cos(v))},${n(142 * sin(v))}`, i < 2 ? C.rust : C.natt, 9); } T('BENSIN', 0, 92, 62, C.natt, 'Anton'); const v = PI * (1 + klem(k, .02, 1)); a.s(`M0,10 L${n(112 * cos(v))},${n(10 + 112 * sin(v))}`, C.rust, 13); a.f(rund(0, 10, 18), C.natt); }); }
export function havn(t, foran) {
    const ta = O(7, 'tankskip') - .4, ol = O(7, 'olje') - .4, ut0 = O(7, 'uten') - .1, fl = O(7, 'fly') - .2, kr = O(7, 'krigsskipene') - .3, de = O(8, 'derfor') - .2, vi = O(8, 'viktigste') - .5, he = O(8, 'hjelpe') - .3;
    const niv = kv(t, [[0, .15], [ol + .3, .9], [ut0, .02], [de + .3, 1]], 1.1), gaar = t < ut0 + .3 || t > de + .9;
    if (!foran) {
        for (const [x, h, b] of [[60, 250, 200], [250, 330, 170], [440, 230, 220], [690, 290, 150]]) { a.f(boks(x, 760 - h, b, h), '#75604f', { sk: [0, 760, 0, 760 - h, .5] }); a.f(`M${x - 10},${760 - h} L${x + b / 2},${690 - h} L${x + b + 10},${760 - h}Z`, '#5b4a40'); for (let i = 0; i < 4; i++) a.f(boks(x + 24 + (i % 2) * 70, 790 - h + Math.floor(i / 2) * 80, 34, 44), '#c79a62'); }
        // krigsskipet bak
        const kx = t > vi ? 1240 + 60 * (t - vi) + 26 * (t - vi) ** 2 : 1240; X.krigsskip(kx, 800, .82, t, { royk: gaar ? 1 : 0, f: gaar ? undefined : ['#55606a', '#3f4952'] });
        const tx = bland(2700, 1450, myk(S(7) - 2.2, ta + 1.6, t)); X.tanker(tx, 880, .98, t, { tank: myk(ta + .4, ta + 1, t) * (1 - .85 * myk(ut0 - .3, ut0 + .3, t)) + .85 * myk(de, de + .6, t), royk: 1 });
        // kaia med flyet
        a.f('M-190,812 H880 V1100 H-190Z', '#8b8272', { mork: '#6a6253', d: [0, -16], sk: [0, 1080, 0, 850, .7] }); for (let i = 0; i < 8; i++) a.s(`M${-60 + i * 116},828 V1080`, '#6a6253', 5); for (const x of [780, 850]) X.pull(x, 826, .8);
        const tk = O(8, 'skipene') - .4, u = klem((t - tk) / 3.6), fx = 330 + 2100 * u ** 2.2, fy = 716 - 640 * myk(.3, 1, u); X.fly(fx, fy, 1.05, t, { hjul: u < .5, prop: t < ut0 + .4 ? 1 : t < fl + .5 ? .32 : t < de + .7 ? .0001 : 1, r: -.2 * myk(.3, .6, u) + (gaar && u < .3 ? .004 * sin(t * 50) : 0) });
        const pil = t > ut0 + .3 && t < de + .4; P('sold', 660, 842, .3, t, { vend: -1, glad: pil ? -.6 : .7, bryn: pil ? .8 : 0, h: pil ? [[-270, -330], [270, -330]] : t > tk ? [[-60, -200], [210, -680 + 40 * sin(t * 9)]] : [null, null] });
        // slangen fra skipet
        const s = myk(de, de + .7, t); if (s > 0) { const P0 = []; for (let i = 0; i <= 24; i++) { const q = (i / 24) * s; P0.push([bland(1010, 450, q), bland(800, 740, q) - 90 * sin(PI * q) + 10 * sin(q * 9 + t * 5)]); } if (u < .05) { a.s(X.strek(P0), C.natt, 20); a.s(X.strek(P0), C.gull, 9); } }
        // tønnene ruller i land
        for (let i = 0; i < 5; i++) { const q = klem((t - ol - i * .22) / 1.3), w = ut(t, ut0 + i * .08, .4); if (q > 0 && w < 1) { const x = bland(930, 160 + i * 96, q); a.i({ x, y: 850 + 20 * (i % 2), s: .66 * (1 - w), r: 0 }, () => { a.i({ x: 0, y: -80 * (1 - klem(q * 1.02 - .9) * 10 * 0), r: q < 1 ? -9 * (1 - q) : 0 }, () => X.fat(0, 80, 1)); }); } }
    } else {
        const k = paa(t, ta, vi - .1); if (k > 0) X.skilt(1440, 210 - 330 * (1 - k), 1, 'TANKSKIP', C.krem, C.natt, 100, .015);
        const m = inn(t, ol - .3, .5); if (m > 0) maaler(765, 215, niv + .02 * sin(t * 9) * (niv > .1 ? 1 : .3), m * 1.05);
        const b = paa(t, S(7) - 1.6, vi - .2, .5); if (b > 0) X.skilt(300, 130 - 300 * (1 - b), .86, 'STORBRITANNIA', C.gull, C.natt, 76, -.02);
        const h = inn(t, vi, .5); if (h > 0) X.skilt(1420, 190, h, 'NORGES VIKTIGSTE HJELP', C.gull, C.natt, 68, -.015);
    }
}
// ---------- 9-10 dekket og brevet
const MANN = [['kapt', 170, .43, 1], ['kokk', 410, .4, 1], ['vest', 640, .44, 1], ['maskin', 1270, .42, -1], ['telegraf', 1470, .39, -1], ['kina', 1660, .4, -1], ['styr', 1850, .44, -1]];
export function dekk(t, foran) {
    const tu = O(9, 'rundt') - .3, un = O(9, 'unge') - .5, ma = O(9, 'måneder') - .6, nu = O(9, 'nå') - .2, hj = O(9, 'hjem') - .5, br = S(10) - .3, al0 = O(10, 'aldri') - .5, no = O(10, 'noen') - .3, fa = O(10, 'familien') - .3, le = O(10, 'lever') - .1, kr = O(10, 'krigen') - .2, fe = O(10, 'fem') - .4;
    if (!foran) {
        const g = 7 * sin(t * .95); I(960, 600 + g, 1, .008 * sin(t * .8), () => { a.i({ x: -960, y: -600 }, () => {
            a.f('M40,-60 L70,560 H430 L400,-60Z', C.rust2, { mork: '#561d18', d: [26, 0], sk: [40, 0, 330, 0, .6] }); a.f('M46,60 H410 V150 H50Z', C.krem2); a.f(boks(-200, 470, 800, 420), C.gra, { mork: C.gra2, d: [20, 0], sk: [0, 880, 0, 560, .6] }); for (let i = 0; i < 3; i++) { a.f(rund(60 + i * 180, 590, 44), C.gra3); a.f(rund(60 + i * 180, 590, 33), C.natt); } a.f('M1700,860 V500 C1700,420 1760,390 1830,390 H1870 V520 H1810 V860Z', C.gra, { mork: C.gra2, d: [16, 0] }); a.f('M1846,380 h40 v150 h-40Z', C.rust);
            a.f('M-300,850 H2300 V1200 H-300Z', C.gra3, { mork: '#2a3542', d: [0, -26], sk: [0, 1080, 0, 880, .6] }); for (let i = 0; i < 26; i++) a.f(rund(-120 + i * 90, 960, 5), '#2a3542');
            a.s('M-300,700 H640 M1240,700 H2300 M-300,770 H640 M1240,770 H2300', C.krem2, 7); for (const x of [30, 230, 430, 640, 1240, 1450, 1660, 1870]) a.s(`M${x},700 V852`, C.krem2, 9);
            // mannskapet
            MANN.forEach(([w, x, s, v], i) => { const [gx, gf] = gang(t, x, x + (x < 960 ? -1100 : 1100), br - .2 + (i % 3) * .3, br + 3.4 + (i % 3) * .3, .5); if (t < br + 4) P(w, gx, 905 + (i % 2) * 14, s, t, { vest: i % 3 === 1, gaa: gf, vend: gf !== undefined ? (x < 960 ? -1 : 1) : v, glad: t > nu ? -.5 : .5, trist: t > nu ? 1 : 0, blikk: t > un && t < ma ? .9 : .2, h: gf !== undefined ? null : t > tu + i * .12 && t < un ? [[-150, -60], [190, -640 + 20 * sin(t * 8 + i)]] : null }); });
            // den unge
            const st = myk(un, un + .6, t); P('gutt', 960, 915 + 20 * st, .43 + .1 * st, t, { glad: t > nu ? -.6 : t > ma ? .8 : .3, trist: t > nu ? 1 : 0, blikkY: t > br && t < al0 + 1.4 ? -.6 : t > al0 + 1.4 ? .7 : 0, nikk: t > al0 + 1.4 ? .14 : 0, blikk: t > hj ? .9 : .2, h: t > br && t < al0 + .2 ? [[90, -270], [180, -290]] : t > al0 + .2 && t < al0 + 1.6 ? [[60, -230], [270, -620]] : [[-160, -40], t > un && t < ma ? [190, -640] : [168, -30]], sist: () => { if (t > br && t < al0 + .2) X.konvolutt(150, -330, .9, -.1 + .04 * sin(t * 3)); } });
            }); });
        return;
    }
    const s = paa(t, tu, un + .3); if (s > 0) X.skilt(960, 130 - 330 * (1 - s), 1, '27 000 SJØFOLK', C.gull, C.natt, 112, -.012);
    // hjemme: huset i skipsvinduet
    const h = inn(t, ma, .5); if (h > 0) X.koie(1500, 195, 205, h * .78, () => { const mo = myk(nu, nu + .8, t); a.f(boks(-240, -240, 480, 480), mo > .5 ? '#1a2a44' : '#e2b475'); a.f(rund(110, -120, 40), mo > .5 ? '#d8cba6' : C.krem); a.f('M-240,60 L-120,-90 L-20,30 L90,-60 L240,80 V240 H-240Z', mo > .5 ? '#132036' : '#6f8f78'); a.f('M-240,110 C-100,70 100,80 240,120 V240 H-240Z', mo > .5 ? '#1d3140' : '#4f7a5e'); const ly = t < le ? (t < nu ? 1 : .5 + .5 * Math.sign(sin(t * 3)) * (t > fa ? 1 : 0) + (t > fa ? 0 : .5)) : 0; X.hus(-10, 150, .72, mo > .5 ? '#8a7f6a' : C.krem, mo > .5 ? '#5f5747' : C.krem2, C.rust2, ly > .5); if (t > fa - .2) for (const [w, x] of [['mor', -100], ['far', 90]]) al(1 - .75 * myk(le, le + .8, t), () => P(w, x, 212, .2, t, { trist: 1, glad: -.4, vend: x > 0 ? -1 : 1 })); });
    const kk = paa(t, ma + .1, nu + 2.6); if (kk > 0) X.kalender(500, 180 - 460 * (1 - kk), .72, t > nu ? '1940' : 'BORTE', t > nu ? '?' : 'KORT TUR', .03, t > nu ? 190 : 66);
    if (t > hj) { const k = inn(t, hj, .35) * (1 - myk(fa - .3, fa, t)); if (k > .01) a.s(`M${1500 - 120 * k},${195 - 120 * k} L${1500 + 120 * k},${195 + 120 * k} M${1500 + 120 * k},${195 - 120 * k} L${1500 - 120 * k},${195 + 120 * k}`, C.rust, 24); }
    // brevet flyr av gårde, og faller i havet
    const u = klem((t - al0 - .3) / 3.4); if (u > 0 && u < 1) { const q = u < .5 ? u / .5 : 1, w = u < .5 ? 0 : (u - .5) / .5; const x = u < .5 ? bland(1100, 1300, q) - 220 * sin(PI * q) * .6 : bland(1300, 760, w) + 90 * sin(w * 9), y = u < .5 ? bland(560, 470, q) - 60 * sin(PI * q) : bland(470, 1075, w * w * .7 + w * .3); X.konvolutt(x, y, .8, .5 * sin(u * 14), u > .5 ? 1 : 0); for (let i = 0; i < 3; i++) al(.5 * sin(PI * u), () => a.s(`M${n(x + 130)},${n(y - 30 + i * 34)} q60,-16 130,0`, C.krem, 5, { over: 1 })); }
    if (t > kr) { const y = Math.min(1945, 1940 + Math.floor(klem((t - kr) / (E(10) - .3 - kr)) * 6)); const k = paa(t, kr, E(10) + 1.6); if (k > 0) X.skilt(560, 240 - 400 * (1 - k), 1, String(y), C.krem, C.natt, 190, -.02 + .02 * ((y % 2) * 2 - 1)); }
}
