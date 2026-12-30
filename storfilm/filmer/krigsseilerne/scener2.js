// Replikk 11 til 17: konvoien, freden i 1945 og natta i brakka.
import { a, C, T, S, E, O, I, al, inn, ut, mel, paa, kv, kp, klem, myk, bland, sin, cos, PI, rund, boks, bue, n, tilf } from './verktoy.js'; import { P, gang } from './folk.js'; import * as X from './ting.js'; import { F0, F1, sno } from './scener1.js';
const DYP = ['#101d2d'];
export const SENK = () => O(13, 'truffet') - .35;
export function konvoi(t, foran) {
    const fl = O(11, 'flokk') - .6, se = O(11, 'seksti') - .4, ko = O(11, 'konvoi') - .4, kr = O(11, 'krigsskip') - .7, aar = O(12, '1942') - .4, ub = O(12, 'ubåtene') - .4, ut0 = O(12, 'utenfor') - .5, al0 = O(12, 'alene') - .4, tr = SENK(), ov = O(13, 'overlever') - .3, ol = O(13, 'oljen') - .4, a43 = O(14, '1943') - .3, ra = O(14, 'radar') - .3, fy = O(14, 'fly') - .5, m41 = O(14, '41') - .6;
    const bak = myk(ut0, al0 + 1, t), synk = myk(tr + 1.2, S(14) + 1.5, t);
    if (!foran) {
        // tre rekker med skip. De forsvinner bak fyret der kysten begynner
        a.i({ klipp: 'M-900,-200 H2010 V1100 H-900Z' }, () => {
        for (const [rad, y, s, k, f] of [[0, 556, .24, 7, F1], [1, 580, .36, 5, F0], [2, 610, .5, 3, undefined]]) for (let i = 0; i < k; i++) { const u = inn(t, fl - 1.4 + rad * .5 + i * .16, .9), x = (rad === 2 ? 900 : 250) + i * [270, 330, 430][rad] + (t - S(11)) * (3 + rad * 2.5) + [660, 700, 430][rad] * bak; (i + rad) % 2 ? X.lasteskip(x - 900 * (1 - u), y, s, t + i, { f, last: rad > 0, royk: rad > 0 }) : X.tanker(x - 900 * (1 - u), y, s, t + i, { f, flagg: rad > 0 ? 1 : 0, royk: rad > 0 }); }
        });
        // det siste skipet havner utenfor
        const sx = bland(560, 330, bak), sy = 628; if (synk < .99) a.i({ klipp: 'M-400,-200 H2400 V660 H-400Z' }, () => X.tanker(sx, sy + 330 * synk, .62, t, { r: -.42 * myk(.05, .8, synk), tank: mel(t, tr - .5, tr + .6, .3), royk: t < tr, roykf: '#46566a' }));
        if (t > tr) { const g = Math.min(1, (t - tr) / .6) * (1 - myk(S(14) - .6, S(14) + 1.6, t)); a.spray(rund(sx, 560, 560), [sx, 560, 560, .85 * g], 1); X.royk(sx - 20, 500, 2.1 * g + .01, t, '#1c2431', 9, .5); for (let i = 0; i < 5; i++) X.flamme(sx - 170 + i * 80, 575 + 40 * synk, (.55 + .3 * ((i * 7) % 3) / 2) * g, t, i); if (t < tr + .8) { const u = (t - tr) / .8; al(1 - u, () => { a.f(X.poly(Array.from({ length: 18 }, (_, i) => { const r = (i % 2 ? 90 : 220) * (.4 + u); return [sx + 40 + r * cos(i * PI / 9), 560 + r * sin(i * PI / 9)]; })), C.gull); }); } }
        const kx = bland(-700, 1330, myk(kr - .3, kr + 3.6, t)) + 14 * Math.max(0, t - kr - 4) * (t < ra ? .4 : .4); X.krigsskip(kx, 634, .66, t, {});
        if (t > ra - .2) { const k = inn(t, ra, .5); for (let i = 0; i < 3; i++) { const u = (t * .55 + i / 3) % 1; al(.85 * (1 - u) * k, () => a.s(`M${n(kx + 14 - 330 * u)},${n(370 - 120 * u)} A${n(350 * u + 10)},${n(350 * u + 10)} 0 0 1 ${n(kx + 14 + 330 * u)},${n(370 - 120 * u)}`, C.gull, 7, { over: 1 })); } }
        for (const [i, x, y] of [[0, 0, 190], [1, -330, 290], [2, 260, 330]]) { const u = t - fy - i * .45; if (u > 0) X.fly(-350 + x * .3 + 330 * u * (1 - .04 * u), y + 12 * sin(t + i), .52, t + i, { f: '#5c6b79', lang: 1 }); }
        return;
    }
    // ubåtene under vann
    const D = [[1560, 850, .5], [1180, 960, .56], [800, 880, .5], [1720, 1010, .5], [1300, 790, .4]]; D.forEach(([x, y, s], i) => { const u = myk(ub + i * .22, ub + 2.6 + i * .22, t); if (t < ub) return; const mot = myk(al0 - .4, al0 + 2.4, t), dod = klem((t - (m41 - 1.6 + i * .5)) / 2.6), px = bland(x + 1500 * (1 - u), [1010, 860, 640, 1240, 1060][i], mot), rr = .5 * dod; if (dod < 1) al(1 - myk(.6, 1, dod), () => X.ubat(px, y + 260 * dod * dod, s * 1.15, t, { r: dod > 0 ? -rr : undefined, dod: dod > 0, f: '#22384e' })); if (dod > 0 && dod < 1) for (let j = 0; j < 6; j++) al(.7 * (1 - dod), () => a.s(rund(px + 40 * sin(j * 2.4), y - 260 * ((dod * 1.4 + j / 6) % 1), 7 + j % 3 * 4), C.skum, 3, { over: 1 })); });
    // torpedoen
    const tp = klem((t - tr + 1.5) / 1.5); if (tp > 0 && tp < 1) { const x = bland(600, 390, tp), y = bland(880, 668, tp); I(x, y, 1, .0, () => { X.torpedo(0, 0, -.6); for (let i = 0; i < 7; i++) a.s(rund(60 + i * 24, 20 * i * .9 + 5 * sin(t * 9 + i), 4 + i), C.skum, 3, { over: 1 }); }); }
    // mørket rundt skipet som er alene
    const mo = myk(al0 - .2, al0 + .8, t) * (1 - myk(tr - .2, tr + .2, t)); if (mo > 0) al(.55 * mo, () => a.f('M-200,-100 H2200 V1200 H-200Z M330,570 m-410,0 a410,240 0 1 0 820,0 a410,240 0 1 0 -820,0Z', C.natt2));
    // olje som brenner, og livbåten som ror unna
    const g = myk(ol, ol + 1.6, t) * (1 - myk(S(14) - .8, S(14) + 1.4, t)); if (g > 0) for (let i = 0; i < 9; i++) X.flamme(40 + i * 84 + 8 * sin(t + i), 668 + (i % 3) * 16, (.34 + .13 * (i % 3)) * g * inn(t, ol + Math.abs(i - 3.5) * .18, .5), t, i * 1.3);
    if (t > ov) { const u = myk(ov, ov + 9, t); al(1 - myk(S(14) + 5, S(14) + 6.5, t), () => X.livbat(bland(600, 1050, u), 700, .62 * inn(t, ov, .6), t, 4)); }
    sno(t, .6 * (1 - myk(S(14), S(14) + 2, t)), 40);
    const s6 = paa(t, se, aar - .1); if (s6 > 0) X.skilt(960, 140 - 320 * (1 - s6), 1, t > ko ? 'KONVOI' : 'OPPTIL 60 SKIP', t > ko ? C.gull : C.krem, C.natt, t > ko ? 150 : 100, -.012);
    const s2 = paa(t, aar, tr - .6); if (s2 > 0) X.skilt(1000, 140 - 320 * (1 - s2), 1, '1942', C.natt, C.rust, 150, .015); const s3 = paa(t, a43, m41 - .1); if (s3 > 0) X.skilt(1000, 130 - 320 * (1 - s3), 1, '1943', C.krem, C.natt, 150, -.015);
    // 41 ubåter
    const k4 = paa(t, m41, S(15) - .2, .4); if (k4 > 0) { X.skilt(960, 130 - 320 * (1 - k4), 1, 'MAI 1943: 41 UBÅTER', C.krem, C.natt, 96); for (let i = 0; i < 41; i++) { const q = inn(t, m41 + .3 + i * .035, .25) * Math.min(1, k4); const r = Math.floor(i / 14), x = 210 + (i % 14) * 115 + (r === 2 ? 28 : 0), y = 800 + r * 95; if (q > 0) I(x, y, q * .62, .0, () => { a.f('M-70,0 C-60,-15 -20,-18 0,-18 C40,-18 60,-10 74,0 C60,14 -50,16 -70,0Z M-16,-14 L-12,-40 H12 L18,-14Z', C.krem); a.s('M-52,-34 L52,26 M52,-34 L-52,26', C.rust, 11); }); } }
}
// ---------- 15-16 kaia hjemme
const HJEM = ['kapt', 'kokk', 'gutt', 'vest', 'maskin', 'styr', 'kina', 'kapt3', 'maskin', 'telegraf', 'gutt', 'vest', 'styr', 'kapt2'], BORTE = [4, 11];
export const by = (y, f, m) => { for (const [x, s, c, d] of [[120, .8, '#e3cda0', '#b79d6c'], [420, .95, '#b8553a', '#84382a'], [760, .75, '#d9c08a', '#a98f5c'], [1500, .85, '#8fa08a', '#647560'], [1800, .95, '#d8a765', '#a5783f']]) X.hus(x, y, s, c, d, '#4a3a38'); };
export const brygge = (y, x0 = -1100, x1 = 3000) => { a.f(`M${x0},${y} H${x1} V1300 H${x0}Z`, '#8a6a4c', { mork: '#614832', d: [0, -16], sk: [0, 1080, 0, y + 20, .7] }); for (let x = Math.ceil(x0 / 88) * 88; x < x1; x += 88) a.s(`M${x},${y + 14} V1300`, '#614832', 5); };
/** Fyret der havet slutter og kysten begynner */
const fyr = (t) => { a.f('M-250,1140 L-226,860 L-200,700 L-176,560 L-140,470 L-50,462 L-22,560 L8,700 L30,900 L44,1140Z', '#4c5560', { mork: '#343c47', d: [22, -6], sk: [0, 1080, 0, 560, .6] }); a.s('M-150,560 L-120,690 M-70,520 L-50,640 M-160,760 L-110,860', '#343c47', 7); a.f('M-134,466 L-122,270 H-66 L-54,466Z', C.krem, { mork: C.krem2, d: [12, 0] }); a.f('M-130,400 L-126,336 H-62 L-58,400Z', C.rust, { mork: C.rust2, d: [12, 0] }); a.f(boks(-136, 254, 84, 18, 4), C.natt); a.f(boks(-118, 204, 48, 52), C.gull, { ly: [-94, 230, 60, 1] }); a.f('M-128,206 L-94,170 L-60,206Z', C.rust2); };
export function kai(t, foran) {
    const sl = O(15, 'slutt') - .4, tall = O(15, '3700') - .5, ald = O(15, 'aldri') - .4, fe = O(16, 'feirer') - .4, men = O(16, 'men') - .2, hj = O(16, 'hjem') - .4, fo = O(16, 'mistet') - .4, br = O(16, 'brakker') - .5, jo = O(16, 'jobb') - .3, gaa = S(16) - .9;
    if (foran) { fyr(t); const s0 = paa(t, S(15) + .1, tall - .1); if (s0 > 0) X.skilt(960, 150 - 320 * (1 - s0), 1, t > sl ? 'KRIGEN ER SLUTT' : '1945', C.gull, C.natt, 130, -.012); const s1 = paa(t, tall, gaa); if (s1 > 0) X.skilt(960, 145 - 320 * (1 - s1), 1, '3700 KOM ALDRI HJEM', C.natt, C.krem, 116, .008); return; }
    a.f('M-300,760 C100,560 400,600 700,680 C1000,560 1400,540 2300,740 V1100 H-300Z', '#8d7a5c', { mork: '#6d5c46', d: [0, 14], sk: [0, 860, 0, 600, .5] }); 
    for (const [x, h] of [[290, 420], [610, 380], [1660, 430]]) { const k = inn(t, sl - .2 + x * .0004, .6); X.flagg(x, 860 + 440 * (1 - k), h * 1, t, 1.25); }
    by(850); brygge(850, -170);
    // av hver sjuende mann er det én som mangler
    if (t < gaa + 3) HJEM.forEach((w, i) => { const x = 130 + i * 128, b = BORTE.includes(i), v = b ? myk(tall + (i > 6 ? .5 : 0), tall + 1.4 + (i > 6 ? .5 : 0), t) : 0, [gx, gf] = gang(t, x, x < 960 ? x - 1300 : x + 1300, gaa + (i % 3) * .2, gaa + 3, .4), u = klem((t - S(15) + 2.4 - i * .1) / .5); al(1 - v, () => P(w, gx, 905 + (i % 2) * 16, .3, t, { gaa: gf, vend: gf !== undefined ? (x < 960 ? -1 : 1) : i < 7 ? 1 : -1, uten: t > ald, glad: t > tall ? -.5 : .7, trist: t > tall ? 1 : 0, blikkY: t > ald ? 1 : 0, nikk: t > ald ? .16 : 0, h: gf !== undefined ? null : t > sl && t < tall - .2 ? [[-150, -60], [200, -640 + 26 * sin(t * 9 + i)]] : t > ald ? [[-40, -190], [70, -190]] : null })); if (v > 0) al(1 - myk(gaa + 1, gaa + 2, t), () => { X.lue(gx * 0 + x, 912, .34 * v, 0, i % 2 ? '#2c3b52' : C.rust, i % 2 ? '#1a2537' : C.rust2); al(.6 * v, () => { a.g.save(); a.g.setLineDash([12, 10]); a.s(`M${x - 34},880 V640 C${x - 34},600 ${x + 34},600 ${x + 34},640 V880 M${x - 27},560 a27,33 0 1 0 54,0 a27,33 0 1 0 -54,0Z`, C.krem, 5, { over: 1 }); a.g.restore(); }); }); if (t > ald && !b && gf === undefined) I(gx + 22, 846 + (i % 2) * 16, .24, 0, () => { }); });
    // festen
    if (t > gaa) [['fru', 90], ['herre', 250], ['jente', 380], ['far', 500], ['barn', 620], ['mor', 740]].forEach(([w, x], i) => { const k = inn(t, gaa + .5 + i * .14, .5), sm = w === 'jente' || w === 'barn'; P(w, x, 900 + (i % 2) * 18 + 700 * (1 - k), sm ? .25 : .33, t, { glad: 1, munn: .4 + .3 * sin(t * 6 + i), hopp: 34 * Math.abs(sin(t * 4.2 + i)) * (t > men + 1 ? .35 : 1), h: [[-190, -640], [190, -640 + 30 * sin(t * 8 + i)]], sist: () => { if (i % 2 === 0) X.flagg(200, -640, 130, t, .7); } }); });
    // sjømannen som ikke har noe hjem
    if (t > men - .4) { const [x, f] = t < br ? gang(t, 760, 1120, men, hj + .4, .45) : gang(t, 1120, 1420, br, br + 1.6, .45), hx = 1290; al(1, () => { const k = inn(t, men - .4, .6); I(hx, 868 + 500 * (1 - k), 1.12 * 1, 0, () => X.hus(0, 0, 1, '#a89a80', '#776b56', '#3a3230', 0, '#241c1c')); for (const [w, u] of [['mor', -98], ['far', 126]]) { const v = 1 - myk(fo + .2, fo + 1.5, t); if (k > .9 && v > 0 && t > hj - .3) al(.85 * v * myk(hj - .3, hj + .2, t), () => a.i({ klipp: boks(hx - 140 + (u > 0 ? 224 : 0), 689, 70, 74) }, () => { a.f(boks(hx - 140 + (u > 0 ? 224 : 0), 689, 70, 74), C.gull); P(w, hx + u - 8, 955, .19, t, { glad: .2 }); })); } });
        const b = inn(t, br, .6); if (b > 0) { X.brakke(1700, 884 + 500 * (1 - b), .92, 1); for (const [w, u] of [['styr', 1650], ['kina', 1870]]) if (t > br + .4) P(w, u, 930 + 500 * (1 - inn(t, br + .4, .5)), .31, t, { glad: -.6, trist: 1, blikkY: 1, nikk: .14, h: t > jo ? [[-200, -200], [200, -200]] : null }); }
        P('gutt', x, 925, .36, t, { gaa: f, glad: -.5, trist: 1, blikkY: f === undefined ? -.5 : .3, h: f === undefined ? (t > fo && t < br ? [[-30, -200], [60, -190]] : [[-170, -60], [150, -380]]) : [[-150, -60], [140, -390]], bak: () => X.sekk(70, -290, 1.15), uten: t > fo && t < br }); if (t > fo && t < br) X.lue(1126, 818, .3, .1); }
}
// ---------- 17 natta i brakka: havet kommer inn i rommet
export function rom(t, foran) {
    const na = O(17, 'natta') - .5, ha = O(17, 'havet') - .7, ma = O(17, 'mareritt') - .4, ry = O(17, 'rykker') - .3, st = O(17, 'posttraumatisk') - .8, re = O(17, 'redd') - .3, ov = O(17, 'over') - .2;
    const niva = 690 + 420 * (1 - myk(ha - .3, ha + 2.2, t)) + 330 * myk(st - .2, st + 2.2, t), vaat = klem((960 - niva) / 260), sit = myk(st - .2, st + .7, t);
    if (!foran) {
        a.f('M110,-60 H1810 V930 H110Z', '#3d4454', { sk: [[0, 930, 0, 300, .7], [110, 0, 700, 0, .4]] }); for (let i = 0; i < 15; i++) a.s(`M${170 + i * 118},-60 V900`, '#323949', 6); a.f('M20,890 H1900 V1100 H20Z', '#54402f', { mork: '#3a2c20', d: [0, -14] }); a.f('M70,-60 H128 V1000 H70Z M1792,-60 H1850 V1000 H1792Z', C.tre3);
        // vinduet med månen
        a.f(boks(1270, 130, 330, 330), '#1f3354', { ly: [1470, 250, 220, .5] }); a.f(rund(1480, 240, 52), '#e9dcb8'); for (let i = 0; i < 3; i++) X.sky(1200 + ((t * 14 + i * 190) % 560), 330 + i * 34, .5, '#2b4163'); a.f('M1100,60 H1270 V560 H1100Z M1600,60 H1790 V560 H1600Z M1200,20 H1700 V130 H1200Z M1200,460 H1700 V560 H1200Z', '#3d4454', { sk: [0, 560, 0, 60, .3] }); a.s(boks(1270, 130, 330, 330) + 'M1435,130 v330 M1270,295 h330', '#8f7a5a', 18); a.spray('M1290,460 H1590 L1240,1000 H560Z', [1430, 460, 900, 950, .2], 1);
        a.s('M300,250 H560', C.tre2, 16); X.lue(360, 330, .62, .1); a.f('M470,256 C440,330 430,480 450,560 H560 C580,470 570,330 540,256Z', '#2c3b52', { mork: '#1a2537', d: [12, -6] });
        return;
    }
    // vannet i rommet, ubåten og flammene
    const L = () => niva; if (vaat > 0 || niva < 1080) { al(.5 * vaat, () => X.ubat(bland(1900, 1180, myk(ha + .8, ma + 3, t)), niva + 150, .62, t, { f: '#0d1826' })); }
    if (t > ma - .2) for (let i = 0; i < 6; i++) X.flamme(1130 + i * 105, niva + 26, (.5 + .2 * (i % 3)) * inn(t, ma + i * .12, .5) * (1 - myk(st - .4, st + .5, t)), t, i);
    // senga gynger
    const by_ = bland(905, Math.min(905, niva + 70), vaat), vi = .05 * sin(t * 1.5) * vaat, dirr = (t > ry && t < st ? 1 : t > st ? .25 * (1 - myk(ov, ov + 1.6, t)) : 0) * sin(t * 41) * 7; I(720, by_, 1, vi, () => {
        a.f(boks(-420, -110, 860, 44, 8), C.tre2, { mork: C.tre3, d: [0, -12] }); a.f(boks(-430, -300, 36, 310, 6), C.tre2, { mork: C.tre3, d: [10, 0] }); a.f(boks(420, -200, 36, 210, 6), C.tre2, { mork: C.tre3, d: [10, 0] }); a.f(boks(-392, -156, 812, 52, 18), '#b9b39c', { mork: '#8a8570', d: [0, -14] }); a.f(boks(-388, -206, 190, 62, 28), C.krem, { mork: C.krem2, d: [0, -14] });
        if (sit < .5) { P('gutt', 420 + dirr, -170, .56, t, { r: -PI / 2 + .02 * sin(t * 6) * (t > ma ? 1 : 0), uten: 1, bein: [[[-40, 330], [-50, 640]], [[60, 330], [70, 640]]], blunk: t > na && t < ry + .8 ? 1 : 1, glad: -.7, trist: 1, munn: t > ma ? .3 : 0, nikk: t > ma ? .1 * sin(t * 5) : 0, h: [[-120, -160 + dirr * 2], [150, -230 + dirr * 3]], ht: t > ry ? ['neve', 'neve'] : undefined }); a.f(`M-20,${n(-262 - 6 * sin(t * 1.4))} C120,${n(-290 + dirr)} 300,-262 424,-236 V-110 H-30 C-40,-170 -36,-220 -20,-262Z`, '#6b5a4a', { mork: '#463a2f', d: [8, -14], sk: [0, -110, 0, -240, .5] }); }
        else { a.f('M-380,-190 C-260,-230 -120,-220 -60,-150 H-390Z', '#6b5a4a', { mork: '#463a2f', d: [8, -10] }); P('gutt', 130 + dirr * .5, 85, .54, t, { uten: 1, bein: [[[-90, 100], [-96, 560]], [[96, 100], [120, 560]]], len: .1 - .06 * myk(ov, ov + 2, t), glad: -.5, trist: 1, bryn: t > re ? .9 : .4, blikk: t > re && t < ov ? .9 * Math.sign(sin(t * 3)) : .2, blikkY: t > ov ? .7 : 0, nikk: .08, h: [[-110, -200 + dirr], [120, -190 - dirr]], ht: ['neve', 'neve'] }); }
    });
    if (niva < 1075) { a.f(X.bolge(100, 1820, L, 16, 170, t * .9), 'rgba(28,63,87,.82)', { sk: [0, 1080, 0, niva, .5] }); X.skum(100, 1820, L, 16, 170, t * .9, '#7fa3ab', 6); }
    if (t > re - .4) { const k = mel(t, re - .4, ov + .4, .7); al(.4 * k, () => X.ubat(1500, 640, .55, t, { f: '#0d1826' })); }
    const s = paa(t, st, S(18) - .4, .5); if (s > 0) X.skilt(960, 92 - 300 * (1 - s), 1, 'POSTTRAUMATISK STRESS', C.krem, C.natt, 86, -.01);
}
