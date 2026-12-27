// «Trollet ringte kundeservice». Ett oppslag i en eventyrbok: trollet til venstre, fru Regel til høyre, og telefonledningen tvers over bretten.
// Ingen harde klipp. Bretten flytter seg mot den som har noe viktig å si.
import { klem, myk, bland, tilf } from '/stiler/kunst.js'; import { Ark, kurve, flate } from '/stiler/akvarell.js'; import { lastFonter } from '/stiler/vlogg.js';
import { troll, dame, fjaerpenn, folk, slott, ell, boks, lem } from './figurer.js';
const D = '/filmer/klipp-eventyrlinja/data/', R = await (await fetch(D + 'tidslinje.json')).json(), MU = await (await fetch(D + 'munn.json')).json(); export const SLUTT = R.slutt;
const A = R.replikker.map((r) => r.start), E = R.replikker.map((r) => r.slutt), TROLL = new Set([1, 3, 5, 7, 9, 11, 13, 15, 17, 19, 21, 23, 25]), sin = Math.sin;
let T; const ops = {}, fast = (k, fn) => T.spill((ops[k] ??= T.opptak(fn))); export async function start() { await lastFonter(); T = new Ark(); }
const munn = (t, tr) => { let i = -1; while (i < A.length - 1 && t >= A[i + 1] - .05) i++; return i >= 0 && t < E[i] + .12 && TROLL.has(i) === tr ? +(MU[Math.round(t * 24)] ?? 0) / 9 : 0; };
/** Verdi over tid: [[tid, verdi], ...], hver endring tar d sekunder. */ const kv = (t, K, d = .4) => K.reduce((p, [s, x]) => (p === null ? x : bland(p, x, myk(s, s + d, t))), null);
const mel = (t, a, b, m = .3) => myk(a, a + m, t) * (1 - myk(b - m, b, t)), fjaer = (t, a, d = .5) => { const u = klem((t - a) / d) - 1; return 1 + 2.4 * u * u * u + 1.4 * u * u; };
const blunk = (t, f) => { const p = 3.3, k = Math.floor((t + f) / p), r = tilf(k * 7 + f * 100 | 0)(), b = k * p + .5 + r * 2.1 - f; return 1 - klem(Math.abs(t - b) / .09); };

// ---------- bretten ----------
const BRETT = [[-9, 1230], [A[0] - 1, 930], [A[7] - .4, 1100], [A[10] - .4, 890], [A[13] - .4, 1010], [A[15] - .3, 1110], [A[16] - .4, 880], [A[17] - .3, 1130], [A[22] - .4, 960], [A[26] - .3, 850], [E[26] + .25, 1960]], brett = (t) => kv(t, BRETT, 1);
const TOPP = 46, BUNN = 1034, KANT = 46;
function kantlinje(x0, x1) { const r = tilf(3), ut = [], N = 12; for (let i = 0; i <= N; i++) ut.push([bland(x0, x1, i / N), TOPP + r() * 7]); for (let i = 1; i <= 8; i++) ut.push([x1 - r() * 7, bland(TOPP, BUNN, i / 8)]); for (let i = N - 1; i >= 0; i--) ut.push([bland(x0, x1, i / N), BUNN - r() * 7]); for (let i = 7; i > 0; i--) ut.push([x0 + r() * 7, bland(TOPP, BUNN, i / 8)]); ut.lukket = 1; return [ut]; }
function felt(x0, x1, fn) { const s = Math.min(1.16, ((x1 - x0) / 930) ** .75), k = kantlinje(x0, x1), p = flate(k); if (x1 - x0 < 60) return; for (const g of [T.A, T.B]) { g.save(); g.setTransform(T.M); g.clip(p); } T.gr((x0 + x1) / 2, BUNN, s, 0, () => fn((x1 - x0) / 2 / s, (TOPP - BUNN) / s)); for (const g of [T.A, T.B]) g.restore(); T.sett(); T.s(k, 4.4, { spiss: 0 }); }
const vert = (f, x, y, w, h, c1, c2) => T.op(0, flate(boks(x, y, w, h)), { l: [0, y, 0, y + h], s: [c1, c2] });

