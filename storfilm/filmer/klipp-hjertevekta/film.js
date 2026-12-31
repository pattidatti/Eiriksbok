// «Anubis ble tatt for juks på direkten». Talkshow malt på en gravvegg: faste kameraer og klipp, som i et studio.
import { lerret, klem, myk, bland, tilf } from '/stiler/kunst.js'; import { lastFonter } from '/stiler/vlogg.js';
import { F, Vegg, rund, boks, fjaer, hjerte, brod, vekt, skaal, anubis, lotus, meret, ammit, gud } from './figurer.js';
const D = '/filmer/klipp-hjertevekta/data/', R = await (await fetch(D + 'tidslinje.json')).json(), MU = await (await fetch(D + 'munn.json')).json(); export const SLUTT = R.slutt;
const A = R.replikker.map((r) => r.start), E = R.replikker.map((r) => r.slutt), AN = new Set([0, 2, 4, 6, 8, 10, 12, 14, 16, 18, 20, 22, 24, 26]), sin = Math.sin, [C, g] = lerret(), p = new Vegg(g); let puss;
/** Kalkpussen: flekker, sprekker og steder der malingen har falt av. Den hører til veggen og står i ro. */
export async function start() {
    await lastFonter(); const [k, q] = lerret(1300, 800), r = tilf(77), d = q.createImageData(1300, 800); for (let i = 0; i < d.data.length; i += 4) { const v = 238 + r() * 17 - (r() > .99 ? 26 : 0); d.data[i] = v; d.data[i + 1] = v - 3; d.data[i + 2] = v - 9; d.data[i + 3] = 255; } q.putImageData(d, 0, 0);
    for (let i = 0; i < 60; i++) { const x = r() * 1300, y = r() * 800, s = 40 + r() * 130, h = q.createRadialGradient(x, y, 0, x, y, s); h.addColorStop(0, `rgba(150,100,50,${.05 + r() * .06})`); h.addColorStop(1, 'rgba(150,100,50,0)'); q.fillStyle = h; q.fillRect(0, 0, 1300, 800); }
    q.strokeStyle = 'rgba(80,45,25,.38)'; for (let i = 0; i < 13; i++) { let x = r() * 1300, y = r() < .5 ? 0 : 800, v = y ? -1.57 : 1.57; q.lineWidth = .7 + r(); q.beginPath(); q.moveTo(x, y); for (let j = 0; j < 14 + r() * 14; j++) { v += (r() - .5) * 1.1; x += 13 * Math.cos(v); y += 13 * sin(v); q.lineTo(x, y); } q.stroke(); } puss = k;
}
const v = (t, an) => { let i = -1; while (i < A.length - 1 && t >= A[i + 1] - .05) i++; return i >= 0 && t < E[i] + .12 && AN.has(i) === an ? +(MU[Math.round(t * 24)] ?? 0) / 9 : 0; };
const kv = (t, K, d = .35) => K.reduce((q, [s, x]) => (q === null ? x : bland(q, x, myk(s, s + d, t))), null), kp = (t, K, d = .35) => [kv(t, K.map(([s, x]) => [s, x[0]]), d), kv(t, K.map(([s, x]) => [s, x[1]]), d)];
const mel = (t, a, b, m = .3) => myk(a, a + m, t) * (1 - myk(b - m, b, t)), fj = (t, a, d = .45) => { const u = klem((t - a) / d) - 1; return t < a ? 0 : 1 + 2.7 * u * u * u + 1.7 * u * u; }, blunk = (t, f) => { const q = 3.4, k = Math.floor((t + f) / q), b = k * q + .5 + tilf((k * 13 + f * 50) | 0)() * 2.2 - f; return 1 - klem(Math.abs(t - b) / .09); };
const PAA = A[14] + .2, AV = E[23] + .15, GA = A[26] + .9, HIT = A[27] - .1, GULV = 965, AX = 770, MX0 = 330;
const utslag = (t) => { const ned = myk(A[16] - .1, A[16] + 1.7, t) * (1 - myk(AV + .35, AV + 1.1, t)), sv = t > AV + .9 ? .13 * Math.exp(-(t - AV - .9) * 1.3) * sin((t - AV - .9) * 5) : 0; return .3 * ned + sv + .012 * sin(t * 1.3) * (1 - ned); };

