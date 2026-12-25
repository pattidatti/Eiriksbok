// «Ordet som ble stoppet i passkontrollen». Et TV-program om grensevakter, i plakatstil: faste kameraer og klipp mellom dem.
import { myk, bland, klem } from '/stiler/kunst.js'; import { Ark, smett } from '/stiler/plakat.js'; import { lastFonter, til } from '/stiler/vlogg.js'; import { kamera } from '/motor/kamera.js';
import { F, ORD, boks, rund, koffert, klok, hanske, arm } from './figurer.js';
const D = '/filmer/klipp-ordgrensa/data/', R = await (await fetch(D + 'tidslinje.json')).json(), M = await (await fetch(D + 'munn.json')).json(), A = R.replikker.map((r) => r.start), E = R.replikker.map((r) => r.slutt); export const SLUTT = R.slutt;
const VAKT = new Set([0, 2, 4, 6, 8, 10, 12, 14, 16, 17, 18]), sin = Math.sin, a = new Ark(), n = (x) => +x.toFixed(1); export const start = lastFonter;
/** Munnen: bare den som har replikken. */
const v = (t, vakt) => { let i = -1; while (i < A.length - 1 && t >= A[i + 1] - .05) i++; return i >= 0 && t < E[i] + .12 && VAKT.has(i) === vakt ? +(M[Math.round(t * 24)] ?? 0) / 9 : 0; };
const kurve = (t, K, d = .35) => K.reduce((p, [s, x]) => (p === null ? x : bland(p, x, myk(s, s + d, t))), null), mellom = (t, x, y, m = .25) => myk(x, x + m, t) * (1 - myk(y - m, y, t));
const blunk = (t, f = 0) => { const p = 3.1, k = Math.floor((t + f) / p), b = k * p + .6 + til(k + f) * 2 - f; return 1 - klem(Math.abs(t - b) / .08); };
const hopp = (t, t0, h = 40, d = .42) => { const u = (t - t0) / d; return u > 0 && u < 1 ? h * 4 * u * (1 - u) : 0; };

