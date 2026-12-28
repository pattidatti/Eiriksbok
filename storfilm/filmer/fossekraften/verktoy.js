// Verktøy til Fossekraften. Plakatarket og småtingene er fra Korona. Her ligger tidene, fargene og overgangen der ildskiva åpner neste bilde.
import { a, klem, bland, rund, inn, W, H, ramme } from '/filmer/korona/verktoy.js'; import { kamera, hast } from '/motor/kamera.js'; export * from '/filmer/korona/verktoy.js';
export let TL, ORD, SL = 1, KART; const hent = async (f) => (await fetch('/filmer/fossekraften/data/' + f)).json();
export async function last() { [TL, ORD, KART] = await Promise.all(['tidslinje.json', 'ord.json', 'kart.json'].map(hent)); SL = TL.slutt; }
/** Når ordet blir sagt: O(replikk, 'ord', hvilken gang) */
export const O = (i, w, k = 0) => { let n = 0; for (const [o, s] of ORD[i]) if (o === w && n++ === k) return TL.replikker[i].start + s; throw new Error(`Fant ikke «${w}» i replikk ${i}`); }, S = (i) => TL.replikker[i].start, E = (i) => TL.replikker[i].slutt;
export const HIM = '#f8d79a', HIML = '#fce8bf', GULL = '#ffc83a', GULLM = '#c98618', ILD = '#ff8a2a', RUST = '#d5452e', RUSTM = '#962a22', FJ = '#3b7f92', FJM = '#255a70', FJD = '#17405a', SNO = '#fdf3dc', GRES = '#6da35f', GRESM = '#467a4e', VANN = '#9fdbe4', VANNM = '#58aec4', DYP = '#2f86a4', TRE = '#a5683c', TREM = '#70412a', STAAL = '#a9bdc6', STAALM = '#6f8794', KULL = '#23222f';
export const L = (...p) => 'M' + p.map((q) => q.join(',')).join('L') + 'Z';
/** Kamera i en verden: k = [x, y, zoom] */
export const verden = (k, fn) => a.i({ x: W / 2, y: H / 2, s: k[2] }, () => a.i({ x: -k[0], y: -k[1] }, fn));
export const kam = (P) => { for (const h of hast(P)) console.warn('Kamera haster', JSON.stringify(h)); return kamera(P); };
/** Tegner bare farge, ikke spray. Til lys og glød. */
export const glo = (x, y, r, f, k = 1) => { if (k <= 0.01 || r < 1) return; const g = a.g, q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, `rgba(${f},${k})`); q.addColorStop(1, `rgba(${f},0)`); g.save(); g.globalCompositeOperation = 'screen'; g.fillStyle = q; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.restore(); };
export const natt = (k, f = '38,48,110') => { if (k <= 0.01) return; const g = a.g, c = f.split(',').map((x) => Math.round(255 - (255 - x) * k)); g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'multiply'; g.fillStyle = `rgb(${c})`; g.fillRect(0, 0, W, H); g.restore(); };
const { sin, cos, PI } = Math, TAU = PI * 2; const n1 = (x) => +x.toFixed(1);
/** Taggete ildkant rundt en sirkel */
const flamme = (x, y, r, t, k) => { let d = ''; const N = 44; for (let i = 0; i <= N; i++) { const v = (i / N) * TAU, q = r * (1 + k * (0.5 + 0.5 * sin(i * 2.4 + t * 11) * cos(i * 1.3 - t * 7))) * (i % 2 ? 1 + k : 1); d += `${i ? 'L' : 'M'}${n1(x + q * cos(v))},${n1(y + q * sin(v))}`; } return d + 'Z'; };
/** Birkelands ildskive */
export function skiva(x, y, r, t, o = {}) {
    if (r < 2) return; glo(x, y, r * 2.4, '255,170,60', 0.55); a.f(flamme(x, y, r, t, 0.09), '#f0642c'); a.f(flamme(x, y, r * 0.9, -t * 1.1 + 3, 0.08), '#ff9a2e'); a.f(flamme(x, y, r * 0.76, t * 1.3 + 1, 0.06), GULL); a.f(rund(x, y, r * 0.6), '#ffe491'); if (!o.hul) { a.f(rund(x, y, r * 0.36), '#fff8dc'); }
    for (let i = 0; i < 9; i++) { const q = (t * 0.9 + i * 0.37) % 1, v = i * 2.4 + i * i, d = r * (1.02 + 0.55 * q); a.f(rund(x + d * cos(v), y + d * sin(v) - 40 * q, r * 0.035 * (1 - q) + 1), GULL); }
}
/** Neste bilde kommer fram inne i ei ildskive som vokser. */
export function aapne(u, A, B, x, y) { A(); const r = u * u * 2200 + 40 * u; if (r < 3) return; a.f(flamme(x, y, r * 1.05 + 26, u * 8, 0.05), '#f0642c'); a.f(flamme(x, y, r * 1.02 + 10, u * 9 + 2, 0.03), GULL); a.i({ klipp: rund(x, y, r) }, B); }
/** Lyn mellom to punkter */
export const lyn = (x0, y0, x1, y1, t, w = 10, f = '#fff3b8') => { const s = Math.floor(t * 14), r = (i) => { const q = sin((s * 7.3 + i) * 91.7) * 4375.5; return q - Math.floor(q) - 0.5; }; let d = `M${n1(x0)},${n1(y0)}`; const N = 7, l = Math.hypot(x1 - x0, y1 - y0); for (let i = 1; i < N; i++) d += `L${n1(bland(x0, x1, i / N) + r(i) * l * 0.22)},${n1(bland(y0, y1, i / N) + r(i + 9) * l * 0.22)}`; d += `L${n1(x1)},${n1(y1)}`; a.s(d, GULL, w * 2.2, { over: 1 }); a.s(d, f, w, { over: 1 }); };
export const mynt = (x, y, r, v = 0, s = 'KR') => a.i({ x, y, r: v }, () => { a.f(rund(0, 0, r), GULL, { mork: GULLM, d: [r * 0.12, -r * 0.14] }); a.s(rund(0, 0, r * 0.74), GULLM, r * 0.09); if (r > 15) a.tekst(s, 0, r * 0.3, r * 0.84, GULLM, 'Anton'); });
export const hopp = (t, t0, h = 40, d = 0.35) => { const u = klem((t - t0) / d); return h * sin(u * PI); };
export const rist = (t, t0, k = 1, d = 3.2) => (t < t0 ? [0, 0] : [k * 26 * Math.exp(-(t - t0) * d) * sin(t * 71), k * 20 * Math.exp(-(t - t0) * d) * cos(t * 63)]);
export { sti as sti2 } from '/stiler/plakat.js';
