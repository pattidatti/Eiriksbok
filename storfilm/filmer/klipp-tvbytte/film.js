// «Ring nå! Øksa koster tre sekker salt». TV-shop i utklippet papir: faste kameraer og rene klipp, som i et ekte studio.
import { lerret, klem, myk, bland, tilf } from '/stiler/kunst.js'; import { lastFonter } from '/stiler/vlogg.js';
import { F, Papir, rund, boks, oks, fisk, saltsekk, brod, kniv, skjell, stein, selger, frida, baker } from './figurer.js';
const D = '/filmer/klipp-tvbytte/data/', R = await (await fetch(D + 'tidslinje.json')).json(), MU = await (await fetch(D + 'munn.json')).json(); export const SLUTT = R.slutt;
const A = R.replikker.map((r) => r.start), E = R.replikker.map((r) => r.slutt), SELGER = new Set([0, 2, 4, 6, 8, 10, 12, 14, 16, 18, 20, 22, 23, 25, 27]), sin = Math.sin;
const [C, g] = lerret(), p = new Papir(g); let korn;
export async function start() { await lastFonter(); const [k, q] = lerret(960, 540), r = tilf(7), d = q.createImageData(960, 540); for (let i = 0; i < d.data.length; i += 4) { const v = 236 + r() * 19 - (r() > .985 ? 22 : 0); d.data[i] = v; d.data[i + 1] = v - 2; d.data[i + 2] = v - 6; d.data[i + 3] = 255; } q.putImageData(d, 0, 0); korn = k; }
const v = (t, s) => { let i = -1; while (i < A.length - 1 && t >= A[i + 1] - .05) i++; return i >= 0 && t < E[i] + .12 && SELGER.has(i) === s ? +(MU[Math.round(t * 24)] ?? 0) / 9 : 0; };
const kv = (t, K, d = .35) => K.reduce((q, [s, x]) => (q === null ? x : bland(q, x, myk(s, s + d, t))), null), kp = (t, K, d = .35) => [kv(t, K.map(([s, x]) => [s, x[0]]), d), kv(t, K.map(([s, x]) => [s, x[1]]), d)];
const mel = (t, a, b, m = .3) => myk(a, a + m, t) * (1 - myk(b - m, b, t)), fj = (t, a, d = .45) => { const u = klem((t - a) / d) - 1; return t < a ? 0 : 1 + 2.7 * u * u * u + 1.7 * u * u; }, blunk = (t, f) => { const q = 3.4, k = Math.floor((t + f) / q), b = k * q + .5 + tilf((k * 13 + f * 50) | 0)() * 2.2 - f; return 1 - klem(Math.abs(t - b) / .09); };
const T_SALT = A[5] + 1.46, T_BROD = A[5] + 3.12, T_KNIV = A[5] + 4.92, SOLGT = A[22] + .1, STEIN = A[24] + 2.5, DISK = 800;

