// Rollene i filmen, og hvordan de spiller. Takten styrer hendene.
import { klem } from '/stiler/kunst.js'; import { person } from './figurer.js'; import * as T from './ting.js';
export const G0 = 10.6, SLAG = 0.375; const TAU = Math.PI * 2;
export const slag = (t) => (t - G0) / SLAG;
/** 1 akkurat når slaget kommer, faller mot 0. av: hvilke slag i takten på fire (0,1,2,3). */
export const treff = (t, av = [0, 1, 2, 3], fall = 5) => { const s = slag(t); for (let k = 0; k < 4; k++) { const n = Math.floor(s) - k; if (av.includes(((n % 4) + 4) % 4)) return Math.exp(-(s - n) * SLAG * fall); } return 0; };
/** Hvor langt slagarmen er løftet: 0 ved treff, løfter seg like før neste. */
export const loft = (t, av, fall = 9) => { const s = slag(t); let forrige = 9, neste = 9; for (let n = Math.floor(s) - 4; n <= Math.floor(s) + 5; n++) if (av.includes(((n % 4) + 4) % 4)) { if (n <= s) forrige = Math.min(forrige, s - n); else neste = Math.min(neste, n - s); } return Math.min(1, forrige * 1.5) * (neste < 0.45 ? Math.sin((neste / 0.45) * Math.PI / 2) : 1); };
export const vugg = (t, slagPer = 2) => Math.sin((slag(t) / slagPer) * Math.PI);
export const blunk = (t, f = 0) => (((t + f) % 3.1) < 0.13 ? 1 : 0);
const svart = '#17182f', KR = ['#fbeccb', '#d9b98c'];
const LYSHAAR = { haarfarge: '#e0a040', haarmork: '#a86a28', glans: '#f6d080', brynfarge: '#a86a28' }, BRUNT = { haarfarge: '#5a3020', haarmork: '#3d1f18', glans: '#8a5230' }, ROEDT = { haarfarge: '#b5512a', haarmork: '#7b3018', glans: '#e08a4a' };
export const FOLK = {
    du: { hud: 'm3', dame: 1, hode: { form: 'ung', haar: 'hale', hale: 0.12, sloyfe: '#f2b441', sloyfemork: '#b87a24', smil: 0.4 }, skjorte: ['#d5412c', '#93281f'], rund: 1, erme: ['#d5412c', '#93281f'], skjort: ['#1f7a80', '#14505c'], sko: [svart, '#0c0c18'] },
    tromme: { hud: 'm1', hode: { haar: 'krus', smil: 0.9 }, skjorte: KR, krage: '#fbeccb', sloyfe: svart, knepp: svart, erme: KR, seler: '#d5412c', bukse: ['#2a2f55', svart], sko: [svart, '#0c0c18'] },
    pianist: { hud: 'm2', hode: { haar: 'skill', bart: 1, smil: 0.8 }, jakke: ['#f2b441', '#b87a24'], slag: '#c9822a', skjorte: KR, sloyfe: svart, mansjett: '#fbeccb', bukse: ['#2a2f55', svart], sko: [svart, '#0c0c18'] },
    saks: { hud: 'm2', hode: { haar: 'skill', hatt: 'fedora', hattfarge: ['#2a3560', svart, '#d5412c'], smil: 0.2 }, jakke: ['#2f6f8c', '#1c4663'], skjorte: KR, slips: '#d5412c', mansjett: '#fbeccb', bukse: ['#2a2f55', svart], sko: [svart, '#0c0c18'] },
    sangerinne: { hud: 'm3', dame: 1, hode: { form: 'kvinne', haar: 'krollKort', leppe: '#b02f3c', orepynt: '#f2b441', smil: 0.4 }, skjorte: ['#d5412c', '#8f2a26'], vhals: 1, kort: 1, perler: '#fbeccb', belte: '#f2b441', skjort: ['#d5412c', '#8f2a26'], sko: [svart, '#0c0c18'] },
    elgit: { hud: 'm1', hode: { haar: 'pomp', bart: 1, smil: 0.6 }, jakke: ['#d5412c', '#8f2a26'], skjorte: KR, sloyfe: svart, mansjett: '#fbeccb', lomme: '#fbeccb', bukse: ['#2a2f55', svart], sko: ['#fbeccb', '#d9b98c', svart] },
    bass: { hud: 'm2', hode: { haar: 'krus', brille: svart, smil: 0.6 }, jakke: ['#2f7f8c', '#1c5566'], skjorte: KR, slips: '#d5412c', mansjett: '#fbeccb', bukse: ['#2a2f55', svart], sko: [svart, '#0c0c18'] },
    vokal: { hud: 'm3', hode: { haar: 'skill', bart: 1, smil: 0.5 }, jakke: ['#fbeccb', '#d3b183'], slag: '#e8cf9f', skjorte: ['#2a2f55', svart], sloyfe: '#d5412c', mansjett: '#fbeccb', bukse: ['#2a2f55', svart], sko: [svart, '#0c0c18'], lomme: '#d5412c' },
    cowboy: { hud: 'l2', hode: { ...BRUNT, hatt: 'cowboy', hattfarge: ['#fbeccb', '#d9b98c', '#7b3b25'], smil: 0.1 }, skjorte: ['#2f7f8c', '#1c5566'], berestykke: ['#a9402a', '#7a2a20'], knepp: '#fbeccb', krage: '#a9402a', torkle: ['#f2b441', '#c07f24'], bukse: ['#7b4a2c', '#54301f'], belte: '#3b2018', sko: ['#7b3b25', '#54271a'], mansjett: '#a9402a' },
    felemann: { hud: 'l3', hode: { haar: 'tynn', haarfarge: '#a06a3a', haarmork: '#7b4a2c', brynfarge: '#7b4a2c', hatt: 'flat', hattfarge: ['#7b4a2c', '#54301f', '#3b2018'], smil: 0.7, bart: '#8a5230' }, skjorte: ['#c9502f', '#8f3522'], knepp: '#fbeccb', krage: '#e07a4a', seler: '#3b2018', bukse: ['#33608a', '#22426a'], sko: ['#7b3b25', '#54271a'] },
    cgit: { hud: 'l1', hode: { ...ROEDT, haar: 'skill', smil: 0.6 }, skjorte: ['#e9d6a6', '#bf9f64'], berestykke: ['#2f7f8c', '#1c5566'], knepp: '#7b3b25', krage: '#2f7f8c', torkle: ['#d5412c', '#93281f'], bukse: ['#54301f', '#3b2018'], belte: '#3b2018', sko: ['#7b3b25', '#54271a'], mansjett: '#2f7f8c' },
    cdame: { hud: 'l3', dame: 1, hode: { ...LYSHAAR, form: 'kvinne', haar: 'boelger', leppe: '#c23a3a', iris: '#2c6f86', smil: 0.5 }, skjorte: ['#e8792f', '#b0501f'], vhals: 1, kort: 1, belte: '#fbeccb', torkle: ['#fbeccb', '#d9b98c'], skjort: ['#e8792f', '#b0501f'], sko: ['#7b3b25', '#54271a'] },
    ungA: { hud: 'm1', hode: { form: 'ung', haar: 'pomp', smil: 0.8 }, skjorte: ['#d5412c', '#93281f'], krage: '#fbeccb', knepp: '#fbeccb', kort: 1, oppbrett: 1, bukse: ['#2a2f55', svart], belte: svart, sko: ['#fbeccb', '#d9b98c', svart] },
    ungB: { hud: 'l1', hode: { ...BRUNT, form: 'ung', haar: 'pomp', smil: 0.8 }, skjorte: ['#2f7f8c', '#1c5566'], krage: '#fbeccb', knepp: '#fbeccb', kort: 1, oppbrett: 1, bukse: ['#33608a', '#22426a'], belte: svart, sko: ['#7b3b25', '#54271a'] },
    dansG: { hud: 'l1', hode: { ...ROEDT, form: 'ung', haar: 'pomp', smil: 1 }, skjorte: KR, rund: 1, kort: 1, oppbrett: 1, bukse: ['#33608a', '#22426a'], oppbrettBukse: '#a9c4d0', sko: [svart, '#0c0c18'] },
    dansJ: { hud: 'l3', dame: 1, hode: { ...LYSHAAR, form: 'ung', haar: 'hale', hale: 0.3, sloyfe: '#d5412c', iris: '#2c6f86', smil: 1 }, skjorte: KR, vhals: 1, kort: 1, belte: '#d5412c', skjort: ['#d5412c', '#93281f'], prikker: '#fbeccb', sko: ['#fbeccb', '#d9b98c', svart] },
    dansA: { hud: 'm2', hode: { form: 'ung', haar: 'krus', smil: 1 }, skjorte: ['#f2b441', '#b87a24'], krage: '#fbeccb', knepp: svart, kort: 1, bukse: ['#2a2f55', svart], belte: svart, sko: ['#fbeccb', '#d9b98c', svart] },
    dansB: { hud: 'm3', dame: 1, hode: { form: 'ung', haar: 'hale', hale: 0.2, sloyfe: '#f2b441', sloyfemork: '#b87a24', smil: 1 }, skjorte: KR, vhals: 1, kort: 1, belte: '#1f7a80', skjort: ['#1f7a80', '#14505c'], sko: ['#fbeccb', '#d9b98c', svart] },
    far: { hud: 'l2', hode: { haar: 'tynn', haarfarge: '#8a7a6a', haarmork: '#6a5a4a', brille: svart, rynke: 1, smil: -0.8, bryn: -0.5 }, jakke: ['#6e7f6a', '#4a5a4c'], skjorte: KR, slips: '#7a231d', mansjett: '#fbeccb', bukse: ['#4a3b3a', '#2a2228'], sko: ['#54301f', '#3b2018'] },
    mor: { hud: 'l3', dame: 1, hode: { form: 'kvinne', haar: 'krollKort', haarfarge: '#7b5a3a', haarmork: '#54381f', glans: '#a98050', brynfarge: '#54381f', smil: -0.6, bryn: 0.7, rynke: 1 }, skjorte: ['#c9a4a0', '#96706e'], krage: '#fbeccb', knepp: '#fbeccb', perler: '#fbeccb', skjort: ['#96706e', '#6a4c50'], sko: [svart, '#0c0c18'] },
    reisende: { hud: 'm1', hode: { haar: 'skill', hatt: 'fedora', hattfarge: ['#a9602a', '#7b3b25', svart], smil: 0.3 }, jakke: ['#7b4a2c', '#54301f'], skjorte: KR, slips: '#d5412c', mansjett: '#fbeccb', bukse: ['#4a3b3a', '#2a2228'], sko: ['#54301f', '#3b2018'] },
    reisende2: { hud: 'm3', dame: 1, hode: { form: 'kvinne', haar: 'knute', smil: 0.3, leppe: '#a33a3a' }, skjorte: ['#1f7a80', '#14505c'], krage: '#fbeccb', knepp: '#fbeccb', belte: svart, skjort: ['#1f7a80', '#14505c'], sko: [svart, '#0c0c18'] },
};
export const STAA = [[[-74, 330], [-86, 640]], [[78, 330], [104, 640]]], BRED = [[[-130, 320], [-160, 630]], [[120, 320], [190, 630]]];
export function gitarist(a, k, { t, x, y, s = 1, speil, el = 1, len = 0, bein = STAA, mine, farge, spiller = 1, nikk = 0, tempo = 1 }) {
    const st = spiller * Math.sin(slag(t) * Math.PI * tempo), r = -0.24 + len * 0.6, G = [6, -128], pa = (u, v) => [G[0] + u * Math.cos(r) - v * Math.sin(r), G[1] + u * Math.sin(r) + v * Math.cos(r)], grep = 330 + (Math.floor(slag(t) / 4) % 2) * 46, fl = [0.2, 0.5, 0.3, 0.6];
    person(a, k, { x, y, s, speil, len, bein, mine, nikk, armer: [{ h: pa(el ? 24 : 4, 16 + st * 30), r: 0.25 + st * 0.16, t: 'spill', fl, b: 1 }, { h: pa(grep - 6, 40), r: -0.55, t: 'grep', b: 1 }],
        foran: () => { a.s('M-96,-424 C-60,-330 -120,-230 -160,-120', el ? '#3b2018' : '#7b3b25', 19); a.i({ x: G[0], y: G[1], r }, () => { (el ? T.elgitar : T.gitar)(a, { f: farge, vib: spiller * 0.8 * Math.sin(t * 90) }); finger(a, k, grep); }); } });
}
import { HUD } from './figurer.js';
const finger = (a, k, x) => { const [h, m] = HUD[k.hud]; for (let i = 0; i < 4; i++) { const d = `M${x + i * 17},25 C${x + i * 17 + 3},8 ${x + i * 17 + 2},-4 ${x + i * 17 - 1},${-8 + (i % 2) * 7}`; a.s(d, m, 19); a.i({ x: 1.5, y: -1 }, () => a.s(d, h, 14)); } };
export function trommeslager(a, k, { t, x, y, s = 1, mine, spiller = 1, sett, crash = [], nikk = 0, bak = 1 }) {
    const lh = spiller * loft(t, [1, 3]), rh = spiller * (0.35 + 0.5 * loft(t, [0, 1, 2, 3])), n = nikk + spiller * 0.05 * treff(t, [1, 3], 7), cr = crash.reduce((m, c) => (t >= c ? Math.max(m, Math.exp(-(t - c) * 1.6)) : m), 0);
    a.i({ x, y, s }, () => { if (bak) T.trommer(a, { cr }, sett, 1); const L = [-150, -262 - lh * 170], R = [150 - 0, -250 - rh * 60]; a.f(`M-96,60 h192 v40 h-192Z`, '#24162a');
        const stikk = (h, v, l = 250) => a.i({ x: h[0], y: h[1], r: v }, () => { a.s(`M-40,0 L${l},0`, '#7b4a2c', 13); a.s(`M-40,-2 L${l},-2`, '#e9c48a', 7); a.f(T.rund(l, -1, 9), '#e9c48a'); });
        const h0 = [-196 + lh * 20, -250 - lh * 150], h1 = [218 - rh * 20, -196 - rh * 130];
        person(a, k, { x: 6, y: 40, s: 0.92, fremst: 0, nikk: n, mine: { ...mine }, armer: [{ h: h0, t: 'neve', b: -1 }, { h: h1, t: 'neve', b: 1 }], sist: () => { stikk([h0[0] - 24, h0[1] + 34], Math.PI - 0.42 + 1.0 * lh, 170); stikk([h1[0] + 24, h1[1] + 34], 0.62 - 1.2 * rh, 180); } });
        T.trommer(a, { b: spiller * treff(t, [0, 2], 9), sk: spiller * treff(t, [1, 3], 9), hh: spiller * treff(t, [1, 3], 8) }, sett); });
}
export function bassist(a, k, { t, x, y, s = 1, speil, mine, spiller = 1, nikk = 0, bein = STAA }) {
    const p = spiller * Math.abs(vugg(t, 1)); a.i({ x, y, s, sx: speil ? -1 : 1 }, () => person(a, k, { x: 0, y: 0, bein, len: -0.03 + 0.015 * vugg(t), nikk, mine, fremst: 0,
        foran: () => a.i({ x: -118, y: 250, r: -0.1, s: 1.05 }, () => T.kontrabass(a, { vib: spiller * 0.7 * Math.sin(t * 60) })), armer: [{ h: [-196, -436 + (Math.floor(slag(t) / 2) % 3) * 40], r: 0.2, t: 'grep', b: -1 }, { h: [-86, -112 + p * 24], r: 0.1, t: 'spill', fl: [p, 0.4, 0.5, 0.6], b: -1 }] }));
}
export function felespiller(a, k, { t, x, y, s = 1, speil, mine, bein = STAA, spiller = 1, len = 0, tempo = 4 }) {
    const q = spiller * Math.sin((slag(t) / tempo) * TAU), fx = 128, fy = -432, fr = -0.12, bx = fx + 34, by = fy - 12;
    person(a, k, { x, y, s, speil, bein, len: len + 0.015 * q, nikk: 0.12, mine, foran: () => 0, armer: [{ h: [bx - 74 - q * 74 - 20, by + 150 + q * 88], r: 0.1, t: 'neve', b: 1 }, { h: [fx + 206, fy + 14], r: -0.3, t: 'grep', b: 1, s: 0.9 }],
        sist: () => { a.i({ x: fx, y: fy, r: fr, s: 1.1 }, () => T.fele(a)); const v = -0.88; a.i({ x: bx - 74 - q * 74, y: by + 144 + q * 88, r: v }, () => T.bue(a)); hand2(a, k, bx - 74 - q * 74 - 14, by + 146 + q * 88); } });
}
import { hand } from './figurer.js'; const hand2 = (a, k, x, y) => hand(a, x - 34, y + 20, -0.6, 'neve', k.hud, 0.9);
/** Sanger ved mikrofonen. */
export function sanger(a, k, { t, x, y, s = 1, speil, mine, bein = STAA, mik = 1, gest = 0.4, len = 0 }) {
    person(a, k, { x, y, s, speil, bein, mine, len, armer: [{ h: [-318 - gest * 20, -236 - gest * 230 + 14 * vugg(t)], t: 'apen', r: 0.1, b: -1, sy: -1 }, { h: [212, -330], t: 'grep', r: -0.4, b: 1 }], bak: () => 0, sist: mik ? () => { a.i({ x: 236, y: -508 }, () => T.mikrofon(a, 1160, -0.35)); hand(a, 206, -318, -0.15, 'grep', k.hud, 1); } : undefined });
}
export const synge = (t, f = 0) => klem(0.35 + 0.5 * Math.sin(slag(t) * Math.PI * 0.5 + f) + 0.3 * Math.sin(slag(t) * Math.PI + f * 2), 0.12, 1);

export function blaaser(a, k, { t, x, y, s = 1, speil, mine, bein = STAA, type = 'saks', len = 0, spiller = 1 }) {
    const v = spiller * vugg(t, 2) * 0.05, fl = [0.3 + 0.4 * Math.abs(vugg(t, 0.5)), 0.5, 0.2 + 0.4 * Math.abs(vugg(t, 1)), 0.5];
    if (type === 'saks') person(a, k, { x, y, s, speil, bein, len: len + v, nikk: 0.08, mine, fremst: 0, foran: () => a.i({ x: 66, y: -494, r: 0.06 }, () => T.saksofon(a)), armer: [{ h: [112, -232], r: -0.3, t: 'spill', fl, b: 1, s: 0.95 }, { h: [150, -330], r: -0.4, t: 'spill', fl, b: -1, s: 0.95 }] });
    else person(a, k, { x, y, s, speil, bein, len: len + v, nikk: -0.05, mine, fremst: 0, armer: [{ h: [150, -486], r: 0.1, t: 'grep', b: -1, s: 0.95 }, { h: [214, -478], r: -0.5, t: 'grep', b: 1, s: 0.95 }], sist: () => a.i({ x: 64, y: -496, r: -0.12 }, () => T.trompet(a)) });
}