// ---------- veggen ----------
const TEGN = ['M-14,20 V-18 H14 V20 M-14,0 H14', 'M-20,0 Q0,-20 20,0 Q0,18 -20,0 M0,0 h1', 'M-20,6 l8,-12 8,12 8,-12 8,12 8,-12', 'M0,24 V0 M0,-4 a10,13 0 1 0 .1,0 M-14,4 H14', 'M-16,18 C-16,-20 16,-20 16,18Z', 'M-18,14 C-10,-12 6,-16 18,-10 L8,-2 L10,16', 'M0,-20 V20 M-12,-20 H12 M-8,20 H8'];
function vegg(t) {
    p.f(boks(-300, -200, 2520, 1500), F.puss, 0); p.f(boks(-300, 214, 2520, 751), '#f1e0b6', 0);
    // sola som går bak dem, og stjerner øverst
    p.f(boks(-300, -200, 2520, 214), F.natt, 0); for (let i = 0; i < 24; i++) p.i(-60 + i * 88, -18 + (i % 2) * 20, .5, 0, () => p.f('M0,-22 L6,-6 L22,-6 L9,4 L14,20 L0,10 L-14,20 L-9,4 L-22,-6 L-6,-6Z', F.gull, 0));
    const jub = Math.max(mel(t, .2, 2, .3), mel(t, A[16] + 1, E[16] + .7), mel(t, A[21] + .4, A[22], .3), mel(t, A[24], A[25] + .3, .3)), se = kv(t, [[0, -1], [A[4], .5], [A[7], -1], [A[16], 1], [A[17], -1], [A[19], 1]]);
    for (let rad = 0; rad < 2; rad++) { const y = 112 + rad * 92; p.f(boks(-300, y, 2520, 10), rad ? F.rust : F.gull, 3); for (let i = 0; i < 21; i++) gud(p, i + rad * 21, 50 + i * 91 + rad * 14 - 12, y - 1, t, jub, se); }
    // hieroglyfer i spalter
    for (const [x, m] of [[-70, 7], [40, 8], [1870, 8], [1980, 7]]) { p.s(`M${x - 40},250 V920 M${x + 40},250 V920`, F.rust, 4); for (let i = 0; i < m; i++) p.i(x, 300 + i * 80, 1.05, 0, () => p.s(TEGN[(i * 3 + Math.abs(x)) % 7], [F.bla, F.rust, F.gronn][i % 3], 7)); }
    // gulvet
    p.f(boks(-300, GULV, 2520, 14), F.strek, 0); for (let i = 0; i < 64; i++) p.f(boks(-300 + i * 40, GULV + 14, 40, 36), [F.bla, F.hvit, F.rust, F.hvit, F.gronn, F.hvit][i % 6], 3); p.f(boks(-300, GULV + 50, 2520, 300), F.puss2, 0); for (let i = 0; i < 30; i++) p.i(-200 + i * 84, GULV + 128, .6, 0, () => { p.s('M0,60 V-10', F.gronn, 8); p.f('M0,-4 C-26,-30 -22,-60 0,-80 C22,-60 26,-30 0,-4Z', i % 2 ? F.bla : F.rust, 4); });
}
/** Det hun sverger på, som en stripe nederst på skjermen. */
function liste(t) {
    const k = fj(t, A[10] + 1.5) * (1 - myk(A[16] - .4, A[16] - .1, t)); if (k < .01) return; p.i(960, 962 + 190 * (1 - k), 1, 0, () => { p.f(boks(-800, -58, 1600, 116, 10), F.natt, 5); p.f(boks(-800, -58, 22, 116), F.gull, 0);
        [['STJÅLET?', 10, 11, 1.7, -720, 300], ['LØYET?', 12, 13, 0, -190, 200], ['JUKSET?', 14, 15, 0, 270, 240]].forEach(([s, a, b, d, x, w]) => { if (t > A[a] + d) p.t(s, x, 28, 76, F.hvit, 'Anton', 'left', 2); const h = fj(t, A[b] + .1, .3); if (h > 0) p.i(x + w + 80, 0, h, -.05, () => { p.t('NEI', 0, 25, 66, F.gull, 'Anton'); p.s(boks(-56, -42, 112, 82, 10), F.gull, 6); }); }); });
}

