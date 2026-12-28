// Det alle scenene bruker: hoppende brikker, skilt som heises, kroner som flyr
import * as V from './verktoy.js'; import * as X from './ting.js'; import { brikke, krone } from './folk.js';
const { g, del, inn, myk, klem, bland, sin, hopp, velt, I, al, glo, PI } = V;
let KO = []; export const P = (y, fn) => KO.push([y, fn]); export const tegnKo = () => { const q = KO; KO = []; q.sort((a, b) => a[0] - b[0]).forEach(([, f]) => f()); };
/** En brikke med ruta K = [[tid, x], ...] */
export const B = (n, t, K, y, s, o = {}) => { const q = hopp(t, K, o.hd ?? .7); if (Math.abs(q.x) > 1330) return; P(o.z ?? y, () => al(o.a ?? 1, () => brikke(n, q.x, y, s, t, { ...o, h: (o.h ?? 0) + q.h, r: (o.r ?? 0) + q.r }))); };
/** Skilt som heises ned i to tau, og opp igjen */
export const skilt = (s, x, y, t, a, b, px, f) => { if (t < a || t > b + .5) return; const q = inn(t, a, .5), u = klem((t - b) / .45), Y = bland(-260, y, q) - u * u * (y + 300), D = X.skilt(s, px, f); g.save(); g.strokeStyle = '#d9bd86'; g.lineWidth = 6; for (const k of [-.36, .36]) { g.beginPath(); g.moveTo(x + D.w * k, -400); g.lineTo(x + D.w * k, Y - 20); g.stroke(); } g.restore(); del(D, x, Y, 1, sin(t * 1.7) * .012, { dy: 22, dx: 14 }); };
/** Boble eller løs ting som spretter fram og blir borte */
export const pop = (D, x, y, t, a, b, s = 1, r = 0, o) => { if (t < a || t > b + .25) return; del(D, x, y, s * inn(t, a, .32) * (1 - klem((t - b) / .22)), r + sin(t * 3 + x) * .015, o); };
/** Krone i bue fra A til B */
export const kroneFly = (t, a, d, A, C, hoy = 160, spinn = 1, s = 1) => { const u = klem((t - a) / d), e = u; I(bland(A[0], C[0], e), bland(A[1], C[1], e) - 4 * u * (1 - u) * hoy, s, u < 1 ? u * PI * 2 * spinn : 0, () => { V.leggSkygge(g, krone(), 8, 14, .4); V.legg(g, krone()); }); };
/** Krone som triller bortover bordet */
export const kroneTrill = (t, a, d, x0, x1, y, s = 1, hoy = 560) => { const u = 1 - Math.pow(1 - klem((t - a) / d), 2.4), v = klem((t - a) / .3); I(bland(x0, x1, u), y - (1 - v * v) * hoy - Math.abs(sin(u * 9)) * 26 * (1 - u), s, (1 - u) * (x1 - x0) * -.012, () => { V.leggSkygge(g, krone(), 6, 10, .5); V.legg(g, krone()); }); };
/** Gnister som spruter ut */
export const gnist = (x, y, t, a, n = 14, f = '#ffd36a', r = 260) => { const u = (t - a) / .55; if (u < 0 || u > 1) return; const q = V.tilf(Math.round(a * 100) + Math.round(x)); g.save(); g.fillStyle = f; for (let i = 0; i < n; i++) { const v = q() * PI * 2, l = r * (.4 + q() * .6), e = 1 - (1 - u) ** 2; g.globalAlpha = 1 - u; g.beginPath(); g.arc(x + V.cos(v) * l * e, y + V.sin(v) * l * e * .7 + u * u * 90, (3 + q() * 6) * (1 - u * .6), 0, 7); g.fill(); } g.restore(); };
/** Bilde av en person i en gullramme */
export const portrett = (n, x, y, s, t, a, b, f, o = {}) => { if (t < a || t > b + .3) return; const q = inn(t, a, .4) * (1 - klem((t - b) / .25)) * s; if (q < .02) return; const D = X.medalje(f); del(D, x, y, q); I(x, y, q, 0, () => { g.save(); g.beginPath(); g.arc(0, 0, 176, 0, 7); g.clip(); brikke(n, 0, 505, .98, t, { skygge: 0, ...o }); g.restore(); }); };
export const stråle = (x, y, b, f, k) => { if (k <= .01) return; g.save(); g.globalCompositeOperation = 'screen'; const q = g.createLinearGradient(0, -100, 0, y); q.addColorStop(0, `rgba(${f},${k})`); q.addColorStop(1, `rgba(${f},${k * .25})`); g.fillStyle = q; g.beginPath(); g.moveTo(x - b * .25, -100); g.lineTo(x + b * .25, -100); g.lineTo(x + b, y); g.lineTo(x - b, y); g.fill(); g.restore(); };
