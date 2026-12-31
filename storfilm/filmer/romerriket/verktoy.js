// Verktøy til Romerriket: alt er mosaikk (stiler/mosaikk.js). Ett bilde er 1920 x 1080, og hvert sted er et eget motiv.
import { lerret, klem, myk, bland, tilf } from '/stiler/kunst.js'; import { verksted, vend, P, KONTUR, FUGE } from '/stiler/mosaikk.js'; import { kamera, hast } from '/motor/kamera.js';
export { klem, myk, bland, tilf, lerret, vend, P, KONTUR, FUGE };
export const W = 1920, H = 1080, sin = Math.sin, cos = Math.cos, PI = Math.PI, n = (x) => +x.toFixed(1);
// Farger på steinene
export const C = { gull: '#d9a53a', gull2: '#b47a22', gull3: '#f0cf72', krem: '#efe2c4', krem2: '#d9c69c', sand: '#cdb283', bla: '#27528a', bla2: '#173560', himmel: '#8fb9c9', himmel2: '#b9d3d2', gronn: '#5c8a4a', gronn2: '#38623c', oliven: '#8d9148', rod: '#b23a2c', rod2: '#7e2423', terra: '#c96b3f', rosa: '#dc9c84', lilla: '#7a3463', lilla2: '#54224a', brun: '#7a5233', brun2: '#523522', gra: '#9a968e', gra2: '#6d6a68', stein: '#c5bba6', hvit: '#f6efdf', natt: '#1d2440', blekk: '#2b2430', tur: '#2f8a86', hud: '#e3b48c', hud2: '#c78a5c', hud3: '#8d5a3a' };
export let TL, ORD, KART, SL = 1; const hent = async (f) => (await fetch('/filmer/romerriket/data/' + f)).json();
export const [LER, G0] = lerret(); export let g = G0; export const paa_ = (q) => { const f = g; g = q; return f; };
export const M = verksted(() => g);
export async function last() { [TL, ORD, KART] = await Promise.all(['tidslinje.json', 'ord.json', 'kart.json'].map(hent)); SL = TL.slutt; }
export const S = (i) => TL.replikker[i].start, E = (i) => TL.replikker[i].slutt;
/** Når ordet blir sagt: O(replikk, 'ord', hvilken gang) */
export const O = (i, w, k = 0) => { let q = 0; for (const [o, s] of ORD[i]) if (o === w && q++ === k) return S(i) + s; throw new Error(`Fant ikke «${w}» i replikk ${i}`); };
export const inn = (t, a, d = .5) => { const u = klem((t - a) / d) - 1; return t < a ? 0 : 1 + 2.4 * u * u * u + 1.4 * u * u; };
export const mel = (t, a, b, d = .4) => myk(a, a + d, t) * (1 - myk(b, b + d, t));
export const kv = (t, K, d = .4) => K.reduce((q, [s, x]) => (q === null ? x : bland(q, x, myk(s, s + d, t))), null);
export const kp = (t, K, d = .4) => [kv(t, K.map(([s, x]) => [s, x[0]]), d), kv(t, K.map(([s, x]) => [s, x[1]]), d)];
export const blunk = (t, f) => { const q = 3.4, k = Math.floor((t + f) / q), b = k * q + .5 + tilf((k * 13 + f * 50) | 0)() * 2.2 - f; return Math.abs(t - b) < .07 ? 1 : 0; };
export const I = (x, y, s, r, fn, sx = 1) => { if (Math.abs(s) < .004) return; g.save(); g.translate(x, y); if (r) g.rotate(r); g.scale(s * sx, s); fn(); g.restore(); };
export const al = (a, fn) => { if (a <= .01) return; g.save(); g.globalAlpha *= klem(a); fn(); g.restore(); };
export const kam = (K) => { for (const h of hast(K)) console.warn('Kamera haster', JSON.stringify(h)); return kamera(K); };
export const poly = (Q) => 'M' + Q.map((q) => q.map(n).join(',')).join('L') + 'Z';
export const rund = (x, y, a, b = a, v = 0) => { const p = new Path2D(); p.ellipse(x, y, a, b, v, 0, 7); return p; };
export const boks = (x, y, w, h, r = 0) => { const p = new Path2D(); p.roundRect(x, y, w, h, r); return p; };
export const slemt = (h, k = .8) => '#' + [1, 3, 5].map((i) => Math.min(255, Math.round(parseInt(h.slice(i, i + 2), 16) * k)).toString(16).padStart(2, '0')).join('');
export const snakk = (t, a, b) => (t > a && t < b && sin(t * 17) + .5 * sin(t * 7.3) > -.2 ? 1 : 0);
/** Gange: fra x0 til x1 mellom a og b. Gir x, gaa (beina) og hopp. */
export const gaa = (t, K, d = 1.4) => { const x = kv(t, K, d), v = (kv(t + .04, K, d) - kv(t - .04, K, d)) / .08, f = klem(Math.abs(v) / 160); return { x, gaa: sin(t * 10) * f, hopp: Math.abs(sin(t * 10)) * 12 * f, v }; };
/** Tekst i mosaikk på en plate. */
export const skilt = (x, y, s, tekst, o = {}) => { if (s <= .01) return; const px = o.px ?? 92, f = o.f ?? C.krem, tf = o.tf ?? C.rod2; I(x, y, s, o.r ?? 0, () => { const L = [].concat(tekst), nk = `skilt ${L.join('|')} ${px} ${f} ${tf}`; g.font = `${px}px Slab`; const w = Math.max(...L.map((q) => g.measureText(q).width)) + px * .9, h = px * (L.length * 1.12 + .38); M.st(nk, [-w / 2 - 16, -h / 2 - 16, w + 32, h + 32], (q) => { q.k(boks(-w / 2, -h / 2, w, h, 6), f, 12, o.kf ?? C.blekk); L.forEach((l, i) => q.t(l, 0, (i - (L.length - 1) / 2) * px * 1.12 + px * .04, px, tf)); }, { s: Math.max(5.5, px * .085), res: 1.25, fuge: .3 }); }); };
/** Snakkeboble i lys stein. (hx,hy) er munnen. */
export const boble = (x, y, k, tekst, hx, hy, o = {}) => { if (k <= .01) return; const px = o.px ?? 74; I(hx, hy, k, 0, () => { const a = x - hx, b = y - hy, L = [].concat(tekst); g.font = `${px}px Slab`; const w = Math.max(...L.map((q) => g.measureText(q).width)) + px * 1.1, h = px * (L.length * 1.1 + .6), l = Math.hypot(a, b) || 1, nx = -b / l * 24, ny = a / l * 24, u = Math.max(0, 1 - (h / 2 + 8) / Math.max(1, Math.abs(b))) * .92 + .06, x0 = Math.min(0, a - w / 2) - 24, y0 = Math.min(0, b - h / 2) - 24, x1 = Math.max(0, a + w / 2) + 24, y1 = Math.max(0, b + h / 2) + 24;
    M.st(`boble ${L.join('|')} ${px} ${a | 0} ${b | 0} ${o.f ?? ''}`, [x0, y0, x1 - x0, y1 - y0], (q) => { const hale = poly([[a * .8 + nx, b * .8 + ny], [a * .12, b * .12], [a * .8 - nx, b * .8 - ny]]), bx = boks(a - w / 2, b - h / 2, w, h, h * .32), f = o.f ?? C.hvit; q.s(hale, KONTUR, 20); q.s(bx, KONTUR, 20); q.f(hale, f); q.f(bx, f); L.forEach((s, i) => q.t(s, a, b + (i - (L.length - 1) / 2) * px * 1.1 + px * .04, px, o.tf ?? C.blekk)); }, { s: Math.max(5.5, px * .09), res: 1.25, fuge: .3 }); }); };
