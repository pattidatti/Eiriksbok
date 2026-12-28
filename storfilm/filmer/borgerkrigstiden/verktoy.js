// Verktøy til Borgerkrigstiden: tid, kamera og lag. Brikkene ligger i folk.js, stedene i ting.js.
import { lerret, klem, myk, bland, tilf } from '/stiler/kunst.js'; import { kamera, hast } from '/motor/kamera.js'; import { skjaer, legg, leggSkygge } from '/stiler/brikker.js';
export { klem, myk, bland, tilf, lerret, skjaer, legg, leggSkygge };
export const W = 1920, H = 1080, sin = Math.sin, cos = Math.cos, PI = Math.PI; export let TL, ORD, KART, SL = 1;
export const [LER, g] = (() => { const c = document.createElement('canvas'); c.width = W; c.height = H; return [c, c.getContext('2d', { willReadFrequently: true })]; })();
const hent = async (f) => (await fetch('/filmer/borgerkrigstiden/data/' + f)).json();
export async function last() { [TL, ORD, KART] = await Promise.all(['tidslinje.json', 'ord.json', 'kart.json'].map(hent)); SL = TL.slutt; }
export const S = (i) => TL.replikker[i].start, E = (i) => TL.replikker[i].slutt;
/** Når ordet blir sagt: O(replikk, 'ord', hvilken gang) */
export const O = (i, w, k = 0) => { let q = 0; for (const [o, s] of ORD[i]) if (o === w && q++ === k) return S(i) + s; throw new Error(`Fant ikke «${w}» i replikk ${i}`); };
export const inn = (t, a, d = .5) => { const u = klem((t - a) / d) - 1; return t < a ? 0 : 1 + 2.4 * u * u * u + 1.4 * u * u; };
export const mel = (t, a, b, d = .4) => myk(a, a + d, t) * (1 - myk(b, b + d, t));
/** Verdier over tid: [[tid, verdi], ...] */
export const kv = (t, K, d = .5) => K.reduce((q, [s, x, dd]) => (q === null ? x : bland(q, x, myk(s, s + (dd ?? d), t))), null);
export const blunk = (t, f) => { const q = 3.2, k = Math.floor((t + f) / q), b = k * q + .5 + tilf((k * 13 + f * 50) | 0)() * 2 - f; return 1 - klem(Math.abs(t - b) / .09); };
/** En brikke som hopper over bordet, felt for felt: K = [[tid, x], ...]. Gir x, høyde og helling. */
export const hopp = (t, K, d = .55, hoy = 46) => { let x = K[0][1], h = 0, r = 0; for (let i = 1; i < K.length; i++) { const [a, til, dd = d] = K[i], fra = K[i - 1][1], n = Math.max(1, Math.round(Math.abs(til - fra) / 230)), u = klem((t - a) / dd); if (u <= 0) break; const v = u * n, k = Math.min(n - 1, Math.floor(v)), q = v - k; x = fra + (til - fra) * ((k + myk(.12, .88, q)) / n); if (u < 1) { h = 4 * q * (1 - q) * hoy; r = Math.sign(til - fra) * .07 * sin(q * PI * 2); } } return { x, h, r }; };
/** Fall over ende: 0 til 1, med et lite sprett */
export const velt = (t, a, d = .7) => { const u = (t - a) / d; return u <= 0 ? 0 : u < 1 ? u * u * u : 1 - .05 * Math.abs(sin((u - 1) * 7)) * Math.exp(-(u - 1) * 5); };
export const rist = (t, a, k = 1) => (t < a ? 0 : k * 12 * Math.exp(-(t - a) * 6) * sin((t - a) * 55));
let KAM = [960, 540, 1]; export const settKam = (k) => { KAM = k; }; export const kamNaa = () => KAM;
/** Et lag i dybden. d: 1 er der brikkene står, mindre er lenger bak. */
export const lag = (d, fn) => { const z = Math.pow(KAM[2], d); g.save(); g.translate(960, 540); g.scale(z, z); g.translate(-960 - (KAM[0] - 960) * d, -540 - (KAM[1] - 540) * d); fn(); g.restore(); };
export const kam = (P) => { for (const h of hast(P)) console.warn('Kamera haster', JSON.stringify(h)); return kamera(P); };
export const I = (x, y, s, r, fn, sx = 1) => { if (s <= .002) return; g.save(); g.translate(x, y); if (r) g.rotate(r); g.scale(s * sx, s); fn(); g.restore(); };
export const al = (a, fn) => { if (a <= .01) return; g.save(); g.globalAlpha *= klem(a); fn(); g.restore(); };
/** En løs del med skygge under */
export const del = (D, x, y, s = 1, r = 0, o = {}) => I(x, y, s, r, () => { o.skygge === 0 || leggSkygge(g, D, (o.dx ?? 8) , (o.dy ?? 12), o.skygge ?? .42); legg(g, D); }, o.sx ?? 1);
export const glo = (x, y, r, f, k = 1) => { if (k <= .01) return; const q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, `rgba(${f},${k})`); q.addColorStop(.4, `rgba(${f},${k * .35})`); q.addColorStop(1, `rgba(${f},0)`); g.save(); g.globalCompositeOperation = 'screen'; g.fillStyle = q; g.fillRect(x - r, y - r, 2 * r, 2 * r); g.restore(); };