// ---------- studio ----------
function bak(t, cx) {
    const u = (k) => (cx - 960) * k; g.fillStyle = '#ffdca8'; g.fillRect(-600, -600, 3200, 2400);
    p.i(960 + u(.45), 830, 1, 0, () => { for (const [r, c] of [[1180, '#ffc58c'], [980, '#ff9d78'], [790, '#f46d78'], [610, '#c94a86'], [440, '#7b3d8f']]) p.f(rund(0, 0, r), c, 15); p.i(0, 0, 1, t * .05, () => { for (let i = 0; i < 16; i++) p.i(0, 0, 1, i * Math.PI / 8, () => p.f('M-26,-330 L26,-330 L46,-420 L-46,-420Z', i % 2 ? '#8f4aa3' : '#a75bb4', 0)); }); });
    for (const [x, y, s, c, f] of [[210, 170, 1, F.gul, 0], [1730, 190, .85, F.mint, 2], [1500, 90, .55, F.gul, 4], [480, 80, .5, F.mint, 1]]) p.i(x + u(.25), y + 8 * sin(t * 1.1 + f), s, .12 * sin(t * .8 + f), () => { p.s('M0,-600 V-60', F.natt, 3, 0); let d = ''; for (let i = 0; i < 20; i++) { const q = i % 2 ? 44 : 84, a = i * Math.PI / 10; d += `${i ? 'L' : 'M'}${(q * Math.cos(a)).toFixed(1)},${(q * sin(a)).toFixed(1)} `; } p.f(d + 'Z', c, 9); });
    p.f('M-600,700 C-200,660 100,720 500,690 C900,660 1300,720 1700,685 C2000,670 2300,700 2600,690 V1800 H-600Z', F.tur2, 14);
}
function disk(t) { p.f(boks(-500, DISK, 2920, 500, 18), F.mint, 16); p.f(boks(-520, DISK - 20, 2960, 44, 14), F.krem, 9); for (let i = 0; i < 16; i++) p.f(rund(-420 + i * 190, DISK + 130, 58), i % 2 ? '#a5e6d4' : F.tur, 5); }
function pidestall(t) {
    const tatt = t > A[18] + 1.9; p.f(rund(960, DISK - 26, 150, 26), F.rosa2, 8); p.f(rund(960, DISK - 44, 150, 26), F.rosa, 5);
    const iHaand = (t > A[0] - .1 && t < E[0] + .3) || (t > A[6] - .2 && t < A[9]); if (!iHaand && t < A[18] + 1.7) oks(p, 960, DISK - 208, 1, .05 * sin(t * 1.3));
}
// ---------- folkene ----------
function sel(t) {
    const lukt = mel(t, A[16] + 1.35, A[18] + .1), sjokk = mel(t, A[20] - .1, A[21] + .3), sulten = mel(t, A[18] - .1, A[19] + .5), tygg = t > A[23] - .5;
    const ven = kp(t, [[0, [-250, 20]], [A[0] + 1.3, [-300, -190]], [A[1], [-240, 20]], [A[2], [-270, -210]], [A[3], [-230, 10]], [A[8], [-150, -190]], [A[9], [-240, 20]], [A[12] - .2, [-120, -160]], [A[13], [-240, 10]], [A[14], [-260, -120]], [A[15], [-240, 10]], [A[18], [-60, -120]], [A[20], [-230, -330]], [A[21], [-240, 10]], [A[22] - .05, [-270, -420]], [A[23] - .3, [-70, -190]], [A[25], [-250, -300]], [A[26], [-240, 0]], [A[27], [-90, -120]]]);
    const hoy = kp(t, [[0, [240, 10]], [A[0] - .2, [280, -170]], [E[0] + .2, [240, 10]], [A[2], [270, -230]], [A[3], [230, 10]], [A[4] + .3, [350, -210]], [A[5], [240, 10]], [A[6] - .2, [270, -200]], [A[8], [250, -160]], [A[9], [240, 10]], [A[10], [300, -330]], [A[11], [240, 10]], [A[12] - .2, [150, -230]], [A[13], [240, 10]], [A[14], [260, -120]], [A[15], [240, 10]], [A[18] + .2, [330, -200]], [A[20], [210, -330]], [A[21], [190, -300]], [A[22] - .05, [270, -420]], [A[23] - .3, [190, -230]], [A[25], [250, -300]], [A[26], [240, 0]], [A[27], [130, -150]]]);
    if (t > A[2] - .1 && t < A[2] + .9 || t > A[14] && t < E[14]) hoy[0] += 26 * sin(t * 15); if (t > A[22] && t < A[22] + .8) { ven[1] -= 50 * Math.abs(sin(t * 12)); hoy[1] -= 50 * Math.abs(sin(t * 12)); }
    // haugen med fisk han alt har
    const h = mel(t, A[2] + .55, A[5] + .1, .35); if (h > .01) p.i(300, DISK + 330 * (1 - h), 1, 0, () => { for (const [x, y, r, c] of [[-170, -40, .3, '#5fa8d8'], [-60, -50, -.2, '#7fbf9a'], [40, -36, .15, '#e98a6a'], [-130, -110, -.35, '#e98a6a'], [-20, -120, .25, '#5fa8d8'], [-80, -180, -.1, '#7fbf9a']]) fisk(p, x, y, 1.05, r, c); });
    p.i(620 + 60 * sulten + 40 * lukt, DISK, 1, .05 * lukt + .06 * sulten, () => selger(p, t, {
        aapen: Math.max(v(t, true), tygg && t < A[23] ? .3 : 0), glad: kv(t, [[0, 1], [A[2], -.4], [A[4], .8], [A[6], 1], [A[8], .7], [A[10], 1], [A[12], -.3], [A[14], -.2], [A[16], -.5], [A[16] + 1.3, .5], [A[18], 1], [A[19], .3], [A[20], -.9], [A[22], 1], [A[23], .3], [A[25], -.5], [A[27], .2]]), sint: kv(t, [[0, 0], [A[2], .5], [A[4], 0], [A[12], .5], [A[14], .7], [A[16], 1], [A[16] + .7, 0], [A[20], -.9], [A[22], 0], [A[25], -.6]]), bryn: kv(t, [[0, .8], [A[2], 0], [A[4], .9], [A[6], 1.3], [A[8], .4], [A[12], -.2], [A[14], .9], [A[16], -.2], [A[16] + 1.3, 1.2], [A[19], .2], [A[20], 1.4], [A[22], 1], [A[23], .5], [A[24], .1], [A[25], 1.5], [A[27], .8]]),
        blikk: kp(t, [[0, [0, 0]], [A[0] + .3, [.8, -.2]], [A[0] + 2.2, [0, 0]], [A[1], [.9, 0]], [A[4] + .3, [.9, -.5]], [A[5], [.8, 0]], [A[6], [.6, -.2]], [A[7], [.9, 0]], [A[8] + .6, [0, 0]], [A[9], [.9, 0]], [A[12], [.2, .8]], [A[13], [.9, 0]], [A[16] + 1.3, [0, -.9]], [A[17] + .5, [1, -.2]], [A[20], [0, .2]], [A[21], [.9, .2]], [A[22] + .4, [0, 0]], [A[23], [.5, .7]], [A[24], [.9, 0]], [STEIN + .4, [1, .1]], [A[27], [.1, .9]], [A[27] + 1.2, [1, 0]], [E[27] + .2, [0, 0]]]), sjokk, blunk: lukt > .3 || sjokk > .3 ? 0 : blunk(t, .7), vri: kv(t, [[0, 0], [A[0] + .3, .05], [A[2], -.06], [A[4], .06], [A[8], 0], [A[12], .08], [A[14], .05], [A[16] + 1.3, -.09], [A[18], .08], [A[20], -.04], [A[23], .04], [A[25], .07], [A[27], .05]]) + .03 * v(t, true), venstre: ven, hoyre: hoy,
        hold: (k) => {
            if (k > 0 && ((t > A[0] - .1 && t < E[0] + .3) || (t > A[6] - .2 && t < A[9]) || (t > A[18] + 1.7 && t < SOLGT + .3))) oks(p, hoy[0] + 6, hoy[1] - 70, 1, .12 + .05 * sin(t * 3));
            if (k > 0 && t > A[12] - .1 && t < A[13] + .1) skjell(p, hoy[0] - 6, hoy[1] - 70, 1.15, .2 * sin(t * 4)); if (k > 0 && t > A[23] - .3 && t < A[25]) skjell(p, hoy[0], hoy[1] - 72, 1.1, .15);
            if (k < 0 && t > A[23] - .3 && t < A[25] + .2) brod(p, ven[0] + 8, ven[1] - 46, .72, -.5);
            if (k < 0 && t > A[27] - .05) p.i((ven[0] + hoy[0]) / 2, ven[1] - 34, 1, 0, () => { const o = myk(A[27] + .3, A[27] + .8, t); p.f(boks(-76, -44, 152, 88, 12), '#8a4a2c', 7); if (o > 0) p.f(`M-76,-40 L76,-40 L${70},${-40 - 80 * o} L${-70},${-40 - 80 * o}Z`, '#a35d38', 6); p.f(boks(-62, -22, 124, 8, 4), '#5d2f1a', 0); skjell(p, -30, -34 - 20 * o, .5, -.2); skjell(p, 24, -34 - 20 * o, .5, .2); });
        },
    }));
    // regelen, skrevet på en plakat
    const r = fj(t, A[8] + .35) * (1 - myk(A[9] - .5, A[9] - .15, t)); if (r > .01) p.i(300, 330, r, -.07, () => { p.f(boks(-190, -120, 380, 240, 14), F.krem, 12); p.t('MIN REGEL', 0, -52, 54, F.rosa); p.t('Bare ting', 0, 12, 50, F.natt, 'Kalam'); p.t('jeg trenger', 0, 74, 50, F.natt, 'Kalam'); });
}
function kunde(t) {
    const x = 1330 - 40 * mel(t, A[17] - .2, A[23]), eier = t > SOLGT + .3;
    const ven = kp(t, [[0, [-230, 10]], [A[1] - .1, [-150, -300]], [A[3], [-200, -170]], [A[5], [-230, 10]], [A[7], [-120, -60]], [A[9] - .1, [-260, -230]], [A[10], [-230, 10]], [A[11] - .1, [-172, -330]], [A[12] - .2, [-230, 10]], [A[15], [-260, -200]], [A[16], [-230, 10]], [A[19], [-230, 0]], [A[21] - .15, [-190, -230]], [A[22] + .3, [-220, -190]], [A[24] + .8, [-230, 0]]]), hoy = kp(t, [[0, [220, 10]], [A[3], [230, -200]], [A[4], [220, 10]], [A[7], [120, -60]], [A[9] - .1, [250, -240]], [A[10], [220, 10]], [A[13], [250, -230]], [A[14], [220, 10]], [A[15], [250, -210]], [A[16], [220, 10]], [A[17], [290, -200]], [A[18], [220, 10]], [A[19] + .2, [290, -210]], [A[20], [220, 10]], [A[21] - .15, [170, -230]], [A[22], [220, 10]], [A[24] + 2.3, [300, -230]], [A[26], [250, -260]], [A[27], [220, 10]]]);
    p.i(x, DISK, 1, 0, () => frida(p, t, {
        aapen: v(t, false), glad: kv(t, [[0, .5], [A[1], 1], [A[2], .2], [A[3], -.5], [A[7], -.4], [A[10], -.8], [A[11], .5], [A[13], .6], [A[16], .8], [A[19], 1], [A[24], .9]]), sint: kv(t, [[0, 0], [A[2] + .6, .4], [A[5], .5], [A[7], .9], [A[9], .5], [A[11], 0]]), bryn: kv(t, [[0, .4], [A[1], 1], [A[2], .2], [A[7], -.6], [A[9], .8], [A[10], -.4], [A[11], 1], [A[12], .3], [A[15], .9], [A[17], 1.2], [A[19], .6], [A[21], 1.2], [A[24], .8], [A[26], 1.2]]), blunk: blunk(t, 2.3), vri: kv(t, [[0, 0], [A[1], -.05], [A[3], .05], [A[5], -.03], [A[9], .04], [A[11], -.06], [A[15], .05], [A[17], .05], [A[19], -.04], [A[24], -.05]]) + .03 * v(t, false),
        blikk: kp(t, [[0, [-.9, 0]], [A[7], [0, .1]], [A[8], [-.9, 0]], [A[10] + .4, [0, .5]], [A[11], [-.9, 0]], [A[17], [.9, 0]], [A[18], [-.9, 0]], [A[19] + .3, [.8, 0]], [A[19] + 2, [-.9, 0]], [STEIN, [.9, 0]], [A[25], [-.9, 0]], [E[27] + .3, [0, 0]]]), venstre: ven, hoyre: hoy,
        hold: (k) => {
            const f = t > A[1] - .2 && t < A[5] + 1; if (k < 0 && f) for (let i = 0; i < 5; i++) p.i(ven[0], ven[1], 1, (i - 2) * .2 + .05 * sin(t * 4 + i), () => fisk(p, 0, 92, .8, -Math.PI / 2 + Math.PI, ['#5fa8d8', '#e98a6a', '#7fbf9a', '#5fa8d8', '#e98a6a'][i]));
            if (k < 0 && t > A[11] - .1 && t < A[12] - .15) skjell(p, ven[0] - 6, ven[1] - 74, 1.15, .1 * sin(t * 5)); if (k < 0 && t > A[21] - .15 && t < A[22] + .4) for (let i = 0; i < 10; i++) skjell(p, ven[0] - 268 + (i % 5) * 58, ven[1] + 10 - Math.floor(i / 5) * 78 + 6 * sin(t * 7 + i), .62 * fj(t, A[21] - .1 + i * .05, .3), .1 * sin(i * 3));
            if (k < 0 && eier) oks(p, ven[0], ven[1] - 80, 1, -.15 + .04 * sin(t * 2));
        },
    }));
    // hva hun må finne: en som har øks OG vil ha fisk
    const b = fj(t, A[9] + .5) * (1 - myk(A[10] - .5, A[10] - .2, t)); if (b > .01) { p.i(1640, 170, b, .03, () => { for (const [x2, y2, q] of [[-130, 150, 20], [-104, 108, 30]]) p.f(rund(x2, y2, q), '#fff', 7); p.f('M-180,20 C-220,-60 -150,-130 -70,-116 C-20,-160 90,-150 110,-104 C190,-110 220,-20 180,30 C190,100 90,120 50,96 C0,130 -90,120 -110,90 C-160,96 -190,60 -180,20Z', '#fff', 12); oks(p, -78, 6, .5, .1); p.t('+', 6, 26, 84, F.rosa); if (t > A[9] + 2.3) fisk(p, 92, -4, .72 * fj(t, A[9] + 2.3), 0); }); }
    // hvem som tar imot skjell
    for (const [i, a, X] of [[0, A[13] + 1.2, 1120], [1, A[13] + 3.5, 1600]]) { const s = fj(t, a) * (1 - myk(A[16] - .4, A[16], t)); if (s > .01) p.i(X, 210, s, i ? .05 : -.05, () => { p.f(rund(0, 0, 112), i ? F.gul : F.mint, 11); (i ? brod : saltsekk)(p, 0, -8, i ? .72 : .84); skjell(p, 74, 74, .8 * fj(t, a + .35), .25); }); }
}
function bakeren(t) {
    // lukta kommer først
    const l = mel(t, A[16] + .9, A[19], .6); if (l > .01) for (let i = 0; i < 3; i++) { const y = 420 + i * 66, x0 = 1960 - 1080 * myk(A[16] + .8, A[17], t); let d = ''; for (let k = 0; k <= 24; k++) { const x = bland(x0, 1960, k / 24); d += `${k ? 'L' : 'M'}${x.toFixed(1)},${(y + 24 * sin(x * .014 + t * 4 + i)).toFixed(1)} `; } g.save(); g.globalAlpha = l * .8; p.s(d, ['#fff1cf', '#ffd98f', '#fff1cf'][i], 13, 3); g.restore(); }
    const x = 2300 - 560 * myk(A[17] - .2, A[17] + 1, t) + 640 * myk(A[23] - .1, A[23] + 1, t); if (t < A[17] - .3 || x > 2280) return; const o = mel(t, A[19] + .3, A[20] + .4, .4);
    if (o > .01) for (const [dx, r] of [[-150, -.4], [-60, -.12], [60, .14], [150, .42]]) oks(p, x + dx, DISK - 420 - 260 * o + Math.abs(dx) * .5, .9, r);
    p.i(x, DISK, 1, .02 * sin(t * 5) * (1 - myk(A[17] + 1, A[17] + 1.4, t)), () => baker(p, t, { nei: t > A[19] - .1 && t < A[19] + 2 ? sin(t * 8) : 0, blunk: blunk(t, 1.1), blikk: [-.8, .1], bryn: kv(t, [[0, .6], [A[19], -.3], [A[21], 1]]), sint: t > A[19] && t < A[21] ? .3 : 0, brod: t > SOLGT + .4 ? 0 : 1 })); if (t > SOLGT + .4) skjell(p, x - 90, DISK - 130, .8, 0);
}
function steinen(t) { if (t < STEIN - .4) return; const u = myk(STEIN - .3, STEIN + 1.1, t), x = 2360 - 540 * u, v2 = E[27] + .4, du = klem((t - v2) / .7); stein(p, x - 90 * myk(v2, v2 + .7, t), DISK - 252, 1, (x - 1820) / 252 - .35 * myk(v2, v2 + .7, t)); }

