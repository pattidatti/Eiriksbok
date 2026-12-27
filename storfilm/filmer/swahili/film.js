// Swahilikysten: byen som ble rik av vinden. Utklippet papir i flate lag. Vinden er papirbånd som farer gjennom bildet og visker fram det neste.
import { C, g, p, K, A, E, O, SLUTT, KART, forbered, papirkorn, kam, visk, hull, myk } from './verktoy.js'; import { kamera, hast } from '/motor/kamera.js';
import { oya, vindkart, ettaar, omBord, gaard } from './scener1.js'; import { bykart, kaia, palasset, havet, byenTas, ruiner, kart2, slutten, FATET, SKAARET } from './scener2.js';
export { SLUTT }; export const start = forbered; const S = KART.S;
// kameraet: få, faste utsnitt. Hver scene har sin egen kurve.
const Q = { oya: [[0, 640, 720, 1.42], [A[1] - .2, 640, 720, 1.42], [O(1, 'hus') + 1.6, 1010, 600, 1.02], [A[4] + 1, 1010, 600, 1.02]], vind: [[0, 1960, 900, 1.02], [300, 1960, 900, 1.02]], aar: [[0, 1880, 900, 1.12], [300, 1880, 900, 1.12]], bord: [[0, 960, 540, 1], [300, 960, 540, 1]], gaard: [[0, 960, 620, 1.06], [300, 960, 620, 1.06]], kyst: [[0, 1450, 1300, 1.42], [A[17] - .5, 1450, 1300, 1.42], [A[17] + 1.8, 1490, 1310, 2.0], [300, 1490, 1310, 2.0]], kaia: [[0, 960, 560, 1.03], [300, 960, 560, 1.03]], palass: [[0, 960, 540, 1], [A[21] - 1.0, 960, 540, 1], [A[21] + 1.7, 2700, 540, 1.12], [E[21] + 1.0, 2700, 540, 1.12], [E[21] + 3.0, FATET[0], FATET[1], 1.7], [300, FATET[0], FATET[1], 1.7]], havet: [[0, 960, 540, 1], [300, 960, 540, 1]], tas: [[0, 1010, 780, 1.6], [E[24] + .1, 1010, 780, 1.6], [A[25] + 1.4, 960, 600, 1.03], [300, 960, 600, 1.03]], ruin: [[0, 960, 600, 1.03], [A[26] + 2.2, 960, 600, 1.03], [A[26] + 4.6, 700, 800, 1.5], [300, 700, 800, 1.5]], kart2: [[0, 1750, 1080, .6], [A[28] - .8, 1750, 1080, .6], [A[28] + 1.6, 1500, 1180, 1], [300, 1500, 1180, 1]], slutt: [[0, 960, 540, 1], [300, 960, 540, 1]] };
const KP = Object.fromEntries(Object.entries(Q).map(([k, P]) => { for (const h of hast(P)) console.warn('Kamera haster', k, JSON.stringify(h)); return [k, kamera(P)]; }));
const s = (k, fn) => (t) => kam(KP[k](t), () => fn(t));
/** Bildene i rekkefølge. inn: hvordan bildet kommer. */
const rute = (k, t, x, y) => { const [cx, cy, z] = KP[k](t); return [960 + (x - cx) * z, 540 + (y - cy) * z]; };
const F = [
    { fn: s('oya', oya) },
    { a: E[3] + .15, b: A[4] + .9, fn: s('vind', vindkart), ret: 1 },
    { a: A[6] - .75, b: A[6] + .35, fn: s('bord', omBord), hull: () => [960, 560] },
    { a: E[7] - .1, b: A[8] + .75, fn: s('aar', ettaar), ret: -1 },
    { a: A[9] - 1.0, b: A[9] + .1, fn: s('gaard', gaard), hull: (t) => rute('aar', t, ...S.kilwa) },
    { a: E[15] + .3, b: A[16] + .5, fn: s('kyst', bykart), ret: 1 },
    { a: E[17] - .35, b: A[18] + .55, fn: s('kaia', kaia), hull: (t) => rute('kyst', t, ...S.kilwa) },
    { a: A[20] - .9, b: A[20] + .35, fn: s('palass', palasset), ret: 1 },
    { a: A[22] - 1.25, b: A[22] + .1, fn: s('havet', havet), hull: (t) => rute('palass', t, ...FATET), farger: ['#f7fbff', K.blaa, '#dcebfa'] },
    { a: E[23] - .05, b: A[24] + .75, fn: s('tas', byenTas), ret: -1, farger: [K.natt, K.lilla2, K.rosa2, K.rosa] },
    { a: A[26] - 1.5, b: A[26] - .1, fn: s('ruin', ruiner), ret: 1, farger: [K.gra, K.sand, K.korall2, K.krem] },
    { a: E[26] + .02, b: A[27] + .85, fn: s('kart2', kart2), hull: (t) => rute('ruin', t, ...SKAARET), farger: ['#f7fbff', K.blaa, K.natt] },
    { a: E[28] + .05, b: A[29] + .7, fn: s('slutt', slutten), ret: -1 },
];
export function tegn(t) {
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; let i = F.length - 1; while (i && t < F[i].a) i--; const f = F[i];
    if (i && t < f.b) { const fa = () => F[i - 1].fn(t), fb = () => f.fn(t); f.hull ? hull(t, f.a, f.b, ...f.hull(t), fa, fb, f.farger) : visk(t, f.a, f.b, fa, fb, f.ret, f.farger); } else f.fn(t);
    papirkorn(); const m = 1 - myk(0, .4, t + .15) + myk(SLUTT - .9, SLUTT - .1, t); if (m > .001) { g.fillStyle = `rgba(29,24,54,${Math.min(1, m)})`; g.fillRect(0, 0, 1920, 1080); } return C;
}