// ---------- stedet ----------
const KX = 430, KY = 452, KS = .82, BX = 1235, BY = 988, BS = 1.25, KOX = [1765, 2150, 2570, 3010], KOY = 950, SKILT = [KX + KS * 134, KY + KS * 176];
const FJELL = 'M-1400,640 L-1130,420 L-960,520 L-700,330 L-480,500 L-260,390 L-60,520 L200,300 L420,480 L640,380 L860,530 L1120,340 L1330,500 L1600,400 L1840,540 L2100,350 L2400,520 L2700,420 L3000,560 L3300,640Z';
function hall(t, cx) {
    const p = (k) => (cx - 960) * k; // laget lenger bak flytter seg mindre
    a.f(boks(-1200, -500, 6200, 1400), '#f6c56a');
    a.i({ x: p(.8) }, () => { for (let i = 0; i < 26; i++) { const u = i * Math.PI / 26 + Math.PI + t * .004, w = Math.PI / 52; a.f(`M900,560 L${n(900 + 3400 * Math.cos(u))},${n(560 + 3400 * sin(u))} L${n(900 + 3400 * Math.cos(u + w))},${n(560 + 3400 * sin(u + w))}Z`, '#f3b24e'); }
        for (const [r, c] of [[300, '#f9d68c'], [220, '#fbe8b8']]) a.f(rund(900, 520, r), c); });
    a.i({ x: p(.72) + 400 }, () => { a.f(FJELL, '#5fb0ab', { sk: [0, 660, 0, 380, .5] }); a.f('M-700,330 L-760,378 L-704,366 L-668,392 L-620,390Z M200,300 L136,358 L196,344 L236,372 L274,366Z M1120,340 L1052,394 L1116,378 L1160,408 L1198,392Z M2100,350 L2040,396 L2100,386 L2140,404 L2190,396Z', F.krem); });
    // et fly som letter, og et som står parkert
    const u = (t * .021 + .12) % 1; a.i({ x: p(.75) - 200 + u * 3000, y: 260 - u * 230, r: -.12, s: .5 }, () => fly());
    a.i({ x: p(.5) }, () => { a.f(boks(-1200, 610, 6200, 120), '#c9d9c0'); a.f(boks(-1200, 650, 6200, 80), '#9fb7a4', { sk: [0, 740, 0, 650, .5] }); a.i({ x: 1180, y: 540, s: 1.15 }, () => fly(1)); a.i({ x: 2500, y: 548, s: 1.1 }, () => fly(1)); });
    // vindussprosser og vegg
    for (let x = -1100; x < 4600; x += 440) a.f(boks(x, -500, 26, 1230), F.krem, { mork: F.krem2, d: [-7, 0] }); a.f(boks(-1200, 90, 6200, 20), F.krem, { mork: F.krem2, d: [0, -6] }); a.f(boks(-1200, -500, 6200, 420), F.sjo2, { sk: [0, -80, 0, -300, .4] });
    a.f(boks(-1200, 712, 6200, 54), F.sjo, { mork: F.sjo2, d: [0, -12] });
    // gulvet
    a.f(boks(-1200, 764, 6200, 800), '#f0d6a2'); for (let i = -14; i < 40; i++) { const x = (y) => 960 + (i * 210 - 960 + 340) * (.42 + (y - 764) / 420); if (i % 2) a.f(`M${n(x(764))},764 L${n(x(764) + 210 * .42)},764 L${n(960 + ((i + 1) * 210 - 620) * (.42 + 640 / 420))},1404 L${n(x(1404))},1404Z`, '#e6c284'); }
    a.f(boks(-1200, 764, 6200, 70), 'rgba(20,33,58,.16)');
}
function fly(park) { a.f('M-330,20 C-330,-34 -290,-46 -230,-46 H230 C300,-46 350,-14 356,8 C350,36 300,46 230,46 H-250Z', F.krem, { mork: F.krem2, d: [0, -16], sk: [0, 50, 0, -10, .35] }); a.f('M-330,14 L-404,-128 H-330 L-226,-40Z', F.rod, { mork: F.rod2, d: [12, 0] }); a.s('M-318,8 H350', F.rod, 12); for (let i = 0; i < 13; i++) a.f(boks(-190 + i * 32, -28, 15, 20, 6), F.sjo2); a.f('M296,-30 h24 q18,10 24,22 h-48Z', F.sjo2); a.f(park ? 'M-40,22 L90,22 L-40,104 L-110,104Z' : 'M-30,16 L110,16 L-90,150 L-160,150Z', '#d9c08a', { mork: '#b39355', d: [6, -6] }); if (park) a.s('M200,46 V96 M-100,46 V96', F.natt, 9); }
function disk(t, { bom = 0, stempel = 0 } = {}) {
    a.f(rund(430, 1012, 480, 26), 'rgba(20,33,58,.25)'); a.f(boks(40, 700, 790, 310, 10), '#a34a2c', { mork: '#6d2c1c', d: [0, -22], sk: [40, 1010, 300, 700, .7], ly: [700, 740, 330, .35] }); for (let i = 1; i < 6; i++) a.s(`M${40 + i * 132},742 V1000`, '#7f3622', 6);
    a.f(boks(96, 772, 678, 132, 12), F.natt, { sk: [96, 900, 300, 780, .2] }); a.s(boks(106, 782, 658, 112, 8), F.gull, 4); a.tekst('PASSKONTROLL', 435, 864, 80, F.gull, 'Anton', { sperr: 6 });
    a.f(boks(10, 676, 850, 44, 10), F.krem, { mork: F.krem2, d: [0, -14] });
    // stempelet og puta
    a.f(boks(66, 652, 110, 26, 6), F.rod, { mork: F.rod2, d: [0, -7] }); if (!stempel) stempelet(121, 650);
    // bommen
    a.f(boks(846, 660, 60, 350, 10), F.natt2, { mork: F.natt, d: [12, 0], ly: [890, 680, 120, .4] }); a.i({ x: 876, y: 716, r: -bom * 1.35 }, () => { a.f(boks(-60, -20, 250, 40, 10), F.krem, { mork: F.krem2, d: [0, -10] }); for (let i = 0; i < 4; i++) a.f(`M${-6 + i * 52},-20 h26 l-14,40 h-26Z`, F.rod); }); a.f(rund(876, 716, 24), F.gull, { mork: F.gull2, d: [3, -5] }); a.f(rund(876, 676, 11), bom > .5 ? '#5fc27a' : F.rod, { ly: [876, 676, 11, .5] });
}
const stempelet = (x, y, r = 0) => a.i({ x, y, r }, () => { a.f(boks(-34, -22, 68, 24, 5), F.natt, { ly: [20, -20, 40, .4] }); a.f(boks(-11, -66, 22, 48, 6), '#7b3b25'); a.f(rund(0, -78, 25, 22), '#a9602a', { mork: '#7b3b25', d: [5, -5] }); });
const VIMP = [[1957, 'KIRKEN', '#6d2f63'], [2790, 'KJØPMENN', '#a9602a']];
function stolper(t) { for (let x = 1520; x < 3500; x += 390) { a.s(`M${x},862 Q${x + 195},962 ${x + 390},862`, F.rod2, 20); a.s(`M${x},858 Q${x + 195},956 ${x + 390},858`, F.rod, 13); } for (let x = 1520; x < 3600; x += 390) { a.f(rund(x, 1032, 50, 13), F.gull2); a.f(boks(x - 10, 850, 20, 180, 4), F.gull, { mork: F.gull2, d: [-6, 0] }); a.f(rund(x, 846, 19), F.gull, { mork: F.gull2, d: [4, -5] }); } }

