// Kommunen: da elleve kvinner styrte øya. Valgplakat i sprayet trykk. Ordførerklubba går gjennom hele filmen, og hver scene ligger inne i den forrige: et vindu, et kart, en skjerm, en plakat, et ark.
import { TAU, klem, bland, W, H } from '/stiler/kunst.js'; import { Ark } from '/stiler/plakat.js'; import { kamera } from '/motor/kamera.js'; import { fonter } from '/motor/miniatyr.js';
import * as U from './utsira.js'; import * as Q from './kommune.js'; import * as T from './ting.js'; import { folk, ARM } from './folk.js'; const { boks, rund } = T, { inn } = U;
export const a = new Ark(); export let A, E, SL, o; const kam = (k, fn) => a.i({ x: W / 2, y: H / 2, s: k[2] }, () => a.i({ x: -k[0], y: -k[1] }, fn)); let KO, KM, KV, KK, KG, KVA, KR, D;
/** Skjermplassen til en flate i en verden sett gjennom kamera k */
const paaSkjerm = ([x, y, b, h], [cx, cy, z]) => [960 + (x - cx) * z, 540 + (y - cy) * z, b * z, h * z];
/** Kameraet går inn i en flate. u = 0: ute hos ytre. u = 1: inne hos indre. r er flata på skjermen når u = 0. */
function dykk(u, ytre, r, indre) { if (u >= 1) return indre(); const Z = W / r[2], z = Z ** u, fx = r[0] * Z / (Z - 1), fy = r[1] * Z / (Z - 1); a.i({ x: fx * (1 - z), y: fy * (1 - z), s: z }, () => ytre(z)); a.i({ x: fx * (1 - z) + r[0] * z, y: fy * (1 - z) + r[1] * z, s: z * r[2] / W, klipp: boks(0, 0, W, H) }, indre); }
const lite = (r, fn) => a.i({ x: r[0], y: r[1], s: r[2] / W, klipp: boks(0, 0, W, H) }, fn);
const g = (t, t0, t1) => { const u = klem((t - t0) / (t1 - t0)); return u * u * u * (u * (u * 6 - 15) + 10); };
export async function start() {
    await fonter(); const d = await (await fetch('/filmer/kommunen/data/tidslinje.json')).json(); A = d.replikker.map((r) => r.start); E = d.replikker.map((r) => r.slutt); SL = d.slutt; o = { A, E }; const { MIDT, PIN } = await Q.lastKart(), m = MIDT.p;
    KO = kamera([[0, 470, 700, 1.9], [2.2, 470, 700, 1.9], [7.4, 960, 540, 1], [20, 960, 540, 1]]);
    KM = kamera([[0, -640, 540, 1.12], [E[1] + 0.6, -640, 540, 1.12], [A[2] + 0.1, 960, 540, 1], [A[3] + 2.4, 960, 540, 1], [A[3] + 4.6, 960, 500, 1.6], [E[3] + 0.5, 960, 500, 1.6], [A[4] - 0.1, 2700, 540, 0.98], [A[6] - 0.2, 2700, 540, 0.98], [E[6] + 0.1, 2660, 760, 1.9], [E[6] + 6, 2660, 760, 1.9]]);
    KK = kamera([[0, m[0], m[1], 46], [A[7] + 1.6, m[0], m[1], 46], [A[7] + 4.9, (m[0] + PIN.p[0]) / 2, m[1], 27], [E[9] + 0.9, (m[0] + PIN.p[0]) / 2, m[1], 27], [A[10] + 1.0, 960, 540, 1], [300, 960, 540, 1]]);
    KG = kamera([[0, 560, 520, 1], [A[15] + 0.1, 560, 520, 1], [A[15] + 2.6, 1380, 540, 0.72], [E[15] + 0.3, 1380, 540, 0.72], [A[16] + 1.6, 3050, 560, 1.05], [E[16] + 0.9, 3050, 560, 1.05], [A[17] + 0.6, 1860, 540, 0.58], [E[17] + 1.2, 1860, 540, 0.58], [A[18] + 0.6, 5570, 250, 0.98], [E[18] + 0.2, 5570, 250, 0.98], [A[19] - 0.1, 7300, 540, 1], [300, 7300, 540, 1]]);
    KVA = kamera([[0, 960, 540, 1], [E[21] + 0.3, 960, 540, 1], [A[22] - 0.1, 2980, 540, 1], [300, 2980, 540, 1]]); KR = kamera([[0, 1420, 560, 1], [A[27] + 0.2, 1420, 560, 1], [A[29] + 0.2, U.KLUBBE_X - 60, 560, 1.1], [300, U.KLUBBE_X - 60, 560, 1.1]]);
    D = { inn1: [E[0] - 0.1, A[1] - 0.3], ring: U.SLAG(E), vei: [E[10] + 0.7, A[11] - 0.2], sal: [E[11] + 1.7, A[12] - 0.2], gata: [E[14] + 1.5, A[15] - 0.4], kloss: [E[19] + 0.6, A[20] - 0.3], valg: [E[20] + 0.9, A[21] - 0.3], navn: [E[22] + 0.5, A[23] - 0.2], kai: [E[23] + 2.0, A[24] + 1.2 - 1.2], inn2: [E[24] + 1.2, A[25] - 0.4], ut: [E[26] + 0.8, A[27] - 0.1] };
}
const motet = (t, fase, ute) => { const k = fase ? [960, 540, 1] : KM(t); kam(k, () => U.motet(a, t, k, { A, E, fase, ute })); }, gata = (t, x = {}) => { const k = KG(t); kam(k, () => Q.gata(a, t, k, { A, E, ...x })); }, valg = (t, x = {}) => { const k = KVA(t); kam(k, () => Q.valg(a, t, k, { A, E, ...x })); }, kart = (t, zz) => Q.kart(a, t, KK(t), o, zz);
const skoleV = (t) => (t > E[14] + 0.2 ? inn(t, E[14] + 0.2, 0.6) : 0), rekka = (t, f = 1) => U.rekka(a, t, KR(t), { A, E, folk: f });
const KAIARK = [600, 700, 176, 99]; const kai = (t, x = {}) => U.oya(a, t, { nu: 1, gaar: 0, ...x, foran: () => { a.f('M-400,1010 H1010 V1300 H-400Z', '#8a5a34', { mork: '#5a3420', d: [0, -16], sk: [0, 1100, 0, 1010, 0.5] }); for (let i = 0; i < 12; i++) a.s(`M${-60 + i * 92},1012 V1100`, '#5a3420', 5); ['m1', 'p6', 'u2', 'nabo', 'p5'].forEach((n, i) => { const X = [130, 330, 505, 890, 740][i], s = [0.62, 0.6, 0.62, 0.62, 0.58][i]; if (i === 4) return; folk(a, n === 'm1' ? 'p3' : n, X, 1010, s, t, { speil: X > 650 ? 1 : 0, armer: i === 2 ? [{ h: [150, -330], t: 'neve', b: 1 }, { h: [180, -330], t: 'grep', b: -1 }] : i === 3 ? [ARM.bord[0], { h: [200, -360], t: 'neve', b: -1 }] : ARM.ned, mine: { smil: 0.7, blikk: 0.7, blikkY: 0.2 } }); }); const R = KAIARK; a.f(boks(R[0] - 12, R[1] - 22, R[2] + 24, R[3] + 34, 5), '#a9702a', { mork: '#7b4a1c', d: [6, -6] }); a.f(boks(...R), T.KREM); if (!x.tom) lite(R, () => Q.navn(a, t, o, 1)); } });
export function scene(t) {
    const u = (n) => g(t, ...D[n]); a.ny('#1b2547');
    if (t < D.inn1[1]) return t < D.inn1[0] ? kam(KO(t), () => U.oya(a, t, { inne: () => lite(U.VINDU, () => motet(t, 0)) })) : dykk(u('inn1'), () => U.oya(a, t), U.VINDU, () => motet(t, 0));
    if (t < D.ring + 2) { motet(t, 0); const s = t - D.ring; if (s > 0) { const R = 1500 * (s / 2) ** 1.5 + 20, k = KM(t), X = 960 + (U.BLOKK[0] - k[0]) * k[2], Y = 540 + (U.BLOKK[1] - k[1]) * k[2]; a.i({ klipp: rund(X, Y, R) }, () => kart(t)); for (let i = 0; i < 4; i++) { const r = R + i * 74 * Math.min(1, s * 1.4); a.s(rund(X, Y, r), i % 2 ? T.GULL : T.KREM, 20 - i * 4, { over: 1 }); } } return; }
    if (t < D.vei[0]) return kart(t);
    if (t < D.vei[1]) return dykk(u('vei'), (zz) => kart(t, zz), Q.veiRekt(), () => Q.veien(a, t, o));
    if (t < D.sal[1]) return dykk(u('sal'), () => Q.veien(a, t, o), Q.RADHUS, () => Q.sal(a, t, o));
    if (t < D.gata[1]) return dykk(u('gata'), () => Q.sal(a, t, o), Q.SKJERM, () => gata(t, { skoleV: skoleV(t) }));
    if (t < D.kloss[0]) return gata(t, { plakat: () => lite(Q.PLAKAT, () => Q.klosser(a, t, o)) }); if (t < D.kloss[1]) return dykk(u('kloss'), () => gata(t), paaSkjerm(Q.PLAKAT, KG(t)), () => Q.klosser(a, t, o));
    if (t < D.valg[0]) return Q.klosser(a, t, o); if (t < D.valg[1]) return dykk(1 - u('valg'), () => valg(t), Q.VPLAKAT, () => Q.klosser(a, t, o));
    if (t < D.navn[1]) { const pl = () => lite(Q.VPLAKAT, () => Q.klosser(a, D.valg[1], o)); return t < D.navn[0] ? valg(t, { plakat: KVA(t)[0] < 1600 ? pl : undefined, ark: () => lite(Q.ARK, () => Q.navn(a, t, o)) }) : dykk(u('navn'), () => valg(t), paaSkjerm(Q.ARK, KVA(t)), () => Q.navn(a, t, o)); }
    if (t < D.kai[0]) return Q.navn(a, t, o); if (t < D.kai[1]) return dykk(1 - u('kai'), () => kai(t, { tom: 1 }), KAIARK, () => Q.navn(a, t, o));
    if (t < D.inn2[1]) return t < D.inn2[0] ? kai(t) : dykk(u('inn2'), () => kai(t), U.VINDU, () => motet(t, 1, () => lite([0, 0, U.UTVINDU[2]], () => rekka(t, 0))));
    if (t < D.ut[1]) { const f = t < A[26] - 0.6 ? 1 : 2; return t < D.ut[0] ? motet(t, f, () => lite([0, 0, U.UTVINDU[2]], () => rekka(t, 0))) : dykk(u('ut'), () => motet(t, 2), U.UTVINDU, () => rekka(t)); }
    rekka(t);
}
export function tegn(t) { scene(t); const s = klem((t - SL + 1.1) / 1.0); if (s > 0) { a.g.fillStyle = `rgba(8,8,18,${s})`; a.g.fillRect(0, 0, W, H); a.b.fillStyle = `rgba(0,0,0,${s})`; a.b.fillRect(0, 0, W, H); } return a.ferdig(0); }
