// Tider, små bevegelser og tingene som går igjen: de gylne sporene, hjertet, lyset og lovene. Alt er rene funksjoner av tida.
import { klem, bland, tilf, TAU, W, H as HH } from '/stiler/kunst.js'; import { B, GULL, ORANSJE, ell, boks, kurve } from '/stiler/delft.js';
export { klem, bland, tilf, TAU, W, HH, B, GULL, ORANSJE, ell, boks, kurve }; export const { sin, cos, abs, max, min, floor, PI } = Math, BRUN = '#5c2408', KREM = '#fffdf2', G0 = { kant: BRUN };
const hent = async (f) => (await fetch(new URL('data/' + f, import.meta.url))).json(), TL = await hent('tidslinje.json'), ORD = await hent('ord.json'); export const KART = await hent('kart.json');
export const A = TL.replikker.map((r) => r.start), E = TL.replikker.map((r) => r.slutt), SL = TL.slutt;
/** Når ordet blir sagt: replikk, begynnelsen på ordet, hvilken forekomst */
export const O = (nr, w, k = 0) => { const x = ORD[nr].filter((q) => q[0].startsWith(w))[k]; if (!x) throw Error(`fant ikke «${w}» i replikk ${nr}`); return A[nr] + x[1]; };
export const p = (t, a, d = 0.6) => { const u = klem((t - a) / d); return u * u * (3 - 2 * u); }, hopp = (t, a, d = 0.55) => { const u = klem((t - a) / d); return u <= 0 ? 0 : 1 + 2.4 * (u - 1) ** 3 + 1.4 * (u - 1) ** 2; }, mel = (t, a, b, d = 0.4) => p(t, a, d) * (1 - p(t, b - d, d));
/** Faller ned fra y0 til 0 og spretter litt */
export const fall = (t, a, d = 0.45, y0 = -900) => { const u = (t - a) / d; return u <= 0 ? y0 : u < 1 ? y0 * (1 - u * u) : -abs(sin((u - 1) * 5)) * 34 * Math.exp(-(u - 1) * 3); };
export const h = (x, y, t, ha) => ({ h: [x, y], ...(t ? { t } : {}), ...(ha != null ? { ha } : {}) }), prat = (t, f = 0) => klem(sin(t * 11 + f) * 0.7 + 0.2);
export const bak = (D, f) => D.v(boks(-210, 0, 2400, 1080), f), lin = new Map();
export const sti = (q) => { let s = lin.get(q); if (!s) { s = new Path2D('M' + q.map((a) => a.join(',')).join('L') + 'Z'); lin.set(q, s); } return s; };
/** Lyst skinn uten hard kant */
export const glo = (D, x, y, r, a = 0.6, f = '255,205,90') => { if (a <= 0) return; const g = D.g, G = g.createRadialGradient(x, y, 0, x, y, r); G.addColorStop(0, `rgba(${f},${a})`); G.addColorStop(1, `rgba(${f},0)`); g.fillStyle = G; g.fillRect(x - r, y - r, 2 * r, 2 * r); };
export const boble = (D, x, y, b, hh, s, fn, spiss = [-0.3, 1]) => { if (s < 0.02) return; D.i(x, y, s, () => { const k = spiss[0] * b; D.f(boks(-b / 2, -hh / 2, b, hh, 40), '#fffdf8', { w: 5 }); D.v(`M${k - 26},${hh / 2 - 6} L${k + spiss[1] * 30},${hh / 2 + 54} L${k + 30},${hh / 2 - 6}Z`, '#fffdf8'); D.s(`M${k - 26},${hh / 2} L${k + spiss[1] * 30},${hh / 2 + 54} L${k + 30},${hh / 2}`, 5); fn(); }); };
export const spm = (D, x, y, px, s, f = B[5]) => { if (s > 0.02) D.i(x, y, s, () => D.tekst('?', 0, 0, px, { font: 'Cor', f, w: px * 0.05, kant: f })); };
/** Tittel: årstall eller sted, malt rett på veggen */
export const tittel = (D, s, x, y, px, a, { f = B[5], w = 3 } = {}) => { if (a > 0) D.al(a, () => D.tekst(s, x, y + (1 - a) * 24, px, { font: 'Cor', f, w, kant: f })); };
export const HJ = 'M0,34 C-46,2 -44,-34 -20,-36 C-8,-37 0,-26 0,-18 C0,-26 8,-37 20,-36 C44,-34 46,2 0,34Z';
/** Den personlige troen: et gyllent hjerte */
export const hjerte = (D, x, y, s, t = 0) => { if (s <= 0.02) return; const q = s * (1 + 0.07 * sin(t * 5 + x)); glo(D, x, y, 90 * q, 0.55); D.i(x, y, q, () => { D.f(HJ, GULL, { w: 4, kant: BRUN, sk: [-7, -6, 0.3, '180,80,10'] }); D.s('M-26,-16 C-26,-26 -20,-28 -16,-28', 3.4, '#fff3cf'); }); };
/** Ett skoavtrykk, spissen peker mot +x */
const SKO = 'M-22,-9 C-34,-9 -34,9 -22,9 C-14,9 -14,7 -8,7 L-8,-7 C-14,-7 -14,-9 -22,-9Z M-3,-9 C10,-15 30,-14 32,0 C30,14 10,15 -3,9Z';
/** De gylne sporene langs punktene P. u 0..1: hvor langt de er kommet */
export const spor = (D, P, u, { s = 1, steg = 62, flat = 0.6 } = {}) => { if (u <= 0) return; let L = 0; const S = []; for (let i = 0; i < P.length - 1; i++) { const l = Math.hypot(P[i + 1][0] - P[i][0], P[i + 1][1] - P[i][1]); S.push([L, l]); L += l; } for (let d = 0, n = 0; d <= L * u; d += steg * s, n++) { let i = 0; while (i < S.length - 1 && d > S[i][0] + S[i][1]) i++; const f = (d - S[i][0]) / S[i][1], dx = P[i + 1][0] - P[i][0], dy = P[i + 1][1] - P[i][1], a = Math.atan2(dy, dx), k = (n % 2 ? 1 : -1) * 15 * s, q = klem((L * u - d) / (steg * s * 1.5) + 0.25); D.i(P[i][0] + dx * f - sin(a) * k, P[i][1] + dy * f + cos(a) * k * flat, s * (0.7 + 0.3 * q), () => D.i(0, 0, 1, () => D.f(SKO, GULL, { w: 2.6, kant: BRUN }), { r: a }), { sy: flat }); } };
/** Talglys i stake. (0,0) er foten. paa: 0..1 */
export const lys = (D, x, y, s, t, paa = 1) => D.i(x, y, s, () => { if (paa > 0) glo(D, 0, -120, 520, 0.42 * paa); D.f('M-34,0 C-30,-14 30,-14 34,0Z', B[3], { w: 4 }); D.f(boks(-7, -40, 14, 32), B[3], { w: 3 }); D.f('M-20,-44 L20,-44 L16,-34 L-16,-34Z', B[2], { w: 3 }); D.f(boks(-10, -104, 20, 62, 4), KREM, { w: 3.6, sk: [-5, 0, 0.2] }); D.s('M0,-104 L0,-112', 3); if (paa > 0.05) { const v = sin(t * 9) * 2 + sin(t * 5.3) * 2; D.f(`M0,-106 C-17,-116 ${-10 + v},-140 ${v},${-160 - v} C${12 + v},-138 16,-116 0,-106Z`, ORANSJE, { w: 2.6, kant: BRUN }); D.v(`M0,-109 C-8,-116 ${-4 + v},-128 ${v * 0.6},-140 C7,-126 8,-114 0,-109Z`, '#fff0b0'); } else { D.s(`M0,-116 C${-12 + sin(t * 2) * 6},-140 ${12 + sin(t * 2.3) * 6},-160 ${sin(t * 1.7) * 10},-190`, 3, B[2]); } });
/** Orange strek over noe som ikke er lov. u 0..1 */
export const stryk = (D, x, y, r, u) => { if (u > 0) { const g = (a, b) => D.s(`M${x - r},${y - r} L${bland(x - r, x + r, u)},${bland(y - r, y + r, u)}`, a, b); g(26, BRUN); g(17, ORANSJE); } };