// ---------- rollene ----------
function anu(t) {
    const x = AX, inn = 0, snu = t > GA + .2, h = utslag(t), [sx, sy] = skaal(h, -1), logr = t > A[20] - .1 && t < A[21] ? sin(t * 13) : t < 2.2 || (t > A[16] && t < A[17]) ? .7 * sin(t * 10) : .25 * sin(t * 1.8), s = .97;
    // halen henger bak ham, legger seg i skåla, og blir flyttet bort
    const paa = myk(PAA, PAA + 1.1, t) * (1 - myk(AV - .1, AV + .5, t)), fri = [-206, -190], ps = [-(sx - 6 - x) / s, (sy - 8 - GULV) / s], hale = [bland(fri[0], ps[0], paa), bland(fri[1], ps[1], paa) - 90 * sin(paa * Math.PI)];
    const for_ = kp(t, [[0, [150, -470]], [A[1], [135, -400]], [A[2], [150, -430]], [A[3], [135, -390]], [A[4], [150, -440]], [A[8], [150, -500]], [A[9], [135, -400]], [A[10], [160, -440]], [A[11], [200, -470]], [A[12], [160, -440]], [A[13], [200, -470]], [A[14], [160, -440]], [A[15], [70, -345]], [A[16], [150, -450]], [A[17], [130, -370]], [A[18], [140, -430]], [A[19], [110, -350]], [A[20], [140, -440]], [A[22], [90, -430]], [A[23], [120, -360]], [A[24], [150, -470]], [A[25], [120, -370]], [A[26], [140, -440]]]);
    const bak = kp(t, [[0, [-190, -640]], [E[0], [-120, -330]], [A[4] - .1, [-230, -500]], [A[4] + 2.6, [-250, -560]], [E[4], [-120, -330]], [A[6] + 1.8, [-240, -420]], [E[6], [-120, -330]], [A[8], [-60, -560]], [A[8] + .8, [-190, -620]], [A[9], [-120, -330]], [A[10], [-210, -520]], [A[11], [-120, -330]], [A[16] - .1, [-240, -540]], [A[17], [-120, -330]], [A[18], [-210, -470]], [A[19] + .3, [-120, -330]], [A[20], [-70, -640]], [A[21], [-120, -330]], [A[22], [-40, -470]], [A[23], [-120, -330]], [A[24], [-240, -560]], [A[25], [-120, -330]], [A[26], [-180, -640]], [GA + .8, [-120, -330]]]);
    p.i(x + (t > A[21] ? -14 * mel(t, A[21] + .3, A[23]) : 0), GULV, s, 0, () => anubis(p, t, {
        aapen: v(t, true), foran: for_, bak, hale, logr, aBend: 40, bBend: -40, hold: (k, [a, b]) => { if (k > 0) lotus(p, a + 8, b - 34, .12); }, pek: (t > A[4] && t < E[4]) || (t > A[6] && t < E[6]) || (t > A[16] && t < E[16]) ? -1 : 0,
        nikk: kv(t, [[0, -.05], [A[1], .06], [A[2], .12], [A[4], 0], [A[8], -.1], [A[10], .1], [A[16], -.12], [A[17], 0], [A[19] + .4, .16], [A[20], .2], [A[21], -.08], [A[22], .06], [A[24], -.08], [A[25], .1], [A[26], -.05]]) + .04 * v(t, true), orer: kv(t, [[0, 1], [A[19] + .3, -.5], [A[20], -.9], [A[21], -1], [A[24], .6], [A[25], -1], [A[26], -.4]]), bryn: kv(t, [[0, .6], [A[2], -.1], [A[4], .5], [A[10], .1], [A[16], 1], [A[18], .8], [A[19], 1.2], [A[21], 1.4], [A[24], .8], [A[25], 1.5]]), sint: kv(t, [[0, 0], [A[10], .6], [A[16], 0], [A[20], -.6], [A[24], 0]]), stor: kv(t, [[0, 0], [A[16], .6], [A[17], 0], [A[19] + .3, .9], [A[20], .2], [A[21], 1], [A[23], .4], [A[24], 0], [A[25] + .6, 1]]),
        blikk: kp(t, [[0, [.8, 0]], [A[4], [-.8, .2]], [E[4], [.8, 0]], [A[6] + 1.6, [-.9, .3]], [A[7], [.8, 0]], [A[16], [-.9, .3]], [A[17], [.8, 0]], [A[18], [-.4, -.8]], [A[19] + .4, [-1, .8]], [A[20], [.7, .5]], [A[20] + 1, [-.9, .6]], [A[21], [.9, 0]], [A[23], [-.9, .6]], [A[24], [.9, 0]], [A[26], [-.6, -.6]]]), blunk: blunk(t, .7),
    }), -1);
    if (snu) return;
}
function mer(t) {
    const u = klem((t - GA) / (HIT - GA + .2)), x = bland(MX0, 1390, u * u * (3 - 2 * u)), gaar = u > 0 && u < 1, gitt = t > E[27] + .15; const s = .95;
    const f = kp(t, [[0, [120, -300]], [A[1], [170, -520]], [E[1], [120, -300]], [A[3] + .2, [130, -430]], [A[4], [120, -300]], [A[7], [112, -640]], [E[7], [120, -300]], [A[9] - .1, [96, -606]], [A[10] + .3, [120, -300]], [A[11], [150, -500]], [E[11] + .3, [120, -300]], [A[13], [150, -510]], [E[13] + .3, [120, -300]], [A[15], [180, -480]], [E[15], [120, -300]], [A[17] + .9, [180, -440]], [A[19] - .1, [214, -470]], [A[20], [130, -310]], [A[21], [200, -520]], [A[22], [90, -340]], [A[23], [200, -430]], [A[24], [130, -330]], [A[24] + 1.6, [140, -640]], [A[25], [190, -460]], [A[26], [120, -320]], [GA, [130, -330]], [A[27], [170, -330]]]);
    const b = kp(t, [[0, [-110, -300]], [A[1], [-160, -560]], [E[1], [-110, -300]], [A[3], [-150, -430]], [A[4], [-110, -300]], [A[15] + .3, [-170, -400]], [E[15], [-110, -300]], [A[17], [-60, -330]], [A[21], [-50, -330]], [A[24] + 1.6, [-150, -640]], [A[25], [-50, -330]], [A[26], [-110, -300]]]);
    p.i(x, GULV - (gaar ? 8 * Math.abs(sin(t * 9)) : 0), s, 0, () => meret(p, t, {
        aapen: v(t, false), foran: f, bak: b, gaa: gaar ? t * 9 : 0, aBend: t > A[7] && t < A[10] ? 60 : 26, bBend: t > A[17] && t < A[26] ? 60 : -26, pek: (t > A[17] + .9 && t < E[23]) || (t > A[25] && t < E[25]), hold: (k, [q, w]) => { if (k > 0 && t > GA - .3 && !gitt) brod(p, q + 34, w - 26, .95, .05 * sin(t * 6)); if (k > 0 && t > A[15] && t < E[15] + .1) brod(p, q + 30, w - 28, .85, .1 * sin(t * 6)); },
        nikk: kv(t, [[0, -.05], [A[1], -.1], [A[2], .04], [A[3], .22], [A[4], 0], [A[9], -.16], [A[10], 0], [A[15], -.08], [A[17], .1], [A[19], .12], [A[21], -.04], [A[24], -.1], [A[25], .08], [A[27], .12]]) + .04 * v(t, false) + (((t > A[11] && t < E[11] + .2) || (t > A[13] && t < E[13] + .2)) ? .07 * sin(t * 16) : 0), glad: kv(t, [[0, 1], [A[2] + .7, -1], [A[3], .3], [A[6], -.6], [A[7], .2], [A[9], -1], [A[16] + .5, -1], [A[17], -.2], [A[19], .8], [A[24], 1]], .1), bryn: kv(t, [[0, .5], [A[1], 1.2], [A[2] + .7, 1.5], [A[3], .3], [A[5], .9], [A[8], 1.2], [A[10], .3], [A[15], .8], [A[16] + .5, 1.5], [A[17], 0], [A[19], .5], [A[21], .2], [A[24], 1]]), sint: kv(t, [[0, 0], [A[9], .8], [A[10], 0], [A[17], .8], [A[24], 0]]), stor: kv(t, [[0, 0], [A[2] + .7, 1], [A[3], 0], [A[6] + 1, .6], [A[7], 0], [A[8] + .3, .9], [A[9], .3], [A[10], 0], [A[16] + .4, 1], [A[17], 0], [A[24] + 1.6, .5], [A[25], 0]]),
        blikk: kp(t, [[0, [.6, -.3]], [A[1], [.8, 0]], [A[3], [.2, 1]], [A[4], [.9, .3]], [A[10], [.8, 0]], [A[16] + .3, [1, .4]], [A[17], [.9, .5]], [A[20], [.9, 0]], [A[23], [.9, .5]], [A[24], [.9, .1]], [A[27], [.9, .4]]]), blunk: blunk(t, 2.2),
    }));
}
function am(t) {
    const spis = t > E[27] + .15, tygg = spis ? .5 + .5 * sin(t * 13) : 0, sult = mel(t, A[6] + 1.6, E[6] + .4), haap = mel(t, A[16] + 1, A[17]); p.i(1722, GULV, 1.08, 0, () => { ammit(p, t, { aapen: spis ? .5 * tygg * (1 - myk(SLUTT - 1.6, SLUTT - 1, t)) : Math.max(sult * (.45 + .35 * sin(t * 6)), haap * .8, mel(t, HIT, E[27] + .2) * .9), blikk: [kv(t, [[0, .6], [A[6] + 2.6, 0], [A[7], .8]]), .1], blunk: spis ? 1 - .2 * tygg : blunk(t, 1.4), stor: Math.max(haap, mel(t, HIT, E[27])), smekk: 1, logr: sin(t * (haap > .1 || spis ? 11 : 1.5)) * (haap > .1 || spis ? 1 : .3), hode: kv(t, [[0, .02], [A[6] + 1.6, .12], [A[7], .02], [A[16] + 1, .2], [A[17], .05], [A[24], -.1], [HIT, .1]]) }); });
    if (spis && t < SLUTT - 1.7) for (let i = 0; i < 7; i++) { const u = ((t - E[27]) * 1.3 + i * .37) % 1; p.f(rund(1560 + 24 * sin(i * 5) - 50 * u * sin(i * 3), 790 + 170 * u * u, 6 * (1 - u * .5)), '#d8964a', 2); }
}
function vekta(t) {
    const h = utslag(t); vekt(p, h, (k, x, y) => { if (k > 0) fjaer(p, x + 4, y - 46, .86, .5 + .03 * sin(t * 2)); else hjerte(p, x - 24, y - 54, .84, { puls: Math.max(0, sin(t * 7)) ** 4, blunk: blunk(t, 3), blikk: kv(t, [[0, -1], [A[4], 0], [E[4], -1], [PAA, .8], [PAA + 1.4, -1], [A[17], .9], [AV + .5, -1]]), glad: kv(t, [[0, 1], [PAA + .3, 0], [AV + .8, 1]]) }); });
}
/** Hva hun blir borte fra: navnet hennes viskes ut. */
function navn(t) { const k = mel(t, 2.4, A[4] - .4, .4), dod = t > A[2] + .95; if (k < .01) return; p.i(0, 190 * (1 - k), 1, 0, () => { p.f(boks(90, 880, 560, 124, 10), F.natt, 5); p.f(boks(90, 880, 22, 124), F.gull, 0); p.t('MERET', 140, 968, 86, F.hvit, 'Anton', 'left', 2); const q = fj(t, A[2] + .95, .35); p.g.save(); p.t(dod ? 'DØD BAKER' : 'BAKER', 370, 964, 58, dod ? F.gull : F.puss2, 'Anton', 'left', 1); p.g.restore(); if (dod && q < 1) p.s('M365,985 H625', F.rust, 6 * q); }); }