// ---------- runden der ingen vil ha fisk ----------
function runden(t) {
    g.fillStyle = F.tur; g.fillRect(-600, -600, 3200, 2400); p.i(960, 520, 1, 0, () => { for (const [r, c] of [[1000, '#2ab0ab'], [760, '#46bfb2'], [520, '#6fd0bd']]) p.f(rund(0, 0, r), c, 12); });
    const K = [[960, 190, A[5] - .3, 'har øks', (s) => oks(p, -14, -20, .6 * s, .1), (s) => saltsekk(p, 0, 8, .46 * s)], [1500, 470, T_SALT, 'har salt', (s) => saltsekk(p, 0, 0, s * .95), (s) => brod(p, 0, 6, .5 * s)], [960, 726, T_BROD, 'har brød', (s) => brod(p, 0, 0, .95 * s), (s) => kniv(p, 0, 0, .5 * s)], [420, 470, T_KNIV, 'har kniv', (s) => kniv(p, 0, 0, .9 * s), (s) => oks(p, -10, 14, .3 * s, .1)]];
    // pilene: hver av dem vil ha det den neste har
    const pil = (a, x0, y0, mx, my, x1, y1) => { const u = myk(a, a + .6, t); if (u <= 0) return; let d = ''; const q = (k) => [(1 - k) ** 2 * x0 + 2 * k * (1 - k) * mx + k * k * x1, (1 - k) ** 2 * y0 + 2 * k * (1 - k) * my + k * k * y1]; for (let i = 0; i <= 16; i++) { const [x, y] = q(u * i / 16); d += `${i ? 'L' : 'M'}${x.toFixed(1)},${y.toFixed(1)} `; } p.s(d, F.gul, 22, 7); const [x, y] = q(u), [xa, ya] = q(Math.max(0, u - .06)); p.i(x, y, 1, Math.atan2(y - ya, x - xa), () => p.f('M-20,-40 L46,0 L-20,40Z', F.gul, 6)); };
    pil(T_SALT - .3, 1130, 190, 1400, 170, 1470, 296); pil(T_BROD - .3, 1470, 640, 1400, 770, 1150, 756); pil(T_KNIV - .3, 790, 756, 520, 780, 450, 650); pil(T_KNIV + .9, 440, 300, 520, 170, 780, 190);
    K.forEach(([x, y, a, tekst, har, vil], i) => { const s = fj(t, a, .5); if (s <= 0) return; p.i(x, y, s * 1.02, .015 * sin(t * 1.5 + i), () => { p.f(boks(-150, -130, 300, 270, 26), F.krem, 12); har(1); p.t(tekst, 0, 122, 44, F.natt, 'Kalam'); const q = fj(t, a + (i ? .55 : .9), .4); if (q > 0) p.i(150, -100, q, 0, () => { p.f(rund(0, 0, 92), '#fff', 8); p.t('vil ha', 0, -44, 32, F.rosa, 'Kalam'); p.g.save(); p.g.translate(0, 18); vil(1); p.g.restore(); }); }); });
    p.i(960, 462, 1 + .04 * sin(t * 5), .06 * sin(t * 3), () => { fisk(p, 0, 0, 1.15, 0); const k = klem((t - T_KNIV - 1.1) / .25); if (k > 0) p.s(`M-110,-70 L${bland(-110, 110, k)},${bland(-70, 70, k)}`, F.rosa, 22, 5); if (k >= 1) p.s('M110,-70 L-110,70', F.rosa, 22, 5); });
}

