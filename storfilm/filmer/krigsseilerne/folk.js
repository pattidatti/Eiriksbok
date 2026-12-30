// Folkene: sjøfolk, kapteiner og folk i land fra 1940 til i dag. P(hvem, x, bakken, størrelse, t, valg)
import { a, C, klem, bland, blunk, sin, cos, PI, I, rund, boks } from './verktoy.js'; import { person, STREK } from '/filmer/rock-plakat/figurer.js';
const KR = [C.krem, C.krem2], SK = ['#4a2b1e', '#33201a'], SV = [C.natt, C.natt2], brun = { haarfarge: '#5a3020', haarmork: '#3d1f18', glans: '#8a5230' }, lys = { haarfarge: '#d8a04c', haarmork: '#9a6530', glans: '#f0cc86', brynfarge: '#9a6530', iris: '#2c6f86' }, rod = { haarfarge: '#a94c2b', haarmork: '#74301b', glans: '#d6814a' }, graa = { haarfarge: '#d8d3c8', haarmork: '#a39c90', glans: '#fff6e4', brynfarge: '#a39c90', rynke: 1 };
const B = [['#2c3b52', '#1a2537'], ['#4b4238', '#2e2822'], ['#35506b', '#213549']];
/** topp: hodeplagg (strikk, kaptein, hjelm, kokk), b: bredde på kroppen */
export const F = {
    gutt: { hud: 'l3', hodeskala: 1.28, topp: ['strikk', C.rust, C.rust2], hode: { ...lys, form: 'ung', haar: 'kort' }, skjorte: ['#2f6d80', '#1d4a5a'], rund: 1, striper: undefined, bukse: B[0], sko: SK },
    maskin: { hud: 'l2', b: 1.16, hode: { ...brun, haar: 'kort', hatt: 'flat', hattfarge: ['#3c4958', '#27313d', '#1a222c'], bart: '#5a3020' }, skjorte: ['#7a8794', '#525f6c'], krage: '#7a8794', seler: '#2c3b52', bukse: B[0], sko: SK },
    kokk: { hud: 'l1', b: 1.24, topp: ['kokk', C.krem, C.krem2], hode: { ...rod, haar: 'kort' }, skjorte: KR, knepp: C.gra2, bukse: B[1], sko: SV },
    kapt: { hud: 'l2', b: 1.06, topp: ['kaptein', C.natt, C.natt2], hode: { ...graa, haar: 'tynn', bart: '#d8d3c8' }, jakke: ['#22324c', C.natt], skjorte: KR, slips: C.natt2, bukse: ['#22324c', C.natt], sko: SV },
    kapt2: { hud: 'l1', b: 1.18, topp: ['kaptein', C.natt, C.natt2], hode: { ...brun, haar: 'kort' }, jakke: ['#22324c', C.natt], skjorte: KR, slips: C.rust2, bukse: ['#22324c', C.natt], sko: SV },
    kapt3: { hud: 'l3', b: .94, topp: ['kaptein', C.natt, C.natt2], hode: { ...rod, haar: 'skill', bart: '#a94c2b' }, jakke: ['#22324c', C.natt], skjorte: KR, slips: C.natt2, bukse: ['#22324c', C.natt], sko: SV },
    telegraf: { hud: 'l1', dame: 1, hode: { ...brun, form: 'kvinne', haar: 'boelger' }, skjorte: [C.gull, C.gull2], krage: C.krem, knepp: C.tre2, belte: C.tre2, bukse: B[0], sko: SV },
    kina: { hud: 'l3', b: .92, hode: { haar: 'skill', haarfarge: '#1c1a26' }, skjorte: ['#6f8f78', '#48634f'], krage: '#6f8f78', knepp: C.krem, bukse: B[0], sko: SK },
    vest: { hud: 'm2', b: 1.05, topp: ['strikk', '#2c3b52', '#1a2537'], hode: { haar: 'krus' }, skjorte: [C.gull, C.gull2], rund: 1, seler: '#2c3b52', bukse: B[2], sko: SK },
    styr: { hud: 'l2', b: 1, topp: ['strikk', '#35506b', '#213549'], hode: { ...rod, haar: 'kort', bart: '#a94c2b' }, skjorte: ['#8a4a35', '#5d2f22'], rund: 1, bukse: B[1], sko: SK },
    quis: { hud: 'l2', b: 1.1, hode: { ...lys, haar: 'skill', haarfarge: '#8a6a3c', haarmork: '#5d4526' }, jakke: ['#5a5148', '#38322d'], skjorte: ['#8a7a62', '#645741'], slips: C.natt2, belte: C.natt2, bukse: ['#38322d', '#26221f'], sko: SV },
    statsm: { hud: 'l1', b: 1.12, hode: { ...graa, haar: 'tynn', brille: STREK }, jakke: ['#4a4f58', '#30343c'], skjorte: KR, slips: C.rust2, mansjett: C.krem, bukse: ['#30343c', '#22252b'], sko: SV },
    dommer: { hud: 'l3', b: 1.1, hode: { ...graa, haar: 'skill' }, jakke: ['#1b1f2b', '#0f121b'], slag: C.rust2, skjorte: KR, bukse: SV, sko: SV },
    fri: { hud: 'l1', hode: { ...brun, haar: 'kort', hatt: 'flat', hattfarge: ['#6b6248', '#474130', '#332e22'] }, skjorte: ['#7c6a45', '#564930'], krage: '#7c6a45', knepp: C.natt, bukse: B[1], sko: SK },
    sold: { hud: 'l2', b: 1.06, topp: ['hjelm', '#5a6448', '#3c4431'], hode: { ...brun, haar: 'kort' }, skjorte: ['#6d7556', '#4a5139'], krage: '#6d7556', knepp: C.gull2, belte: C.tre3, bukse: ['#6d7556', '#4a5139'], sko: SV },
    fru: { hud: 'l1', dame: 1, hode: { ...lys, form: 'kvinne', haar: 'knute' }, skjorte: [C.rust, C.rust2], krage: C.krem, knepp: C.krem, skjort: ['#2c3b52', '#1a2537'], sko: SV },
    herre: { hud: 'l3', b: 1.1, hode: { ...brun, haar: 'skill', hatt: 'fedora', hattfarge: ['#4b4238', '#2e2822', C.natt2] }, jakke: ['#6a5a48', '#463b2f'], skjorte: KR, slips: C.rust, bukse: B[1], sko: SK },
    jente: { hud: 'l2', dame: 1, hodeskala: 1.36, hode: { ...brun, form: 'ung', haar: 'hale', hale: .2 }, skjorte: [C.gull, C.gull2], rund: 1, skjort: [C.gull, C.gull2], sko: SK },
    barn: { hud: 'l3', hodeskala: 1.4, hode: { ...rod, form: 'ung', haar: 'kort' }, skjorte: ['#4f7a5e', '#35563f'], krage: C.krem, bukse: B[1], sko: SK },
    mor: { hud: 'l2', dame: 1, b: 1.1, hode: { ...graa, form: 'kvinne', haar: 'knute' }, skjorte: ['#5b4a63', '#3d3044'], krage: C.krem, knepp: C.krem, skjort: ['#3d3044', '#2a2030'], sko: SV },
    far: { hud: 'l1', b: 1.08, hode: { ...graa, haar: 'tynn', bart: '#d8d3c8' }, skjorte: KR, seler: C.tre2, bukse: B[1], sko: SK },
    minister: { hud: 'l1', dame: 1, hode: { ...lys, form: 'kvinne', haar: 'boelger' }, skjorte: ['#22324c', C.natt], vhals: 1, bukse: ['#22324c', C.natt], sko: SV },
};
F.gammel = { ...F.gutt, hodeskala: 1.08, hode: { ...graa, haar: 'kort' }, jakke: ['#2c3b52', '#1a2537'], skjorte: KR, slips: C.rust2, b: 1.05 };
F.voksen = { ...F.gutt, hodeskala: 1.1, hode: { ...lys, haar: 'kort' }, b: 1.05 };
/** Hodeplagg i hodets eget mål (midten i 0,0) */
function topp([type, f, m]) {
    if (type === 'strikk') { a.f('M-90,-46 C-100,-130 -48,-166 8,-162 C62,-158 90,-112 80,-62 C40,-84 -40,-82 -90,-46Z', f, { mork: m, d: [14, -10], ly: [40, -130, 70, .4] }); a.f('M-94,-34 C-92,-60 -90,-66 -84,-74 C-30,-104 40,-102 82,-82 C88,-70 86,-56 84,-48 C40,-72 -40,-68 -94,-34Z', m); a.f(rund(-4, -164, 17), m); }
    if (type === 'kaptein') { a.f('M-104,-92 C-104,-150 -50,-168 6,-168 C70,-168 108,-138 100,-98 C60,-112 -50,-112 -104,-92Z', C.krem, { mork: C.krem2, d: [10, -12] }); a.f('M-88,-54 L-90,-96 C-40,-116 50,-114 86,-98 L82,-62 C40,-80 -40,-78 -88,-54Z', f); a.f('M-6,-74 C30,-80 92,-72 112,-44 C84,-48 40,-54 -4,-58Z', m); a.f(rund(34, -92, 13), C.gull); }
    if (type === 'hjelm') { a.f('M-104,-52 C-104,-140 -50,-170 8,-168 C70,-166 104,-124 100,-58 C50,-78 -50,-76 -104,-52Z', f, { mork: m, d: [14, -10], ly: [50, -130, 70, .5] }); a.s('M-112,-48 C-50,-76 50,-78 108,-54', m, 12); }
    if (type === 'kokk') { a.f('M-70,-100 C-130,-130 -96,-200 -50,-182 C-30,-216 40,-216 54,-184 C104,-196 118,-128 72,-100Z', f, { mork: m, d: [10, -10] }); a.f('M-78,-62 L-76,-116 C-30,-130 40,-130 76,-114 L74,-72 C30,-90 -40,-88 -78,-62Z', f, { mork: m, d: [8, -6] }); }
}
/** Redningsvest av kork */
const vest = () => { for (const [x, q] of [[-118, 0], [22, 1]]) { a.f(boks(x, -400, 98, 190, 16), '#c9702f', { mork: '#8b4720', d: [10, -8], sk: [x, -210, x, -330, .5] }); a.s(`M${x + 4},-306 h90`, '#8b4720', 6); } a.s('M-20,-290 H22 M-20,-250 H22', C.krem, 8); };
export const REST = [{ h: [-168, -30], al: [-176, -208], t: 'apen', r: .05 }, { h: [168, -30], al: [176, -208], t: 'apen', r: -.05, sy: -1 }];
const STAA = [[[-74, 330], [-86, 640]], [[78, 330], [104, 640]]];
const gaa = (f, k) => [0, 1].map((i) => { const u = f + i * PI, sv = sin(u) * k, lo = Math.max(0, cos(u)) * k; return [[(i ? 50 : -50) + sv * 120, 320 - lo * 30], [(i ? 40 : -40) + sv * 210 - lo * 30, 640 - lo * 90], .1 + lo * .3]; });
/** y er bakken under skoene. o: vend (-1 snur), h: [hånd, hånd], ht: håndtyper, gaa: fase, glad, bryn, trist, blikk, blikkY, munn, r, len, nikk, f (blunkefase), uten (hatt av), bein, sist, bak, hopp */
export function P(w, x, y, s, t, o = {}) {
    const k = o.uten ? { ...F[w], topp: undefined, hode: { ...F[w].hode, hatt: undefined } } : F[w], pu = sin(t * 2.1 + x * .01) * 4;
    const armer = o.h ? o.h.map((h, i) => (h && !(h[1] > -110 && Math.abs(h[0]) < 200 && h[1] < 0) ? { h: [h[0], h[1] + pu * .5], t: o.ht?.[i] ?? 'apen', r: o.hr?.[i] ?? 0, b: o.hb?.[i] ?? ((h[1] < -300 ? 1 : -1) * (i ? 1 : -1)), sy: i ? -1 : 1 } : REST[i])) : [...REST], f = o.gaa, sv = f !== undefined ? sin(f) : 0;
    if (f !== undefined && !o.h) { armer[0] = { ...REST[0], h: [-150 - sv * 90, -40], al: undefined, b: -1 }; armer[1] = { ...REST[1], h: [150 - sv * 90, -40], al: undefined, b: 1 }; }
    I(x, y - (o.hopp ?? 0), s, o.r ?? 0, () => person(a, k, { x: 0, y: -672 + (f !== undefined ? -Math.abs(cos(f)) * 12 : 0), s: 1, len: (o.len ?? 0), nikk: (o.nikk ?? 0) + pu * .003, bein: o.bein ?? (f !== undefined ? gaa(f, o.steg ?? 1) : STAA), armer, foran: () => { if (o.vest) vest(); o.foran?.(); }, sist: () => { if (k.topp) { const c = Math.cos(o.len ?? 0), q = Math.sin(o.len ?? 0); I(4 * c + 452 * q + q * 118 + 2, 4 * q - 452 * c - 108 * c, k.hodeskala ?? 1, (o.len ?? 0) * .5 + (o.nikk ?? 0) + pu * .003, () => topp(k.topp)); } o.sist?.(); }, bak: o.bak,
        mine: { smil: o.glad ?? .2, bryn: o.bryn ?? 0, trist: o.trist, blikk: o.blikk ?? .2, blikkY: o.blikkY ?? 0, munn: o.munn ?? 0, blunk: o.blunk ?? klem(blunk(t, o.f ?? (x * .013) % 3)) } }), (o.vend === -1 ? -1 : 1) * (k.b ?? 1));
}
/** Går fra x0 til x1 mellom t0 og t1. Gir [x, fase eller undefined] */
export const gang = (t, x0, x1, t0, t1, st = 1) => { const u = klem((t - t0) / (t1 - t0)); return [bland(x0, x1, u), u > 0 && u < 1 ? (Math.abs(x1 - x0) * u) / (62 * st) : undefined]; };
export const SITT = [[[-150, 60], [-150, 330]], [[90, 60], [110, 330]]];
export const LIGG = [[[-40, 330], [-50, 640]], [[60, 330], [70, 640]]];