/** Steiner som spruter fra et punkt: a er når, m er antall. */
export const sprut = (t, a, x, y, farger, m = 26, kraft = 420, fro = 1, s0 = 13) => { const q = t - a; if (q < 0 || q > 1.5) return; const r = tilf(fro * 97 + 13); for (let i = 0; i < m; i++) { const v = -PI * r(), f = kraft * (.4 + r()), k = 1 - klem((q - .9) / .6), s = s0 * (.7 + r() * .7); if (k > .03) M.en(x + cos(v) * f * q, y + sin(v) * f * q + 900 * q * q, s * k, q * (r() * 12 - 6), farger[i % farger.length], r()); } };
/** Svakt lys over veggen, og mørkere hjørner. Står i ro. */
let lys; export const ferdig = () => { if (!lys) { const [k, q] = lerret(); q.fillStyle = '#fff'; q.fillRect(0, 0, W, H); const v = q.createRadialGradient(900, 420, 420, 960, 540, 1250); v.addColorStop(0, '#fffaf0'); v.addColorStop(.55, '#f4e8d8'); v.addColorStop(1, '#a08c80'); q.fillStyle = v; q.fillRect(0, 0, W, H); lys = k; } g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'multiply'; g.drawImage(lys, 0, 0); g.globalCompositeOperation = 'source-over'; };
