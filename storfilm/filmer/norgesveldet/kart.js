// Riket som kart: kappen til kongen er havet, landene er gull, og avtalene er røde tråder fra Bergen.
import { G, Deler, gruppe, flate, strek, satin, sirkel, syForm, skrift, former } from '/stiler/broderi.js'; import { klem, myk, bland, lerret, tilf, TAU } from '/stiler/kunst.js';
import { T, mann, konge, krone } from '../normandie-broderi/folk.js'; import * as Q from './ting.js';
const K = await (await fetch('/filmer/norgesveldet/data/kart.json')).json(); export const S = K.steder; const BG = S.bergen;
const ring = (navn) => K.land.find((l) => l.navn === navn).ringer, midt = (r) => [0, 1].map((k) => r.reduce((a, p) => a + p[k], 0) / r.length);
const stor = (r, s, c = midt(r)) => r.map(([x, y]) => [c[0] + (x - c[0]) * s, c[1] + (y - c[1]) * s]), naer = (navn, l) => l.map(([x, y]) => ring(navn).reduce((a, r) => { const m = midt(r), d = Math.hypot(m[0] - x, m[1] - y); return d < a[0] ? [d, r] : a; }, [1e9])[1]);
const UK = 'United Kingdom', gb = ring(UK).reduce((a, r) => (r.length > a.length ? r : a)), skott = gb.filter(([, y]) => y < 300);
const OY = { orknoy: [stor(naer(UK, [[230, 167]])[0], 2.1), sirkel(246, 157, 5, 4), sirkel(218, 176, 6, 4)], shetland: [stor(naer(UK, [[250, 118]])[0], 1.7), sirkel(258, 98, 4, 5)], faeroy: ring('Faeroe Is.').map((r, i) => stor(r, 2.3, [144, 71])), hebridene: naer(UK, [[170, 210], [183, 234], [162, 228], [163, 241], [190, 264], [195, 281], [190, 289]]).map((r) => stor(r, 1.22)), man: [stor(ring('Isle of Man')[0], 1.9)], island: ring('Iceland'), gronland: ring('Greenland').filter((r) => r.length > 9) };
const NORGE = ring('Norway').filter((r) => { const m = midt(r); return m[0] > 300; });
const VINKEL = { gronland: 0.5, island: 0.1, norge: 0.95 };
export const landform = (navn, c, stort = navn === 'island' || navn === 'gronland') => OY[navn].map((r) => flate(r, c, { dir: VINKEL[navn] ?? 0.4, avst: stort ? 2.4 : 1.7, w: stort ? 2.4 : 1.1, kant: '#3d2c14' }));
let GRUNN; const GX = -1120, GY = -700, GW = 2240, GH = 1400, GS = 1.7;
export function startKart() { // de andre landene, tone i tone
    const [c, g] = lerret(GW * GS, GH * GS); GRUNN = c; g.scale(GS, GS); g.translate(-GX, -GY); const areal = (r) => { const x = r.map((p) => p[0]), y = r.map((p) => p[1]); return (Math.max(...x) - Math.min(...x)) * (Math.max(...y) - Math.min(...y)); };
    for (const l of K.land) { if (['Norway', 'Iceland', 'Greenland', 'Faeroe Is.', 'Isle of Man', 'Jan Mayen'].includes(l.navn)) continue; for (const r of l.ringer) { if (areal(r) < 160 || Math.min(...r.map((p) => p[0])) > 1100) continue; if (l.navn === UK && r !== gb && Object.values(OY).flat().some((o) => typeof o !== 'string' && Math.hypot(midt(o)[0] - midt(r)[0], midt(o)[1] - midt(r)[1]) < 4)) continue; syForm(g, flate(r, '#6f8296', { dir: 0.5, avst: 2.9, w: 2, kant: '#33475c' })); } }
}
/** Landet slik det er tegnet opp på duken før det sys, eller etter at det er raknet. */
const OM = {}; function omriss(g, n, a) { const P = (OM[n] ??= OY[n].map((r) => (typeof r === 'string' ? new Path2D(r) : r.reduce((p, q, i) => (i ? p.lineTo(...q) : p.moveTo(...q), p), new Path2D())))); g.save(); g.globalAlpha *= a; g.lineJoin = 'round'; g.strokeStyle = '#e9ddb8'; g.lineWidth = 1.5; g.setLineDash([5, 3]); P.forEach((p) => { g.save(); g.globalAlpha *= 0.14; g.fillStyle = '#e9ddb8'; g.fill(p); g.restore(); g.stroke(p); }); g.restore(); }
/** Tråd fra Bergen. q: hvor langt den er sydd, stram: hvor mye den dirrer, slipp: 0 hel, 1 borte. tykk: 1 er ny. */
export function traad(g, a, b, o = {}) {
    const { q = 1, t = 0, bue = 0.1, stram = 0, slipp = 0, w = 3.4, tykk = 1 } = o; if (q <= 0) return; const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy), n = 40, P = [], sl = klem(slipp), hel = 1 - 0.82 * sl ** 0.8;
    for (let i = 0; i <= n; i++) { const u = (i / n) * hel, h = Math.sin(Math.PI * u) * L * bue + stram * Math.sin(Math.PI * u * 3) * Math.sin(t * 26) * 5, k = sl > 0 ? sl * Math.sin(u * 16 + t * 2.4) * 11 * (u / hel) : 0; P.push([a[0] + dx * u - (dy / L) * (k * 0.8) , a[1] + dy * u + h + (dx / L) * k + sl * 26 * (u / hel) ** 2]); }
    const f = strek(P, G.rod, w * (0.45 + 0.55 * tykk))[0]; g.save(); g.lineCap = 'round'; syForm(g, f, q); g.restore(); return P;
}
export const paaTraad = (a, b, u, bue = 0.1) => { const L = Math.hypot(b[0] - a[0], b[1] - a[1]); return [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u + Math.sin(Math.PI * u) * L * bue]; };
export const DEL = (g, f, o) => { const d = new Deler(); f(d); gruppe(g, d, o); };
export function navn(g, s, x, y, h, q = 1, farge = '#f0e2b8', w = 13) { if (q <= 0) return; const b = skrift(null, s, 0, 0, h, [farge], w); DEL(g, (d) => skrift(d, s, x - b / 2, y, h, [farge], w), { q, tegnet: 0, over: 3 }); }
/** Alt på kartet. N og E er start og slutt på replikkene. */
export function kart(g, t, N, E) {
    const u = (a, b) => klem((t - a) / (b - a)), p = Math.floor(t * 12 + 1e-6) / 12; g.drawImage(GRUNN, GX, GY, GW, GH);
    // små bølger i lysere garn, og en hval som titter opp når kongen har fått sitt store hav
    DEL(g, (d) => { const r = tilf(21); for (let i = 0; i < 46; i++) { const x = -600 + r() * 960, y = -330 + r() * 640, a = r() * TAU; if ((x < -200 && y < 60 && x > -560) || (x > -130 && x < 50 && Math.abs(y + 15) < 75) || (x > 150 && y > 160 && y < 480)) continue; d.ny('liten', () => [satin('M-13,3 C-9,-5 -4,-5 0,2 C4,-5 9,-5 13,3', '#5f86ae', 2.6, { spiss: 1 })], T(x + 10 * Math.sin(p * 0.6 + a), y + 3 * Math.sin(p * 1.1 + a), 0.8 + r() * 0.5)); } });
    for (const a of [N(10) + 1.2, N(19) + 0.6]) { const h = Math.sin(Math.PI * u(a, a + 4.6)); if (h > 0.02) { g.save(); g.beginPath(); g.rect(-420, 90, 200, 104); g.clip(); DEL(g, (d) => { d.ny('hval', () => [flate('M-46,20 C-44,-16 -10,-28 18,-22 C44,-16 58,2 70,-2 C74,-16 84,-24 94,-24 C92,-14 90,-8 84,0 C92,4 98,12 98,20 C84,18 70,16 54,22Z', '#24405e', { dir: 0.1, avst: 2.2, w: 2 }), flate('M-44,12 C-20,20 10,18 34,22 L-42,24Z', '#cfd8d6', { avst: 2, w: 1.4 }), flate(sirkel(-28, 0, 2.6), '#f0e2b8', { avst: 1.4, kant: null }), satin('M-18,-26 C-18,-44 -34,-46 -36,-36 M-18,-26 C-18,-46 -2,-46 0,-36', '#cfd8d6', 4)], T(-320 - 26 * u(a, a + 4.6), 172 + 34 * (1 - h), 0.8, -0.12 + 0.24 * u(a, a + 4.6))); }); g.restore(); syForm(g, strek('M-392,190 q12,-8 24,0 t24,0 t24,0 t24,0 t24,0 t24,0', '#cfd8d6', 2)[0]); } }
    const byttet = N(23) + 2.2, pant = N(27) + 2.4, papir = N(28) + 0.4;
    // [navn, sys fra, varighet, skifter til skotsk, rakner fra]
    const L = [['orknoy', N(8), 0.9, pant + 1], ['shetland', N(8) + 0.9, 0.9, pant + 2], ['faeroy', N(8) + 2.3, 0.8, 0, papir + 1.8], ['hebridene', N(8) + 3.1, 1.1, byttet + 0.6], ['man', N(8) + 4.4, 0.7, byttet + 1.4], ['gronland', N(9) + 1.5, 2.6, 0, papir], ['island', N(9) + 3.7, 1.4, 0, papir + 1]];
    DEL(g, (d) => { NORGE.forEach((r, i) => d.ny(`norge|${i}`, () => [flate(r, G.gull, { dir: 0.95, avst: 2.4, w: 2.4, kant: '#3d2c14' })])); d.ny('jemt', () => [flate(K.jemt, G.gull, { dir: 0.95, avst: 2.4, w: 2.4, kant: '#3d2c14' }), flate(K.baahus, G.gull, { dir: 0.95, avst: 2.4, w: 2.4, kant: '#3d2c14' })]); }, { q: u(E(6) + 0.2, E(6) + 4.2), over: 3, tegnet: 0.35 });
    // Skottland trer fram når den skotske kongen gjør krav på øyene
    const sk = u(N(20) - 0.4, N(20) + 1.2); if (sk > 0) DEL(g, (d) => d.ny('skottland', () => [flate(skott, Q.B.skotsk, { dir: 0.4, avst: 2.4, w: 2.4, kant: '#1f3a30' })]), { q: sk, tegnet: 0 });
    for (const [n, a, v, sB, rk] of L) { if (t < N(7)) continue; const vis = 0.55 * u(N(7) + 0.3, N(7) + 1.6), rakn = rk ? 1 - u(rk, rk + 2.6) : 1, q = u(a, a + v) * rakn; DEL(g, (d) => d.ny(`land|${n}|g`, () => landform(n, G.gull)), { q, tegnet: 0, over: 30 }); if (q < 1 && !(sB && t > sB)) omriss(g, n, vis); if (sB && t > sB) DEL(g, (d) => d.ny(`land|${n}|s`, () => landform(n, Q.B.skotsk)), { q: u(sB, sB + 0.9), tegnet: 0, over: 20 }); }
    // tråder
    const lost = { hebridene: byttet + 0.4, man: byttet + 1.2, orknoy: pant + 0.8, shetland: pant + 1.8, gronland: papir + 0.2, island: papir + 1.2, faeroy: papir + 2 }, dirr = Math.max(0, 1 - Math.abs(t - (N(11) + 4.2)) / 1.2), slit = 1 - 0.75 * myk(N(24), E(26), t);
    const MAAL = { orknoy: [236, 160], shetland: [252, 114], faeroy: [146, 70], hebridene: [186, 236], man: [234, 334], gronland: [-470, -8], island: [-40, 10] }, BUE = { orknoy: 0.1, shetland: -0.06, faeroy: -0.12, hebridene: 0.12, man: 0.1, gronland: 0.12, island: -0.12 };
    for (const [n, a, v] of L) { const q = myk(a - 0.1, a + v * 0.9, t); if (q <= 0) continue; const sl = u(lost[n], lost[n] + 1.7); if (sl >= 1 && t > lost[n] + 40) continue; traad(g, BG, MAAL[n], { q, t, bue: BUE[n], stram: dirr, slipp: sl, tykk: slit, w: 3.2 }); if (q >= 1 && sl <= 0) DEL(g, (d) => d.ny('knute', () => [flate(sirkel(0, 0, 3), G.rod, { avst: 1.4, w: 1.1, kant: '#5a1f16' })], T(...MAAL[n]))); }
    DEL(g, (d) => d.ny('bergen', () => [flate(sirkel(0, 0, 9), G.rod, { avst: 2, w: 2.4, kant: '#f0e2b8' }), flate(sirkel(0, 0, 3.4), '#f0e2b8', { avst: 1.6, kant: null })], T(...BG)), { q: u(E(6) + 3.4, E(6) + 4.2), tegnet: 0 });
    // navnene
    const bort = (a) => 1 - u(a, a + 0.8); navn(g, 'BERGEN', 405, 76, 12, u(E(6) + 3.8, E(6) + 4.8) * (t > N(26) - 0.4 ? bort(N(26) - 0.4) : 1), '#5a1f16', 15);
    const NV = [['ORKNØYENE', 292, 172, 9, N(8) + 0.2, 1], ['SHETLAND', 292, 104, 9, N(8) + 1.1, 1], ['FÆRØYENE', 146, 36, 10, N(8) + 2.4, 1], ['HEBRIDENE', 116, 226, 9, N(8) + 3.3, 1], ['MAN', 200, 326, 13, N(8) + 4.5, 1], ['GRØNLAND', -340, -200, 30, N(9) + 2, 0], ['ISLAND', -44, -8, 15, N(9) + 4, 0]];
    for (const [s, x, y, h, a, oy] of NV) navn(g, s, x, y, h, u(a, a + 0.8) * bort(oy ? N(16) - 1 : N(16) - 0.6), oy ? '#f0e2b8' : '#5a1f16', oy ? 14 : 14);
    navn(g, '1261', -335, -150, 24, u(N(9) + 0.3, N(9) + 1.4) * bort(N(16) - 0.6), '#5a1f16'); navn(g, '1262', -44, 14, 12, u(N(9) + 4.4, N(9) + 5.1) * bort(N(16) - 0.6), '#5a1f16', 14);
    havet(g, t, p, u, N, E); flaaten(g, t, p, u, N, E); rakner(g, t, p, u, N, E, byttet, pant);
}
const hold = (x, a, b) => (x > a && x < b);
/** Et skip langs en rute av punkter. Gir [x, y, vei]. */
function rute(P, v) { const L = [0]; for (let i = 1; i < P.length; i++) L.push(L[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1])); const s = klem(v) * L.at(-1); let i = 1; while (i < P.length - 1 && L[i] < s) i++; const e = (s - L[i - 1]) / (L[i] - L[i - 1] || 1); return [bland(P[i - 1][0], P[i][0], e), bland(P[i - 1][1], P[i][1], e), P[i][0] < P[i - 1][0] ? -1 : 1, i, e, s]; }
const glatt = (P) => { const ut = []; for (let i = 0; i < P.length - 1; i++) { const a = P[Math.max(0, i - 1)], b = P[i], c = P[i + 1], d = P[Math.min(P.length - 1, i + 2)]; for (let k = 0; k < 10; k++) { const u = k / 10; ut.push([0, 1].map((q) => 0.5 * (2 * b[q] + (c[q] - a[q]) * u + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * u * u + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * u ** 3))); } } ut.push(P.at(-1)); return ut; };
const VEI = { shetland: glatt([[340, 92], [305, 108], [272, 112]]), island: glatt([[250, 88], [200, 30], [110, 14], [30, 18]]), gronland: glatt([[340, 104], [250, 142], [100, 128], [-80, 116], [-260, 108], [-400, 66], [-455, 30]]) };
const skipPaa = (g, P, v, s, t, slag, o = {}) => { const [x, y, r] = rute(P, v); if (o.spor !== 0) { const n = rute(P, v)[3], F = [...P.slice(0, n), [x, y]]; if (F.length > 1 && v > 0.01) { g.save(); g.setLineDash([5, 5]); g.lineCap = 'butt'; g.globalAlpha = o.al ?? 0.9; for (const [c, w] of [['rgba(20,30,44,.5)', 3.4], ['#f0e2b8', 2]]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); F.forEach((q, i) => (i ? g.lineTo(...q) : g.moveTo(...q))); g.stroke(); } g.restore(); } } DEL(g, (d) => Q.miniskip(d, T(x, y - 4 + 1.5 * Math.sin(t * 2.6 + x * 0.02), s, 0.05 * Math.sin(t * 2.2 + x * 0.03), r), slag)); };
/** Replikk 16 og 17: hvor lang tid turene tar. Hver sol er sydd på langs ruta. */
function havet(g, t, p, u, N, E) {
    const a = N(16) - 0.3, b = E(17) + 2.6; if (!hold(t, a, b)) return; const ut = 1 - u(b - 0.9, b); g.save(); g.globalAlpha = ut;
    const soler = (P, n, v, s, skyv = -17, c = G.gull) => { for (let i = 0; i < n; i++) { const w = (i + 0.7) / n; if (v < w) continue; const [x, y] = rute(P, w); DEL(g, (d) => Q.sol(d, T(x, y + skyv, s * bland(0.4, 1, myk(0, 0.06, v - w)), 0), c)); } };
    const v1 = myk(N(16) + 1.6, N(16) + 4.6, t), v2 = myk(N(16) + 4.9, E(16) + 2.4, t), v3 = myk(E(16) + 2.6, N(17) + 3.7, t) * 0.999;
    if (t < N(17) + 0.4 || true) { if (v2 > 0) { soler(VEI.island, 14, v2, 0.16); } soler(VEI.shetland, 3, v1, 0.16, -14); if (v1 > 0) skipPaa(g, v2 > 0 ? VEI.island : VEI.shetland, v2 > 0 ? v2 : v1, 0.36, t, 'knarr'); }
    if (v3 > 0) { soler(VEI.gronland, 34, v3, 0.16, 20); skipPaa(g, VEI.gronland, v3, 0.4, t, 'knarr'); }
    // vinteren på Grønland: snø sydd rundt skipet
    const sn = u(N(17) + 3.9, E(17) + 0.4); if (sn > 0) { const r = tilf(8); DEL(g, (d) => { for (let i = 0; i < 46; i++) { const x = -545 + r() * 200, y = -40 + r() * 130, w = r(); if (sn < w) continue; Q.snofnugg(d, T(x, y + 5 * Math.sin(p * 0.9 + i), 0.55 + r() * 0.35, p * 0.3 + i)); } }); }
    g.restore();
}
/** Den skotske kongen, og flåten i 1263. */
function flaaten(g, t, p, u, N, E) {
    if (!hold(t, N(20) - 0.6, N(24))) return; const inn = u(N(20) + 0.5, N(20) + 1.6), sol = t > N(23) + 1.4, peker = 0.12 * Math.sin(p * 5);
    const ut = 1 - u(N(24) - 1.1, N(24) - 0.1); g.save(); g.globalAlpha = ut;
    DEL(g, (d) => mann(d, T(288, 292, 0.235, 0, -1), { lang: 1, kjortel: Q.B.skotsk, bord: G.gull, kappe: G.dyp, kappelengde: 170, hode: { haar: '#7a3b22', skjegg: 'helt', lue: 'krone', bryn: sol ? 'opp' : 'sint', munn: sol ? 'smil' : 'aapen', blikk: [0.8, -0.3] }, hN: [30, -30], hF: sol ? [120, -90] : [140, -170 + 20 * peker], sF: sol ? 'flat' : 'pek', vF: -1 }), { q: inn, over: 14, tegnet: 0 });
    if (t > N(21) - 0.3 && t < N(23) + 0.5) { // seksten skip, i en kile
        const r = tilf(5), a = N(21) + 0.2; for (let i = 0; i < 16; i++) { const f = i * 0.09, frem = myk(a + f, E(21) + 1.6 + f, t), tilb = myk(E(21) + 2.6 + f * 0.6, N(22) + 1.9 + f * 0.5, t), sx = (r() - 0.5) * 44, sy = (r() - 0.5) * 40, P = glatt([[348, 88 + sy * 0.3], [300, 134 + sy * 0.6], [246, 196 + sy * 0.5 - 20], [196, 184 + sy * 0.4], [134 + sx * 0.6, 226 + sy], [128 + sx, 250 + sy * 1.3]]), H = glatt([[128 + sx, 250 + sy * 1.3], [130 + sx * 0.6, 200 + sy * 0.6], [176 + sx * 0.4, 168 + sy * 0.5], [206 + sx * 1.3, 178 + sy * 0.9]]);
            if (frem <= 0) continue; const [x, y, v] = tilb > 0 ? rute(H, tilb) : rute(P, frem), storm = u(E(21) + 0.6, E(21) + 1.4) * (1 - tilb); DEL(g, (d) => Q.miniskip(d, T(x, y + 1.6 * Math.sin(t * 2.7 + i) - 3 * storm * Math.sin(t * 5 + i * 1.7), 0.27, (0.05 + 0.2 * storm) * Math.sin(t * 3.4 + i * 2), v), 'hird')); }
        const st = u(E(21) + 0.4, E(21) + 1.6) * (1 - u(N(22) + 1.6, N(22) + 2.6)); if (st > 0) for (let i = 0; i < 9; i++) { const x = 60 + ((i * 47 + t * 60) % 190), y = 170 + i * 14, P = []; for (let k = 0; k <= 20; k++) P.push([x + k * 2.4, y + 4 * Math.sin(k * 0.6 + i)]); g.globalAlpha = 0.8 * st * ut * Math.sin(Math.PI * klem((x - 60) / 190)); syForm(g, strek(P, '#cfd8d6', 2)[0]); } g.globalAlpha = ut; }
    for (const [s, x, y, h_] of [['HEBRIDENE', 106, 300, 10], ['MAN', 200, 326, 13]]) navn(g, s, x, y, h_, u(N(20) + 1.4, N(20) + 2.4) * (1 - u(N(24) - 1.4, N(24) - 0.6)), '#f0e2b8', 14);
    navn(g, '1263', 214, 120, 14, u(N(21) + 0.2, N(21) + 1.4) * (1 - u(N(22), N(22) + 0.8)));
    if (t > N(23) - 0.8) { // Magnus velger fred: øyene den ene veien, sølv den andre
        DEL(g, (d) => mann(d, T(396, 216, 0.235, 0, -1), { lang: 1, kjortel: G.rod, bord: G.gull, kappe: G.blaa, kappelengde: 170, hode: { haar: '#cdb27a', stil: 'langt', lue: 'krone', skjegg: 'stubb', munn: 'flat', blikk: [0.7, 0.2] }, hN: [20, -40], hF: [118, -96], sF: 'flat' }), { q: u(N(23) - 0.7, N(23) + 0.4), over: 14, tegnet: 0 });
        for (let i = 0; i < 12; i++) { const v = u(N(23) + 3.3 + i * 0.16, N(23) + 4.6 + i * 0.16); if (v <= 0) continue; const e = v * v * (3 - 2 * v), x = bland(268, 344 + (i % 4) * 9, e), y = bland(262, 212 - Math.floor(i / 4) * 5, e) - 46 * Math.sin(Math.PI * e); DEL(g, (d) => Q.mynt(d, T(x, y, 0.36, v * 5))); }
        navn(g, '1266', 330, 118, 14, u(N(23) + 0.4, N(23) + 1.5)); }
    g.restore();
}
/** Kjøpmennene, kronen som flytter, og øyene som pantes bort. */
function rakner(g, t, p, u, N, E, byttet, pant) {
    if (t < N(24) - 0.5) return;
    if (t < N(26) + 0.6) { const ut = 1 - u(N(26) - 0.4, N(26) + 0.6), stopp = N(25) + 3.0; g.save(); g.globalAlpha = ut; const plass = [[330, 100], [312, 82], [322, 122], [292, 100], [300, 130], [274, 114]];
        plass.forEach(([x, y], i) => { const a = N(24) + 1.2 + i * 0.75, P = glatt([[470, 262], [444, 236], [430, 172], [380, 166], [330, 146], [x, y]]), inn = myk(a, a + 3.4, t), bort = myk(stopp + i * 0.22, stopp + 3.4 + i * 0.22, t); if (inn <= 0 || bort >= 1) return; const [X, Y, v] = rute(P, inn * (1 - bort)); DEL(g, (d) => Q.miniskip(d, T(X, Y + 1.2 * Math.sin(t * 2.4 + i * 2), 0.34, 0.04 * Math.sin(t * 2 + i), bort > 0 ? -v : v), 'kogge')); });
        const rop = t > N(25) + 0.2 && t < stopp + 0.4, tapt = t > stopp + 0.8; DEL(g, (d) => mann(d, T(456, 146, 0.2, 0, -1), { lang: 1, kjortel: G.rod, bord: G.gull, kappe: G.blaa, kappelengde: 170, hode: { haar: '#7a5a34', stil: 'langt', lue: 'krone', skjegg: 'helt', bryn: tapt ? 'trist' : rop ? 'sint' : 'rolig', munn: tapt ? 'sur' : rop ? 'aapen' : 'flat', blikk: [0.8, 0.2] }, hN: tapt ? [-110, -120] : [20, -40], vN: tapt ? -1 : 1, sN: tapt ? 'flat' : 'neve', hF: rop ? [140, -180 + 10 * Math.sin(p * 9)] : tapt ? [120, -120] : [70, -20], sF: rop || tapt ? 'flat' : 'neve' }), { q: u(N(24) + 0.6, N(24) + 1.8), over: 14, tegnet: 0 }); g.restore(); }
    // seks skip blir til ett
    if (hold(t, N(26) - 0.3, N(27))) { const ut = 1 - u(N(27) - 0.8, N(27)); g.save(); for (let i = 0; i < 6; i++) { const v = klem(0.1 + ((t - N(26) + 0.3) * 0.12) + (5 - i) * 0.12, 0, 1), borte = i === 0 ? 0 : u(N(26) + 0.5 + (6 - i) * 0.33, N(26) + 1.1 + (6 - i) * 0.33); if (borte >= 1) { continue; } g.globalAlpha = ut * (1 - borte); const [x, y] = rute(glatt([[340, 84], [240, 24], [140, 0], [30, 20]]), v); DEL(g, (d) => Q.miniskip(d, T(x, y - 4 + 1.4 * Math.sin(t * 2.5 + i), 0.36, 0.05 * Math.sin(t * 2.1 + i), -1), 'knarr')); } g.restore(); }
    // kronen flytter til København
    if (t > N(26) + 1.6) { const e = myk(N(26) + 2.5, E(26) + 0.4, t), K0 = [362, 62], K1 = [541, 168], ut = 1 - u(N(28), N(28) + 1); if (ut > 0) { g.save(); g.globalAlpha = ut * u(N(26) + 1.6, N(26) + 2.2); DEL(g, (d) => krone(d, T(bland(K0[0], K1[0], e), bland(K0[1], K1[1], e) + 1.8 * Math.sin(p * 1.5) - 60 * Math.sin(Math.PI * e), 0.62, 0.35 * Math.sin(Math.PI * e)))); g.restore(); g.save(); g.globalAlpha = ut; DEL(g, (d) => d.ny('kbh', () => [flate(sirkel(0, 0, 7), G.rod, { avst: 2, w: 2.2, kant: '#f0e2b8' })], T(...S.kobenhavn)), { q: u(N(26) + 2.6, N(26) + 3.4), tegnet: 0 }); navn(g, 'KØBENHAVN', 541, 200, 15, u(N(26) + 3.2, E(26) + 0.3)); g.restore(); } }
    if (hold(t, N(27) - 0.2, N(28) + 1)) { const ut = 1 - u(N(28) - 0.6, N(28) + 0.4); g.save(); g.globalAlpha = ut; navn(g, '1468 OG 1469', 330, 222, 11, u(N(27) + 0.4, N(27) + 2.6)); navn(g, 'ORKNØYENE', 280, 170, 9, u(N(27) + 2.8, N(27) + 3.6), '#f0e2b8', 14); navn(g, 'SHETLAND', 290, 100, 9, u(N(27) + 3.6, N(27) + 4.4), '#f0e2b8', 14);
        const kiste = u(N(27) + 6.2, N(27) + 7); if (kiste > 0) for (let i = 0; i < 10; i++) { const v = myk(N(27) + 5.6 + i * 0.14, N(27) + 6.8 + i * 0.14, t); if (v <= 0) continue; DEL(g, (d) => Q.mynt(d, T(bland(300, 458 + (i % 5) * 9, v), bland(256, 160 - Math.floor(i / 5) * 6, v) - 30 * Math.sin(Math.PI * v), 0.34, v * 4))); } g.restore(); }
}
