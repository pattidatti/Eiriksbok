// Folkene, hele figurer i utklippet papir. Null er mellom føttene, og en voksen er rundt 430 høy.
import { p, g, K, rund, boks, sin, cos, PI, klem, bland, tilf } from './verktoy.js';
const n = (x) => +x.toFixed(1), M = '#2a1730';
export const blunk = (t, f) => { const q = 3.6, k = Math.floor((t + f) / q), b = k * q + .5 + tilf((k * 13 + f * 50) | 0)() * 2.4 - f; return 1 - klem(Math.abs(t - b) / .09); };
function ansikt(o, d) {
    const [bx, by] = o.blikk ?? [0, 0], bl = o.blunk ?? 0, st = 1 + .3 * (o.sjokk ?? 0);
    for (const k of [-1, 1]) { if (bl > .6) p.s(`M${k * 25 - 12},-346 Q${k * 25},-338 ${k * 25 + 12},-346`, M, 5, 0); else { p.f(rund(k * 25, -346, 14 * st, 16 * st * (1 - bl)), '#fff', 2); p.f(rund(k * 25 + bx * 6, -346 + by * 6, 7.5), M, 0); p.f(rund(k * 25 + bx * 6 + 2.5, -349 + by * 6, 2.4), '#fff', 0); } const y = -372 - 9 * (o.bryn ?? 0), s = 8 * (o.sint ?? 0); p.s(`M${k * 11},${n(y + s)} Q${k * 25},${n(y - 7)} ${k * 40},${n(y + 3 - s * .4)}`, d.har ?? M, 7, 0); }
    p.f(`M-7,-338 C-13,-322 -14,-314 0,-312 C14,-314 13,-322 7,-338Z`, d.hud2, 0); if (d.skjegg) p.f('M-60,-350 C-62,-290 -36,-248 0,-244 C36,-248 62,-290 60,-350 C48,-318 32,-312 0,-310 C-32,-312 -48,-318 -60,-350Z', d.skjegg, 3);
    const a = o.aapen ?? 0, q = o.glad ?? .5, k = 9 * q, h = 26 * a; if (a < .1) p.s(`M-19,${n(-293 - k * .7)} Q0,${n(-293 + k)} 19,${n(-293 - k * .7)}`, d.skjegg ? '#f3c3a8' : '#6d1f2e', 6, 0); else { p.f(`M-20,${n(-296 - k * .5)} Q0,${n(-296 + k * .5)} 20,${n(-296 - k * .5)} Q17,${n(-290 + h)} 0,${n(-288 + h)} Q-17,${n(-290 + h)} -20,${n(-296 - k * .5)}Z`, '#6d1f2e', 0); p.s(`M-14,${n(-294 - k * .2)} Q0,${n(-293 + k * .5)} 14,${n(-294 - k * .2)}`, '#fff', 5, 0); }
}
const HODE = {
    turban: (d) => { p.f('M-70,-368 C-82,-440 -40,-466 0,-466 C40,-466 82,-440 70,-368 C40,-392 -40,-392 -70,-368Z', d.hatt, 7); p.s('M-66,-384 Q0,-440 58,-440 M-58,-420 Q10,-444 66,-396 M-68,-372 Q0,-408 68,-374', d.hatt2, 7, 0); },
    kofia: (d) => { p.f('M-54,-384 L-48,-438 Q0,-452 48,-438 L54,-384 Q0,-400 -54,-384Z', d.hatt, 6); p.s('M-50,-398 Q0,-414 50,-398', d.hatt2, 6, 0); for (let i = -2; i <= 2; i++) p.f(rund(i * 18, -424 + Math.abs(i), 4), d.hatt2, 0); },
    skaut: () => {}, haar: (d) => { p.f('M-62,-352 C-78,-424 -40,-446 0,-446 C40,-446 78,-424 62,-352 C54,-392 -54,-392 -62,-352Z', d.har, 5); },
    krone: (d) => { HODE.turban(d); p.f('M0,-484 C14,-462 14,-450 0,-436 C-14,-450 -14,-462 0,-484Z', K.rosa, 4); p.f('M4,-470 C10,-520 36,-520 30,-478Z', K.mint, 4); },
    portug: (d) => { p.f('M-78,-384 C-90,-420 -40,-452 10,-448 C70,-446 96,-404 72,-384 C30,-398 -40,-398 -78,-384Z', d.hatt, 6); p.f('M40,-430 C80,-480 130,-470 140,-430 C110,-436 80,-420 60,-406Z', d.hatt2, 5); },
    hatt: (d) => { p.f('M-98,-382 C-40,-404 40,-404 98,-382 C104,-366 -104,-366 -98,-382Z', d.hatt2, 6); p.f('M-54,-386 C-56,-446 -30,-458 0,-450 C30,-458 56,-446 54,-386 C20,-396 -20,-396 -54,-386Z', d.hatt, 5); },
    fletter: (d) => { p.f('M-64,-350 C-78,-424 -40,-448 0,-448 C40,-448 78,-424 64,-350 C52,-396 -52,-396 -64,-350Z', d.har, 5); p.s('M-40,-396 Q-30,-430 -10,-444 M0,-400 V-446 M40,-396 Q30,-430 10,-444', '#4c2f45', 4, 0); }, ingen: () => {},
};
/** d: drakten og hodet. o: aapen, glad, bryn, sint, blikk, blunk, sjokk, vri, gaa (fase), v/h (hendene [x, y]), hold(k), foran() */
export function person(d, x, y, s, o = {}, sx = 1) {
    const gg = o.gaa !== undefined, st = gg ? sin(o.gaa * PI * 2) : 0, hopp = gg ? -9 * Math.abs(st) : 0; if (s <= .005) return;
    p.f(rund(x, y + 4 * s, 96 * s, 15 * s), 'rgba(40,20,50,.18)', 0);
    p.i(x, y, s, o.r ?? 0, () => {
        const F = [[-30 + (gg ? 20 * st : 0), -Math.max(0, st) * 16], [30 - (gg ? 20 * st : 0), -Math.max(0, -st) * 16]];
        if (d.bukse) for (const [i, [fx, fy]] of F.entries()) { const k = i ? 1 : -1; p.s(`M${k * 24},-150 L${n(fx)},${n(fy - 20)}`, d.bukse, 38, 5); p.f(rund(fx + 7, fy - 8, 30, 14), d.sko ?? K.krem, 4); } else for (const [fx, fy] of F) p.f(rund(fx, fy - 7, 24, 12), d.sko ?? d.hud2, 4);
        p.i(0, hopp, 1, .025 * st, () => {
            if (d.bak) d.bak(o);
            const bunn = d.bukse ? -128 : -14, b = d.bukse ? 80 : 96 + (d.vid ?? 0), sv = gg ? 9 * st : 0;
            if (d.kappe) p.f(`M-74,-262 C-104,-200 ${-b - 30 + sv},-90 ${-b - 26 + sv},${bunn + 2} L${b + 26 + sv},${bunn + 2} C${b + 30 + sv},-90 104,-200 74,-262Z`, d.kappe, 9);
            p.f(`M-44,-274 C-76,-266 -80,-240 -78,-200 C-78,${Math.min(-140, bunn - 40)} ${n(-b + sv)},${bunn - 56} ${n(-b + sv)},${bunn} Q0,${bunn + 16} ${n(b + sv)},${bunn} C${n(b + sv)},${bunn - 56} 78,${Math.min(-140, bunn - 40)} 78,-200 C80,-240 76,-266 44,-274Z`, d.farge, 9);
            if (d.pynt) d.pynt(o, bunn, b, sv);
            p.f('M-20,-300 L-24,-262 Q0,-244 24,-262 L20,-300Z', d.hud2, 0);
            p.i(0, -280, 1, (o.vri ?? 0) - .02 * st, () => p.i(0, 280, 1, 0, () => {
                if (d.hode === 'skaut') p.f('M-78,-330 C-88,-420 -44,-454 0,-454 C44,-454 88,-420 78,-330 C76,-290 88,-262 66,-242 C30,-226 -30,-226 -66,-242 C-88,-262 -76,-290 -78,-330Z', d.hatt, 8); else for (const k of [-1, 1]) p.f(rund(k * 62, -338, 12, 16), d.hud2, 3);
                p.f('M-62,-362 C-64,-300 -38,-262 0,-260 C38,-262 64,-300 62,-362 C58,-412 -58,-412 -62,-362Z', d.hud, 6); if (d.kinn) for (const k of [-1, 1]) p.f(rund(k * 41, -312, 13, 9), d.kinn, 0);
                if (d.hode === 'skaut') p.f('M-68,-344 C-66,-398 -30,-410 0,-410 C30,-410 66,-398 68,-344 C82,-400 50,-450 0,-450 C-50,-450 -82,-400 -68,-344Z', d.hatt2 ?? d.hatt, 4);
                ansikt(o, d); HODE[d.hode ?? 'ingen'](d); d.ekstra?.(o);
            }));
            o.foran?.();
            for (const [k, h] of [[-1, o.v ?? [-104, -96 + 10 * st]], [1, o.h ?? [104, -96 - 10 * st]]]) { const ax = k * 66, ay = -236, mx = (ax + h[0]) / 2 + k * 26, my = (ay + h[1]) / 2 + 24; p.s(`M${ax},${ay} Q${n(mx)},${n(my)} ${n(h[0])},${n(h[1])}`, d.arm ?? d.farge, d.armw ?? 40, 6); if (o.hold) o.hold(k, h); p.f(rund(h[0], h[1], 19, 18), d.hud, 4); p.f(rund(h[0] - k * 13, h[1] - 12, 7, 11, k * .5), d.hud, 2); }
            o.sist?.();
        });
    }, sx);
}
const kant = (c, c2) => (o, bunn, b, sv) => { p.f(`M-14,-272 L14,-272 L12,${bunn + 8} L-12,${bunn + 8}Z`, c, 0); p.s(`M${n(-b + sv + 4)},${bunn - 12} Q0,${bunn + 4} ${n(b + sv - 4)},${bunn - 12}`, c2 ?? c, 13, 0); };
const striper = (c) => (o, bunn, b, sv) => { for (let i = 0; i < 4; i++) { const y = -190 + i * 48, w = 74 + i * 6 + (i > 2 ? 4 : 0); if (y < bunn - 14) p.s(`M${-w},${y} Q${sv * .5},${y + 16} ${w},${y}`, c, 11, 0); } };
export const D = {
    ibn: { hud: '#c58a5a', hud2: '#a66e42', skjegg: '#35212b', hode: 'turban', hatt: '#fff6e2', hatt2: '#dccba4', farge: '#2f7f8f', kappe: '#1c5568', pynt: kant('#ffd98a') },
    kjopmann: { hud: '#b57a4c', hud2: '#925c35', skjegg: '#2a1a22', hode: 'turban', hatt: '#ffc93c', hatt2: '#dd9417', farge: '#e8486b', pynt: kant('#ffe3a6', '#b92d57') },
    kone: { hud: '#70432b', hud2: '#54301e', kinn: '#8f5236', hode: 'skaut', hatt: '#8ed8bd', hatt2: '#5fb99b', farge: '#f47e3e', arm: '#70432b', armw: 28, pynt: striper('#ffe08a') },
    fisker: { hud: '#5f3825', hud2: '#472818', hode: 'kofia', hatt: '#ffc93c', hatt2: '#2b62b5', har: '#22141c', farge: '#2b62b5', pynt: kant('#8ed8bd') },
    sultan: { hud: '#8a5535', hud2: '#6b3f26', skjegg: '#221520', hode: 'krone', hatt: '#fff3da', hatt2: '#e0c58c', farge: '#7b3d8f', kappe: '#ffc93c', vid: 16, pynt: kant('#ffc93c', '#ffc93c') },
    sultan2: { hud: '#70432b', hud2: '#54301e', skjegg: '#221520', hode: 'krone', hatt: '#e8486b', hatt2: '#b92d57', farge: '#1b93a0', kappe: '#f47e3e', vid: 16, pynt: kant('#ffe3a6') },
    vakt: { hud: '#64391f', hud2: '#4b2915', hode: 'kofia', hatt: '#e8486b', hatt2: '#ffd98a', farge: '#2f9465', pynt: kant('#ffd98a') },
    murer: { hud: '#64391f', hud2: '#4b2915', hode: 'kofia', hatt: '#fff3da', hatt2: '#1b93a0', farge: '#fff3da', arm: '#64391f', armw: 30, pynt: (o, bunn, b, sv) => { p.f(`M-52,-210 L52,-210 L72,-70 L-72,-70Z`, '#8c4f2d', 4); } },
    portug: { hud: '#f2c9a5', hud2: '#d79c78', kinn: '#eaa088', skjegg: '#7a4a2a', har: '#7a4a2a', hode: 'portug', hatt: '#3a2148', hatt2: '#fff3da', farge: '#3a2148', kappe: '#b92d57', pynt: (o) => { p.f(boks(-46, -286, 92, 26, 12), '#fff3da', 3); for (let i = 0; i < 4; i++) p.f(rund(0, -236 + i * 34, 6), '#ffc93c', 0); } },
    graver: { hud: '#6b3f28', hud2: '#50291a', hode: 'hatt', hatt: '#f5cf8e', hatt2: '#d5944f', farge: '#8ed8bd', bukse: '#8c4f2d', sko: '#673519', har: '#22141c' },
    ungdom: { hud: '#7a4a2f', hud2: '#5c341f', hode: 'fletter', har: '#22141c', farge: '#ffc93c', bukse: '#2b62b5', sko: '#fff3da', arm: '#7a4a2f', armw: 28, pynt: () => p.f(rund(0, -196, 24), '#e8486b', 0), ekstra: () => { p.s('M-66,-344 C-72,-470 72,-470 66,-344', '#e8486b', 10, 4); for (const k of [-1, 1]) p.f(boks(k * 68 - 12, -368, 24, 46, 10), '#e8486b', 4); } },
    barn: { hud: '#8d5a3a', hud2: '#6d4129', kinn: '#aa6b48', hode: 'fletter', har: '#22141c', farge: '#8ed8bd', arm: '#8d5a3a', armw: 30, pynt: striper('#fff3da') },
};
const FOLK = ['#e8486b', '#1b93a0', '#ffc93c', '#7b3d8f', '#2f9465', '#f47e3e', '#fff3da', '#2b62b5'], HUD = [['#70432b', '#54301e'], ['#5f3825', '#472818'], ['#8a5535', '#6b3f26'], ['#a86f47', '#845231']];
/** Folk i mengden: samme bygning, egne farger. */
export const noen = (i, moderne) => { const [hud, hud2] = HUD[(i * 3) % 4], h = ['kofia', 'skaut', 'haar', moderne ? 'fletter' : 'turban'][(i * 5 + 1) % 4], c = FOLK[(i * 3) % 8], c2 = FOLK[(i * 3 + 3) % 8]; return { hud, hud2, har: '#22141c', hode: h, hatt: c2, hatt2: FOLK[(i * 3 + 5) % 8], farge: c, ...(moderne && i % 2 ? { bukse: c2 === c ? '#2b62b5' : c2 } : {}), pynt: i % 2 ? striper(c2) : kant(c2) }; };
/** Mennesker som mørke skikkelser, uten ansikt. */
export function skikkelse(x, y, s, c, o = {}) { p.i(x, y, s, 0, () => { const st = sin((o.gaa ?? 0) * PI * 2); for (const k of [-1, 1]) p.s(`M${k * 16},-120 L${n(k * 18 * st + k * 6)},-8`, c, 24, 3); p.i(0, -5 * Math.abs(st), 1, 0, () => { p.f('M-34,-268 C-62,-258 -62,-200 -56,-90 Q0,-70 56,-90 C62,-200 62,-258 34,-268Z', c, 5); p.i(0, -268, 1, o.boy ?? .2, () => p.f(rund(0, -44, 40, 46), c, 4)); if (o.skaut) p.i(0, -268, 1, o.boy ?? .2, () => p.f('M-46,-40 C-50,-104 50,-104 46,-40 L60,26 L-60,26Z', c, 0)); p.s('M-46,-240 Q-40,-170 24,-164', c, 22, 3); }); }); }