// ---------- rollene over tid ----------
const NAAR = { skrive: A[7] + 2.05, biskop: A[7] + 2.6, snekker: A[7] + 4.15, troye: A[7] + 4.85 };
function begynne(t, ekstra = {}) {
    const inn = myk(0, 1.75, t), ut = klem((t - (E[16] + 1.0)) / 2.6), utx = ut * ut * (3 - 2 * ut), x = BX + 760 * (1 - inn) - 1750 * utx, gar = (t < 1.8 && t > 0) || (ut > 0 && ut < 1), s = v(t, false), stopp = klem((t - 2.05) / .5), brems = t > 2 && t < 2.8 ? sin(stopp * Math.PI) * -.12 : 0;
    const fornermet = t > A[1] && t < A[3], sint = kurve(t, [[0, 0], [A[1], .35], [A[2], 0], [A[6] + .4, .7], [A[7] + 1.4, 0]]), koll = kurve(t, [[0, 0], [A[11], .25], [A[14], 0]]);
    const peker = mellom(t, A[11] + 1.2, E[11] + .6), tommel = mellom(t, A[7] + .3, A[7] + 2.2), hjerte = mellom(t, A[15] + 3, E[15] + .3), vink = mellom(t, E[16] + .1, E[16] + 3.4);
    koffert(a, x, BY, BS, { ...ORD.begynne, aapen: s, gaa: gar ? t * 11 : 0, r: brems + .012 * sin(t * 1.8) + (s - .3) * .02, hopp: hopp(t, A[1] + .3, 26) + hopp(t, A[16] + .25, 34) + hopp(t, A[10] + .35, 40), sint, lokk: koll, bryn: kurve(t, [[0, .5], [A[1], .2], [A[5], .8], [A[6], .1], [A[9], .7], [A[15], .8]]), blunk: blunk(t, 1.2),
        blikk: [kurve(t, [[0, -.8], [A[7] + .4, .9], [A[8], -.8], [A[9], .3], [A[10], -.9]]), kurve(t, [[0, -.5], [A[7] + .4, -.1], [A[8], -.5]])],
        arm: [[n(bland(bland(-268, -330, peker), -262, vink)), n(bland(bland(-48, -150, peker), -230 + 26 * sin(t * 12), vink))], [n(bland(bland(268, 310, tommel), 236, hjerte)), n(bland(-48, -170, tommel) - 60 * mellom(t, A[1] + .2, E[1] + .4))]],
        lapper: (q, w, h) => { const l = (t0, x, y, r, tk, c, form) => { const k = smett(t, t0, .4, 1.4); if (t > t0) q.i({ x, y, r, s: Math.max(.01, k) }, () => { q.f(form, F.krem, { mork: F.krem2, d: [-3, -4] }); q.s(form, c, 5); q.tekst(tk, 0, 11, 30, c, 'Anton', { sperr: 1 }); }); }; l(A[5] + .95, -128, -h + 26, -.12, 'TYSK', F.rod, rund(0, 0, 58, 30)); l(A[5] + 2.0, 118, -h + 24, .1, 'DANSK', F.natt2, boks(-56, -26, 112, 52, 10)); }, ...ekstra });
}
function koen(t) {
    const redd = mellom(t, A[10] + .2, A[11] + 1.2), se = kurve(t, [[0, -.8], [A[17] + .3, .8], [A[17] + 1.6, -.8]]);
    ['skrive', 'biskop', 'snekker', 'troye'].forEach((k, i) => { const t0 = NAAR[k], h = hopp(t, t0, 46) + hopp(t, A[10] + .3 + i * .07, 60), stolt = mellom(t, t0, t0 + 1.6);
        koffert(a, KOX[i], KOY, 1.02, { ...ORD[k], hopp: h, blunk: blunk(t, i * 1.7 + 2), blikk: [se * (1 - stolt), -.2 + .3 * redd], lokk: redd > .4 ? 0 : ORD[k].lokk ?? .12, bryn: (ORD[k].bryn ?? .2) + .8 * stolt + redd, sint: -redd, aapen: .75 * redd + .0 * stolt, r: .014 * sin(t * 1.5 + i * 2), arm: k === 'troye' ? [[-206, n(-20 - 130 * stolt)], [206, n(-20 - 130 * stolt)]] : undefined }); });
    VIMP.forEach(([x, s, c], i) => { const y = smett(t, i ? NAAR.troye + .55 : NAAR.biskop + .55, .5, .8), ned = mellom(t, 0, A[9]); if (t < A[9] && y > 0) a.i({ y: -420 * (1 - y) }, () => { a.s(`M${x - 150},100 V300 M${x + 150},100 V300`, F.natt, 6); a.f(boks(x - 200, 290, 400, 104, 12), F.krem, { mork: F.krem2, d: [0, -9] }); a.f(boks(x - 188, 300, 376, 78, 8), c); a.tekst(s, x, 361, 60, F.krem, 'Anton', { sperr: 5 }); }); });
}
function selfie(t) { const t0 = A[17] - 1.5, u = myk(t0, t0 + 2.1, t); if (t < t0) return; const x = bland(3100, 1235, u), ned = myk(A[18] + .2, A[18] + .8, t);
    koffert(a, x, BY + 6, 1.18, { ...ORD.selfie, gaa: -t * 9 * (u < 1 ? 1 : 0), r: u < 1 ? -.07 * sin(u * Math.PI) : .02 * sin(t * 2), hopp: 0, arm: [[-206, -70], [n(bland(210, 262, ned)), n(bland(-70, -330, ned) + 6 * sin(t * 3))]], armForan: 1, foran: (q) => { const hx = bland(210, 262, ned), hy = bland(-70, -330, ned) + 6 * sin(t * 3); q.i({ x: hx, y: hy, r: bland(.5, -.35, ned) }, () => { q.s('M0,10 V-170', '#8496a0', 9); q.f(boks(-38, -300, 76, 140, 13), F.natt); q.f(boks(-31, -290, 62, 112, 5), '#8fd0c4', { ly: [0, -240, 60, .6] }); q.f(rund(0, -170, 5), '#8496a0'); }); } }); }
