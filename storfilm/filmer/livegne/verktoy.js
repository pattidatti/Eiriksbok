// Tider, små bevegelser og overganger. Alt er rene funksjoner av tida.
import { klem, myk, bland, tilf, W, H, TAU } from '/stiler/kunst.js'; import { F, lakk, ell, boks, kurve, poly, ny, mix, ranke, sti } from '/stiler/lakk.js'; import { kamera, hast } from '/motor/kamera.js';
export { klem, myk, bland, tilf, W, H, TAU, F, ell, boks, kurve, poly, ny, mix, ranke, sti, hast };
const hent = async (f) => (await fetch(new URL('data/' + f, import.meta.url))).json(), TL = await hent('tidslinje.json'), ORD = await hent('ord.json'); export const KART = await hent('kart.json');
export const A = TL.replikker.map((r) => r.start), E = TL.replikker.map((r) => r.slutt), SL = TL.slutt; export const { sin, cos, PI, max, min, abs, floor } = Math;
/** Når ordet blir sagt. nr er replikken, w begynnelsen på ordet, k hvilken forekomst. */
export const O = (nr, w, k = 0) => { const x = ORD[nr].filter((q) => q[0].startsWith(w))[k]; if (!x) throw Error(`fant ikke «${w}» i replikk ${nr}: ${ORD[nr].map((q) => q[0]).join(' ')}`); return A[nr] + x[1]; };
export const D = lakk(), g = D.g;
/** fra a og d sekunder framover: 0 til 1 */
export const m = (t, a, d = .6) => myk(a, a + d, t), fj = (t, a, d = .5) => { const u = klem((t - a) / d) - 1; return t < a ? 0 : 1 + 2.4 * u * u * u + 1.4 * u * u; }, mel = (t, a, b, d = .35) => myk(a, a + d, t) * (1 - myk(b - d, b, t));
/** Verdi som skifter ved bestemte tider: [[tid, verdi], ...] */
export const kv = (t, L, d = .45) => L.reduce((q, [s, x]) => (q === null ? x : bland(q, x, myk(s, s + d, t))), null), kp = (t, L, d = .45) => [0, 1].map((i) => kv(t, L.map(([s, x]) => [s, x[i]]), d));
export const blunk = (t, f = 0) => { const q = (t * .27 + f) % 1; return q > .96 ? sin((q - .96) / .04 * PI) : 0; };
export const kam = (P) => { for (const h of hast(P)) console.warn('Kamera haster', JSON.stringify(h)); return kamera(P); };
export const bue = (a, b, u, h = 200) => [bland(a[0], b[0], u), bland(a[1], b[1], u) - sin(u * PI) * h];
// ---- overganger. fa og fb gir hvert sitt ferdige lerret (samme lerret, så det første kopieres)
const [k1, c1] = ny(), [k2, c2] = ny(), [k3, c3] = ny();
export const blend = (u, fa, fb) => { c1.drawImage(fa(), 0, 0); const b = fb(); c2.globalAlpha = 1; c2.drawImage(b, 0, 0); c2.globalAlpha = 1 - u; c2.drawImage(k1, 0, 0); return k2; };
/** Det nye bildet males fram bak en kant av gullstøv. v: retningen penselen går */
export function mal(u, fa, fb, v = .25, fro = 3) {
    c1.drawImage(fa(), 0, 0); const b = fb(); c2.globalAlpha = 1; c2.drawImage(k1, 0, 0); const L = 1920 * abs(cos(v)) + 1080 * abs(sin(v)) + 700, s = -L / 2 + u * L, dx = cos(v), dy = sin(v), G = c3.createLinearGradient(960 + dx * (s - 260), 540 + dy * (s - 260), 960 + dx * s, 540 + dy * s); G.addColorStop(0, 'rgba(0,0,0,1)'); G.addColorStop(1, 'rgba(0,0,0,0)');
    c3.globalCompositeOperation = 'source-over'; c3.clearRect(0, 0, W, H); c3.drawImage(b, 0, 0); c3.globalCompositeOperation = 'destination-in'; c3.fillStyle = G; c3.fillRect(0, 0, W, H); c2.drawImage(k3, 0, 0);
    const r = tilf(fro); for (let i = 0; i < 420; i++) { const q = (r() - .5) * 2300, d = (r() ** 2) * 330 * (r() < .3 ? 1 : -1), a = max(0, 1 - abs(d) / 330) * sin(PI * klem(u * 1.1 - .05)), x = 960 + dx * (s - 90 + d) - dy * q, y = 540 + dy * (s - 90 + d) + dx * q + sin(u * 9 + i) * 14; c2.fillStyle = `rgba(${i % 5 ? '248,206,104' : '255,240,200'},${a * (.35 + r() * .65)})`; c2.beginPath(); c2.arc(x, y, .8 + r() * 3.4, 0, 7); c2.fill(); } return k2;
}