const FELT = [[A[12] + 1.1, A[13] + .5], [A[14] + .9, A[15] + .1], [A[22] + .5, A[25] - .05]];
// ---------- hula ----------
const HULL = kurve([[-560, -700], [-640, -860], [-560, -1010], [-420, -1050], [-270, -1000], [-216, -880], [-250, -760], [-340, -690], [-460, -670]], 1);
function hule(t, topp, hw) {
    fast('hule', () => { vert(0, -1000, -1500, 2000, 1600, '#8d86a0', '#c9b08a'); const r = tilf(5); for (let i = 0; i < 26; i++) { const x = -900 + r() * 1800, y = -1350 + r() * 1300, w = 60 + r() * 130; const p = [kurve([[x - w, y], [x - w * .6, y - w * .5], [x + w * .3, y - w * .6], [x + w, y - w * .1], [x + w * .5, y + w * .5], [x - w * .5, y + w * .4]], 1)]; T.v(p, i % 2 ? 'rgba(70,58,88,.24)' : 'rgba(222,200,164,.3)'); T.s([kurve([[x - w, y], [x - w * .6, y - w * .5], [x + w * .3, y - w * .6]])], 2.4); } });
    // utsikten: der oppe bor Askeladden
    T.gr(Math.min(60, 540 - hw), topp + 1075, 1, 0, () => { T.f([HULL], '#bfe0ea', 0); fast('utsikt', () => { T.op(0, flate([HULL]), { l: [0, -1050, 0, -700], s: ['#8fc3dc', '#fbe7c0'] }); T.op(0, flate([kurve([[-700, -770], [-560, -800], [-450, -870], [-340, -800], [-200, -790], [-180, -640], [-700, -640]], 1)]), '#8fb35e', 0, flate([HULL])); T.s([kurve([[-640, -778], [-560, -800], [-450, -870], [-340, -800], [-226, -790]])], 2.6, { klipp: flate([HULL]) }); T.v(ell(-300, -970, 30), '#ffd978', [HULL]); });
    slott(T, -452, -862, .55); folk(T, -340, -772, .42, { farge: '#c9483a', lue: '#c9483a', krone: 0, vink: .5 + .5 * sin(t * 5) }); T.s([HULL], 6, { spiss: 0 }); });
    // lykta
    T.gr(470, topp - 60, .9, .05 * sin(t * 1.2), () => { T.s([[[0, -300], [0, 130]]], 4); T.v(ell(0, 190, 170), 'rgba(255,214,120,.32)'); T.f('M-34,140 L34,140 L44,240 L-44,240Z', '#ffdf8a', 3); T.f('M-44,140 L0,104 L44,140Z', '#5a4a48', 3); T.f(boks(-50, 238, 100, 14), '#5a4a48', 3); T.f(`M0,232 C-16,214 -8,200 ${3 * sin(t * 9)},${180 + 4 * sin(t * 7)} C10,200 16,214 0,232Z`, '#e8803c', 2); });
}
function trollet(t, hw, topp) {
    hule(t, topp, hw); const teller = t > A[15] - .2 && t < A[16] + .3, fing = kv(t, [[0, 0], [A[15] + .5, 1], [A[15] + 1.1, 2], [A[16], 0], [A[17] - .15, 3], [A[20], 0], [A[21] + .35, 1], [A[21] + .8, 2], [A[21] + 1.25, 3], [A[22], 0], [A[23], 1], [A[24], 0]], .18), opp = Math.max(mel(t, A[15] - .1, A[16] + .4), mel(t, A[17] - .3, A[18] + .5), mel(t, A[19] - .1, A[20] + .2), mel(t, A[21], A[22] - .1), mel(t, A[23] - .1, E[23] + .4)), slaa = mel(t, A[1] - .1, E[1] + .2, .2), muskel = mel(t, A[7] - .1, E[7] - .9), klage = Math.max(mel(t, A[25] - .1, E[25] + .3, .2), mel(t, A[11] - .1, E[11] + .1, .2));
    const ringe = 1 - myk(1.5, 2, t), jubel = mel(t, A[19] - .1, A[20] + .1), slapp = myk(E[26] + .2, E[26] + 1, t), sl = Math.abs(sin((t - A[1]) * 9)) * slaa + Math.abs(sin((t - A[25]) * 10)) * klage;
    let hy = -70, hx = 330, hv = .1; hy = bland(hy, -330, opp); hx = bland(hx, 400, opp); hv = bland(hv, .1 + .06 * sin(t * 6) * jubel, opp); hy -= 190 * sl + jubel * 60 * Math.abs(sin(t * 7)); hy = bland(hy, -470, muskel); hx = bland(hx, 420, muskel); hv = bland(hv, -.6, muskel); if (ringe > 0) { hx = bland(hx, 210, ringe); hy = bland(hy, -90 + 14 * Math.max(0, sin(t * 13)), ringe); }
    const ris = .5 * sl * sin(t * 40) * 3;
    const loft = Math.max(...FELT.map(([a, b]) => mel(t, a, b, .5)));
    T.gr(ris, 10 - 215 * loft, .98, 0, () => troll(T, t, {
        aapen: Math.max(munn(t, true), .5 * mel(t, A[18], A[19]), .35 * slapp * mel(t, E[26] + .9, SLUTT + 1)), hoyre: [hx, hy, hv, fing], puste: 1, ror: slapp * .75, blunk: blunk(t, .4), nikk: .05 * munn(t, true) + .06 * mel(t, A[13], A[14] + 1) - .05 * jubel + .07 * slapp,
        sint: kv(t, [[0, .6], [A[1], 1], [A[3], .4], [A[7], .8], [A[9], -.8], [A[10] + .6, 0], [A[11], 1], [A[13], .2], [A[15], -.5], [A[17], -.8], [A[21], -.6], [A[24] + .5, -1], [A[25], 1], [E[26] + .3, -.9]]), glad: kv(t, [[0, -.6], [A[9], .7], [A[10] + .5, -.8], [A[13], -.4], [A[17] - .1, 1], [A[23], .5], [A[24] + .6, -1]]), bryn: kv(t, [[0, 0], [A[9], .9], [A[10] + .8, 0], [A[15], .9], [A[16], .4], [A[17], 1.2], [A[22], .6], [A[25], -.3], [E[26] + .4, 1.4]]),
        blikk: [-kv(t, [[0, .1], [A[0], .8], [A[1] + .3, -.9], [A[2], .8], [A[7], .5], [A[15], -.9], [A[16], .8], [A[17], .3], [A[21] + .2, -.9], [A[22], .8], [A[24] + .3, .5], [E[26] + .4, .9]]), kv(t, [[0, .9], [A[0], .1], [A[1] + .3, -.8], [A[2], 0], [A[14], .8], [A[15], .3], [A[17], -.1], [A[22] + .6, .8], [A[25], 0], [E[26] + .4, .5]])],
        briller: t > A[9] + .5 && t < A[10] + 1.6 ? fjaer(t, A[9] + .5, .5) + klem((t - A[10] - .25) / .55) ** 2 : 0,
    }), -1);
    // steinen han smuldrer når han viser hvor sterk han er
    const st = t - (A[7] + 1.1); if (t > A[7] - .3 && t < A[8] + 2) { const inn = fjaer(t, A[7] - .3, .4); for (let i = 0; i < 6; i++) { const u = Math.max(0, st), v = i - 2.5; T.gr(-400 + v * (14 + 190 * u) + 20 * (i % 3), -590 - 44 * (i % 2) * (1 - klem(u * 3)) - (190 + 90 * (i % 3)) * u + 1500 * u * u - 300 * (1 - inn), 1, v * u * 1.6, () => T.f([kurve([[-34, 10], [-22, -28], [14, -34], [36, -4], [18, 28], [-16, 30]], 1)], '#a8a2a4', 2.8)); } }
    // «slem er slem, og snill er snill»
    const L = E[10] - A[10]; for (const [k, x, y, r, tk, c] of [[.56, 10, -130, -.07, 'SLEM', '#54708a'], [.79, Math.min(60, 540 - hw) - 352, topp + 1075 - 700, .05, 'SNILL', '#c9483a']]) { const q = fjaer(t, A[10] + L * k, .35) * (1 - myk(A[13] - .3, A[13], t)); if (t > A[10] + L * k && q > .02) T.gr(x, y, q, r, () => { T.f(boks(-118, -46, 236, 92), '#fdf8ea', 3); T.tekst(0, 24, tk, 66, { font: 'Slab', farge: c }); }); }
    // løvet som drysser når han vinner
    if (t > A[17] && t < A[22]) for (let i = 0; i < 34; i++) { const r = tilf(i + 60), f = A[17] + .1 + r() * 2.6, u = t - f, x = -520 + r() * 1040; if (u > 0) T.gr(x + 46 * sin(u * 2.4 + i), -1180 + u * (250 + r() * 130), .9 + r() * .5, u * 2 + i, () => T.f('M0,-20 C18,-10 16,10 0,22 C-16,10 -18,-10 0,-20Z', ['#e6a93c', '#c9483a', '#8fb35e', '#e8803c'][i % 4], 2)); }
}

