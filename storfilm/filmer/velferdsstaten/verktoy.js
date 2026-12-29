// Verktøy til Velferdsstaten: én lang plakatvegg fra låven i 1935 til i dag. Bygger på plakat.js og figurene fra rock-plakat.
import { klem, myk, bland, tilf, TAU } from '/stiler/kunst.js'; import { Ark, straaler, sti } from '/stiler/plakat.js'; import { kamera, hast } from '/motor/kamera.js'; import { rund, boks } from '/filmer/rock-plakat/ting.js';
export { klem, myk, bland, tilf, TAU, straaler, rund, boks, sti };
export const W = 1920, H = 1080, sin = Math.sin, cos = Math.cos, PI = Math.PI, n = (x) => +x.toFixed(1);
export const C = { natt: '#17182f', bla: '#24436b', bla2: '#1b2f52', dyp: '#0f3b50', tau: '#1f7a80', tau2: '#14505c', mint: '#7fb7a8', himmel: '#f2c063', sol: '#fbe3a4', krem: '#fbeccb', krem2: '#d9b98c', gull: '#f2b441', gull2: '#b87a24', oran: '#e8792f', oran2: '#b0501f', rod: '#d5412c', rod2: '#93281f', tre: '#a9602a', tre2: '#7b3b25', tre3: '#54271a', gra: '#8d97a5', gra2: '#5b6578', gronn: '#5d9a5b', gronn2: '#3c6f48', sno: '#e9eef0' };
export const a = new Ark(); export let TL, ORD, KART, SL = 1; const hent = async (f) => (await fetch('/filmer/velferdsstaten/data/' + f)).json();
export async function last() { [TL, ORD, KART] = await Promise.all(['tidslinje.json', 'ord.json', 'kart.json'].map(hent)); SL = TL.slutt; }
export const S = (i) => TL.replikker[i].start, E = (i) => TL.replikker[i].slutt;
/** Når ordet blir sagt: O(replikk, 'ord', hvilken gang) */
export const O = (i, w, k = 0) => { let q = 0; for (const [o, s] of ORD[i]) if (o === w && q++ === k) return S(i) + s; throw new Error(`Fant ikke «${w}» i replikk ${i}`); };
export const inn = (t, b, d = .5) => { const u = klem((t - b) / d) - 1; return t < b ? 0 : 1 + 2.4 * u * u * u + 1.4 * u * u; };
export const ut = (t, b, d = .45) => { const u = klem((t - b) / d); return u * u; };
export const mel = (t, b, c, d = .4) => myk(b, b + d, t) * (1 - myk(c, c + d, t));
export const paa = (t, b, c, d = .5) => (t < b || t > c + .45 ? 0 : inn(t, b, d) - ut(t, c));
export const kv = (t, K, d = .4) => K.reduce((q, [s, x]) => (q === null ? x : bland(q, x, myk(s, s + d, t))), null);
export const kp = (t, K, d = .4) => [kv(t, K.map(([s, x]) => [s, x[0]]), d), kv(t, K.map(([s, x]) => [s, x[1]]), d)];
export const blunk = (t, f) => { const q = 3.4, k = Math.floor((t + f) / q), b = k * q + .5 + tilf((k * 13 + f * 50) | 0)() * 2.2 - f; return 1 - klem(Math.abs(t - b) / .09); };
export const rist = (t, b, k = 1) => (t < b ? 0 : k * 14 * Math.exp(-(t - b) * 5) * sin((t - b) * 60));
export const kam = (P) => { for (const h of hast(P)) console.warn('Kamera haster', JSON.stringify(h)); return kamera(P); };
export const bue = (p, q, u, h) => [bland(p[0], q[0], u), bland(p[1], q[1], u) - h * sin(PI * u)];
export const I = (x, y, s, r, fn, sx = 1) => { if (Math.abs(s) > .005) a.i({ x, y, s, r, sx }, fn); };
let K = [960, 540, 1]; export const settKam = (k) => { K = k; };
/** Et lag i dybden: 1 er der folk står, mindre er lenger bak */
export const lag = (d, fn) => a.i({ x: 960, y: 540, s: Math.pow(K[2], d) }, () => a.i({ x: -960 - (K[0] - 960) * d, y: -540 - (K[1] - 540) * d }, fn));
export const STED = { gard: 960, kasse: 3060, hull: 5160, krig: 7260, bygg: 9360, nett: 11460, igjen: 13560, dag: 15660 };
export const ved = (c, d, fn) => a.i({ x: (STED[c] - 960) * d }, fn);
/** Tegner et sted bare når kameraet ser det */
export const synlig = (c, m = 1500) => Math.abs(STED[c] - K[0]) < 960 / K[2] + m;
export const al = (k, fn) => { if (k <= .01) return; const { g, b } = a, p = g.globalAlpha, q = b.globalAlpha; g.globalAlpha = p * klem(k); b.globalAlpha = q * klem(k); fn(); g.globalAlpha = p; b.globalAlpha = q; };
export const T = (s, x, y, px, f, font = 'Anton', o) => a.tekst(s, x, y, px, f, font, o);
