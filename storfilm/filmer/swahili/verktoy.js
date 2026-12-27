// Verktøy for papirfilmen: farger, tider, ark med skygge, vind og bølger.
import { lerret, klem, myk, bland, tilf } from '/stiler/kunst.js'; import { Papir, rund, boks } from '/filmer/klipp-tvbytte/figurer.js';
export { lerret, klem, myk, bland, tilf, rund, boks };
const D = '/filmer/swahili/data/', TL = await (await fetch(D + 'tidslinje.json')).json(), ORD = await (await fetch(D + 'ord.json')).json(); export const KART = await (await fetch(D + 'kart.json')).json();
export const SLUTT = TL.slutt, A = TL.replikker.map((r) => r.start), E = TL.replikker.map((r) => r.slutt), sin = Math.sin, cos = Math.cos, PI = Math.PI;
/** Når ordet blir sagt. nr er replikken, w begynnelsen på ordet, k hvilken forekomst. */
export const O = (nr, w, k = 0) => { const x = ORD[nr].filter((q) => q[0].startsWith(w))[k]; if (!x) throw Error(`fant ikke «${w}» i replikk ${nr}`); return A[nr] + x[1]; };
export const K = { natt: '#1d2350', hav: '#12798c', hav2: '#1b93a0', hav3: '#35aeb0', hav4: '#6cc9bd', skum: '#e3f4e8', sand: '#f5cf8e', sand2: '#e9b56c', sand3: '#d5944f', krem: '#fff3da', korall: '#f6dcc0', korall2: '#e2b994', korall3: '#c08d68', rosa: '#e8486b', rosa2: '#b92d57', gul: '#ffc93c', gul2: '#dd9417', mint: '#8ed8bd', gronn: '#2f9465', gronn2: '#1f6f55', lys: '#7fbf62', oransje: '#f47e3e', lilla: '#7b3d8f', lilla2: '#57296f', tre: '#8c4f2d', tre2: '#673519', blaa: '#2b62b5', stal: '#aebdc6', gra: '#8f8a86' };
export const [C, g] = lerret(), p = new Papir(g);
export const fj = (t, a, d = .45) => { const u = klem((t - a) / d) - 1; return t < a ? 0 : 1 + 2.7 * u * u * u + 1.7 * u * u; }, mel = (t, a, b, m = .35) => myk(a, a + m, t) * (1 - myk(b - m, b, t));
export const kv = (t, L, d = .4) => L.reduce((q, [s, x]) => (q === null ? x : bland(q, x, myk(s, s + d, t))), null), kp = (t, L, d = .4) => [0, 1].map((i) => kv(t, L.map(([s, x]) => [s, x[i]]), d));
export const med = (alfa, fn) => { if (alfa <= .003) return; g.save(); g.globalAlpha *= Math.min(1, alfa); fn(); g.restore(); };
export const kam = ([x, y, z], fn) => { g.save(); g.translate(960, 540); g.scale(z, z); g.translate(-x, -y); fn(); g.restore(); };
export const flate = (c) => { g.fillStyle = c; g.fillRect(-2000, -1500, 7000, 5000); };
const hx = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)); export const farge = (a, b, u) => { u = klem(u); if (u === 0) return a; const [x, y] = [hx(a), hx(b)]; return '#' + x.map((v, i) => Math.round(bland(v, y[i], u)).toString(16).padStart(2, '0')).join(''); };
/** Et punkt på en myk kurve gjennom punktene. */
export const langs = (P, u) => { u = klem(u) * (P.length - 1); const i = Math.min(P.length - 2, Math.floor(u)), v = u - i, a = P[Math.max(0, i - 1)], b = P[i], c = P[i + 1], d = P[Math.min(P.length - 1, i + 2)]; return [0, 1].map((k) => .5 * (2 * b[k] + (c[k] - a[k]) * v + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * v * v + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * v * v * v)); };
export const sti = (P, a, b, n = 26) => { const q = new Path2D(); for (let i = 0; i <= n; i++) { const [x, y] = langs(P, bland(a, b, i / n)); i ? q.lineTo(x, y) : q.moveTo(x, y); } return q; };
/** Vinden: papirbånd som smalner av i begge ender og bølger mens de farer langs P. fase går fra 0 til 1. */
export function vind(P, fase, o = {}) {
    const L = o.lengde ?? .35, w = o.w ?? 26, a = fase * (1 + L) - L, b = a + L, N = 30, V = [], H = []; if (b <= 0 || a >= 1) return;
    for (let i = 0; i <= N; i++) { const u = bland(a, b, i / N), [x, y] = langs(P, u), [x2, y2] = langs(P, u + .004), [x1, y1] = langs(P, u - .004), l = Math.hypot(x2 - x1, y2 - y1) || 1, nx = -(y2 - y1) / l, ny = (x2 - x1) / l, k = sin((i / N) * PI) ** .6 * w / 2, s = (o.sving ?? 16) * sin(u * 14 + (o.f ?? 0)); if (u < 0 || u > 1) continue; V.push([x + nx * (k + s), y + ny * (k + s)]); H.push([x + nx * (s - k), y + ny * (s - k)]); }
    if (V.length < 3) return; const q = new Path2D(); [...V, ...H.reverse()].forEach(([x, y], i) => (i ? q.lineTo(x, y) : q.moveTo(x, y))); q.closePath(); p.f(q, o.farge ?? K.krem, o.h ?? 9);
}
/** Bølger i papir: rader med buer som skyver seg fram og tilbake. */
export function bolger(t, y0, y1, n, F, o = {}) {
    for (let i = 0; i < n; i++) { const u = n > 1 ? i / (n - 1) : 0, y = bland(y0, y1, u ** 1.25), b = bland(o.b0 ?? 90, o.b1 ?? 230, u), h = b * .16, dx = (o.fart ?? 34) * (.6 + u) * t * (i % 2 ? 1 : -.7), yy = y + 5 * (1 + u) * sin(t * 1.3 + i * 1.7), x0 = (o.x0 ?? -500), x1 = (o.x1 ?? 2500), q = new Path2D(); let x = x0 - b + (((dx + i * 77) % b) + b) % b; q.moveTo(x, yy + 1200); q.lineTo(x, yy); while (x < x1) { q.quadraticCurveTo(x + b / 2, yy - h * 2, x + b, yy); x += b; } q.lineTo(x, yy + 1200); q.closePath(); p.f(q, F[i % F.length], 8); }
}
/** Sirkelhull i papiret: b vises inne i en ring som vokser, med tre lag kant. */
export function hull(t, a, b, x, y, fa, fb, F = [K.krem, K.gul, K.rosa]) { const u = klem((t - a) / (b - a)), R = 2300 * u * u * (1.6 - .6 * u); if (u <= 0) return fa(); if (u >= 1) return fb(); fa(); F.forEach((c, i) => p.f(rund(x, y, R + 34 * (F.length - i) * Math.min(1, u * 5)), c, 12)); g.save(); g.clip(rund(x, y, R)); fb(); g.restore(); }
/** Vinden visker bort bildet. ret 1: mot høyre, -1: mot venstre. */
export function visk(t, a, b, fa, fb, ret = 1, F = [K.krem, K.mint, K.gul, K.krem]) {
    const u = klem((t - a) / (b - a)); if (u <= 0) return fa(); if (u >= 1) return fb(); const e = u * u * (3 - 2 * u), X = bland(-900, 2820, e), kant = (y, k) => { const x = X - k * 150 + 150 * sin(y * .0042 + 2.2 * u * 3 + k * .8) + 60 * sin(y * .011 - u * 8 + k); return ret > 0 ? x : 1920 - x; };
    const omr = (k) => { const q = new Path2D(), bak = ret > 0 ? -1200 : 3120; q.moveTo(bak, -80); for (let y = -80; y <= 1160; y += 30) q.lineTo(kant(y, k), y); q.lineTo(bak, 1160); q.closePath(); return q; };
    fa(); F.forEach((c, i) => p.f(omr(i), c, 14)); g.save(); g.clip(omr(F.length)); fb(); g.restore();
}
export const skilt = (x, y, s, r, tekst, o = {}) => { if (s <= .01) return; p.i(x, y, s, r, () => { const px = o.px ?? 90; g.font = `${px}px ${o.font ?? 'Anton'}`; g.letterSpacing = `${o.sperr ?? 2}px`; const b = g.measureText(tekst).width / 2 + px * .42; if (o.pinne) p.f(boks(-13, 0, 26, o.pinne, 4), K.tre2, 7); p.f(boks(-b, -px * .72, b * 2, px * 1.44, 16), o.bak ?? K.krem, 12); p.t(tekst, 0, px * .39, px, o.farge ?? K.rosa, o.font ?? 'Anton', 'center', o.sperr ?? 2); }); };
/** Tenkeboble eller snakkeboble. */
export const boble = (x, y, s, fn, o = {}) => { if (s <= .01) return; p.i(x, y, s, o.r ?? 0, () => { const w = o.w ?? 190, h = o.h ?? 120, c = o.farge ?? '#ffffff', d = o.hale ?? -1; p.f(`M${d * 20},${h - 24} L${d * 118},${h + 74} L${d * 88},${h - 34}Z`, c, 9); p.f(boks(-w, -h, w * 2, h * 2, Math.min(w, h) * .7), c, 11); p.f(`M${d * 14},${h - 34} L${d * 108},${h + 52} L${d * 92},${h - 44}Z`, c, 0); fn(); }); };
let korn; export async function forbered() { for (const [n, f] of [['Anton', 'anton'], ['Marker', 'marker'], ['Kalam', 'kalam']]) { try { const x = new FontFace(n, `url(/stiler/fonter/${f}.woff2)`); await x.load(); document.fonts.add(x); } catch { console.warn('font mangler', f); } } const [k, q] = lerret(960, 540), r = tilf(7), d = q.createImageData(960, 540); for (let i = 0; i < d.data.length; i += 4) { const v = 238 + r() * 17 - (r() > .985 ? 18 : 0); d.data[i] = v; d.data[i + 1] = v - 2; d.data[i + 2] = v - 6; d.data[i + 3] = 255; } q.putImageData(d, 0, 0); korn = k; }
export const papirkorn = () => { g.save(); g.globalCompositeOperation = 'multiply'; g.drawImage(korn, 0, 0, 1920, 1080); g.restore(); };