// ---------- kameraene ----------
const VID = [960, 540, 1], TO = [600, 540, 1.28], VEKT = [1270, 562, 1.32], MER = [400, 400, 1.62], ANU = [800, 420, 1.5];
const KLIPP = [[-1, VID], [A[1] - .25, TO], [A[4] - .25, VID], [A[6] - .2, [1560, 700, 1.62]], [A[7] - .25, TO], [A[10] - .25, VID], [A[15] - .15, MER], [A[16] - .2, VEKT], [A[17] - .25, VID], [A[19] - .1, [1060, 700, 2.1]], [A[20] - .15, ANU], [A[21] - .25, TO], [A[23] - .2, VID], [A[24] - .3, VEKT], [A[25] - .2, TO], [A[26] - .15, VID]];
export function tegn(t) {
    let i = KLIPP.length - 1; while (t < KLIPP[i][0]) i--; const [x, y, z] = KLIPP[i][1]; g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
    g.save(); g.translate(960, 540); g.scale(z, z); g.translate(-x, -y); vegg(t); if (t < GA) mer(t); am(t); vekta(t); anu(t); if (t >= GA) mer(t);
    g.globalCompositeOperation = 'multiply'; g.drawImage(puss, -260, -160, 2440, 1400); g.restore();
    navn(t); liste(t);
    // merket til programmet
    const m = fj(t, .3, .5), pause = t > A[26] + .5; p.i(1714, 66 - 150 * (1 - m), 1, .015, () => { p.f(boks(-176, -50, 352, 90, 12), pause ? F.rust : F.bla2, 5); p.t(pause ? 'STRAKS TILBAKE' : 'NILEN I KVELD', 0, 16, pause ? 48 : 52, F.hvit, 'Anton', 'center', 1); });
    p.i(130, 66 - 140 * (1 - m), 1, 0, () => { p.f(boks(-92, -34, 184, 66, 10), F.rust2, 4); p.f(rund(-64, 0, 10), sin(t * 4) > -.4 ? '#ffd9a0' : F.rust, 0); p.t('DIREKTE', 16, 17, 44, F.hvit, 'Anton', 'center', 1); });
    const s = 1 - myk(0, .35, t + .12) + myk(SLUTT - .7, SLUTT - .08, t); if (s > .001) { g.fillStyle = `rgba(31,20,30,${Math.min(1, s)})`; g.fillRect(0, 0, 1920, 1080); } return C;
}