function vakt(t, o = {}) {
    const s = v(t, true), stopp = mellom(t, A[0] - .15, A[1] + .5), pass = mellom(t, A[3] + .1, A[6] + .1, .4), ut = mellom(t, A[6] + 1.05, A[7] + .5), jakke = mellom(t, A[8] + .75, A[9] + .4, .4), slaa = mellom(t, A[10], A[11] + .3), redd = kurve(t, [[0, 0], [E[13] - .3, 1], [A[15] + 3.4, 0], [E[18] - 3.4, .8]]), stemple = mellom(t, A[16] - 1.0, E[16] + .2), bom = t > E[16];
    const hv = [-206, 60], hh = [206, 60], bord = 292;
    a.i({ x: KX, y: KY, s: KS }, () => {
        const ba = 1 - Math.max(jakke, slaa); if (ba > .5 && !stemple) arm(a, hv, [-190, bord], 60); 
        klok(a, { vri: kurve(t, [[0, .75], [A[4] - .3, .1], [A[5], .7], [A[8] + .5, 0], [A[9], .8], [A[12] - .1, .25], [A[14], .1], [A[14] + 1.3, .75], [A[16] - .9, -.1], [A[16] + .1, .75], [A[18] + 1.3, .3]]), blikk: [kurve(t, [[0, .8], [A[4] - .3, .1], [A[4] + 4, .7], [A[8] + .5, .1], [A[9], .8], [A[12] - .1, .75], [A[14], 0], [A[14] + 1.2, .9], [A[16] - .9, -.3], [A[16] + .1, .9]]), kurve(t, [[0, .45], [A[4] - .3, .95], [A[4] + 4, .4], [A[8] + .5, 1], [A[9], .3], [A[12] - .1, 1], [A[14], .1], [A[16] - .9, .9], [A[16] + .1, .45]])],
            blunk: blunk(t), aapen: s, munn: redd > .4 ? 'redd' : bom && t < A[18] ? 'rolig' : t > A[15] + 3.4 && t < A[18] ? 'smil' : 'sur', sint: kurve(t, [[0, .9], [A[4], .3], [A[6], 1], [A[8], -.5], [A[10], 1.1], [A[12], .3], [A[13] + 2, -1], [A[16] - .6, -.2], [A[17], .4], [A[18], -.9]]), bryn: [0, 1].map((i) => kurve(t, [[0, 0], [A[4], i ? 1 : 0], [A[6], 0], [A[8], 1.2], [A[10], -.2], [A[12], .5], [A[13] + 2, 1.2], [A[16], .5], [A[17], 0], [A[18], 1]])), lokk: kurve(t, [[0, .26], [A[8], 0], [A[9], .2], [A[13] + 2, 0], [A[16], .22], [A[18], 0]]),
            rod: kurve(t, [[0, 0], [A[10], .9], [A[11] + 1, .2], [E[13], .75], [A[16], 0], [A[18], .4]]), svette: t > E[13] - .5 && t < A[15] + 4 ? t : 0, jakke, nikk: .012 * sin(t * 1.6) + .05 * s + .1 * mellom(t, A[4] - .1, A[4] + 4) + .16 * mellom(t, A[12] - .1, A[13] + 3) + .1 * jakke, svai: .012 * sin(t * .9), lue: hopp(t, A[8] + .05, .8, .5) + hopp(t, A[18] + 1.45, 1, .5),
            stempel: [klem((t - (A[13] + 2.2)) / .16), klem((t - (E[13] - .55)) / .16)] });
        if (jakke > .02) { for (const k of [-1, 1]) { arm(a, [k * 206, 60], [k * bland(190, 128, jakke), bland(bord, 178, jakke)], -k * 90); hanske(a, k * bland(190, 128, jakke), bland(bord, 178, jakke) - 4, -k * .9, 'neve', .92, k); } return; }
        if (slaa > .02) { const sl = Math.abs(sin((t - A[10]) * 7)) * slaa * (t < E[10] + .3 ? 1 : 0); for (const k of [-1, 1]) { const y = bord - 170 * (k < 0 ? sl : slaa * (1 - sl) * (t < E[10] + .3 ? 1 : 0)); arm(a, [k * 206, 60], [k * 262, y], k * 60); hanske(a, k * 262, y - 20, k * .1, 'neve', 1, k); } return; }
        // høyre arm i bildet: stopp, pass, pek ut
        let h = [196, bord], r = -.2, type = 'neve', b = -60; if (stopp > 0) { h = [bland(196, 318, stopp), bland(bord, 10, stopp)]; r = .12 * stopp; type = stopp > .3 ? 'stopp' : 'neve'; b = -60; } else if (ut > 0) { h = [bland(196, 392, ut), bland(bord, 40, ut)]; r = 1.35 * ut + .06 * sin(t * 13) * mellom(t, A[6] + 1.2, E[6]); type = ut > .3 ? 'pek' : 'neve'; b = -40; } else if (pass > 0) { h = [bland(196, 120, pass), bland(bord, 236, pass)]; r = -.5 * pass; }
        if (stemple > 0) { const y = bord - 40 - 200 * mellom(t, A[16] - .7, A[16] - .05, .3) + (t > A[16] - .05 ? 24 : 0); arm(a, hv, [-176, y], 60); hanske(a, -176, y - 6, .1, 'neve', 1, -1); a.i({ x: -176, y: y + 26, s: 1.15 }, () => stempelet(0, 0)); }
        arm(a, hh, h, b); if (pass > 0 && pass <= 1 && !stopp && !ut) passet(h[0] - 118, h[1] - 118 + 260 * (1 - pass), t);
        hanske(a, h[0], h[1] - 6, r, type, 1, 1); if (ba > .5 && !stemple) hanske(a, -190, bord - 8, .2, 'neve', 1, -1);
    });
}
/** Passet snus mot kameraet når han leser «lånord». */
function passet(x, y, t) { const u = klem((t - (A[4] + 1.5)) / .5), snu = Math.cos(u * Math.PI); a.i({ x, y, r: -.1, sx: Math.max(.05, Math.abs(snu)), s: 1 + .28 * u }, () => { if (snu > 0) { a.f(boks(-74, -104, 148, 208, 10), F.rod, { mork: F.rod2, d: [8, -6], sk: [-74, 104, 40, -40, .4] }); a.s(boks(-60, -90, 120, 180, 6), F.gull, 3); a.tekst('PASS', 0, 62, 36, F.gull, 'Slab'); a.f(rund(0, -22, 34), F.gull); a.tekst('Å', 0, -7, 42, F.rod2, 'Slab'); }
    else { a.f(boks(-94, -104, 188, 208, 8), F.krem, { mork: F.krem2, d: [6, -5] }); a.f(boks(-80, -90, 74, 84, 4), '#f3b24e'); koffert(a, -43, -12, .135, { ...ORD.begynne, blikk: [0, 0], bryn: .4 }); a.tekst('BEGYNNE', 42, -58, 17, F.natt, 'Slab'); for (let i = 0; i < 3; i++) a.s(`M8,${-34 + i * 15} H${78 - i * 14}`, F.krem2, 5); a.i({ x: 0, y: 46, r: -.07 }, () => { a.s(boks(-80, -28, 160, 56, 8), F.rod, 5); a.tekst('LÅNORD', 0, 16, 44, F.rod, 'Anton', { sperr: 3 }); }); } }); }
