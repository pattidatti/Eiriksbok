// Folkene: klær fra 1935, 1945 til 1966 og i dag. P(hvem, x, bakken, størrelse, t, valg)
import { a, C, klem, bland, blunk, sin, cos, PI, I } from './verktoy.js'; import { person, STREK } from '/filmer/rock-plakat/figurer.js';
const KR = [C.krem, C.krem2], SK = ['#54301f', '#3b2018'], SV = [C.natt, '#0c0c18'], brun = { haarfarge: '#5a3020', haarmork: '#3d1f18', glans: '#8a5230' }, lys = { haarfarge: '#e0a040', haarmork: '#a86a28', glans: '#f6d080', brynfarge: '#a86a28', iris: '#2c6f86' }, rod = { haarfarge: '#b5512a', haarmork: '#7b3018', glans: '#e08a4a' }, graa = { haarfarge: '#d8d3c8', haarmork: '#a39c90', glans: '#fff6e4', brynfarge: '#a39c90', rynke: 1 };
const MB = [['#4a3b3a', '#2a2228'], ['#2a2f55', C.natt], ['#33608a', '#22426a']];
export const F = {
    bonde: { hud: 'l2', hode: { ...brun, haar: 'kort', hatt: 'flat', hattfarge: ['#6b6a4a', '#45452f', '#33321f'], bart: '#5a3020' }, skjorte: ['#e9d6a6', '#bf9f64'], knepp: '#7b3b25', krage: '#e9d6a6', seler: '#7b3b25', bukse: MB[0], sko: SK },
    kone: { hud: 'l3', dame: 1, hode: { ...lys, form: 'kvinne', haar: 'knute' }, skjorte: ['#2f6f8c', '#1c4663'], krage: C.krem, knepp: C.krem, belte: '#1c4663', skjort: ['#2f6f8c', '#1c4663'], sko: SK },
    jente: { hud: 'l1', dame: 1, hodeskala: 1.4, hode: { ...lys, form: 'ung', haar: 'hale', hale: .2, sloyfe: C.krem, sloyfemork: C.krem2 }, skjorte: [C.rod, C.rod2], rund: 1, skjort: [C.rod, C.rod2], sko: SK },
    gutt: { hud: 'l3', hodeskala: 1.4, hode: { ...rod, form: 'ung', haar: 'kort' }, skjorte: ['#7fb7a8', '#4f8a80'], krage: C.krem, seler: '#54271a', bukse: MB[0], sko: SK },
    kasse: { hud: 'l1', hode: { ...graa, haar: 'tynn', brille: STREK }, jakke: ['#3b3f58', '#24263c'], skjorte: KR, slips: C.rod2, mansjett: C.krem, bukse: MB[1], sko: SV },
    arb: { hud: 'l2', hode: { ...rod, haar: 'skill' }, skjorte: ['#33608a', '#22426a'], krage: '#33608a', knepp: C.gull, bukse: ['#33608a', '#22426a'], belte: '#54271a', sko: SK },
    arb2: { hud: 'l1', hode: { ...brun, haar: 'kort', hatt: 'flat', hattfarge: ['#24436b', '#162a48', '#101f38'] }, skjorte: [C.oran, C.oran2], krage: C.oran, knepp: C.krem, bukse: MB[1], belte: SV[0], sko: SK },
    fru: { hud: 'l1', dame: 1, hode: { ...brun, form: 'kvinne', haar: 'boelger', leppe: '#c23a3a', orepynt: C.gull }, skjorte: ['#8a3f63', '#5f2845'], perler: C.krem, vhals: 1, belte: C.gull, skjort: ['#8a3f63', '#5f2845'], sko: SV },
    herre: { hud: 'l3', hode: { ...brun, haar: 'skill', hatt: 'fedora', hattfarge: ['#2a3560', C.natt, C.gull] }, jakke: ['#2a3560', C.natt], skjorte: KR, slips: C.gull, mansjett: C.krem, bukse: ['#2a3560', C.natt], sko: SV, lomme: C.krem },
    kone2: { hud: 'l2', dame: 1, hode: { ...rod, form: 'kvinne', haar: 'knute' }, skjorte: [C.gull, C.gull2], krage: C.krem, belte: C.tre2, skjort: ['#5d7a5b', '#3f5a44'], sko: SK },
    gammel: { hud: 'l1', hode: { ...graa, haar: 'tynn', bart: '#d8d3c8', brille: STREK }, skjorte: KR, knepp: C.tre2, krage: C.krem, jakke: ['#7b5a3a', '#54381f'], bukse: MB[0], sko: SK },
    gamle: { hud: 'l3', dame: 1, hode: { ...graa, form: 'kvinne', haar: 'knute', brille: STREK }, skjorte: ['#7a4d76', '#543452'], krage: C.krem, knepp: C.krem, skjort: ['#543452', '#3a2340'], sko: SV },
    ap: { hud: 'l2', hode: { ...graa, haar: 'skill' }, jakke: [C.rod, C.rod2], skjorte: KR, slips: C.natt, mansjett: C.krem, bukse: MB[1], sko: SV },
    borg: { hud: 'l1', hode: { ...brun, haar: 'skill', brille: STREK }, jakke: ['#2f7f8c', '#1c5566'], skjorte: KR, slips: C.gull, mansjett: C.krem, bukse: MB[1], sko: SV },
    pleier: { hud: 'm3', hode: { form: 'kvinne', haar: 'knute', leppe: '#8f4436' }, skjorte: ['#e9f3ee', '#a9c4c0'], vhals: 1, kort: 1, bukse: ['#e9f3ee', '#a9c4c0'], sko: [C.tau, C.tau2] },
    bygg: { hud: 'l2', hode: { ...lys, haar: 'kort' }, skjorte: [C.oran, C.oran2], krage: C.oran, striper: undefined, bukse: MB[1], belte: C.krem, sko: SK },
    laerer: { hud: 'm1', hode: { haar: 'krus', brille: STREK }, skjorte: [C.tau, C.tau2], krage: C.krem, knepp: C.krem, bukse: MB[0], sko: SV },
    ung: { hud: 'l3', hode: { ...rod, form: 'ung', haar: 'boelger' }, skjorte: [C.gull, C.gull2], rund: 1, bukse: ['#33608a', '#22426a'], sko: [C.krem, C.krem2, C.rod] },
    ung2: { hud: 'm2', hode: { form: 'ung', haar: 'krus' }, skjorte: [C.rod, C.rod2], rund: 1, bukse: ['#2a2f55', C.natt], sko: [C.krem, C.krem2, C.natt] },
};
F.bondeU = { ...F.bonde, hode: { ...F.bonde.hode, hatt: undefined } };
export const REST = [{ h: [-168, -30], al: [-176, -208], t: 'apen', r: .05 }, { h: [168, -30], al: [176, -208], t: 'apen', r: -.05, sy: -1 }];
const STAA = [[[-74, 330], [-86, 640]], [[78, 330], [104, 640]]];
const gaa = (f, k) => [0, 1].map((i) => { const u = f + i * PI, sv = sin(u) * k, lo = Math.max(0, cos(u)) * k; return [[(i ? 50 : -50) + sv * 120, 320 - lo * 30], [(i ? 40 : -40) + sv * 210 - lo * 30, 640 - lo * 90], .1 + lo * .3]; });
/** y er bakken under skoene. o: vend (-1 snur), h: [hånd, hånd], ht: håndtyper, gaa: fase, glad, bryn, trist, blikk, blikkY, munn, r, len, nikk, f (blunkefase), uten (hatt av), bein, sist, bak, hopp */
export function P(w, x, y, s, t, o = {}) {
    const k = o.uten ? { ...F[w], hode: { ...F[w].hode, hatt: undefined } } : F[w], pu = sin(t * 2.1 + x * .01) * 4;
    const armer = o.h ? o.h.map((h, i) => (h && !(h[1] > -110 && Math.abs(h[0]) < 200 && h[1] < 0) ? { h: [h[0], h[1] + pu * .5], t: o.ht?.[i] ?? 'apen', r: o.hr?.[i] ?? 0, b: o.hb?.[i] ?? ((h[1] < -300 ? 1 : -1) * (i ? 1 : -1)), sy: i ? -1 : 1 } : REST[i])) : [...REST], f = o.gaa, sv = f !== undefined ? sin(f) : 0;
    if (f !== undefined && !o.h) { armer[0] = { ...REST[0], h: [-150 - sv * 90, -40], al: undefined, b: -1 }; armer[1] = { ...REST[1], h: [150 - sv * 90, -40], al: undefined, b: 1 }; }
    I(x, y - (o.hopp ?? 0), s, o.r ?? 0, () => person(a, k, { x: 0, y: -672 + (f !== undefined ? -Math.abs(cos(f)) * 12 : 0), s: 1, len: (o.len ?? 0), nikk: (o.nikk ?? 0) + pu * .003, bein: o.bein ?? (f !== undefined ? gaa(f, o.steg ?? 1) : STAA), armer, foran: o.foran, sist: o.sist, bak: o.bak,
        mine: { smil: o.glad ?? .2, bryn: o.bryn ?? 0, trist: o.trist, blikk: o.blikk ?? .2, blikkY: o.blikkY ?? 0, munn: o.munn ?? 0, blunk: o.blunk ?? klem(blunk(t, o.f ?? (x * .013) % 3)) } }), o.vend === -1 ? -1 : 1);
}
/** Går fra x0 til x1 mellom t0 og t1. Gir [x, fase eller undefined] */
export const gang = (t, x0, x1, t0, t1, st = 1) => { const u = klem((t - t0) / (t1 - t0)); return [bland(x0, x1, u), u > 0 && u < 1 ? (Math.abs(x1 - x0) * u) / (62 * st) : undefined]; };
export const SITT = [[[-150, 60], [-150, 330]], [[90, 60], [110, 330]]];
export const LIGG = [[[-40, 330], [-50, 640]], [[60, 330], [70, 640]]];