// ---------- kontoret ----------
function kontor(t, hw, topp) {
    fast('kontor', () => { vert(0, -1000, -1500, 2000, 1400, '#a9cfc4', '#d9e6cd'); for (let x = -900; x < 900; x += 92) T.v(boks(x, -1500, 40, 1400), 'rgba(92,150,150,.22)'); T.f(boks(-1000, -420, 2000, 26), '#a9774e', 2.6); vert(0, -1000, -394, 2000, 460, '#c89a6c', '#9a6a48'); T.s([[[-1000, -394], [1000, -394]]], 2.6); });
    T.gr(Math.min(0, hw - 545), 0, 1, 0, () => { fast('skap', () => { T.gr(405, -120, 1, 0, () => { T.f(boks(-120, -640, 250, 660), '#7d9a72', 3.2); T.sk_(boks(-120, -640, 250, 660), 'rgba(40,50,80,.35)', -26, -8); ['PRINSESSER', 'NISSER', 'TROLL'].forEach((s, i) => { T.f(boks(-100, -620 + i * 208, 210, 190), '#8fae80', 2.8); T.f(boks(-78, -590 + i * 208, 166, 50), '#fbf4e2', 2.4); T.f(boks(-32, -500 + i * 208, 72, 18), '#e6b84c', 2.4); }); }); });
    ['PRINSESSER', 'NISSER', 'TROLL'].forEach((s, i) => T.tekst(410, -676 + i * 208, s, 20, { font: 'Slab' })); });
    T.gr(0, topp + 1030, 1, 0, () => { fast('skilt', () => { T.s([[[-300, -1300], [-300, -1000]], [[300, -1300], [300, -1000]]], 4); T.f([kurve([[-370, -1012], [0, -1026], [370, -1012], [376, -960], [366, -904], [0, -892], [-368, -904], [-376, -960]], 1)], '#8d2f34', 3.4); T.s([Object.assign(boks(-352, -1002, 704, 86)[0], { lukket: 1 })], 3, { hvit: 1, spiss: 0 }); }); T.tekst(0, -931, 'EVENTYRLINJA', 72, { font: 'Slab', hvit: 1 }); });
    // plakaten med tretallet lyser opp når loven nevnes
    const p = fjaer(t, A[14] - .1, .5) * (t > A[14] - .1 ? 1 : 0), vis = t > A[14] - .1 ? 1 + .1 * mel(t, A[14], A[15]) : 1; T.gr(Math.max(-385, 100 - hw), -640, vis, -.03, () => { T.f(boks(-84, -122, 168, 236), '#fbf4e2', 3); T.tekst(0, 62, '3', 200, { font: 'Slab', farge: p > .1 ? '#c9483a' : '#8a7a70' }); T.tekst(0, 98, 'LOVEN', 27, { font: 'Slab' }); });
}
function kort(t, hw) {
    // skjemaet på pulten skifter side når samtalen gjør det
    const side = t < A[7] ? 0 : t < A[15] ? 1 : 2, sk = [-9, A[7], A[15]][side], u = side ? klem((t - sk) / .5) : 1, linje = (y, sp, sv, a, d) => { T.tekst(-150, y, sp, 27, { font: 'Slab', m: 0 }); if (t > a) T.tekst(-46, y + 4, sv, 32, { font: 'Kalam', m: 0, u: klem((t - a) / d), fet: 1 }); T.s([[[-50, y + 14], [156, y + 13]]], 1.8); };
    T.gr(Math.min(300, hw - 190), -128 + 40 * (1 - u), 1, .05 + .25 * (1 - u), () => { T.v(boks(-168, -132, 350, 292), 'rgba(60,40,50,.3)'); T.f(boks(-178, -144, 350, 292), '#fdf8ea', 3); T.gr(0, 0, 1, 0, () => {
        if (side === 0) { T.tekst(-4, -98, 'KLAGE', 40, { font: 'Slab' }); linje(-36, 'NÅR', 'i gamle dager', A[3] + .3, 1); linje(28, 'HVOR', 'langt borte', A[5] + .3, 1.1); T.tekst(-150, 92, 'EKTE EVENTYR', 24, { font: 'Slab', m: 0 }); const s = klem((t - A[6] - 1) / .16); if (s > 0) T.gr(96, 70, 2 - s, -.18, () => { T.s([Object.assign(ell(0, 0, 58, 44)[0], { lukket: 1 })], 6, { spiss: 0 }); T.s([[[-26, 0], [-6, 22], [32, -24]]], 12); }); }
        if (side === 1) { T.tekst(-4, -98, 'TROLL', 40, { font: 'Slab' }); ['stort', 'sterkt', 'dumt'].forEach((s, i) => { const y = -36 + i * 62, a = [2.0, 2.65, 3.4][i] / 4.2 * (E[8] - A[8]) + A[8]; T.f(boks(-146, y - 32, 38, 38), '#fff', 2.6); T.tekst(-90, y, s, 42, { font: 'Kalam', m: 0, fet: 1 }); if (t > a) T.s([[[-142, y - 14], [-128, y + 2], [-98, y - 44]]], 8 * klem((t - a) / .12)); }); }
        if (side === 2) { T.tekst(-4, -98, 'HAR RINGT', 40, { font: 'Slab' }); const L = E[16] - A[16]; [A[16] + L * .3, A[16] + L * .62, A[17] + .1].forEach((a, i) => { const s = klem((t - a) / .15); T.s([[[-150 + i * 106, 116], [-62 + i * 106, 115]]], 2.4); if (s > 0) T.gr(-106 + i * 106, 24, 2 - s, .04 * (i - 1), () => T.tekst(0, 60, String(i + 1), 170, { font: 'Slab', farge: i === 2 ? '#c9483a' : '#54708a' })); }); }
    }); });
}
function fruen(t, hw, topp) {
    kontor(t, hw, topp); const skr = Math.max(mel(t, A[3] + .1, E[3] + .5), mel(t, A[5] + .1, E[5] + .5), mel(t, A[8] + 1.4, E[8] + .3), mel(t, A[16] + .8, A[17] + .4)), sjokk = mel(t, A[17] + .6, A[19] + .4, .25), saks = t > A[25] + .2, peker = mel(t, A[14] - .1, A[14] + 1.6), opp = mel(t, A[10] - .1, A[10] + 1.4), klipp = saks ? .25 + .75 * Math.abs(Math.cos(KLIPP(t))) : undefined;
    const kx = Math.min(300, hw - 190), sk = mel(t, A[3] + .3, A[3] + 1.4, .1) ? [-30 + 170 * klem(t - A[3] - .3), 10] : t > A[5] && t < A[6] ? [-30 + 170 * klem((t - A[5] - .3) / 1.1), 74] : t > A[6] + .8 && t < A[6] + 1.7 ? [110, 110] : t > A[8] + 1 && t < A[9] ? [-90, 10 + 62 * Math.floor(klem((t - A[8] - 2.1) / 2.2) * 2.6)] : t > A[16] && t < A[18] ? [-60 + 106 * Math.floor(klem((t - A[16] - 1) / 4) * 2.9), 60] : null, skrX = sk ? sk[0] : 0, skrY = sk ? sk[1] - 28 + 5 * sin(t * 24) : 0;
    const vh = [bland(-150, -300, peker), bland(-66, -380, peker)], hh = saks ? [bland(170, -240, myk(A[26] - .6, A[26] - .1, t)), bland(-70, -130, myk(A[26] - .6, A[26] - .1, t))] : [bland(120 + 16 * skr * sin(t * 15), 210, opp), bland(-64 + 8 * skr * sin(t * 21), -300, opp)];
    T.gr(-30, -118, .9, 0, () => dame(T, t, {
        aapen: munn(t, false), sjokk, blunk: sjokk > .3 ? 0 : blunk(t, 1.9), nikk: .04 * munn(t, false) + .07 * skr + .03 * sin(t * 13) * opp, vh, hh: hh, saks: klipp,
        bryn: kv(t, [[0, .3], [A[0], .8], [A[1], 0], [A[6], 1], [A[7], 0], [A[9], 1.2], [A[10], 0], [A[12], .7], [A[14], 1.3], [A[15], .2], [A[20], .6], [A[22], -.2], [A[24], 1], [A[26], .6]]), sint: kv(t, [[0, .1], [A[10], .8], [A[12], 0], [A[20], .9], [A[22], .7], [A[24], 0], [A[25], .5]]),
        blikk: [kv(t, [[0, 0], [A[0], -.7], [A[3], .7], [A[4], -.7], [A[5], .7], [A[6], -.2], [A[7], -.8], [A[8] + 1.4, .7], [A[9], -.9], [A[14], -.6], [A[15], 0], [A[16], .7], [A[17] + .5, -.8], [A[22], 0], [A[24], -.8]]), kv(t, [[0, .4], [A[0], 0], [A[3], .8], [A[4], 0], [A[5], .8], [A[6], 0], [A[8] + 1.4, .8], [A[9], 0], [A[14], -.4], [A[16], .8], [A[17] + .5, 0], [A[26] - .5, .5]])],
    }));
    fast('pult', () => { T.f(boks(-1000, -122, 2000, 200), '#b27a4e', 3.2); T.v(boks(-1000, -122, 2000, 26), 'rgba(255,226,170,.5)'); T.s([kurve([[-900, -60], [-300, -72], [200, -56], [900, -66]]), kurve([[-900, -20], [-200, -30], [300, -14], [900, -26]])], 2); });
    // telefonapparatet
    T.gr(-345, -112, 1, .03 * sin(t * 60) * (t < A[0] - .5 && sin(t * 7) > 0 ? 1 : 0), () => { T.f('M-78,10 C-76,-50 -50,-84 0,-84 C50,-84 76,-50 78,10Z', '#34303a', 3); T.f(ell(0, -34, 31), '#fbf4e2', 2.6); for (let i = 0; i < 8; i++) T.op(1, flate(ell(20 * sin(i * .78), -34 + 20 * Math.cos(i * .78), 4)), '#f00'); });
    kort(t, hw); if (sk) fjaerpenn(T, kx + skrX, -128 + skrY, .05 * sin(t * 24));
}
/** Saksa: «snipp» og «snapp» er hvert sitt klipp. */
const KLIPP = (t) => { const L = E[26] - A[26], a = A[26] + .02 * L, b = A[26] + .17 * L; return Math.PI * (klem((t - a) / .34) + klem((t - b) / .34)); }, KUTT = A[26] + (E[26] - A[26]) * .17 + .17;

