// Folkene: 1958, 1969, 1980 og i dag. P(hvem, x, bakken, størrelse, t, valg)
import { a, C, klem, bland, blunk, sin, cos, PI, I } from './verktoy.js'; import { person, STREK } from '/filmer/rock-plakat/figurer.js';
const KR = [C.krem, C.krem2], SK = ['#54301f', '#3b2018'], SV = [C.natt, '#0c0c18'], brun = { haarfarge: '#5a3020', haarmork: '#3d1f18', glans: '#8a5230' }, lys = { haarfarge: '#e0a040', haarmork: '#a86a28', glans: '#f6d080', brynfarge: '#a86a28', iris: '#2c6f86' }, rod = { haarfarge: '#b5512a', haarmork: '#7b3018', glans: '#e08a4a' }, graa = { haarfarge: '#d8d3c8', haarmork: '#a39c90', glans: '#fff6e4', brynfarge: '#a39c90', rynke: 1 };
const KJ = [C.oran, C.oran2], MB = ['#4a3b3a', '#2a2228'];
export const F = {
    phil: { hud: 'l2', hode: { ...brun, haar: 'skill', hatt: 'cowboy', hattfarge: ['#e6cf9a', '#b3945c', C.brun], bart: '#5a3020' }, jakke: ['#8a4a26', '#5f3017'], skjorte: [C.gull, C.gull2], slips: C.brun, mansjett: C.gull, bukse: ['#8a4a26', '#5f3017'], sko: SK },
    stat: { hud: 'l1', dame: 1, hode: { ...brun, form: 'kvinne', haar: 'knute', leppe: '#c23a3a', brille: STREK }, skjorte: [C.tau, C.tau2], krage: C.krem, knepp: C.krem, belte: C.tau2, skjort: [C.tau, C.tau2], sko: SV },
    eks1: { hud: 'l1', hode: { ...graa, haar: 'tynn', brille: STREK, bart: '#d8d3c8' }, jakke: ['#5d5f26', '#3f4118'], skjorte: KR, slips: C.rust, mansjett: C.krem, bukse: MB, sko: SV },
    eks2: { hud: 'l3', hode: { ...brun, haar: 'skill' }, jakke: ['#6b5a4a', '#46392e'], skjorte: KR, slips: C.tau2, mansjett: C.krem, bukse: MB, sko: SV },
    fisk: { hud: 'l2', hode: { ...lys, haar: 'kort', hatt: 'flat', hattfarge: ['#24436b', '#162a48', '#101f38'], bart: '#e0a040' }, skjorte: ['#e9d6a6', '#bf9f64'], krage: '#e9d6a6', seler: C.brun, bukse: ['#d9a02c', '#9a6c18'], sko: SV },
    b1: { hud: 'l2', hode: { ...rod, haar: 'kort', bart: '#b5512a' }, skjorte: KJ, krage: C.oran, knepp: C.krem, belte: C.brun, bukse: KJ, sko: SV },
    b2: { hud: 'l3', hode: { ...lys, haar: 'krollKort' }, skjorte: KJ, krage: C.oran, knepp: C.krem, belte: C.brun, bukse: KJ, sko: SV },
    b3: { hud: 'm3', hode: { haar: 'krus' }, skjorte: ['#33608a', '#22426a'], krage: '#33608a', knepp: C.krem, bukse: ['#33608a', '#22426a'], belte: C.brun, sko: SV },
    sjef: { hud: 'l1', hode: { ...graa, haar: 'skill' }, jakke: ['#6d2c4b', '#471a30'], skjorte: KR, slips: C.gull, mansjett: C.krem, bukse: ['#6d2c4b', '#471a30'], sko: SV },
    baker: { hud: 'l2', hode: { ...rod, haar: 'skill', bart: '#b5512a' }, skjorte: KR, krage: C.krem, knepp: C.krem2, bukse: MB, belte: C.krem2, sko: SK },
    ung: { hud: 'l3', hode: { ...lys, form: 'ung', haar: 'hale', hale: .3 }, dame: 1, skjorte: [C.gull, C.gull2], rund: 1, bukse: ['#33608a', '#22426a'], sko: [C.krem, C.krem2, C.rod] },
    ung2: { hud: 'm2', hode: { form: 'ung', haar: 'krus' }, skjorte: [C.rod, C.rod2], rund: 1, bukse: ['#2a2f55', C.natt], sko: [C.krem, C.krem2, C.natt] },
    kvin: { hud: 'm1', dame: 1, hode: { form: 'kvinne', haar: 'boelger', leppe: '#8f4436', orepynt: C.gull }, skjorte: [C.tau, C.tau2], vhals: 1, bukse: MB, sko: SV },
    gam: { hud: 'l1', hode: { ...graa, haar: 'tynn', brille: STREK }, skjorte: ['#7a8f5a', '#55663c'], knepp: C.krem, krage: C.krem, bukse: MB, sko: SK },
    gutt: { hud: 'l1', hodeskala: 1.35, hode: { ...rod, form: 'ung', haar: 'kort' }, skjorte: [C.mint, '#4f8a80'], striper: C.krem, rund: 1, bukse: ['#33608a', '#22426a'], sko: [C.krem, C.krem2, C.rod] },
};
export const HJELM = { b1: C.gull, b2: C.krem, b3: C.gull };
const hjelm = (f) => { a.f('M-86,-52 C-92,-150 -40,-172 6,-170 C56,-168 84,-128 82,-62Z', f, { mork: C.gull2, d: [14, -8], ly: [40, -140, 60, .6] }); a.f('M-94,-60 C-40,-74 40,-78 112,-62 L112,-46 C40,-58 -40,-54 -94,-42Z', f, { mork: C.gull2, d: [0, -5] }); a.s('M4,-170 V-74', C.gull2, 8); };
export const REST = [{ h: [-168, -30], al: [-176, -208], t: 'apen', r: .05 }, { h: [168, -30], al: [176, -208], t: 'apen', r: -.05, sy: -1 }];
const STAA = [[[-74, 330], [-86, 640]], [[78, 330], [104, 640]]];
const gaa = (f, k) => [0, 1].map((i) => { const u = f + i * PI, sv = sin(u) * k, lo = Math.max(0, cos(u)) * k; return [[(i ? 50 : -50) + sv * 120, 320 - lo * 30], [(i ? 40 : -40) + sv * 210 - lo * 30, 640 - lo * 90], .1 + lo * .3]; });
/** y er bakken under skoene. o: vend (-1 snur), h: [hånd, hånd], ht: håndtyper, gaa: fase, glad, bryn, trist, blikk, blikkY, munn, r, len, nikk, f (blunkefase), bein, sist, foran, bak, hopp */
export function P(w, x, y, s, t, o = {}) {
    const k = o.uten ? { ...F[w], hode: { ...F[w].hode, hatt: undefined } } : F[w], pu = sin(t * 2.1 + x * .01) * 5, f = o.gaa, sv = f !== undefined ? sin(f) : 0, nikk = (o.nikk ?? 0) + pu * .003, len = o.len ?? 0;
    const armer = o.h ? o.h.map((h, i) => (h ? { h: [h[0], h[1] + pu * .5], t: o.ht?.[i] ?? 'apen', r: o.hr?.[i] ?? 0, b: o.hb?.[i] ?? ((h[1] < -300 ? 1 : -1) * (i ? 1 : -1)), sy: i ? -1 : 1 } : REST[i])) : [...REST];
    if (f !== undefined && !o.h) { armer[0] = { ...REST[0], h: [-150 - sv * 90, -40], al: undefined, b: -1 }; armer[1] = { ...REST[1], h: [150 - sv * 90, -40], al: undefined, b: 1 }; }
    const hs = k.hodeskala ?? 1, hj = HJELM[w] && !o.uten ? () => I(6 + sin(len) * 118 + 452 * sin(len), -560 * cos(len), hs, len * .5 + nikk, () => hjelm(HJELM[w])) : null;
    I(x, y - (o.hopp ?? 0), s, o.r ?? 0, () => person(a, k, { x: 0, y: -672 + (f !== undefined ? -Math.abs(cos(f)) * 12 : 0), s: 1, len, nikk, bein: o.bein ?? (f !== undefined ? gaa(f, o.steg ?? 1) : STAA), armer, foran: o.foran, sist: () => { hj?.(); o.sist?.(a); }, bak: o.bak,
        mine: { smil: o.glad ?? .2, bryn: o.bryn ?? 0, trist: o.trist, blikk: o.blikk ?? .2, blikkY: o.blikkY ?? 0, munn: o.munn ?? 0, blunk: o.blunk ?? klem(blunk(t, o.f ?? (x * .013) % 3)) } }), o.vend === -1 ? -1 : 1);
}
/** Går fra x0 til x1 mellom t0 og t1. Gir [x, fase eller undefined] */
export const gang = (t, x0, x1, t0, t1, st = 1) => { const u = klem((t - t0) / (t1 - t0)); return [bland(x0, x1, u), u > 0 && u < 1 ? (Math.abs(x1 - x0) * u) / (62 * st) : undefined]; };
