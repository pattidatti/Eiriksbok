// Verktøy til Sydpolen: én lang vei sørover i utklippet papir, fra kaia i Norge til polpunktet. Papiret kommer fra klipp-tvbytte, og kameraet og lagene fra eneveldet. Nytt: revne snølag, jordklode og rundt vindu.
import { lerret, klem, myk, bland, tilf } from '/stiler/kunst.js'; import { Papir, rund, boks } from '/filmer/klipp-tvbytte/figurer.js'; import { kamera, hast } from '/motor/kamera.js';
export { klem, myk, bland, tilf, rund, boks, lerret };
export const W = 1920, H = 1080, GULV = 880, sin = Math.sin, cos = Math.cos, PI = Math.PI, n = (x) => +x.toFixed(1);
export const C = { natt: '#1d2747', bla: '#2f5f95', bla2: '#1f416b', is: '#cfe6f2', is2: '#a9cfe3', is3: '#7fb2d0', is4: '#4f86ad', sno: '#f6fafd', sno2: '#e2eef6', krem: '#fff6e4', gull: '#f3b53c', gull2: '#c78420', rod: '#d23b41', rod2: '#97232f', tre: '#c08a52', tre2: '#8f5f35', tre3: '#5f3e28', gra: '#9aa3b5', gra2: '#6a7389', hud: '#f6cda9', hud2: '#e3a07a', svart: '#232338', skinn: '#a9764a', skinn2: '#7f5432', pels: '#f1e4cf', pels2: '#d5bf9d', gronn: '#4f7d6b', gronn2: '#365a4d', oker: '#d79a45' };
export let TL, ORD, KART, SL = 1; const hent = async (f) => (await fetch('/filmer/sydpolen/data/' + f)).json();
export const [LER, g] = lerret(); export const p = new Papir(g); let korn;
export async function last() {
    [TL, ORD, KART] = await Promise.all(['tidslinje.json', 'ord.json', 'kart.json'].map(hent)); SL = TL.slutt;
    const [k, q] = lerret(960, 540), r = tilf(7), d = q.createImageData(960, 540); for (let i = 0; i < d.data.length; i += 4) { const v = 240 + r() * 15 - (r() > .985 ? 14 : 0); d.data[i] = v - 2; d.data[i + 1] = v; d.data[i + 2] = v; d.data[i + 3] = 255; } q.putImageData(d, 0, 0);
    const [K, Q] = lerret(); Q.drawImage(k, 0, 0, W, H); Q.globalCompositeOperation = 'multiply'; const v = Q.createRadialGradient(960, 500, 560, 960, 540, 1280); v.addColorStop(0, '#fff'); v.addColorStop(.6, '#eef3f8'); v.addColorStop(1, '#9fb0cb'); Q.fillStyle = v; Q.fillRect(0, 0, W, H); korn = K;
}
export const ferdig = () => { g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'multiply'; g.drawImage(korn, 0, 0); g.globalCompositeOperation = 'source-over'; };
export const S = (i) => TL.replikker[i].start, E = (i) => TL.replikker[i].slutt;
/** Når ordet blir sagt: O(replikk, 'ord', hvilken gang) */
export const O = (i, w, k = 0) => { let q = 0; for (const [o, s] of ORD[i]) if (o === w && q++ === k) return S(i) + s; throw new Error(`Fant ikke «${w}» i replikk ${i}`); };
export const inn = (t, a, d = .5) => { const u = klem((t - a) / d) - 1; return t < a ? 0 : 1 + 2.4 * u * u * u + 1.4 * u * u; };
export const ut = (t, a, d = .45) => { const u = klem((t - a) / d); return u * u; };
export const mel = (t, a, b, d = .4) => myk(a, a + d, t) * (1 - myk(b, b + d, t));
export const paa = (t, a, b, d = .5) => (t < a || t > b + .45 ? 0 : inn(t, a, d) - ut(t, b));
export const kv = (t, K, d = .4) => K.reduce((q, [s, x]) => (q === null ? x : bland(q, x, myk(s, s + d, t))), null);
export const jevn = (t, K) => { if (t <= K[0][0]) return K[0][1]; for (let i = 1; i < K.length; i++) if (t < K[i][0]) return bland(K[i - 1][1], K[i][1], (t - K[i - 1][0]) / (K[i][0] - K[i - 1][0])); return K.at(-1)[1]; };
export const blunk = (t, f) => { const q = 3.4, k = Math.floor((t + f) / q), b = k * q + .5 + tilf((k * 13 + f * 50) | 0)() * 2.2 - f; return 1 - klem(Math.abs(t - b) / .09); };
export const rist = (t, a, k = 1) => (t < a ? 0 : k * 14 * Math.exp(-(t - a) * 5) * sin((t - a) * 60));
let KAM = [960, 540, 1]; export const settKam = (k) => { KAM = k; }; export const kamx = () => KAM[0];
export const lag = (d, fn) => { const z = Math.pow(KAM[2], d); g.save(); g.translate(960, 540); g.scale(z, z); g.translate(-960 - (KAM[0] - 960) * d, -540 - (KAM[1] - 540) * d); fn(); g.restore(); };
export const I = (x, y, s, r, fn, sx = 1) => p.i(x, y, s, r, fn, sx);
export const al = (a, fn) => { if (a <= .01) return; g.save(); g.globalAlpha *= klem(a); fn(); g.restore(); };
export const kam = (P) => { for (const h of hast(P)) console.warn('Kamera haster', JSON.stringify(h)); return kamera(P); };
export const poly = (P) => 'M' + P.map((q) => q.map(n).join(',')).join('L') + 'Z';
export const glo = (x, y, r, f, k = 1) => { if (k <= .01) return; const q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, `rgba(${f},${k})`); q.addColorStop(1, `rgba(${f},0)`); g.save(); g.globalCompositeOperation = 'screen'; g.fillStyle = q; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.restore(); };
export const tone = (f, k) => { if (k <= .01) return; const c = f.split(',').map((x) => Math.round(255 - (255 - x) * k)); g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'multiply'; g.fillStyle = `rgb(${c})`; g.fillRect(0, 0, W, H); g.restore(); };
/** En figur på spor: hopper litt mens den flytter seg */
export const gli = (t, K, d = .8) => { const x = kv(t, K, d), v = (kv(t + .04, K, d) - kv(t - .04, K, d)) / .08; return { x, v, hopp: Math.abs(sin(t * 9)) * 13 * klem(Math.abs(v) / 260), r: klem(v / 7000, -.09, .09) }; };
/** Stedene langs veien */
export const STED = { norge: 960, hav: 3260, arktis: 5560, hus: 7860, depot: 10160, tur: 13000, scott: 15800, pol: 18100, leir: 20400, slutt: 22700 };
export const her = (c, fn) => { if (Math.abs(KAM[0] - STED[c]) > 2050) return; g.save(); g.translate(STED[c] - 960, 0); fn(); g.restore(); };
export const snakk = (t, a, b) => mel(t, a, b, .15) * (.32 + .28 * sin(t * 15));
export const bue = (a, b, u, h) => [bland(a[0], b[0], u), bland(a[1], b[1], u) - h * sin(PI * u)];
/** Alt fn tegner, ses bare gjennom et rundt hull med papirkant */
export const vindu = (x, y, r, fn, kant = 1) => { if (r < 2) return; g.save(); g.beginPath(); g.arc(x, y, r, 0, 7); g.clip(); fn(); g.restore(); if (kant) { g.lineWidth = 26; g.strokeStyle = 'rgba(29,39,71,.16)'; g.beginPath(); g.arc(x + 5, y + 9, r, 0, 7); g.stroke(); g.lineWidth = 20; g.strokeStyle = '#fff'; g.beginPath(); g.arc(x, y, r, 0, 7); g.stroke(); } };
/** Revet papirkant fra x0 til x1. fn(x) gir høyden. */
export const revet = (x0, x1, fn, bunn = 1500, fro = 3, steg = 13) => { const r = tilf(fro), P = []; for (let x = x0; x <= x1; x += steg) { const y = fn(x); P.push([x, n(y + (r() - .5) * 7), n(y + 7 + r() * 8)]); } return (a, b) => { const Q = P.slice(Math.max(0, Math.floor((a - x0) / steg)), Math.max(0, Math.ceil((b - x0) / steg))); if (Q.length < 2) return null; const d = (k) => new Path2D(`M${Q[0][0]},${bunn} L` + Q.map((q) => q[0] + ',' + q[k]).join('L') + ` L${Q.at(-1)[0]},${bunn}Z`); return [d(1), d(2)]; }; };
/** Et revet lag: hvit fiberkant, farget flate */
export const lagpapir = ([a, b], f, h = 12, kant = '#fff') => { p.f(a, kant, h); g.fillStyle = f; g.fill(b); };
/** Jordkloden sett fra (lon, lat). Land bak kanten legges flatt mot kanten. */
export function klode(x, y, R, lon, lat, farge) {
    p.f(rund(x, y, R + 12), '#fff', 16); p.f(rund(x, y, R), '#7fb9d6', 0); g.save(); g.beginPath(); g.arc(x, y, R, 0, 7); g.clip();
    const L = lon * PI / 180, B = lat * PI / 180, sB = sin(B), cB = cos(B); const pr = ([a, b]) => { const l = a * PI / 180 - L, q = b * PI / 180, X = cos(q) * sin(l), Y = cB * sin(q) - sB * cos(q) * cos(l), Z = sB * sin(q) + cB * cos(q) * cos(l); if (Z >= 0) return [x + R * X, y - R * Y, 1]; const h = Math.hypot(X, Y) || 1; return [x + R * 1.03 * X / h, y - R * 1.03 * Y / h, 0]; };
    g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = 2.5; for (let b = -60; b <= 60; b += 30) { g.beginPath(); let paa = 0; for (let a = 0; a <= 360; a += 6) { const q = pr([a, b]); if (q[2]) { paa ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]); paa = 1; } else paa = 0; } g.stroke(); }
    const e = {}; for (const [navn, RR] of Object.entries(KART)) { const f = farge(navn); for (const r of RR) { const P = r.map(pr); if (!P.some((q) => q[2])) continue; const d = e[f] ??= new Path2D(); P.forEach((q, i) => (i ? d.lineTo(q[0], q[1]) : d.moveTo(q[0], q[1]))); d.closePath(); } }
    for (const [f, d] of Object.entries(e)) p.f(d, f, f === '#e9d9b4' ? 3 : 6); const q = g.createRadialGradient(x - R * .3, y - R * .35, R * .3, x, y, R); q.addColorStop(0, 'rgba(255,255,255,.14)'); q.addColorStop(.7, 'rgba(29,39,71,0)'); q.addColorStop(1, 'rgba(29,39,71,.3)'); g.fillStyle = q; g.fillRect(x - R, y - R, 2 * R, 2 * R); g.restore(); return pr;
}
export const blandf = (a, b, u) => { const h = (s) => [1, 3, 5].map((i) => parseInt(s.slice(i, i + 2), 16)), A = h(a), B = h(b); return '#' + A.map((x, i) => Math.round(bland(x, B[i], klem(u))).toString(16).padStart(2, '0')).join(''); };