// ---------- ledningen over bretten ----------
function ledning(t, bx) {
    if (t > E[26] + .6) return; const sv = ((bx - KANT) / 930) ** .75, sh = ((1920 - KANT - bx) / 930) ** .75, a = [(KANT + bx) / 2 + 285 * Math.min(1.16, sv), BUNN - 210 * Math.min(1.16, sv)], b = [(bx + 1874) / 2 - 392 * sh, BUNN - 96 * sh], fall = klem((t - KUTT) / .5) ** 2, N = 150, H = 60 + 8 * sin(t * 1.4), pkt = (u, side) => { const x = bland(a[0], b[0], u), y = bland(a[1], b[1], u) + 4 * H * u * (1 - u), s = u * 150; const f = side ? fall * (side < 0 ? u * 2 : (1 - u) * 2) * 105 : 0; return [x + 13 * Math.cos(s) + side * f * .5, y + 15 * sin(s) + f]; };
    const del = (u0, u1, side) => { const p = [Array.from({ length: Math.round(N * 3 * (u1 - u0)) }, (_, i) => pkt(bland(u0, u1, i / (Math.round(N * 3 * (u1 - u0)) - 1)), side))]; const d = flate(p); T.op(1, d, '#000', 13); T.op(0, d, '#c9483a', 8); T.op(1, d, '#f00', 3); T.op(0, d, '#c9483a', 8); }; if (t < KUTT) del(0, 1, 0); else { del(0, .6, -1); del(.7, 1, 1); }
}