// ---------- kameraene ----------
const VID = [960, 540, 1], S1 = [650, 440, 1.62], K1 = [1330, 450, 1.55], KB = [1500, 470, 1.3];
const KLIPP = [[-1, VID], [A[1] - .2, K1], [A[2] - .2, S1], [A[3] - .2, VID], [A[5] - .2, 'runden'], [A[6] - .3, VID], [A[9] - .2, [1420, 440, 1.42]], [A[10] - .2, VID], [A[12] - .2, S1], [A[13] - .2, [1350, 450, 1.42]], [A[14] - .15, VID], [A[18] - .2, S1], [A[19] - .2, KB], [A[20] - .2, VID], [A[23] - .2, S1], [A[24] - .2, VID], [A[27] - .25, VID]];
function banner(t) {
    // prisen står nederst hele veien, og blir til noe annet når skjellet blir penger
    const inn = fj(t, .5, .6), snu = klem((t - SOLGT - .1) / .5), ny = snu > .5; p.i(0, 170 * (1 - inn), 1, 0, () => {
        p.f(boks(60, 914, 1290, 118, 20), F.natt, 12); p.f(boks(60, 914, 250, 118, 20), F.rosa, 0); p.t('RING NÅ!', 185, 996, 62, '#fff'); p.t('ØKS', 356, 998, 70, F.gul, 'Anton', 'left');
        p.g.save(); p.g.translate(0, 973); p.g.scale(1, Math.max(.02, Math.abs(Math.cos(snu * Math.PI)))); p.t(ny ? '10 SKJELL' : '3 SEKKER SALT', 520, 26, 70, '#fff', 'Anton', 'left', 2); for (let i = 0; i < (ny ? 10 : 3); i++) ny ? skjell(p, 852 + i * 50, 2, .46, .1) : saltsekk(p, 1040 + i * 100, 4, .5); p.g.restore();
    });
    const m = fj(t, .3, .5); p.i(1748, 74 - 150 * (1 - m), 1, 0, () => { p.f(boks(-126, -40, 252, 80, 16), F.krem, 9); p.t('TV-BYTTE', 14, 20, 48, F.rosa, 'Anton', 'center', 1); p.f(rund(-98, 0, 11), sin(t * 4) > -.4 ? F.rosa : '#e9b9b4', 0); });
}
export function tegn(t) {
    let i = KLIPP.length - 1; while (t < KLIPP[i][0]) i--; const k = KLIPP[i][1]; g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1;
    if (k === 'runden') runden(t); else { const rist = t > E[27] + .95 ? 7 * Math.exp(-(t - E[27] - .95) * 6) * sin((t - E[27]) * 50) : 0; g.save(); g.translate(960, 540 + rist); g.scale(k[2], k[2]); g.translate(-k[0], -k[1]); bak(t, k[0]); bakeren(t); steinen(t); sel(t); kunde(t); disk(t); pidestall(t);
        const s = fj(t, SOLGT, .3) * (1 - myk(A[23] - .5, A[23] - .25, t)); if (s > .01) p.i(960, 330, s, -.12, () => { p.f(boks(-250, -100, 500, 200, 24), F.rosa, 14); p.f(boks(-232, -82, 464, 164, 16), '#fff', 0); p.t('SOLGT!', 0, 58, 156, F.rosa, 'Anton', 'center', 4); }); g.restore(); }
    banner(t); g.save(); g.globalCompositeOperation = 'multiply'; g.imageSmoothingEnabled = true; g.drawImage(korn, 0, 0, 1920, 1080); g.restore();
    const m = 1 - myk(0, .35, t + .12) + myk(SLUTT - .5, SLUTT - .05, t); if (m > .001) { g.fillStyle = `rgba(43,27,61,${Math.min(1, m)})`; g.fillRect(0, 0, 1920, 1080); } return C;
}
