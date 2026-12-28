// Menneskene, bygd videre fra filmer/bill-of-rights/folk.js: trekantet hatt, nattlue, pudret hår med sløyfe, prestekrage, maske og uniform. Alle ser mot høyre; sx = -1 snur dem. Føttene er i (0,0), issen ved -560.
import { klem, TAU } from '/stiler/kunst.js'; import { B, GULL, ORANSJE, GULLM, ell, kurve, boks } from '/stiler/delft.js';
const HUD = '#fbfbf8', SK = [-9, -5, 0.2];
/** Kronen: det eneste gullet på hele veggen. (0,0) er midt under kanten. */
export function krone(D, x, y, s, r = 0, { w = 4 } = {}) {
    D.i(x, y, s, () => {
        D.f('M-62,-24 C-92,-74 -58,-122 0,-112 C58,-122 92,-74 62,-24Z', ORANSJE, { w, sk: [-16, -6, 0.35, '150,50,10'], kant: '#5c2408' });
        D.f('M-64,-22 C-104,-86 -52,-140 0,-116 C52,-140 104,-86 64,-22 L48,-24 C78,-78 46,-114 0,-94 C-46,-114 -78,-78 -48,-24Z', GULL, { w, kant: '#5c2408' }); D.f('M-10,-24 C-14,-60 -12,-90 0,-112 C12,-90 14,-60 10,-24Z', GULL, { w, kant: '#5c2408' });
        for (const k of [-1, 1]) for (const [a, b] of [[80, -76], [72, -104], [46, -122]]) D.f(ell(k * a * 0.97, b, 6.5), HUD, { w: w * 0.6, kant: '#5c2408' });
        for (const [a, q] of [[-44, 0.8], [0, 1], [44, 0.8]]) D.i(a, -26, q, () => D.f('M-5,2 L-5,-12 L-17,-9 L-17,-27 L-5,-23 L-8,-37 L8,-37 L5,-23 L17,-27 L17,-9 L5,-12 L5,2Z', GULL, { w, kant: '#5c2408' }));
        D.f('M-68,-30 C-30,-16 30,-16 68,-30 L66,0 C30,14 -30,14 -66,0Z', GULL, { w, sk: [-14, 0, 0.3, '180,80,10'], kant: '#5c2408' }); for (const [a, b] of [[-46, -8], [-23, -3], [0, -1], [23, -3], [46, -8]]) D.f(ell(a, b, 6.5, 5.5), a % 2 ? B[3] : HUD, { w: w * 0.6, kant: '#5c2408' });
        D.f(ell(0, -122, 11), GULL, { w, kant: '#5c2408' }); D.f('M-4,-132 L-4,-142 L-14,-139 L-14,-153 L-4,-150 L-7,-163 L7,-163 L4,-150 L14,-153 L14,-139 L4,-142 L4,-132Z', GULL, { w, kant: '#5c2408' }); D.s('M-54,-60 C-62,-84 -48,-104 -28,-110', 4, '#fff3cf');
    }, { r });
}
const krøll = (D, x, y, r, f, w = 2.6) => { D.f(ell(x, y, r, r * 0.94), f, { w, sk: [-r * 0.32, -r * 0.3, 0.3] }); D.s(`M${x - r * 0.55},${y + r * 0.1} C${x - r * 0.5},${y - r * 0.7} ${x + r * 0.6},${y - r * 0.6} ${x + r * 0.5},${y + r * 0.1} C${x + r * 0.4},${y + r * 0.55} ${x - r * 0.2},${y + r * 0.5} ${x - r * 0.12},${y + r * 0.05}`, w * 0.7); };
/** Håret som ligger bak halsen og skuldrene */
function hodeBak(D, stil, h) {
        if (stil === 'parykk') { D.f('M-34,-84 C-66,-60 -70,10 -74,62 C-60,86 -20,84 0,70 L44,64 C66,40 58,-40 40,-80Z', h, { w: 4 }); for (const [a, b, q] of [[-52, -58, 17], [-62, -28, 19], [-66, 4, 19], [-64, 36, 19], [-52, 64, 17]]) krøll(D, a, b, q, h); }
        if (stil === 'pisk') { D.f('M-26,-40 C-46,-30 -48,10 -42,60 C-38,74 -26,74 -22,60 C-20,20 -16,-10 -10,-30Z', h, { w: 3.6, sk: SK }); D.f('M-36,-14 C-66,-34 -72,6 -40,-4 C-16,8 -8,-30 -36,-14Z', B[6], { w: 3 }); }
        if (stil === 'langt') { D.f('M-32,-84 C-60,-50 -52,0 -62,52 C-46,70 -18,60 -6,44 L36,40 C50,10 48,-40 38,-76Z', h, { w: 4, sk: SK }); D.s('M-40,-60 C-50,-20 -42,20 -50,48 M-30,-50 C-36,-10 -30,20 -34,52', 2.4); }
        if (stil === 'kvinne') { D.f('M-28,-70 C-52,-40 -44,10 -58,44 C-44,56 -28,44 -24,20 L-10,-20Z', h, { w: 4 }); krøll(D, -46, 24, 14, h); krøll(D, -50, 48, 12, h); }
}
/** Hodet i halvprofil. (0,0) er halsen, issen ved -108. m: blikk [x,y], bryn -1..1 (sint..redd), munn -1..1, gap 0..1, lukk 0..1 */
export function hode(D, x, y, s, k, m = {}, r = 0) {
    const [bx, by] = m.blikk ?? [0.4, 0], bryn = m.bryn ?? 0, munn = m.munn ?? 0.2, gap = m.gap ?? 0, lukk = m.lukk ?? 0, h = k.haarT ?? B[4], stil = k.haar ?? 'kort';
    D.i(x, y, s, () => {
        if (!m.utenBak) hodeBak(D, stil, h);
        if (stil === 'skaut') D.f('M-36,-70 C-52,-30 -46,0 -40,14 L20,16 L20,-20Z', B[1], { w: 4, sk: SK });
        D.f('M-18,-30 L-22,16 C-6,26 12,24 22,12 L18,-14Z', HUD, { w: 3, sk: [-4, 20, 0.3] });
        if (stil !== 'parykk') { D.f('M-26,-64 C-42,-68 -42,-42 -26,-40Z', HUD, { w: 3 }); }
        D.f('M-27,-60 C-31,-92 -9,-105 10,-103 C31,-101 38,-85 36,-67 C37,-59 40,-51 39,-42 C37,-22 27,-4 12,-4 C-8,-4 -25,-20 -27,-42Z', HUD, { w: 3.6, sk: [8, -4, 0.14] });
        D.v(ell(-4, -33, 12, 8), B[2], 0.45); D.v(ell(33, -34, 6, 7), B[2], 0.4); if (k.gammel) D.s('M-6,-40 C-10,-32 -8,-24 -4,-20 M-2,-84 C8,-87 20,-87 28,-84 M2,-90 C10,-92 20,-92 26,-90 M-4,-48 C0,-45 5,-45 9,-47', 1.8, B[4]);
        // øyne
        for (const [ex, q] of [[2, 1], [25, 0.8]]) { const a = 5.6 * (1 - lukk) * (1 + Math.max(0, m.stor ?? 0) * 0.5); if (a > 1.2) { D.f(ell(ex, -57, 7.6 * q, a), '#fff', { w: 1.6 }); D.klipp(ell(ex, -57, 7.6 * q, a), () => { D.v(ell(ex + bx * 3.4, -57 + by * 3, 4.3 * q, 4.6), B[6]); D.v(ell(ex + bx * 3.4 + 1.4, -58.8 + by * 3, 1.3), '#fff'); }); } D.s(`M${ex - 8.6 * q},${-56} C${ex - 4},${-58 - a} ${ex + 4},${-58 - a} ${ex + 8.4 * q},${-57}`, 3); const d = q === 1 ? 1 : -1, ny = -70 - Math.abs(bryn) * 2.5; D.s(`M${ex - 9 * q},${ny + (d > 0 ? bryn * 5 : -bryn * 5)} Q${ex},${ny - 4} ${ex + 9 * q},${ny + (d > 0 ? -bryn * 5 : bryn * 5)}`, k.kvinne ? 2.6 : 4.4, k.gammel ? B[4] : B[6]); }
        D.s(k.nese === 'krok' ? 'M29,-49 C34,-51 43,-43 39,-36 C34,-32 26,-34 21,-38' : k.kvinne || k.barn ? 'M25,-48 C28,-45 31,-42 28,-39 C25,-37 21,-38 19,-40' : 'M25,-51 C28,-47 35,-42 32,-37 C28,-33 21,-35 18,-39', 3);
        if (gap > 0.05) { D.f(ell(19, -22, 9, 2 + gap * 9), B[6], { w: 2 }); D.v(ell(19, -18 + gap * 4, 5, 1 + gap * 3), B[3]); } else D.s(`M7,${-22 - munn * 4} Q18,${-22 + munn * 8} 30,${-23 - munn * 4}`, 3.2); D.s('M14,-12 Q19,-9.5 24,-12', 1.8, B[4]);
        if (k.bart) D.s('M17,-32 C10,-33 4,-30 0,-25 M20,-32 C27,-33 33,-30 37,-26', 5, h); if (k.skjegg) D.f('M-26,-44 C-24,-6 0,16 14,16 C30,14 40,-8 39,-38 C30,-30 8,-34 -4,-28 C-14,-26 -20,-34 -26,-44Z', h, { w: 3 }), D.s('M8,-22 Q18,-16 30,-23', 3, '#fff');
        // håret foran
        if (stil === 'parykk') { D.f('M8,-94 C-2,-120 -30,-122 -42,-100 C-60,-86 -56,-56 -48,-40 C-36,-34 -28,-44 -28,-60 C-22,-78 -8,-86 8,-94Z', h, { w: 4, sk: [-10, -8, 0.3] }); D.f('M8,-94 C16,-120 40,-116 46,-98 C58,-84 54,-60 48,-44 C40,-44 38,-58 37,-70 C32,-84 20,-90 8,-94Z', h, { w: 4 }); D.s('M-2,-102 C-22,-108 -40,-90 -42,-60 M-4,-96 C-20,-98 -34,-82 -36,-56 M18,-102 C34,-104 44,-88 46,-66', 2.4); for (const [a, b, q] of [[-42, -30, 14], [-46, -2, 16], [-44, 28, 16], [-36, 56, 15], [47, -30, 11], [49, -8, 12], [48, 16, 13], [44, 40, 13]]) krøll(D, a, b, q, h); }
        else if (stil === 'langt') { D.f('M10,-98 C-14,-120 -46,-104 -46,-66 C-48,-30 -42,-6 -48,24 C-34,24 -26,-10 -27,-46 C-22,-74 -6,-86 10,-98Z', h, { w: 4, sk: SK }); D.f('M10,-98 C30,-116 50,-96 48,-66 C50,-40 48,-10 52,14 C42,14 38,-20 38,-60 C34,-82 24,-92 10,-98Z', h, { w: 4 }); D.s('M-2,-100 C-26,-98 -38,-74 -38,-36 M24,-100 C38,-92 42,-70 43,-36', 2.4); }
        else if (stil === 'kvinne') { D.f('M-30,-44 C-46,-92 -20,-122 8,-118 C40,-120 52,-90 38,-62 C36,-82 24,-92 8,-92 C-10,-90 -22,-74 -30,-44Z', h, { w: 4, sk: [-8, -8, 0.3] }); D.f(ell(-24, -104, 20, 17), h, { w: 3.6 }); D.s('M-38,-104 C-32,-116 -16,-116 -10,-106 M-16,-92 C-4,-108 18,-110 34,-96 M-26,-72 C-20,-90 -8,-98 4,-100', 2.4); krøll(D, 42, -48, 8, h); krøll(D, -33, -40, 9, h); if (k.perler) for (let i = 0; i < 6; i++) D.f(ell(-30 + i * 11, -98 - Math.sin((i / 5) * 3.1) * 18, 4), '#fff', { w: 1.6 }); }
        else if (stil === 'pisk') { D.f('M-32,-40 C-48,-94 -20,-124 12,-120 C40,-118 48,-94 38,-72 C32,-90 20,-96 6,-94 C-10,-92 -20,-74 -22,-44Z', h, { w: 4, sk: SK }); for (const [a, b] of [[-31, -52], [-31, -35]]) D.f(ell(a, b, 15, 8.5), h, { w: 3, sk: [-4, -3, 0.3] }); D.s('M-14,-104 C2,-114 20,-112 32,-98', 2.2); }
        else if (stil === 'kort') { D.f('M-32,-42 C-44,-90 -20,-116 10,-114 C38,-114 46,-90 38,-68 C34,-84 22,-90 8,-90 C-8,-88 -20,-72 -24,-44Z', h, { w: 4, sk: SK }); }
        else if (stil === 'skaut') { D.f('M-32,-30 C-50,-86 -24,-120 8,-118 C38,-118 50,-92 40,-68 C30,-88 6,-92 -10,-80 C-22,-66 -22,-44 -16,-24 C-10,-8 2,0 10,2 L-6,14 C-24,2 -30,-14 -32,-30Z', B[1], { w: 4, sk: [-8, -6, 0.25] }); D.s('M-20,-100 C-32,-80 -30,-56 -24,-36', 2.4); }
        else if (stil === 'barn') D.f('M-26,-70 C-28,-100 0,-118 14,-108 C32,-108 38,-94 36,-80 C24,-90 -4,-96 -26,-70Z', h, { w: 3 });
        if (k.hatt === 'tre') { D.f('M-32,-98 C-36,-150 40,-152 40,-98Z', k.hattT ?? B[5], { w: 4 }); D.f('M-78,-112 C-52,-84 -10,-78 14,-82 C40,-84 66,-96 82,-122 C52,-116 40,-138 8,-134 C-24,-136 -44,-112 -78,-112Z', k.hattT ?? B[5], { w: 4.4, lys: [4, 8, 0.2] }); D.s('M-74,-112 C-48,-88 -10,-83 14,-87 C40,-89 62,-98 78,-120', 5, k.baand ?? B[1]); D.f(ell(-22, -106, 8), k.kokarde ?? B[0], { w: 2.6 }); }
        else if (k.hatt === 'natt') { const u = k.lue ?? 0; D.f(`M-38,-88 C-44,-138 -10,-152 16,-146 C52,-140 74,-124 ${88 + u},-70 C${80 + u},-64 ${74 + u},-70 ${70 + u},-76 C62,-100 50,-104 40,-92Z`, k.lueT ?? B[1], { w: 4.4, sk: [-8, -10, 0.25] }); D.s('M-20,-138 C-26,-120 -26,-108 -22,-96 M8,-147 C4,-126 4,-112 8,-94 M38,-138 C34,-120 32,-108 32,-96', 6, B[3]); D.f('M-44,-98 C-20,-108 24,-110 46,-100 C52,-92 50,-80 44,-78 C20,-88 -18,-86 -42,-74 C-50,-80 -50,-92 -44,-98Z', B[0], { w: 4 }); D.f(ell(80 + u, -62, 13), B[4], { w: 3.4 }); }
        else if (k.hatt) { D.f('M-74,-92 C-40,-74 40,-74 78,-96 C60,-116 40,-112 32,-110 C34,-150 -28,-152 -30,-108 C-44,-112 -62,-108 -74,-92Z', k.hattT ?? B[5], { w: 4, lys: [6, 10, 0.18] }); D.s('M-31,-108 C-10,-98 14,-98 33,-110', 6, k.baand ?? B[1]); }
        if (k.hatt === 'fjær') D.f('M-26,-108 C-50,-150 -90,-140 -104,-112 C-84,-122 -70,-112 -60,-100 C-50,-96 -36,-98 -26,-108Z', ORANSJE, { w: 3 });
        if (k.maske) { D.f('M-14,-74 C-4,-82 10,-76 14,-68 C20,-76 34,-80 42,-72 C46,-58 38,-46 28,-48 C20,-48 16,-54 13,-54 C8,-46 -4,-42 -12,-50 C-18,-58 -18,-68 -14,-74Z', k.maske, { w: 3.4 }); D.s('M-14,-66 L-34,-72', 4, k.maske); for (const [a, q] of [[1, 1], [28, 0.85]]) { D.f(ell(a, -60, 8 * q, 5), '#fff', { w: 2 }); D.v(ell(a + 2, -60, 3.4, 3.8), B[6]); } }
        if (k.krone) krone(D, 4, -92, 0.62, k.kroneR ?? -0.03);
    }, { r });
}
/** Hånd. a: retningen fingrene peker. t: grep | aapen | pek */
export function hand(D, x, y, a, t = 'grep', s = 1) { D.i(x, y, s, () => { if (t === 'pek') { D.f('M-4,-13 C12,-18 22,-14 26,-9 L58,-9 C64,-8 64,-1 58,0 L28,2 C28,10 16,16 -4,13Z', HUD, { w: 3 }); D.s('M26,2 C22,6 16,6 12,4', 2); } else if (t === 'aapen') { D.f('M-4,-12 C8,-18 18,-18 26,-20 L46,-26 C52,-26 52,-19 47,-17 L34,-12 L56,-12 C62,-11 61,-4 56,-3 L36,-2 L52,3 C56,7 52,12 47,10 L30,8 C18,16 6,14 -4,12Z', HUD, { w: 3 }); D.f('M8,-14 C10,-28 20,-34 24,-30 C27,-26 20,-20 20,-14Z', HUD, { w: 3 }); } else { D.f('M-4,-13 C10,-20 28,-16 30,-2 C30,12 12,18 -4,13Z', HUD, { w: 3 }); D.s('M20,-12 L28,-10 M22,-4 L30,-3 M20,4 L28,4', 2); } }, { r: a }); }
/** Arm fra skulder til hånd, med vid mansjett */
export function arm(D, sx, sy, hx, hy, f, { b = 1, t = 'grep', ha, l1 = 104, l2 = 100, w = 25, mans = B[0] } = {}) {
    let dx = hx - sx, dy = hy - sy, d = Math.hypot(dx, dy); const mx = l1 + l2 - 3; if (d > mx) { hx = sx + (dx / d) * mx; hy = sy + (dy / d) * mx; dx = hx - sx; dy = hy - sy; d = mx; } const v = Math.atan2(dy, dx), c = Math.acos(klem((l1 * l1 + d * d - l2 * l2) / (2 * l1 * Math.max(d, 1)), -1, 1)), ex = sx + Math.cos(v + b * c) * l1, ey = sy + Math.sin(v + b * c) * l1, u = Math.atan2(hy - ey, hx - ex), n = [-Math.sin(u), Math.cos(u)], o = [Math.cos(u), Math.sin(u)], q = Math.atan2(ey - sy, ex - sx), m = [-Math.sin(q), Math.cos(q)];
    hand(D, hx - o[0] * 2, hy - o[1] * 2, ha ?? u, t, 1.05); const P = (x, y, k, z, e = 0, y0 = [0, 0]) => [x + k[0] * z + y0[0] * e, y + k[1] * z + y0[1] * e];
    D.f(kurve([P(hx, hy, n, 21, -8, o), P(hx, hy, n, -21, -8, o), P(hx, hy, n, -24, -24, o), P(hx, hy, n, 24, -24, o)], 1), mans, { w: 3 });
    const Q = [P(sx, sy, m, w), P(ex, ey, m, w * 0.86), P(ex, ey, n, w * 0.86), P(hx, hy, n, w * 1.25, -22, o), P(hx, hy, n, -w * 1.25, -22, o), P(ex, ey, n, -w * 0.86), P(ex, ey, m, -w * 0.86), P(sx, sy, m, -w)]; D.f(kurve(Q, 1), f, { w: 4, sk: [-7, -8, 0.3] });
    D.s(kurve([P(hx, hy, n, w * 1.2, -46, o), P(hx, hy, n, 0, -40, o), P(hx, hy, n, -w * 1.2, -46, o)]), 3);
}
export const K = {
    karl: { haar: 'kort', haarT: B[2], frakk: B[5], vest: GULL, hatt: 'tre', hattT: B[6], belte: 1, nese: 'krok' },
    ulrika: { haar: 'kvinne', haarT: B[4], kvinne: 1, perler: 1, kjole: B[3], under: B[0] }, fredrik: { haar: 'parykk', haarT: B[2], frakk: B[4], vest: B[0], sjerf: 0 },
    gustav: { haar: 'pisk', haarT: B[1], frakk: B[3], vest: B[0], nese: 'krok' }, horn: { haar: 'parykk', haarT: B[1], gammel: 1, frakk: B[4], vest: B[1] },
    a1: { haar: 'parykk', haarT: B[2], frakk: B[4], vest: B[0] }, a2: { haar: 'parykk', haarT: B[4], frakk: B[2], vest: B[0], bart: 1 }, a3: { haar: 'parykk', haarT: B[1], gammel: 1, frakk: B[5], vest: B[2] },
    r1: { haar: 'pisk', haarT: B[1], frakk: B[4], vest: B[0] }, r2: { haar: 'pisk', haarT: B[2], frakk: B[2], vest: B[1], gammel: 1 }, r3: { haar: 'pisk', haarT: B[0], frakk: B[5], vest: B[2], nese: 'krok' }, r4: { haar: 'pisk', haarT: B[3], frakk: B[3], vest: B[0] },
    p1: { haar: 'langt', haarT: B[2], frakk: B[6], vest: B[5], prest: 1 }, p2: { haar: 'kort', haarT: B[1], gammel: 1, frakk: B[6], vest: B[5], prest: 1, skjegg: 0 },
    b1: { haar: 'pisk', haarT: B[4], frakk: B[2], vest: B[1], hatt: 'tre' }, b2: { haar: 'kort', haarT: B[5], frakk: B[3], vest: B[1], bart: 1, hatt: 'tre', hattT: B[4] },
    bonde: { haar: 'kort', haarT: B[4], frakk: B[2], vest: B[0], hatt: 1, hattT: B[3], enkel: 1 }, bonde2: { haar: 'langt', haarT: B[3], frakk: B[1], vest: B[2], hatt: 1, hattT: B[4], enkel: 1, skjegg: 1 },
    kone: { haar: 'skaut', kvinne: 1, kjole: B[2], under: B[0], enkel: 1 }, kone2: { haar: 'skaut', kvinne: 1, kjole: B[4], under: B[1], enkel: 1 }, svenn: { haar: 'kort', haarT: B[5], frakk: B[3], vest: B[0], enkel: 1 }, gutt: { haar: 'barn', haarT: B[4], barn: 1, frakk: B[3], vest: B[0], enkel: 1 }, jente: { haar: 'kvinne', haarT: B[4], kvinne: 1, barn: 1, kjole: B[3], under: B[0], enkel: 1 }, husmann: { haar: 'kort', haarT: B[3], frakk: B[1], vest: B[2], enkel: 1, skjegg: 1 },
    sensor: { haar: 'parykk', haarT: B[3], gammel: 1, frakk: B[6], vest: B[1], nese: 'krok' }, sol: { haar: 'pisk', haarT: B[2], frakk: B[4], vest: B[0], hatt: 'tre', uni: 1, belte: 1 }, solK: { haar: 'langt', haarT: B[3], frakk: B[4], vest: B[1], hatt: 'tre', uni: 1, belte: 1 },
};
/** Hel figur. o: arm [bak, foran] = {h: [x, y], b, t}, mine, nikk (hodet), len (kroppen), gaa (fase), bein: 0 skjuler beina, under: tegn bak foran-armen */
export function folk(D, navn, x, y, s, t, o = {}) {
    const k = { ...(typeof navn === 'string' ? K[navn] : navn), ...o.k }, ph = o.fase ?? x * 0.013, pust = Math.sin(t * 1.7 + ph) * 2.2, m = o.mine ?? {}, blunk = (t * 0.27 + ph) % 1 < 0.035 ? 1 : 0, mine = { ...m, lukk: Math.max(m.lukk ?? 0, blunk) }, g = o.gaa, A = o.arm ?? [];
    D.i(x, y, s, () => {
        const hopp = g != null ? -Math.abs(Math.sin(g)) * 9 : 0; if (o.bein !== 0) D.v(ell(0, 0, k.kvinne ? 130 : 92, 13), B[4], 0.35);
        D.i(0, hopp, 1, () => {
            const ned = [[98, -200], [-34, -184]], a0 = { h: ned[0], b: 1, ...A[0] }, a1 = { h: ned[1], b: 1, ...A[1] };
            if (k.kappe) { D.f(`M-52,${-404 + pust} C-110,-330 -120,-150 -150,-6 C-80,10 60,10 128,-6 C96,-150 92,-330 60,${-404 + pust}Z`, B[4], { w: 4.5, sk: [-18, 0, 0.35] }); D.s('M-96,-250 C-104,-160 -112,-90 -124,-20 M86,-250 C92,-160 98,-90 108,-16', 3); }
            const HX = 4 + (o.dx ?? 0), HY = -414 + pust, HR = (o.nikk ?? 0) + Math.sin(t * 0.9 + ph) * 0.012, HS = k.barn ? 1.12 : 1.1; D.i(HX, HY, HS, () => hodeBak(D, k.haar, k.haarT), { r: HR });
            const f = k.kvinne ? k.kjole : k.frakk; arm(D, k.kvinne ? 40 : 48, -372 + pust, a0.h[0], a0.h[1], f, { ...a0, b: a0.b });
            if (k.kvinne) {
                D.f('M-44,-250 C-80,-190 -132,-90 -148,0 C-60,16 70,16 150,0 C132,-90 84,-190 48,-250Z', f, { w: 4.5, sk: [-20, 0, 0.3] }); D.f('M-8,-250 C-26,-160 -46,-70 -52,6 C0,12 40,12 70,6 C60,-80 40,-170 22,-250Z', k.under, { w: 3.6 }); D.s('M-68,-180 C-90,-120 -104,-60 -110,-6 M72,-190 C96,-130 108,-70 114,-6 M-6,-160 C-14,-100 -18,-50 -20,0 M26,-160 C34,-100 38,-50 40,0', 2.6); if (!k.enkel) for (let i = 0; i < 4; i++) D.s(`M${-46 + i * 3},${-30 - i * 9} q14,12 28,0 q14,12 28,0 q14,12 28,0 q10,8 22,0`, 2.2, B[3]);
                D.f(`M-50,${-396 + pust} C-60,-340 -46,-290 -42,-244 C-10,-226 20,-226 48,-244 C52,-290 66,-340 56,${-396 + pust} C30,${-384 + pust} -20,${-384 + pust} -50,${-396 + pust}Z`, f, { w: 4.5, sk: [-12, 0, 0.3] }); D.f(`M-34,${-402 + pust} C-14,${-352 + pust} 26,${-352 + pust} 44,${-402 + pust} C24,-420 -14,-420 -34,${-402 + pust}Z`, HUD, { w: 3 }); if (k.enkel) D.f(`M-46,${-400 + pust} L6,-318 L54,${-400 + pust} L36,-412 L6,-362 L-26,-412Z`, B[0], { w: 3 }); else { D.s(`M-40,${-396 + pust} C-14,${-344 + pust} 26,${-344 + pust} 50,${-396 + pust}`, 7, B[0]); D.s('M4,-340 L4,-250 M-8,-330 L16,-330 M-7,-310 L15,-310 M-6,-290 L14,-290 M-6,-270 L14,-270', 2.4); for (let i = 0; i < 6; i++) D.f(ell(-18 + i * 9, -404 + Math.sin((i / 5) * 3.1) * 13 + pust, 4), '#fff', { w: 1.6 }); }
            } else {
                if (o.bein !== 0) for (const [i, bx] of [[0, 26], [1, -24]]) { const v = g != null ? Math.sin(g + i * Math.PI) * 0.42 : i ? -0.04 : 0.06; D.i(bx, -190, 1, () => { D.f('M-24,0 C-26,70 -20,90 -18,104 C-22,130 -16,160 -12,176 L14,176 C18,150 22,130 18,104 C22,80 24,50 24,0Z', B[0], { w: 3.8, sk: [-8, 0, 0.25] }); D.f('M-22,60 C-22,84 -20,96 -19,104 L19,104 C22,90 23,76 23,60Z', k.enkel ? B[2] : f, { w: 3.4 }); D.f('M-17,172 L14,172 C22,178 46,180 50,190 L-16,190Z', B[6], { w: 3 }); if (!k.enkel) D.f(boks(8, 172, 14, 10), B[1], { w: 2 }); }, { r: -v }); }
                D.f(`M-58,${-398 + pust} C-72,-320 -58,-260 -70,-190 C-82,-140 -96,-112 -104,-84 C-50,-66 50,-66 104,-84 C94,-116 84,-150 72,-190 C64,-260 78,-320 66,${-398 + pust} C40,-414 -30,-414 -58,${-398 + pust}Z`, f, { w: 4.5, sk: [-18, 0, 0.3] });
                D.f(`M-14,${-396 + pust} C-24,-300 -22,-200 -34,-112 C-10,-104 20,-104 44,-112 C36,-200 38,-300 30,${-396 + pust}Z`, k.vest, { w: 3.6 }); D.s('M8,-330 L6,-120', 2.4); for (let i = 0; i < 7; i++) D.f(ell(-1, -318 + i * 29, 3.6), B[0], { w: 1.8 }); if (!k.enkel) { D.s('M58,-196 l22,-4 M60,-180 l22,-4 M-78,-196 l22,4 M-80,-180 l22,4', 3); D.s('M-70,-190 C-60,-150 -66,-110 -70,-86 M70,-190 C64,-150 68,-110 72,-86', 2.6); }
                if (k.belte) { D.f('M-72,-226 C-30,-212 40,-212 74,-226 L72,-204 C40,-190 -30,-190 -72,-204Z', B[6], { w: 3 }); }
                if (k.sjerf) { D.f(`M-60,${-388 + pust} C-20,-330 40,-262 76,-222 L62,-196 C20,-246 -40,-306 -66,${-350 + pust}Z`, ORANSJE, { w: 4, kant: '#5c2408', sk: [-3, -12, 0.35, '150,50,10'] }); D.f('M56,-220 C80,-226 92,-206 84,-196 C96,-170 98,-140 90,-126 L70,-136 C74,-160 66,-184 58,-196Z', ORANSJE, { w: 3.6, kant: '#5c2408' }); }
                D.f(`M-18,${-412 + pust} C-26,-380 -14,-352 -20,-322 C-4,-312 22,-312 36,-322 C28,-352 42,-380 34,${-412 + pust}Z`, B[0], { w: 3.4 }); if (k.prest) { D.f(`M-20,${-408 + pust} L-30,-318 L4,-322 L6,${-396 + pust}Z M10,${-396 + pust} L12,-322 L46,-318 L36,${-408 + pust}Z`, '#fff', { w: 3.4 }); } if (k.uni) { D.f(`M-60,${-394 + pust} L-74,-372 L-40,-366 L-34,${-398 + pust}Z M68,${-394 + pust} L80,-372 L50,-366 L42,${-398 + pust}Z`, B[1], { w: 3 }); D.s('M-58,-380 L26,-214 M60,-380 L-22,-214', 11, B[0]); } if (!k.enkel && !k.prest) D.s('M-14,-336 q8,8 14,0 q8,8 14,0 q8,8 16,0 M-2,-400 C-4,-370 0,-350 -4,-326 M18,-400 C20,-370 16,-350 22,-326', 2, B[4]);
            }
            if (k.kappe) { D.f(`M-66,${-392 + pust} C-60,-424 60,-424 72,${-392 + pust} C60,-364 34,-362 24,-384 C10,-404 -10,-404 -20,-384 C-32,-360 -58,-364 -66,${-392 + pust}Z`, B[0], { w: 4 }); for (const [a, b] of [[-46, -390], [-34, -376], [-50, -374], [52, -390], [40, -376], [58, -376], [-24, -402], [30, -402]]) D.s(`M${a},${b + pust} l0,9`, 3.6); }
            hode(D, HX, HY, HS, k, { ...mine, utenBak: 1 }, HR);
            o.under?.(); arm(D, k.kvinne ? -40 : -46, -370 + pust, a1.h[0], a1.h[1], f, { ...a1, b: a1.b });
            if (k.bind) D.i(-52, -318 + pust, 1, () => { D.f('M-34,-14 L30,-8 L28,16 L-34,10Z', '#fff', { w: 4 }); D.f('M-30,4 L-50,34 L-34,36 L-20,10Z', '#fff', { w: 3 }); });
            o.over?.();
        }, { r: o.len ?? 0 });
    }, { sx: o.sx ?? 1 });
}