/** Tavla som blar seg fram til tallet. */
function tavle(t) { const t0 = A[9] - .35, B = 1960; a.s(`M${B - 330},-400 V40 M${B + 330},-400 V40`, F.natt, 14); a.f(boks(B - 470, 30, 940, 480, 22), F.natt, { sk: [B - 470, 510, B, 100, .2], ly: [B + 400, 60, 300, .2] }); a.s(boks(B - 454, 46, 908, 448, 14), F.natt2, 7);
    const rute = (x, y, w, h, tegn, px, k, c) => { const u = klem((t - t0 - k * .11) / .6), ny = u >= 1, d = ny ? tegn : 'ABDEFGHIKLMNOPRSTUVØÅ0123456789'[Math.floor(til(k * 7 + Math.floor(u * 9)) * 31)]; a.f(boks(x - w / 2, y - h / 2, w, h, 9), '#22304f'); a.i({ sy: 1 }, () => a.tekst(d, x, y + px * .37, px, ny ? c : '#8fa3c4', 'Anton')); a.s(`M${x - w / 2},${y} h${w}`, F.natt, 4); };
    [...'30%'].forEach((c, i) => rute(B - 330 + i * 124, 156, 114, 168, c, i === 2 ? 104 : 138, i, F.gull)); [...'NEDERTYSK'].forEach((c, i) => rute(B + 78 + (i % 5) * 80 - (0), 116 + Math.floor(i / 5) * 84, 72, 76, c, 56, 3 + i, F.krem));
    for (let i = 0; i < 10; i++) { const pa = i < 3 && t > t0 + 1.5 + i * .32, h = i < 3 ? hopp(t, t0 + 1.5 + i * .32, 22, .35) : 0; a.i({ x: B - 387 + i * 86, y: 424 - h, s: 1.14 }, () => { a.s('M-12,-62 v-10 h24 v10', pa ? F.gull2 : '#33466e', 7); a.f(boks(-33, -62, 66, 62, 9), pa ? F.gull : '#33466e', pa ? { mork: F.gull2, d: [5, -5] } : {}); a.s('M-33,-32 h66', pa ? F.gull2 : F.natt, 5); }); } }

