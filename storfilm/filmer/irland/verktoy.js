// Verktøy til Irland: tidene i manuset, trykkeriet, kameraet inni hver scene og skrift som er trykt.
import { lerret, klem, myk, bland, tilf } from '/stiler/kunst.js'; import { trykkeri, papirark, PAPIR, KREM, P } from '/stiler/potettrykk.js'; import { kamera, hast, noling } from '/motor/kamera.js';
export { klem, myk, bland, tilf, lerret, P, PAPIR, KREM };
export const W = 1920, H = 1080, { sin, cos, PI, abs, max, min, floor, exp, hypot } = Math, TAU = PI * 2;
export const C = { natt: '#1f2a4d', natt2: '#141b36', bla: '#33588c', bla2: '#223e68', dis: '#9db3b8', dis2: '#7b959c', morgen: '#e9c98f', gronn: '#5b8a3c', gronn2: '#3d6a33', gronn3: '#28492b', lauv: '#79a543', oker: '#d99a2e', oker2: '#a96f22', korn: '#e3b04b', rust: '#b5482c', rust2: '#7f2d22', rod: '#c23a2b', jord: '#6b4630', jord2: '#4a2f24', jord3: '#33211d', stein: '#8d8a84', stein2: '#66645f', gra: '#77808a', gra2: '#4f5863', svart: '#231d29', hvit: '#f3e8d0', potet: '#cfa05c', potet2: '#a87a3e', hav: '#4c7f8c', hav2: '#2f5c6c', lilla: '#6d4a68', sykt: '#3a3230' };
export let TL, ORD, KART, SL = 1; const hent = async (f) => (await fetch('/filmer/irland/data/' + f)).json();
export const [LER, g] = lerret(); export const T = trykkeri(g); export const st = T.st, i = T.i, al = T.al; let ark;
export async function last() { [TL, ORD, KART] = await Promise.all(['tidslinje.json', 'ord.json', 'kart.json'].map(hent)); SL = TL.slutt; ark = papirark(); }
export const S = (n) => TL.replikker[n].start, E = (n) => TL.replikker[n].slutt;
/** Når ordet blir sagt: O(replikk, 'ord', hvilken gang) */
export const O = (n, w, k = 0) => { let q = 0; for (const [o, s] of ORD[n]) if (o === w && q++ === k) return S(n) + s; throw new Error(`Fant ikke «${w}» i replikk ${n}`); };
export const kv = (t, K, d = .4) => K.reduce((q, [s, x]) => (q === null ? x : bland(q, x, myk(s, s + d, t))), null);
export const blunk = (t, f) => { const q = 3.4, k = floor((t + f) / q), b = k * q + .5 + tilf((k * 13 + f * 50) | 0)() * 2.2 - f; return abs(t - b) < .07; };
/** Stempelet: kommer ned fra oven, treffer arket, og trykket blir igjen. Gir [skala, alfa]. a er tida det treffer. */
export const slag = (t, a) => { if (t < a - .22) return [0, 0]; if (t < a) { const u = (t - a + .22) / .22; return [1 + .5 * (1 - u * u), .35 + .65 * u]; } const u = (t - a) / .3; return [1 - .05 * exp(-u * 5) * cos(u * 16), 1]; };
export const trykk = (t, a, x, y, s, fn, sx = 1) => { const [k, q] = slag(t, a); if (q) al(q, () => i(x, y, s * k, 0, fn, sx)); };
/** Kamera inni scenen: K = [[tid, x, y, zoom], ...]. Punktet (x, y) er midt i bildet. */
export const kam = (K) => { for (const n of noling(K)) console.warn('Kamera nøler', JSON.stringify(n)); for (const h of hast(K)) console.warn('Kamera haster', JSON.stringify(h)); return kamera(K); };
export const sett = ([x, y, z], par, fn) => { g.save(); g.translate(960, 540); const q = 1 + (z - 1) * par; g.scale(q, q); g.translate(-960 - (x - 960) * par, -540 - (y - 540) * par); fn(); g.restore(); };
export const tone = (farge, a) => { if (a <= .003) return; g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'multiply'; g.globalAlpha = min(1, a); g.fillStyle = farge; g.fillRect(0, 0, W, H); g.restore(); };
export const ferdig = () => { g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'multiply'; g.drawImage(ark, 0, 0); g.globalCompositeOperation = 'source-over'; };
// ---- former
export const rund = (x, y, a, b = a, r = 0) => { const p = new Path2D(); p.ellipse(x, y, a, b, r, 0, TAU); return p; };
export const boks = (x, y, w, h, r = 0) => { const p = new Path2D(); r ? p.roundRect(x, y, w, h, r) : p.rect(x, y, w, h); return p; };
export const mang = (q, lukk = 1) => { const p = new Path2D(); q.forEach(([x, y], k) => (k ? p.lineTo(x, y) : p.moveTo(x, y))); lukk && p.closePath(); return p; };
/** Myk kurve gjennom punktene. */
export const kurve = (q, lukk = 1) => { const p = new Path2D(), n = q.length, at = (k) => (lukk ? q[(k + n) % n] : q[klem(k, 0, n - 1)]); p.moveTo(...q[0]); for (let k = 0; k < (lukk ? n : n - 1); k++) { const [a, b, c, d] = [at(k - 1), at(k), at(k + 1), at(k + 2)]; p.bezierCurveTo(b[0] + (c[0] - a[0]) / 6, b[1] + (c[1] - a[1]) / 6, c[0] - (d[0] - b[0]) / 6, c[1] - (d[1] - b[1]) / 6, c[0], c[1]); } lukk && p.closePath(); return p; };
/** Ujevn kant som er skåret for hånd. */
export const skaar = (q, k, fro) => { const r = tilf(fro); return q.map(([x, y]) => [x + (r() - .5) * k, y + (r() - .5) * k]); };
/** Skrift trykt på arket. o: r (dreining), kant og kf (lys kant rundt), font, res */
export const ord = (s, x, y, px, farge, o = {}) => { const b = px * s.length * .75 + 60; i(x, y, 1, o.r ?? 0, () => st(`ord${s}${px}${farge}${o.font ?? ''}${o.kant ?? 0}`, [-b / 2, -px * .8, b, px * 1.6], (L) => L.fri((k) => { k.font = `${px}px ${o.font ?? 'Slab'}`; k.textAlign = 'center'; k.textBaseline = 'middle'; if (o.kant) { k.lineJoin = 'round'; k.lineWidth = o.kant; k.strokeStyle = o.kf ?? KREM; k.strokeText(s, 0, 0); } k.fillStyle = farge; k.fillText(s, 0, 0); }), o.res ?? 1)); };
