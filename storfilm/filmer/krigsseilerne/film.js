// Krigsseilerne: ett langt hav fra en vinternatt i krigen til i dag. Ti steder på rekke, ingen klipp. Vannflata foran er den samme hele veien.
import * as V from './verktoy.js'; import { fonter } from '/motor/miniatyr.js'; import * as X from './ting.js'; import * as A from './scener1.js'; import * as B from './scener2.js'; import * as D from './scener3.js';
const { a, C, S, E, O, lag, ved, synlig, myk, bland, STED, klem, rund, sin } = V; let KAM, AAS;
const ST = [['natt', A.natt, 0], ['kart', A.kart, 3], ['havn', A.havn, 7], ['dekk', A.dekk, 9], ['konvoi', B.konvoi, 11], ['kai', B.kai, 15], ['rom', B.rom, 17], ['penger', D.penger, 18], ['vegg', D.vegg, 20], ['slutt', D.slutt, 22]];
const VANN = [690, 960, 890, 1010, 610, 985, 1000, 1000, 1010, 985];
export async function start() { await fonter(); await V.last(); const P = []; ST.forEach(([s, , f], i) => { const x = STED[s], n = ST[i + 1]; P.push([i ? S(f) + .75 : 0, x, 540, 1], [n ? S(n[2]) - 2.1 : V.SL, x, 540, 1]); }); KAM = V.kam(P); }
/** Fargene sted for sted: [himmel, stråle, måne eller sol, åser langt bak, hav bak, hav foran, hav dypt, skum] */
const FARGE = [['#16263f', '#1a2d4a', '#e9dcb8', '#0f1c30', '#1b3a55', '#1c4560', '#0f2a40', '#8fb5b9'], ['#2f5d74', '#366880', '#ecd9ac', '#214a5f', '#23586e', '#1f5266', '#143b4d', '#a5cac6'], ['#c79a62', '#d2a870', '#f1e0b4', '#7d6a5c', '#4d7a80', '#2f6472', '#1b4555', '#cfe0d2'], ['#6f98a3', '#7ba4ae', '#f1e6c6', '#4f7785', '#3d7082', '#24566a', '#163e50', '#b9d6d0'], ['#22344c', '#273b56', '#d8cba6', '#17263a', '#1d3e57', '#1b435b', '#0d263a', '#86aab0'], ['#dda165', '#e6b078', '#f7e6bb', '#9a6f5b', '#7f8a83', '#3f6b76', '#24505e', '#dfe6d3'], ['#17233a', '#1b2943', '#d5c9a6', '#101a2c', '#1a3148', '#1c3f57', '#10293d', '#7fa3ab'], ['#8a8468', '#948e72', '#ddcfa4', '#646352', '#56706f', '#355c66', '#1f424d', '#b6c6ba'], ['#7c6a58', '#857361', '#d8c6a0', '#5c4d42', '#4a6468', '#2f5560', '#1c3d48', '#a9bcb2'], ['#d9a663', '#e2b475', '#f7e8bf', '#8a7a6c', '#5f8b90', '#2f6b7a', '#1b4b5b', '#d8e6d6']].map((r) => r.map((h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16))));
const mellom = (x, fn) => { const p = klem((x - 960) / 2100, 0, 9), u = Math.floor(p), v = Math.min(9, u + 1), f = myk(0, 1, p - u); return fn(u, v, f); };
export const nivaa = (x) => { const p = klem((x - 960) / 2100, 0, 9), u = Math.floor(p); return bland(VANN[u], VANN[Math.min(9, u + 1)], myk(.45, .55, p - u)); };
export function tegn(t) {
    const K = KAM(t), x = K[0]; V.settKam(K); const lysne = myk(O(14, 'radar') - .6, O(14, 'når') + 1, t) * .75, sol = t > S(22) ? myk(S(23) - .4, S(23) + 2, t) : 0;
    const f = (i) => mellom(x, (u, v, k) => { let c = FARGE[u][i].map((z, q) => bland(z, FARGE[v][i][q], k)); if (x > STED.dekk + 900 && x < STED.kai - 400 && lysne > 0) c = c.map((z, q) => bland(z, FARGE[3][i][q], lysne * .8)); if (x > STED.vegg + 300) c = c.map((z, q) => bland(bland(z, FARGE[3][i][q], .55), z, sol)); return `rgb(${c.map(Math.round)})`; });
    a.ny(f(0)); const sx = 1420 - (x - 960) * .015, sy = mellom(x, (u, v, k) => bland([230, 260, 420, 260, 210, 500, 210, 300, 300, 430][u], [230, 260, 420, 260, 210, 500, 210, 300, 300, 430][v], k)); V.straaler(a, sx, sy, 20, f(1), f(0), t * .012);
    for (const [r, k] of [[190, .22], [140, .4], [98, 1]]) { a.g.globalAlpha = k; a.f(rund(sx, sy, r), f(2)); a.g.globalAlpha = 1; }
    a.spray('M0,0 H1920 V420 H0Z', [0, 0, 0, 420, .5], 0);
    lag(.12, () => { for (let i = 0; i < 12; i++) X.sky(-300 + i * 520 + ((t * 11) % 520), 130 + (i * 97) % 210, .8 + (i % 3) * .28, f(1)); });
    const nx = (d) => { const c = 960 + (x - 960) * d; return [c - 1000, c + 1000]; };
    lag(.5, () => { const [p, q] = nx(.5), nv = nivaa(x), L = () => Math.min(nv - 60, 690); a.f(X.bolge(p, q, () => L() + 6, 7, 170, t * .25), f(4), { sk: [0, 1000, 0, 640, .55] }); X.skum(p, q, () => L() + 60, 6, 230, -t * .3, f(3), 3); });
    lag(1, () => { const now = ST.filter(([s, , fo], i) => synlig(s, 700) && t > S(fo) - 3.4 && (i === 9 || t < S(ST[i + 1][2]) + 1.2)); for (const [s, fn] of now) ved(s, 1, () => fn(t, 0));
        const [p, q] = nx(1), L = nivaa, h = (u) => (y) => L(y) + u; a.f(X.bolge(p, q, h(10), 13, 190, t * .55), f(5), { sk: [0, nivaa(x) + 260, 0, nivaa(x) + 10, .6] }); X.skum(p, q, h(10), 13, 190, t * .55, f(7), 5);
        const dyp = 1080 - nivaa(x); if (dyp > 60) { a.f(X.bolge(p, q, h(92), 15, 260, -t * .4), f(6), { sk: [0, 1120, 0, nivaa(x) + 90, .7] }); X.skum(p, q, h(92), 15, 260, -t * .4, f(5), 4); }
        for (const [s, fn] of now) ved(s, 1, () => fn(t, 1)); });
    return a.ferdig(t);
}