// ---------- kameraene ----------
const fast = (x, y, z) => () => [x, y, z], VID = fast(960, 540, 1), TO = fast(860, 520, 1.16), HAN = fast(500, 372, 1.72), HUN = fast(1235, 700, 1.62);
const PAN = kamera([[A[7] - .3, 1500, 600, 1.12], [A[7] + .5, 1500, 600, 1.12], [NAAR.skrive, 1957, 600, 1.12], [NAAR.snekker - .75, 1957, 600, 1.12], [NAAR.snekker + .15, 2790, 600, 1.12], [A[8] + 1, 2790, 600, 1.12]]);
const SK = kamera([[A[12] - .2, 500, 372, 1.72], [A[12] + .7, 500, 372, 1.72], [A[13] - .1, SKILT[0], SKILT[1] - 3, 9.5], [A[14], SKILT[0], SKILT[1] - 3, 9.5]]);
const NAER = kamera([[A[14] - 1, 452, 300, 2.1], [A[14] + 5, 452, 300, 2.1]]);
const KLIPP = [[0, VID], [A[1] - .12, TO], [A[4] - .3, HAN], [A[5] - .12, HUN], [A[6] - .15, HAN], [A[7] - .3, PAN], [A[8] - .15, HAN], [A[9] - .25, 'tavle'], [A[10] - .15, VID], [A[12] - .15, SK], [A[14] - .45, NAER], [A[15] - .15, HUN], [A[16] - 1.1, VID], [A[18] - .15, HAN], [E[18] + .05, 'mobil']]; export const TIDER = KLIPP.map((k) => k[0]);
const med = ([x, y, z], fn) => a.i({ x: 960, y: 540, s: z }, () => a.i({ x: -x, y: -y }, fn));
function scene(t, k) { med(k, () => { hall(t, k[0]); if (k[0] > 1200) koen(t); else if (k[2] < 1.4) koen(t); const inne = t > E[16] + .9; vakt(t); disk(t, { bom: myk(E[16] + .1, E[16] + .7, t) * (1 - myk(E[16] + 3.2, E[16] + 3.8, t)), stempel: t > A[16] - 1 && t < E[16] + .2 }); if (t < A[17] + 1.2) begynne(t); selfie(t); if (k[2] < 1.4) stolper(t); }); }
/** Slutten: bildet Selfie tar, sett på telefonen. */
function mobil(t) { const u = t - E[18]; a.ny('#ef5d8f'); for (let i = 0; i < 9; i++) a.f(boks(i * 240 - 60 + (u * 20) % 240 - 120, -20, 110, 1120), '#e6508a');
    a.i({ x: 960, y: 540, r: -.03 + .01 * sin(t * 1.3), s: .96 + .04 * smett(u, 0, .4) }, () => { const S = boks(-690, -455, 1380, 910, 40); a.f(boks(-740, -505, 1480, 1010, 84), F.natt, { ly: [500, -500, 500, .3] });
        a.i({ klipp: S }, () => { a.i({ x: -960, y: -520 }, () => hall(t, 960)); a.i({ x: -300, y: 210, s: 1.28 }, () => { klok(a, { vri: .6, blikk: [.9, .1], munn: 'redd', stempel: [1, 1], sint: -1, bryn: [1.2, 1.2], lokk: 0, rod: .5, blunk: blunk(t), lue: .3 + .1 * sin(t * 2), svai: -.05 }); });
            koffert(a, 320, 560, 1.75, { ...ORD.selfie, r: -.08 + .02 * sin(t * 2.2), arm: [[-250, -250], [210, -60]], armForan: 1, ord: u > 1.1 ? '' : 'selfie', foran: (q) => { if (u > 1.1) { const k = smett(u, 1.1, .35, 1.6); q.i({ x: 0, y: -108, r: -.09, s: Math.max(.01, k) }, () => { q.f(boks(-176, -50, 352, 100, 12), F.krem, { mork: F.krem2, d: [4, -8] }); q.tekst('selvknips', 0, 24, 72, F.natt, 'Kalam'); q.f(rund(-160, -34, 6), F.gull2); q.f(rund(160, -34, 6), F.gull2); }); } } }); });
        a.f(rund(715, 0, 13), F.natt2); }); }
export function tegn(t) {
    let i = KLIPP.length - 1; while (t < KLIPP[i][0]) i--; const [, k] = KLIPP[i]; a.ny('#f6c56a');
    if (k === 'mobil') mobil(t); else if (k === 'tavle') med([1960, 285, 1.62], () => { hall(t, 1500); tavle(t); }); else scene(t, k(t));
    // kanalmerket oppe til høyre
    if (k !== 'mobil') { const m = smett(t, .5, .5, .8); a.i({ x: 1592 + 460 * (1 - m), y: 52 }, () => { a.f(boks(0, 0, 268, 62, 10), F.natt); a.f(boks(6, 6, 50, 50, 7), F.gull); a.tekst('Å', 31, 47, 42, F.natt, 'Slab'); a.tekst('ORDGRENSA', 160, 46, 40, F.krem, 'Anton', { sperr: 2 }); }); }
    const c = a.ferdig(0), s = 1 - myk(0, .4, t + .15) + myk(SLUTT - .8, SLUTT - .1, t); if (s > .001) { const g = c.getContext('2d'); g.fillStyle = `rgba(20,20,40,${Math.min(1, s)})`; g.fillRect(0, 0, 1920, 1080); } return c;
}
