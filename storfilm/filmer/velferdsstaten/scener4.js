// Replikk 20 til 26: det samme fallet, oljen, og hvem som holder i dag.
import { a, C, T, S, E, O, I, al, inn, ut, mel, paa, kv, kp, rist, klem, myk, bland, sin, cos, PI, rund, boks, bue, n, SL } from './verktoy.js'; import { P, gang, SITT } from './folk.js'; import * as X from './ting.js'; import { G, stov, tau, gardsplass, regnMynt } from './scener1.js'; import { lagene } from './scener3.js';
const FULL = [1, 1, 1, 1, 1];
/** Plattformen og havet. Tegnes bak den nærmeste bakken */
export function hav(t) { const ol = O(22, 'oljen') - .4;
    // plattformen til havs
    const o = inn(t, ol, .7); if (o > 0) { I(1330, 790 + 700 * (1 - o), .86, 0, () => X.plattform(0, 0, 1, t)); const k = 300 * (1 - myk(ol - .1, ol + .6, t)); a.i({ y: k }, () => { a.f('M1090,800 C1500,752 2100,752 2560,910 H1090Z', '#2c8f96', { ly: [1500, 790, 400, .4] }); for (let i = 0; i < 5; i++) a.s(`M${1190 + i * 200 + 10 * sin(t * 2 + i)},${815 + (i % 2) * 30} q30,-14 60,0 t60,0`, '#7cc4b8', 6); }); }
}
export function igjen(t) {
    const gl = O(20, 'glipper'), und = O(20, 'under'), pg = O(21, 'penger') - .3, syn = O(21, 'synes') - .3, ret = O(21, 'rett') - .4, lu = O(21, 'lua') - .3, ol = O(22, 'oljen') - .4, fi = O(22, 'finner') - .4, st = O(22, 'større') - .3, he = O(22, 'henger') - .3;
    gardsplass(1); X.stige(1172, G, 480, -.09);
    // nettet under taket
    const w = myk(st, st + .8, t), x1 = bland(1800, 1900, w), x0 = bland(1240, 1090, w), y = 760, lander = gl + .95, d = t - lander, dyp = d > 0 ? 130 * Math.exp(-d * 1.3) * cos(d * 6.2) * (d < .25 ? d / .25 : 1) + 46 : 0, tg = [[.5, dyp, .26]];
    const fig = () => {
        const u = klem((t - gl) / .95), tx = 935, ty = 455; let x = tx, yy = ty, r = 0, q = { vend: -1, glad: .4, len: .22, blikkY: 1, h: [[60, -120], [230, -190 - 210 * Math.abs(sin(t * 8))]], ht: ['apen', 'neve'], sist: () => X.hammer(236, -190 - 210 * Math.abs(sin(t * 8)), .5, 1.1) };
        if (t < gl - 1.6) { const v = myk(S(20) - 1, gl - 1.7, t); yy = v < .75 ? bland(G, 505, v / .75) : bland(505, ty, (v - .75) / .25); x = v < .75 ? bland(1180, 1140, v / .75) : bland(1140, tx, (v - .75) / .25); const k = sin(t * 11); q = { vend: -1, gaa: t * 11, steg: .5, h: [[60, -470 - 60 * k], [140, -470 + 60 * k]], ht: ['grep', 'neve'] }; }
        if (u > 0) { const f = sin(t * 26) * 60; if (u < .3) { const v = u / .3; x = bland(tx, 1130, v * v); yy = bland(ty, 492, v * v) - 24 * sin(PI * v); r = -1 * v; } else if (u < 1) { const v = (u - .3) / .7;[x, yy] = bue([1130, 492], [1500, y + 40], v * v * .5 + v * .5, 90); r = bland(-1, 0, v); } q = { vend: -1, uten: 1, glad: -1, bryn: 1, munn: 1, h: [[-260, -420 + f], [260, -430 - f]] }; }
        if (u >= 1) { const ro = myk(lander + 1.4, lander + 2, t), sp = Math.max(0, 150 * sin(d * 3.1) * Math.exp(-d * 1.1)); x = 1500; yy = bland(y + 26 + dyp - sp, y + 150, ro); r = .3 * sin(d * 3) * Math.exp(-d); const av = t < lu + .3; q = { uten: av, glad: t > lander + .5 ? .9 : -.2, munn: t < lander + 1.2 ? .6 : 0, blikk: .3, bein: ro > .5 ? SITT : undefined, h: ro < .5 ? [[-240, -500], [240, -500]] : t < lu ? [[-170, -40], t > pg + .5 ? [200, -300] : [170, -40]] : t < lu + 1 ? [[-170, -40], kp(t, [[lu, [200, -300]], [lu + .05, [90, -600]], [lu + .6, [190, -160]]], .3)] : [[-170, -40], t > ol ? [230, -430 - 40 * sin(t * 7)] : [170, -40]], ht: ['apen', 'apen'], sist: () => { if (t > lu - .2 && av) { const h = kp(t, [[lu, [200, -330]], [lu + .05, [30, -650]]], .3); X.lue(h[0], h[1], .95, 0); } } }; }
        P('bonde', x, yy, .3 + .06 * (u >= 1 ? 1 : 0), t, { ...q, r });
    };
    for (const x of [x0, x1]) X.stolpe(x, G + 90, G + 90 - y + 60); if (t < lander + .1) fig(); X.nett(x0, x1, y + 60, 130, lagene(FULL).map(([f, k, z, s]) => [f, k * .7 | 0, z, s]), 20, tg, 6, t); if (t >= lander + .1) fig();
    if (d > 0) for (let i = 0; i < 12; i++) { const u = d / .8; if (u < 1) { const v = i / 12 * 2 * PI; a.f(rund(1500 + cos(v) * 330 * u, y + 40 + sin(v) * 150 * u, 13 * (1 - u) + 3), i % 2 ? C.gull : C.krem); } }
    // penger, og de som synes synd på ham
    const p = paa(t, pg - .2, ol); if (p > 0) P('pleier', 1130 - 500 * (1 - p), G + 120, .46, t, { glad: .7, blikkY: -.3, h: [[-150, -60], [230, -440]], sist: () => { if (t < pg + .7) { a.f(boks(200, -540, 190, 116, 6), C.krem, { mork: C.krem2, d: [0, -6] }); X.mynt(295, -482, 34, 'KR'); } } });
    if (t > pg + .6 && t < lu + .2) I(1610, y - 40, .55, .05, () => { a.f(boks(-95, -58, 190, 116, 6), C.krem, { mork: C.krem2, d: [0, -6] }); X.mynt(0, 0, 34, 'KR'); });
    const s0 = paa(t, syn, ret - .2, .4); if (s0 > 0) I(520, 300, s0, -.04, () => { a.f('M-300,-120 H300 V90 H40 L0,150 L-40,90 H-300Z', C.krem, { mork: C.krem2, d: [0, -8] }); T('STAKKARS DEG', 0, 26, 96, C.gra2); const k = myk(syn + .6, syn + .9, t); if (k > 0) a.s(`M-260,40 L${n(-260 + 520 * k)},${n(40 - 100 * k)}`, C.rod, 18); });
    const r0 = paa(t, ret, ol - .1, .4); if (r0 > 0) { X.lovbok(350, 560 - 900 * (1 - r0), .95, 'RETT|§', -.05); a.s(rund(350, 560 - 900 * (1 - r0), 290 + 14 * sin(t * 6)), C.gull, 9); }
    const f0 = paa(t, fi, E(22) + 1.2, .4); if (f0 > 0) X.skilt(1560, 190 - 330 * (1 - f0), 1, '1969', C.oran, C.natt, 130, .02);
    const h0 = paa(t, he, E(22) + 1.4, .4); if (h0 > 0) X.skilt(560, 170 - 330 * (1 - h0), 1, 'FOLKETRYGDEN: 1967', C.gull, C.natt, 78, -.02); if (t > st && t < E(22) + 1.5) for (let i = 0; i < 6; i++) { const u = (t - st - i * .16) / .8; if (u > 0 && u < 1) { const [x, yy] = bue([1600, 480], [x0 + 60 + i * 90, y + 30], u, 160); X.mynt(x, yy, 24); } }
}
// ---------- 23-26 i dag
const HOLD = [['pleier', 150, 1], ['bygg', 420, 1], ['laerer', 700, 1], ['borg', 1010, 1], ['ung', 1290, -1], ['arb', 1550, -1], ['fru', 1790, -1]];
export function dag(t) {
    const og = O(23, 'hvem') - .2, alle = O(23, 'alle') - .3, bet = O(23, 'skatt') - .5, faa = O(24, 'få') - .3, men = O(24, 'men') - .1, gam = O(24, 'gamle') - .7, fae = O(24, 'færre') - .3, q1 = O(25, 'flere') - .5, q2 = O(25, 'lenger') - .8, q3 = O(25, 'mer') - .5, q4 = O(25, 'færre') - .6, uen = O(25, 'uenige') - .4, et = O(26, 'fattig') - .4, trd = O(26, 'tråd') - .3, sn = O(26, 'snart') - .2, du = O(26, 'du') - .3, hva = O(26, 'hva') - .2;
    const slutt = myk(et - .3, et + .5, t), last = 74 * myk(gam, gam + .8, t) * (1 - slutt), slit = myk(fae, fae + .4, t) * (1 - slutt), y = 610 + 10 * slit + 6 * sin(t * 2);
    const kantY = (x) => { const u = klem((x - 40) / 1840); return y + 40 + (30 + last * .6) * 4 * u * (1 - u) + last * Math.exp(-(((u - .5) / .4) ** 2)) * .82; };
    const K = lagene(FULL), bort = { 2: 1, 5: 1 };
    // de gamle i nettet
    const N = [['gamle', 860, faa, .27], ['gammel', 1060, faa + .2, .27], ['gammel', 560, gam, .27], ['gamle', 690, gam + .12, .26], ['gamle', 1230, gam + .24, .27], ['gammel', 1380, gam + .36, .26], ['gammel', 420, gam + .48, .25], ['gamle', 1530, gam + .6, .25]];
    for (const [i, [w, x, t0, s]] of N.entries()) { const q = inn(t, t0, .55); if (q > 0) P(w, x, y + 6 + last * (1 - ((x - 960) / 800) ** 2) - 900 * (1 - q), s, t, { vend: i % 2 ? -1 : 1, glad: slit > .5 ? -.3 : .8, bryn: slit, hopp: 34 * Math.abs(sin((t - t0) * 4)) * Math.exp(-Math.max(0, t - t0) * 1.4), h: slit > .5 ? [[-230, -300 + 30 * sin(t * 9 + i)], [230, -300 - 30 * sin(t * 9 + i)]] : null }); }
    X.nett(40, 1880, y + 40, 170, K, 30 + last * .6, [[.5, last, .4]], 7, t);
    for (const [i, [w, x, v]] of HOLD.entries()) { const t0 = i === 6 ? alle : i === 0 ? S(23) - 1.2 : alle - .5 + i * .07, q = inn(t, Math.min(t0, alle + i * .08), .5) - (bort[i] ? myk(fae + i * .06, fae + .5 + i * .06, t) * (1 - slutt) : 0); if (q <= 0) continue; const sk = slit * 7 * sin(t * 31 + i), sm = slutt; P(w, x + sk, kantY(x) + .47 * 1372 - 8 + 800 * (1 - q) + 40 * sm, .47, t, { vend: v, glad: slit > .5 ? -.7 : .8, bryn: slit > .5 ? -1 : .2, blikkY: -.5, len: .05 * slit * sin(i * 3), nikk: -.08, f: i, h: [[-170, -690 - 10 * sin(t * 3 + i)], [190, -690 + 10 * sin(t * 3 + i)]], ht: ['grep', 'grep'] }); }
    // skatten går fra dem som jobber, til nettet
    if (t > bet && t < men + .3) for (const [i, [, x]] of HOLD.entries()) for (let j = 0; j < 5; j++) { const u = (t - bet - i * .07 - j * .5) / .9; if (u > 0 && u < 1) X.mynt(x + 20 * sin(j), G - 320 - 270 * u, 28, 'KR'); }
    const sp = paa(t, og, alle + .1, .4); if (sp > 0) X.skilt(960, 230, sp, 'HVEM HOLDER?', C.gull, C.natt, 150, -.02); const ss = paa(t, bet, faa - .4, .4); if (ss > 0) X.skilt(960, 180 - 330 * (1 - ss), 1, 'JOBB OG SKATT', C.krem, C.natt, 120, .015);
    // fire svar partiene er uenige om
    for (const [i, [tx, x, t0, f, tf, r]] of [['FLERE I JOBB', 400, q1, C.gull, C.natt, -.05], ['JOBBE LENGER', 1500, q2, C.mint, C.natt, .05], ['MER SKATT', 640, q3, C.rod, C.krem, .03], ['FÆRRE FÅR HJELP', 1230, q4, C.krem, C.natt, -.03]].entries()) { const q = paa(t, t0, et - .3, .4); if (q > 0) { const yy = [86, 86, 222, 222][i], v = t > uen ? .06 * sin(t * 8 + i * 1.6) : 0; X.skilt(x + (t > uen ? 16 * sin(t * 8 + i * 1.6) : 0), yy, q, tx, f, tf, 82, r + v); } }
    // tauet kommer til deg
    if (slutt > 0) { const n2 = myk(trd - .2, trd + 1, t), gr = myk(du, du + .5, t), y0 = 800, yb = (x) => y0 - 30 * sin(x / 1920 * PI) * -1 + 10 * sin(t * 2 + x * .004) - 26 * gr * sin((x / 1920) * PI);
        const aars = [['1946', 260], ['1956', 520], ['1957', 780], ['1960', 1040], ['1966', 1300]]; for (const [i, [q, x]] of aars.entries()) { const k = paa(t, et + .2 + i * .25, sn + .1 + i * .05, .4); if (k > 0) I(x + 60, 150 + 14 * sin(t * 2 + i), k, .05 * sin(t * 2 + i), () => { a.s('M0,-60 V-500', [C.gull, C.oran, C.krem, C.rod, C.gull][i], 10); a.f(boks(-104, -62, 208, 124, 8), C.natt); a.s(boks(-94, -52, 188, 104, 6), [C.gull, C.oran, C.krem, C.rod, C.gull][i], 5, { over: 1 }); T(q, 0, 30, 80, C.krem); }); }
        const yu = 1500 - 620 * inn(t, sn, .7) + 0; const ung = (w, x, v, t0) => { const q = inn(t, t0, .6), h = klem((t - du - (w === 'ung' ? 0 : .35)) / .35); if (q > 0) P(w, x, 1700 + 1100 * (1 - q), 1.02, t, { vend: v, glad: .5 + .5 * h, blikk: t > hva ? .1 : .5, blikkY: t > hva ? 0 : .7 * (1 - h) + .1, munn: 0, bryn: t > hva ? .6 : 0, nikk: t > hva ? -.03 : .1 * (1 - h), h: [[bland(-170, -110, h), bland(-90, -232, h)], [bland(180, 150, h), bland(-90, -240, h)]], ht: h > .4 ? ['neve', 'neve'] : ['apen', 'apen'] }); };
        ung('ung', 660, 1, sn - .1); ung('ung2', 1270, -1, sn + .25);
        const Q = []; for (let i = 0; i <= 48; i++) { const u = i / 48, x = -80 + 2080 * u; if (u <= n2) Q.push([x, yb(x)]); } if (Q.length > 1) { tau(Q, C.gull2, 46); tau(Q, C.gull, 32); for (let i = 0; i < Q.length - 1; i++) a.s(`M${n(Q[i][0])},${n(Q[i][1] - 15)} q18,14 26,30`, C.gull2, 5); }
        if (gr > .4) for (const [w, x, v] of [['l3', 660, 1], ['m2', 1270, -1]]) for (const h of [[-110, -232], [150, -240]]) { const hx = x + v * h[0] * 1.02, hy = 1700 - 672 * 1.02 + h[1] * 1.02; const [c1, c2] = X.HUD[w]; for (let i = 0; i < 4; i++) { const xx = hx - 10 + v * (i * 25), yy = yb(xx); a.s(`M${n(xx)},${n(yy - 24)} V${n(yy + 24)}`, c2, 27); a.s(`M${n(xx + 1)},${n(yy - 24)} V${n(yy + 22)}`, c1, 21); } }
    }
}
