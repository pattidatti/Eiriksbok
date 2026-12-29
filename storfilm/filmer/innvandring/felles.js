// Felles for scenene: tider, kamera, døra, flyt i gange og små ting. t er sekunder fra filmens start.
import * as V from '/filmer/watergate/verktoy.js'; export * from '/filmer/watergate/verktoy.js';
import { g, C, W, H, f, v, s, i, boks, ell, poly, kurve, pens, ras, klipp, tekst, kasse, boble, bilde, inn, pop, myk, klem, bland, sin, cos, abs, TAU } from '/filmer/watergate/verktoy.js';
import { folk, gaa, gaaArm, STAA, koffert, hjelm } from './folk.js'; import { kamera, hast } from '/motor/kamera.js';
export let A, E, O, SL, KART; export function sett(tl, ord, slutt, kart) { SL = slutt; KART = kart; A = tl.map((r) => r.start); E = tl.map((r) => r.slutt); O = (r, w, n = 0) => { const x = ord[r].filter(([q]) => q.startsWith(w))[n]; if (!x) throw new Error(`Fant ikke «${w}» i replikk ${r}: ${ord[r].map((q) => q[0])}`); return A[r] + x[1]; }; }
export const kam = (P) => { for (const h of hast(P)) console.warn('Kamera haster', JSON.stringify(h)); return kamera(P); };
export const cam = ([x, y, z], fn) => i(W / 2, H / 2, z, () => i(-x, -y, 1, fn));
export const blunk = (t, q = 0) => ((t + q * 1.37) % 3.9 < .13 ? 1 : 0), pynt = (u) => (u >= 1 ? 1 : 1 - (1 - klem(u)) ** 3), til = (n) => { const x = Math.sin(n * 127.1) * 43758.5453; return x - Math.floor(x); };
export const NY = { himmel: '#8fc6c4', himmelL: '#bfe0d6', snoe: '#eef0e4', snoeS: '#a9c4c4', tegl: '#a3441f', teglM: '#5f2312', skum: '#4a3f5c', skumM: '#2a2338', gress: '#7fa05a', gressM: '#3f6a45', hav: '#2a7f8c', havM: '#0f3b46', rosa: '#e79a78' };
/** Står på bakken: (x,y) er føttene */
export const staa = (k, x, y, z, o = {}) => folk(k, x, y - 1330 * z, z, { ...o, paaHode: k.hjelm ? hjelm(k.hjelm) : o.paaHode });
/** Holder kofferten i hånda. fase er gangen */
export const bag = (q = null, farge, z = .9) => ({ h: q == null ? [205, 600] : [120 - 90 * sin(q), 590], t: 'grip', b: -1, r: 1.5, tr: 0, ting: () => koffert(z, farge) });
/** Går fra x0 til x1 mellom t0 og t1, og står stille før og etter. o.bag: farge på kofferten */
export function gaar(k, x0, x1, t0, t1, y, z, t, o = {}) {
    const u = klem((t - t0) / (t1 - t0)), x = bland(x0, x1, u), gr = u > 0 && u < 1, q = abs(x - x0) / (139 * z) + (o.fase ?? 0), d = x1 >= x0 ? 1 : -1;
    const A_ = gr ? gaaArm(q) : [{ h: [-196, 606], b: 1 }, { h: [196, 622], b: -1 }]; if (o.bag) A_[1] = bag(gr ? q : null, o.bag, o.bz); if (!gr && o.arm) [0, 1].forEach((j) => { if (o.arm[j] !== undefined) A_[j] = o.arm[j]; });
    if (o.skygge !== 0) v(ell(x, y + 4, 300 * z, 26 * z), C.blekk, .3); staa(k, x, y - (gr ? 16 * z * abs(sin(q)) : 0), z, { sx: o.snu ?? d, bein: gr ? gaa(q) : STAA, arm: A_, nikk: gr ? .03 * sin(q * 2) : (o.nikk ?? 0), mine: { lukk: blunk(t, x0 * .01), ...(o.mine ?? {}) }, foran: o.foran }); return x;
}
/** Døra inn til Norge. (x,y) er midt på terskelen, 340 x 640 ved z=1. aapen 0..1. o.lys: farge bak døra */
export function dor(x, y, z, aapen, o = {}) { i(x, y, z, () => {
    f(boks(-226, -716, 452, 726), o.karm ?? C.papir, { w: 11, r: [C.graaL, 100, 0, -300, 300] }); f(boks(-176, -668, 352, 672), o.lys ?? C.gull, { w: 9 }); if (aapen > .02) { klipp(boks(-176, -668, 352, 672), () => { ras(boks(-176, -668, 352, 672), o.lysM ?? C.sol, 0, -260, 0, 260, { s: 12 }); o.bak?.(); }); }
    const c = cos(aapen * 1.75), b = 352 * c, sk = aapen * 74; const P_ = (u, w) => [+(-176 + b * u).toFixed(1), +(bland(-668, 4, w) + (w - .5) * 2 * sk * u * (c < 0 ? .9 : 1)).toFixed(1)]; const fl = (a, d, e, h, fg, ob) => f(poly([P_(a, d), P_(e, d), P_(e, h), P_(a, h)]), fg, ob);
    const D = o.farge ?? C.rod, D2 = D === C.turkis ? C.turkisL : '#d9502f', D3 = D === C.turkis ? C.natt : C.rodM; fl(0, 0, 1, 1, D, { w: 10, r: [D3, 100, -300, -260, 200] }); fl(.14, .07, .86, .42, D2, { w: 7 }); fl(.14, .52, .86, .92, D2, { w: 7 }); const [hx, hy] = P_(.9, .47); f(ell(hx, hy, 20 * Math.max(.35, abs(c)), 20), C.gull, { w: 7 }); o.paa?.(P_, c); s(boks(-176, -668, 352, 672), 9);
    if (o.skilt) { f(boks(-190, -836, 380, 104, 10), o.skiltf ?? C.blekk, { w: 9, k: C.papir }); tekst(o.skilt, 0, -780, o.spx ?? 74, o.skiltt ?? C.papir, { sperr: 3 }); }
}, { r: o.r ?? 0 }); }
/** Rødt stoppskilt */
export function stopp(x, y, z, r = 0) { i(x, y, z, () => { const Q = [...Array(8)].map((_, k) => [+(150 * cos(k * TAU / 8 + TAU / 16)).toFixed(1), +(150 * sin(k * TAU / 8 + TAU / 16)).toFixed(1)]); s(poly(Q), 34); f(poly(Q), C.papir, { w: 4 }); i(0, 0, .87, () => f(poly(Q), C.rod, { w: 0, r: [C.rodM, 20, 0, -190, 160] })); tekst('STOPP', 0, 8, 104, C.papir, { sperr: 2 }); }, { r }); }
/** Hvit lapp med tekst, festet med en stift */
export function lapp(x, y, z, L, r = 0, o = {}) { i(x, y, z, () => { const h = 100 + L.length * 96; v(boks(-138, -28, 300, h), C.blekk, .4); f(boks(-150, -40, 300, h), o.bg ?? C.papir, { w: 8 }); L.forEach((q, k) => tekst(q, 0, 66 + k * 96, o.px ?? 84, o.f ?? C.blekk)); f(ell(0, -30, 13), C.rod, { w: 5 }); }, { r }); }
/** Tall som teller opp. Skrives med mellomrom for hvert tusen */
export const tall = (n) => String(Math.round(n)).replace(/\B(?=(\d{3})+$)/g, ' ');
export function teller(x, y, px, n, u, o = {}) { if (u <= 0) return; i(x, y, u, () => { const b = o.b ?? px * 4.6, h = px * 1.6; v(boks(-b / 2 + 12, -h / 2 + 14, b, h, 14), C.blekk); f(boks(-b / 2, -h / 2, b, h, 14), o.bg ?? C.papir, { w: 9 }); tekst(tall(n), 0, px * .08, px, o.f ?? C.blekk, { sperr: 3 }); }, { r: o.r ?? 0 }); }
export function snoe(t, n = 90, a = 1, y1 = H) { for (let k = 0; k < n; k++) { const q = .5 + til(k) * .9, y = (til(k + 50) * 1300 + t * 130 * q) % (y1 + 60) - 30, x = (til(k + 99) * W * 1.1 + 50 * sin(t * .8 + k)) % (W + 40); v(ell(x, y, 4.5 * q + 1.5), '#fff', a); } }
export function royk(x, y, t, z = 1, farge = C.graaL, a = 1) { for (let k = 0; k < 6; k++) { const u = (t * .16 + k / 6) % 1, r = (26 + 90 * u) * z; f(ell(x + (30 + 230 * u) * z * u + 14 * sin(t + k * 2), y - 330 * u * z, r, r * .82), farge, { w: 6, k: 'rgba(20,17,15,' + (.7 * (1 - u)).toFixed(2) + ')' }); } }
export function fly(x, y, z, r = 0) { i(x, y, z, () => { f('M-20,-10 L-90,-120 L-50,-120 L60,-12Z', C.graaL, { w: 7 }); f('M-190,-10 C-170,-40 90,-46 170,-24 C210,-10 200,20 160,26 C60,40 -120,34 -180,16Z', C.papir, { w: 9, r: [C.graaL, 0, 0, 0, 50] }); f('M-186,-6 L-226,-84 L-184,-84 L-136,-16Z', C.rod, { w: 7 }); f('M20,14 L-70,116 L-26,116 L90,18Z', C.graaL, { w: 7 }); for (let k = 0; k < 6; k++) v(ell(-90 + k * 36, -8, 8), C.natt); }, { r }); }
/** Hus sett forfra. (0,0) midt nede */
export function hus(x, y, z, farge = C.rod, o = {}) { i(x, y, z, () => { f(boks(-120, -170, 240, 170), farge, { w: 8, r: [C.blekk, 60, 0, -220, 60] }); f('M-150,-160 L0,-270 L150,-160 L130,-140 L0,-236 L-130,-140Z', o.tak ?? C.blekk, { w: 7 }); f(boks(-26, -96, 52, 96), o.dorf ?? C.papir, { w: 6 }); for (const a of [-86, 50]) f(boks(a, -120, 38, 44), o.lys ? C.gull : C.natt, { w: 5 }); }); }
export function tanke(x, y, a, b, sx, sy, u = 1) { if (u <= 0) return; i(x, y, u, () => { const Q = []; for (let k = 0; k < 11; k++) Q.push([a * cos(k * TAU / 11), b * sin(k * TAU / 11)]); for (const [w, fg] of [[10, C.blekk], [0, C.papir]]) { for (const [cx, cy] of Q) v(ell(cx, cy, a * .33 + w, b * .4 + w), fg); v(ell(0, 0, a, b), fg); } }); prikker(x, y, a, b, sx, sy, u); }
export function prikker(x, y, a, b, sx, sy, u) { const w = Math.atan2((sy - y) / b, (sx - x) / a), x0 = x + a * 1.22 * cos(w), y0 = y + b * 1.26 * sin(w); for (const [q, r] of [[.14, 26], [.5, 18], [.85, 12]]) f(ell(bland(x0, sx, q), bland(y0, sy, q), r * u), C.papir, { w: 7 }); }
/** Kartet fra data/kart.json */
export function kart(farger = {}) { v(KART.land, C.sand); s(KART.land, 3.4); for (const k of ['norge', 'jug', 'tyrkia', 'pakistan']) if (farger[k]) f(KART[k], farger[k], { w: 4 }); }
export const bue = (a, b, u, h = .22) => { const Q = [], n = 24, L = Math.hypot(b[0] - a[0], b[1] - a[1]); for (let k = 0; k <= n * u + .001; k++) { const q = k / n; Q.push([+bland(a[0], b[0], q).toFixed(1), +(bland(a[1], b[1], q) - sin(q * Math.PI) * L * h).toFixed(1)]); } return Q; };
export const reise = (a, b, u, w = 14, farge = C.rod, h) => { const Q = bue(a, b, u, h); if (Q.length < 2) return; s(kurve(Q), w + 9); s(kurve(Q), w, farge, { d: [w * 1.6, w * 1.7] }); f(ell(...Q.at(-1), w * 1.3), farge, { w: 6 }); };
export const flagg = (x, y, z, t, q = 0) => i(x, y, z, () => { s('M0,0 V-190', 11, '#5f2f12'); const d = 10 * sin(t * 9 + q); klipp(`M0,-190 C40,${-190 + d} 80,${-190 - d} 130,-186 V-92 C80,${-96 - d} 40,${-96 + d} 0,-96Z`, () => { v(boks(0, -210, 140, 130), '#c8202f'); v('M0,-156 H140 V-128 H0Z M36,-210 V-70 H64 V-210Z', '#fff'); v('M0,-148 H140 V-136 H0Z M44,-210 V-70 H56 V-210Z', '#1b2a5a'); }); s(`M0,-190 C40,${-190 + d} 80,${-190 - d} 130,-186 V-92 C80,${-96 - d} 40,${-96 + d} 0,-96Z`, 6); });
