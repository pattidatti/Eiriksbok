// Verktøy til Oljealderen: plakat i 70-tallsdrakt. Fem fargestriper er oljen. De renner gjennom hele filmen og bytter sted for oss.
// Bygger på plakat.js og figurene fra rock-plakat.
import { klem, myk, bland, tilf as tilf0, TAU } from '/stiler/kunst.js'; import { Ark, straaler, sti } from '/stiler/plakat.js'; import { kamera, hast } from '/motor/kamera.js'; import { rund, boks } from '/filmer/rock-plakat/ting.js';
/** Tilfeldige tall. Små frø gir ellers nesten like tall, så de spres og det første kastes. */
export const tilf = (s) => { const r = tilf0(Math.imul(s + 11, 2654435761) | 0); r(); return r; };
export { klem, myk, bland, TAU, straaler, rund, boks, sti };
export const W = 1920, H = 1080, sin = Math.sin, cos = Math.cos, PI = Math.PI, n = (x) => +x.toFixed(1);
export const C = { natt: '#1b1526', brun: '#4a2318', brun2: '#33170f', rust: '#b5431f', rust2: '#7f2c14', oran: '#e8792f', oran2: '#b0501f', gull: '#f2b441', gull2: '#b87a24', krem: '#fbeccb', krem2: '#d9b98c', sol: '#fbe3a4', tau: '#1f7a80', tau2: '#14505c', dyp: '#0f3b50', mint: '#7fb7a8', oliv: '#8a8a3a', oliv2: '#5d5f26', rod: '#d5412c', rod2: '#93281f', gra: '#a9b0b0', gra2: '#5f6a72', tre: '#a9602a', tre2: '#7b3b25', sno: '#eef0ea', bla: '#24436b' };
export const STR = [C.brun, C.rust, C.oran, C.gull, C.krem];
export const a = new Ark(); export let TL, ORD, KART, SL = 1; const hent = async (f) => (await fetch('/filmer/oljealderen/data/' + f)).json();
export async function last() { [TL, ORD, KART] = await Promise.all(['tidslinje.json', 'ord.json', 'kart.json'].map(hent)); SL = TL.slutt; }
export const S = (i) => TL.replikker[i].start, E = (i) => TL.replikker[i].slutt;
/** Når ordet blir sagt: O(replikk, 'ord', hvilken gang) */
export const O = (i, w, k = 0) => { let q = 0; for (const [o, s] of ORD[i]) if (o === w && q++ === k) return S(i) + s; throw new Error(`Fant ikke «${w}» i replikk ${i}: ${ORD[i].map((x) => x[0])}`); };
export const inn = (t, b, d = .5) => { const u = klem((t - b) / d) - 1; return t < b ? 0 : 1 + 2.4 * u * u * u + 1.4 * u * u; };
export const ut = (t, b, d = .45) => { const u = klem((t - b) / d); return u * u; };
export const mel = (t, b, c, d = .4) => myk(b, b + d, t) * (1 - myk(c, c + d, t));
export const paa = (t, b, c, d = .5) => (t < b || t > c + .45 ? 0 : inn(t, b, d) - ut(t, c));
export const kv = (t, K, d = .4) => K.reduce((q, [s, x]) => (q === null ? x : bland(q, x, myk(s, s + d, t))), null);
export const blunk = (t, f) => { const q = 3.4, k = Math.floor((t + f) / q), b = k * q + .5 + tilf((k * 13 + f * 50) | 0)() * 2.2 - f; return 1 - klem(Math.abs(t - b) / .09); };
export const rist = (t, b, k = 1) => (t < b ? 0 : k * 14 * Math.exp(-(t - b) * 5) * sin((t - b) * 60));
export const kam = (P) => { for (const h of hast(P)) console.warn('Kamera haster', JSON.stringify(h)); return kamera(P); };
export const bue = (p, q, u, h) => [bland(p[0], q[0], u), bland(p[1], q[1], u) - h * sin(PI * u)];
export const I = (x, y, s, r, fn, sx = 1) => { if (Math.abs(s) > .005) a.i({ x, y, s, r, sx }, fn); };
export const al = (k, fn) => { if (k <= .01) return; const { g, b } = a, p = g.globalAlpha, q = b.globalAlpha; g.globalAlpha = p * klem(k); b.globalAlpha = q * klem(k); fn(); g.globalAlpha = p; b.globalAlpha = q; };
export const T = (s, x, y, px, f, font = 'Anton', o) => a.tekst(s, x, y, px, f, font, o);
export const snakk = (t, i, j) => mel(t, i, j, .12) * (.35 + .3 * sin(t * 16));
/** Ser verden gjennom kameraet K = [x, y, zoom] */
export const se = (K, fn) => a.i({ x: 960, y: 540, s: K[2] }, () => a.i({ x: -K[0], y: -K[1] }, fn));
export const poly = (P) => 'M' + P.map((q) => q.map(n).join(',')).join(' L') + 'Z';
export const strek = (P) => 'M' + P.map((q) => q.map(n).join(',')).join(' L');
/** De fem stripene feier over bildet og drar med seg det neste stedet. type: h (mot høyre), v (mot venstre), opp, ned, ring (o.x, o.y). Ferdig på d sekunder. */
export function skift(t, t0, d, fra, til, type = 'h', o = {}) {
    const u = (t - t0) / d; if (u <= 0) return fra(); if (u >= 1) return til();
    const ring = type === 'ring', staa = type === 'opp' || type === 'ned', L = ring ? 1240 : staa ? H : W, b = ring ? 105 : staa ? 118 : 150, e = u * u * (3 - 2 * u) * .75 + u * .25, front = bland(-40, L + 5 * b + 60, e), bolg = (k) => (ring ? 0 : 34 * (1 - Math.abs(2 * u - 1)) * sin(k * 5 + t * 5));
    // omriss av det som er dekket fram til p
    const flate = (p) => {
        if (ring) return p > 1 ? rund(o.x ?? 960, o.y ?? 540, p) : 'M0,0Z';
        const P = []; for (let i = 0; i <= 12; i++) { const k = i / 12, q = p + bolg(k); P.push(type === 'h' ? [q, k * H] : type === 'v' ? [W - q, k * H] : type === 'ned' ? [k * W, q] : [k * W, H - q]); }
        const [x0, y0] = { h: [-90, 0], v: [W + 90, 0], ned: [0, -90], opp: [0, H + 90] }[type]; return poly(staa ? [[-10, y0], ...P.map(([x, y]) => [x, y]), [W + 10, y0]] : [[x0, -10], ...P, [x0, H + 10]]);
    };
    const inne = front - 5 * b; if (front < L + 60 || type !== 'ring') { if (inne < L) fra(); } (o.F ?? STR).forEach((f, i) => a.f(flate(front - i * b), f)); if (inne > 0) a.i({ klipp: flate(inne) }, til);
}
/** En bane av stripene langs en bue. P er punkter, b er bredden på hver stripe, k hvor langt den har kommet (0 til 1). */
export function baner(P, b, k = 1, F = STR) {
    if (k <= 0) return; const N = P.length - 1, m = N * klem(k), Q = P.slice(0, Math.floor(m) + 1); if (m < N) { const i = Math.floor(m), f = m - i; Q.push([bland(P[i][0], P[i + 1][0], f), bland(P[i][1], P[i + 1][1], f)]); } if (Q.length < 2) return;
    const nr = Q.map((q, i) => { const c = Q[Math.max(0, i - 1)], d = Q[Math.min(Q.length - 1, i + 1)], L = Math.hypot(d[0] - c[0], d[1] - c[1]) || 1; return [-(d[1] - c[1]) / L, (d[0] - c[0]) / L]; });
    F.forEach((f, j) => { const o = (j - (F.length - 1) / 2) * b; a.g.lineCap = a.b.lineCap = 'butt'; a.s(strek(Q.map((q, i) => [q[0] + nr[i][0] * o, q[1] + nr[i][1] * o])), f, b + 1.5); a.g.lineCap = a.b.lineCap = 'round'; });
}
/** Punkter langs en Bézier-kurve */
export const kurve = (p, q, r, s, N = 40) => Array.from({ length: N + 1 }, (_, i) => { const u = i / N, v = 1 - u; return [0, 1].map((k) => v * v * v * p[k] + 3 * v * v * u * q[k] + 3 * v * u * u * r[k] + u * u * u * s[k]); });
/** Bølgekant fra x0 til x1. Fyller ned til bunn. */
export const sjo = (y, h, L, t, x0, x1, bunn) => { let d = `M${x0},${bunn} L${x0},${n(y + h * sin(x0 / L + t))}`; for (let x = x0; x < x1; x += L * .7) { const m = x + L * .35, e = x + L * .7; d += ` Q${n(m)},${n(y + h * sin(m / L + t) * 1.25)} ${n(e)},${n(y + h * sin(e / L + t))}`; } return d + ` L${x1},${bunn}Z`; };