// ---------- innfelte bilder ----------
function innfelt(t, t0, t1, himmel, fn) {
    const u = fjaer(t, t0, .6) * (1 - myk(t1 - .4, t1, t)); if (t < t0 || t > t1) return; const x0 = 330, x1 = 1590, y0 = 664, y1 = 1010, r = tilf(8), k = [[]]; for (const [ax, ay, bx, by, n] of [[x0, y0, x1, y0, 12], [x1, y0, x1, y1, 5], [x1, y1, x0, y1, 12], [x0, y1, x0, y0, 5]]) for (let i = 0; i < n; i++) k[0].push([bland(ax, bx, i / n) + r() * 6, bland(ay, by, i / n) + r() * 6]); k[0].lukket = 1; const p = flate(k);
    T.gr(0, 460 * (1 - u), 1, 0, () => { T.f([kurve([[x0 - 20, y0 - 18], [x1 + 18, y0 - 20], [x1 + 20, y1 + 18], [x0 - 18, y1 + 20]], 1, 1)], '#fdf8ea', 3); T.op(1, p, '#000'); T.op(0, p, { l: [0, y0, 0, y1], s: himmel }); for (const g of [T.A, T.B]) { g.save(); g.setTransform(T.M); g.clip(p); } fn(); for (const g of [T.A, T.B]) g.restore(); T.sett(); T.s(k, 3.6, { spiss: 0 }); });
}
const bakke = (c, y = 940) => { const p = [[[300, y + 8], ...kurve([[300, y + 6], [620, y - 14], [960, y + 4], [1300, y - 14], [1620, y + 6]]), [1620, 1060], [300, 1060]]]; p[0].lukket = 1; T.f(p, c, 2.6); };
function innfelte(t) {
    // fra munn til munn i generasjoner
    innfelt(t, ...FELT[0], ['#f6dfae', '#f9eed6'], () => { bakke('#c9ab74'); const F = [{ farge: '#7a6a8c', skjegg: '#e8e4dc', haar: '#e8e4dc' }, { farge: '#b5443c', kjole: 1, haar: '#8a5a36' }, { farge: '#5d7f4a', haar: '#5a4038' }, { farge: '#d49a3c', kjole: 1, haar: '#d8b25c' }, { farge: '#5f86a0', haar: '#8a5a36', lue: '#c9483a' }], d = (A[13] - A[12] - 1.6) / 5; F.forEach((f, i) => { const a = A[12] + 1.5 + i * d, pr = mel(t, a, a + d * 1.2, .12); folk(T, 460 + i * 246, 968, [1, .98, .96, .94, .86][i], { ...f, prat: pr * Math.abs(sin(t * 15)), ser: i < 4 ? 1 : 0, r: .07 * pr }); if (i < 4 && t > a) T.gr(586 + i * 246, 742, fjaer(t, a, .35), 0, () => { T.f([kurve([[-52, -6], [-38, -38], [0, -48], [40, -36], [52, -4], [34, 26], [-10, 32], [-46, 52], [-32, 20]], 1)], '#fff', 2.8); slott(T, 0, 20, .27); }); }); });
    // tre brødre, og den tredje vinner
    innfelt(t, ...FELT[1], ['#a9d3de', '#e6f0d4'], () => { bakke('#8fb35e'); const L = E[14] - A[14], a = A[14] + L * .24, v = A[14] + L * .6, vant = klem((t - v) / .3); slott(T, 1450, 948, .95); [['#7a6a8c', '#5a4038'], ['#d49a3c', '#8a5a36'], ['#c9483a', '#d8b25c']].forEach(([f, h], i) => { const inn = fjaer(t, a + i * .35, .35); if (t < a + i * .35) return; T.gr(500 + i * 270, 966, inn, 0, () => { folk(T, 0, 0, i === 2 ? 1.02 : 1.12, { farge: f, haar: h, lue: i === 2 ? '#c9483a' : null, trist: i < 2 && vant > .5, krone: i === 2 ? vant : 0, vink: i === 2 && vant ? .5 + .5 * sin(t * 9) : 0, hopp: i === 2 ? 26 * vant * Math.abs(sin((t - v) * 6)) : 0 }); T.tekst(-112, -190, String(i + 1), 110, { font: 'Slab', farge: i === 2 ? '#c9483a' : '#54708a' }); }); }); });
    // kongeriket deles i to
    innfelt(t, ...FELT[2], ['#a9d3de', '#d8ecdf'], () => {
        const riv = myk(A[22] + 1.2, A[22] + 1.8, t), pek = myk(A[24] - .1, A[24] + .4, t), dx = 46 * riv, halv = (k, fn) => T.gr(960 + k * dx, 838, 1, k * .025 * riv, fn), Z = [[0, -122], [-16, -74], [14, -30], [-14, 20], [12, 66], [-6, 122]];
        for (const k of [-1, 1]) halv(k, () => { const p = [[...Z, ...kurve([[k * 210, 128], [k * 420, 108], [k * 500, 20], [k * 440, -80], [k * 240, -128]])]]; p[0].lukket = 1; T.f(p, k < 0 ? bland(0, 1, pek) > .5 ? '#a9c76c' : '#b9cd86' : '#b9cd86', 3.4); T.sk_(p, 'rgba(70,90,60,.35)', -8, -14);
            if (k < 0) { slott(T, -300, 66, .8); const w = t > A[24] - .1; folk(T, -130, 92, .74 * (w ? .4 + .6 * fjaer(t, A[24] - .1, .4) : .001), { farge: '#c9483a', lue: '#c9483a', krone: 0, vink: .5 + .5 * sin(t * 11), hopp: 12 * Math.abs(sin(t * 7)) }); }
            else { for (let i = 0; i < 9; i++) { const x = 110 + (i * 97) % 330, y = -50 + (i * 53) % 130; T.f(`M${x - 24},${y} L${x},${y - 66} L${x + 24},${y}Z`, i % 2 ? '#5d7f4a' : '#4c6f45', 2.2); } T.f(ell(210, 70, 70, 20), '#7fb6c8', 2.4); } });
        const q = fjaer(t, A[23] + .1, .4) * (1 - pek); if (t > A[23] && q > .02) T.gr(960, 830, q, 0, () => T.tekst(0, 74, '?', 210, { font: 'Slab', farge: '#c9483a', fet: 4 }));
        if (pek > .02) T.gr(1210, 716, pek, .04, () => { T.f(boks(-128, -34, 256, 66), '#fdf8ea', 3); T.tekst(0, 14, 'ikke din', 44, { font: 'Kalam', fet: 1 }); }); if (pek > .02) T.gr(610, 716, pek, -.04, () => { T.f(boks(-90, -34, 180, 66), '#c9483a', 3); T.tekst(0, 14, 'din!', 46, { font: 'Kalam', hvit: 1, fet: 1 }); });
    });
}
export const T_SLUTT = E[26];
export function tegn(t) {
    T.ny('#fff'); const bx = brett(t); felt(KANT, Math.min(1874, bx - 9), (hw, topp) => trollet(t, hw, topp)); if (bx < 1800) felt(bx + 9, 1874, (hw, topp) => fruen(t, hw, topp)); ledning(t, bx); innfelte(t);
    // slutten: røret sier det samme som alltid
    const s = fjaer(t, E[26] + 1.35, .45); if (t > E[26] + 1.35) T.gr(1500, 330, s, 0, () => { const p = [kurve([[-300, 0], [-280, -120], [-120, -168], [120, -166], [290, -116], [306, 10], [270, 110], [90, 146], [-90, 142], [-250, 236], [-206, 116]], 1)]; T.f(p, '#fff', 4); T.tekst(4, -44, 'Du er nummer', 66, { font: 'Kalam', fet: 1 }); T.tekst(4, 92, '3', 150, { font: 'Slab', farge: '#c9483a' }); T.tekst(100, 84, 'i køen', 56, { font: 'Kalam', m: 0, fet: 1 }); });
    const inn = 520 + 2600 * myk(-.1, 1.5, t), c = T.ferdig({ T: 1, vaat: .55, ramme: 26, blekk: t < 1.6 ? [960, 640, inn, 0] : undefined }), ut = myk(SLUTT - .6, SLUTT - .05, t); if (ut > .001) { const g = c.getContext('2d'); g.fillStyle = `rgba(40,30,34,${ut})`; g.fillRect(0, 0, 1920, 1080); } return c;
}
